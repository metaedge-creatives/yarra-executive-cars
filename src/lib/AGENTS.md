# Shared business workflows
- Lead-to-Audience synchronization preserves consent through a database trigger, because creating a lead is not permission to send marketing.
- Booking cash invoices stay unpaid until an explicit collection; atomic accounting functions and Stripe settlement prevent duplicate payments.
- Fare calculations use validated owner rates and Google Routes, never fallback prices or fake distances; browser planners and the admin estimator share them.
- Automatic email attachments use an embedded logo and a server-safe PDF renderer; interactive downloads keep the existing browser renderer for mobile.
- Shared email headers use the public PNG brand asset, because email clients do not reliably display SVG or inline data images.
- Maps Routes keys live in the server-only gateway secrets store and are restricted to Routes API and Places API (New) autocomplete (fare estimates check the gateway store first, then env GOOGLE_API_KEY; place autocomplete checks env GOOGLE_API_KEY first), because browser-referrer restrictions cannot authorize private route requests.
