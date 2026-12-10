import { Inter } from "next/font/google";
import Link from "next/link";
import { Icon, ICONS } from "./icons.tsx";
import "./globals.css";

// next/font is built into Next.js: the font is downloaded at build time
// and served from our own domain (no request to Google in the browser).
const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: "GarantieCheck",
  description: "Vorprüfung von Garantiefällen vor der Einreichung (Demo mit fiktiven Daten)",
};

// The layout wraps every page, so the top bar is the same everywhere
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={inter.className}>
      <body>
        <nav className="leiste">
          <div className="leiste-inhalt">
            <Link href="/" className="marke">
              <Icon d={ICONS.shield} className="marke-icon" />
              GarantieCheck
            </Link>
            <span className="demo-badge">Demo · fiktive Daten</span>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
