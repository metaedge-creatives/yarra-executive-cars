import { createFileRoute, Link } from "@tanstack/react-router";
import { Portal } from "@/components/trips/Portal";
import { adminMeta } from "@/lib/admin-meta";
export const Route = createFileRoute("/account")({
  head: () => adminMeta("Customer account"),
  component: () => (
    <main className="min-h-screen bg-background px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="mb-8 inline-block font-semibold text-primary">
          Yarra Executive Cars
        </Link>
        <Portal kind="customer" />
      </div>
    </main>
  ),
});
