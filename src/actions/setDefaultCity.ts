import { select } from "@inquirer/prompts";
import type { Config } from "../types/Config";
import { printInfo, printSuccess } from "../presentation/output";
import { saveCities } from "../storage/citiesStorage";
import { cityLabel } from "../utils/format";

export async function actionSetDefault(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    printInfo("\n  No hay ciudades registradas.\n");
    return config;
  }

  const choices = config.cities.map((c) => ({
    name: cityLabel(c),
    value: c.id,
  }));

  const cityId = await select({
    message: "Selecciona la ciudad default:",
    choices,
  });

  config.defaultCityId = cityId;
  saveCities(config.cities, config.defaultCityId);

  const city = config.cities.find((c) => c.id === cityId);
  printSuccess(`\n  \u2705 ${city?.name} es ahora la ciudad default.\n`);
  return config;
}
