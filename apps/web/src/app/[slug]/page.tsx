import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSections } from "../../components/PageSections";
import { getFallbackPage, getPageBySlug, getSiteSetting, getStaticSlugs } from "../../lib/strapi";

type RouteParams = { slug: string };

export function generateStaticParams() {
  return getStaticSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getFallbackPage(slug);
  return {
    title: page?.title || "Río Claro",
    description: page?.seoDescription || undefined,
  };
}

export default async function CmsPage({ params }: { params: Promise<RouteParams> }) {
  const { slug } = await params;
  const [page, settings] = await Promise.all([getPageBySlug(slug), getSiteSetting()]);
  if (!page) notFound();
  return <PageSections page={page} settings={settings} />;
}
