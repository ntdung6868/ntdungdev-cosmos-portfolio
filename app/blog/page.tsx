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
      <section className="detail-page">
        <p className="eyebrow">{locale === "en" ? "Static MDX field" : "Vùng MDX tĩnh"}</p>
        <h2>{locale === "en" ? "Blog" : "Bài viết"}</h2>
        <p className="lead">
          {locale === "en"
            ? "Six cornerstone posts from the existing chatbot content library."
            : "Sáu bài cornerstone từ thư viện nội dung chatbot hiện có."}
        </p>
        <div className="blog-grid">
          {posts.map((post) => (
            <Link className="blog-card" key={post.slug} href={`/blog/${post.slug}`}>
              {post.featuredImage ? (
                <Image src={post.featuredImage} alt="" width={640} height={360} sizes="(max-width: 760px) 100vw, 33vw" />
              ) : null}
              <div>
                <p className="eyebrow">{post.category ?? "Blog"} · {post.readTime ?? 6} min</p>
                <h3>{post.title}</h3>
                <p>{post.description}</p>
                <span className="card-link">
                  {locale === "en" ? "Read" : "Đọc"}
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
