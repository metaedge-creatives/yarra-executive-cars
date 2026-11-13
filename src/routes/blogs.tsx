import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ContentPage";
import { BlogsExperience } from "@/components/site/BlogsExperience";
export const Route = createFileRoute("/blogs")({head:()=>pageHead("The Journal", "Travel guides, airport preparation and private journey inspiration from Yarra Executive Cars."),component:BlogsExperience});
