"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { channels, pfCopy, posts, recordLinks, reels, type PfCopy, type PfLang, type Post, type Reel } from "@/lib/portfolio";
import { site } from "@/lib/site";
import { HtmlLang } from "@/components/html-lang";

const R = "/portfolio/reels";
const P = "/portfolio/posty";

/* ---------- rząd rolek: gra tylko ta, którą widać najbardziej ---------- */

function ReelRail({ t, onOpen }: { t: PfCopy; onOpen: (r: Reel) => void }) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [canPlay, setCanPlay] = useState(false);
  const ratios = useRef<number[]>(reels.map(() => 0));

  // wideo dopiero po załadowaniu strony i nie przy „mniej ruchu”
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const go = () => setCanPlay(true);
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);

  useEffect(() => {
    const root = rail.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-reel]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.current[Number((e.target as HTMLElement).dataset.reel)] = e.intersectionRatio;
        let best = 0;
        ratios.current.forEach((r, i) => {
          if (r > ratios.current[best] + 0.01) best = i;
        });
        setActive(best);
      },
      { root, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const step = (dir: 1 | -1) => {
    const root = rail.current;
    const card = root?.querySelector<HTMLElement>("[data-reel]");
    if (!root || !card) return;
    root.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
  };

  return (
    <div className="pf-rail-wrap">
      <div
        ref={rail}
        className="pf-rail"
        role="region"
        aria-label={t.reelsLabel}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {reels.map((r, i) => (
          <ReelCard key={r.id} r={r} i={i} t={t} playing={canPlay && active === i} onOpen={onOpen} />
        ))}
      </div>
      <div className="pf-rail-nav">
        <button type="button" className="pf-round" onClick={() => step(-1)} aria-label={t.prev}>
          <Arrow dir="left" />
        </button>
        <button type="button" className="pf-round" onClick={() => step(1)} aria-label={t.next}>
          <Arrow dir="right" />
        </button>
      </div>
    </div>
  );
}

function ReelCard({
  r,
  i,
  t,
  playing,
  onOpen,
}: {
  r: Reel;
  i: number;
  t: PfCopy;
  playing: boolean;
  onOpen: (r: Reel) => void;
}) {
  const vid = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const title = r.title[t.lang];

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (playing) {
      if (!v.src) v.src = `${R}/${r.id}-podglad.mp4`;
      v.play().catch(() => setFailed(true)); // iPhone w trybie oszczędzania: zostaje plakat
    } else {
      v.pause();
    }
  }, [playing, r.id]);

  return (
    <button
      type="button"
      data-reel={i}
      className={`pf-reel${playing && !failed ? " is-playing" : ""}`}
      style={{ "--i": i } as React.CSSProperties}
      onClick={() => onOpen(r)}
      aria-label={t.playAria(title)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${R}/${r.id}.webp`} alt="" width={540} height={960} loading={i < 3 ? "eager" : "lazy"} />
      <video ref={vid} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <span className="pf-reel-shade" aria-hidden="true" />
      <span className="pf-reel-title">{title}</span>
      <span className="pf-reel-play" aria-hidden="true">
        <PlayIcon />
      </span>
    </button>
  );
}

/* ---------- okno z filmem / postem ---------- */

type Open = { kind: "reel"; reel: Reel } | { kind: "post"; post: Post } | null;

function Lightbox({ open, t, onClose }: { open: Open; t: PfCopy; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={dlg}
      className="pf-dialog"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dlg.current) onClose();
      }}
      aria-label={open ? (open.kind === "reel" ? open.reel.title[t.lang] : open.post.caption[t.lang]) : undefined}
    >
      {open ? (
        <div className={`pf-dialog-body is-${open.kind}`}>
          {open.kind === "reel" ? (
            <video
              key={open.reel.id}
              src={`${R}/${open.reel.id}.mp4`}
              poster={`${R}/${open.reel.id}.webp`}
              controls
              autoPlay
              playsInline
              className="pf-dialog-media"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`${P}/${open.post.id}-1080.webp`}
              alt={open.post.alt[t.lang]}
              width={open.post.w}
              height={open.post.h}
              className="pf-dialog-media"
            />
          )}
          <div className="pf-dialog-foot">
            <p>{open.kind === "reel" ? open.reel.title[t.lang] : open.post.caption[t.lang]}</p>
            {open.kind === "post" && open.post.kind === "carousel" ? (
              <a className="pf-link" href={open.post.href} target="_blank" rel="noopener noreferrer">
                {t.carouselMore} ↗
              </a>
            ) : (
              <a
                className="pf-link"
                href={open.kind === "reel" ? open.reel.href : open.post.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.openOn(open.kind === "reel" ? open.reel.platform : "Instagram")} ↗
              </a>
            )}
          </div>
          <button type="button" className="pf-round pf-dialog-close" onClick={onClose} aria-label={t.close} autoFocus>
            <CloseIcon />
          </button>
        </div>
      ) : null}
    </dialog>
  );
}

/* ---------- posty: siatka jak feed ---------- */

function PostGrid({ t, onOpen }: { t: PfCopy; onOpen: (p: Post) => void }) {
  return (
    <ul className="pf-posts">
      {posts.map((p) => (
        <li key={p.id}>
          <button type="button" className="pf-post" onClick={() => onOpen(p)} aria-label={t.openPost(p.caption[t.lang])}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${P}/${p.id}-540.webp`}
              srcSet={`${P}/${p.id}-540.webp 540w, ${P}/${p.id}-1080.webp 1080w`}
              sizes="(max-width: 639px) 50vw, 32vw"
              alt={p.alt[t.lang]}
              width={p.w}
              height={p.h}
              loading="lazy"
              decoding="async"
              style={p.focus ? { objectPosition: p.focus } : undefined}
            />
            {p.kind === "carousel" ? (
              <span className="pf-badge">
                <CarouselIcon /> {t.carousel}
              </span>
            ) : null}
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- kursor „Odtwórz” nad rolkami (tylko mysz) ---------- */

function PlayCursor({ label }: { label: string }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const c = el.current;
    if (!c) return;
    const move = (e: PointerEvent) => {
      const over = (e.target as HTMLElement | null)?.closest?.(".pf-reel");
      c.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      c.classList.toggle("is-on", Boolean(over));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={el} className="pf-cursor" aria-hidden="true">
      <span>
        <PlayIcon /> {label}
      </span>
    </div>
  );
}

/* ---------- strona ---------- */

export function PortfolioView({ lang }: { lang: PfLang }) {
  const t: PfCopy = pfCopy[lang];
  const [open, setOpen] = useState<Open>(null);
  const close = useCallback(() => setOpen(null), []);
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  const mail = `mailto:${site.email}?subject=${encodeURIComponent(t.lang === "pl" ? "Portfolio — rozmowa" : "Portfolio — let's talk")}`;

  return (
    <div className="pf" lang={t.lang}>
      <HtmlLang lang={t.lang} />
      <a href="#pf-main" className="pf-skip">
        {t.skip}
      </a>

      <header className="pf-top">
        <a href={t.lang === "pl" ? "/" : "/en/"} className="pf-mark" aria-label={`${t.name} — ${t.home}`}>
          MVS
        </a>
        <nav className="pf-top-nav" aria-label="Portfolio">
          <a href={t.switchHref} className="pf-chip" hrefLang={t.lang === "pl" ? "en" : "pl"} aria-label={t.switchAria}>
            {t.switchLabel}
          </a>
          <a href="#pf-kontakt" className="pf-btn pf-btn-sm">
            {t.contact}
          </a>
        </nav>
      </header>

      <main id="pf-main">
        {/* pierwszy ekran: tytuł, kompetencje i rolki od razu */}
        <section className="pf-hero" aria-labelledby="pf-h1">
          <div className="pf-hero-text">
            <p className="pf-name">{t.name}</p>
            <h1 id="pf-h1" className="pf-h1">
              <span className="pf-line">
                <span>{t.titleA}</span>
              </span>
              <span className="pf-line">
                <em>{t.titleB}</em>
              </span>
            </h1>
            <p className="pf-lead">{t.lead}</p>
          </div>
          <ReelRail t={t} onOpen={(reel) => setOpen({ kind: "reel", reel })} />
          <p className="sr-only">{t.skills.join(", ")}</p>
          <div className="pf-marquee" aria-hidden="true">
            <div className="pf-marquee-track">
              {[0, 1].map((k) => (
                <span key={k} className="pf-marquee-set">
                  {t.skills.map((s) => (
                    <span key={s}>
                      {s}
                      <i>✦</i>
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="pf-section pf-prod" aria-labelledby="pf-prod-h">
          <h2 id="pf-prod-h" className="pf-h2">
            {t.prodTitle}
          </h2>
          <ol className="pf-steps">
            {t.prodSteps.map((s, i) => (
              <li key={s.h} className="pf-step">
                <span className="pf-step-n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="pf-step-h">{s.h}</h3>
                <p className="pf-step-p">{s.p}</p>
              </li>
            ))}
          </ol>
          <p className="pf-gear">
            {t.gear}
            {" · "}
            <a className="pf-link" href={t.cvHref}>
              {t.gearMore}
            </a>
          </p>
        </section>

        <section className="pf-section" aria-labelledby="pf-posty">
          <div className="pf-head">
            <h2 id="pf-posty" className="pf-h2">
              {t.postsTitle}
            </h2>
            <p className="pf-sub">{t.postsLead}</p>
          </div>
          <PostGrid t={t} onOpen={(post) => setOpen({ kind: "post", post })} />
        </section>

        <section className="pf-section pf-results" aria-labelledby="pf-wyniki">
          <h2 id="pf-wyniki" className="pf-h2">
            {t.resultsTitle}
          </h2>
          <dl className="pf-stats">
            {t.results.map((r) => (
              <div key={r.big} className="pf-stat">
                <dt>{r.big}</dt>
                <dd>{r.text}</dd>
              </div>
            ))}
          </dl>
          <p className="pf-source">
            {t.resultsReel}{" "}
            {recordLinks.map((l, i) => (
              <span key={l.href}>
                <a className="pf-link" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label[t.lang]}
                </a>
                {i < recordLinks.length - 1 ? " · " : ""}
              </span>
            ))}
            <br />
            {t.resultsSource}
          </p>
        </section>

        <section id="pf-kontakt" className="pf-section pf-finale" aria-labelledby="pf-kontakt-h">
          <h2 id="pf-kontakt-h" className="pf-giant">
            {t.finaleTitle}
          </h2>
          <p className="pf-sub">{t.finaleLead}</p>
          <div className="pf-actions">
            <a className="pf-btn" href={mail}>
              {site.email}
            </a>
            <button type="button" className="pf-btn pf-btn-ghost" onClick={copyEmail} aria-live="polite">
              {copied ? t.copied : t.copy}
            </button>
            <a className="pf-btn pf-btn-ghost" href={t.cvHref}>
              {t.cv}
            </a>
          </div>
          <p className="pf-channels">
            {channels.map((c) => (
              <a key={c.href} className="pf-link" href={c.href} target="_blank" rel="noopener noreferrer">
                {c.label} ↗
              </a>
            ))}
          </p>
          <p className="pf-small">
            {t.acting}{" "}
            <a className="pf-link" href={t.actingHref}>
              {t.actingLink}
            </a>
            .
          </p>
          <p className="pf-small">{t.credit}</p>
        </section>
      </main>

      <Lightbox open={open} t={t} onClose={close} />
      <PlayCursor label={t.play} />
    </div>
  );
}

/* ---------- ikony (jedna grubość linii) ---------- */

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function CarouselIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="7" y="7" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 16V6a2 2 0 012-2h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
