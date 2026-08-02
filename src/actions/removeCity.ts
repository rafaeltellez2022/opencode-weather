import { select, confirm } from "@inquirer/prompts";
import type { Config } from "../types/Config";
import { printInfo, printSuccess } from "../presentation/output";
import { saveCities } from "../storage/citiesStorage";
import { cityLabel } from "../utils/format";

export async function actionRemoveCity(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    printInfo("\n  No hay ciudades para eliminar.\n");
    return config;
  }

  const choices = config.cities.map((c) => ({
    name: cityLabel(c),
    value: c.id,
  }));

  const cityId = await select({
    message: "Selecciona la ciudad a eliminar:",
    choices,
  });

  const city = config.cities.find((c) => c.id === cityId);
  const label = city ? cityLabel(city) : "";

  const ok = await confirm({
    message: `Eliminar ${label}?`,
    default: false,
  });

  if (!ok) return config;

  config.cities = config.cities.filter((c) => c.id !== cityId);
  if (config.defaultCityId === cityId) {
    config.defaultCityId = null;
    printInfo(`\n  La ciudad default fue eliminada.`);
  }

  saveCities(config.cities, config.defaultCityId);
  printSuccess(`\n  \u2705 ${label} eliminada.\n`);
  return config;
}
