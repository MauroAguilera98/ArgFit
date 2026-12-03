// REQ-F1-10 · TST-F1-027 · TASK-D4-24 · DES-D4-05
// Genera los PNG del ícono de la app (escudo con una pesa) desde el mismo dibujo que `src/ui/Emblema.tsx`:
// apple-touch-icon de 180 px (iOS) y 192 y 512 px (manifiesto, más la versión "maskable"). Escudo grande sobre el amarillo del propio escudo,
// sin franja alrededor ni transparencia ni esquinas redondeadas (iOS y Android las recortan solos) y el escudo centrado. El "maskable" lo lleva más chico, dentro de la zona segura.
// Uso: `node scripts/generar-iconos.mjs` (necesita Playwright y su Chromium). Los PNG van commiteados en `public/`.

import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const salida = fileURLToPath(new URL("../public/", import.meta.url));

const dibujo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><rect width="512" height="512" fill="#f2b705"/><g transform="translate(6.4 6.4) scale(7.8)"><path d="M32 4 L56 12 V30 C56 45 46 55 32 60 C18 55 8 45 8 30 V12 Z" fill="#f2b705" stroke="#edeff2" stroke-width="3" stroke-linejoin="round"/><g fill="#0f1b2d"><rect x="18" y="29" width="28" height="6" rx="2"/><rect x="16" y="21" width="6" height="22" rx="2"/><rect x="42" y="21" width="6" height="22" rx="2"/><rect x="11" y="25" width="4" height="14" rx="1.5"/><rect x="49" y="25" width="4" height="14" rx="1.5"/></g></g></svg>`;

const chico = dibujo.replace("translate(6.4 6.4) scale(7.8)", "translate(64 64) scale(6)"); // zona segura de "maskable"
const iconos = [
  ["apple-touch-icon.png", 180, dibujo],
  ["icon-192.png", 192, dibujo],
  ["icon-512.png", 512, dibujo],
  ["icon-maskable-512.png", 512, chico],
];

mkdirSync(salida, { recursive: true });
const navegador = await chromium.launch(
  process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
);
for (const [nombre, lado, svg] of iconos) {
  const pagina = await navegador.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
  await pagina.setContent(`<html><body style="margin:0;background:#0f1b2d">${svg}</body></html>`);
  writeFileSync(`${salida}${nombre}`, await pagina.screenshot({ type: "png", omitBackground: false }));
  await pagina.close();
}
await navegador.close();
