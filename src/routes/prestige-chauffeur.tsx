import { createFileRoute } from '@tanstack/react-router';
import { BookingExperience } from '@/components/site/BookingExperience';
import { pageHead } from '@/components/site/ContentPage';
export const Route=createFileRoute('/prestige-chauffeur')({head:()=>pageHead('Prestige Chauffeur Enquiries','Request a Rolls-Royce Ghost or Phantom chauffeur with Yarra Executive Cars. Separate prestige estimates and personal confirmation.'),component:PrestigePage});
function PrestigePage(){return <BookingExperience prestige/>;}