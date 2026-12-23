// REQ-F8-08 · TST-F8-019 · TASK-D1-08 · DES-D1-01
// Reloj fijo para todos los tests de Vitest (DES-D1-01). La zona horaria la fija `test.env.TZ` en vite.config.ts; acá se
// fija el instante: cada test arranca el miércoles 16 de diciembre de 2026 a las 12:00 de Buenos Aires y desde ahí la hora
// corre sola (`shouldAdvanceTime`), así lo que mide tiempo transcurrido sigue andando. Sin esto, un test que usa la fecha
// real (o una pantalla que la lee) cambia de resultado según el día de la semana o si cruza las 04:00 (PAR-55).
// Solo se reemplaza `Date`: los `setTimeout` siguen siendo reales. Un test que necesita otro instante usa `vi.setSystemTime`
// o sus propios `vi.useFakeTimers`, que arrancan desde este reloj.
import { afterEach, beforeEach, vi } from "vitest";

/** Miércoles 16/12/2026, 12:00 en Buenos Aires (15:00 UTC): lejos del corte de las 04:00 y a mitad de semana. */
export const INSTANTE_FIJO = Date.UTC(2026, 11, 16, 15, 0, 0);

function fijarReloj() {
  vi.useFakeTimers({ toFake: ["Date"], shouldAdvanceTime: true });
  vi.setSystemTime(INSTANTE_FIJO);
}

// Los tests con pantalla esperan hasta 4 s a que aparezca algo, no el segundo que Testing Library trae por omisión: montar la
// app completa ya tardaba 0,9 s en la CI y en una máquina cargada lo pasaba. Se espera más; lo que se comprueba es lo mismo.
if (typeof document !== "undefined") {
  const { configure } = await import("@testing-library/react");
  configure({ asyncUtilTimeout: 4_000 });
}

// También antes de importar el archivo de tests: un `Date.now()` suelto en el módulo ya ve el reloj fijo.
fijarReloj();
beforeEach(fijarReloj);
afterEach(() => {
  vi.useRealTimers();
  // Lo que la sesión deja en la pestaña para retomar una recarga (REQ-F5-30) no pasa de un test al siguiente.
  if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("argfit-serie-a-medias");
});
