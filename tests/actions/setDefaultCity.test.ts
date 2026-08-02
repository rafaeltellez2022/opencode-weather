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
};

mock.module("@inquirer/prompts", () => prompts);

import { actionSetDefault } from "../../src/actions/setDefaultCity";
import { loadDefaultCityId } from "../../src/storage/citiesStorage";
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
    defaultCityId: null,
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
  prompts.select.mockImplementation(async () => 1);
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

describe("actionSetDefault: sin ciudades", () => {
  test("avisa y no pregunta nada", async () => {
    const config: Config = {
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    };

    const result = await actionSetDefault(config);

    expect(result).toBe(config);
    expect(logs.join("\n")).toContain("No hay ciudades registradas.");
    expect(prompts.select).not.toHaveBeenCalled();
  });
});

describe("actionSetDefault: con ciudades", () => {
  test("establece la ciudad seleccionada y la persiste", async () => {
    prompts.select.mockImplementation(async () => 2);

    const result = await actionSetDefault(makeConfig());

    expect(result.defaultCityId).toBe(2);
    expect(loadDefaultCityId()).toBe(2);
    expect(logs.join("\n")).toContain(
      "Barcelona es ahora la ciudad default."
    );
  });
});
