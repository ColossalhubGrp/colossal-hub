import "server-only";

/**
 * Public, reader-facing blog data for colossalhub.com.
 *
 * The blog is a single, global product blog owned by Colossal Hub (not a
 * per-tenant feature). Posts are authored in the admin console and live on the
 * control-plane Frappe site; here we only READ the published ones, with no auth,
 * through the `allow_guest=True` methods. Point FRAPPE_URL at the control site.
 */
const BACKEND =
  process.env.FRAPPE_URL || process.env.NEXT_PUBLIC_FRAPPE_URL || "http://localhost:8000";

export type BlogPostSummary = {
  name: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image: string | null;
  category: string | null;
  category_name?: string | null;
  category_slug?: string | null;
  tags: string[];
  author_name: string | null;
  status: "Draft" | "Scheduled" | "Published";
  visibility: "Public" | "Internal";
  published_on: string | null;
  scheduled_for: string | null;
  reading_minutes: number;
  modified?: string;
};

export type BlogPost = BlogPostSummary & {
  content: string | null;
  meta_description: string | null;
};

export type BlogCategory = {
  name: string;
  category_name: string;
  slug: string;
  description: string | null;
};

async function callPublic<T>(
  method: string,
  args: Record<string, string | number | undefined>,
): Promise<T> {
  const url = new URL(`/api/method/${method}`, BACKEND);
  for (const [k, v] of Object.entries(args)) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    // Refresh often enough that a newly published post appears quickly,
    // without re-rendering on every single visit.
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`blog backend ${method} failed (${res.status})`);
  const json = (await res.json()) as { message: T };
  return json.message;
}

export async function fetchPublishedPosts(
  opts: { category?: string; tag?: string; q?: string; limit?: number; start?: number } = {},
): Promise<{ posts: BlogPostSummary[]; total: number }> {
  try {
    return await callPublic("recruitment_app.api.blog.list_published", {
      category: opts.category,
      tag: opts.tag,
      q: opts.q,
      limit: opts.limit ?? 12,
      start: opts.start ?? 0,
    });
  } catch {
    return { posts: [], total: 0 };
  }
}

export async function fetchPost(slug: string): Promise<BlogPost | null> {
  try {
    return await callPublic<BlogPost>("recruitment_app.api.blog.get_post", { slug });
  } catch {
    return null;
  }
}

export async function fetchCategories(): Promise<BlogCategory[]> {
  try {
    const out = await callPublic<{ categories: BlogCategory[] }>(
      "recruitment_app.api.blog.list_categories",
      {},
    );
    return out.categories ?? [];
  } catch {
    return [];
  }
}

/** Resolve a Frappe file path to an absolute URL on the backend. */
export function resolveImage(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("/")) return `${BACKEND}${raw}`;
  return null;
}

/** Prose date in British English, e.g. "3 December 2026". Brand rule. */
export function proseDate(raw: string | null | undefined): string {
  if (!raw) return "";
  const d = new Date(raw.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
