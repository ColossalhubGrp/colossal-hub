import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageIntro } from "@/components/ui";
import {
  fetchPublishedPosts,
  fetchCategories,
  resolveImage,
  proseDate,
  type BlogPostSummary,
} from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Guides, product news and plain-spoken advice for growing African businesses, from the Colossal Hub team.",
};

// Published posts change through the day as drafts go live; revalidate the
// list rather than prerendering it once at build.
export const revalidate = 60;

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const [{ posts }, categories] = await Promise.all([
    fetchPublishedPosts({ category, q, limit: 48 }),
    fetchCategories(),
  ]);

  const featured = !category && !q ? posts[0] : undefined;
  const rest = featured ? posts.slice(1) : posts;

  return (
    <>
      <PageIntro label="Blog" title="Ideas, guides and news for growing teams.">
        Practical writing on running your people and your business — plus what we&rsquo;re
        building at Colossal Hub.
      </PageIntro>

      <section className="border-b border-slate-200 dark:border-slate-800">
        <Container className="py-10 sm:py-14">
          {/* category filters */}
          {categories.length > 0 && (
            <nav className="mb-10 flex flex-wrap gap-2" aria-label="Blog categories">
              <FilterChip href="/blog" active={!category && !q} label="All" />
              {categories.map((c) => (
                <FilterChip
                  key={c.name}
                  href={`/blog?category=${encodeURIComponent(c.slug)}`}
                  active={category === c.slug}
                  label={c.category_name}
                />
              ))}
            </nav>
          )}

          {posts.length === 0 ? (
            <p className="py-16 text-center text-slate-500 dark:text-slate-400">
              {q ? `No posts match “${q}”.` : "No posts yet — check back soon."}
            </p>
          ) : (
            <>
              {featured && <FeaturedCard post={featured} />}
              <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => (
                  <PostCard key={p.name} post={p} />
                ))}
              </div>
            </>
          )}
        </Container>
      </section>
    </>
  );
}

function FilterChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={
        active
          ? "rounded-full bg-slate-900 px-4 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-slate-900"
          : "rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
      }
    >
      {label}
    </Link>
  );
}

function FeaturedCard({ post }: { post: BlogPostSummary }) {
  const cover = resolveImage(post.cover_image);
  return (
    <Link href={`/blog/${post.slug}`} className="group grid gap-8 md:grid-cols-2 md:items-center">
      <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <CoverFallback />
        )}
      </div>
      <div>
        <PostMeta post={post} />
        <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.02em] text-balance text-slate-900 dark:text-white sm:text-3xl group-hover:text-blue-600 dark:group-hover:text-blue-400">
          {post.title}
        </h2>
        {post.excerpt && (
          <p className="mt-3 max-w-xl leading-7 text-slate-600 dark:text-slate-400">{post.excerpt}</p>
        )}
      </div>
    </Link>
  );
}

function PostCard({ post }: { post: BlogPostSummary }) {
  const cover = resolveImage(post.cover_image);
  return (
    <Link href={`/blog/${post.slug}`} className="group flex flex-col">
      <div className="aspect-[16/10] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <CoverFallback />
        )}
      </div>
      <div className="mt-4">
        <PostMeta post={post} />
        <h3 className="mt-2 text-lg font-bold tracking-[-0.01em] text-balance text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
            {post.excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}

function PostMeta({ post }: { post: BlogPostSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
      {post.category_name && (
        <span className="text-green-700 dark:text-green-300">{post.category_name}</span>
      )}
      {post.category_name && post.published_on && <span aria-hidden>·</span>}
      {post.published_on && <span>{proseDate(post.published_on)}</span>}
      {post.reading_minutes ? (
        <>
          <span aria-hidden>·</span>
          <span>{post.reading_minutes} min read</span>
        </>
      ) : null}
    </div>
  );
}

function CoverFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
      <span className="text-2xl font-black tracking-tight text-white/90">Colossal Hub</span>
    </div>
  );
}
