import { describe, expect, test } from "bun:test";
import {
  unitSymbol,
  cityLabel,
  weatherCodeToText,
  weatherIcon,
} from "../../src/utils/format";
import type { City } from "../../src/types/City";

describe("unitSymbol", () => {
  test("devuelve °C para celsius", () => {
    expect(unitSymbol("celsius")).toBe("\u00B0C");
  });

  test("devuelve °F para fahrenheit", () => {
    expect(unitSymbol("fahrenheit")).toBe("\u00B0F");
  });
});

describe("cityLabel", () => {
  test("incluye el país cuando existe", () => {
    const city: City = {
      id: 1,
      name: "Madrid",
      latitude: 40.4,
      longitude: -3.7,
      country: "España",
    };
    expect(cityLabel(city)).toBe("Madrid, España");
  });

  test("solo el nombre cuando no hay país", () => {
    const city: City = {
      id: 2,
      name: "Toledo",
      latitude: 39.8,
      longitude: -4.0,
    };
    expect(cityLabel(city)).toBe("Toledo");
  });
});

describe("weatherCodeToText", () => {
  test("convierte códigos conocidos a texto en español", () => {
    expect(weatherCodeToText(0)).toBe("Cielo despejado");
    expect(weatherCodeToText(3)).toBe("Nublado");
    expect(weatherCodeToText(61)).toBe("Lluvia ligera");
    expect(weatherCodeToText(95)).toBe("Tormenta eléctrica");
  });

  test("código desconocido devuelve fallback con el código", () => {
    expect(weatherCodeToText(999)).toBe("Código: 999");
  });
});

describe("weatherIcon", () => {
  test("devuelve el sol para cielo despejado", () => {
    expect(weatherIcon(0)).toBe("\u2600\uFE0F");
  });

  test("devuelve emoji según el rango del código", () => {
    expect(weatherIcon(1)).toBe("\uD83C\uDF24\uFE0F");
    expect(weatherIcon(3)).toBe("\u2601\uFE0F");
    expect(weatherIcon(45)).toBe("\uD83C\uDF2B\uFE0F");
    expect(weatherIcon(53)).toBe("\uD83C\uDF26\uFE0F");
    expect(weatherIcon(63)).toBe("\uD83C\uDF27\uFE0F");
    expect(weatherIcon(71)).toBe("\u2744\uFE0F");
    expect(weatherIcon(81)).toBe("\uD83C\uDF28\uFE0F");
    expect(weatherIcon(99)).toBe("\u26A1");
  });

  test("código fuera de rango devuelve el fallback", () => {
    expect(weatherIcon(200)).toBe("\uD83C\uDF24\uFE0F");
  });
});
