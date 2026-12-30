import type { Metadata } from "next";
import { Cinzel, Inter } from "next/font/google";
import { COVER } from "@/components/door/cover";
import "./globals.css";

// Downloaded at build time and served from the site itself.
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel-face" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter-face" });

const title = "Hûr Al-‘În | Developer Portfolio";
const description = "Computer scientist & developer specializing in AI, Systems Programming, and Cybersecurity.";

export const metadata: Metadata = {
  metadataBase: new URL("https://cadaverita.github.io"),
  title,
  description,
  alternates: { canonical: "/" },
  // the preview shown when the address is shared; the picture is public/share.png
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Hûr Al-‘În",
    title,
    description,
    images: [{ url: "/share.png", width: 1200, height: 630, alt: "Hûr Al-‘În, computer scientist" }],
  },
  twitter: { card: "summary_large_image" },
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
