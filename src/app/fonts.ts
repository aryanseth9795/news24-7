import {
  Anek_Bangla,
  Anek_Devanagari,
  Anek_Gujarati,
  Anek_Gurmukhi,
  Anek_Kannada,
  Anek_Latin,
  Anek_Malayalam,
  Anek_Odia,
  Anek_Tamil,
  Anek_Telugu,
} from "next/font/google";

const latin = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-latin" });

// Only the city name uses these, so none of them is preloaded.
const devanagari = Anek_Devanagari({ subsets: ["devanagari"], preload: false, adjustFontFallback: false, variable: "--font-devanagari" });
const bangla = Anek_Bangla({ subsets: ["bengali"], preload: false, adjustFontFallback: false, variable: "--font-bangla" });
const gujarati = Anek_Gujarati({ subsets: ["gujarati"], preload: false, adjustFontFallback: false, variable: "--font-gujarati" });
const gurmukhi = Anek_Gurmukhi({ subsets: ["gurmukhi"], preload: false, adjustFontFallback: false, variable: "--font-gurmukhi" });
const kannada = Anek_Kannada({ subsets: ["kannada"], preload: false, adjustFontFallback: false, variable: "--font-kannada" });
const malayalam = Anek_Malayalam({ subsets: ["malayalam"], preload: false, adjustFontFallback: false, variable: "--font-malayalam" });
const odia = Anek_Odia({ subsets: ["oriya"], preload: false, adjustFontFallback: false, variable: "--font-odia" });
const tamil = Anek_Tamil({ subsets: ["tamil"], preload: false, adjustFontFallback: false, variable: "--font-tamil" });
const telugu = Anek_Telugu({ subsets: ["telugu"], preload: false, adjustFontFallback: false, variable: "--font-telugu" });

export const fontVariables = [latin, devanagari, bangla, gujarati, gurmukhi, kannada, malayalam, odia, tamil, telugu]
  .map((font) => font.variable)
  .join(" ");
