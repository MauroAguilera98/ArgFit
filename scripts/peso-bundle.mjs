#!/usr/bin/env node
// Peso del JavaScript inicial (PAR-62, DES-D1-06). Node ≥ 18, sin dependencias.
//
// Uso (después de `npm run build`):  node scripts/peso-bundle.mjs [--dir dist] [--max-kb 200]
//
// Suma, comprimido con gzip, el JS que el HTML pide al cargar (scripts y modulepreload). Los chunks de
// `React.lazy` no cuentan porque no están en el HTML. Sale con 1 si pasa el tope.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const args = process.argv.slice(2);
const valor = (nombre, porDefecto) => {
  const i = args.indexOf(nombre);
  return i >= 0 && args[i + 1] ? args[i + 1] : porDefecto;
};
const dir = path.resolve(valor("--dir", "dist"));
const maxKb = Number(valor("--max-kb", "200"));
if (!Number.isFinite(maxKb) || maxKb <= 0) {
  console.error(`FALLA --max-kb inválido: ${valor("--max-kb", "")}`);
  process.exit(1);
}
// [SUPUESTO] 1 KB = 1024 bytes.
const tope = maxKb * 1024;

const indice = path.join(dir, "index.html");
if (!existsSync(indice)) {
  console.error(`FALLA no existe ${indice}: corré primero "npm run build"`);
  process.exit(1);
}
const html = readFileSync(indice, "utf8");

const rutas = new Set();
for (const etiqueta of html.match(/<(script|link)\b[^>]*>/gi) ?? []) {
  const esScript = /^<script\b/i.test(etiqueta);
  const esPrecarga = /rel=["']modulepreload["']/i.test(etiqueta);
  if (!esScript && !esPrecarga) continue;
  const url = etiqueta.match(/(?:src|href)=["']([^"']+)["']/i)?.[1];
  if (!url || /^(https?:)?\/\//.test(url)) continue;
  if (!/\.m?js(\?.*)?$/.test(url)) continue;
  rutas.add(url.split("?")[0].replace(/^\//, ""));
}

if (rutas.size === 0) {
  console.error("FALLA el HTML no pide ningún JS: no se puede medir");
  process.exit(1);
}

let total = 0;
for (const ruta of rutas) {
  const archivo = path.join(dir, ruta);
  if (!existsSync(archivo)) {
    console.error(`FALLA el HTML pide ${ruta} y no está en ${dir}`);
    process.exit(1);
  }
  const gz = gzipSync(readFileSync(archivo)).length;
  total += gz;
  console.log(`  ${(gz / 1024).toFixed(1).padStart(7)} KB  ${ruta}`);
}
const kb = total / 1024;
if (total > tope) {
  console.error(`FALLA JS inicial: ${kb.toFixed(1)} KB con gzip, el tope es ${maxKb} KB (PAR-62)`);
  process.exit(1);
}
console.log(`OK JS inicial: ${kb.toFixed(1)} KB con gzip de ${maxKb} KB (PAR-62)`);
