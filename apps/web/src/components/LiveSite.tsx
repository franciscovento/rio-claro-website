"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Page, SiteSetting } from "../lib/strapi";

type LiveSiteValue = {
  settings: SiteSetting;
  pageFor: (slug: string, fallback: Page) => Page;
};

const LiveSiteContext = createContext<LiveSiteValue | null>(null);

export function LiveSiteProvider({
  settings,
  children,
}: {
  settings: SiteSetting;
  children: ReactNode;
}) {
  const [liveSettings, setLiveSettings] = useState(settings);
  const [pages, setPages] = useState<Page[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/site.json?t=${Date.now()}`, { cache: "no-store", signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: { settings?: SiteSetting; pages?: Page[] }) => {
        if (data.settings && typeof data.settings === "object") setLiveSettings(data.settings);
        if (Array.isArray(data.pages)) setPages(data.pages);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const value = useMemo<LiveSiteValue>(
    () => ({
      settings: liveSettings,
      pageFor(slug, fallback) {
        return pages?.find((page) => page.slug === slug) ?? fallback;
      },
    }),
    [liveSettings, pages],
  );

  return <LiveSiteContext.Provider value={value}>{children}</LiveSiteContext.Provider>;
}

export function useLiveSite() {
  return useContext(LiveSiteContext);
}
