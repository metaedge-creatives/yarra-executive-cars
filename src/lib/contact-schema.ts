import { z } from "zod";
export const enquiryTypes = ["Journey enquiry", "Corporate travel", "General enquiry"] as const;
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100, "Use 100 characters or fewer."),
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  phone: z.string().trim().max(30).regex(/^[+\d\s().-]*$/, "Please enter a valid phone number."),
  enquiry_type: z.enum(enquiryTypes),
  message: z.string().trim().min(10, "Please share a little more detail (at least 10 characters).").max(2000, "Use 2,000 characters or fewer."),
});
export type ContactInput = z.infer<typeof contactSchema>;