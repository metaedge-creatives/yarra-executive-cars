import { createFileRoute } from '@tanstack/react-router';
import { pageHead } from '@/components/site/ContentPage';
import { FaqPage } from '@/components/site/FaqPage';
export const Route=createFileRoute('/faq')({head:()=>pageHead('Frequently Asked Questions','Answers about chauffeur booking requests, vehicle preferences, airport transfers, luggage and quotations with Yarra Executive Cars.'),component:FaqPage});