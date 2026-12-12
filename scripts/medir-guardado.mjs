// REQ-F5-03 · REQ-F5-15 · TST-F5-100 · TST-F5-104 · TASK-F5-22
// Corre la medición de TASK-F5-22 (`scripts/medir-guardado.medicion.ts`) con la configuración de Vitest del proyecto, fuera
// de la suite normal: `node scripts/medir-guardado.mjs`. Sin dependencias nuevas: usa la API de Node de Vitest.
import { startVitest } from "vitest/node";

const vitest = await startVitest("test", ["scripts/medir-guardado.medicion.ts"], {
  run: true,
  silent: false,
  include: ["scripts/medir-guardado.medicion.ts"],
});
const fallas = vitest?.state.getCountOfFailedTests() ?? 1;
await vitest?.close();
process.exit(fallas > 0 ? 1 : 0);
