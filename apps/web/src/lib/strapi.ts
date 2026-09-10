function getStrapiUrl() {
  return process.env.STRAPI_URL || process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";
}

export type StrapiMedia = {
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
};

type StrapiListResponse<T> = {
  data: T[];
};

type StrapiSingleResponse<T> = {
  data: T | null;
};

async function strapiFetch<T>(path: string): Promise<T> {
  const url = `${getStrapiUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: process.env.NODE_ENV === "development" ? "no-store" : "force-cache",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Strapi ${res.status} ${url}${body ? `: ${body.slice(0, 200)}` : ""}`);
  }

  return res.json() as Promise<T>;
}

export type SiteSetting = {
  siteName: string;
  tagline?: string | null;
  primaryCta?: { label: string; href: string; variant?: string } | null;
  navItems?: { label: string; href: string }[];
};

export type Page = {
  title: string;
  slug: string;
  seoDescription?: string | null;
  sections?: unknown[];
};

export async function getSiteSetting(): Promise<SiteSetting | null> {
  const json = await strapiFetch<StrapiSingleResponse<SiteSetting>>(
    "/api/site-setting?populate[primaryCta]=true&populate[navItems]=true",
  );
  return json.data;
}

export async function getPageBySlug(slug: string): Promise<Page | null> {
  const json = await strapiFetch<StrapiListResponse<Page>>(
    `/api/pages?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[sections][populate]=*&pagination[pageSize]=1`,
  );
  return json.data?.[0] || null;
}

export { getStrapiUrl };
