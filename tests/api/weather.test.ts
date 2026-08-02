import { describe, expect, test, mock, beforeEach, afterEach } from "bun:test";
import { getForecast } from "../../src/api/weather";

const originalFetch = globalThis.fetch;
let fetchMock: ReturnType<typeof mock>;

function forecastBody(withDaily: boolean): string {
  const current = {
    temperature_2m: 21.5,
    weather_code: 61,
    wind_speed_10m: 12,
    relative_humidity_2m: 74,
  };
  const daily = {
    time: ["2026-08-02", "2026-08-03"],
    weather_code: [61, 3],
    temperature_2m_max: [22, 25],
    temperature_2m_min: [15, 17],
    precipitation_probability_max: [80, 20],
  };
  return JSON.stringify({
    current,
    daily: withDaily ? daily : undefined,
  });
}

beforeEach(() => {
  fetchMock = mock(async () => new Response("{}", { status: 200 }));
  globalThis.fetch = fetchMock as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("getForecast", () => {
  test("devuelve el clima actual y el pronóstico diario", async () => {
    fetchMock.mockImplementation(async () =>
      new Response(forecastBody(true), { status: 200 })
    );

    const weather = await getForecast(40.4, -3.7, "celsius");

    expect(weather.temperature).toBe(21.5);
    expect(weather.weatherCode).toBe(61);
    expect(weather.windSpeed).toBe(12);
    expect(weather.humidity).toBe(74);
    expect(weather.daily).toEqual([
      {
        date: "2026-08-02",
        weatherCode: 61,
        tempMax: 22,
        tempMin: 15,
        precipProb: 80,
      },
      {
        date: "2026-08-03",
        weatherCode: 3,
        tempMax: 25,
        tempMin: 17,
        precipProb: 20,
      },
    ]);
  });

  test("daily queda undefined cuando la respuesta no lo incluye", async () => {
    fetchMock.mockImplementation(async () =>
      new Response(forecastBody(false), { status: 200 })
    );

    const weather = await getForecast(40.4, -3.7, "celsius");
    expect(weather.daily).toBeUndefined();
  });

  test("lanza error si la respuesta no es ok", async () => {
    fetchMock.mockImplementation(async () => new Response("error", { status: 500 }));

    expect(getForecast(40.4, -3.7, "celsius")).rejects.toThrow(
      "Error al obtener el pronóstico"
    );
  });

  test("incluye temperature_unit según la unidad", async () => {
    fetchMock.mockImplementation(async () =>
      new Response(forecastBody(true), { status: 200 })
    );

    await getForecast(40.4, -3.7, "fahrenheit");
    let url = fetchMock.mock.calls[0]?.[0] as string;
    expect(url).toContain("temperature_unit=fahrenheit");

    await getForecast(40.4, -3.7, "celsius");
    url = fetchMock.mock.calls[1]?.[0] as string;
    expect(url).toContain("temperature_unit=celsius");
    expect(url).toContain("latitude=40.4");
    expect(url).toContain("longitude=-3.7");
    expect(url).toContain("forecast_days=7");
  });
});
