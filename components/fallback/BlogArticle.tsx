import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BlogPost } from "@/lib/blog";
import type { Locale } from "@/content/portfolio";

export function BlogArticle({ post, locale }: { post: BlogPost; locale: Locale }) {
  return (
    <article className="page-shell blog-article">
      <Link className="back-link" href="/blog">
        <ArrowLeft aria-hidden="true" size={16} />
        {locale === "en" ? "Back to blog" : "Quay lại blog"}
      </Link>
      <header className="page-intro">
        <p className="eyebrow">{post.category ?? "Blog"} · {post.readTime ?? 6} min</p>
        <h1>{post.title}</h1>
        <p className="hero-lede">{post.description}</p>
      </header>
      {post.featuredImage ? (
        <Image
          className="article-image"
          src={post.featuredImage}
          alt=""
          width={1280}
          height={720}
          sizes="(max-width: 900px) 100vw, 900px"
          priority
        />
      ) : null}
      <div className="tag-row">
        {post.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <div className="prose article-prose" dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}
