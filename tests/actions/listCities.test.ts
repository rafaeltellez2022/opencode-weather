import {
  describe,
  expect,
  test,
  mock,
  beforeEach,
  afterEach,
} from "bun:test";

const prompts = {
  input: mock(async () => ""),
};

mock.module("@inquirer/prompts", () => prompts);

import { actionListCities } from "../../src/actions/listCities";
import type { Config } from "../../src/types/Config";

const originalLog = console.log;
let logs: string[] = [];

function captureLogs(): void {
  logs = [];
  console.log = ((...args: unknown[]) => {
    logs.push(args.join(" "));
  }) as unknown as typeof console.log;
}

function stripAnsi(text: string): string {
  return text.replace(/\u001B\[[0-9;]*m/g, "");
}

function forecastBody(temp: number, code: number): string {
  return JSON.stringify({
    current: {
      temperature_2m: temp,
      weather_code: code,
      wind_speed_10m: 12,
      relative_humidity_2m: 74,
    },
    daily: undefined,
  });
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
  prompts.input.mockClear();
  prompts.input.mockImplementation(async () => "");
  captureLogs();
});

afterEach(() => {
  console.log = originalLog;
});

describe("actionListCities: sin ciudades", () => {
  test("avisa y no llama a la API ni hace pause", async () => {
    const config: Config = {
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    };

    await actionListCities(config);

    expect(logs.join("\n")).toContain("No hay ciudades registradas.");
    expect(prompts.input).not.toHaveBeenCalled();
  });
});

describe("actionListCities: con ciudades", () => {
  test("muestra una fila por ciudad cuando la API responde ok", async () => {
    globalThis.fetch = mock(async () =>
      new Response(forecastBody(21.5, 61), { status: 200 })
    ) as typeof fetch;

    await actionListCities(makeConfig());

    const output = stripAnsi(logs.join("\n"));
    expect(output).toContain("Madrid (default)");
    expect(output).toContain("Barcelona");
    expect(output).toContain("21.5\u00B0C");
    expect(prompts.input).toHaveBeenCalledWith({
      message: "Presiona Enter para continuar...",
    });
  });

  test("muestra error por ciudad cuando la API falla", async () => {
    globalThis.fetch = mock(async () => new Response("error", { status: 500 })) as typeof fetch;

    await actionListCities(makeConfig());

    const output = stripAnsi(logs.join("\n"));
    expect(output).toContain("Madrid: Error al obtener clima");
    expect(output).toContain("Barcelona: Error al obtener clima");
  });

  test("combina filas ok y errores en la misma pasada", async () => {
    let call = 0;
    globalThis.fetch = mock(async () => {
      call += 1;
      if (call === 2) return new Response("error", { status: 500 });
      return new Response(forecastBody(21.5, 61), { status: 200 });
    }) as typeof fetch;

    await actionListCities(makeConfig());

    const output = stripAnsi(logs.join("\n"));
    expect(output).toContain("Madrid (default)");
    expect(output).toContain("Barcelona: Error al obtener clima");
  });
});
