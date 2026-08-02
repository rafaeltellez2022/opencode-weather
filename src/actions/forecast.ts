import { confirm } from "@inquirer/prompts";
import type { Config } from "../types/Config";
import type { City } from "../types/City";
import { getForecast } from "../api/weather";
import { pause, selectCity } from "../presentation/input";
import { printInfo, printError, printForecast } from "../presentation/output";

export async function actionForecast7(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    printInfo("\n  No hay ciudades registradas.\n");
    return config;
  }

  const defaultCity = config.cities.find((c) => c.id === config.defaultCityId);

  let city: City;
  if (defaultCity) {
    const useDefault = await confirm({
      message: `Usar ciudad default (${defaultCity.name})?`,
      default: true,
    });
    city = useDefault ? defaultCity : await selectCity(config.cities);
  } else {
    city = await selectCity(config.cities);
  }

  try {
    const weather = await getForecast(
      city.latitude,
      city.longitude,
      config.settings.unit
    );

    if (!weather.daily || weather.daily.length === 0) {
      printError(
        `\n  \u274C No se pudo obtener el pron\u00F3stico de ${city.name}.\n`
      );
      await pause();
      return config;
    }

    printForecast(city, weather.daily, config.settings.unit);
  } catch {
    printError(`\n  \u274C Error al obtener el pron\u00F3stico de ${city.name}.\n`);
  }

  await pause();
  return config;
}
