import { describe, expect, it } from "vitest";
import { tripEmailEvent } from "./trip-email";
describe("customer trip updates", () => {
  it.each(["assigned", "on_the_way", "arrived", "on_board", "no_show"])("emails the customer for %s", status => {
    expect(tripEmailEvent(status)).toBe("trip_update");
  });
  it("uses the existing completion email instead of a second completion notification", () => {
    expect(tripEmailEvent("completed")).toBe("booking_completed");
  });
  it("does not email location-only or unknown states", () => {
    expect(tripEmailEvent("location")).toBeNull();
    expect(tripEmailEvent("unassigned")).toBeNull();
  });
});