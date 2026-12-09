import "./globals.css";

export const metadata = {
  title: "GarantieCheck",
  description: "Vorprüfung von Garantiefällen vor der Einreichung (Demo mit fiktiven Daten)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
