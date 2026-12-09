import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Foot } from "@/components/sections/cv-sections";
import { ChannelRow } from "@/components/ui/channel-row";
import { site } from "@/lib/site";
import { content } from "@/lib/content";

const TITLE = "CV — Maciej V. Sufa, content creator";
const DESC = "CV do pobrania: content creator, autor, 17 lat przed kamerą. PDF i DOCX.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/cv/", languages: { pl: "/cv/", en: "/en/cv/", "x-default": "/cv/" } },
  openGraph: { title: TITLE, description: DESC, url: `${site.url}/cv/`, siteName: site.name, locale: "pl_PL", type: "website" },
};

export default function Cv() {
  return (
    <>
      <SiteHeader t={content.pl} showScroll={false} />
      <main id="main" className="page pad-x mx-auto max-w-[760px] pb-20 pt-[160px]">
        <h1 className="font-display text-[clamp(32px,5vw,52px)] font-bold uppercase text-text">CV</h1>
        <p className="mt-4 text-[18px] leading-[1.6] text-text2">
          Social media i content creator. Prowadzę social media od strategii po wyniki, z pomocą AI. 17 lat przed kamerą.
        </p>
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
          <a className="lnk" href="/cv/Maciej_Sufa_CV.pdf">CV po polsku (PDF)</a>
          <a className="lnk" href="/cv/Maciej_Sufa_CV.docx">CV po polsku (DOCX)</a>
          <a className="lnk" href="/cv/Maciej_Sufa_CV_aktorskie.pdf">CV aktorskie (PDF)</a>
          <a className="lnk" href="/portfolio/">Portfolio</a>
        </p>
        <ChannelRow />
        <Foot t={content.pl} />
      </main>
    </>
  );
}
