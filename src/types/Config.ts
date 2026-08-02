import type { City } from "./City";
import type { Settings } from "./Settings";

export interface Config {
  defaultCityId: number | null;
  cities: City[];
  settings: Settings;
}
