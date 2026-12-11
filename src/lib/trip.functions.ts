import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { tripToken, progressInput, accountInput, earningInput } from "./trips";
export const getTrip = createServerFn({ method: "GET" })
  .inputValidator((d) => tripToken.parse(d))
  .handler(async ({ data }) => (await import("./trip.server")).tripView(data.token));
export const setTripProgress = createServerFn({ method: "POST" })
  .inputValidator((d) => progressInput.parse(d))
  .handler(async ({ data }) => (await import("./trip.server")).updateProgress(data));
export const setTripLocation = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    tripToken
      .extend({
        lat: z.number().min(-90).max(90).nullable(),
        lng: z.number().min(-180).max(180).nullable(),
        accuracy: z.number().min(0).max(100000).nullable(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => (await import("./trip.server")).updateLocation(data));
export const registerTripAccount = createServerFn({ method: "POST" })
  .inputValidator((d) => accountInput.merge(tripToken).parse(d))
  .handler(async ({ data }) => (await import("./trip.server")).registerFromTrip(data));
export const getDriverPortal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) =>
    (await import("./trip.server")).driverPortal(context.supabase, context.userId),
  );
export const getCustomerPortal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => (await import("./trip.server")).customerPortal(context.supabase));
export const setDriverAvailability = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ status: z.enum(["available", "off duty"]) }).parse(d))
  .handler(async ({ data, context }) =>
    (await import("./trip.server")).availability(context.userId, data.status),
  );
export const getOfficeTrip = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const s = await import("./trip.server");
    await s.officeAccess(context.supabase, context.userId);
    return s.officeTrip(data.id);
  });
export const sendCustomerTripEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), force: z.boolean().default(false) }).parse(d))
  .handler(async ({ data, context }) => {
    const s = await import("./trip.server");
    await s.officeAccess(context.supabase, context.userId);
    return s.emailCustomerTrip(data.id, undefined, data.force);
  });
export const setOfficeProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => progressInput.parse(d))
  .handler(async ({ data, context }) => {
    const s = await import("./trip.server");
    await s.officeAccess(context.supabase, context.userId);
    return s.updateProgress(data, true);
  });
export const setDriverEarning = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), amount: earningInput }).parse(d))
  .handler(async ({ data, context }) => {
    const s = await import("./trip.server");
    await s.officeAccess(context.supabase, context.userId);
    return s.saveEarning(data.id, data.amount);
  });
export const getDriverLogin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const s = await import("./trip.server");
    await s.officeAccess(context.supabase, context.userId, true);
    return s.driverLogin(data.id);
  });
export const changeDriverLogin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid(),
        action: z.enum(["create", "password", "remove"]),
        email: accountInput.shape.email.optional(),
        password: accountInput.shape.password.optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const s = await import("./trip.server");
    await s.officeAccess(context.supabase, context.userId, true);
    return s.manageLogin({
      id: data.id,
      action: data.action,
      ...(data.email !== undefined ? { email: data.email } : {}),
      ...(data.password !== undefined ? { password: data.password } : {}),
    });
  });
