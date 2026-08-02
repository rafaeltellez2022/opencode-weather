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
  confirm: mock(async () => true),
};

mock.module("@inquirer/prompts", () => prompts);

import { actionGetWeather } from "../../src/actions/getWeather";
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

function forecastBody(): string {
  return JSON.stringify({
    current: {
      temperature_2m: 21.5,
      weather_code: 61,
      wind_speed_10m: 12,
      relative_humidity_2m: 74,
    },
    daily: undefined,
  });
}

function geocodeResponse(): string {
  return JSON.stringify({
    results: [
      {
        name: "Madrid",
        latitude: 40.41678,
        longitude: -3.70379,
        country: "Espa\u00F1a",
      },
    ],
  });
}

function makeConfig(): Config {
  return {
    defaultCityId: 1,
    cities: [{ id: 1, name: "Madrid", latitude: 40.4, longitude: -3.7 }],
    settings: { unit: "celsius" },
  };
}

function mockFetchByUrl(): void {
  const fetchMock = mock(async (url: RequestInfo | URL) => {
    const u = String(url);
    if (u.includes("geocoding-api")) {
      return new Response(geocodeResponse(), { status: 200 });
    }
    if (u.includes("api.open-meteo.com")) {
      return new Response(forecastBody(), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  });
  globalThis.fetch = fetchMock as typeof fetch;
}

beforeEach(() => {
  prompts.input.mockClear();
  prompts.confirm.mockClear();
  prompts.input.mockImplementation(async () => "");
  prompts.confirm.mockImplementation(async () => true);
  mockFetchByUrl();
  captureLogs();
});

afterEach(() => {
  console.log = originalLog;
});

describe("actionGetWeather: sin ciudad default", () => {
  test("ofrece agregar una ciudad y la agrega si se confirma", async () => {
    prompts.confirm.mockImplementation(async () => true);
    prompts.input.mockImplementation(async () => "Madrid");
    const config: Config = {
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    };

    const result = await actionGetWeather(config);

    expect(result.cities).toHaveLength(1);
    expect(result.defaultCityId).toBe(1);
    expect(logs.join("\n")).toContain("No hay ciudad por defecto configurada.");
  });

  test("hace pause si se rechaza buscar y agregar", async () => {
    prompts.confirm.mockImplementation(async () => false);
    const config: Config = {
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    };

    const result = await actionGetWeather(config);

    expect(result).toBe(config);
    expect(prompts.input).toHaveBeenCalledWith({
      message: "Presiona Enter para continuar...",
    });
    expect(logs.join("\n")).toContain("No hay ciudad por defecto configurada.");
  });
});

describe("actionGetWeather: con ciudad default", () => {
  test("muestra el clima cuando la API responde ok", async () => {
    const config = makeConfig();

    await actionGetWeather(config);

    const output = stripAnsi(logs.join("\n"));
    expect(output).toContain("Madrid");
    expect(output).toContain("21.5\u00B0C");
    expect(output).toContain("Lluvia ligera");
    expect(prompts.input).toHaveBeenCalledWith({
      message: "Presiona Enter para continuar...",
    });
  });

  test("muestra error cuando la API falla", async () => {
    globalThis.fetch = mock(async () => new Response("error", { status: 500 })) as typeof fetch;
    const config = makeConfig();

    await actionGetWeather(config);

    expect(logs.join("\n")).toContain(
      "Error al obtener el clima de Madrid."
    );
  });
});
