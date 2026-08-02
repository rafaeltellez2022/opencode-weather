# AGENTS.md

## Runtime & Language

- **Bun** is the runtime and task runner. No Node.js or npm.
- TypeScript with strict mode; entry point is `src/index.ts`.
- Module system: ESM (`"type": "module"` in package.json).

## Key Commands

```bash
bun install        # install dependencies
bun run src/index.ts   # run the app
bun run build      # compile a standalone binary (./weather)
```

## Project Status

Working CLI app with a modular structure:

- `src/index.ts` — main loop and command menu (`@inquirer/prompts`).
- `src/actions/` — seven commands (getWeather, listCities, 7-day forecast, add, remove, set default, settings).
- `src/presentation/` — menu rendering (`menu.ts`), user messages (`output.ts`), input helpers (`input.ts`).
- `src/storage/` — persistence at `~/.config/weather-cli/config.json` (cities + settings split in `citiesStorage.ts` / `settingsStorage.ts`).
- `src/api/` — OpenMeteo geocoding (`geocoding.ts`) and forecast (`weather.ts`) client.
- `src/types/` — global types (City, Weather, Settings, Config, MenuOption).
- `src/utils/` — formatters (`format.ts`), constants (`constants.ts`), ANSI color helpers (`colors.ts`).

Dependencies: `@inquirer/prompts`, `picocolors`.

No tests or linter config yet.

## External APIs

The app uses OpenMeteo for weather data. Two-step flow:
1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=CITY&count=1&language=es&format=json`
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&forecast_days=7`

No API keys required.
