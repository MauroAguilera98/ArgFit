// REQ-F1-23 · TASK-F1-17
// [SUPUESTO] Config de Playwright de TASK-D1-01 (no está en su columna Archivos, pero hace falta para correr `npm run e2e`).
// Es .mjs para no depender de los tipos de Node en tsc.
//
// PW_CHROMIUM_PATH (solo en local): ruta de un Chromium ya instalado, por ejemplo /opt/pw-browsers/chromium.
// En la CI no se define: usa el que baja `npx playwright install --with-deps chromium`.
import { defineConfig, devices } from "@playwright/test";

const ejecutable = process.env.PW_CHROMIUM_PATH;
const puerto = 4173;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  reporter: "list",
  // TASK-D1-08: sin reintentos, también en la CI. Un e2e que pasa solo a la segunda es una falla y se arregla su causa
  // (una espera por tiempo fijo, la fecha real), no se tapa con otra corrida.
  retries: 0,
  use: {
    baseURL: `http://localhost:${puerto}`,
    trace: "off",
    // REQ-F1-23 (TASK-F1-17): el recorrido de bienvenida tapa el Plan la primera vez. Los e2e arrancan con la marca de
    // visto; `e2e/recorrido.spec.ts` la saca para probarlo.
    storageState: {
      cookies: [],
      origins: [
        { origin: `http://localhost:${puerto}`, localStorage: [{ name: "argfit.recorridoVisto", value: "1" }] },
      ],
    },
    ...(ejecutable ? { launchOptions: { executablePath: ejecutable } } : {}),
  },
  projects: [{ name: "chromium", use: { ...devices["Pixel 7"] } }],
  webServer: {
    command: `npm run build && npm run preview -- --port ${puerto} --strictPort`,
    url: `http://localhost:${puerto}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
