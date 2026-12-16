import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

// [SUPUESTO] La CSP de DES-D1-05 va como <meta> en index.html. En desarrollo, Vite inyecta scripts en línea
// (recarga en caliente) que esa política bloquearía; por eso solo en `vite dev` se saca la etiqueta.
// En el build y en `vite preview` queda puesta, y el test de src/app/sin-red.test.ts la controla.
function cspSoloEnBuild(): Plugin {
  return {
    name: "argfit-csp-solo-en-build",
    apply: "serve",
    transformIndexHtml: (html) => html.replace(/\s*<meta\s+http-equiv="Content-Security-Policy"[\s\S]*?\/>/i, ""),
  };
}

// TASK-D4-05 (DES-D4-05): el emblema de ArgFit (escudo con una pesa, el mismo de src/ui/Emblema.tsx) como ícono de la
// app, con la paleta de D59 sobre azul noche. Se emite como asset del build. Los PNG (iOS y manifiesto) salen de `scripts/generar-iconos.mjs` y viven en `public/`.
const ICONO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0f1b2d"/><g transform="translate(64 64) scale(6)"><path d="M32 4 L56 12 V30 C56 45 46 55 32 60 C18 55 8 45 8 30 V12 Z" fill="#f2b705" stroke="#edeff2" stroke-width="3" stroke-linejoin="round"/><g fill="#0f1b2d"><rect x="18" y="29" width="28" height="6" rx="2"/><rect x="16" y="21" width="6" height="22" rx="2"/><rect x="42" y="21" width="6" height="22" rx="2"/><rect x="11" y="25" width="4" height="14" rx="1.5"/><rect x="49" y="25" width="4" height="14" rx="1.5"/></g></g></svg>`;
function iconoProvisorio(): Plugin {
  return {
    name: "argfit-icono-provisorio",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "icon.svg", source: ICONO_SVG });
    },
  };
}

// REQ-F9-08 (TASK-F9-01): la versión que ve la persona. La publicación pone la etiqueta en `ARGFIT_VERSION`
// (`prueba-v3`); en desarrollo y en la CI queda `<version>-dev`. Sin @types/node: se lee el entorno con un tipo mínimo.
const entorno = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const VERSION_BUILD = entorno.ARGFIT_VERSION?.trim() || `${entorno.npm_package_version ?? "0.0.0"}-dev`;

// TASK-D1-08 (DES-D1-05): `vite preview`, donde corren los e2e, responde con las cabeceras que Cloudflare toma del bloque
// `/*` de `public/_headers` (CSP con `frame-ancestors`, X-Frame-Options, nosniff y Referrer-Policy). Así los e2e prueban la
// app, el service worker y la descarga de ilustraciones con la misma política que la publicada. Sin @types/node: `node:fs`
// se importa con un tipo mínimo.
type LeerArchivo = (ruta: URL, codificacion: "utf8") => string;
const MODULO_FS: string = "node:fs";
const { readFileSync } = (await import(/* @vite-ignore */ MODULO_FS)) as { readFileSync: LeerArchivo };

/** Las cabeceras del bloque `/*` de un archivo `_headers` de Cloudflare (sin comentarios ni líneas vacías). */
function cabecerasDeTodo(texto: string): Record<string, string> {
  const cabeceras: Record<string, string> = {};
  let enTodo = false;
  for (const linea of texto.split(/\r?\n/)) {
    if (linea.trim() === "" || linea.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(linea)) {
      enTodo = linea.trim() === "/*";
      continue;
    }
    const dosPuntos = linea.indexOf(":");
    if (enTodo && dosPuntos > 0) cabeceras[linea.slice(0, dosPuntos).trim()] = linea.slice(dosPuntos + 1).trim();
  }
  return cabeceras;
}
const CABECERAS_PUBLICADAS = cabecerasDeTodo(readFileSync(new URL("./public/_headers", import.meta.url), "utf8"));

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(VERSION_BUILD) },
  preview: { headers: CABECERAS_PUBLICADAS },
  plugins: [
    react(),
    cspSoloEnBuild(),
    iconoProvisorio(),
    VitePWA({
      // DES-D1-04: modo prompt (la actualización espera a que no haya sesión en curso), precache y nada más.
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        name: "ArgFit",
        short_name: "ArgFit",
        description:
          "Entrená fuerza, movilidad y postura con progresión estilo RPG. Tus datos quedan en tu dispositivo.",
        lang: "es",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#0f1b2d",
        theme_color: "#0f1b2d",
        icons: [
          { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
          { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webp,ico,json,woff2,webmanifest}"],
        // DES-D4-27 (D100): las ilustraciones que se descargan aparte no entran en el precache.
        globIgnores: ["ilustraciones/**"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [],
      },
    }),
  ],
  build: { target: "es2022" },
  test: {
    environment: "node",
    // TASK-D4-01: sin esto Vitest entrega vacío el CSS, y el test de contraste lee tema.css como texto.
    css: true,
    // TASK-D1-08: también los tests de los scripts de Node (`scripts/*.test.mjs`).
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
    // TASK-D1-08 (DES-D1-01): zona horaria y reloj fijos, para que el resultado no dependa de la máquina ni del día.
    // Buenos Aires no tiene horario de verano; los tests de viajes y cambios de hora la cambian con `vi.stubEnv("TZ", …)`.
    env: { TZ: "America/Argentina/Buenos_Aires" },
    setupFiles: ["./vitest.setup.ts"],
  },
});
