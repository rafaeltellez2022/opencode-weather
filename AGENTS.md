# AGENTS.md

## Runtime & Language

- **Bun** is the runtime and task runner. No Node.js or npm.
- TypeScript with strict mode; entry point is `index.ts`.
- Module system: ESM (`"type": "module"` in package.json).

## Key Commands

```bash
bun install        # install dependencies
bun run index.ts   # run the app
bun run build      # compile a standalone binary (./weather)
```

## Project Status

Working CLI app with a modular structure:

- `index.ts` — main loop and command menu (`@inquirer/prompts`).
- `src/config.ts` — config persistence at `~/.config/weather-cli/config.json`.
- `src/api.ts` — OpenMeteo geocoding + forecast client.
- `src/menu.ts` — banner header and pause helper.
- `src/actions.ts` — seven commands (default/all cities, 7-day forecast, add, remove, set default, settings).
- `src/colors.ts` — ANSI color helpers via `picocolors`.

Dependencies: `@inquirer/prompts`, `picocolors`.

No tests or linter config yet.

## External APIs

The app uses OpenMeteo for weather data. Two-step flow:
1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=CITY&count=1&language=es&format=json`
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&forecast_days=7`

No API keys required.
