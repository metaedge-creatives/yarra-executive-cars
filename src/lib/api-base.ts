// Where server features (emails, payments, chat, tracking links) live.
// The shared-hosting copy (Crazy Domains) has no server, so its build sets
// VITE_REMOTE_API_BASE and every server call is sent there instead.
// eslint-disable-next-line dot-notation
export const REMOTE_API_BASE = ((import.meta.env["VITE_REMOTE_API_BASE"] as string | undefined) ?? "").replace(/\/$/, "");

export function apiOrigin() {
  if (REMOTE_API_BASE) return REMOTE_API_BASE;
  return typeof window !== "undefined" ? window.location.origin : "";
}

// Website addresses allowed to call the server from another domain.
export const ALLOWED_REMOTE_ORIGINS = [
  "https://goldwingexecutivecars.com.au",
  "https://www.goldwingexecutivecars.com.au",
  "http://goldwingexecutivecars.com.au",
  "http://www.goldwingexecutivecars.com.au",
];
