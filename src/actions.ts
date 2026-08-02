import { select, input, confirm } from "@inquirer/prompts";
import type { Config, City } from "./types";
import { saveConfig } from "./config";
import { geocode, getForecast, weatherCodeToText, weatherIcon } from "./api";
import { pause } from "./menu";
import { cTemp, cError, cOk, cDim } from "./colors";

function nextId(config: Config): number {
  if (config.cities.length === 0) return 1;
  return Math.max(...config.cities.map((c) => c.id)) + 1;
}

export async function actionDefaultCity(config: Config): Promise<Config> {
  const city = config.cities.find((c) => c.id === config.defaultCityId);

  if (!city) {
    console.log(cError("\n  No hay ciudad por defecto configurada.\n"));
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

export async function actionAllCities(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    console.log("\n  No hay ciudades registradas.\n");
    return config;
  }

  const unitSymbol = config.settings.unit === "celsius" ? "\u00B0C" : "\u00B0F";

  console.log("\n");
  for (const city of config.cities) {
    try {
      const weather = await getForecast(
        city.latitude,
        city.longitude,
        config.settings.unit
      );
      const icon = weatherIcon(weather.weatherCode);
      const desc = weatherCodeToText(weather.weatherCode);
      const defaultMark = city.id === config.defaultCityId ? " (default)" : "";
      console.log(
        `  ${icon} ${city.name}${defaultMark}: ${cTemp(`${weather.temperature}${unitSymbol}`)} - ${desc}`
      );
    } catch {
      console.log(cError(`  \u274C ${city.name}: Error al obtener clima`));
    }
  }
  console.log("");
  await pause();
  return config;
}

export async function actionForecast7(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    console.log("\n  No hay ciudades registradas.\n");
    return config;
  }

  const defaultCity = config.cities.find((c) => c.id === config.defaultCityId);

  let city: City;
  if (defaultCity) {
    const useDefault = await confirm({
      message: `Usar ciudad default (${defaultCity.name})?`,
      default: true,
    });
    city = useDefault ? defaultCity : await selectCity(config);
  } else {
    city = await selectCity(config);
  }

  const unitSymbol = config.settings.unit === "celsius" ? "\u00B0C" : "\u00B0F";

  try {
    const weather = await getForecast(
      city.latitude,
      city.longitude,
      config.settings.unit
    );

    if (!weather.daily || weather.daily.length === 0) {
      console.log(
        cError(`\n  \u274C No se pudo obtener el pron\u00F3stico de ${city.name}.\n`)
      );
      await pause();
      return config;
    }

    const label = city.country ? `${city.name}, ${city.country}` : city.name;
    console.log("\n");
    console.log(`  \uD83D\uDCC5  Pron\u00F3stico 7 d\u00EDas: ${label}`);
    console.log(`  ${cDim("\u2500".repeat(52))}`);

    for (const day of weather.daily) {
      const icon = weatherIcon(day.weatherCode);
      const desc = weatherCodeToText(day.weatherCode);
      console.log(
        `  ${day.date}  ${icon} ${desc}  ${cTemp(`${day.tempMin}${unitSymbol}`)} / ${cTemp(`${day.tempMax}${unitSymbol}`)}  \u2614 ${day.precipProb}%`
      );
    }
    console.log("");
  } catch {
    console.log(cError(`\n  \u274C Error al obtener el pron\u00F3stico de ${city.name}.\n`));
  }

  await pause();
  return config;
}

async function selectCity(config: Config): Promise<City> {
  const choices = config.cities.map((c) => ({
    name: c.country ? `${c.name}, ${c.country}` : c.name,
    value: c.id,
  }));

  const cityId = await select({
    message: "Selecciona la ciudad:",
    choices,
  });

  return config.cities.find((c) => c.id === cityId)!;
}

export async function actionAddCity(config: Config): Promise<Config> {
  const name = await input({
    message: "Nombre de la ciudad:",
  });

  if (!name.trim()) {
    console.log("\n  Nombre no v\u00E1lido.\n");
    return config;
  }

  console.log(`\n  Buscando "${name}"...`);

  const result = await geocode(name.trim());
  if (!result) {
    console.log(`\n  No se encontr\u00F3 la ciudad "${name}".\n`);
    return config;
  }

  const duplicate = config.cities.find(
    (c) =>
      c.name.toLowerCase() === result.name.toLowerCase() &&
      c.latitude === result.latitude &&
      c.longitude === result.longitude
  );

  if (duplicate) {
    console.log(`\n  ${result.name} ya est\u00E1 registrada.\n`);
    return config;
  }

  const label = result.country
    ? `${result.name}, ${result.country}`
    : result.name;
  const ok = await confirm({
    message: `Agregar ${label}?`,
    default: true,
  });

  if (!ok) return config;

  const newCity: City = {
    id: nextId(config),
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

  saveConfig(config);
  console.log(cOk(`\n  \u2705 ${label} agregada correctamente.\n`));
  return config;
}

export async function actionRemoveCity(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    console.log("\n  No hay ciudades para eliminar.\n");
    return config;
  }

  const choices = config.cities.map((c) => ({
    name: c.country ? `${c.name}, ${c.country}` : c.name,
    value: c.id,
  }));

  const cityId = await select({
    message: "Selecciona la ciudad a eliminar:",
    choices,
  });

  const city = config.cities.find((c) => c.id === cityId);
  const label = city?.country ? `${city.name}, ${city.country}` : city?.name;

  const ok = await confirm({
    message: `Eliminar ${label}?`,
    default: false,
  });

  if (!ok) return config;

  config.cities = config.cities.filter((c) => c.id !== cityId);
  if (config.defaultCityId === cityId) {
    config.defaultCityId = null;
    console.log(`\n  La ciudad default fue eliminada.`);
  }

  saveConfig(config);
  console.log(cOk(`\n  \u2705 ${label} eliminada.\n`));
  return config;
}

export async function actionSetDefault(config: Config): Promise<Config> {
  if (config.cities.length === 0) {
    console.log("\n  No hay ciudades registradas.\n");
    return config;
  }

  const choices = config.cities.map((c) => ({
    name: c.country ? `${c.name}, ${c.country}` : c.name,
    value: c.id,
  }));

  const cityId = await select({
    message: "Selecciona la ciudad default:",
    choices,
  });

  config.defaultCityId = cityId;
  saveConfig(config);

  const city = config.cities.find((c) => c.id === cityId);
  console.log(cOk(`\n  \u2705 ${city?.name} es ahora la ciudad default.\n`));
  return config;
}

export async function actionSettings(config: Config): Promise<Config> {
  const newUnit = config.settings.unit === "celsius" ? "fahrenheit" : "celsius";
  const symbol = newUnit === "celsius" ? "\u00B0C" : "\u00B0F";

  const ok = await confirm({
    message: `Cambiar unidad a ${symbol}?`,
    default: true,
  });

  if (!ok) return config;

  config.settings.unit = newUnit;
  saveConfig(config);
  console.log(cOk(`\n  \u2705 Unidad cambiada a ${symbol}.\n`));
  return config;
}

async function showCityWeather(city: City, config: Config): Promise<Config> {
  const unitSymbol = config.settings.unit === "celsius" ? "\u00B0C" : "\u00B0F";

  try {
    const weather = await getForecast(
      city.latitude,
      city.longitude,
      config.settings.unit
    );
    const icon = weatherIcon(weather.weatherCode);
    const desc = weatherCodeToText(weather.weatherCode);

    console.log("\n");
    console.log(`  ${icon}  ${city.name}${city.country ? ", " + city.country : ""}`);
    console.log(`  ${cDim("─".repeat(33))}`);
    console.log(`  Temperatura:   ${cTemp(`${weather.temperature}${unitSymbol}`)}`);
    console.log(`  Condici\u00F3n:     ${desc}`);
    console.log(`  Viento:        ${weather.windSpeed} km/h`);
    if (weather.humidity !== undefined) {
      console.log(`  Humedad:       ${weather.humidity}%`);
    }
    console.log("");
  } catch {
    console.log(cError(`\n  \u274C Error al obtener el clima de ${city.name}.\n`));
  }

  return config;
}
