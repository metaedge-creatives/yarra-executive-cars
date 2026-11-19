export const chatTopics = ["New booking", "Existing booking", "Fare enquiry", "General enquiry"] as const;
export const suspiciousAddress = (value: string) => /\b(dummy|fake|test address|sample address|example street|xxx|asdf|123 (?:main|test|fake) (?:st|street))\b/i.test(value);
export const requestsHuman = (value: string) => /\b(human|real person|admin|agent|representative|insaan|insan)\b|team member|speak (?:to|with) (?:someone|the team)/i.test(value);
export const assistantMayReply = (status: string) => status !== "human" && status !== "closed";
export function conciseReply(value: string) {
  const text = value.trim().replace(/\u2014/g, ", ");
  if (text.length <= 360) return text;
  const cut = text.slice(0, 357);
  const boundary = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return boundary > 60 ? cut.slice(0, boundary + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}