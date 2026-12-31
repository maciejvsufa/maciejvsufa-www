"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { channels, pfCopy, posts, recordLinks, reels, type PfCopy, type PfLang, type Post, type Reel } from "@/lib/portfolio";
import { site } from "@/lib/site";
import { HtmlLang } from "@/components/html-lang";

const R = "/portfolio/reels";
const P = "/portfolio/posty";

/* ---------- rząd rolek: gra tylko ta, którą widać najbardziej ---------- */

function ReelRail({ t, paused, onOpen }: { t: PfCopy; paused: boolean; onOpen: (r: Reel) => void }) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [canPlay, setCanPlay] = useState(false);
  // dźwięk przechodzi razem z aktywną rolką; gra zawsze jedna
  const [sound, setSound] = useState(false);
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
          <ReelCard
            key={r.id}
            r={r}
            i={i}
            t={t}
            active={active === i}
            playing={!paused && (canPlay || sound) && active === i}
            sound={sound && active === i}
            onSound={() => {
              setSound(!(sound && active === i));
              setActive(i);
            }}
            onOpen={(reel) => {
              setSound(false);
              onOpen(reel);
            }}
          />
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
  active,
  playing,
  sound,
  onSound,
  onOpen,
}: {
  r: Reel;
  i: number;
  t: PfCopy;
  active: boolean;
  playing: boolean;
  sound: boolean;
  onSound: () => void;
  onOpen: (r: Reel) => void;
}) {
  const vid = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const title = r.title[t.lang];

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    v.muted = !sound;
    if (!playing) {
      v.pause();
      return;
    }
    // podgląd jest lekki i bez dźwięku; pełny plik pobiera się dopiero po kliknięciu
    const src = `${R}/${r.id}${sound ? "" : "-podglad"}.mp4`;
    if (v.getAttribute("src") !== src) v.src = src;
    v.play()
      .then(() => setFailed(false))
      .catch((e: DOMException) => {
        if (e.name === "NotAllowedError") setFailed(true); // iPhone w trybie oszczędzania: zostaje plakat
      });
  }, [playing, sound, r.id]);

  return (
    <div
      data-reel={i}
      className={`pf-reel${playing && !failed ? " is-playing" : ""}${active ? " is-active" : ""}`}
      style={{ "--i": i } as React.CSSProperties}
    >
      <button type="button" className="pf-reel-open" onClick={() => onOpen(r)} aria-label={t.playAria(title)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${R}/${r.id}.webp`} alt="" width={540} height={960} loading={i < 3 ? "eager" : "lazy"} />
        <video ref={vid} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
        <span className="pf-reel-shade" aria-hidden="true" />
        <span className="pf-reel-title">{title}</span>
      </button>
      <button
        type="button"
        className="pf-sound"
        onClick={onSound}
        aria-pressed={sound}
        aria-label={`${sound ? t.soundOff : t.sound}: ${title}`}
      >
        <SoundIcon on={sound} />
        <span>{sound ? t.soundOff : t.sound}</span>
      </button>
    </div>
  );
}

/* ---------- okno z filmem / postem ---------- */

type Open = { kind: "reel"; reel: Reel } | { kind: "post"; post: Post; card?: number } | null;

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
          ) : open.post.cards ? (
            <CardStrip post={open.post} t={t} start={open.card ?? 0} large />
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
            <DialogLink open={open} t={t} />
          </div>
          <button type="button" className="pf-round pf-dialog-close" onClick={onClose} aria-label={t.close} autoFocus>
            <CloseIcon />
          </button>
        </div>
      ) : null}
    </dialog>
  );
}

/** Link do publikacji — tylko gdy praca ma adres w sieci. */
function DialogLink({ open, t }: { open: NonNullable<Open>; t: PfCopy }) {
  const href = open.kind === "reel" ? open.reel.href : open.post.href;
  if (!href) return null;
  const label =
    open.kind === "post" && open.post.kind === "carousel"
      ? t.carouselMore
      : t.openOn((open.kind === "reel" && open.reel.platform) || "Instagram");
  return (
    <a className="pf-link" href={href} target="_blank" rel="noopener noreferrer">
      {label} ↗
    </a>
  );
}

/* ---------- karuzela przewijana na stronie ---------- */

function CardStrip({
  post,
  t,
  start = 0,
  large = false,
  onOpen,
}: {
  post: Post;
  t: PfCopy;
  start?: number;
  large?: boolean;
  onOpen?: (card: number) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const cards = post.cards ?? [];

  useEffect(() => {
    if (start === 0) return;
    // okno dostaje wymiary dopiero po showModal(), więc przewijamy w następnej klatce
    const id = requestAnimationFrame(() => {
      const el = strip.current;
      const [first, card] = el ? [el.children[0] as HTMLElement, el.children[start] as HTMLElement] : [];
      if (el && first && card) el.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: "instant" });
    });
    return () => cancelAnimationFrame(id);
  }, [start]);

  const step = (dir: 1 | -1) => {
    const el = strip.current;
    const [a, b] = el ? (Array.from(el.children) as HTMLElement[]) : [];
    if (el && a && b) el.scrollBy({ left: dir * (b.offsetLeft - a.offsetLeft), behavior: "smooth" });
  };

  return (
    <div className={`pf-strip-wrap${large ? " is-large" : ""}`}>
      <div
        ref={strip}
        className="pf-strip"
        role="region"
        aria-label={`${t.carousel}: ${post.caption[t.lang]}`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }}
      >
        {cards.map((c, i) => {
          const base = `${P}/${post.id}-${i + 1}-${t.lang}`;
          const img = (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`${base}-1080.webp`}
              srcSet={`${base}-540.webp 540w, ${base}-1080.webp 1080w`}
              sizes={large ? "(max-width: 639px) 92vw, 640px" : "(max-width: 639px) 80vw, 400px"}
              alt={c[t.lang]}
              width={post.w}
              height={post.h}
              loading={large ? "eager" : "lazy"}
              decoding="async"
            />
          );
          return onOpen ? (
            <button key={i} type="button" className="pf-card" onClick={() => onOpen(i)} title={t.enlarge}>
              {img}
            </button>
          ) : (
            <div key={i} className="pf-card">
              {img}
            </div>
          );
        })}
      </div>
      <div className="pf-strip-nav">
        <button type="button" className="pf-round" onClick={() => step(-1)} aria-label={t.prevCard}>
          <Arrow dir="left" />
        </button>
        <button type="button" className="pf-round" onClick={() => step(1)} aria-label={t.nextCard}>
          <Arrow dir="right" />
        </button>
      </div>
    </div>
  );
}

/* ---------- posty: siatka jak feed ---------- */

function PostGrid({ t, onOpen }: { t: PfCopy; onOpen: (p: Post) => void }) {
  return (
    <ul className="pf-posts">
      {posts
        .filter((p) => !p.cards)
        .map((p) => (
          <li key={p.id} className={p.w === p.h ? "is-square" : undefined}>
            <button type="button" className="pf-post" onClick={() => onOpen(p)} aria-label={t.openPost(p.caption[t.lang])}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${P}/${p.id}-540.webp`}
                srcSet={`${P}/${p.id}-540.webp 540w, ${P}/${p.id}-1080.webp 1080w`}
                sizes={p.w === p.h ? "(max-width: 639px) 92vw, 46vw" : "(max-width: 639px) 46vw, 31vw"}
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
      const over = (e.target as HTMLElement | null)?.closest?.(".pf-reel-open");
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
        <a href={t.lang === "pl" ? "/" : "/en/"} className="pf-back">
          <Arrow dir="left" />
          <span>
            <b>{t.name}</b>
            <small>{t.home}</small>
          </span>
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
          <ReelRail t={t} paused={open !== null} onOpen={(reel) => setOpen({ kind: "reel", reel })} />
          <p className="sr-only">{t.skills.join(", ")}</p>
          <div className="pf-marquee" aria-hidden="true">
            <div className="pf-marquee-track">
              {[0, 1].map((k) => (
                <span key={k} className="pf-marquee-set">
                  {t.skills.map((s) => (
                    <span key={s}>{s}</span>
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
          {posts
            .filter((p) => p.cards)
            .map((post) => (
              <CardStrip key={post.id} post={post} t={t} onOpen={(card) => setOpen({ kind: "post", post, card })} />
            ))}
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
function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" />
      <path
        d={on ? "M15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11" : "M16 9.5l5 5M21 9.5l-5 5"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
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
