import { createFileRoute } from "@tanstack/react-router";
import { CaptchaSettings } from "@/components/admin/CaptchaSettings";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/_authenticated/admin/captcha")({ head: () => adminMeta("Captcha"), component: CaptchaSettings });
