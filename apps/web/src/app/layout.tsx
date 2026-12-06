import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Inter, Space_Grotesk } from "next/font/google";
import { SiteShell } from "../components/SiteShell";
import { getSiteSetting } from "../lib/strapi";
import "./globals.css";

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const caption = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-caption",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const data = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-data",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Río Claro Maquinarias",
    template: "%s · Río Claro",
  },
  description:
    "Movimiento de tierra, infraestructura y arriendo de maquinaria pesada en La Araucanía.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSetting();

  return (
    <html lang="es" className={`${display.variable} ${caption.variable} ${body.variable} ${data.variable}`}>
      <body>
        <SiteShell settings={settings}>{children}</SiteShell>
      </body>
    </html>
  );
}
