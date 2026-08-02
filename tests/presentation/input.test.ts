import { describe, expect, test, mock, beforeEach } from "bun:test";

const prompts = {
  input: mock(async () => ""),
  select: mock(async () => 1),
};

mock.module("@inquirer/prompts", () => prompts);

import { pause, selectCity } from "../../src/presentation/input";
import type { City } from "../../src/types/City";

const cities: City[] = [
  { id: 1, name: "Madrid", latitude: 40.4, longitude: -3.7 },
  { id: 2, name: "Barcelona", latitude: 41.38, longitude: 2.17 },
];

beforeEach(() => {
  prompts.input.mockClear();
  prompts.select.mockClear();
  prompts.input.mockImplementation(async () => "");
  prompts.select.mockImplementation(async () => 1);
});

describe("pause", () => {
  test("llama a input con el mensaje de continuar", async () => {
    await pause();

    expect(prompts.input).toHaveBeenCalledWith({
      message: "Presiona Enter para continuar...",
    });
  });
});

describe("selectCity", () => {
  test("devuelve la ciudad correspondiente al id seleccionado", async () => {
    prompts.select.mockImplementation(async () => 2);

    const city = await selectCity(cities);

    expect(city).toEqual(cities[1]);
    expect(prompts.select).toHaveBeenCalledWith({
      message: "Selecciona la ciudad:",
      choices: [
        { name: "Madrid", value: 1 },
        { name: "Barcelona", value: 2 },
      ],
    });
  });
});
