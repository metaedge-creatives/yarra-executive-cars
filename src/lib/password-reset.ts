import { z } from "zod";

export const passwordResetSchema = z.object({
  password: z.string().min(10, "Use at least 10 characters.").max(128, "Use no more than 128 characters."),
  confirm: z.string(),
}).refine(({ password, confirm }) => password === confirm, { message: "Passwords must match.", path: ["confirm"] });