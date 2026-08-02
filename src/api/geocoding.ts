import type { City } from "../types/City";
import { GEOCODING_URL } from "../utils/constants";

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

export async function geocode(name: string): Promise<City | null> {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = (await res.json()) as GeocodingResponse;
  if (!data.results || data.results.length === 0) return null;

  const r = data.results[0]!;
  return {
    id: 0,
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
  };
}
