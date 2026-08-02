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
  confirm: mock(async () => true),
};

mock.module("@inquirer/prompts", () => prompts);

import { actionSettings } from "../../src/actions/settings";
import { loadSettings } from "../../src/storage/settingsStorage";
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

function makeConfig(unit: "celsius" | "fahrenheit" = "celsius"): Config {
  return {
    defaultCityId: null,
    cities: [],
    settings: { unit },
  };
}

beforeEach(() => {
  tempHome = mkdtempSync(join(tmpdir(), "weather-cli-test-"));
  process.env.HOME = tempHome;
  process.env.USERPROFILE = tempHome;

  prompts.confirm.mockClear();
  prompts.confirm.mockImplementation(async () => true);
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

describe("actionSettings", () => {
  test("no cambia la unidad si se cancela", async () => {
    prompts.confirm.mockImplementation(async () => false);
    const config = makeConfig("celsius");

    const result = await actionSettings(config);

    expect(result.settings.unit).toBe("celsius");
    expect(loadSettings().unit).toBe("celsius");
  });

  test("alterna de celsius a fahrenheit", async () => {
    const result = await actionSettings(makeConfig("celsius"));

    expect(result.settings.unit).toBe("fahrenheit");
    expect(loadSettings().unit).toBe("fahrenheit");
    expect(logs.join("\n")).toContain("Unidad cambiada a \u00B0F.");
  });

  test("alterna de fahrenheit a celsius", async () => {
    const result = await actionSettings(makeConfig("fahrenheit"));

    expect(result.settings.unit).toBe("celsius");
    expect(loadSettings().unit).toBe("celsius");
    expect(logs.join("\n")).toContain("Unidad cambiada a \u00B0C.");
  });
});
