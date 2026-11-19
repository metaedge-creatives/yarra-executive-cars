/** Canonical payment choices shared by public booking forms and the admin portal. */
export type PaymentMethod = "card" | "cash" | "payid" | "eft" | "cabcharge";

export const PAYMENT_METHODS: { value: PaymentMethod; label: string; hint: string }[] = [
  { value: "card", label: "Card", hint: "Secure online card checkout" },
  { value: "cash", label: "Cash", hint: "Paid in cash to the chauffeur or office" },
  { value: "payid", label: "PayID", hint: "Instant transfer using a mobile, email or ABN" },
  { value: "eft", label: "EFT", hint: "Electronic funds transfer to our bank account" },
  { value: "cabcharge", label: "Cab Charge", hint: "Charged to your Cabcharge account" },
];

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Card",
  cash: "Cash",
  payid: "PayID",
  eft: "EFT",
  cabcharge: "Cab Charge",
};

/** Options shown in the public "preferred payment method" select. */
export const BOOKING_PAYMENT_CHOICES = ["Card", "Cash", "PayID", "EFT", "Cab Charge"] as const;

/** Values already stored by older bookings, kept so past records still open. */
export const LEGACY_PAYMENT_CHOICES = ["Bank transfer", "Business invoice", "Discuss with team"] as const;

/** Every value the booking schema accepts: today's choices plus stored history. */
export const ALL_PAYMENT_CHOICES = [...BOOKING_PAYMENT_CHOICES, ...LEGACY_PAYMENT_CHOICES] as const;

/** Methods that settle through an emailed card checkout rather than an invoice. */
export const CARD_PAYMENT = "card";

/** Methods the team can mark as received from the booking page. */
export const COLLECTABLE_PAYMENT_METHODS: PaymentMethod[] = ["cash", "payid", "eft", "cabcharge"];

export function paymentMethodLabel(value: string | null | undefined): string {
  const key = (value ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
  if (key === "cabcharge" || key === "cab") return "Cab Charge";
  if (key === "payid") return "PayID";
  if (key === "eft") return "EFT";
  if (key === "card") return "Card";
  if (key === "cash") return "Cash";
  if (!value) return "Not recorded";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function isCardPayment(value: string | null | undefined): boolean {
  return (value ?? "").trim().toLowerCase() === CARD_PAYMENT;
}

/** Turns a stored payment_status such as "awaiting payid" into customer-facing text. */
export function paymentStatusLabel(status: string | null | undefined): string {
  const s = (status ?? "").trim();
  if (!s) return "Unpaid";
  if (s === "paid") return "Paid";
  if (s === "unpaid") return "Unpaid";
  const awaiting = s.match(/^awaiting\s+(.+)$/);
  if (awaiting) return `Awaiting ${paymentMethodLabel(awaiting[1])}`;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
