import { DEFAULT_STYLE, newBlock, uid, type Block, type EmailDesign } from "./email-design";

const H = (text: string, align: "left" | "center" = "left"): Block => ({ id: uid(), type: "heading", text, align });
const T = (html: string): Block => ({ id: uid(), type: "text", html });
const D = (rows: [string, string][]): Block => ({ id: uid(), type: "details", rows: rows.map(([label, value]) => ({ label, value })) });
const B = (label: string, path: string): Block => ({ id: uid(), type: "button", label, url: `https://yarraexecutivecars.com${path}`, align: "center" });
const N = (text: string): Block => ({ id: uid(), type: "note", text });
const L = (items: string[]): Block => ({ id: uid(), type: "list", items });
const d = (preheader: string, blocks: Block[]): EmailDesign => ({ v: 2, preheader, style: DEFAULT_STYLE, blocks: [newBlock("header"), ...blocks, newBlock("footer")] });

export const BUILTINS: Record<string, { subject: string; design: () => EmailDesign }> = {
  "Journey update": { subject: "{{booking_number}}: {{status}}", design: () => d("Your Yarra journey update", [
    H("Your journey update"), T("<p>Hi {{name}}, here is the latest update for your journey with Yarra Executive Cars.</p>"),
    D([["Booking", "{{booking_number}}"], ["Status", "{{status}}"], ["Pickup", "{{pickup}}"], ["Destination", "{{dropoff}}"], ["Pickup date and time", "{{date}}"], ["Chauffeur", "{{chauffeur}}"], ["Vehicle", "{{vehicle}}"]]),
    { id: uid(), type: "button", label: "View your journey", url: "{{trip_url}}", align: "center" },
    N("This link is private. Share it only with people travelling on your booking. Reply to this email if you need help."),
  ]) },
  "New live chat alert (admin)": { subject: "New live chat from {{name}}", design: () => d("{{name}} just started a chat on your website", [
    H("New live chat started"), T("<p>A visitor has just opened a chat on the Yarra website. Here are their details:</p>"),
    D([["Name", "{{name}}"], ["Email", "{{email}}"], ["Phone", "{{phone}}"]]), B("Open live chat", "/admin/chats"),
  ]) },
  "Booking received": { subject: "We've received your booking, {{name}}", design: () => d("Your Yarra booking request is in", [
    H("Thank you, {{name}}"), T("<p>Your booking request has been received. Our team will confirm your chauffeur and vehicle shortly.</p>"),
    D([["Booking #", "{{booking_number}}"], ["Pickup", "{{pickup}}"], ["Drop-off", "{{dropoff}}"], ["Date & time", "{{date}}"], ["Estimated fare", "{{fare}}"], ["Payment", "{{payment_details}}"]]),
    N("Need to change something? Simply reply to this email or call us any time - we're available 24/7."),
  ]) },
  "Booking confirmed": { subject: "Your Yarra chauffeur is confirmed", design: () => d("Your ride is confirmed", [
    H("Your ride is confirmed"), T("<p>Hi {{name}}, great news - your booking is confirmed. Your chauffeur will arrive 10 minutes before pickup.</p>"),
    D([["Pickup", "{{pickup}}"], ["Date & time", "{{date}}"], ["Chauffeur", "{{chauffeur}}"], ["Vehicle", "{{vehicle}}"]]),
    L(["Complimentary waiting time included", "Flight tracking for airport pickups", "Bottled water and phone chargers on board"]),
  ]) },
  "Enquiry reply": { subject: "Thanks for contacting Yarra Executive Cars", design: () => d("We've received your message", [
    H("Hello {{name}},"), T("<p>Thank you for getting in touch. A member of our team has received your message and will reply within a few hours.</p><p>For urgent bookings, please call us directly - we are available 24/7.</p>"),
    B("Book online now", "/booking"),
  ]) },
  "Quote": { subject: "Your Yarra quote {{number}}", design: () => d("Your personalised quote is ready", [
    H("Your personalised quote"), T("<p>Hi {{name}}, thank you for considering Yarra Executive Cars. Here is your quote:</p>"),
    D([["Quote number", "{{number}}"], ["Journey", "{{pickup}} → {{dropoff}}"], ["Total", "{{total}} (Excl. GST)"], ["Valid until", "{{valid_until}}"]]),
    T("<p>To accept, simply reply to this email and we will lock in your booking.</p>"),
  ]) },
  "Invoice": { subject: "Invoice {{number}} from Yarra Executive Cars", design: () => d("Invoice {{number}} - {{total}}", [
    H("Invoice {{number}}"), T("<p>Hi {{name}}, thank you for travelling with us. Please find your invoice summary below.</p>"),
    D([["Amount due", "{{total}}"], ["Due date", "{{due_date}}"], ["Payment method", "{{method}}"]]), N("This invoice remains unpaid until payment is received. Please use the invoice number as your reference."),
  ]) },
  "Payment link": { subject: "Secure payment link for invoice {{number}} - {{amount}}", design: () => d("Pay {{amount}} securely online", [
    H("Your secure payment link", "center"), T("<p style=\"text-align:center\">Hi {{name}}, thank you for choosing Yarra Executive Cars. Your booking has been verified - you can now pay securely online by card.</p>"),
    D([["Invoice", "{{number}}"], ["Journey", "{{pickup}} → {{dropoff}}"], ["Date & time", "{{date}}"], ["Amount to pay", "{{amount}}"]]),
    { id: uid(), type: "button", label: "Pay {{amount}} now", url: "{{pay_url}}", align: "center" },
    N("Payments are processed securely by {{provider}}. Your card details never reach us. You'll receive a receipt as soon as the payment goes through."),
  ]) },
  "Payment receipt": { subject: "Payment received - thank you", design: () => d("We've received your payment", [
    H("Payment received", "center"), T("<p style=\"text-align:center\">Hi {{name}}, we have received your payment of <strong>{{amount}}</strong> for invoice {{number}}. Thank you!</p>"),
    D([["Invoice", "{{number}}"], ["Receipt", "{{receipt}}"], ["Payment method", "{{method}}"], ["Amount received", "{{amount}}"]]),
  ]) },
  "New booking alert (admin)": { subject: "New booking from {{name}} - {{date}}", design: () => d("A new booking just came in", [
    H("New booking received"), T("<p>A customer has just booked on the website. Here are the details:</p>"),
    D([["Customer", "{{name}}"], ["Phone", "{{phone}}"], ["Email", "{{email}}"], ["Pickup", "{{pickup}}"], ["Drop-off", "{{dropoff}}"], ["Date & time", "{{date}}"], ["Vehicle", "{{vehicle}}"], ["Passengers", "{{passengers}}"], ["Estimated fare", "{{fare}}"]]),
    B("Open bookings", "/admin/bookings"),
  ]) },
  "Trip completed": { subject: "Thank you for riding with Yarra, {{name}}", design: () => d("We hope you enjoyed your journey", [
    H("Thank you for travelling with us", "center"), T("<p style=\"text-align:center\">Hi {{name}}, we hope you enjoyed your journey with Yarra Executive Cars. It was a pleasure having you on board.</p>"),
    B("Book your next ride", "/booking"),
  ]) },
  "Booking cancelled": { subject: "Your Yarra booking has been cancelled", design: () => d("Your booking has been cancelled", [
    H("Booking cancelled"), T("<p>Hi {{name}}, your booking below has been cancelled. If this is a mistake or you'd like to rebook, just reply to this email or call us.</p>"),
    D([["Pickup", "{{pickup}}"], ["Date & time", "{{date}}"]]), B("Make a new booking", "/booking"),
  ]) },
  "New form submission (admin)": { subject: "New website message from {{name}}", design: () => d("Someone filled in a form on your website", [
    H("New form submission"), T("<p>A visitor has sent a message through the website:</p>"),
    D([["Name", "{{name}}"], ["Email", "{{email}}"], ["Phone", "{{phone}}"], ["Form", "{{source}}"], ["Subject", "{{subject}}"]]),
    N("{{message}}"), B("Open form submissions", "/admin/messages"),
  ]) },
  "Payment received (admin)": { subject: "Payment received: {{amount}} from {{name}}", design: () => d("A payment has been received", [
    H("Payment received"), D([["Customer", "{{name}}"], ["Amount", "{{amount}}"], ["Invoice", "{{number}}"], ["Method", "{{method}}"], ["Receipt", "{{receipt}}"]]),
    B("Open payments", "/admin/receipts"),
  ]) },
};
