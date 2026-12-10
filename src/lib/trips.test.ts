import { describe, it, expect } from "vitest";
import {
  canProgress,
  locationEligible,
  availabilityHeld,
  earningsSummary,
  earningProjection,
  earningInput,
  progressInput,
  accountInput,
  TRIP_LABELS,
} from "./trips";
describe("driver trip rules", () => {
  it("allows forward stage skips but rejects backward updates", () => {
    expect(canProgress("assigned", "on_board")).toBe(true);
    expect(canProgress("arrived", "on_the_way")).toBe(false);
    expect(canProgress("on_board", "on_board")).toBe(false);
  });
  it("closes completed, no-show, cancelled and unassigned controls", () => {
    expect(canProgress("completed", "on_board")).toBe(false);
    expect(canProgress("no_show", "completed")).toBe(false);
    expect(canProgress("assigned", "arrived", true)).toBe(false);
    expect(canProgress("unassigned", "on_the_way", false, false)).toBe(false);
  });
  it("permits no-show only before passenger on-board", () => {
    for (const s of ["assigned", "on_the_way", "arrived"])
      expect(canProgress(s, "no_show")).toBe(true);
    expect(canProgress("on_board", "no_show")).toBe(false);
  });
  it("requires a 3-500 character no-show explanation", () => {
    const base = { token: "c25a820b-6e69-438b-883d-8d65d820c7c0", status: "no_show" };
    expect(progressInput.safeParse({ ...base, note: "abc" }).success).toBe(true);
    expect(progressInput.safeParse({ ...base, note: "ab" }).success).toBe(false);
    expect(progressInput.safeParse({ ...base, note: "a".repeat(501) }).success).toBe(false);
  });
  it("limits optional waiting to 0-600 minutes", () => {
    const base = {
      token: "c25a820b-6e69-438b-883d-8d65d820c7c0",
      status: "no_show",
      note: "Customer absent",
    };
    expect(progressInput.safeParse({ ...base, waiting: 0 }).success).toBe(true);
    expect(progressInput.safeParse({ ...base, waiting: 600 }).success).toBe(true);
    expect(progressInput.safeParse({ ...base, waiting: 601 }).success).toBe(false);
    expect(progressInput.safeParse({ ...base, waiting: -1 }).success).toBe(false);
  });
  it("shares location only in active trip stages", () => {
    for (const s of ["on_the_way", "arrived", "on_board"]) expect(locationEligible(s)).toBe(true);
    for (const s of ["assigned", "completed", "no_show"]) expect(locationEligible(s)).toBe(false);
    expect(locationEligible("arrived", true)).toBe(false);
  });
  it("keeps office unavailable holds", () => {
    expect(availabilityHeld("unavailable")).toBe(true);
    expect(availabilityHeld("on leave")).toBe(true);
    expect(availabilityHeld("available")).toBe(false);
  });
  it("requires at least ten password characters", () => {
    expect(
      accountInput.safeParse({ email: "driver@example.com", password: "a".repeat(10) }).success,
    ).toBe(true);
    expect(
      accountInput.safeParse({ email: "driver@example.com", password: "a".repeat(9) }).success,
    ).toBe(false);
  });
  it("uses the requested status labels", () => {
    expect(TRIP_LABELS.arrived).toBe("In Position");
    expect(TRIP_LABELS.on_board).toBe("Customer In Car");
    expect(TRIP_LABELS.completed).toBe("Dropped Off");
  });
});
describe("office entered earnings", () => {
  it("allows 0-100000 AUD with two-decimal precision and blank", () => {
    expect(earningInput.safeParse(null).success).toBe(true);
    expect(earningInput.safeParse(0).success).toBe(true);
    expect(earningInput.safeParse(100000).success).toBe(true);
    expect(earningInput.safeParse(1.23).success).toBe(true);
    for (const value of [-1, 100000.01, 1.234])
      expect(earningInput.safeParse(value).success).toBe(false);
  });
  it("hides the summary when no qualifying amounts were entered", () => {
    expect(earningsSummary([{ status: "completed", cancelled: false }])).toBe(null);
    expect(earningsSummary([{ status: "assigned", cancelled: false, earning: 200 }])).toBe(null);
  });
  it("totals only completed non-cancelled trips and preserves explicit zero", () => {
    expect(earningsSummary([{ status: "completed", cancelled: false, earning: 0 }])).toBe(0);
    expect(
      earningsSummary([
        { status: "completed", cancelled: false, earning: 75.5 },
        { status: "completed", cancelled: true, earning: 200 },
        { status: "assigned", cancelled: false, earning: 300 },
      ]),
    ).toBe(75.5);
  });
  it("never includes earning fields in customer responses", () => {
    expect(earningProjection("customer", 123.45)).not.toHaveProperty("earning");
    expect(earningProjection("driver", null)).not.toHaveProperty("earning");
    expect(earningProjection("driver", 0)).toEqual({ earning: 0 });
    expect(earningProjection("office", 250)).toEqual({ earning: 250 });
  });
});
