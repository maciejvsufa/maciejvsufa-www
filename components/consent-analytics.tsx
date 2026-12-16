"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Google Analytics 4 (G-KC6KLFYGG1) ładowane DOPIERO po zgodzie.
 * Bez zgody nie idzie do Google ani jedno żądanie i nie powstaje żadne cookie.
 * Wybór trzymamy w localStorage pod kluczem KEY; link „Ustawienia cookies”
 * w polityce prywatności wywołuje window.__cookieSettings() i pokazuje baner ponownie.
 * Kliknięcie w link mailto wysyła zdarzenie generate_lead (zapytanie o współpracę).
 */
export const GA_ID = "G-KC6KLFYGG1";
const KEY = "ga-consent"; // "granted" | "denied"

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; __cookieSettings?: () => void };

function loadGa() {
  const w = window as W;
  if (w.gtag) return;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  w.gtag("js", new Date());
  w.gtag("config", GA_ID, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);

  document.addEventListener("click", (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href^="mailto:"]');
    if (a) w.gtag?.("event", "generate_lead", { method: "email", link_url: location.pathname });
  });
}

function clearGaCookies() {
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_")) {
      for (const domain of ["", location.hostname, "." + location.hostname.replace(/^www\./, "")]) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? "; domain=" + domain : ""}`;
      }
    }
  }
}

// mały magazyn na wybór z localStorage — serwer i pierwsze rysowanie widzą "ssr" (bez banera)
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const readChoice = () => localStorage.getItem(KEY) ?? "";

export function ConsentAnalytics() {
  const choice = useSyncExternalStore(subscribe, readChoice, () => "ssr");
  const [reopen, setReopen] = useState(false);

  useEffect(() => {
    if (choice === "granted") loadGa();
  }, [choice]);

  useEffect(() => {
    (window as W).__cookieSettings = () => setReopen(true);
  }, []);

  if (choice === "ssr" || (choice !== "" && !reopen)) return null;
  const en = location.pathname.startsWith("/en");

  const choose = (v: "granted" | "denied") => {
    localStorage.setItem(KEY, v);
    setReopen(false);
    listeners.forEach((fn) => fn());
    if (v === "granted") return; // GA ładuje efekt po zmianie wyboru
    clearGaCookies();
    if ((window as W).gtag) location.reload(); // wycofanie zgody: wyładuj skrypt
  };

  const t = en
    ? {
        text: "I use Google Analytics cookies to see which content brings people to this site. Only if you agree.",
        more: "Privacy policy",
        href: "/en/privacy/",
        yes: "Accept",
        no: "Decline",
      }
    : {
        text: "Używam plików cookie Google Analytics, żeby sprawdzać, które treści przyciągają ludzi na stronę. Tylko jeśli się zgodzisz.",
        more: "Polityka prywatności",
        href: "/privacy/",
        yes: "Akceptuję",
        no: "Odrzucam",
      };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={en ? "Cookie consent" : "Zgoda na cookies"}
      className="fixed inset-x-3 bottom-3 z-[1000] mx-auto max-w-[560px] rounded-2xl border border-border bg-bg p-4 text-[14px] leading-[1.5] text-text shadow-[0_10px_40px_rgba(0,0,0,0.12)] sm:p-5"
    >
      <p>
        {t.text}{" "}
        <a className="underline underline-offset-2 hover:text-black" href={t.href}>
          {t.more}
        </a>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {/* oba przyciski jednakowe: odmowa ma być tak samo łatwa jak zgoda (wytyczne EROD) */}
        <button type="button" className="btn" onClick={() => choose("denied")}>
          {t.no}
        </button>
        <button type="button" className="btn" onClick={() => choose("granted")}>
          {t.yes}
        </button>
      </div>
    </div>
  );
}

/** Link do ponownego otwarcia banera (polityka prywatności). */
export function CookieSettingsLink({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="text-accent underline underline-offset-2 hover:text-accent2"
      onClick={() => (window as W).__cookieSettings?.()}
    >
      {label}
    </button>
  );
}
