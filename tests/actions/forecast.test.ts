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
  select: mock(async () => 1),
};

mock.module("@inquirer/prompts", () => prompts);

import { actionForecast7 } from "../../src/actions/forecast";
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

function forecastBody(withDaily: boolean): string {
  return JSON.stringify({
    current: {
      temperature_2m: 21.5,
      weather_code: 61,
      wind_speed_10m: 12,
      relative_humidity_2m: 74,
    },
    daily: withDaily
      ? {
          time: ["2026-08-02", "2026-08-03"],
          weather_code: [61, 3],
          temperature_2m_max: [22, 25],
          temperature_2m_min: [15, 17],
          precipitation_probability_max: [80, 20],
        }
      : undefined,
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
  prompts.confirm.mockClear();
  prompts.select.mockClear();
  prompts.input.mockImplementation(async () => "");
  prompts.confirm.mockImplementation(async () => true);
  prompts.select.mockImplementation(async () => 1);
  captureLogs();
});

afterEach(() => {
  console.log = originalLog;
});

describe("actionForecast7: sin ciudades", () => {
  test("avisa y no pregunta nada", async () => {
    const config: Config = {
      defaultCityId: null,
      cities: [],
      settings: { unit: "celsius" },
    };

    await actionForecast7(config);

    expect(logs.join("\n")).toContain("No hay ciudades registradas.");
    expect(prompts.confirm).not.toHaveBeenCalled();
    expect(prompts.select).not.toHaveBeenCalled();
  });
});

describe("actionForecast7: con pronóstico", () => {
  test("usa la ciudad default si se confirma", async () => {
    globalThis.fetch = mock(async () =>
      new Response(forecastBody(true), { status: 200 })
    ) as typeof fetch;

    await actionForecast7(makeConfig());

    const output = stripAnsi(logs.join("\n"));
    expect(output).toContain("Pron\u00F3stico 7 d\u00EDas: Madrid");
    expect(output).toContain("2026-08-02");
    expect(output).toContain("2026-08-03");
    expect(prompts.select).not.toHaveBeenCalled();
  });

  test("usa otra ciudad si se rechaza la default", async () => {
    prompts.confirm.mockImplementation(async () => false);
    prompts.select.mockImplementation(async () => 2);
    globalThis.fetch = mock(async () =>
      new Response(forecastBody(true), { status: 200 })
    ) as typeof fetch;

    await actionForecast7(makeConfig());

    const output = stripAnsi(logs.join("\n"));
    expect(output).toContain("Pron\u00F3stico 7 d\u00EDas: Barcelona");
    expect(prompts.select).toHaveBeenCalled();
  });

  test("selecciona ciudad cuando no hay default", async () => {
    prompts.select.mockImplementation(async () => 1);
    globalThis.fetch = mock(async () =>
      new Response(forecastBody(true), { status: 200 })
    ) as typeof fetch;
    const config: Config = {
      defaultCityId: null,
      cities: [{ id: 1, name: "Madrid", latitude: 40.4, longitude: -3.7 }],
      settings: { unit: "celsius" },
    };

    await actionForecast7(config);

    expect(stripAnsi(logs.join("\n"))).toContain("Pron\u00F3stico 7 d\u00EDas: Madrid");
    expect(prompts.confirm).not.toHaveBeenCalled();
  });
});

describe("actionForecast7: errores", () => {
  test("avisa cuando la respuesta no trae días", async () => {
    globalThis.fetch = mock(async () =>
      new Response(forecastBody(false), { status: 200 })
    ) as typeof fetch;

    await actionForecast7(makeConfig());

    expect(logs.join("\n")).toContain(
      "No se pudo obtener el pron\u00F3stico de Madrid."
    );
    expect(prompts.input).toHaveBeenCalledWith({
      message: "Presiona Enter para continuar...",
    });
  });

  test("avisa cuando la API falla", async () => {
    globalThis.fetch = mock(async () => new Response("error", { status: 500 })) as typeof fetch;

    await actionForecast7(makeConfig());

    expect(logs.join("\n")).toContain(
      "Error al obtener el pron\u00F3stico de Madrid."
    );
    expect(prompts.input).toHaveBeenCalledWith({
      message: "Presiona Enter para continuar...",
    });
  });
});
