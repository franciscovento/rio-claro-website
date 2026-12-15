import type { Metadata } from "next";
import { LivePage } from "../components/LivePage";
import { getPageBySlug } from "../lib/strapi";

export const metadata: Metadata = {
  title: "Inicio",
  description: "Movimiento de tierra, maquinaria pesada y áridos para obras en La Araucanía.",
};

export default async function HomePage() {
  const page = await getPageBySlug("inicio");
  if (!page) return null;
  return <LivePage slug="inicio" page={page} />;
}
