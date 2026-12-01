#!/usr/bin/env node
// Juez determinista de la Fase 5 (skill juez, loop-implementacion §3). Node ≥ 18, sin dependencias.
//
// Uso (desde la raíz del repo):
//   npm run juez -- --task TASK-F1-001 TASK-F1-002 [--base origin/main] [--e2e]
//
// Una línea por paso (OK | FALLA | AVISO | PEND) y una línea "Para el historial". Sale con 1 si hay FALLA.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { leerSpecs } from "./revisar-specs.mjs";

const raiz = process.cwd();
const args = process.argv.slice(2);
const tareas = [];
let base = null;
let e2e = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--base") base = args[++i];
  else if (args[i] === "--e2e") e2e = true;
  else if (args[i] === "--task") {
    while (args[i + 1] && !args[i + 1].startsWith("--")) tareas.push(args[++i]);
  } else if (/^TASK-/.test(args[i])) tareas.push(args[i]);
}

const resultados = [];
const anotar = (paso, estado, detalle = "") => resultados.push({ paso, estado, detalle });

function correr(cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, {
    cwd: raiz,
    encoding: "utf8",
    shell: process.platform === "win32",
    maxBuffer: 64 << 20,
    env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
  });
  // biome-ignore lint/suspicious/noControlCharactersInRegex: se quitan los colores ANSI de la salida
  const salida = `${r.stdout ?? ""}${r.stderr ?? ""}`.replace(/\x1b\[[0-9;]*m/g, "");
  return { status: r.status ?? 1, salida };
}
const git = (...a) => correr("git", a);
const ultimas = (texto, n = 15) => texto.trim().split(/\r?\n/).slice(-n).join("\n      ");

// ---------- 1 a 4: scripts de npm ----------
const pkg = existsSync(path.join(raiz, "package.json"))
  ? JSON.parse(readFileSync(path.join(raiz, "package.json"), "utf8"))
  : null;
const hayModulos = existsSync(path.join(raiz, "node_modules"));
const numeros = {};

function pasoNpm(paso, script, extraer) {
  if (!pkg) return anotar(paso, "FALLA", "no hay package.json");
  if (!pkg.scripts?.[script]) return anotar(paso, "FALLA", `falta el script "${script}" en package.json`);
  if (!hayModulos) return anotar(paso, "FALLA", "falta node_modules (npm ci)");
  const r = correr("npm", ["run", "--silent", script]);
  const detalle = extraer ? extraer(r.salida) : "";
  if (r.status === 0) anotar(paso, "OK", detalle);
  else anotar(paso, "FALLA", `${detalle ? `${detalle}\n      ` : ""}${ultimas(r.salida)}`);
}

pasoNpm("1. Tipos (typecheck)", "typecheck", (s) => {
  const n = (s.match(/error TS\d+/g) ?? []).length;
  numeros.tipos = `${n} err`;
  return `${n} errores`;
});
pasoNpm("2. Lint y formato (Biome)", "lint", (s) => {
  const m = s.match(/Found (\d+) errors?/);
  numeros.lint = `${m ? m[1] : 0} err`;
  return m ? `${m[1]} errores` : "";
});
pasoNpm("3. Tests (Vitest)", "test", (s) => {
  const linea = s.split(/\r?\n/).find((l) => /^\s*Tests\s+/.test(l)) ?? "";
  const pasan = linea.match(/(\d+) passed/)?.[1] ?? "0";
  const total = linea.match(/\((\d+)\)/)?.[1] ?? "?";
  numeros.tests = `${pasan}/${total}`;
  return linea.trim();
});
pasoNpm("4. Build", "build");

// ---------- archivos cambiados ----------
const hayHead = git("rev-parse", "--verify", "HEAD").status === 0;
const ref = base ?? (hayHead ? "HEAD" : null);
const cambios = new Map(); // archivo → "A" | "M" | "D"
if (ref) {
  const r = git("diff", "--name-status", "--no-renames", ref);
  for (const linea of r.salida.split(/\r?\n/)) {
    const [estado, archivo] = linea.split("\t");
    if (archivo) cambios.set(archivo, estado[0]);
  }
} else {
  for (const archivo of git("diff", "--cached", "--name-only").salida.split(/\r?\n/))
    if (archivo) cambios.set(archivo, "A");
}
for (const archivo of git("ls-files", "--others", "--exclude-standard").salida.split(/\r?\n/))
  if (archivo) cambios.set(archivo, "A");

function lineasDiff(archivo, estado) {
  if (estado === "A") {
    const ruta = path.join(raiz, archivo);
    return { agregadas: existsSync(ruta) ? readFileSync(ruta, "utf8").split(/\r?\n/) : [], quitadas: [] };
  }
  const salida = git("diff", "-U0", ref, "--", archivo).salida.split(/\r?\n/);
  return {
    agregadas: salida.filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1)),
    quitadas: salida.filter((l) => l.startsWith("-") && !l.startsWith("---")).map((l) => l.slice(1)),
  };
}

// ---------- 5. Encabezados ----------
{
  const malos = [];
  for (const [archivo, estado] of cambios) {
    if (estado === "D" || !/^(src|e2e)\/.*\.tsx?$/.test(archivo) || archivo.endsWith(".d.ts")) continue;
    const primera = readFileSync(path.join(raiz, archivo), "utf8").split(/\r?\n/, 1)[0] ?? "";
    if (!/^\/\/.*\bREQ-[A-Z]\d+-\d+/.test(primera) || !/\bTASK-[A-Z]\d+-\d+/.test(primera)) malos.push(archivo);
  }
  anotar(
    "5. Encabezados",
    malos.length ? "FALLA" : "OK",
    malos.length ? `sin "// REQ-… · TST-… · TASK-…": ${malos.join(", ")}` : "",
  );
}

// ---------- 6. Restos y trampas ----------
{
  const fallas = [];
  const avisos = [];
  const secreto =
    /(sk_live_|sk_test_|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{20,}|\b(api[_-]?key|secret|password|token)\b\s*[:=]\s*["'][^"'\s]{8,}["'])/i;
  for (const [archivo, estado] of cambios) {
    const esTest = /\.(test|spec)\.[jt]sx?$/.test(archivo);
    if (estado === "D") {
      if (esTest) fallas.push(`test borrado: ${archivo}`);
      continue;
    }
    if (!/\.(m?[jt]sx?|json|env|ya?ml|html)$/.test(archivo) || archivo.endsWith("package-lock.json")) continue;
    const { agregadas, quitadas } = lineasDiff(archivo, estado);
    agregadas.forEach((l) => {
      if (secreto.test(l)) fallas.push(`posible secreto en ${archivo}: "${l.trim().slice(0, 50)}"`);
      if (/@ts-ignore|@ts-nocheck/.test(l)) fallas.push(`@ts-ignore en ${archivo}`);
      if (/^src\//.test(archivo) && !esTest && /\bconsole\.log\(|\bdebugger\b/.test(l))
        fallas.push(`console.log o debugger en ${archivo}: "${l.trim().slice(0, 50)}"`);
      if (esTest && /\b(it|test|describe)\.(only|skip|todo)\b|\bx(it|describe)\(/.test(l))
        fallas.push(`test salteado o enfocado en ${archivo}: "${l.trim().slice(0, 50)}"`);
    });
    if (esTest) {
      const quitados = quitadas.filter((l) => /\b(it|test)\s*\(/.test(l)).length;
      const nuevos = agregadas.filter((l) => /\b(it|test)\s*\(/.test(l)).length;
      if (quitados > nuevos) avisos.push(`${archivo}: ${quitados - nuevos} test(s) menos`);
      else if (quitados) avisos.push(`${archivo}: ${quitados} test(s) cambiados de nombre o reescritos`);
    }
  }
  if (fallas.length) anotar("6. Restos y trampas", "FALLA", fallas.join("\n      "));
  else anotar("6. Restos y trampas", avisos.length ? "AVISO" : "OK", avisos.join("\n      "));
}

// ---------- 7. Diff ----------
{
  const fallas = [];
  const prohibido = [...cambios.keys()].filter((a) => /^(specs\/|\.claude\/)/.test(a) || a === "CLAUDE.md");
  if (prohibido.length) fallas.push(`toca specs/ o la configuración de Claude Code: ${prohibido.join(", ")}`);
  let detalle = `${cambios.size} archivos contra ${ref ?? "(sin commits)"}`;
  let estado = "OK";
  if (tareas.length) {
    const { task } = leerSpecs(raiz);
    const permitidos = [];
    for (const id of tareas) {
      if (!task.has(id)) fallas.push(`${id} no existe en specs/tareas/`);
      else permitidos.push(...task.get(id).archivos);
    }
    if (permitidos.includes("package.json")) permitidos.push("package-lock.json");
    const aRegex = (patron) =>
      new RegExp(
        `^${patron
          .replace(/[.+^${}()|[\]\\]/g, "\\$&")
          .replace(/\*\*/g, "§")
          .replace(/\*/g, "[^/]*")
          .replace(/§/g, ".*")}${patron.endsWith("/") ? ".*" : ""}$`,
      );
    const reglas = permitidos.map(aRegex);
    const fuera = [...cambios.keys()].filter(
      (a) => !a.startsWith("claude/") && !prohibido.includes(a) && !reglas.some((r) => r.test(a)),
    );
    if (fuera.length) fallas.push(`fuera de la columna Archivos de ${tareas.join(", ")}: ${fuera.join(", ")}`);
  } else {
    estado = "AVISO";
    detalle += " · sin --task: no se controló contra la fila de la TASK";
  }
  if (fallas.length) anotar("7. Diff", "FALLA", fallas.join("\n      "));
  else anotar("7. Diff", estado, detalle);
}

// ---------- 8. E2E ----------
if (!e2e) anotar("8. E2E (Playwright)", "PEND", "corre en la CI, o con --e2e");
else {
  pasoNpm("8. E2E (Playwright)", "e2e", (s) => {
    const m = s.match(/(\d+) passed/);
    numeros.e2e = m ? m[1] : "?";
    return m ? `${m[1]} pasan` : "";
  });
}

// ---------- informe ----------
for (const { paso, estado, detalle } of resultados)
  console.log(`${estado.padEnd(5)} ${paso}${detalle ? ` · ${detalle}` : ""}`);
const hayFalla = resultados.some((r) => r.estado === "FALLA");
const resumen = [
  `tipos ${numeros.tipos ?? "?"}`,
  `Biome ${numeros.lint ?? "?"}`,
  `Vitest ${numeros.tests ?? "?"}`,
  `build ${resultados.find((r) => r.paso.startsWith("4."))?.estado ?? "?"}`,
  `e2e ${e2e ? (numeros.e2e ?? "?") : "PEND"}`,
].join(", ");
console.log(
  `\nPara el historial: juez ${hayFalla ? "FALLA" : "OK"} (${resumen}) · ${tareas.join(", ") || "sin --task"} · contra ${ref ?? "sin commits"}`,
);
process.exit(hayFalla ? 1 : 0);
