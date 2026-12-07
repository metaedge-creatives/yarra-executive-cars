import { z } from "zod";
import { BABY_SEAT_OPTIONS, isModelInCategory, needsManualQuote, PEOPLE_MOVER_SEATING } from "./vehicle-preferences";
import { ALL_PAYMENT_CHOICES } from "./payment-methods";
const address = z.string().trim().min(3, "Enter a complete address or airport.").max(250);
export const vehicleOptions = ["Premium Sedan", "Executive Sedan", "Luxury SUV", "Luxury MPV", "Prestige Saloon", "People Mover"] as const;
export const bookingFields = z.object({
  journey: z.enum(["One way", "Return", "Hourly"]),
  pickup: address,
  destination: z.string().trim().max(250),
  pickupKind: z.enum(["Address", "Airport"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a travel date."),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a pick-up time."),
  returnDate: z.string(), returnTime: z.string(),
  hours: z.coerce.number().int().min(1).max(24),
  stops: z.array(address).max(3),
  flight: z.string().trim().max(20),
  vehicle: z.enum(vehicleOptions),
  vehicleModel: z.string().trim().max(100).optional(),
  customModel: z.string().trim().max(100).optional(),
  seatingCapacity: z.union([z.enum(PEOPLE_MOVER_SEATING), z.literal("")]).optional(),
  babySeat: z.union([z.enum(BABY_SEAT_OPTIONS), z.literal("")]).optional(),
  preferredColor: z.enum(["No preference", "Black", "White", "Custom"]).optional(),
  customColor: z.string().trim().max(60).optional(),
  passengers: z.coerce.number().int().min(1).max(16),
  luggage: z.coerce.number().int().min(0).max(10),
  childSeats: z.coerce.number().int().min(0).max(2),
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().min(6, "Enter a contact number.").max(30).regex(/^[+\d\s().-]+$/, "Enter a valid contact number."),
  otherPassenger: z.boolean(), passengerName: z.string().trim().max(100), passengerPhone: z.string().trim().max(30),
  payment: z.enum(ALL_PAYMENT_CHOICES),
  notes: z.string().trim().max(2000),
  requestType: z.enum(["Booking", "Prestige enquiry"]).optional(),
  estimatedFare: z.number().finite().nonnegative().max(100000).optional(),
  distanceKm: z.number().finite().nonnegative().max(10000).optional(),
});
export const bookingSchema = bookingFields.superRefine((v, ctx) => {
  const issue = (path: keyof typeof v, message: string) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (v.date < today) issue("date", "Choose today or a future date.");
  if (v.journey !== "Hourly" && v.destination.length < 3) issue("destination", "Enter your destination.");
  if (v.journey === "Return") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.returnDate)) issue("returnDate", "Choose a return date.");
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.returnTime)) issue("returnTime", "Choose a return time.");
    if (`${v.returnDate}T${v.returnTime}` <= `${v.date}T${v.time}`) issue("returnDate", "The return must be after your outbound journey.");
  }
  if (!isModelInCategory(v.vehicle, v.vehicleModel)) issue("vehicleModel", "Choose a model from the selected vehicle category.");
  if (v.vehicle === "People Mover" && !v.seatingCapacity) issue("seatingCapacity", "Choose 12, 14, 15 or 16 seating capacity.");
  if (needsManualQuote(v.vehicle, v.customModel) && v.estimatedFare !== undefined) issue("estimatedFare", "This vehicle request requires a manual quotation.");
  if (v.preferredColor === "Custom" && !v.customColor) issue("customColor", "Enter your preferred colour.");
  const capacity = v.vehicle === "People Mover" ? Number.parseInt(v.seatingCapacity || "0", 10) : v.vehicle === "Luxury MPV" ? 7 : v.vehicle === "Luxury SUV" ? 4 : 3;
  if (v.passengers > capacity) issue("vehicle", v.vehicle === "People Mover" ? "Passenger count cannot exceed the selected seating capacity." : "Choose a vehicle with room for your passengers.");
  if (v.childSeats > v.passengers) issue("childSeats", "Child seats cannot exceed the passenger count.");
  if (v.otherPassenger && !v.passengerName) issue("passengerName", "Enter the travelling passenger's name.");
  if (v.otherPassenger && !/^[+\d\s().-]{6,30}$/.test(v.passengerPhone)) issue("passengerPhone", "Enter the passenger's contact number.");
});
export type BookingInput = z.input<typeof bookingFields>;