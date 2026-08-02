import {
  describe,
  expect,
  test,
  mock,
  beforeEach,
  afterEach,
} from "bun:test";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

const prompts = {
  select: mock(async () => 1),
  confirm: mock(async () => true),
};

mock.module("@inquirer/prompts", () => prompts);

import { actionRemoveCity } from "../../src/actions/removeCity";
import { loadCities, loadDefaultCityId } from "../../src/storage/citiesStorage";
import type { Config } from "../../src/types/Config";

const realHome = process.env.HOME;
const realUserProfile = process.env.USERPROFILE;
const originalLog = console.log;
let tempHome: string;
let logs: string[] = [];

function captureLogs(): void {
  logs = [];
  console.log = ((...args: unknown[]) => {
    logs.push(args.join(" "));
  }) as unknown as typeof console.log;
}

function makeConfig(): Config {
  return {
    defaultCityId: 1,
    cities: [
      { id: 1, name: "Madrid", latitude: 40.4, longitude: -3.7 },
      { id: 2, name: "Barcelona", latitude: 41.38, longitude: 2.17 },
    ],
    settings: { unit: "celsius" },
  };
}

beforeEach(() => {
  tempHome = mkdtempSync(join(tmpdir(), "weather-cli-test-"));
  process.env.HOME = tempHome;
  process.env.USERPROFILE = tempHome;

  prompts.select.mockClear();
  prompts.confirm.mockClear();
  prompts.select.mockImplementation(async () => 1);
  prompts.confirm.mockImplementation(async () => true);
  captureLogs();
});

afterEach(() => {
  if (realHome !== undefined) process.env.HOME = realHome;
  else delete process.env.HOME;
  if (realUserProfile !== undefined) process.env.USERPROFILE = realUserProfile;
  else delete process.env.USERPROFILE;
  rmSync(tempHome, { recursive: true, force: true });
  console.log = originalLog;
});

describe("actionRemoveCity: sin ciudades", () => {
  test("avisa y no pregunta nada", async () => {
    const config: Config = {
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    };

    const result = await actionRemoveCity(config);

    expect(result).toBe(config);
    expect(logs.join("\n")).toContain("No hay ciudades para eliminar.");
    expect(prompts.select).not.toHaveBeenCalled();
  });
});

describe("actionRemoveCity: con ciudades", () => {
  test("no elimina si se cancela la confirmación", async () => {
    prompts.confirm.mockImplementation(async () => false);

    const result = await actionRemoveCity(makeConfig());

    expect(result.cities.map((c) => c.id)).toEqual([1, 2]);
    expect(result.defaultCityId).toBe(1);
  });

  test("elimina una ciudad que no es la default", async () => {
    prompts.select.mockImplementation(async () => 2);

    const result = await actionRemoveCity(makeConfig());

    expect(result.cities.map((c) => c.id)).toEqual([1]);
    expect(result.defaultCityId).toBe(1);
    expect(loadCities()).toHaveLength(1);
    expect(logs.join("\n")).toContain("eliminada.");
    expect(logs.join("\n")).not.toContain("default fue eliminada");
  });

  test("elimina la ciudad default y la deja sin default", async () => {
    prompts.select.mockImplementation(async () => 1);

    const result = await actionRemoveCity(makeConfig());

    expect(result.cities).toHaveLength(1);
    expect(result.defaultCityId).toBeNull();
    expect(loadDefaultCityId()).toBeNull();
    expect(logs.join("\n")).toContain("La ciudad default fue eliminada.");
  });
});
