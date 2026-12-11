import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), send: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from, rpc: mocks.rpc } }));
vi.mock("./notify.server", () => ({
  sendEvent: mocks.send,
  bookingData: (b: { name: string; booking_number: string }) => ({ name: b.name, booking_number: b.booking_number }),
}));
import { emailCustomerTrip, updateProgress } from "./trip.server";
const booking = { id: "booking-test", name: "Test passenger", email: "test@example.com", booking_number: "YEC-100001", chauffeur_id: "chauffeur-test", vehicle_id: "vehicle-test", vehicle: "Executive Sedan" };
beforeEach(() => {
  vi.clearAllMocks();
  mocks.rpc.mockResolvedValue({ error: null });
  mocks.send.mockResolvedValue({ sent: 1, failed: 0, lastError: "" });
  mocks.from.mockImplementation((table: string) => {
    const data = table === "bookings" ? booking : table === "trip_access" ? { booking_id: booking.id, customer_token: "customer-private-token" } : table === "booking_trips" ? { status: "on_the_way", driver_earning: 125 } : table === "chauffeurs" ? { name: "Test chauffeur" } : { model: "Mercedes E-Class" };
    const query = { select: vi.fn(), eq: vi.fn(), single: vi.fn(), maybeSingle: vi.fn() };
    query.select.mockReturnValue(query); query.eq.mockReturnValue(query);
    query.single.mockResolvedValue({ data, error: null }); query.maybeSingle.mockResolvedValue({ data, error: null });
    return query;
  });
});
describe("private customer trip email delivery", () => {
  it("sends to the booking customer with only the customer link and no earning", async () => {
    await emailCustomerTrip(booking.id, "on_the_way");
    const call = mocks.send.mock.calls[0];
    expect(call?.[0]).toBe("trip_update");
    expect(call?.[1]).toBe("test@example.com");
    expect(call?.[2]).toEqual(expect.objectContaining({ trip_url: "https://yarraexecutivecars.com/trip/customer-private-token", status: "On The Way", chauffeur: "Test chauffeur" }));
    expect(call?.[2]).not.toHaveProperty("earning");
    expect(call?.[2]).not.toHaveProperty("driver_token");
  });
  it("reports email failure after successful progress without undoing the saved trip", async () => {
    mocks.send.mockResolvedValue({ sent: 0, failed: 1, lastError: "Email unavailable" });
    await expect(updateProgress({ token: "driver-private-token", status: "arrived", note: "", waiting: null })).resolves.toEqual({ message: "Trip saved. Customer email not sent: Email unavailable" });
    expect(mocks.rpc).toHaveBeenCalledOnce();
  });
  it("does not email a rejected progress change", async () => {
    mocks.rpc.mockResolvedValue({ error: { message: "Cannot move backwards" } });
    await expect(updateProgress({ token: "driver-private-token", status: "arrived", note: "", waiting: null })).rejects.toThrow("Cannot move backwards");
    expect(mocks.send).not.toHaveBeenCalled();
  });
});