import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/pay/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const m = await import("@/lib/payments.server");
        const body = await request.text();
        const g = await m.loadStripe();
        const sig = request.headers.get("stripe-signature") ?? "";
        if (!g?.webhook_secret || !(await m.verifyStripe(g.webhook_secret, sig, body))) return new Response("Invalid signature", { status: 400 });
        const ev = JSON.parse(body) as { type: string; data: { object: { id: string; amount_total?: number; payment_intent?: string; payment_status?: string } } };
        const o = ev.data.object;
        if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(ev.type) && o.payment_status === "paid") await m.settleLink(o.id, (o.amount_total ?? 0) / 100, o.payment_intent ?? o.id);
        return Response.json({ received: true });
      },
    },
  },
});
