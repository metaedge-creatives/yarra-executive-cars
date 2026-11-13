import { createFileRoute } from '@tanstack/react-router';
import { ServiceDetailExperience } from '@/components/site/ServiceDetailExperience';
import { getServicePage, serviceHead } from '@/components/site/service-pages';
const service=getServicePage(2);
export const Route=createFileRoute('/services_/luxury-melbourne-airport-transfers')({head:()=>serviceHead(service),component:ServicePage});
function ServicePage(){return <ServiceDetailExperience service={service}/>;}
