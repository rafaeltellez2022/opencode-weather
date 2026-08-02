import { input, confirm } from "@inquirer/prompts";
import type { Config } from "../types/Config";
import type { City } from "../types/City";
import { geocode } from "../api/geocoding";
import { printInfo, printSuccess } from "../presentation/output";
import { nextCityId, saveCities } from "../storage/citiesStorage";
import { cityLabel } from "../utils/format";

export async function actionAddCity(config: Config): Promise<Config> {
  const name = await input({
    message: "Nombre de la ciudad:",
  });

  if (!name.trim()) {
    printInfo("\n  Nombre no v\u00E1lido.\n");
    return config;
  }

  printInfo(`\n  Buscando "${name}"...`);

  const result = await geocode(name.trim());
  if (!result) {
    printInfo(`\n  No se encontr\u00F3 la ciudad "${name}".\n`);
    return config;
  }

  const duplicate = config.cities.find(
    (c) =>
      c.name.toLowerCase() === result.name.toLowerCase() &&
      c.latitude === result.latitude &&
      c.longitude === result.longitude
  );

  if (duplicate) {
    printInfo(`\n  ${result.name} ya est\u00E1 registrada.\n`);
    return config;
  }

  const label = cityLabel(result);
  const ok = await confirm({
    message: `Agregar ${label}?`,
    default: true,
  });

  if (!ok) return config;

  const newCity: City = {
    id: nextCityId(config.cities),
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
  };

  config.cities.push(newCity);

  if (config.cities.length === 1 && config.defaultCityId === null) {
    const setDefault = await confirm({
      message: `Establecer ${label} como ciudad default?`,
      default: true,
    });
    if (setDefault) {
      config.defaultCityId = newCity.id;
    }
  }

  saveCities(config.cities, config.defaultCityId);
  printSuccess(`\n  \u2705 ${label} agregada correctamente.\n`);
  return config;
}
