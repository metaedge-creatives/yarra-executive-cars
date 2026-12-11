import { expect, it } from "vitest";
import { passwordResetSchema } from "./password-reset";

it("rejects a nine-character reset password", () => {
  expect(passwordResetSchema.safeParse({ password: "123456789", confirm: "123456789" }).success).toBe(false);
});
it("accepts a matching ten-character reset password", () => {
  expect(passwordResetSchema.safeParse({ password: "1234567890", confirm: "1234567890" }).success).toBe(true);
});
it("rejects a different confirmation password", () => {
  expect(passwordResetSchema.safeParse({ password: "1234567890", confirm: "1234567891" }).success).toBe(false);
});