import type { Metadata } from "next";
import { PageSections } from "../components/PageSections";
import { getPageBySlug, getSiteSetting } from "../lib/strapi";

export const metadata: Metadata = {
  title: "Inicio",
  description: "Movimiento de tierra, maquinaria pesada y áridos para obras en La Araucanía.",
};

export default async function HomePage() {
  const [page, settings] = await Promise.all([getPageBySlug("inicio"), getSiteSetting()]);
  if (!page) return null;
  return <PageSections page={page} settings={settings} />;
}
