import { createFileRoute } from '@tanstack/react-router';
import { HourlyExperience } from '@/components/site/HourlyExperience';
import { pageHead } from '@/components/site/ContentPage';
export const Route=createFileRoute('/hourly-hire')({head:()=>pageHead('Hourly Chauffeur Hire','Reserve a private chauffeur by the hour with Yarra Executive Cars. Flexible itineraries, your choice of car and clear hourly rates.'),component:HourlyExperience});
