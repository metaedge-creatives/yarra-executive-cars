import heroChauffeur from "@/assets/corporate-southbank-grounded-branded.jpg";
import airport from "@/assets/chauffeur-terminal-arrival-yarra.webp";
import interior from "@/assets/interior-cool.jpg";
import luggage from "@/assets/silver-southbank-grounded-branded.jpg";
import corporate from "@/assets/yarra-southbank-grounded-branded.jpg";
import sedanPhoto from "@/assets/fleet-sclass-grounded-yarra.webp";
import execPhoto from "@/assets/fleet-eclass-grounded-yarra.webp";
import suvPhoto from "@/assets/fleet-range-rover-grounded-yarra.webp";
import mpvPhoto from "@/assets/fleet-vclass-grounded-yarra.webp";
import ghostPhoto from "@/assets/fleet-ghost-grounded-yarra.webp";
import sprinterPhoto from "@/assets/fleet-sprinter-grounded-yarra.webp";
import photoCredits from "@/assets/fleet-photo-credits.json";

const fleetSedan = sedanPhoto;
const fleetExec = execPhoto;
const fleetSuv = suvPhoto;
const fleetMpv = mpvPhoto;
const rolls = ghostPhoto;
export { photoCredits };

export const img = { heroChauffeur, airport, interior, luggage, corporate, rolls };

export const contact = {
  phone: "",
  email: "info@yarraexecutivecars.com",
  bookingsEmail: "bookings@yarraexecutivecars.com",
  address: "",
};

export const services = [
  { title: "Executive Cars", text: "Fixed-price executive transfers for business travellers, day or night.", image: heroChauffeur },
  { title: "Corporate Cars", text: "Accounts, meetings and roadshows handled with discretion and precise timing.", image: corporate },
  { title: "Luxury Airport Transfers", text: "Flight-tracked, chauffeur-driven airport transfers in luxury vehicles.", image: airport },
  { title: "Private Chauffeur Hire", text: "Your own chauffeur by the hour, half day or full day. on your schedule.", image: interior },
  { title: "Business Chauffeur Hire", text: "Dependable transfers with fixed rates for busy corporate calendars.", image: corporate },
  { title: "Town Car Hire", text: "Classic chauffeured town cars for a refined arrival at any address.", image: fleetSedan },
  { title: "Hotel Transfers", text: "Seamless hotel-to-airport and hotel-to-venue transfers for guests and VIPs.", image: luggage },
  { title: "Events & Delegations", text: "Conference, event and delegation transport managed end to end.", image: rolls },
  { title: "Corporate Cabs", text: "A polished alternative to the everyday cab, with a professional chauffeur.", image: fleetExec },
];

export const fleet = [
  { name: "Premium Sedan", model: "Mercedes-Benz S-Class or BMW 7 Series", text: "Flagship comfort and quiet refinement for VIP guests and important arrivals.", pax: 3, bags: "2 large + 2 small", image: fleetSedan },
  { name: "Executive Sedan", model: "Mercedes-Benz E-Class or BMW 5 Series", text: "Discreet, polished and perfect for daily corporate travel and airport runs.", pax: 3, bags: "2 large + 2 small", image: fleetExec },
  { name: "Luxury SUV", model: "G-Wagon, BMW X5, Range Rover, GLS, GLE, X7 or Audi Q7", text: "Commanding presence and generous space for families and extra luggage.", pax: 4, bags: "4 large + 2 small", image: fleetSuv },
  { name: "Luxury MPV", model: "Mercedes-Benz V-Class or similar", text: "Facing seats and room for small groups, roadshows and airport transfers.", pax: 7, bags: "5 large + 4 small", image: fleetMpv },
  { name: "Prestige Saloon", model: "Rolls-Royce Ghost or Phantom", text: "Exceptional refinement for VIP travel, important arrivals and private occasions.", pax: 3, bags: "2 large", image: ghostPhoto },
  { name: "People Mover", model: "Mercedes-Benz Sprinter, 12 to 16 seats", text: "Group chauffeur journeys with a manual quote based on seating and luggage requirements.", pax: 16, bags: "Confirm with team", image: sprinterPhoto },
];

export const faqs = [
 {q:"How do I book a chauffeur?",a:"Use the booking form or live chat to send your journey request. Our team confirms the car, availability and final fare."},
 {q:"Can I see a fare before booking?",a:"Use Pricing for a route-based estimate. Confirm GST, extras and the final quotation with our team before travel."},
 {q:"What flight details should I share?",a:"Include your flight number, terminal and arrival time. Our team will confirm the meeting point and pickup arrangements."},
 {q:"Can I choose a model and colour?",a:"Choose your preferred model and Black, White or a custom colour when booking. Availability requires team confirmation."},
 {q:"Do you offer hourly hire?",a:"Yes. Select Hourly hire and enter your requested duration and pickup address."},
 {q:"How can I pay?",a:"Select Card, Cash, PayID, EFT or Cab Charge in your booking request. Our team will confirm payment arrangements."},
];

export const testimonials = [
  { name: "Charlotte Bennett", role: "Private client", text: "From the moment the door opened, everything felt effortless. Spotless car, perfectly on time and the most courteous chauffeur." },
  { name: "James Whitmore", role: "Managing Director", text: "We moved our whole leadership team through a three-day roadshow without a single hiccup. Truly world-class." },
  { name: "Oliver Hastings", role: "Frequent flyer", text: "My driver was waiting at arrivals even though my flight landed early. Calm, professional and the car was immaculate." },
  { name: "Eleanor Price", role: "Hotel concierge", text: "Our guests always come back delighted. Yarra is the only chauffeur service we recommend without hesitation." },
  { name: "Harriet Collins", role: "Event planner", text: "Twelve cars, one evening, perfect timing. Every guest arrived relaxed and right on schedule." },
  { name: "William Ashford", role: "Business traveller", text: "Quiet cabin, Wi-Fi and a chauffeur who knows the city. I get real work done between meetings." },
];


export const brand = "Yarra Executive Cars";
