import type { Settings } from "../types/Settings";
import { readConfig, writeConfig } from "./configFile";

export function loadSettings(): Settings {
  return readConfig().settings;
}

export function saveSettings(settings: Settings): void {
  const config = readConfig();
  config.settings = settings;
  writeConfig(config);
}
