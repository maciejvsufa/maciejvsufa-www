import { reelLinks } from "@/lib/reels";
import { site } from "@/lib/site";

/**
 * Portfolio „mój świat” — dane PL i EN w jednym miejscu.
 * Liczby w bloku wyników mają te same podpisy co strona główna (jedna wersja liczb, review Groka 9.12).
 * Materiał wybrany przez Macieja 9.12.2026 (zrzuty z Instagrama).
 */

export type PfLang = "pl" | "en";

export type Reel = {
  id: string;
  title: { pl: string; en: string };
  /** pliki w public/portfolio/reels: <id>.mp4 (pełna, z dźwiękiem), <id>-podglad.mp4 (8 s bez dźwięku), <id>.webp */
  href?: string;
  platform?: string;
};

export type Post = {
  id: string;
  w: number;
  h: number;
  alt: { pl: string; en: string };
  caption: { pl: string; en: string };
  kind: "photo" | "carousel";
  /** bez adresu, gdy praca jest tylko w portfolio */
  href?: string;
  /** karty karuzeli przewijane na stronie: posty/<id>-<nr>-<pl|en>-<540|1080>.webp */
  cards?: { pl: string; en: string }[];
  /** kadr kafelka 4:5 (pełne zdjęcie w powiększeniu) */
  focus?: string;
};

export const reels: Reel[] = [
  {
    id: "pokaz",
    title: { pl: "Jedno nagranie, 30 sekund", en: "One take, 30 seconds" },
  },
  {
    id: "magia",
    title: { pl: "Magia to nowa fizyka", en: "Magic is the new physics" },
    href: "https://www.youtube.com/watch?v=kIRgHneKdo4",
    platform: "YouTube",
  },
  {
    id: "sukces",
    title: { pl: "Tak wygląda sukces", en: "What success looks like" },
    href: "https://www.instagram.com/reel/DgiT1suRpn0/",
    platform: "Instagram",
  },
  {
    id: "dobrze",
    title: { pl: "Mówisz, że jest dobrze", en: "You say you're fine" },
    href: "https://www.instagram.com/reel/DgdJwlZIQ1K/",
    platform: "Instagram",
  },
  {
    id: "swieta",
    title: { pl: "Święta są już w sklepach", en: "Christmas is already in the shops" },
    href: "https://www.instagram.com/reel/Df647DdkhXj/",
    platform: "Instagram",
  },
];

export const posts: Post[] = [
  {
    id: "rolka",
    w: 1080,
    h: 1350,
    alt: {
      pl: "Okładka karuzeli „Jak powstaje rolka” z trzema kadrami z nagrania",
      en: "Cover of the carousel “How a reel gets made” with three frames from the shoot",
    },
    caption: { pl: "Jak powstaje rolka", en: "How a reel gets made" },
    kind: "carousel",
    cards: [
      { pl: "Okładka: Jak powstaje rolka. Od jednego pytania do 897 472 wyświetleń.", en: "Cover: How a reel gets made. From one question to 897,472 views." },
      { pl: "1. Pomysł: zdanie, które wszyscy znają na pamięć, a mało kto o nim myśli.", en: "1. Idea: a line everyone knows by heart and hardly anyone thinks about." },
      { pl: "2. Scenariusz: hak, napięcie i pytanie do widza, z czasem w filmie.", en: "2. Script: hook, tension and a question to the viewer, with timings." },
      { pl: "3. Nagranie: twarz blisko, miękkie światło, spokojny głos. 72 sekundy materiału.", en: "3. Shoot: face close up, soft light, a calm voice. 72 seconds of footage." },
      { pl: "4. Montaż: z 72 sekund zostaje 40, wyciętych 25 pauz.", en: "4. Edit: 72 seconds become 40, with 25 pauses cut." },
      { pl: "5. Wynik: Facebook 427 936, YouTube 348 900, TikTok 102 258, Instagram 18 378.", en: "5. Result: Facebook 427,936, YouTube 348,900, TikTok 102,258, Instagram 18,378." },
    ],
  },
  {
    id: "idz-swoja-droga",
    w: 1080,
    h: 1350,
    alt: {
      pl: "Maciej w granatowym garniturze i płaszczu na mokrej ulicy, napis „Idź swoją drogą. Nawet gdy pada.”",
      en: "Maciej in a navy suit and coat on a wet street, with the line “Go your own way. Even when it rains.”",
    },
    caption: { pl: "Idź swoją drogą. Nawet gdy pada.", en: "Go your own way. Even when it rains." },
    kind: "photo",
    href: "https://www.instagram.com/p/Df9H7WmiInE/",
  },
  {
    id: "zycie-rozbieg",
    w: 1080,
    h: 1440,
    alt: {
      pl: "Maciej przed Koloseum, złoty napis „Życie” i biały „Biorę rozbieg”",
      en: "Maciej in front of the Colosseum, gold lettering “Życie” (Life) and white “Biorę rozbieg” (Taking a run-up)",
    },
    caption: { pl: "Życie. Biorę rozbieg.", en: "Life. Taking a run-up." },
    kind: "photo",
    focus: "center bottom",
    href: "https://www.instagram.com/p/DfAg0yyCv3N/",
  },
  {
    id: "wrozby-okladka",
    w: 1440,
    h: 1920,
    alt: {
      pl: "Karty tarota rozłożone na stole, napis „Wieczorne wróżby. Rozmowy o duchach. Mode on”",
      en: "Tarot cards spread on a table, with the line “Evening fortune-telling. Talking about ghosts. Mode on”",
    },
    caption: { pl: "Wieczorne wróżby — karuzela", en: "Evening fortune-telling — carousel" },
    kind: "carousel",
    href: "https://www.instagram.com/p/DgU7esYkSsB/",
  },
  {
    id: "portret-led",
    w: 1080,
    h: 1080,
    alt: {
      pl: "Uśmiechnięty Maciej między dwiema lampami LED w różowo-fioletowym świetle",
      en: "Smiling Maciej between two LED tube lights in pink and violet light",
    },
    caption: { pl: "Portret w świetle LED", en: "Portrait in LED light" },
    kind: "photo",
    href: "https://www.instagram.com/p/DaLlQ93Dsp6/",
  },
  {
    id: "cisza-chaos",
    w: 1080,
    h: 1080,
    alt: {
      pl: "Maciej w białym swetrze w ciepłym świetle, napis „Cisza pośrodku światowego chaosu”",
      en: "Maciej in a white sweater in warm light, with the line “Silence in the middle of world chaos”",
    },
    caption: { pl: "Cisza pośrodku światowego chaosu", en: "Silence in the middle of world chaos" },
    kind: "photo",
    focus: "right center",
    href: "https://www.instagram.com/p/DV1Vx9IjRrc/",
  },
];

export const recordLinks = [
  { href: reelLinks.recordFb, label: { pl: "Facebook · 427 936", en: "Facebook · 427,936" } },
  { href: reelLinks.recordYt, label: { pl: "YouTube · 348 900", en: "YouTube · 348,900" } },
  { href: reelLinks.recordTt, label: { pl: "TikTok · 102 258", en: "TikTok · 102,258" } },
  { href: reelLinks.recordIg, label: { pl: "Instagram · 18 378", en: "Instagram · 18,378" } },
];

export const channels = [
  { href: site.socials.instagram, label: "Instagram" },
  { href: site.socials.facebook, label: "Facebook" },
  { href: site.socials.tiktok, label: "TikTok" },
  { href: site.socials.youtube, label: "YouTube" },
  { href: site.socials.linkedin, label: "LinkedIn" },
];

export const pfCopy = {
  pl: {
    lang: "pl" as PfLang,
    skip: "Przejdź do treści",
    home: "Strona główna",
    switchHref: "/en/portfolio/",
    switchLabel: "EN",
    switchAria: "English version",
    contact: "Kontakt",
    name: "Maciej V. Sufa",
    titleA: "Social media",
    titleB: "od strategii po wyniki.",
    lead: "Planuję, nagrywam, fotografuję, projektuję grafiki i piszę teksty. Publikuję według kalendarza, prowadzę społeczność i analizuję wyniki.",
    skills: ["Strategia treści", "Scenariusze", "Rolki i Shorts", "Zdjęcia", "Montaż", "Karuzele i grafika", "Teksty", "Prowadzenie społeczności", "Analiza wyników"],
    reelsLabel: "Rolki",
    prev: "Poprzednia rolka",
    next: "Następna rolka",
    play: "Odtwórz",
    playAria: (t: string) => `Odtwórz rolkę z dźwiękiem: ${t}`,
    sound: "Włącz dźwięk",
    soundOff: "Wycisz",
    enlarge: "Powiększ",
    prevCard: "Poprzednia karta",
    nextCard: "Następna karta",
    close: "Zamknij",
    openOn: (p: string) => `Zobacz na ${p === "YouTube" ? "YouTubie" : p === "Instagram" ? "Instagramie" : p}`,
    prodTitle: "Produkcja w jednych rękach",
    prodSteps: [
      { h: "Preprodukcja", p: "Koncepcja, scenariusz, lista ujęć." },
      { h: "Realizacja", p: "Kamera, światło, dźwięk. U mnie, na własnym sprzęcie." },
      { h: "Postprodukcja", p: "Montaż, barwa, dźwięk, napisy, grafika." },
    ],
    gear: "Canon EOS R6 II · gimbal DJI RS 4 · DJI Pocket 3 · DJI Mic 3 · Samsung S24 · oświetlenie studyjne",
    gearMore: "Pełna lista w CV",
    postsTitle: "Posty i grafika",
    postsLead: "Zdjęcia, typografia i karuzele, które składam sam: od sesji po gotowy post.",
    carousel: "Karuzela",
    carouselMore: "Wszystkie karty zobaczysz na Instagramie",
    openPost: (t: string) => `Powiększ post: ${t}`,
    resultsTitle: "Wyniki",
    results: [
      {
        big: "897 472",
        text: "wyświetlenia jednej rolki z 18.11.2026 na czterech platformach: Facebook 427 936, YouTube 348 900, TikTok 102 258, Instagram 18 378.",
      },
      {
        big: "1 999",
        text: "udostępnień i 1 085 komentarzy pod tą samą rolką na Instagramie, TikToku i YouTube. Facebook w tej mierze ma 5 284 polubienia; komentarzy z Facebooka ta liczba nie obejmuje.",
      },
      {
        big: "+1 205",
        text: "obserwujących na Facebooku od 12.11 do 30.12.2026: z 4 489 do 5 694 (ok. +27%).",
      },
    ],
    resultsSource: "Źródło: Metricool, stan na 31.12.2026.",
    resultsReel: "Rolka z 18.11.2026:",
    finaleTitle: "Porozmawiajmy.",
    finaleLead: "Szukam roli social media / content creatora — etat albo B2B, zdalnie w Polsce i UE.",
    copy: "Kopiuj e-mail",
    copied: "Skopiowano ✓",
    cv: "CV (PDF)",
    cvHref: "/cv/Maciej_Sufa_CV.pdf",
    acting: "17 lat przed kamerą: film, serial i teatr —",
    actingLink: "aktorstwo",
    actingHref: "/aktorstwo/",
    credit: "Scenariusz, zdjęcia, montaż, grafika i publikacja: Maciej V. Sufa.",
  },
  en: {
    lang: "en" as PfLang,
    skip: "Skip to content",
    home: "Home",
    switchHref: "/portfolio/",
    switchLabel: "PL",
    switchAria: "Wersja polska",
    contact: "Contact",
    name: "Maciej V. Sufa",
    titleA: "Social media",
    titleB: "from strategy to results.",
    lead: "I plan, film, photograph, design graphics and write copy. I publish on a content calendar, manage the community and analyse results.",
    skills: ["Content strategy", "Scripts", "Reels and Shorts", "Photography", "Editing", "Carousels and graphics", "Copywriting", "Community management", "Performance analysis"],
    reelsLabel: "Reels",
    prev: "Previous reel",
    next: "Next reel",
    play: "Play",
    playAria: (t: string) => `Play the reel with sound: ${t}`,
    sound: "Sound on",
    soundOff: "Mute",
    enlarge: "Enlarge",
    prevCard: "Previous card",
    nextCard: "Next card",
    close: "Close",
    openOn: (p: string) => `Watch on ${p}`,
    prodTitle: "One person, the whole way through",
    prodSteps: [
      { h: "Pre-production", p: "Concept, script, shot list." },
      { h: "The shoot", p: "Camera, light, sound. In my own studio, on my own gear." },
      { h: "Post-production", p: "Editing, colour, sound, captions, graphics." },
    ],
    gear: "Canon EOS R6 II · DJI RS 4 gimbal · DJI Pocket 3 · DJI Mic 3 · Samsung S24 · studio lights",
    gearMore: "Full list in the CV",
    postsTitle: "Posts and graphics",
    postsLead: "Photographs, typography and carousels I make myself, from the shoot to the finished post.",
    carousel: "Carousel",
    carouselMore: "See all the cards on Instagram",
    openPost: (t: string) => `Enlarge post: ${t}`,
    resultsTitle: "Results",
    results: [
      {
        big: "897,472",
        text: "views of one reel of 18.11.2026 on four platforms: Facebook 427,936, YouTube 348,900, TikTok 102,258, Instagram 18,378.",
      },
      {
        big: "1,999",
        text: "shares and 1,085 comments on that same reel on Instagram, TikTok and YouTube. Facebook has 5,284 likes in this measure; this number does not include Facebook comments.",
      },
      {
        big: "+1,205",
        text: "Facebook followers from 12.11 to 30.12.2026: from 4,489 to 5,694 (about +27%).",
      },
    ],
    resultsSource: "Source: Metricool, as of 31.12.2026.",
    resultsReel: "Reel of 18.11.2026:",
    finaleTitle: "Let's talk.",
    finaleLead: "I'm looking for a social media / content creator role — full-time or B2B, remote in Poland and the EU.",
    copy: "Copy e-mail",
    copied: "Copied ✓",
    cv: "CV (PDF)",
    cvHref: "/cv/Maciej_Sufa_CV_EN.pdf",
    acting: "17 years on camera: film, TV series and theatre —",
    actingLink: "acting",
    actingHref: "/en/aktorstwo/",
    credit: "Script, camera, editing, graphics and publishing: Maciej V. Sufa.",
  },
};

export type PfCopy = (typeof pfCopy)["pl"];
