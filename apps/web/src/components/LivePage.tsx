"use client";

import { useEffect } from "react";
import type { Page } from "../lib/strapi";
import { PageSections } from "./PageSections";
import { useLiveSite } from "./LiveSite";

export function LivePage({ slug, page }: { slug: string; page: Page }) {
  const live = useLiveSite();
  const current = live?.pageFor(slug, page) ?? page;

  useEffect(() => {
    if (!current.title) return;
    document.title = slug === "inicio" ? current.title : `${current.title} · Río Claro`;
  }, [current.title, slug]);

  return <PageSections page={current} settings={live?.settings} />;
}
