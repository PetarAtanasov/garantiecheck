import Link from "next/link";
import { FallFormular } from "./FallFormular.tsx";

export const metadata = {
  title: "Fall erfassen · GarantieCheck",
};

export default function FallErfassen() {
  return (
    <main className="seite">
      <Link href="/" className="zurueck">
        ← Zur Fallübersicht
      </Link>
      <header className="kopf">
        <h1>Fall erfassen</h1>
        <p>Angaben eintragen und vor der Einreichung auf Lücken prüfen.</p>
      </header>
      <FallFormular />
    </main>
  );
}
