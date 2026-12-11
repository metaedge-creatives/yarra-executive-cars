import { describe, expect, it } from "vitest";
import { locationImage } from "./location-assets";

describe("suburb photograph selection", () => {
  it("keeps an owner's uploaded photograph ahead of the shared area photograph", () => {
    const image = locationImage({ slug: "warrnambool", heroUrl: "/owner-photo.webp", heroKey: "city" });
    expect(image.src).toBe("/owner-photo.webp");
  });

  it("does not substitute an unrelated generic landmark for an unknown area", () => {
    const image = locationImage({ slug: "unknown-area-with-no-verified-photo", heroUrl: null, heroKey: "city" });
    expect(image.src).toBe("");
  });
});