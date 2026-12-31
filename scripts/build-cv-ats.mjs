#!/usr/bin/env node
/**
 * CV pod systemy rekrutacyjne (ATS): jedna kolumna, bez tabel, zdjęcia i grafik.
 * Treść: cv/content.json → pole `ats` (PL + EN) plus wspólne header, education,
 * certificate, rodo. Ładne CV (build-cv.mjs) tego pola nie czyta.
 *
 *   npm run build:cv:ats
 *     → cv/oferty/out/ogolne/Maciej_Sufa_CV.{pdf,docx} + _EN (poza stroną i gitem)
 *
 *   npm run build:cv:ats -- --oferta cv/oferty/nazwa.json
 *     → cv/oferty/out/<nazwa>/Maciej_Sufa_CV.{pdf,docx} + raport dopasowania.
 *     Plik oferty: { "nazwa", "lang": "pl"|"en", "title"?, "summary"?, "zdjecie"?, "ogloszenie" }
 *     "zdjecie": true → zdjęcie w prawym górnym rogu (praca przed kamerą, mail do człowieka).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import sharp from "sharp";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  ExternalHyperlink,
  ImageRun,
  HorizontalPositionAlign,
  HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom,
  TextWrappingType,
} from "docx";
import { esc } from "./cv-shared.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const content = JSON.parse(fs.readFileSync(path.join(ROOT, "cv", "content.json"), "utf8"));

const MAX_PAGES = 2;

/** Twarda spacja w liczbach typu „897 472”, żeby nie łamały się między linie. */
const nb = (s) => String(s).replace(/(\d) (?=\d{3}\b)/g, "$1\u00a0");

/** Dane jednej wersji: wspólne pola + pole ats, z ewentualnymi zmianami z oferty. */
function cvData(locale, override = {}) {
  const d = content[locale];
  if (!d.ats) throw new Error(`Brak pola "ats" dla ${locale} w cv/content.json`);
  const a = d.ats;
  return {
    lang: locale,
    name: d.header.name,
    title: override.title || a.title,
    summary: nb(override.summary || a.summary),
    labels: a.labels,
    location: override.location || a.location,
    phone: d.header.phone,
    email: d.header.email,
    website: d.header.websiteUrl,
    linkedin: d.header.social?.find((s) => s.name === "LinkedIn")?.url,
    portfolio: a.projects.find((p) => p.name === "Portfolio")?.url,
    // Oferta może podać własną kolejność i akcenty. Fakty nadal tylko z content.json.
    skills: override.skills || a.skills,
    tools: override.tools || a.tools,
    experience: (override.experience || a.experience).map((j) => ({ ...j, bullets: j.bullets.map(nb) })),
    projects: a.projects,
    education: d.education,
    certificate: d.certificate,
    languages: a.languages,
    rodo: d.rodo,
    photo: override.zdjecie === true,
  };
}

/** Zdjęcie tylko na życzenie oferty; tekst CV zostaje w jednej kolumnie. */
const PHOTO = { width: 113, height: 141 };
const photoBuffer = () =>
  sharp(path.join(ROOT, "cv", "maciej-garnitur.png")).resize(PHOTO.width * 4, PHOTO.height * 4, { fit: "cover", position: "top" }).jpeg({ quality: 85, mozjpeg: true }).toBuffer();

/** Adresy w liniach kontaktu są klikalne. */
const linkify = (l) =>
  esc(l)
    .replace(/(https?:\/\/\S+)/g, '<a href="$1">$1</a>')
    .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');

function contactLines(c) {
  const L = c.labels;
  return [
    `${L.phone}: ${c.phone}`,
    `${L.email}: ${c.email}`,
    `${L.website}: ${c.website}`,
    c.portfolio ? `${L.portfolio}: ${c.portfolio}` : null,
    c.linkedin ? `LinkedIn: ${c.linkedin}` : null,
    `${L.location}: ${c.location}`,
  ].filter(Boolean);
}

function educationLines(c) {
  const lines = [c.education.line];
  lines.push(`${c.certificate.name} (${c.certificate.year}) — ${c.certificate.issuer}`);
  if (c.education.extra) lines.push(c.education.extra);
  return lines;
}

// ---------- HTML → PDF ----------

async function buildHtml(c) {
  const L = c.labels;
  const groups = (gs) =>
    gs.map((g) => `<p><strong>${esc(g.group)}:</strong> ${esc(g.items.join(", "))}</p>`).join("\n");
  const jobs = c.experience
    .map(
      (j) => `
  <h3>${esc(j.role)} — ${esc(j.company)}</h3>
  <p class="meta">${esc(j.period)} · ${esc(j.context)}</p>
  <ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
    )
    .join("\n");
  const projects = c.projects
    .map((p) => `<li><strong>${esc(p.name)}</strong> — ${esc(p.desc)}${p.url ? ` (${esc(p.url)})` : ""}</li>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8" />
<title>${esc(c.name)} — CV</title>
<style>
  @page { size: A4; margin: 14mm 18mm; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.4; color: #000; }
  h1 { font-size: 18pt; margin: 0; }
  .title { font-size: 12pt; margin: 2pt 0 8pt; }
  h2 { font-size: 12pt; margin: 12pt 0 4pt; border-bottom: 1px solid #000; padding-bottom: 2pt; }
  h3 { font-size: 10.5pt; margin: 8pt 0 0; }
  p { margin: 0 0 3pt; }
  .meta { margin-bottom: 2pt; }
  ul { margin: 2pt 0 4pt; padding-left: 16pt; }
  li { margin-bottom: 2pt; }
  a { color: #000; }
  .foto { float: right; width: 30mm; height: 37.5mm; margin: 0 0 4mm 6mm; }
  .rodo { font-size: 8.5pt; margin-top: 12pt; }
  h2, h3 { break-after: avoid; }
  li { break-inside: avoid; }
</style>
</head>
<body>
  ${c.photo ? `<img class="foto" alt="" src="data:image/jpeg;base64,${(await photoBuffer()).toString("base64")}" />` : ""}
  <h1>${esc(c.name)}</h1>
  <p class="title">${esc(c.title)}</p>
  ${contactLines(c).map((l) => `<p>${linkify(l)}</p>`).join("\n  ")}

  <h2>${esc(L.summary)}</h2>
  <p>${esc(c.summary)}</p>

  <h2>${esc(L.skills)}</h2>
  ${groups(c.skills)}

  <h2>${esc(L.experience)}</h2>
  ${jobs}

  <h2>${esc(L.projects)}</h2>
  <ul>${projects}</ul>

  <h2>${esc(L.education)}</h2>
  ${educationLines(c).map((l) => `<p>${esc(l)}</p>`).join("\n  ")}

  <h2>${esc(L.tools)}</h2>
  ${groups(c.tools)}

  <h2>${esc(L.languages)}</h2>
  <p>${esc(c.languages.join(", "))}</p>

  ${c.rodo ? `<p class="rodo">${esc(c.rodo)}</p>` : ""}
</body>
</html>`;
}

async function htmlToPdf(html, outPath) {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const opts = { format: "A4", printBackground: false, preferCSSPageSize: true };
    // Chrome odmawia wydruku strony spoza dokumentu, więc udany wydruk strony
    // MAX_PAGES + 1 znaczy, że CV jest za długie.
    let tooLong = true;
    try {
      await page.pdf({ ...opts, pageRanges: String(MAX_PAGES + 1) });
    } catch {
      tooLong = false;
    }
    if (tooLong) throw new Error(`CV ATS ma więcej niż ${MAX_PAGES} strony: ${outPath}`);
    let pages = 1;
    for (let n = MAX_PAGES; n > 1; n--) {
      try {
        await page.pdf({ ...opts, pageRanges: String(n) });
        pages = n;
        break;
      } catch {}
    }
    fs.writeFileSync(outPath, await page.pdf(opts));
    return pages;
  } finally {
    await browser.close();
  }
}

// ---------- DOCX (bez tabel, prawdziwe style nagłówków i listy) ----------

const para = (text, opts = {}) =>
  new Paragraph({ spacing: { after: 60 }, ...opts, children: [new TextRun({ text, ...(opts.run || {}) })] });

const h = (text, level) => new Paragraph({ heading: level, spacing: { before: 200, after: 80 }, children: [new TextRun(text)] });

const bullet = (text) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [new TextRun(text)] });

function groupParagraph(g) {
  return new Paragraph({
    spacing: { after: 60 },
    children: [new TextRun({ text: `${g.group}: `, bold: true }), new TextRun(g.items.join(", "))],
  });
}

async function buildDocx(c, outPath) {
  const L = c.labels;
  const children = [
    new Paragraph({ heading: HeadingLevel.TITLE, spacing: { after: 40 }, children: [
        new TextRun(c.name),
        ...(c.photo
          ? [
              new ImageRun({
                type: "jpg",
                data: await photoBuffer(),
                transformation: PHOTO,
                floating: {
                  horizontalPosition: { relative: HorizontalPositionRelativeFrom.MARGIN, align: HorizontalPositionAlign.RIGHT },
                  verticalPosition: { relative: VerticalPositionRelativeFrom.PARAGRAPH, offset: 0 },
                  wrap: { type: TextWrappingType.SQUARE },
                },
              }),
            ]
          : []),
      ] }),
    para(c.title, { run: { size: 24 }, spacing: { after: 120 } }),
    ...contactLines(c).map((l) => {
      const m = l.match(/^(.*?: )(https?:\/\/\S+)$/);
      if (!m) return para(l, { spacing: { after: 20 } });
      return new Paragraph({
        spacing: { after: 20 },
        children: [new TextRun(m[1]), new ExternalHyperlink({ link: m[2], children: [new TextRun({ text: m[2], style: "Hyperlink" })] })],
      });
    }),

    h(L.summary, HeadingLevel.HEADING_1),
    para(c.summary),

    h(L.skills, HeadingLevel.HEADING_1),
    ...c.skills.map(groupParagraph),

    h(L.experience, HeadingLevel.HEADING_1),
    ...c.experience.flatMap((j) => [
      h(`${j.role} — ${j.company}`, HeadingLevel.HEADING_2),
      para(`${j.period} · ${j.context}`),
      ...j.bullets.map(bullet),
    ]),

    h(L.projects, HeadingLevel.HEADING_1),
    ...c.projects.map((p) => bullet(`${p.name} — ${p.desc}${p.url ? ` (${p.url})` : ""}`)),

    h(L.education, HeadingLevel.HEADING_1),
    ...educationLines(c).map((l) => para(l)),

    h(L.tools, HeadingLevel.HEADING_1),
    ...c.tools.map(groupParagraph),

    h(L.languages, HeadingLevel.HEADING_1),
    para(c.languages.join(", ")),

    ...(c.rodo ? [para(c.rodo, { spacing: { before: 240 }, run: { size: 17 } })] : []),
  ];

  const doc = new Document({
    creator: c.name,
    title: `${c.name} — CV`,
    styles: {
      default: {
        document: { run: { font: "Arial", size: 21 } },
        title: { run: { font: "Arial", size: 36, bold: true, color: "000000" } },
        heading1: { run: { font: "Arial", size: 24, bold: true, color: "000000" } },
        heading2: { run: { font: "Arial", size: 21, bold: true, color: "000000" } },
      },
    },
    sections: [{ properties: { page: { margin: { top: 900, right: 1000, bottom: 900, left: 1000 } } }, children }],
  });
  fs.writeFileSync(outPath, await Packer.toBuffer(doc));
}

// ---------- raport dopasowania do ogłoszenia ----------

const norm = (s) => s.toLowerCase().normalize("NFC").replace(/\s+/g, " ");

function phrasesOf(c) {
  const out = new Set();
  for (const g of [...c.skills, ...c.tools]) {
    for (const item of g.items) {
      const clean = item.replace(/\(.*?\)/g, "").replace(/^[^:]*:\s*/, "");
      for (const p of clean.split(/,|·/)) {
        const t = p.trim();
        if (t.length > 2) out.add(t);
      }
    }
  }
  return [...out];
}

const STOP = new Set(
  "oraz lub jest będzie twój twoja twoje twoich nasz nasza nasze naszego mile widziane wymagania obowiązki zakres pracy praca with your will have the and for our you are this that from about".split(" ")
);
const words = (s) => norm(s).match(/[\p{L}\p{N}+#.]{4,}/gu)?.filter((w) => !STOP.has(w)) || [];
// Rdzeń = 4 pierwsze znaki: zgrubnie łapie polską odmianę („strategia” / „strategii”).
const stem = (w) => w.replace(/\.+$/, "").slice(0, 4);

/**
 * Nazwy własne z linii ogłoszenia (narzędzia, marki, skróty: „Meta Ads”, „GA4”, „KPI”):
 * słowa z wielkiej litery poza pierwszym słowem linii albo zawierające cyfrę.
 */
const names = (line) =>
  line
    .split(/[\s,;()/]+/)
    .slice(1)
    .map((w) => w.replace(/[.:]+$/, ""))
    .filter((w) => w.length >= 2 && (/^\p{Lu}/u.test(w) || /\d/.test(w)));

/**
 * Raport dopasowania: które linie ogłoszenia CV pokrywa. Linia jest pokryta, gdy
 * co najmniej połowa jej słów ma rdzeń obecny w CV ORAZ każda nazwa własna
 * (narzędzie, marka, skrót) pada w CV dosłownie — po rdzeniu „Meta Ads” udawałoby
 * „Meta Business Suite”.
 */
function matchReport(c, ad) {
  const text = norm(ad);
  const found = phrasesOf(c).filter((p) => text.includes(norm(p)));
  const cvJson = JSON.stringify(c);
  const cvStems = new Set(words(cvJson).map(stem));
  const cvTokens = new Set(norm(cvJson).split(/[^\p{L}\p{N}+#]+/u));
  const lines = ad
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s•\-*–·]+/, "").trim())
    .filter((l) => l.length > 12 && !l.endsWith(":"));
  const gaps = [];
  for (const l of lines) {
    const missingNames = names(l).filter((n) => !cvTokens.has(norm(n)));
    const ws = words(l);
    const share = ws.length ? ws.filter((w) => cvStems.has(stem(w))).length / ws.length : 1;
    if (missingNames.length || share < 0.5) gaps.push({ line: l, missingNames });
  }
  return { found, lines, gaps };
}

// ---------- start ----------

async function buildOne(c, base, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const pdf = path.join(dir, `${base}.pdf`);
  const docx = path.join(dir, `${base}.docx`);
  const pages = await htmlToPdf(await buildHtml(c), pdf);
  console.log(`✓ PDF   ${path.relative(ROOT, pdf)} (${pages} str.)`);
  await buildDocx(c, docx);
  console.log(`✓ DOCX  ${path.relative(ROOT, docx)}`);
}

async function main() {
  const i = process.argv.indexOf("--oferta");
  if (i === -1) {
    // Poza public/: wersja do wgrywania w formularze, nie do strony.
    // Nazwa pliku bez „ATS” — rekruter widzi ją w załączniku.
    const dir = path.join(ROOT, "cv", "oferty", "out", "ogolne");
    await buildOne(cvData("pl"), "Maciej_Sufa_CV", dir);
    await buildOne(cvData("en"), "Maciej_Sufa_CV_EN", dir);
    return;
  }

  const file = process.argv[i + 1];
  if (!file) throw new Error("Podaj plik: --oferta cv/oferty/nazwa.json");
  const o = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
  const lang = o.lang === "en" ? "en" : "pl";
  const c = cvData(lang, o);
  const slug = String(o.nazwa || path.basename(file, ".json")).replace(/[^\w-]+/g, "-");
  // Osobny folder na ofertę, w środku zwykła nazwa — bez nazwy firmy i bez „ATS”.
  await buildOne(c, lang === "en" ? "Maciej_Sufa_CV_EN" : "Maciej_Sufa_CV", path.join(ROOT, "cv", "oferty", "out", slug));

  if (o.ogloszenie) {
    const r = matchReport(c, o.ogloszenie);
    const covered = r.lines.length - r.gaps.length;
    console.log(`\nPokrycie ogłoszenia: ${covered} z ${r.lines.length} linii (${Math.round((100 * covered) / (r.lines.length || 1))}%).`);
    console.log(`Frazy z CV, które padają w ogłoszeniu: ${r.found.join(", ") || "—"}`);
    if (r.gaps.length) {
      console.log(`\nLinie ogłoszenia bez pokrycia w CV (dopisz tylko to, co obronisz na rozmowie):`);
      r.gaps.forEach((g) =>
        console.log(`  - ${g.line}${g.missingNames.length ? `\n      brak w CV: ${g.missingNames.join(", ")}` : ""}`)
      );
    }
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
