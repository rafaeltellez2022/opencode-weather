import type { WeatherData } from "../types/Weather";
import type { Unit } from "../types/Settings";
import { FORECAST_URL } from "../utils/constants";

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
  unit: Unit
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
