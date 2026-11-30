import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vani-Doot: voice help for the Wari",
  description: "Voice-first camp and toilet information for Wari pilgrims, confirmed by Dindi leaders and volunteers.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link href="/" className="brand">Vani-Doot</Link>
          <nav aria-label="Roles">
            <Link href="/pilgrim">Pilgrim</Link>
            <Link href="/leader">Leader</Link>
            <Link href="/volunteer">Volunteer</Link>
            <Link href="/operator">Operator</Link>
          </nav>
          <span className="badge" title="All people, places and reports are sample data">DEMO DATA</span>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
