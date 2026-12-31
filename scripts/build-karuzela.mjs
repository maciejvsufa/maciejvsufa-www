// Karuzela „Jak powstaje rolka” (6 kart 1080×1350, PL i EN) na prawdziwych danych rolki z 18.11.2026.
// Uruchom: node scripts/build-karuzela.mjs  →  public/portfolio/posty/rolka-<nr>-<pl|en>-<540|1080>.webp
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "scripts/karuzela");
const OUT = path.join(ROOT, "public/portfolio/posty");
const dane = JSON.parse(fs.readFileSync(path.join(SRC, "rolka-18-11.json"), "utf8"));
const kadr = (n) => `data:image/jpeg;base64,${fs.readFileSync(path.join(SRC, `kadr-${n}.jpg`)).toString("base64")}`;

// Metricool, odczyt 31.12.2026 (te same liczby co lib/portfolio.ts)
const PLATFORMY = [["Facebook", 427936], ["YouTube", 348900], ["TikTok", 102258], ["Instagram", 18378]];
const SUMA = PLATFORMY.reduce((s, [, n]) => s + n, 0);
const nf = (n, l) => String(n).replace(/\B(?=(\d{3})+$)/g, l === "pl" ? "\u00a0" : ",");

const T = {
  pl: {
    tytul: "Jak powstaje <em>rolka</em>",
    okladka: `Od jednego pytania do ${nf(SUMA, "pl")} wyświetleń.`,
    kroki: ["Pomysł", "Scenariusz", "Nagranie", "Montaż", "Wynik"],
    pomysl: "i nie <mark>wódź</mark> nas na pokuszenie",
    pomysl2: "i nie dopuść, abyśmy ulegli pokusie",
    pomyslOpis: "Szukam zdania, które wszyscy znają na pamięć, a mało kto o nim myśli.",
    scen: [
      ["0:00", "Hak", "Papież poprawił modlitwę „Ojcze nasz”, a w Polsce nadal mówimy po staremu."],
      ["0:17", "Napięcie", "Miliony ludzi co niedzielę mówią wersję, którą głowa ich Kościoła nazwała błędną."],
      ["0:37", "Rozmowa", "Co Ty na to?"],
    ],
    nagranieOpis: "Twarz blisko, miękkie światło, spokojny głos.",
    zapis: "Materiał 72 s",
    montazOpis: "Wycinam 25 pauz. Zostaje tylko to, co niesie myśl.",
    przed: "nagranie", poCieciu: "gotowa rolka",
    wynikOpis: "wyświetlenia na czterech platformach",
    zrodlo: "Metricool, stan na 31.12.2026",
  },
  en: {
    tytul: "How a <em>reel</em> gets made",
    okladka: `From one question to ${nf(SUMA, "en")} views.`,
    kroki: ["Idea", "Script", "Shoot", "Edit", "Result"],
    pomysl: "and <mark>lead</mark> us not into temptation",
    pomysl2: "do not let us fall into temptation",
    pomyslOpis: "I look for a line everyone knows by heart and hardly anyone thinks about.",
    scen: [
      ["0:00", "Hook", "The Pope corrected the Lord's Prayer, and in Poland we still say it the old way."],
      ["0:17", "Tension", "Every Sunday millions say a version the head of their Church called wrong."],
      ["0:37", "Conversation", "What do you think?"],
    ],
    nagranieOpis: "Face close up, soft light, a calm voice.",
    zapis: "72 s of footage",
    montazOpis: "I cut 25 pauses. The thought stays.",
    przed: "footage", poCieciu: "finished reel",
    wynikOpis: "views across four platforms",
    zrodlo: "Metricool, as of 31.12.2026",
  },
};

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 1080px; font-family: Inter, sans-serif; }
.k { position: relative; width: 1080px; height: 1350px; padding: 84px 80px; background: #f3efe7; color: #181512; overflow: hidden; }
.k.c { background: #12100e; color: #f6f1e8; }
.nr { display: flex; align-items: baseline; gap: 26px; }
.nr b { font: 400 54px "Instrument Serif", serif; color: #8d6410; }
.c .nr b { color: #e9b949; }
h1 { font: 400 196px/.86 "Instrument Serif", serif; letter-spacing: -.03em; max-width: 920px; }
h1 em { color: #8d6410; }
h2 { font: 400 124px/1 "Instrument Serif", serif; letter-spacing: -.025em; }
.o { font-size: 42px; line-height: 1.42; font-weight: 400; max-width: 860px; }
/* oś czasu biegnie przez wszystkie karty */
.os { position: absolute; left: 0; right: 0; bottom: 74px; height: 4px; background: rgba(24,21,18,.16); z-index: 5; }
.c .os { background: rgba(246,241,232,.24); }
.os i { position: absolute; left: 0; top: 0; bottom: 0; background: #c8962a; }
.os u { position: absolute; top: 50%; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; background: #c8962a; }
img { display: block; object-fit: cover; }
.kl { position: absolute; border-radius: 34px; box-shadow: 0 50px 90px -40px rgba(24,21,18,.6); }
.mod { position: absolute; left: 80px; right: 60px; top: 330px; font: italic 400 172px/1 "Instrument Serif", serif; letter-spacing: -.03em; }
.mod2 { position: absolute; left: 80px; right: 80px; top: 800px; font: italic 400 92px/1.05 "Instrument Serif", serif; letter-spacing: -.02em; opacity: .42; }
.mod mark { background: none; color: #8d6410; position: relative; white-space: nowrap; }
.mod svg { position: absolute; left: -9%; top: -4%; width: 118%; height: 118%; overflow: visible; }
.dol { position: absolute; left: 80px; right: 80px; bottom: 150px; }
.kartka { position: absolute; left: 80px; right: 80px; top: 300px; bottom: 150px; background: #fff; border-radius: 10px; box-shadow: 0 40px 80px -50px rgba(24,21,18,.55); padding: 26px 56px; display: grid; grid-template-rows: 1.15fr 1.15fr .7fr; }
.kartka div { display: grid; grid-template-columns: 210px 1fr; gap: 20px; align-items: center; border-top: 2px solid #e9e3d8; }
.kartka div:first-child { border: 0; }
.kartka b { display: block; font: 400 58px/1 "Instrument Serif", serif; }
.kartka span { display: block; margin-top: 10px; font-size: 30px; color: #8d6410; font-weight: 500; }
.kartka p { font-size: 41px; line-height: 1.34; }
.kamera { position: absolute; left: 50%; top: 282px; width: 468px; height: 832px; margin-left: -234px; }
.kamera img { width: 100%; height: 100%; border-radius: 12px; }
.tlo { position: absolute; inset: -60px; background-size: cover; background-position: 50% 30%; filter: blur(38px) brightness(.34); }
.r { position: absolute; width: 84px; height: 84px; border: 5px solid #f6f1e8; z-index: 3; }
.rec { display: inline-flex; align-items: center; gap: 16px; font-size: 34px; font-weight: 500; margin-left: auto; }
.rec i { width: 24px; height: 24px; border-radius: 50%; background: #e5402f; }
.czas { display: flex; align-items: baseline; gap: 34px; margin-top: 66px; font: 400 210px/1 "Instrument Serif", serif; letter-spacing: -.03em; }
.czas small { display: block; margin-top: 8px; font: 400 34px Inter, sans-serif; letter-spacing: 0; opacity: .72; }
.czas .str { color: #e9b949; font-size: 120px; }
.suma { margin-top: 44px; font: 400 238px/1 "Instrument Serif", serif; letter-spacing: -.045em; white-space: nowrap; }
.slupki { position: absolute; left: 80px; right: 80px; bottom: 206px; display: grid; gap: 34px; }
.slupki p { display: flex; justify-content: space-between; font-size: 38px; margin-bottom: 12px; }
.slupki p b { font-weight: 600; font-variant-numeric: tabular-nums; }
.slupki i { display: block; height: 30px; border-radius: 0 8px 8px 0; background: #c8962a; }
.zr { position: absolute; left: 80px; bottom: 120px; font-size: 28px; opacity: .7; }
`;

const os = (n) => `<div class="os"><i style="width:${n === 6 ? 100 : 82}%"></i>${n === 6 ? "" : `<u style="left:82%"></u>`}</div>`;
const nag = (n, t, extra = "") => `<div class="nr" style="position:relative;z-index:4"><b>${n}</b><h2>${t.kroki[n - 1]}</h2>${extra}</div>`;

function fala() {
  const W = 920, H = 210, N = dane.fala.length, w = W / N;
  const zostaje = (s) => dane.zostaje.some(([a, b]) => s >= a - 0.1 && s <= b + 0.1);
  const slup = (x, v, on, y0) => `<rect x="${x.toFixed(1)}" y="${(y0 + H / 2 - Math.max(3, (v * H) / 2)).toFixed(1)}" width="${(w * 0.62).toFixed(1)}" height="${Math.max(6, v * H).toFixed(1)}" rx="1.5" fill="${on ? "#e9b949" : "#5d554a"}"/>`;
  // pauzy: wszystko między zostawionymi kawałkami
  const px = (s) => (s / dane.zrodlo) * W;
  const kon = [0, ...dane.zostaje.flat(), dane.zrodlo];
  let g = "", x2 = 0;
  for (let i = 0; i < kon.length; i += 2) g += `<rect x="${px(kon[i]).toFixed(1)}" y="0" width="${(px(kon[i + 1]) - px(kon[i])).toFixed(1)}" height="${H}" fill="#e5402f" opacity=".55"/>`;
  dane.fala.forEach((v, i) => {
    const on = zostaje(((i + 0.5) / N) * dane.zrodlo);
    if (on) g += slup(i * w, v, on, 0);
    if (on) { g += slup(x2, v, true, 262); x2 += w; }
  });
  return `<svg width="${W}" height="480" viewBox="0 0 ${W} 480" style="position:absolute;left:80px;top:600px">${g}</svg>`;
}

const karty = (l) => {
  const t = T[l];
  const max = PLATFORMY[0][1];
  return [
    `<div class="k"><h1 style="position:relative;z-index:3">${t.tytul}</h1>
      <img class="kl" src="${kadr("d")}" style="width:350px;height:622px;left:700px;top:${l === "pl" ? 590 : 590}px;transform:rotate(7deg)">
      <img class="kl" src="${kadr("c")}" style="width:370px;height:658px;left:560px;top:568px;transform:rotate(1.5deg)">
      <img class="kl" src="${kadr("a")}" style="width:390px;height:693px;left:408px;top:546px;transform:rotate(-4deg)">
      <p class="o" style="position:absolute;left:80px;bottom:160px;width:290px;font-size:40px">${t.okladka}</p>${os(1)}</div>`,
    `<div class="k">${nag(1, t)}<p class="mod">${t.pomysl.replace("</mark>", `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M12 58C6 26 40 8 66 12c30 4 36 40 20 62C70 94 22 94 10 66 6 50 18 26 44 14" fill="none" stroke="#c8962a" stroke-width="6" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg></mark>`)}</p>
      <p class="mod2">${t.pomysl2}</p>
      <p class="o dol">${t.pomyslOpis}</p>${os(2)}</div>`,
    `<div class="k">${nag(2, t)}<div class="kartka">${t.scen.map(([c, n, p]) => `<div><section><b>${c}</b><span>${n}</span></section><p>${p}</p></div>`).join("")}</div>${os(3)}</div>`,
    `<div class="k c"><div class="tlo" style="background-image:url(${kadr("b")})"></div>${nag(3, t, `<span class="rec"><i></i>${t.zapis}</span>`)}
      <div class="kamera"><img src="${kadr("b")}">
      <i class="r" style="left:-34px;top:-34px;border-right:0;border-bottom:0"></i><i class="r" style="right:-34px;top:-34px;border-left:0;border-bottom:0"></i>
      <i class="r" style="left:-34px;bottom:-34px;border-right:0;border-top:0"></i><i class="r" style="right:-34px;bottom:-34px;border-left:0;border-top:0"></i></div>
      <p class="o dol" style="z-index:4;bottom:112px;text-align:center;max-width:none;font-size:38px">${t.nagranieOpis}</p>${os(4)}</div>`,
    `<div class="k c">${nag(4, t)}<div class="czas"><span>72 s<small>${t.przed}</small></span><span class="str">→</span><span>40 s<small>${t.poCieciu}</small></span></div>${fala()}
      <p class="o dol" style="bottom:120px;font-size:38px;max-width:none">${t.montazOpis}</p>${os(5)}</div>`,
    `<div class="k">${nag(5, t)}<p class="suma">${nf(SUMA, l)}</p><p class="o" style="margin-top:6px">${t.wynikOpis}</p>
      <div class="slupki">${PLATFORMY.map(([p, n]) => `<div><p><span>${p}</span><b>${nf(n, l)}</b></p><i style="width:${((n / max) * 100).toFixed(1)}%"></i></div>`).join("")}</div>
      <p class="zr">${t.zrodlo}</p>${os(6)}</div>`,
  ];
};

const browser = await puppeteer.launch({ headless: true });
try {
  // jedno ładowanie krojów na język, oba języki równolegle
  await Promise.all(
    ["pl", "en"].map(async (l) => {
      const page = await browser.newPage();
      await page.setViewport({ width: 1080, height: 8100 });
      await page.setContent(
        `<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap" rel="stylesheet"><style>${CSS}</style></head><body>${karty(l).join("")}</body></html>`,
        { waitUntil: "load" },
      );
      const kroje = await page.evaluate(async () => {
        await Promise.all(['400 90px "Instrument Serif"', 'italic 400 90px "Instrument Serif"', "400 40px Inter", "600 40px Inter"].map((k) => document.fonts.load(k, "ąęłżAZ09")));
        return document.fonts.check('400 90px "Instrument Serif"') && document.fonts.check("400 40px Inter");
      });
      if (!kroje) throw new Error("Kroje się nie wczytały");
      const buf = await page.screenshot({ type: "png" });
      await Promise.all(
        [0, 1, 2, 3, 4, 5].flatMap((i) =>
          [540, 1080].map((w) =>
            sharp(buf).extract({ left: 0, top: i * 1350, width: 1080, height: 1350 }).resize({ width: w }).webp({ quality: 86 }).toFile(path.join(OUT, `rolka-${i + 1}-${l}-${w}.webp`)),
          ),
        ),
      );
    }),
  );
} finally {
  await browser.close();
}
console.log("✓ karuzela: 6 kart × PL i EN");
