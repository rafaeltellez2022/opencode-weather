import type { City } from "../types/City";
import type { Unit } from "../types/Settings";

export function unitSymbol(unit: Unit): string {
  return unit === "celsius" ? "\u00B0C" : "\u00B0F";
}

export function cityLabel(city: City): string {
  return city.country ? `${city.name}, ${city.country}` : city.name;
}

export function weatherCodeToText(code: number): string {
  const descriptions: Record<number, string> = {
    0: "Cielo despejado",
    1: "Principalmente despejado",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Niebla",
    48: "Niebla con escarcha",
    51: "Llovizna ligera",
    53: "Llovizna moderada",
    55: "Llovizna densa",
    61: "Lluvia ligera",
    63: "Lluvia moderada",
    65: "Lluvia intensa",
    71: "Nieve ligera",
    73: "Nieve moderada",
    75: "Nieve intensa",
    80: "Chubascos ligeros",
    81: "Chubascos moderados",
    82: "Chubascos violentos",
    95: "Tormenta eléctrica",
    96: "Tormenta con granizo",
    99: "Tormenta con granizo fuerte",
  };
  return descriptions[code] ?? `Código: ${code}`;
}

export function weatherIcon(code: number): string {
  if (code === 0) return "\u2600\uFE0F";
  if (code <= 2) return "\uD83C\uDF24\uFE0F";
  if (code === 3) return "\u2601\uFE0F";
  if (code <= 48) return "\uD83C\uDF2B\uFE0F";
  if (code <= 55) return "\uD83C\uDF26\uFE0F";
  if (code <= 65) return "\uD83C\uDF27\uFE0F";
  if (code <= 75) return "\u2744\uFE0F";
  if (code <= 82) return "\uD83C\uDF28\uFE0F";
  if (code <= 99) return "\u26A1";
  return "\uD83C\uDF24\uFE0F";
}
