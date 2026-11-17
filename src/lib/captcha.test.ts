import { describe, expect, it } from "vitest";
import { captchaRequired } from "./captcha";
describe("captcha per form", () => {
  it("is off for every form when no service is chosen", () => expect(captchaRequired({ provider: "none", forms: { chat: true } }, "chat")).toBe(false));
  it("applies to a form left switched on", () => expect(captchaRequired({ provider: "turnstile", forms: { contact: true } }, "contact")).toBe(true));
  it("skips a form the owner switched off, e.g. live chat", () => expect(captchaRequired({ provider: "recaptcha", forms: { chat: false } }, "chat")).toBe(false));
});
