import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, pageHead } from "@/components/site/ContentPage";
import { PayidPayment } from "@/components/site/PayidPayment";

export const Route = createFileRoute("/payment/$token")({
  head: () => { const h = pageHead("PayID Payment", "Pay for your Yarra Executive Cars booking by PayID and upload your payment receipt."); return { meta: [...h.meta, { name: "robots", content: "noindex, nofollow" }] }; },
  component: PaymentPage,
});

function PaymentPage() {
  const { token } = Route.useParams();
  const valid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token);
  return <ContentPage title="PayID payment" intro="Pay with the details below, then upload your receipt. Our team checks every payment before a booking is marked paid.">
    <div className="mx-auto max-w-2xl">{valid ? <PayidPayment token={token} /> : <p role="alert" className="rounded-2xl border border-border p-5 text-lg">This payment link is not valid. Please use the link from your booking email or contact us.</p>}</div>
  </ContentPage>;
}
