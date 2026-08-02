import { confirm } from "@inquirer/prompts";
import type { Config } from "../types/Config";
import { printSuccess } from "../presentation/output";
import { saveSettings } from "../storage/settingsStorage";
import { unitSymbol } from "../utils/format";

export async function actionSettings(config: Config): Promise<Config> {
  const newUnit = config.settings.unit === "celsius" ? "fahrenheit" : "celsius";
  const symbol = unitSymbol(newUnit);

  const ok = await confirm({
    message: `Cambiar unidad a ${symbol}?`,
    default: true,
  });

  if (!ok) return config;

  config.settings.unit = newUnit;
  saveSettings(config.settings);
  printSuccess(`\n  \u2705 Unidad cambiada a ${symbol}.\n`);
  return config;
}
