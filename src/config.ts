import { join } from "path";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import type { Config } from "./types";

function getConfigPath(): string {
  const home = process.env.HOME || process.env.USERPROFILE || "";
  return join(home, ".config", "weather-cli", "config.json");
}

function ensureConfigDir(): void {
  const path = getConfigPath();
  const dir = join(path, "..");
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

export function loadConfig(): Config {
  ensureConfigDir();
  const path = getConfigPath();
  const emptyConfig: Config = {
    defaultCityId: null,
    cities: [],
    settings: { unit: "celsius" },
  };

  if (!existsSync(path)) {
    saveConfig(emptyConfig);
    return emptyConfig;
  }

  try {
    const raw = readFileSync(path, "utf-8");
    const parsed = JSON.parse(raw) as Config;
    return {
      defaultCityId: parsed.defaultCityId ?? null,
      cities: parsed.cities ?? [],
      settings: { unit: parsed.settings?.unit ?? "celsius" },
    };
  } catch {
    return emptyConfig;
  }
}

export function saveConfig(config: Config): void {
  ensureConfigDir();
  const path = getConfigPath();
  writeFileSync(path, JSON.stringify(config, null, 2), "utf-8");
}
