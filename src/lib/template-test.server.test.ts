import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ send: vi.fn(), log: vi.fn() }));
vi.mock("./email-provider.server", () => ({ sendViaResend: mocks.send, logSend: mocks.log }));
import { deliverTemplateTest } from "./template-test.server";
beforeEach(() => { vi.clearAllMocks(); mocks.send.mockResolvedValue(undefined); mocks.log.mockResolvedValue(undefined); });
it("sends the selected template and subject through the configured email provider", async () => {
  const body = JSON.stringify({ v: 2, preheader: "", blocks: [{ id: "greeting", type: "text", html: "<p>Journey preview</p>" }] });
  expect(await deliverTemplateTest("preview@example.test", "Journey preview", body)).toEqual({ ok: true });
  expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({ to: "preview@example.test", subject: "Journey preview", html: expect.stringContaining("Journey preview") }));
  expect(mocks.log).toHaveBeenCalledWith("test", "preview@example.test", "Journey preview");
});
it("reports and records a failed delivery instead of claiming success", async () => {
  mocks.send.mockRejectedValue(new Error("Email unavailable"));
  expect(await deliverTemplateTest("preview@example.test", "Preview", "")).toEqual({ ok: false, error: "Email unavailable" });
  expect(mocks.log).toHaveBeenCalledWith("test", "preview@example.test", "Preview", "Email unavailable");
});