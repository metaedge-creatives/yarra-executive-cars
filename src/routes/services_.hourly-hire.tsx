import { createFileRoute } from '@tanstack/react-router';
import { HourlyExperience } from '@/components/site/HourlyExperience';
import { pageHead } from '@/components/site/ContentPage';
export const Route=createFileRoute('/services_/hourly-hire')({head:()=>pageHead('Hourly Chauffeur Hire','Reserve a private Mercedes-Benz or BMW chauffeur by the hour with Yarra Executive Cars. Flexible itineraries and market-based estimates.'),component:HourlyExperience});