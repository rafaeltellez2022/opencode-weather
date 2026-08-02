import type { City, WeatherData } from "./types";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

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

interface CurrentWeather {
  temperature_2m: number;
  weather_code: number;
  wind_speed_10m: number;
  relative_humidity_2m: number;
}

interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: number[];
}

interface ForecastResponse {
  current: CurrentWeather;
  daily?: DailyWeather;
}

export async function getForecast(
  latitude: number,
  longitude: number,
  unit: "celsius" | "fahrenheit"
): Promise<WeatherData> {
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&temperature_unit=${unit === "fahrenheit" ? "fahrenheit" : "celsius"}&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Error al obtener el pronóstico");

  const data = (await res.json()) as ForecastResponse;
  const current = data.current;

  const daily = data.daily?.time.map((date, i) => ({
    date,
    weatherCode: data.daily!.weather_code[i]!,
    tempMax: data.daily!.temperature_2m_max[i]!,
    tempMin: data.daily!.temperature_2m_min[i]!,
    precipProb: data.daily!.precipitation_probability_max[i]!,
  }));

  return {
    temperature: current.temperature_2m,
    weatherCode: current.weather_code,
    windSpeed: current.wind_speed_10m,
    humidity: current.relative_humidity_2m,
    daily,
  };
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
