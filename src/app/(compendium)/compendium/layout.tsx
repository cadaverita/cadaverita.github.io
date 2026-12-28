import type { Metadata } from "next";
import { Grenze, Jacquard_12, Jacquard_24, VT323 } from "next/font/google";
import { ARRIVAL } from "@/components/compendium/arrival";
import Header from "@/components/compendium/Header";
import HuntProvider from "@/components/compendium/HuntProvider";
import Reveal from "@/components/compendium/Reveal";
import Tray from "@/components/compendium/Tray";
import "./compendium.css";

// Downloaded at build time and served from the site itself.
const jacquard24 = Jacquard_24({ subsets: ["latin"], weight: "400", variable: "--font-jacquard-24" });
const jacquard12 = Jacquard_12({ subsets: ["latin"], weight: "400", variable: "--font-jacquard-12" });
const grenze = Grenze({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-grenze" });
const vt323 = VT323({ subsets: ["latin"], weight: "400", variable: "--font-vt323" });

export const metadata: Metadata = {
  title: "Hûr Al-‘În",
  // hidden from search here, not in robots.txt, which would publish the address
  robots: { index: false, follow: false },
};

export default function CompendiumLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jacquard24.variable} ${jacquard12.variable} ${grenze.variable} ${vt323.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ARRIVAL }} />
      </head>
      <body>
        <HuntProvider>
          <Header />
          <Tray />
          {children}
          <Reveal />
        </HuntProvider>
      </body>
    </html>
  );
}
