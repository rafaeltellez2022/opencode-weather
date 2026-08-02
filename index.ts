import { select } from "@inquirer/prompts";
import { loadConfig } from "./src/config";
import { printBanner } from "./src/menu";
import {
  actionDefaultCity,
  actionAllCities,
  actionAddCity,
  actionRemoveCity,
  actionSetDefault,
  actionSettings,
} from "./src/actions";

async function main() {
  let config = loadConfig();

  while (true) {
    printBanner(config);

    const choice = await select({
      message: "Selecciona una opci\u00F3n:",
      choices: [
        { name: "1. Clima de ciudad default", value: "1" },
        { name: "2. Clima de todas las ciudades", value: "2" },
        { name: "3. Buscar y agregar ciudad", value: "3" },
        { name: "4. Eliminar ciudad", value: "4" },
        { name: "5. Establecer ciudad default", value: "5" },
        { name: "8. Ajustes", value: "8" },
        { name: "9. Salir", value: "9" },
      ],
    });

    try {
      switch (choice) {
        case "1":
          config = await actionDefaultCity(config);
          break;
        case "2":
          config = await actionAllCities(config);
          break;
        case "3":
          config = await actionAddCity(config);
          break;
        case "4":
          config = await actionRemoveCity(config);
          break;
        case "5":
          config = await actionSetDefault(config);
          break;
        case "8":
          config = await actionSettings(config);
          break;
        case "9":
          console.log("\n  Hasta luego! \uD83D\uDC4B\n");
          process.exit(0);
      }
    } catch (error: any) {
      if (error?.name === "ExitPromptError") {
        console.log("\n  Hasta luego! \uD83D\uDC4B\n");
        process.exit(0);
      }
      console.error(`\n  Error: ${error?.message ?? error}\n`);
    }

    await new Promise((r) => setTimeout(r, 500));
  }
}

main();
