import airport from "@/assets/services-airport-welcome-branded.jpg";
import corporate from "@/assets/corporate-southbank-grounded-branded.jpg";
import hotel from "@/assets/silver-southbank-grounded-branded.jpg";
import riverside from "@/assets/yarra-southbank-grounded-branded.jpg";
import welcome from "@/assets/yarra-welcome-grounded.jpg";
import town from "@/assets/chauffeur-town-arrival.jpg";
import hotelEntrance from "@/assets/hero-glass-hotel-soft-branded.jpg";
import terminal from "@/assets/chauffeur-terminal-arrival.jpg";
import corporateArrival from "@/assets/services-corporate-arrival.jpg";
import hotelTransfer from "@/assets/services-hotel-transfer.jpg";
import { fleet, img } from "./data";

export const serviceOverview = [
  { title: "Executive Cars ", category: "City travel", image: riverside, text: "A refined way to move through your city, from a city appointment to an important evening arrival.", details: ["Private journeys", "Executive comfort"] },
  { title: "Corporate Cars ", category: "Business", image: corporate, text: "Considered transport for teams, visiting colleagues and clients, with a professional welcome at every stop.", details: ["Client arrivals", "Team travel"] },
  { title: "Luxury Airport Transfers", category: "Airport & hotel", image: airport, text: "Start or finish your flight with a private chauffeur transfer between the airport and your destination.", details: ["Airport pick-ups", "Departure transfers"] },
  { title: "Private Chauffeur Hire ", category: "City travel", image: hotelEntrance, text: "Make the day your own with a chauffeur for personal appointments, private visits and time around the city.", details: ["Hourly journeys", "Personal itineraries"] },
  { title: "Business Chauffeur Hire ", category: "Business", image: img.interior, text: "Room to prepare, a quiet moment between meetings and a journey planned around your business schedule.", details: ["Meeting itineraries", "Multi-stop travel"] },
  { title: "Town Car Hire ", category: "City travel", image: town, text: "Understated style for everyday city journeys, restaurant arrivals and travel across the city.", details: ["City transfers", "Private pick-ups"] },
  { title: "Executive Corporate Car Service", category: "Business", image: corporateArrival, text: "A polished transport experience for executives and important guests, from the first welcome to the final arrival.", details: ["Executive guests", "Corporate itineraries"] },
  { title: "Hotel Transfers ", category: "Airport & hotel", image: hotelTransfer, text: "Connect your hotel stay with airports, meetings and city destinations through a private chauffeur journey.", details: ["Hotel pick-ups", "Guest transfers"] },
  { title: "Corporate Cabs ", category: "Business", image: terminal, text: "An executive alternative to everyday cab travel, with a reserved vehicle and a professional chauffeur.", details: ["Business transfers", "Pre-booked travel"] },
  { title: "Silver Executive Cars", category: "City travel", image: hotel, text: "An elegant silver-car arrival for your journey. Share your preferred vehicle presentation with our team.", details: ["Silver-car preference", "Executive journeys"] },
] as const;