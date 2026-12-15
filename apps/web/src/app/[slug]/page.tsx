import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LivePage } from "../../components/LivePage";
import { getFallbackPage, getPageBySlug, getStaticSlugs } from "../../lib/strapi";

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
  const page = await getPageBySlug(slug);
  if (!page) notFound();
  return <LivePage slug={slug} page={page} />;
}
