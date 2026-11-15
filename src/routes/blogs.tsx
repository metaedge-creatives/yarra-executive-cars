import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ContentPage";
import { BlogsExperience } from "@/components/site/BlogsExperience";
import { fetchStories } from "@/lib/blog";
export const Route = createFileRoute("/blogs")({loader:()=>fetchStories(),head:()=>pageHead("The Journal", "Travel guides, airport preparation and private journey inspiration from Yarra Executive Cars."),component:BlogsPage});
function BlogsPage(){return <BlogsExperience stories={Route.useLoaderData()}/>}
