"use client";

import { useEffect, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Footer, Header } from "@rio-claro/ui";
import type { SiteSetting } from "../lib/strapi";
import { formatPhone, phoneTelHref } from "../lib/phone";
import { whatsappHref } from "../lib/whatsapp";
import { FichaModal, type Ficha } from "./FichaModal";
import { LiveSiteProvider, useLiveSite } from "./LiveSite";
import { WhatsAppFloat } from "./WhatsAppFloat";

export function SiteShell({
  settings,
  children,
}: {
  settings: SiteSetting;
  children: ReactNode;
}) {
  return (
    <LiveSiteProvider settings={settings}>
      <SiteFrame>{children}</SiteFrame>
    </LiveSiteProvider>
  );
}

function SiteFrame({ children }: { children: ReactNode }) {
  const live = useLiveSite();
  const settings = live!.settings;
  const path = usePathname();
  const [ficha, setFicha] = useState<Ficha | null>(null);

  function openWhatsApp() {
    window.open(
      whatsappHref(settings.whatsappNumber, settings.whatsappMessage),
      "_blank",
      "noopener,noreferrer",
    );
  }

  useEffect(() => {
    if (window.location.hash === "#cotizar") openWhatsApp();
  }, [path, settings.whatsappNumber, settings.whatsappMessage]);

  function onClickCapture(event: MouseEvent) {
    const anchor = (event.target as HTMLElement).closest("a");
    if (!anchor) return;
    if (anchor.getAttribute("href") === "#cotizar") {
      event.preventDefault();
      openWhatsApp();
      return;
    }
    const raw = anchor.getAttribute("data-ficha");
    if (!raw) return;
    event.preventDefault();
    try {
      setFicha(JSON.parse(raw) as Ficha);
    } catch {
      openWhatsApp();
    }
  }

  return (
    <div onClickCapture={onClickCapture}>
      <Header
        position="fixed"
        currentPath={path}
        navItems={settings.navItems}
        cta={settings.primaryCta || undefined}
      />
      <main>{children}</main>
      <Footer
        summary={settings.footerSummary || undefined}
        phone={formatPhone(settings.phone)}
        phoneHref={phoneTelHref(settings.phone)}
        email={settings.email || "contacto@rioclaromaquinarias.cl"}
        navItems={settings.navItems}
        serviceLinks={settings.serviceLinks}
        socialLinks={settings.socialLinks}
      />
      <FichaModal ficha={ficha} settings={settings} onClose={() => setFicha(null)} />
      <WhatsAppFloat number={settings.whatsappNumber} message={settings.whatsappMessage} />
    </div>
  );
}
