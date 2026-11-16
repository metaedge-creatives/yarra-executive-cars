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
  phone: "+00 000 000 000",
  email: "info@yarraexecutivecars.com",
  bookingsEmail: "bookings@yarraexecutivecars.com",
  address: "Head office address",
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
  { name: "Luxury SUV", model: "Mercedes-Benz GLS, BMW X7 or Range Rover", text: "Commanding presence and generous space for families and extra luggage.", pax: 4, bags: "4 large + 2 small", image: fleetSuv },
  { name: "Luxury MPV", model: "Mercedes-Benz V-Class or similar", text: "Facing seats and room for small groups, roadshows and airport transfers.", pax: 7, bags: "5 large + 4 small", image: fleetMpv },
  { name: "Prestige Saloon", model: "Rolls-Royce Ghost or Bentley Flying Spur", text: "Exceptional refinement for VIP travel, important arrivals and private occasions.", pax: 3, bags: "2 large", image: ghostPhoto },
  { name: "People Mover", model: "Mercedes-Benz Sprinter", text: "Group chauffeur journeys with seating and luggage capacity confirmed before travel.", pax: 7, bags: "Confirm with team", image: sprinterPhoto },
];

export const faqs = [
  { q: "How do I book a chauffeur?", a: "Call our reservations team, send an email or use the quote form. Share the date, pick-up, destination and passenger numbers and we confirm your car and fixed price in writing, usually within minutes." },
  { q: "Are your prices fixed or metered?", a: "Every journey is quoted as a fixed fare before you travel. No meters, no surge pricing and no surprise extras. tolls, parking and airport fees are included." },
  { q: "Do you monitor flight arrivals?", a: "Yes. We track your flight in real time and adjust the pick-up for early or delayed landings. Your chauffeur waits in arrivals with a name board at no extra charge." },
  { q: "How far in advance should I book?", a: "We suggest 24 hours' notice for airport and corporate travel so we can allocate the right car and chauffeur, but we gladly take same-day requests whenever a car is free." },
  { q: "Which vehicles are in your fleet?", a: "Executive sedans, premium saloons, luxury SUVs and people movers. all late model, immaculately presented and fully insured." },
  { q: "Do you offer hourly and full-day hire?", a: "We do. As-directed hire suits roadshows, meetings, events and tours, with your chauffeur and vehicle staying with you for the whole booking." },
  { q: "How can I pay? Do you offer corporate accounts?", a: "We accept card, bank transfer and monthly invoicing. Corporate accounts get consolidated billing, reporting and priority booking." },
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
