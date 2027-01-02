import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { PublicShell } from "@/components/PublicShell";
import { getBlogPostBySlug, getSiteSettings } from "@/lib/db/queries";
import { safeJsonLd } from "@/lib/security/http";
import { estimateReadingTime, formatDateDisplay } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getBlogPostBySlug(slug),
    getSiteSettings(),
  ]);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    author: {
      "@type": "Person",
      name: post.author_name || settings.brand_name,
    },
    publisher: {
      "@type": "Organization",
      name: settings.brand_name,
    },
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <article className="bg-milk">
        <div className="grain-surface bg-custard hairline-b">
          <div className="mx-auto max-w-3xl px-4 pb-12 pt-10 sm:px-6 lg:px-8">
            <Link
              href="/blog"
              className="editorial-link mono-index text-[11px] uppercase text-muted hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Journal</span>
            </Link>

            <div className="mono-index mt-8 flex flex-wrap items-center gap-3 text-[11px] uppercase text-muted">
              <span>{formatDateDisplay(post.published_at || post.created_at)}</span>
              <span>·</span>
              <span>{estimateReadingTime(post.content_markdown)}</span>
              {post.author_name && (
                <>
                  <span>·</span>
                  <span>By {post.author_name}</span>
                </>
              )}
            </div>

            <h1 className="display-hero mt-4 text-primary">{post.title}</h1>
            {post.excerpt && (
              <p className="mt-5 text-lg leading-relaxed text-muted">
                {post.excerpt}
              </p>
            )}
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          {post.cover_image_url && (
            <div className="relative mb-10 aspect-[16/9] overflow-hidden bg-paper">
              <Image
                src={post.cover_image_url}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
                priority
                fetchPriority="high"
              />
            </div>
          )}

          <div className="prose-article">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSanitize]}
            >
              {post.content_markdown}
            </ReactMarkdown>
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-3 pt-6 hairline-t">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?q=${encodeURIComponent(tag)}`}
                  className="mono-index border border-rule bg-paper-soft px-3 py-1.5 text-[11px] uppercase text-primary hover:border-primary"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>
      </article>
    </PublicShell>
  );
}
