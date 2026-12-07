// REQ-F2-13 · TST-F2-032 · TST-F2-034 · TASK-D4-25 · DES-D4-26
// Créditos de las ilustraciones de fuente abierta (D98). Van aparte del catálogo para que "Sobre la app" los muestre sin cargar
// los dibujos. Las direcciones se escriben como texto: la app no abre sitios de terceros por su cuenta.

/** Autores y licencia, como se muestran junto a cada ilustración (CC BY-SA 4.0 pide nombrarlos). */
export const CREDITO_ABIERTAS = "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0";

export const FUENTES_ABIERTAS = {
  licencia: "Creative Commons Atribución-CompartirIgual 4.0 Internacional (CC BY-SA 4.0)",
  licenciaUrl: "creativecommons.org/licenses/by-sa/4.0",
  autores: [
    { nombre: "Everkinetic", aporte: "dibujos originales de las poses", url: "github.com/everkinetic/data" },
    { nombre: "Bryl Lim (Workout Guide)", aporte: "más ejercicios y cuadros", url: "github.com/bryllim/workout-guide" },
  ],
  cambios:
    "Elegimos uno o dos cuadros por ejercicio, redondeamos las coordenadas y les sacamos el color para pintarlos con el tema de la app. No redibujamos ninguna pose.",
} as const;
