import { createFileRoute } from '@tanstack/react-router';
import { ServiceDetailExperience } from '@/components/site/ServiceDetailExperience';
import { getServicePage, serviceHead } from '@/components/site/service-pages';
const service=getServicePage(1);
export const Route=createFileRoute('/services_/corporate-cars-melbourne')({head:()=>serviceHead(service),component:ServicePage});
function ServicePage(){return <ServiceDetailExperience service={service}/>;}
