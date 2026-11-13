import { createFileRoute } from '@tanstack/react-router';
import { ServiceDetailExperience } from '@/components/site/ServiceDetailExperience';
import { servicePages, serviceHead } from '@/components/site/service-pages';
const service=servicePages[6];
export const Route=createFileRoute('/services_/executive-corporate-car-service')({head:()=>serviceHead(service),component:ServicePage});
function ServicePage(){return <ServiceDetailExperience service={service}/>;}
