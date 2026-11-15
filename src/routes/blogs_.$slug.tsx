import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { pageHead } from '@/components/site/ContentPage';
import { ArrowLeft } from 'lucide-react';
import { fetchStory } from '@/lib/blog';
export const Route=createFileRoute('/blogs_/$slug')({loader:async({params})=>{const story=await fetchStory(params.slug);if(!story)throw notFound();return story},head:({loaderData})=>pageHead(loaderData?.title??'Story not found',loaderData?.excerpt??'Travel stories from Yarra Executive Cars.'),component:Story});
function Story(){const s=Route.useLoaderData();return <main><Header/><article className="mx-auto max-w-[1100px] px-5 pb-16 pt-36 md:px-9"><Link to="/blogs" className="flex items-center gap-3 text-base text-primary"><ArrowLeft className="h-5 w-5"/>The journal</Link><p className="mt-10 text-base text-primary">{s.category}</p><h1 className="mt-5 max-w-4xl text-[2.4rem] font-medium leading-tight sm:text-5xl md:text-6xl">{s.title}</h1><p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted-foreground">{s.excerpt}</p><img src={s.image} alt={s.title} className="mt-9 aspect-[16/9] w-full object-cover"/><div className="blog-prose mx-auto mt-10 max-w-2xl" dangerouslySetInnerHTML={{__html:s.content}}/></article><Footer/></main>}
