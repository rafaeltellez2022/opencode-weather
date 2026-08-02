import type { Config } from "./types";

const LINE = "\u2550".repeat(38);

export function printBanner(config: Config): void {
  const cityCount = config.cities.length;
  const unitSymbol = config.settings.unit === "celsius" ? "\u00B0C" : "\u00B0F";

  console.clear();
  console.log("");
  console.log(`  ${LINE}`);
  console.log("           WEATHER CLI");
  console.log(`  ${LINE}`);
  console.log(`  1. Clima de ciudad default`);
  console.log(`  2. Clima de todas las ciudades (${cityCount})`);
  console.log(`  3. Buscar y agregar ciudad`);
  console.log(`  4. Eliminar ciudad`);
  console.log(`  5. Establecer ciudad default`);
  console.log(`  8. Ajustes (${unitSymbol})`);
  console.log(`  9. Salir`);
  console.log(`  ${LINE}`);
}
