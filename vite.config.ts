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

// [SUPUESTO] Ícono provisorio (SVG) para que la app sea instalable sin sumar archivos fuera de la TASK.
// Se emite como asset del build; el diseño gráfico definitivo y los PNG para iOS llegan después.
const ICONO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#111827"/><text x="256" y="330" font-family="sans-serif" font-size="240" font-weight="700" text-anchor="middle" fill="#f9fafb">AF</text></svg>`;
function iconoProvisorio(): Plugin {
  return {
    name: "argfit-icono-provisorio",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "icon.svg", source: ICONO_SVG });
    },
  };
}

export default defineConfig({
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
        background_color: "#111827",
        theme_color: "#111827",
        icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webp,ico,json,woff2,webmanifest}"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [],
      },
    }),
  ],
  build: { target: "es2022" },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
