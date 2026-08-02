import type { City } from "../types/City";
import { readConfig, writeConfig } from "./configFile";

export function loadCities(): City[] {
  return readConfig().cities;
}

export function loadDefaultCityId(): number | null {
  return readConfig().defaultCityId;
}

export function saveCities(
  cities: City[],
  defaultCityId: number | null
): void {
  const config = readConfig();
  config.cities = cities;
  config.defaultCityId = defaultCityId;
  writeConfig(config);
}

export function nextCityId(cities: City[]): number {
  if (cities.length === 0) return 1;
  return Math.max(...cities.map((c) => c.id)) + 1;
}
