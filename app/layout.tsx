import type {Metadata} from "next";
import {headers} from "next/headers";
import {Playfair_Display, Source_Sans_3} from "next/font/google";
import type {ReactNode} from "react";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600"],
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
    <html lang={locale} className={`${playfair.variable} ${sourceSans.variable}`}>
      <body className="bg-ivory font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
