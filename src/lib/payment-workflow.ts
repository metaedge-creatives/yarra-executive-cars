import { isCardPayment } from "./payment-methods";

/** A confirmed payment always produces a receipt; an unpaid non-card method produces an invoice. */
export const paymentDocument = (method: string, confirmed: boolean) => confirmed ? "receipt" : !isCardPayment(method) ? "invoice" : null;
export const paymentStatus = (method: string, confirmed: boolean) => confirmed ? "paid" : `awaiting ${method}`;
