import { describe, expect, test, beforeEach, afterEach } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, mkdirSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  readConfig,
  writeConfig,
} from "../../src/storage/configFile";
import type { Config } from "../../src/types/Config";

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

function configPath(): string {
  return join(tempHome, ".config", "weather-cli", "config.json");
}

describe("readConfig", () => {
  test("crea el archivo con config vacía si no existe", () => {
    const config = readConfig();
    expect(config).toEqual({
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    });
    expect(existsSync(configPath())).toBe(true);
  });

  test("lee una config guardada previamente", () => {
    const config: Config = {
      defaultCityId: 3,
      cities: [
        { id: 3, name: "Madrid", latitude: 40.4, longitude: -3.7 },
      ],
      settings: { unit: "fahrenheit" },
    };
    writeConfig(config);
    expect(readConfig()).toEqual(config);
  });

  test("rellena campos faltantes con valores por defecto", () => {
    mkdirSync(join(tempHome, ".config", "weather-cli"), { recursive: true });
    const { writeFileSync } = require("fs");
    writeFileSync(
      configPath(),
      JSON.stringify({ cities: [{ id: 1, name: "X" }] }),
      "utf-8"
    );
    expect(readConfig()).toEqual({
      defaultCityId: null,
      cities: [{ id: 1, name: "X" }],
      settings: { unit: "celsius" },
    });
  });

  test("devuelve config vacía si el JSON es inválido", () => {
    mkdirSync(join(tempHome, ".config", "weather-cli"), { recursive: true });
    const { writeFileSync } = require("fs");
    writeFileSync(configPath(), "no es json", "utf-8");
    expect(readConfig()).toEqual({
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    });
  });
});

describe("writeConfig", () => {
  test("escribe y puede volver a leerse", () => {
    const config: Config = {
      defaultCityId: null,
      cities: [
        { id: 1, name: "París", latitude: 48.85, longitude: 2.35 },
      ],
      settings: { unit: "celsius" },
    };
    writeConfig(config);
    const raw = readFileSync(configPath(), "utf-8");
    expect(JSON.parse(raw)).toEqual(config);
  });
});
