import { useEffect, useState } from "react";
import { getPaymentOptions } from "@/lib/payid.functions";
import { BOOKING_PAYMENT_CHOICES } from "@/lib/payment-methods";

let cached: Promise<{ payid: boolean }> | null = null;

/** Payment choices for the public forms, without PayID when the owner has switched it off. */
export function usePaymentChoices(): readonly string[] {
  const [payid, setPayid] = useState(true);
  useEffect(() => {
    let live = true;
    cached ??= getPaymentOptions().catch(() => { cached = null; return { payid: true }; });
    cached.then((o) => { if (live) setPayid(o.payid); });
    return () => { live = false; };
  }, []);
  return payid ? BOOKING_PAYMENT_CHOICES : BOOKING_PAYMENT_CHOICES.filter((c) => c !== "PayID");
}
