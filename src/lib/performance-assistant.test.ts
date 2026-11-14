import { describe, expect, it } from "vitest";
import { assertPerformanceAdmin, performanceInput } from "./performance-assistant";
import { canOpen } from "./access";

describe("Performance assistant access", () => {
  it("allows portal administrators", () => {
    expect(canOpen("/admin/performance", true, [])).toBe(true);
    expect(() => assertPerformanceAdmin({ data: true, error: null })).not.toThrow();
  });
  it("denies non-admins even with portal modules", () => {
    expect(canOpen("/admin/performance", false, ["reports", "performance"])).toBe(false);
    expect(() => assertPerformanceAdmin({ data: false, error: null })).toThrow("Only portal administrators");
  });
  it("denies a failed role check before inference", () => {
    expect(() => assertPerformanceAdmin({ data: true, error: new Error("Unavailable") })).toThrow();
  });
});
describe("Slow-page reports", () => {
  const report = { page: "Reports", environment: "Preview", description: "The charts take five seconds to appear after clicking Reports.", seconds: 5 };
  it("accepts an admin's page description", () => { expect(performanceInput.parse(report).seconds).toBe(5); });
  it("rejects arbitrary URLs instead of fetching them", () => { expect(performanceInput.safeParse({ ...report, page: "https://example.com" }).success).toBe(false); });
  it("rejects empty symptoms", () => { expect(performanceInput.safeParse({ ...report, description: " " }).success).toBe(false); });
});