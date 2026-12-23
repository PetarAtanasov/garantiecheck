// Shown when notFound() is called, e.g. for /faelle/999 or /faelle/abc

import Link from "next/link";

export default function FallNichtGefunden() {
  return (
    <main className="seite">
      <header className="kopf">
        <h1>Fall nicht gefunden</h1>
        <p>Diesen Fall gibt es nicht (mehr).</p>
      </header>
      <p>
        <Link href="/" className="knopf knopf-primaer">
          Zur Fallübersicht
        </Link>
      </p>
    </main>
  );
}
