import { describe, expect, test, mock, beforeEach, afterEach } from "bun:test";
import { geocode } from "../../src/api/geocoding";

const originalFetch = globalThis.fetch;
let fetchMock: ReturnType<typeof mock>;

beforeEach(() => {
  fetchMock = mock(async () => new Response("{}", { status: 200 }));
  globalThis.fetch = fetchMock as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("geocode", () => {
  test("devuelve la ciudad encontrada con id 0", async () => {
    fetchMock.mockImplementation(async () =>
      new Response(
        JSON.stringify({
          results: [
            {
              name: "Madrid",
              latitude: 40.41678,
              longitude: -3.70379,
              country: "España",
            },
          ],
        }),
        { status: 200 }
      )
    );

    const city = await geocode("Madrid");

    expect(city).toEqual({
      id: 0,
      name: "Madrid",
      latitude: 40.41678,
      longitude: -3.70379,
      country: "España",
    });
  });

  test("devuelve null si no hay resultados", async () => {
    fetchMock.mockImplementation(async () =>
      new Response(JSON.stringify({ results: [] }), { status: 200 })
    );

    expect(await geocode("Atlantida")).toBeNull();
  });

  test("devuelve null si la respuesta no es ok", async () => {
    fetchMock.mockImplementation(async () => new Response("error", { status: 500 }));

    expect(await geocode("Madrid")).toBeNull();
  });

  test("construye la URL con el nombre codificado y parámetros", async () => {
    await geocode("Nueva York");

    const url = fetchMock.mock.calls[0]?.[0] as string;
    expect(url).toContain("geocoding-api.open-meteo.com/v1/search");
    expect(url).toContain("name=Nueva%20York");
    expect(url).toContain("count=1");
    expect(url).toContain("language=es");
    expect(url).toContain("format=json");
  });
});
