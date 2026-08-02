import { confirm } from "@inquirer/prompts";
import type { Config } from "../types/Config";
import type { City } from "../types/City";
import { getForecast } from "../api/weather";
import { pause } from "../presentation/input";
import { printCityWeather, printError } from "../presentation/output";
import { actionAddCity } from "./addCity";

export async function actionGetWeather(config: Config): Promise<Config> {
  const city = config.cities.find((c) => c.id === config.defaultCityId);

  if (!city) {
    printError("\n  No hay ciudad por defecto configurada.\n");
    const go = await confirm({
      message: "Deseas buscar y agregar una ciudad ahora?",
      default: true,
    });
    if (go) return actionAddCity(config);
    await pause();
    return config;
  }

  const result = await showCityWeather(city, config);
  await pause();
  return result;
}

async function showCityWeather(
  city: City,
  config: Config
): Promise<Config> {
  try {
    const weather = await getForecast(
      city.latitude,
      city.longitude,
      config.settings.unit
    );
    printCityWeather(city, weather, config.settings.unit);
  } catch {
    printError(`\n  \u274C Error al obtener el clima de ${city.name}.\n`);
  }

  return config;
}
