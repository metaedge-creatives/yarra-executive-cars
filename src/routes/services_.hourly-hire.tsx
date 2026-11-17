import { createFileRoute, redirect } from '@tanstack/react-router';
export const Route=createFileRoute('/services_/hourly-hire')({beforeLoad:()=>{throw redirect({to:'/hourly-hire',statusCode:301});}});
