import { createFileRoute } from '@tanstack/react-router';
import { ServiceDetailExperience } from '@/components/site/ServiceDetailExperience';
import { servicePages, serviceHead } from '@/components/site/service-pages';
const service=servicePages[4];
export const Route=createFileRoute('/services_/business-chauffeur-hire-melbourne')({head:()=>serviceHead(service),component:ServicePage});
function ServicePage(){return <ServiceDetailExperience service={service}/>;}
