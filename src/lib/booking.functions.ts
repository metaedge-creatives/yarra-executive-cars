import { createServerFn } from "@tanstack/react-start";
import { bookingSchema } from "./booking-schema";
import { z } from "zod";
import { captchaFormSchema, captchaTokenSchema } from "./captcha";
export const submitBooking = createServerFn({ method: "POST" }).inputValidator((input: unknown) => { const x = input as { captchaToken?: unknown; captchaForm?: unknown }; return { input: bookingSchema.parse(input), captchaToken: captchaTokenSchema.parse(x?.captchaToken), captchaForm: captchaFormSchema.extract(["booking", "book_now"]).catch("booking").parse(x?.captchaForm), formSource: z.enum(["booking", "home", "prestige", "book_now"]).catch("booking").parse((x as { formSource?: unknown })?.formSource) }; }).handler(async ({ data: { input, captchaToken, captchaForm, formSource } }) => {
  await (await import("./captcha.server")).verifyCaptcha(captchaForm, captchaToken);
  return (await import("./booking-save.server")).saveBookingRequest(input, formSource);
});