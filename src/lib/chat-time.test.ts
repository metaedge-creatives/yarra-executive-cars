import { describe, expect, it } from "vitest";
import { chatTime } from "./chat-time";
describe("chat message timestamps", () => {
  it("formats a saved timestamp as a readable local time", () => {
    const value = "2026-12-11T06:53:00Z";
    expect(chatTime(value)).toBe(new Date(value).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" }));
    expect(chatTime(value)).not.toBe("");
  });
  it("omits missing or invalid timestamps", () => {
    expect(chatTime("")).toBe("");
    expect(chatTime("not a date")).toBe("");
  });
});