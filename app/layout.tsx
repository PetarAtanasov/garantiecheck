import { Inter } from "next/font/google";
import "./globals.css";

// next/font is built into Next.js: the font is downloaded at build time
// and served from our own domain (no request to Google in the browser).
const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: "GarantieCheck",
  description: "Vorprüfung von Garantiefällen vor der Einreichung (Demo mit fiktiven Daten)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
