/** Use the visitor's local timezone; invalid timestamps must not show Invalid Date. */
export function chatTime(value: string) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" });
}