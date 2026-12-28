import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google";
import { COVER } from "@/components/door/cover";
import "./globals.css";

// Downloaded at build time and served from the site itself.
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel-face" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter-face" });

export const metadata: Metadata = {
  title: "Hûr Al-‘În | Developer Portfolio",
  description:
    "Computer scientist & developer specializing in AI, Systems Programming, and Cybersecurity.",
};

export default function SurfaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${cinzel.variable} ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: COVER }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
