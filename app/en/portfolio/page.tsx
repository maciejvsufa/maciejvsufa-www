import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { pfSerif } from "@/components/portfolio/fonts";
import "@/components/portfolio/portfolio.css";

const TITLE = "Portfolio — Maciej V. Sufa, social media and content creator";
const DESC =
  "I run social media from strategy to results: video, photography, graphics, copy, community and analytics. Reels, posts and carousels in one place.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: {
    canonical: "/en/portfolio/",
    languages: { pl: "/portfolio/", en: "/en/portfolio/", "x-default": "/portfolio/" },
  },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: `${site.url}/en/portfolio/`,
    siteName: site.name,
    locale: "en_US",
    type: "website",
    images: [{ url: "/portfolio/og-en.jpg", width: 1200, height: 630, alt: TITLE }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/portfolio/og-en.jpg"] },
};

export default function PortfolioEn() {
  return (
    <div className={pfSerif.variable}>
      <PortfolioView lang="en" />
    </div>
  );
}
