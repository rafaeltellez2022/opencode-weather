import type { City } from "../types/City";
import type { DailyForecast, WeatherData } from "../types/Weather";
import type { Unit } from "../types/Settings";
import { cTemp, cError, cOk, cDim } from "../utils/colors";
import {
  unitSymbol,
  cityLabel,
  weatherCodeToText,
  weatherIcon,
} from "../utils/format";

export function printInfo(message: string): void {
  console.log(message);
}

export function printError(message: string): void {
  console.log(cError(message));
}

export function printSuccess(message: string): void {
  console.log(cOk(message));
}

export function printCityWeather(
  city: City,
  weather: WeatherData,
  unit: Unit
): void {
  const symbol = unitSymbol(unit);
  const icon = weatherIcon(weather.weatherCode);
  const desc = weatherCodeToText(weather.weatherCode);

  console.log("\n");
  console.log(`  ${icon}  ${city.name}${city.country ? ", " + city.country : ""}`);
  console.log(`  ${cDim("\u2500".repeat(33))}`);
  console.log(`  Temperatura:   ${cTemp(`${weather.temperature}${symbol}`)}`);
  console.log(`  Condici\u00F3n:     ${desc}`);
  console.log(`  Viento:        ${weather.windSpeed} km/h`);
  if (weather.humidity !== undefined) {
    console.log(`  Humedad:       ${weather.humidity}%`);
  }
  console.log("");
}

export function printCityListRow(
  city: City,
  weather: WeatherData,
  unit: Unit,
  isDefault: boolean
): void {
  const icon = weatherIcon(weather.weatherCode);
  const desc = weatherCodeToText(weather.weatherCode);
  const defaultMark = isDefault ? " (default)" : "";
  console.log(
    `  ${icon} ${city.name}${defaultMark}: ${cTemp(`${weather.temperature}${unitSymbol(unit)}`)} - ${desc}`
  );
}

export function printForecast(
  city: City,
  days: DailyForecast[],
  unit: Unit
): void {
  const symbol = unitSymbol(unit);
  const label = cityLabel(city);

  console.log("\n");
  console.log(`  \uD83D\uDCC5  Pron\u00F3stico 7 d\u00EDas: ${label}`);
  console.log(`  ${cDim("\u2500".repeat(52))}`);

  for (const day of days) {
    const icon = weatherIcon(day.weatherCode);
    const desc = weatherCodeToText(day.weatherCode);
    console.log(
      `  ${day.date}  ${icon} ${desc}  ${cTemp(`${day.tempMin}${symbol}`)} / ${cTemp(`${day.tempMax}${symbol}`)}  \u2614 ${day.precipProb}%`
    );
  }
  console.log("");
}
