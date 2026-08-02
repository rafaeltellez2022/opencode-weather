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
  input: mock(async () => ""),
  confirm: mock(async () => true),
};

mock.module("@inquirer/prompts", () => prompts);

import { actionAddCity } from "../../src/actions/addCity";
import { loadCities } from "../../src/storage/citiesStorage";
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
    cities: [],
    settings: { unit: "celsius" },
  };
}

function geocodeResponse(name: string): string {
  return JSON.stringify({
    results: [
      { name, latitude: 40.41678, longitude: -3.70379, country: "Espa\u00F1a" },
    ],
  });
}

beforeEach(() => {
  tempHome = mkdtempSync(join(tmpdir(), "weather-cli-test-"));
  process.env.HOME = tempHome;
  process.env.USERPROFILE = tempHome;

  prompts.input.mockClear();
  prompts.confirm.mockClear();
  prompts.input.mockImplementation(async () => "Madrid");
  prompts.confirm.mockImplementation(async () => true);

  const fetchMock = mock(async () => new Response("{}", { status: 200 }));
  globalThis.fetch = fetchMock as typeof fetch;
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

describe("actionAddCity: validación", () => {
  test("nombre vacío no modifica la config", async () => {
    prompts.input.mockImplementation(async () => "   ");
    const config = makeConfig();

    const result = await actionAddCity(config);

    expect(result).toBe(config);
    expect(config.cities).toEqual([]);
    expect(logs.join("\n")).toContain("Nombre no v\u00E1lido.");
    expect(prompts.confirm).not.toHaveBeenCalled();
  });

  test("ciudad no encontrada no modifica la config", async () => {
    const fetchMock = mock(async () =>
      new Response(JSON.stringify({ results: [] }), { status: 200 })
    );
    globalThis.fetch = fetchMock as typeof fetch;
    const config = makeConfig();

    await actionAddCity(config);

    expect(config.cities).toEqual([]);
    expect(logs.join("\n")).toContain("No se encontr\u00F3 la ciudad");
  });

  test("ciudad duplicada no modifica la config", async () => {
    const fetchMock = mock(async () => new Response(geocodeResponse("Madrid"), { status: 200 }));
    globalThis.fetch = fetchMock as typeof fetch;
    const config: Config = {
      defaultCityId: 1,
      cities: [
        { id: 1, name: "Madrid", latitude: 40.41678, longitude: -3.70379 },
      ],
      settings: { unit: "celsius" },
    };

    await actionAddCity(config);

    expect(config.cities).toHaveLength(1);
    expect(logs.join("\n")).toContain("ya est\u00E1 registrada.");
  });

  test("confirmar cancelar no modifica la config", async () => {
    const fetchMock = mock(async () => new Response(geocodeResponse("Madrid"), { status: 200 }));
    globalThis.fetch = fetchMock as typeof fetch;
    prompts.confirm.mockImplementation(async () => false);
    const config = makeConfig();

    await actionAddCity(config);

    expect(config.cities).toEqual([]);
  });
});

describe("actionAddCity: agregado exitoso", () => {
  test("agrega la ciudad y la establece como default en lista vacía", async () => {
    const fetchMock = mock(async () => new Response(geocodeResponse("Madrid"), { status: 200 }));
    globalThis.fetch = fetchMock as typeof fetch;
    const config = makeConfig();

    const result = await actionAddCity(config);

    expect(result.cities).toEqual([
      {
        id: 1,
        name: "Madrid",
        latitude: 40.41678,
        longitude: -3.70379,
        country: "Espa\u00F1a",
      },
    ]);
    expect(result.defaultCityId).toBe(1);
    expect(loadCities()).toEqual(result.cities);
    expect(prompts.confirm).toHaveBeenCalledTimes(2);
    expect(logs.join("\n")).toContain("agregada correctamente.");
  });

  test("no establece default si el usuario lo rechaza", async () => {
    const fetchMock = mock(async () => new Response(geocodeResponse("Madrid"), { status: 200 }));
    globalThis.fetch = fetchMock as typeof fetch;
    prompts.confirm.mockImplementation(async (options: { message: string }) =>
      options.message.includes("Establecer") ? false : true
    );
    const config = makeConfig();

    const result = await actionAddCity(config);

    expect(result.cities).toHaveLength(1);
    expect(result.defaultCityId).toBeNull();
  });

  test("agrega con id siguiente cuando ya hay ciudades", async () => {
    const fetchMock = mock(async () => new Response(geocodeResponse("Madrid"), { status: 200 }));
    globalThis.fetch = fetchMock as typeof fetch;
    const config: Config = {
      defaultCityId: 1,
      cities: [{ id: 1, name: "Roma", latitude: 41.9, longitude: 12.49 }],
      settings: { unit: "celsius" },
    };

    const result = await actionAddCity(config);

    expect(result.cities.map((c) => c.id)).toEqual([1, 2]);
    expect(result.defaultCityId).toBe(1);
    expect(prompts.confirm).toHaveBeenCalledTimes(1);
  });
});
