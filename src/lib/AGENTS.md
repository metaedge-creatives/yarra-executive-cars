# Shared business workflows
- Lead-to-Audience synchronization preserves consent through a database trigger, because creating a lead is not permission to send marketing.
- Booking cash invoices stay unpaid until an explicit collection; atomic accounting functions and Stripe settlement prevent duplicate payments.
- Fare calculations share validated saved distance rates, owner-authorized market hourly defaults and model-specific prestige tariffs; Google Routes supplies real distance and duration, never fabricated measurements.
- Automatic email attachments use an embedded logo and a server-safe PDF renderer; interactive downloads keep the existing browser renderer for mobile.
- Shared email headers use the public PNG brand asset, because email clients do not reliably display SVG or inline data images.
- Routes and Places check the server GOOGLE_API_KEY first, then the locked gateway store, so a stale saved key cannot override the active key; API restrictions must permit Routes and Places (New).
- Route maps come from the server as a Maps Static image (key never sent to browsers), with an outline drawn from the Routes polyline when Static is unavailable; fare responses include every vehicle class so details pages compare them.
- Planner Book now popups submit through the shared booking schema; the server marks Rolls-Royce/Bentley/Range Rover requests as prestige enquiries. Team-created bookings start confirmed and are paid from the booking page (emailed card link or cash).
- Every booking gets a unique sequential booking_number (YEC-xxxxxx) from a database default; customers and admin see it instead of id fragments.
