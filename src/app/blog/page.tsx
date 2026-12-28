import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import {
  getBlogCategories,
  getBlogPosts,
  getSiteSettings,
} from "@/lib/db/queries";
import { estimateReadingTime, formatDateDisplay } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Blog",
    description: `Articles, software tips, and career guides from ${settings.brand_name}.`,
  };
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const [categories, posts] = await Promise.all([
    getBlogCategories(),
    getBlogPosts({ categorySlug: category, query: q }),
  ]);

  const catName = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <PublicShell>
      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Articles &amp; Updates
            </p>
            <h1 className="mt-3 font-serif text-4xl text-white sm:text-5xl">
              Blog
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-200">
              Practical guides, learning notes, and institute announcements.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <nav aria-label="Blog categories" className="flex flex-wrap gap-2">
            <Link
              href={q ? `/blog?q=${encodeURIComponent(q)}` : "/blog"}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                !category
                  ? "bg-primary text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              All Posts
            </Link>
            {categories.map((cat) => {
              const active = category === cat.slug;
              const href = q
                ? `/blog?category=${encodeURIComponent(cat.slug)}&q=${encodeURIComponent(q)}`
                : `/blog?category=${encodeURIComponent(cat.slug)}`;
              return (
                <Link
                  key={cat.id}
                  href={href}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    active
                      ? "bg-primary text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>

          <search>
            <form action="/blog" method="GET" className="flex gap-2">
              {category && <input type="hidden" name="category" value={category} />}
              <input
                type="search"
                name="q"
                defaultValue={q || ""}
                placeholder="Search articles..."
                aria-label="Search blog posts"
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-ink focus:border-primary focus:outline-none md:w-64"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Search</span>
              </button>
            </form>
          </search>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-12 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-ink">
              No articles published yet
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {q || category
                ? "Try clearing your search or category filter."
                : "Posts published in Admin → Blog Posts will appear here automatically."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-lg"
              >
                {post.cover_image_url && (
                  <Link href={`/blog/${post.slug}`} className="relative block h-48 bg-slate-100">
                    <Image
                      src={post.cover_image_url}
                      alt={post.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </Link>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {post.category_id && catName.get(post.category_id) && (
                      <span className="font-semibold uppercase tracking-wide text-accent">
                        {catName.get(post.category_id)}
                      </span>
                    )}
                    <span>•</span>
                    <span>{estimateReadingTime(post.content_markdown)}</span>
                  </div>
                  <h2 className="mt-2.5 text-xl font-bold text-ink group-hover:text-primary">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {post.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span>{formatDateDisplay(post.published_at || post.created_at)}</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-accent"
                    >
                      <span>Read</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
