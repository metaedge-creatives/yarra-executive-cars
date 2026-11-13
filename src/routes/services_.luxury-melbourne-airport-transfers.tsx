import { createFileRoute } from '@tanstack/react-router';
import { ServiceDetailExperience } from '@/components/site/ServiceDetailExperience';
import { servicePages, serviceHead } from '@/components/site/service-pages';
const service=servicePages[2];
export const Route=createFileRoute('/services_/luxury-melbourne-airport-transfers')({head:()=>serviceHead(service),component:ServicePage});
function ServicePage(){return <ServiceDetailExperience service={service}/>;}
