import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope, Noto_Sans_JP } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

// Typography per master spec §6: Manrope (interface), Instrument Serif (editorial display),
// Noto Sans JP (Japanese text). Licences: all three are SIL Open Font License.
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  preload: false, // Large CJK font: load only when Japanese glyphs are used.
});

export const metadata: Metadata = {
  title: { default: "Benihime", template: "%s · Benihime" },
  description: "Benihime is an AI creative studio for stories, characters, manga, anime and video.",
};

export const viewport: Viewport = {
  themeColor: "#f7f3f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${instrumentSerif.variable} ${notoSansJP.variable} h-full`}
    >
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
