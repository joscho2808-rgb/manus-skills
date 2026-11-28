import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fonts are bundled in public/fonts so rendering works offline.
const FONTS: [string, string, "normal" | "italic"][] = [
  ["Cinzel", "400", "normal"],
  ["Cinzel", "600", "normal"],
  ["CormorantGaramond", "500", "normal"],
  ["CormorantGaramond", "400", "italic"],
  ["CormorantGaramond", "500", "italic"],
  ["NotoSerifHebrew", "500", "normal"],
];

for (const [family, weight, style] of FONTS) {
  loadFont({
    family,
    url: staticFile(`fonts/${family}-${weight}-${style}.ttf`),
    weight,
    style,
  });
}

export const cinzel = "Cinzel";
export const cormorant = "CormorantGaramond";
export const hebrew = "NotoSerifHebrew";

export const GOLD = "#E6C77A";
export const GOLD_DEEP = "#C99A45";
export const GOLD_TEXT =
  "linear-gradient(180deg, #FBE7AE 0%, #E2B65E 55%, #F3D58C 75%, #B9862F 100%)";
export const CREAM = "#F4ECFF";

export const goldTextStyle: React.CSSProperties = {
  backgroundImage: GOLD_TEXT,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
