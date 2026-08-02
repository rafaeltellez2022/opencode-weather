import { select } from "@inquirer/prompts";
import type { Config } from "../types/Config";
import type { MenuOption } from "../types/MenuOption";
import { BANNER_LINE } from "../utils/constants";
import { cMenu, cHeader } from "../utils/colors";
import { unitSymbol } from "../utils/format";

const MENU_OPTIONS: MenuOption[] = [
  { name: "1. Clima de ciudad default", value: "1" },
  { name: "2. Clima de todas las ciudades", value: "2" },
  { name: "3. Buscar y agregar ciudad", value: "3" },
  { name: "4. Eliminar ciudad", value: "4" },
  { name: "5. Establecer ciudad default", value: "5" },
  { name: "6. Pron\u00F3stico 7 d\u00EDas", value: "6" },
  { name: "7. Ajustes", value: "8" },
  { name: "8. Salir", value: "9" },
];

export function printBanner(config: Config): void {
  const cityCount = config.cities.length;
  const unit = unitSymbol(config.settings.unit);

  console.clear();
  console.log("");
  console.log(`  ${cMenu(BANNER_LINE)}`);
  console.log(cHeader("           WEATHER CLI"));
  console.log(`  ${cMenu(BANNER_LINE)}`);
  console.log(cMenu(`  Ciudades: ${cityCount} | Unidad: ${unit}`));
  console.log(`  ${cMenu(BANNER_LINE)}`);
}

export async function mainMenu(): Promise<string> {
  return select({
    message: "Selecciona una opci\u00F3n:",
    choices: MENU_OPTIONS,
  });
}
