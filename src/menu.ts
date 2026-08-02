import { input } from "@inquirer/prompts";
import type { Config } from "./types";
import { cMenu, cHeader } from "./colors";

const LINE = "\u2550".repeat(38);

export function printBanner(config: Config): void {
  const cityCount = config.cities.length;
  const unitSymbol = config.settings.unit === "celsius" ? "\u00B0C" : "\u00B0F";

  console.clear();
  console.log("");
  console.log(`  ${cMenu(LINE)}`);
  console.log(cHeader("           WEATHER CLI"));
  console.log(`  ${cMenu(LINE)}`);
  console.log(cMenu(`  Ciudades: ${cityCount} | Unidad: ${unitSymbol}`));
  console.log(`  ${cMenu(LINE)}`);
}

export async function pause(): Promise<void> {
  await input({ message: "Presiona Enter para continuar..." });
}
