<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Share suburb photo resolution to keep cards/pages consistent.
- Email template previews send the current editor design through an email-module-protected server function and the shared provider, so the test control never reports a simulated delivery.

- Prepare shared browser PDFs after document saves; ready blobs preserve mobile downloads.
- Shared RouteMap preserves the full Google street image; failed images show unavailable status, not a streetless outline, so visitors are not misled.

- Private portal layout and dashboard mirror the source CRM structure, recoloured through admin-scoped Yarra tokens with native motion and the shared polling notification centre; public presentation stays untouched.

- Private CRM pages live under the authenticated admin subtree with role/module RLS and isolated admin styles; public components stay unchanged during CRM imports.
- Admin account credentials are provisioned through Cloud Auth only, never hardcoded; profiles and protected roles remain separate to prevent privilege escalation.
- Source provider secrets are not imported; payment, email and analytics credentials must remain server-only and unconfigured delivery paths must report unavailable status.

- Homepage sections live in `src/components/site/` (Header, Hero, Sections, Footer) with shared copy/images in `data.ts`; `src/routes/index.tsx` only composes them — keeps content edits in one place.
- Scroll-in animations use the `Reveal` component and CSS utilities in `src/styles.css`, no animation library — keeps the bundle light.
- Scroll-driven effects (pinned stories, parallax, tilt) go through `useScrollFrame`/`tilt` in `src/components/site/motion.ts` writing styles via refs — avoids React re-renders every frame.
- Non-homepage presentation motion is coordinated by PageMotion through the shared header, excluding form fields and preserving visible content; it uses native observers and useScrollFrame with reduced-motion support.
- Homepage and booking use the shared bookable classes in `data.ts`; the Fleet route uses `collection.ts` reference models with brand/body filters, keeping unconfirmed models out of booking capacity rules.
- Intro bounds preload waiting, runs a three-second left/centre/right visual timeline without waiting for playback permission, aligns buffered audio to elapsed motion and stops it at reveal; silent fallback respects browser autoplay restrictions.
- Real vehicle photos retain source and licence data, displayed on a footer-linked attribution page rather than over images — respects licences without cluttering the experience.
- Photography menu/page is replaced by a minimal licence-document link alongside copyright; retain source/modification records to satisfy photo licences.
- Primary navigation uses typed links, a fixed-width full reservation button and an accessible Services dropdown; the logo remains stationary so navigation stays stable.
- Public planners share model/category validation and the server fare function; prestige requests use a separate concierge page, preserving real route measurements and final-quote confirmation.
- The dedicated service overview uses its own categorized catalog and ServicesExperience composition, keeping overview filtering and editorial imagery isolated from homepage service layouts.
- About page presentation lives in `AboutExperience` with native generated editorial assets and shared Reveal/RiverMotion utilities; the route only supplies metadata and composition, keeping page-specific content isolated.
- Journal stories live in blog_posts (public reads published rows), managed by the admin BlogManager with ordering; rich HTML renders in `.blog-prose` on un-nested article routes.
- Contact enquiries use a single-step form and shared Zod validation on client and public server function; privileged insert-only code saves to an RLS-locked table with no visitor access, protecting personal details without requiring sign-in.
- Booking wizard validates trip relationships and vehicle capacity through one shared schema, then inserts private requests server-side; review and receipt explicitly distinguish requests from confirmed reservations.
- Homepage booking uses HomeBooking editorial composition around the compact shared BookingExperience wizard, retaining shared validation and submission so booking flows do not diverge.

- Dedicated service pages use explicit un-nested routes and a shared ServiceDetailExperience with individual service-pages.ts content and metadata, keeping each service independently crawlable without repeating page code.
- Service-specific extended editorial sections live in service-enrichment.ts; footer Experience and FAQ destinations are dedicated public pages with searchable, categorized FAQ content, avoiding homepage-only anchors.
- The selected Glass Arrival lives in Hero with one semantic heading, edge-to-edge cover slideshow, a light contrast overlay, bottom-left controls and GlassPricing; preserve the top/book anchors so shared navigation keeps working.
- GlassPricing allows details only for validated journey information with a calculated fare, passing it through sessionStorage to the noindex details page which applies the same guard; private addresses stay out of URLs and live calculation awaits Maps and owner rates.
- Homepage testimonials show no client images and explicitly label the existing reviews as samples; never present generated identities or ratings as verified clients.
- Shared Button exposes data-slot, variant and size attributes for consistent pointer-only hover, keyboard focus and mobile wrapping; retain icon dimensions and avoid moving navigation tabs or the expanding reservation control.
- Shared Button defaults to the Tailwind relative utility, not unlayered CSS positioning, so caller-supplied fixed, absolute and sticky utilities remain effective.
- Public live chat starts with validated name/email/phone through token-checked server functions; visitors never read chat tables directly, and database triggers sync chats, bookings and enquiries into Customers and admin notifications.
- Chat bookings use the shared validated request saver with token-checked contact identity and chat source; server handoff/closure suppresses AI replies, including in-flight responses.
- Email center and marketing use the shared block EmailDesigner, code-defined built-in/newsletter templates and notify.server sendEvent (per-event on/off and recipients in site_content); Resend key is read only from the RESEND_API_KEY server secret, never stored in tables.
- Payment keys (Stripe secret/webhook) are entered by the owner in Online payments and stored in the no-policy gateway_secrets table, read only by server code; bookings take cash or Stripe Checkout payments via bookingPayment and the /api/public/pay/stripe signed webhook.
- Public Fleet page cards come from the fleet_cards table (managed at /admin/fleet-cards with ordering/visibility); built-in photos use asset_key, uploads use image_url, so the owner can add cars without code changes.
- Hourly hire has its own top-level /hourly-hire page; the old /services/hourly-hire URL redirects there.
- Captcha (Cloudflare Turnstile or Google reCAPTCHA v2) is configured at /admin/captcha: public site keys and per-form toggles in captcha_settings, secrets in gateway_secrets; every public form server function calls verifyCaptcha so the check cannot be skipped from the browser.
- Vehicle plate branding is redrawn from unbranded source photos: a rendered sharp plate (Yarra circle-Y logo plus YARRA / EXECUTIVE CARS, centred with equal side margins, no dashed ring) warped with supersampled perspective, saved as 4:4:4 JPEG or sharp-YUV WebP; never stack on an already branded image, so plates stay crisp.
- Admin Pipeline board uses `.pipeline-board`/`.pipeline-column` CSS in styles.css: a wrapping auto-fit grid, never sideways scroll; set in CSS because unlayered `.admin-glass { min-width:0 }` beats Tailwind widths.
- Admin list tables opt in with `admin-stack` (`admin-stack-wide` for very wide): a container query turns narrow rows into cards labelled by useStackedTables in AdminLayout, so tables never scroll sideways.
- Admin ghost/outline Button hovers use a soft primary tint via `body:has(.admin-portal)` CSS (skips `.bg-primary`/destructive), since `--accent` equals primary and hid their text.
