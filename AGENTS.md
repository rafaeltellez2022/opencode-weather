# AGENTS.md

## Runtime & Language

- **Bun** is the runtime and task runner. No Node.js or npm.
- TypeScript with strict mode; entry point is `index.ts`.
- Module system: ESM (`"type": "module"` in package.json).

## Key Commands

```bash
bun install        # install dependencies
bun run index.ts   # run the app
```

## Project Status

Early stage. Single `index.ts` file. No tests, linter config, or build pipeline yet.

## External APIs

The app uses OpenMeteo for weather data. Two-step flow:
1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=CITY&count=1&language=es&format=json`
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m`

No API keys required.
