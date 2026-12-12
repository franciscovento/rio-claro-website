import site from "../content/site.json";
import type { Cta, NavItem } from "@rio-claro/ui";

function getStrapiUrl() {
  return process.env.STRAPI_URL || process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";
}

type StrapiListResponse<T> = { data: T[] };
type StrapiSingleResponse<T> = { data: T | null };

export type SiteSetting = {
  siteName: string;
  tagline?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
  footerSummary?: string | null;
  primaryCta?: Cta | null;
  navItems?: NavItem[];
  serviceLinks?: NavItem[];
  socialLinks?: NavItem[];
};

export type CmsSection = {
  __component: string;
  [key: string]: unknown;
};

export type Page = {
  title: string;
  slug: string;
  seoDescription?: string | null;
  sections?: CmsSection[];
};

const fallbackSettings = site.settings as SiteSetting;

export function getFallbackPage(slug: string): Page | null {
  return (site.pages as Page[]).find((page) => page.slug === slug) ?? null;
}

export function getFallbackSettings(): SiteSetting {
  return fallbackSettings;
}

async function strapiFetch<T>(path: string): Promise<T> {
  const url = `${getStrapiUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Strapi ${res.status} ${url}${body ? `: ${body.slice(0, 200)}` : ""}`);
  }

  return res.json() as Promise<T>;
}

const SECTION_POPULATE = [
  "populate[sections][on][sections.hero][populate][cta]=true",
  "populate[sections][on][sections.hero][populate][secondaryCta]=true",
  "populate[sections][on][sections.card-grid][populate][cards]=true",
  "populate[sections][on][sections.card-grid][populate][photos]=true",
  "populate[sections][on][sections.card-grid][populate][cta]=true",
  "populate[sections][on][sections.card-grid][populate][secondaryCta]=true",
  "populate[sections][on][sections.split][populate][cta]=true",
  "populate[sections][on][sections.cta-banner][populate][cta]=true",
  "populate[sections][on][sections.cta-banner][populate][secondaryCta]=true",
  "populate[sections][on][sections.stat-row][populate][items]=true",
  "populate[sections][on][sections.feature-list][populate][items]=true",
  "populate[sections][on][sections.steps][populate][items]=true",
  "populate[sections][on][sections.case-list][populate][items][populate][stats]=true",
  "populate[sections][on][sections.case-list][populate][items][populate][photos]=true",
  "populate[sections][on][sections.testimonials][populate][items]=true",
  "populate[sections][on][sections.logo-row][populate][items]=true",
  "populate[sections][on][sections.split][populate][bullets]=true",
  "populate[sections][on][sections.icon-row][populate][items]=true",
  "populate[sections][on][sections.media-block][populate][image]=true",
].join("&");

export function getStaticSlugs(): string[] {
  return (site.pages as Page[]).map((page) => page.slug).filter((slug) => slug !== "inicio");
}

export async function getSiteSetting(): Promise<SiteSetting> {
  if (process.env.STATIC_EXPORT === "1") return fallbackSettings;
  try {
    const json = await strapiFetch<StrapiSingleResponse<SiteSetting>>(
      "/api/site-setting?populate[primaryCta]=true&populate[navItems]=true&populate[serviceLinks]=true&populate[socialLinks]=true",
    );
    if (!json.data?.navItems?.length) return fallbackSettings;
    return { ...fallbackSettings, ...json.data };
  } catch {
    return fallbackSettings;
  }
}

export async function getPageBySlug(slug: string): Promise<Page | null> {
  if (process.env.STATIC_EXPORT === "1") return getFallbackPage(slug);
  try {
    const json = await strapiFetch<StrapiListResponse<Page>>(
      `/api/pages?filters[slug][$eq]=${encodeURIComponent(slug)}&${SECTION_POPULATE}&pagination[pageSize]=1`,
    );
    const page = json.data?.[0];
    if (!page?.sections?.length) return getFallbackPage(slug);
    return page;
  } catch {
    return getFallbackPage(slug);
  }
}

export { getStrapiUrl };
