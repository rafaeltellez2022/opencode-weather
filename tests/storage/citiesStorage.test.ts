import { describe, expect, test, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  loadCities,
  loadDefaultCityId,
  saveCities,
  nextCityId,
} from "../../src/storage/citiesStorage";
import type { City } from "../../src/types/City";

const realHome = process.env.HOME;
const realUserProfile = process.env.USERPROFILE;
let tempHome: string;

beforeEach(() => {
  tempHome = mkdtempSync(join(tmpdir(), "weather-cli-test-"));
  process.env.HOME = tempHome;
  process.env.USERPROFILE = tempHome;
});

afterEach(() => {
  if (realHome !== undefined) process.env.HOME = realHome;
  else delete process.env.HOME;
  if (realUserProfile !== undefined) process.env.USERPROFILE = realUserProfile;
  else delete process.env.USERPROFILE;
  rmSync(tempHome, { recursive: true, force: true });
});

const madrid: City = { id: 1, name: "Madrid", latitude: 40.4, longitude: -3.7 };
const barcelona: City = {
  id: 2,
  name: "Barcelona",
  latitude: 41.38,
  longitude: 2.17,
};

describe("saveCities / loadCities / loadDefaultCityId", () => {
  test("roundtrip: guarda y recupera ciudades y default", () => {
    expect(loadCities()).toEqual([]);
    expect(loadDefaultCityId()).toBeNull();

    saveCities([madrid, barcelona], 1);

    expect(loadCities()).toEqual([madrid, barcelona]);
    expect(loadDefaultCityId()).toBe(1);
  });

  test("sobrescribe la config previa", () => {
    saveCities([madrid, barcelona], 1);
    saveCities([barcelona], null);

    expect(loadCities()).toEqual([barcelona]);
    expect(loadDefaultCityId()).toBeNull();
  });
});

describe("nextCityId", () => {
  test("devuelve 1 con lista vacía", () => {
    expect(nextCityId([])).toBe(1);
  });

  test("devuelve max + 1", () => {
    expect(nextCityId([madrid, barcelona])).toBe(3);
  });

  test("ignora ids fuera de orden", () => {
    const cities: City[] = [
      { id: 10, name: "Roma", latitude: 41.9, longitude: 12.49 },
    ];
    expect(nextCityId(cities)).toBe(11);
  });
});
