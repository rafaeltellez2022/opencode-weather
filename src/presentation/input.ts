import { input, select } from "@inquirer/prompts";
import type { City } from "../types/City";
import { cityLabel } from "../utils/format";

export async function pause(): Promise<void> {
  await input({ message: "Presiona Enter para continuar..." });
}

export async function selectCity(cities: City[]): Promise<City> {
  const choices = cities.map((c) => ({
    name: cityLabel(c),
    value: c.id,
  }));

  const cityId = await select({
    message: "Selecciona la ciudad:",
    choices,
  });

  return cities.find((c) => c.id === cityId)!;
}
