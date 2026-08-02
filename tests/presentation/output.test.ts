import { describe, expect, test, beforeEach, afterEach } from "bun:test";
import {
  printInfo,
  printError,
  printSuccess,
  printCityWeather,
  printCityListRow,
  printForecast,
} from "../../src/presentation/output";
import type { City } from "../../src/types/City";
import type { DailyForecast, WeatherData } from "../../src/types/Weather";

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

beforeEach(() => {
  captureLogs();
});

afterEach(() => {
  console.log = originalLog;
});

const madrid: City = {
  id: 1,
  name: "Madrid",
  latitude: 40.4,
  longitude: -3.7,
  country: "Espa\u00F1a",
};

const weather: WeatherData = {
  temperature: 21.5,
  weatherCode: 61,
  windSpeed: 12,
  humidity: 74,
};

describe("mensajes simples", () => {
  test("printInfo imprime el mensaje", () => {
    printInfo("hola");
    expect(logs).toEqual(["hola"]);
  });

  test("printError y printSuccess imprimen el mensaje", () => {
    printError("algo fall\u00F3");
    printSuccess("todo ok");
    expect(logs.join("\n")).toContain("algo fall\u00F3");
    expect(logs.join("\n")).toContain("todo ok");
  });
});

describe("printCityWeather", () => {
  test("muestra nombre, país, temperatura, condición, viento y humedad", () => {
    printCityWeather(madrid, weather, "celsius");

    const output = logs.join("\n");
    expect(output).toContain("Madrid, Espa\u00F1a");
    expect(output).toContain("Temperatura:");
    expect(output).toContain("21.5\u00B0C");
    expect(output).toContain("Lluvia ligera");
    expect(output).toContain("Viento:");
    expect(output).toContain("12 km/h");
    expect(output).toContain("Humedad:");
    expect(output).toContain("74%");
  });

  test("omite la humedad cuando no está definida", () => {
    const noHumidity: WeatherData = { ...weather, humidity: undefined };
    printCityWeather(madrid, noHumidity, "celsius");

    expect(logs.join("\n")).not.toContain("Humedad:");
  });

  test("usa el símbolo de fahrenheit", () => {
    printCityWeather(madrid, weather, "fahrenheit");
    expect(logs.join("\n")).toContain("21.5\u00B0F");
  });
});

describe("printCityListRow", () => {
  test("marca la ciudad default", () => {
    printCityListRow(madrid, weather, "celsius", true);
    const output = logs.join("\n");
    expect(output).toContain("Madrid (default)");
    expect(output).toContain("21.5\u00B0C");
  });

  test("no marca cuando no es default", () => {
    printCityListRow(madrid, weather, "celsius", false);
    expect(logs.join("\n")).not.toContain("(default)");
  });
});

describe("printForecast", () => {
  test("muestra cada día con fecha, descripción y temperaturas", () => {
    const days: DailyForecast[] = [
      { date: "2026-08-02", weatherCode: 61, tempMax: 22, tempMin: 15, precipProb: 80 },
      { date: "2026-08-03", weatherCode: 3, tempMax: 25, tempMin: 17, precipProb: 20 },
    ];

    printForecast(madrid, days, "celsius");

    const output = stripAnsi(logs.join("\n"));
    expect(output).toContain("Pron\u00F3stico 7 d\u00EDas: Madrid, Espa\u00F1a");
    expect(output).toContain("2026-08-02");
    expect(output).toContain("2026-08-03");
    expect(output).toContain("15\u00B0C / 22\u00B0C");
    expect(output).toContain("17\u00B0C / 25\u00B0C");
    expect(output).toContain("80%");
    expect(output).toContain("20%");
  });

  test("usa el símbolo de fahrenheit", () => {
    const days: DailyForecast[] = [
      { date: "2026-08-02", weatherCode: 0, tempMax: 22, tempMin: 15, precipProb: 0 },
    ];

    printForecast(madrid, days, "fahrenheit");
    expect(stripAnsi(logs.join("\n"))).toContain("15\u00B0F / 22\u00B0F");
  });
});
