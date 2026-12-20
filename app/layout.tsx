import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "BestCrimeReads.com — All Books 4.5 Stars Or Better",
  description:
    "Curated mystery, crime, detective, and noir novels rated 4.5 stars or better.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='4' fill='%233B2417'/><text x='16' y='23' text-anchor='middle' font-size='20' fill='%23C88A2E' font-family='Georgia,serif'>B</text></svg>",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} bg-cream text-espresso font-sans antialiased overflow-x-hidden selection:bg-gold/30 selection:text-espresso`}
      >
        {children}
      </body>
    </html>
  );
}
