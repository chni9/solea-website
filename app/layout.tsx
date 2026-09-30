import type {Metadata} from "next";
import {headers} from "next/headers";
import {Montserrat, Playfair_Display, Source_Sans_3} from "next/font/google";
import type {ReactNode} from "react";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-montserrat",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-source",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://solea.boldys.ai"),
  title: {
    default: "Soléa Longevity",
    template: "%s | Soléa Longevity",
  },
};

export default async function RootLayout({children}: {children: ReactNode}) {
  const headerList = await headers();
  const locale = headerList.get("x-next-intl-locale") === "en" ? "en" : "fr";

  return (
    <html lang={locale} className={`${playfair.variable} ${montserrat.variable} ${sourceSans.variable}`}>
      <body className="bg-cream font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
