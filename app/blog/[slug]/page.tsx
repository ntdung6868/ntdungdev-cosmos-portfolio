import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/fallback/BlogArticle";
import { PortfolioExperience } from "@/components/PortfolioExperience";
import { getBlogPost, getBlogPosts } from "@/lib/blog";
import { getRequestLocale } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  return createMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    image: post.featuredImage,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const locale = await getRequestLocale();

  return (
    <PortfolioExperience initialFocusId="blog" isDeepLink>
      <BlogArticle post={post} locale={locale} />
    </PortfolioExperience>
  );
}
