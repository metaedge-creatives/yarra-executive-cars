import { DEFAULT_STYLE, newBlock, uid, type Block, type Col, type EmailDesign } from "./email-design";

const SITE = "https://goldwingexecutivecars.com.au";
const IMG = (n: string) => `${SITE}/__l5e/assets-v1/${n}`;
void IMG;
const H = (text: string, align: "left" | "center" = "left"): Block => ({ id: uid(), type: "heading", text, align });
const T = (html: string): Block => ({ id: uid(), type: "text", html });
const B = (label: string, path = "/booking"): Block => ({ id: uid(), type: "button", label, url: path.startsWith("http") || path.startsWith("tel:") ? path : SITE + path, align: "center" });
const N = (text: string): Block => ({ id: uid(), type: "note", text });
const L = (items: string[]): Block => ({ id: uid(), type: "list", items });
const DV: Block = { id: "dv", type: "divider" };
const C = (cols: [string, string][]): Block => ({ id: uid(), type: "columns", cols: cols.map(([title, text]): Col => ({ src: "", title, text, label: "Learn more", url: `${SITE}/services` })) });
const IT = (title: string, html: string, label = "Find out more", side: "left" | "right" = "left"): Block => ({ id: uid(), type: "imageText", src: "", title, html, label, url: `${SITE}/services`, side });
const CP = (title: string, code: string, text: string): Block => ({ id: uid(), type: "coupon", title, code, text });
const TS = (quote: string, author: string, role: string): Block => ({ id: uid(), type: "testimonial", quote, author, role });
const CD = (title: string, text: string, price: string): Block => ({ id: uid(), type: "card", src: "", title, text, price, label: "Book this car", url: `${SITE}/booking` });
const BB = (a: string, b: string): Block => ({ id: uid(), type: "buttons", a: { label: a, url: `${SITE}/booking` }, b: { label: b, url: "tel:1300465394" } });
const SO = (): Block => newBlock("social");

const d = (preheader: string, blocks: Block[], style: Partial<EmailDesign["style"]> = {}): EmailDesign => ({
  v: 2, preheader, style: { ...DEFAULT_STYLE, ...style },
  blocks: [newBlock("header"), ...blocks.map((b) => ({ ...b, id: uid() })), SO(), newBlock("footer")],
});

export type Newsletter = { key: string; name: string; category: string; subject: string; design: () => EmailDesign };

export const NEWSLETTERS: Newsletter[] = [
  { key: "welcome", name: "Welcome to Goldwing", category: "Welcome", subject: "Welcome to Goldwing, {{first_name}}", design: () => d("Your chauffeur, whenever you need one", [
    H("Welcome aboard, {{first_name}}", "center"), T("<p style=\"text-align:center\">Thank you for joining Goldwing Executive Cars. From airport runs to board meetings, we make every journey calm, punctual and comfortable.</p>"),
    C([["Airport transfers", "Flight tracking and meet & greet at every terminal."], ["Corporate travel", "Accounts, invoicing and priority booking."], ["Special events", "Weddings, galas and race days in style."]]),
    B("Book your first ride"),
  ]) },
  { key: "monthly", name: "Monthly newsletter", category: "Newsletter", subject: "Goldwing news — this month", design: () => d("What's new at Goldwing this month", [
    H("This month at Goldwing"), T("<p>Hi {{first_name}}, here's a quick look at what's new — from our fleet to upcoming events around Melbourne.</p>"),
    IT("New: Mercedes-Benz V-Class", "<p>Our new people mover seats up to 7 in executive comfort — perfect for teams and families.</p>", "See the fleet"),
    IT("Spring racing season", "<p>Book early for Cup week — our most popular dates fill fast.</p>", "Reserve now", "right"),
    DV, TS("Always on time and the car is spotless. Goldwing is our go-to for client pickups.", "Daniel K.", "Operations Manager"), B("Book a chauffeur"),
  ]) },
  { key: "offer", name: "Special offer", category: "Promotions", subject: "{{first_name}}, 15% off your next ride", design: () => d("A thank-you offer just for you", [
    H("A little thank-you", "center"), T("<p style=\"text-align:center\">Enjoy 15% off your next booking with Goldwing Executive Cars.</p>"),
    CP("15% off your next ride", "GOLD15", "Valid on all bookings made before the end of the month."), B("Claim my discount"),
  ]) },
  { key: "airport", name: "Airport transfer promo", category: "Promotions", subject: "Stress-free airport transfers from $95", design: () => d("Flight tracking, meet & greet, free waiting time", [
    H("Land relaxed. We'll be waiting."), T("<p>Our chauffeurs track your flight and meet you at arrivals with a name board — no queues, no surge pricing.</p>"),
    L(["Flight tracking on every booking", "Complimentary waiting time", "Fixed, upfront fares (Excl. GST)", "Bottled water and phone chargers"]),
    BB("Book airport transfer", "Call 1300 GOLDWING"),
  ]) },
  { key: "corporate", name: "Corporate accounts", category: "Business", subject: "A chauffeur service built for your business", design: () => d("Monthly invoicing, priority booking, dedicated support", [
    H("Executive travel, simplified"), T("<p>Give your team and clients a dependable chauffeur service with one monthly invoice.</p>"),
    C([["Monthly invoicing", "One tidy invoice with every trip itemised."], ["Priority booking", "Guaranteed availability for your account."]]),
    TS("Goldwing has made client hospitality effortless for our firm.", "Rachel T.", "Executive Assistant, Law firm"), B("Open a corporate account", "/contact"),
  ]) },
  { key: "wedding", name: "Wedding cars", category: "Events", subject: "Arrive beautifully on your wedding day", design: () => d("Luxury wedding cars with professional chauffeurs", [
    H("Your day, perfectly driven", "center"), { id: "", type: "image", src: "", alt: "Wedding car" },
    T("<p style=\"text-align:center\">Immaculate Mercedes-Benz vehicles, ribbons included, and chauffeurs who keep the day running on time.</p>"),
    B("Request a wedding quote", "/contact"),
  ]) },
  { key: "raceday", name: "Event / race day", category: "Events", subject: "Race day in style — book your chauffeur", design: () => d("Skip the parking and the queues", [
    H("Race day, done properly"), T("<p>Door-to-gate drop-off and pickup for you and your group. Enjoy the day — we'll handle the drive.</p>"),
    CD("Mercedes-Benz V-Class", "Up to 7 guests with luggage space.", "From $180"), B("Book race day"),
  ]) },
  { key: "christmas", name: "Christmas & New Year", category: "Seasonal", subject: "Season's greetings from Goldwing", design: () => d("Book your festive season rides early", [
    H("Season's greetings, {{first_name}}", "center"), T("<p style=\"text-align:center\">Thank you for travelling with us this year. Christmas parties and New Year's Eve book out quickly — reserve your ride today.</p>"),
    CP("Festive season special", "MERRY10", "10% off rides between 1 Dec and 2 Jan."), B("Book festive rides"),
  ], { brand: "#B8862B" }) },
  { key: "newcar", name: "New vehicle in the fleet", category: "Announcements", subject: "Meet the newest member of our fleet", design: () => d("Introducing our latest Mercedes-Benz", [
    H("Introducing the new S-Class"), CD("Mercedes-Benz S-Class", "Our flagship sedan: massage seats, rear climate control and whisper-quiet comfort.", "From $149"),
    T("<p>Request it by name on your next booking.</p>"), B("Book the S-Class"),
  ]) },
  { key: "review", name: "Review request", category: "Feedback", subject: "How was your ride, {{first_name}}?", design: () => d("Your feedback helps us improve", [
    H("How did we do?", "center"), T("<p style=\"text-align:center\">We'd love to hear about your recent journey. It takes less than a minute and helps other travellers choose with confidence.</p>"),
    { id: "", type: "button", label: "Leave a review", url: "https://google.com/maps", align: "center" },
  ]) },
  { key: "winback", name: "We miss you", category: "Re-engagement", subject: "It's been a while, {{first_name}}", design: () => d("Here's something to welcome you back", [
    H("We've missed you"), T("<p>It's been a little while since your last ride. Here's a small welcome-back gift.</p>"),
    CP("20% off your return ride", "WELCOMEBACK", "Valid for 30 days."), B("Book now"),
  ]) },
  { key: "loyalty", name: "Loyalty thank-you", category: "Loyalty", subject: "Thank you for being a valued client", design: () => d("A thank-you from all of us", [
    H("Thank you, {{first_name}}", "center"), T("<p style=\"text-align:center\">Clients like you are the reason we do what we do. As a thank-you, your next upgrade is on us.</p>"),
    N("Mention LOYAL on your next booking for a free vehicle upgrade (subject to availability)."), B("Book my upgrade"),
  ]) },
  { key: "hours", name: "Holiday hours / notice", category: "Announcements", subject: "Holiday booking notice", design: () => d("Important booking information", [
    H("Holiday booking notice"), T("<p>We're operating 24/7 through the holidays. To guarantee your preferred vehicle, please book at least 48 hours ahead.</p>"),
    { id: "", type: "details", rows: [{ label: "Office hours", value: "8am – 6pm" }, { label: "Bookings", value: "24/7 online & phone" }, { label: "Phone", value: "1300 GOLDWING" }] }, B("Book ahead"),
  ]) },
  { key: "blog", name: "Blog digest", category: "Newsletter", subject: "Travel tips from the Goldwing journal", design: () => d("Our latest articles", [
    H("From the Goldwing journal"), IT("How to beat airport stress", "<p>Five tips from our chauffeurs for a smoother trip.</p>", "Read article"),
    IT("Choosing the right vehicle for your group", "<p>Sedan, SUV or people mover — here's how to pick.</p>", "Read article", "right"), B("Visit the blog", "/blog"),
  ]) },
  { key: "referral", name: "Referral programme", category: "Loyalty", subject: "Give $20, get $20", design: () => d("Share Goldwing with friends", [
    H("Share the comfort", "center"), T("<p style=\"text-align:center\">Refer a friend and you'll both get $20 off your next ride.</p>"),
    CP("Your referral code", "GW-{{first_name}}", "Your friend enters this code when booking."), B("Share now"),
  ]) },
  { key: "lastminute", name: "Last-minute availability", category: "Promotions", subject: "Chauffeurs available this weekend", design: () => d("Limited cars still available", [
    H("Still need a ride this weekend?"), T("<p>We have a few executive vehicles still available. Book now to secure yours.</p>"), BB("Book now", "Call us"),
  ]) },
  { key: "service", name: "Service announcement", category: "Announcements", subject: "An update on our service", design: () => d("News about your Goldwing service", [
    H("A quick update"), T("<p>Hi {{first_name}}, we wanted to let you know about an improvement to our service.</p><p>Write your announcement here.</p>"), N("No action is needed from you."),
  ]) },
  { key: "invite", name: "Event invitation", category: "Events", subject: "You're invited", design: () => d("Join us for an exclusive event", [
    H("You're invited", "center"), { id: "", type: "image", src: "", alt: "Event" },
    { id: "", type: "details", rows: [{ label: "Date", value: "Friday 14 November" }, { label: "Time", value: "6:00 pm" }, { label: "Venue", value: "Southbank, Melbourne" }] },
    B("RSVP", "/contact"),
  ]) },
  { key: "survey", name: "Survey / feedback", category: "Feedback", subject: "2 minutes to help us improve?", design: () => d("Tell us what matters to you", [
    H("Help shape our service"), T("<p>Answer three quick questions and go into the draw for a free airport transfer.</p>"), B("Start survey", "/contact"),
  ]) },
  { key: "plain", name: "Plain letter", category: "Basic", subject: "A note from Goldwing", design: () => d("", [
    T("<p>Dear {{first_name}},</p><p>Write your message here.</p><p>Kind regards,<br/>The Goldwing team</p>"),
  ]) },
];

export const NEWSLETTER_CATEGORIES = ["All", ...Array.from(new Set(NEWSLETTERS.map((n) => n.category)))];
