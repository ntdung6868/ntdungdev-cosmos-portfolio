import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PortfolioExperience } from "@/components/PortfolioExperience";
import { getBlogPosts } from "@/lib/blog";
import { getRequestLocale } from "@/lib/locale";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Blog",
  description: "Static AI chatbot and automation articles by Tri Dung Nguyen.",
  path: "/blog",
});

export default async function BlogPage() {
  const locale = await getRequestLocale();
  const posts = getBlogPosts();

  return (
    <PortfolioExperience initialFocusId="blog" isDeepLink>
      <section className="page-shell">
        <header className="page-intro">
          <p className="eyebrow">{locale === "en" ? "Static MDX field" : "Vùng MDX tĩnh"}</p>
          <h1>{locale === "en" ? "Blog" : "Bài viết"}</h1>
          <p className="hero-lede">
            {locale === "en"
              ? "Six cornerstone posts from the existing chatbot content library, kept static for speed and reliability."
              : "Sáu bài cornerstone từ thư viện nội dung chatbot hiện có, giữ static để nhanh và ổn định."}
          </p>
        </header>

        <div className="blog-grid blog-grid-large">
          {posts.map((post) => (
            <Link className="blog-card" key={post.slug} href={`/blog/${post.slug}`}>
              {post.featuredImage ? (
                <Image src={post.featuredImage} alt="" width={760} height={440} sizes="(max-width: 760px) 100vw, 50vw" />
              ) : null}
              <div>
                <p className="eyebrow">{post.category ?? "Blog"} · {post.readTime ?? 6} min</p>
                <h2>{post.title}</h2>
                <p>{post.description}</p>
                <span className="card-link">
                  {locale === "en" ? "Read article" : "Đọc bài"}
                  <ArrowRight aria-hidden="true" size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PortfolioExperience>
  );
}
