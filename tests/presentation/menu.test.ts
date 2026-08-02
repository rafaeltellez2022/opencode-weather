import { describe, expect, test, mock, beforeEach, afterEach } from "bun:test";

const prompts = {
  select: mock(async () => "1"),
};

mock.module("@inquirer/prompts", () => prompts);

import { printBanner, mainMenu } from "../../src/presentation/menu";
import type { Config } from "../../src/types/Config";

const originalLog = console.log;
let logs: string[] = [];

function captureLogs(): void {
  logs = [];
  console.log = ((...args: unknown[]) => {
    logs.push(args.join(" "));
  }) as unknown as typeof console.log;
}

const config: Config = {
  defaultCityId: 1,
  cities: [{ id: 1, name: "Madrid", latitude: 40.4, longitude: -3.7 }],
  settings: { unit: "celsius" },
};

beforeEach(() => {
  prompts.select.mockClear();
  prompts.select.mockImplementation(async () => "1");
  captureLogs();
});

afterEach(() => {
  console.log = originalLog;
});

describe("printBanner", () => {
  test("muestra el título y la cantidad de ciudades con su unidad", () => {
    printBanner(config);

    expect(logs.join("\n")).toContain("WEATHER CLI");
    expect(logs.join("\n")).toContain("Ciudades: 1 | Unidad: \u00B0C");
  });

  test("muestra fahrenheit cuando la config lo indica", () => {
    const configF: Config = {
      defaultCityId: null,
      cities: [],
      settings: { unit: "fahrenheit" },
    };

    printBanner(configF);

    expect(logs.join("\n")).toContain("Ciudades: 0 | Unidad: \u00B0F");
  });
});

describe("mainMenu", () => {
  test("devuelve la opción seleccionada y llama a select con el menú", async () => {
    prompts.select.mockImplementation(async () => "6");

    const choice = await mainMenu();

    expect(choice).toBe("6");
    expect(prompts.select).toHaveBeenCalledWith({
      message: "Selecciona una opci\u00F3n:",
      choices: [
        { name: "1. Clima de ciudad default", value: "1" },
        { name: "2. Clima de todas las ciudades", value: "2" },
        { name: "3. Buscar y agregar ciudad", value: "3" },
        { name: "4. Eliminar ciudad", value: "4" },
        { name: "5. Establecer ciudad default", value: "5" },
        { name: "6. Pron\u00F3stico 7 d\u00EDas", value: "6" },
        { name: "7. Ajustes", value: "8" },
        { name: "8. Salir", value: "9" },
      ],
    });
  });
});
