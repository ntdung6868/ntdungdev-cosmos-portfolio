import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/blog";
import type { Locale } from "@/content/portfolio";

export function BlogArticle({ post, locale }: { post: BlogPost; locale: Locale }) {
  return (
    <article className="detail-page blog-article">
      <p className="eyebrow">{post.category ?? "Blog"} · {post.readTime ?? 6} min</p>
      <h2>{post.title}</h2>
      <p className="lead">{post.description}</p>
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
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      <Link className="secondary-action" href="/blog">
        {locale === "en" ? "Back to blog" : "Quay lại blog"}
      </Link>
    </article>
  );
}
