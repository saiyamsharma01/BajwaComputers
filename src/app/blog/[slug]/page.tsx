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
import { estimateReadingTime, formatDateDisplay } from "@/lib/utils";

export const dynamic = "force-dynamic";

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Blog</span>
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
            <span>{formatDateDisplay(post.published_at || post.created_at)}</span>
            <span>•</span>
            <span>{estimateReadingTime(post.content_markdown)}</span>
            {post.author_name && (
              <>
                <span>•</span>
                <span>By {post.author_name}</span>
              </>
            )}
          </div>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-primary sm:text-5xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-slate-600">
              {post.excerpt}
            </p>
          )}
        </header>

        {post.cover_image_url && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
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

        <div className="prose-article mt-10">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSanitize]}
          >
            {post.content_markdown}
          </ReactMarkdown>
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2 border-t border-slate-200 pt-6">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog?q=${encodeURIComponent(tag)}`}
                className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-primary ring-1 ring-slate-200 hover:bg-slate-100"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </article>
    </PublicShell>
  );
}
