import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Prose } from "@/components/ui";
import { site } from "@/lib/site";
import { fetchPost, resolveImage, proseDate } from "@/lib/blog";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) return { title: "Post not found" };
  const cover = resolveImage(post.cover_image);
  const description = post.meta_description || post.excerpt || undefined;
  return {
    title: post.title,
    description,
    alternates: { canonical: `${site.url}/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `${site.url}/blog/${post.slug}`,
      images: cover ? [{ url: cover }] : undefined,
      publishedTime: post.published_on || undefined,
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title: post.title,
      description,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) notFound();

  const cover = resolveImage(post.cover_image);

  return (
    <article>
      <header className="border-b border-slate-200 dark:border-slate-800">
        <Container className="py-14 sm:py-20">
          <Link
            href="/blog"
            className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            ← All posts
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-slate-500 dark:text-slate-400">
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
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-[-0.035em] text-balance text-slate-900 dark:text-white sm:text-5xl sm:leading-[1.1]">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-400">
              {post.excerpt}
            </p>
          )}
          {post.author_name && (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">By {post.author_name}</p>
          )}
        </Container>
      </header>

      {cover && (
        <Container className="pt-10 sm:pt-14">
          <div className="overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt="" className="w-full object-cover" />
          </div>
        </Container>
      )}

      <Container className="py-12 sm:py-16">
        <Prose>
          <div dangerouslySetInnerHTML={{ __html: post.content || "" }} />
        </Prose>

        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-2 border-t border-slate-200 pt-8 dark:border-slate-800">
            {post.tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-400"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </Container>
    </article>
  );
}
