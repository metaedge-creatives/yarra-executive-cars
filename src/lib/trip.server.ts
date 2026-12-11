import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { earningProjection, type TripView, type TripStatus } from "./trips";
import { bookingFieldValue, displayBookingValue } from "./booking-detail";
import { tripEmailEvent, tripEmailStatus } from "./trip-email";
import { tripUrl } from "./trips";
type Client = SupabaseClient<Database>;
export async function officeAccess(client: Client, id: string, owner = false) {
  const check = owner
    ? await client.rpc("has_role", { _user_id: id, _role: "admin" })
    : await client.rpc("has_module", { _user_id: id, _module: "bookings" });
  if (check.error) throw new Error("Could not check office access.");
  if (check.data) return;
  if (!owner) {
    const fleet = await client.rpc("has_module", { _user_id: id, _module: "fleet" });
    if (!fleet.error && fleet.data) return;
  }
  throw new Error("Your account cannot manage this information.");
}
async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}
export async function tokenAccess(token: string, driverOnly = false) {
  const db = await admin();
  const driver = await db
    .from("trip_access")
    .select("booking_id")
    .eq("driver_token", token)
    .maybeSingle();
  let bookingId = driver.data?.booking_id;
  let access: "driver" | "customer" = "driver";
  if (!bookingId && !driverOnly) {
    const customer = await db
      .from("trip_access")
      .select("booking_id")
      .eq("customer_token", token)
      .maybeSingle();
    bookingId = customer.data?.booking_id;
    access = "customer";
  }
  if (!bookingId) throw new Error("This private trip link is unavailable.");
  const { data: booking, error } = await db
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .maybeSingle();
  if (error || !booking || (access === "driver" && !booking.chauffeur_id))
    throw new Error("This private trip link is unavailable.");
  return { db, booking, access };
}
export async function tripView(token: string): Promise<TripView> {
  const { db, booking: b, access } = await tokenAccess(token);
  const [trip, driver, vehicle, events, account] = await Promise.all([
    db.from("booking_trips").select("*").eq("booking_id", b.id).single(),
    b.chauffeur_id
      ? db.from("chauffeurs").select("name,phone").eq("id", b.chauffeur_id).maybeSingle()
      : Promise.resolve({ data: null }),
    b.vehicle_id
      ? db.from("vehicles").select("model,rego,colour").eq("id", b.vehicle_id).maybeSingle()
      : Promise.resolve({ data: null }),
    db
      .from("trip_events")
      .select("id,status,actor,note,waiting_minutes,created_at")
      .eq("booking_id", b.id)
      .order("created_at", { ascending: false })
      .limit(100),
    b.chauffeur_id && access === "driver"
      ? db
          .from("driver_accounts")
          .select("chauffeur_id")
          .eq("chauffeur_id", b.chauffeur_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  if (trip.error || events.error || !trip.data)
    throw new Error("Trip information could not be loaded.");
  const t = trip.data;
  return projectTrip(
    token,
    access,
    b,
    t,
    driver.data,
    vehicle.data,
    events.data ?? [],
    !!account.data,
  );
}
function projectTrip(
  token: string,
  access: "driver" | "customer",
  b: Database["public"]["Tables"]["bookings"]["Row"],
  t: Database["public"]["Tables"]["booking_trips"]["Row"],
  chauffeur: TripView["chauffeur"],
  vehicle: TripView["vehicle"],
  events: TripView["events"],
  hasAccount: boolean,
): TripView {
  const requirements: Record<string, string> = {};
  for (const [key, label] of [
    ["stops", "Intermediate stops"],
    ["returnDate", "Return date"],
    ["returnTime", "Return time"],
    ["babySeat", "Baby seat"],
    ["childSeats", "Child seats"],
    ["customModel", "Preferred model"],
    ["preferredColor", "Preferred colour"],
    ["passengerName", "Passenger name"],
  ]) {
    if (!key || !label) continue;
    const value = bookingFieldValue(b, key);
    if (
      value !== null &&
      value !== undefined &&
      value !== "" &&
      (!Array.isArray(value) || value.length > 0)
    )
      requirements[label] = displayBookingValue(value);
  }
  return {
    token,
    access,
    bookingId: b.id,
    reference: b.booking_number,
    status: t.status as TripStatus,
    cancelled: b.status === "cancelled",
    name: b.name,
    phone: b.phone,
    ...(access === "customer" ? { email: b.email } : {}),
    pickup: b.pickup,
    destination: b.dropoff,
    date: b.pickup_date,
    time: b.pickup_time,
    passengers: b.passengers,
    luggage: b.luggage,
    flight: b.flight,
    notes: b.notes,
    requirements,
    chauffeur,
    vehicle,
    ...earningProjection(access, t.driver_earning),
    location:
      t.latitude !== null && t.longitude !== null && b.status !== "cancelled"
        ? { lat: t.latitude, lng: t.longitude, accuracy: t.accuracy, at: t.location_at }
        : null,
    events,
    hasAccount,
  };
}
export async function updateProgress(
  input: { token: string; status: string; note: string; waiting: number | null },
  office = false,
) {
  const { db, booking } = await tokenAccess(input.token, true);
  const { error } = await db.rpc("trip_progress_secure", {
    _booking_id: booking.id,
    _status: input.status,
    _actor: office ? "Yarra team" : "Chauffeur",
    ...(!office ? { _token: input.token } : {}),
    _note: input.note,
    ...(input.waiting !== null ? { _waiting: input.waiting } : {}),
  });
  if (error) throw new Error(error.message);
  try { return await emailCustomerTrip(booking.id, input.status); }
  catch { return { message: "Trip saved. Customer email could not be sent. Please ask the office to retry from the Trip panel." }; }
}
/** Customer links only, never driver tokens or office-only earnings. */
export async function emailCustomerTrip(id: string, status?: string, force = false) {
  const db = await admin();
  const [b, link, trip] = await Promise.all([
    db.from("bookings").select("*").eq("id", id).single(),
    db.from("trip_access").select("customer_token").eq("booking_id", id).single(),
    db.from("booking_trips").select("status").eq("booking_id", id).single(),
  ]);
  if (b.error || link.error || trip.error || !b.data || !link.data || !trip.data)
    return { message: "Trip saved, but customer email details could not be loaded." };
  const event = force ? "trip_link" : tripEmailEvent(status ?? trip.data.status);
  if (!event) return { message: "Trip saved." };
  const booking = b.data;
  const [driver, vehicle] = await Promise.all([
    booking.chauffeur_id ? db.from("chauffeurs").select("name").eq("id", booking.chauffeur_id).maybeSingle() : Promise.resolve({ data: null }),
    booking.vehicle_id ? db.from("vehicles").select("model").eq("id", booking.vehicle_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const n = await import("./notify.server");
  const result = await n.sendEvent(event, booking.email, {
    ...n.bookingData(booking),
    status: tripEmailStatus(status ?? trip.data.status),
    chauffeur: driver.data?.name ?? "Awaiting chauffeur",
    vehicle: vehicle.data?.model ?? booking.vehicle ?? "Awaiting vehicle",
    trip_url: tripUrl(link.data.customer_token),
  }, event === "booking_completed" ? id : `${id}:${status ?? trip.data.status}:${booking.chauffeur_id ?? "none"}:${booking.vehicle_id ?? "none"}`, { force });
  return { message: result.lastError ? `Trip saved. Customer email not sent: ${result.lastError}` : result.sent ? "Customer email sent." : "Trip saved. Customer update was already emailed." };
}
export async function updateLocation(input: {
  token: string;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
}) {
  const { db, booking } = await tokenAccess(input.token, true);
  const { error } = await db.rpc("trip_location_secure", {
    _booking_id: booking.id,
    _token: input.token,
    ...(input.lat !== null ? { _lat: input.lat } : {}),
    ...(input.lng !== null ? { _lng: input.lng } : {}),
    ...(input.accuracy !== null ? { _accuracy: input.accuracy } : {}),
  });
  if (error) throw new Error(error.message);
}
export async function officeTrip(id: string) {
  const db = await admin();
  const { data, error } = await db
    .from("trip_access")
    .select("*")
    .eq("booking_id", id)
    .maybeSingle();
  if (error || !data) throw new Error("Trip links could not be loaded.");
  const [b, t] = await Promise.all([
    db.from("bookings").select("chauffeur_id").eq("id", id).single(),
    db.from("booking_trips").select("driver_earning").eq("booking_id", id).single(),
  ]);
  const token = b.data?.chauffeur_id ? data.driver_token : data.customer_token;
  return {
    view: {
      ...(await tripView(token)),
      access: "office" as const,
      ...earningProjection("office", t.data?.driver_earning ?? null),
    },
    driverToken: data.driver_token,
    customerToken: data.customer_token,
  };
}
export async function saveEarning(id: string, amount: number | null) {
  const db = await admin();
  const { error } = await db
    .from("booking_trips")
    .update({ driver_earning: amount, updated_at: new Date().toISOString() })
    .eq("booking_id", id)
    .select("booking_id")
    .single();
  if (error) throw new Error("The driver earning could not be saved.");
}
async function portalViews(
  db: Client,
  bookings: Database["public"]["Tables"]["bookings"]["Row"][],
  access: "driver" | "customer",
) {
  const ids = bookings.map((b) => b.id);
  if (!ids.length) return [];
  const driverIds = [...new Set(bookings.flatMap((b) => (b.chauffeur_id ? [b.chauffeur_id] : [])))];
  const vehicleIds = [...new Set(bookings.flatMap((b) => (b.vehicle_id ? [b.vehicle_id] : [])))];
  const [tripRows, links, drivers, vehicles] = await Promise.all([
    db.from("booking_trips").select("*").in("booking_id", ids).limit(200),
    db
      .from("trip_access")
      .select("booking_id,driver_token,customer_token")
      .in("booking_id", ids)
      .limit(200),
    driverIds.length
      ? db.from("chauffeurs").select("id,name,phone").in("id", driverIds).limit(200)
      : Promise.resolve({ data: [], error: null }),
    vehicleIds.length
      ? db.from("vehicles").select("id,model,rego,colour").in("id", vehicleIds).limit(200)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (tripRows.error || links.error || drivers.error || vehicles.error)
    throw new Error("Trip list could not be loaded.");
  return bookings.flatMap((b) => {
    const t = tripRows.data?.find((t) => t.booking_id === b.id);
    const link = links.data?.find((l) => l.booking_id === b.id);
    if (!t || !link) return [];
    const d = drivers.data?.find((d) => d.id === b.chauffeur_id);
    const v = vehicles.data?.find((v) => v.id === b.vehicle_id);
    return [
      projectTrip(
        access === "driver" ? link.driver_token : link.customer_token,
        access,
        b,
        t,
        d ? { name: d.name, phone: d.phone } : null,
        v ? { model: v.model, rego: v.rego, colour: v.colour } : null,
        [],
        access === "driver",
      ),
    ];
  });
}
export async function driverPortal(client: Client, userId: string) {
  const { data: account, error } = await client
    .from("driver_accounts")
    .select("chauffeur_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error("Driver account could not be loaded.");
  if (!account) return null;
  const db = await admin();
  const [chauffeur, bookings] = await Promise.all([
    db.from("chauffeurs").select("name,status").eq("id", account.chauffeur_id).single(),
    db
      .from("bookings")
      .select("*")
      .eq("chauffeur_id", account.chauffeur_id)
      .order("pickup_date", { ascending: false })
      .limit(200),
  ]);
  if (chauffeur.error || bookings.error) throw new Error("Driver trips could not be loaded.");
  const trips = await portalViews(db, bookings.data ?? [], "driver");
  trips.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  return { chauffeur: chauffeur.data, trips };
}
export async function customerPortal(client: Client) {
  const { data: auth, error } = await client.auth.getUser();
  if (error || !auth.user?.email || !auth.user.email_confirmed_at)
    throw new Error("Confirm your email to view your bookings.");
  const db = await admin();
  const { data: bookings, error: failure } = await db
    .from("bookings")
    .select("*")
    .ilike("email", auth.user.email.replace(/[%_]/g, "\\$&"))
    .order("created_at", { ascending: false })
    .limit(100);
  if (failure) throw new Error("Your bookings could not be loaded.");
  return portalViews(db, bookings ?? [], "customer");
}
export async function availability(userId: string, status: string) {
  const db = await admin();
  const { error } = await db.rpc("driver_availability", { _user_id: userId, _status: status });
  if (error) throw new Error(error.message);
}
export async function driverLogin(id: string) {
  const db = await admin();
  const { data, error } = await db
    .from("driver_accounts")
    .select("email,user_id")
    .eq("chauffeur_id", id)
    .maybeSingle();
  if (error) throw new Error("Login information could not be loaded.");
  if (!data) return null;
  const { data: auth } = await db.auth.admin.getUserById(data.user_id);
  return { email: data.email, lastSignIn: auth.user?.last_sign_in_at ?? null };
}
async function protectedAccount(db: Client, userId: string) {
  const [roles, team, editor] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", userId).limit(10),
    db.from("team_members").select("user_id").eq("user_id", userId).limit(1),
    db.from("editor_access").select("user_id").eq("user_id", userId).limit(1),
  ]);
  if (
    roles.error ||
    team.error ||
    editor.error ||
    roles.data?.some((r) => r.role === "admin") ||
    team.data?.length ||
    editor.data?.length
  )
    throw new Error("Office and editor accounts cannot be changed here.");
}
export async function manageLogin(input: {
  id: string;
  action: "create" | "password" | "remove";
  email?: string;
  password?: string;
}) {
  const db = await admin();
  const { data: c, error: ce } = await db
    .from("chauffeurs")
    .select("id")
    .eq("id", input.id)
    .maybeSingle();
  if (ce || !c) throw new Error("Chauffeur not found.");
  const { data: a, error: ae } = await db
    .from("driver_accounts")
    .select("user_id")
    .eq("chauffeur_id", input.id)
    .maybeSingle();
  if (ae) throw new Error("Could not check the linked account.");
  if (input.action === "create") {
    if (a) throw new Error("This chauffeur already has a login.");
    if (!input.email || !input.password) throw new Error("Email and password are required.");
    const { data, error } = await db.auth.admin.createUser({
      email: input.email,
      password: input.password,
      email_confirm: true,
    });
    if (error || !data.user) throw new Error(error?.message ?? "Login could not be created.");
    const { error: link } = await db
      .from("driver_accounts")
      .insert({ chauffeur_id: input.id, user_id: data.user.id, email: input.email });
    if (link) {
      await db.auth.admin.deleteUser(data.user.id);
      throw new Error("A login is already linked or could not be saved.");
    }
    return;
  }
  if (!a) throw new Error("No driver login is linked.");
  await protectedAccount(db, a.user_id);
  if (input.action === "password") {
    if (!input.password) throw new Error("Password is required.");
    const { error } = await db.auth.admin.updateUserById(a.user_id, { password: input.password });
    if (error) throw new Error(error.message);
  } else {
    const { error } = await db.auth.admin.deleteUser(a.user_id);
    if (error) throw new Error(error.message);
    const { error: unlink } = await db
      .from("driver_accounts")
      .delete()
      .eq("chauffeur_id", input.id);
    if (unlink) throw new Error("Login removed but its link could not be cleared.");
  }
}
export async function registerFromTrip(input: { token: string; email: string; password: string }) {
  const { db, booking, access } = await tokenAccess(input.token);
  if (access === "customer" && input.email.toLowerCase() !== booking.email.toLowerCase())
    throw new Error("Use the email address on this booking.");
  if (access === "driver") {
    const { data } = await db
      .from("driver_accounts")
      .select("chauffeur_id")
      .eq("chauffeur_id", booking.chauffeur_id ?? "")
      .maybeSingle();
    if (data) throw new Error("This chauffeur already has a login. Please sign in.");
  }
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Account registration is unavailable.");
  const publicClient = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { data, error } = await publicClient.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: `https://yarraexecutivecars.com/${access === "driver" ? "driver" : "account"}`,
    },
  });
  if (error || !data.user) throw new Error(error?.message ?? "Registration could not be started.");
  // Duplicate signups may return an obfuscated user. Only a freshly created, identity-bearing user can be linked.
  if (!data.user.identities?.length) throw new Error("An account already exists. Please sign in.");
  if (access === "driver" && booking.chauffeur_id) {
    const { error: link } = await db.rpc("link_trip_driver", {
      _token: input.token,
      _user_id: data.user.id,
      _email: input.email,
    });
    if (link) {
      await db.auth.admin.deleteUser(data.user.id);
      throw new Error("This chauffeur already has a login.");
    }
  }
  return { message: "Check your email to confirm your account, then sign in." };
}
