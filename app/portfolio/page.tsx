import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { pfSerif } from "@/components/portfolio/fonts";
import "@/components/portfolio/portfolio.css";

const TITLE = "Portfolio — Maciej V. Sufa, social media i content creator";
const DESC =
  "Prowadzę social media od strategii po wyniki: wideo, fotografia, grafika, teksty, społeczność i analityka. Rolki, posty i karuzele w jednym miejscu.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: {
    canonical: "/portfolio/",
    languages: { pl: "/portfolio/", en: "/en/portfolio/", "x-default": "/portfolio/" },
  },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: `${site.url}/portfolio/`,
    siteName: site.name,
    locale: "pl_PL",
    type: "website",
    images: [{ url: "/portfolio/og-pl.jpg", width: 1200, height: 630, alt: TITLE }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/portfolio/og-pl.jpg"] },
};

export default function Portfolio() {
  return (
    <div className={pfSerif.variable}>
      <PortfolioView lang="pl" />
    </div>
  );
}
