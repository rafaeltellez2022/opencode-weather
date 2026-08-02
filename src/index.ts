import { readConfig } from "./storage/configFile";
import { printBanner, mainMenu } from "./presentation/menu";
import { cError } from "./utils/colors";
import { actionGetWeather } from "./actions/getWeather";
import { actionListCities } from "./actions/listCities";
import { actionForecast7 } from "./actions/forecast";
import { actionAddCity } from "./actions/addCity";
import { actionRemoveCity } from "./actions/removeCity";
import { actionSetDefault } from "./actions/setDefaultCity";
import { actionSettings } from "./actions/settings";

async function main() {
  let config = readConfig();

  while (true) {
    printBanner(config);

    const choice = await mainMenu();

    try {
      switch (choice) {
        case "1":
          config = await actionGetWeather(config);
          break;
        case "2":
          config = await actionListCities(config);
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
        case "6":
          config = await actionForecast7(config);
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
      console.error(cError(`\n  Error: ${error?.message ?? error}\n`));
    }
  }
}

main();
