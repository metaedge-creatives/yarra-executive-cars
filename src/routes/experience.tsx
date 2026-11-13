import { createFileRoute } from '@tanstack/react-router';
import { pageHead } from '@/components/site/ContentPage';
import { ExperiencePage } from '@/components/site/ExperiencePage';
export const Route=createFileRoute('/experience')({head:()=>pageHead('The Yarra Experience','Discover personally arranged chauffeur travel with Yarra Executive Cars. Explore journey planning, vehicle preferences and the details behind your next arrival.'),component:ExperiencePage});