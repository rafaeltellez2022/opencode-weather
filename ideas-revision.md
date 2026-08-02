# Revisión Weather CLI

- ✅ **Colores:** no hay ninguno; falta definir cyan (menú), amarillo (temp), verde/rojo (ok/error).
- ✅ **AGENTS.md:** dice que `index.ts` es stub, pero la app ya funciona — hay que actualizarlo.
- ⬜ **Ciudades:** geocoding solo trae 1 resultado; nombres ambiguos pueden fallar.
- ⬜ **Tests:** no existen; conviene al menos probar storage y las APIs con mocks.
- ⬜ **Binario:** compila bien; revisar que `./weather` guarde datos en `~/.config/weather-cli/`.
- ⬜ **Escalabilidad:** ¿qué tan fácil será expandir con nuevas funcionalidades?
- ⬜ **Carga:** ¿hay estado de carga en las tareas asíncronas?
- ✅ **Error doble pantalla de menu** cuando carga la aplicacion hay 2 pantallas de menus deberia solo verse una.
- ✅ **Error de muestra de datos** la aplicacion funciona me muestra las ciudades y sus climas pero hace la consulta 2 o 3 segundos se ve y luego desaparece
- ✅ **Forescast 7 dias:** agregar la posibilidad de obtener el pronostico del clima para los proximos 7 dias
- ✅ **error en menus:** en la ultima actulizacion de la aplicacion donde se aplico el forecast, en el mnu de la app se cortan las opciones estan del 1 al 5 y luego salta a 8 y 9, por ende no puedo verificar si el forecast esta hecho o no 