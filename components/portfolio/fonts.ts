import { Instrument_Serif } from "next/font/google";

/** Krój tytułów portfolio: szeryf o filmowym charakterze, pobierany przy budowaniu i serwowany z naszej domeny. */
export const pfSerif = Instrument_Serif({
  variable: "--font-pf-serif",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});
