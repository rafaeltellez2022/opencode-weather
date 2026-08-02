import type { Config } from "../types/Config";
import { getForecast } from "../api/weather";
import { pause } from "../presentation/input";
import {
  printInfo,
  printError,
  printCityListRow,
} from "../presentation/output";

export async function actionListCities(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    printInfo("\n  No hay ciudades registradas.\n");
    return config;
  }

  printInfo("\n");
  for (const city of config.cities) {
    try {
      const weather = await getForecast(
        city.latitude,
        city.longitude,
        config.settings.unit
      );
      printCityListRow(
        city,
        weather,
        config.settings.unit,
        city.id === config.defaultCityId
      );
    } catch {
      printError(`  \u274C ${city.name}: Error al obtener clima`);
    }
  }
  printInfo("");
  await pause();
  return config;
}
