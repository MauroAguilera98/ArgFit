#!/usr/bin/env node
// PostToolUse (Edit|Write): revisa el archivo recién guardado y adelanta las fallas del juez.
// - .ts/.tsx/.js/.mjs/.json/.jsonc/.css: Biome formatea y aplica arreglos seguros; si queda un error, avisa.
// - .ts/.tsx de src/ y e2e/ (no .d.ts): encabezado "// REQ-… · TST-… · TASK-…" en la línea 1.
// - .md de specs/: control de specs en modo parcial (IDs, referencias y formato; no cobertura).
// Sale con 2 y el detalle en stderr para que Claude lo corrija. Si todavía no hay node_modules, saltea Biome.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

function leerEntrada() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return null;
  }
}

const data = leerEntrada();
let archivo = data?.tool_input?.file_path;
if (!archivo) process.exit(0);
const cwd = data?.cwd ?? process.cwd();
if (!path.isAbsolute(archivo)) archivo = path.join(cwd, archivo);
const raiz = path.resolve(process.env.CLAUDE_PROJECT_DIR ?? cwd);
const rel = path.relative(raiz, path.resolve(archivo)).split(path.sep).join("/");
if (rel.startsWith("..") || !existsSync(archivo)) process.exit(0);

const problemas = [];
const ext = path.extname(rel);

// 1. Biome
const biomeBin = path.join(raiz, "node_modules", ".bin", process.platform === "win32" ? "biome.cmd" : "biome");
if ([".ts", ".tsx", ".js", ".mjs", ".json", ".jsonc", ".css"].includes(ext) && existsSync(biomeBin)) {
  const r = spawnSync(biomeBin, ["check", "--write", "--no-errors-on-unmatched", rel], {
    cwd: raiz,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (r.status !== 0) problemas.push(`Biome:\n${(r.stdout + r.stderr).trim().split("\n").slice(0, 40).join("\n")}`);
} else if ([".json"].includes(ext)) {
  try {
    JSON.parse(readFileSync(archivo, "utf8"));
  } catch (e) {
    problemas.push(`JSON inválido: ${e.message}`);
  }
}

// 2. Encabezado
if (/^(src|e2e)\//.test(rel) && /\.tsx?$/.test(rel) && !rel.endsWith(".d.ts")) {
  const primera = readFileSync(archivo, "utf8").split(/\r?\n/, 1)[0] ?? "";
  if (!/^\/\/\s*.*\bREQ-[A-Z]\d+-\d+/.test(primera) || !/\bTASK-[A-Z]\d+-\d+/.test(primera)) {
    problemas.push(
      `Encabezado: la línea 1 de ${rel} tiene que ser "// REQ-… · TST-… · TASK-…" (con al menos un REQ y una TASK). Hoy: "${primera.slice(0, 80)}"`,
    );
  }
}

// 3. Specs
if (/^specs\/.*\.md$/.test(rel) && rel !== "specs/trazabilidad.md") {
  const script = path.join(raiz, "scripts", "revisar-specs.mjs");
  if (existsSync(script)) {
    const r = spawnSync(process.execPath, [script, "--parcial"], { cwd: raiz, encoding: "utf8" });
    if (r.status !== 0) problemas.push(`Control de specs (parcial):\n${(r.stdout + r.stderr).trim()}`);
  }
}

if (problemas.length) {
  process.stderr.write(`${problemas.join("\n\n")}\n`);
  process.exit(2);
}
process.exit(0);
