import { describe, expect, test } from "bun:test";
import {
  GEOCODING_URL,
  FORECAST_URL,
  BANNER_LINE,
} from "../../src/utils/constants";

describe("URLs de OpenMeteo", () => {
  test("GEOCODING_URL apunta al endpoint de geocoding", () => {
    expect(GEOCODING_URL).toBe(
      "https://geocoding-api.open-meteo.com/v1/search"
    );
  });

  test("FORECAST_URL apunta al endpoint de forecast", () => {
    expect(FORECAST_URL).toBe("https://api.open-meteo.com/v1/forecast");
  });
});

describe("BANNER_LINE", () => {
  test("tiene 38 caracteres de guión doble", () => {
    expect(BANNER_LINE).toHaveLength(38);
    expect(BANNER_LINE).toBe("\u2550".repeat(38));
  });
});
