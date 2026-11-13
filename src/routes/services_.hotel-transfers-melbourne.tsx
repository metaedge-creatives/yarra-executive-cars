import { createFileRoute } from '@tanstack/react-router';
import { ServiceDetailExperience } from '@/components/site/ServiceDetailExperience';
import { getServicePage, serviceHead } from '@/components/site/service-pages';
const service=getServicePage(7);
export const Route=createFileRoute('/services_/hotel-transfers-melbourne')({head:()=>serviceHead(service),component:ServicePage});
function ServicePage(){return <ServiceDetailExperience service={service}/>;}
