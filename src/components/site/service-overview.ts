import airport from "@/assets/services-airport-welcome-branded.jpg";
import corporate from "@/assets/corporate-southbank-grounded-branded.jpg";
import hotel from "@/assets/silver-southbank-grounded-branded.jpg";
import riverside from "@/assets/yarra-southbank-grounded-branded.jpg";
import welcome from "@/assets/yarra-welcome-grounded.jpg";
import { fleet, img } from "./data";

export const serviceOverview = [
  { title: "Executive Cars Melbourne", category: "City travel", image: riverside, text: "A refined way to move through Melbourne, from a city appointment to an important evening arrival.", details: ["Private journeys", "Executive comfort"] },
  { title: "Corporate Cars Melbourne", category: "Business", image: corporate, text: "Considered transport for teams, visiting colleagues and clients, with a professional welcome at every stop.", details: ["Client arrivals", "Team travel"] },
  { title: "Luxury Melbourne Airport Transfers", category: "Airport & hotel", image: airport, text: "Start or finish your flight with a private chauffeur transfer between the airport and your Melbourne destination.", details: ["Airport pick-ups", "Departure transfers"] },
  { title: "Private Chauffeur Hire Melbourne", category: "City travel", image: welcome, text: "Make the day your own with a chauffeur for personal appointments, private visits and time around the city.", details: ["Hourly journeys", "Personal itineraries"] },
  { title: "Business Chauffeur Hire Melbourne", category: "Business", image: img.interior, text: "Room to prepare, a quiet moment between meetings and a journey planned around your business schedule.", details: ["Meeting itineraries", "Multi-stop travel"] },
  { title: "Town Car Hire Melbourne", category: "City travel", image: fleet[1]?.image ?? hotel, text: "Understated style for everyday city journeys, restaurant arrivals and travel across Melbourne.", details: ["City transfers", "Private pick-ups"] },
  { title: "Executive Corporate Car Service", category: "Business", image: corporate, text: "A polished transport experience for executives and important guests, from the first welcome to the final arrival.", details: ["Executive guests", "Corporate itineraries"] },
  { title: "Hotel Transfers Melbourne", category: "Airport & hotel", image: hotel, text: "Connect your hotel stay with airports, meetings and city destinations through a private chauffeur journey.", details: ["Hotel pick-ups", "Guest transfers"] },
  { title: "Corporate Cabs Melbourne", category: "Business", image: fleet[0]?.image ?? corporate, text: "An executive alternative to everyday cab travel, with a reserved vehicle and a professional chauffeur.", details: ["Business transfers", "Pre-booked travel"] },
  { title: "Silver Executive Cars Melbourne", category: "City travel", image: hotel, text: "An elegant silver-car arrival for your Melbourne journey. Share your preferred vehicle presentation with our team.", details: ["Silver-car preference", "Executive journeys"] },
] as const;