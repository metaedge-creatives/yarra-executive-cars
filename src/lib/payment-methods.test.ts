import { describe, expect, it } from "vitest";
import { BOOKING_PAYMENT_CHOICES, PAYMENT_METHODS, paymentMethodLabel, paymentStatusLabel, isCardPayment } from "./payment-methods";
import { bookingSchema } from "./booking-schema";
import { paymentDocument, paymentStatus } from "./payment-workflow";

const trip = { journey: "One way" as const, pickup: "Airport terminal", destination: "City hotel", pickupKind: "Address" as const, date: "2099-01-01", time: "12:00", returnDate: "", returnTime: "", hours: 2, stops: [] as string[], flight: "", vehicle: "Executive Sedan" as const, vehicleModel: "BMW 5 Series", passengers: 1, luggage: 0, childSeats: 0, name: "Test traveller", email: "traveller@example.test", phone: "+61400000000", otherPassenger: false, passengerName: "", passengerPhone: "", notes: "" };

describe("Payment method choices", () => {
  it("offers Card, Cash, PayID, EFT and Cab Charge on booking forms", () => {
    expect([...BOOKING_PAYMENT_CHOICES]).toEqual(["Card", "Cash", "PayID", "EFT", "Cab Charge"]);
    expect(PAYMENT_METHODS.map((m) => m.label)).toEqual(["Card", "Cash", "PayID", "EFT", "Cab Charge"]);
  });

  it("accepts every offered method as a booking preference", () => {
    for (const payment of BOOKING_PAYMENT_CHOICES) expect(bookingSchema.parse({ ...trip, payment }).payment).toBe(payment);
  });

  it("still opens bookings saved with older methods", () => {
    expect(bookingSchema.parse({ ...trip, payment: "Business invoice" }).payment).toBe("Business invoice");
    expect(bookingSchema.parse({ ...trip, payment: "Discuss with team" }).payment).toBe("Discuss with team");
  });

  it("rejects a method that is not offered", () => {
    expect(bookingSchema.safeParse({ ...trip, payment: "Bitcoin" }).success).toBe(false);
  });

  it("labels stored methods the way customers read them", () => {
    expect(paymentMethodLabel("payid")).toBe("PayID");
    expect(paymentMethodLabel("eft")).toBe("EFT");
    expect(paymentMethodLabel("cabcharge")).toBe("Cab Charge");
    expect(paymentStatusLabel("awaiting payid")).toBe("Awaiting PayID");
    expect(paymentStatusLabel("awaiting cabcharge")).toBe("Awaiting Cab Charge");
    expect(paymentStatusLabel("paid")).toBe("Paid");
  });

  it("sends an unpaid invoice for every non-card method and a link for card", () => {
    expect(paymentDocument("payid", false)).toBe("invoice");
    expect(paymentDocument("eft", false)).toBe("invoice");
    expect(paymentDocument("cabcharge", false)).toBe("invoice");
    expect(paymentDocument("card", false)).toBeNull();
    expect(paymentStatus("eft", false)).toBe("awaiting eft");
    expect(isCardPayment("cash")).toBe(false);
    expect(isCardPayment("card")).toBe(true);
  });
});
