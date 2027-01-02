import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { FramedImage } from "@/components/FramedImage";
import { ClipWipeReveal } from "@/components/motion/CinemaMotion";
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
    title: "Journal",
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
      <EditorialPageHeader
        index="07"
        kicker="Dispatches & Guides"
        title="The Institute"
        italicWord="Journal"
        subtitle="Practical software walkthroughs, learning notes, and institute announcements."
        tone="paper"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Journal" }]}
      />

      <section className="bg-milk">
        <ClipWipeReveal className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="mb-10 flex flex-col gap-4 pb-6 hairline-b md:flex-row md:items-center md:justify-between">
            <nav aria-label="Blog categories" className="flex flex-wrap gap-2">
              <Link
                href={q ? `/blog?q=${encodeURIComponent(q)}` : "/blog"}
                className={`mono-index px-4 py-2 text-[11px] uppercase ${
                  !category
                    ? "bg-primary text-white"
                    : "border border-rule bg-paper-soft text-ink hover:border-primary"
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
                    className={`mono-index px-4 py-2 text-[11px] uppercase ${
                      active
                        ? "bg-primary text-white"
                        : "border border-rule bg-paper-soft text-ink hover:border-primary"
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </nav>

            <search>
              <form action="/blog" method="GET" className="flex">
                {category && (
                  <input type="hidden" name="category" value={category} />
                )}
                <input
                  type="search"
                  name="q"
                  defaultValue={q || ""}
                  placeholder="Search articles..."
                  aria-label="Search blog posts"
                  className="min-h-[42px] w-full border border-rule bg-white px-3.5 text-sm text-ink focus:border-primary focus:outline-none md:w-64"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-1.5 bg-primary px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-accent"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Go</span>
                </button>
              </form>
            </search>
          </div>

          {posts.length === 0 ? (
            <div className="py-16 text-center hairline-b">
              <BookOpen
                className="mx-auto h-9 w-9 text-muted"
                aria-hidden="true"
              />
              <p className="font-display mt-3 text-2xl text-primary">
                No articles published yet
              </p>
              <p className="mt-1 text-sm text-muted">
                {q || category
                  ? "Try clearing your search or category filter."
                  : "New guides and announcements will be posted here soon."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-rule hairline-b">
              {posts.map((post, idx) => (
                <article key={post.id} className="group py-8">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="grid gap-6 md:grid-cols-12 md:items-center"
                  >
                    <span className="mono-index text-xs text-accent md:col-span-1">
                      0{idx + 1}
                    </span>

                    <div className="md:col-span-7">
                      <div className="mono-index flex flex-wrap items-center gap-3 text-[10px] uppercase text-muted">
                        {post.category_id && catName.get(post.category_id) && (
                          <span className="text-accent">
                            {catName.get(post.category_id)}
                          </span>
                        )}
                        <span>
                          {formatDateDisplay(
                            post.published_at || post.created_at
                          )}
                        </span>
                        <span>· {estimateReadingTime(post.content_markdown)}</span>
                      </div>
                      <h2 className="display-section mt-2 text-primary group-hover:italic">
                        {post.title}
                      </h2>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center justify-end md:col-span-4">
                      {post.cover_image_url ? (
                        <div className="w-full max-w-[280px]">
                          <FramedImage
                            src={post.cover_image_url}
                            alt={post.title}
                            aspectClass="aspect-video"
                            targetRatio={16 / 9}
                            fit="auto"
                            sizes="280px"
                            imgClassName="transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <span className="grid h-11 w-11 place-items-center border border-rule text-primary group-hover:bg-primary group-hover:text-white">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </ClipWipeReveal>
      </section>
    </PublicShell>
  );
}
