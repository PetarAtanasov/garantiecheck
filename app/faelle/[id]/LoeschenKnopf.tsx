"use client";

// Runs in the browser because it has to ask before deleting.

import { useActionState } from "react";
import { fallLoeschenAktion } from "./actions.ts";

export function LoeschenKnopf({ id }: { id: number }) {
  const [fehler, aktion, laeuft] = useActionState<string | null>(() => fallLoeschenAktion(id), null);

  return (
    <form
      action={aktion}
      className="loeschen"
      onSubmit={(ereignis) => {
        // "Abbrechen" stops the form, nothing is sent to the server
        if (!window.confirm("Fall wirklich löschen? Das kann nicht rückgängig gemacht werden.")) {
          ereignis.preventDefault();
        }
      }}
    >
      <button type="submit" className="knopf knopf-gefahr" disabled={laeuft}>
        {laeuft ? "Lösche …" : "Löschen"}
      </button>
      {fehler && (
        <span className="feld-fehler" role="alert">
          {fehler}
        </span>
      )}
    </form>
  );
}
