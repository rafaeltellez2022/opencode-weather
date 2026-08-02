import { describe, expect, test, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  loadSettings,
  saveSettings,
} from "../../src/storage/settingsStorage";
import type { Settings } from "../../src/types/Settings";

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

describe("loadSettings", () => {
  test("por defecto usa celsius", () => {
    expect(loadSettings()).toEqual({ unit: "celsius" });
  });
});

describe("saveSettings / loadSettings", () => {
  test("roundtrip: guarda y recupera la unidad", () => {
    const settings: Settings = { unit: "fahrenheit" };
    saveSettings(settings);
    expect(loadSettings()).toEqual(settings);
  });
});
