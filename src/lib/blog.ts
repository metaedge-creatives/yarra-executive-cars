import { supabase } from "@/integrations/supabase/client";

export type Story = { slug: string; title: string; excerpt: string; category: string; image: string; content: string; featured: boolean };

const map = (r: { slug: string; title: string; excerpt: string; category: string; cover_url: string | null; content: string; featured: boolean }): Story => ({ slug: r.slug, title: r.title, excerpt: r.excerpt, category: r.category, image: r.cover_url || "/blog/corporate-southbank-grounded-branded.jpg", content: r.content, featured: r.featured });

/** Published stories in the order chosen in the admin portal. */
export async function fetchStories(): Promise<Story[]> {
  const { data, error } = await supabase.from("blog_posts").select("slug,title,excerpt,category,cover_url,content,featured").eq("published", true).order("sort_order").order("created_at");
  if (error) throw error;
  return (data ?? []).map(map);
}

export async function fetchStory(slug: string): Promise<Story | null> {
  const { data, error } = await supabase.from("blog_posts").select("slug,title,excerpt,category,cover_url,content,featured").eq("published", true).eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data ? map(data) : null;
}
