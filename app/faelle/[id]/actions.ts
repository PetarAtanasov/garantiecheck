"use server";

import { redirect } from "next/navigation";
import { fallLoeschen } from "../../../src/db/faelle.ts";

// Deletes one case and goes back to the overview.
// Returns an error message only if deleting did not work.
export async function fallLoeschenAktion(id: number): Promise<string | null> {
  // The id comes from the browser, so it is not trusted
  if (!Number.isInteger(id) || id < 1) return "Ungültiger Fall.";

  try {
    const geloescht = await fallLoeschen(id);
    if (!geloescht) return "Dieser Fall kann nicht gelöscht werden.";
  } catch (fehler) {
    console.error("Löschen fehlgeschlagen:", fehler);
    return "Löschen fehlgeschlagen. Bitte später erneut versuchen.";
  }

  // redirect() works by throwing, so it must stay outside the try/catch
  redirect("/");
}
