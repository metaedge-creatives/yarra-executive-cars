import { parseDesign, renderBlocks, SAMPLE_DATA } from "./email-design";
import { logSend, sendViaResend } from "./email-provider.server";

export async function deliverTemplateTest(to: string, subject: string, body: string) {
  const title = subject.trim() || "Yarra template preview";
  try {
    await sendViaResend({ to, subject: title, html: renderBlocks(parseDesign(body), SAMPLE_DATA) });
    await logSend("test", to, title);
    return { ok: true as const };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Test email could not be sent.";
    await logSend("test", to, title, message);
    return { ok: false as const, error: message };
  }
}