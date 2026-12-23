// Small display helpers shared by the overview and the detail page.

// "2025-03-10" -> "10.3.2025"
export function datum(wert: string | null): string {
  if (!wert) return "–";
  return new Date(wert).toLocaleDateString("de-CH");
}

export const SCHADENSART: Record<string, string> = {
  elektrisch: "Elektrisch",
  elektronik: "Elektronik",
  mechanisch: "Mechanisch",
  karosserie: "Karosserie",
};

export function schadensart(wert: string | null): string {
  return wert ? (SCHADENSART[wert] ?? wert) : "–";
}

export function kilometer(wert: number | null): string {
  return wert != null ? `${wert.toLocaleString("de-CH")} km` : "–";
}
