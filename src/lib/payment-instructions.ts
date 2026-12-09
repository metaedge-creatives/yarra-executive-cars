/** PayID and bank transfer details the owner saves under Online payments, turned into customer instructions. */
export type PayeeDetails = {
  payid?: string | null;
  payid_name?: string | null;
  bank_account_name?: string | null;
  bank_bsb?: string | null;
  bank_account_number?: string | null;
  bank_details?: string | null;
};

export type PaymentInstructions = { method: "payid" | "eft"; title: string; rows: [string, string][]; note: string };

const text = (v: string | null | undefined) => (v ?? "").trim();

function transferMethod(value: string | null | undefined): "payid" | "eft" | null {
  const key = text(value).toLowerCase().replace(/[\s_-]/g, "");
  if (key === "payid") return "payid";
  if (key === "eft" || key === "banktransfer") return "eft";
  return null;
}

/**
 * Instructions for a customer who chose PayID or EFT. Returns null for other methods,
 * or when the owner has not saved the details that method needs, so nothing is ever guessed.
 */
export function paymentInstructions(method: string | null | undefined, payee: PayeeDetails | null | undefined, reference: string, amount?: number | null): PaymentInstructions | null {
  const kind = transferMethod(method);
  if (!kind || !payee) return null;
  const due: [string, string][] = amount && amount > 0 ? [["Amount (AUD)", "$" + amount.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })]] : [];
  const note = "Please pay once our team has confirmed your fare, and use the reference so we can match your payment.";
  if (kind === "payid") {
    const payid = text(payee.payid);
    if (!payid) return null;
    const name = text(payee.payid_name) || text(payee.bank_account_name);
    return { method: "payid", title: "Pay by PayID", rows: [["PayID", payid], ...(name ? [["PayID name", name] as [string, string]] : []), ...due, ["Reference", reference]], note };
  }
  const bsb = text(payee.bank_bsb); const account = text(payee.bank_account_number);
  if (!bsb || !account) return null;
  const name = text(payee.bank_account_name);
  return { method: "eft", title: "Pay by bank transfer (EFT)", rows: [...(name ? [["Account name", name] as [string, string]] : []), ["BSB", bsb], ["Account number", account], ...due, ["Reference", reference]], note };
}

/** One line for emails, such as "PayID: 0400 000 000 (Name)". */
export function paymentMethodLine(label: string, method: string | null | undefined, payee: PayeeDetails | null | undefined): string {
  const info = paymentInstructions(method, payee, "");
  if (!info) return label;
  return `${label}: ${info.rows.filter(([k]) => k !== "Reference" && k !== "Amount (AUD)").map(([k, v]) => (k === "PayID" ? v : `${k} ${v}`)).join(", ")}`;
}

/** Every saved way to transfer money, for the "Bank details" block on invoices. */
export function payeeDetailsText(payee: PayeeDetails | null | undefined): string {
  if (!payee) return "";
  const lines: string[] = [];
  const payid = text(payee.payid);
  if (payid) lines.push(`PayID: ${payid}${text(payee.payid_name) ? ` (${text(payee.payid_name)})` : ""}`);
  const bsb = text(payee.bank_bsb); const account = text(payee.bank_account_number);
  if (bsb && account) lines.push(`${text(payee.bank_account_name) ? `Account name: ${text(payee.bank_account_name)}\n` : ""}BSB: ${bsb}\nAccount number: ${account}`);
  if (text(payee.bank_details)) lines.push(text(payee.bank_details));
  return lines.join("\n");
}
