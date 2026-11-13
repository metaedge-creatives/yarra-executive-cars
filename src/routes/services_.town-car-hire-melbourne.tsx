import { createFileRoute } from '@tanstack/react-router';
import { ServiceDetailExperience } from '@/components/site/ServiceDetailExperience';
import { getServicePage, serviceHead } from '@/components/site/service-pages';
const service=getServicePage(5);
export const Route=createFileRoute('/services_/town-car-hire-melbourne')({head:()=>serviceHead(service),component:ServicePage});
function ServicePage(){return <ServiceDetailExperience service={service}/>;}
