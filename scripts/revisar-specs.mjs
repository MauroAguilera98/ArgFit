#!/usr/bin/env node
// Control determinista de specs/ (reemplaza a revisar_spec_partida, revisar_test_plan, revisar_tareas
// y generar_trazabilidad de Infiltown). Node ≥ 18, sin dependencias.
//
// Uso (desde la raíz del repo):
//   node scripts/revisar-specs.mjs            control completo (cobertura incluida)
//   node scripts/revisar-specs.mjs --parcial  solo estructura: IDs, duplicados, referencias, ciclos (lo usa el hook)
//   node scripts/revisar-specs.mjs --matriz   control completo + escribe specs/trazabilidad.md
//
// Formato que entiende (ver .claude/rules/specs.md):
//   | PAR-01 | nombre | valor | unidad | por qué |
//   ### REQ-F1-01 · título · Must|Should|Could
//   #### TST-F1-001 · feliz|negativo|borde|riesgo        (debajo de su REQ, con Gherkin)
//   ## DES-F1-01 · título   + línea "Cubre: REQ-F1-01, REQ-F1-02"
//   | ID | Tarea | REQ | TST | DES | Depende de | P | Crítico | Archivos |   (en specs/tareas/)
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const TIPOS_TST = new Set(["feliz", "negativo", "borde", "riesgo"]);
const PRIORIDADES = new Set(["Must", "Should", "Could"]);

function listarMd(dir) {
  if (!existsSync(dir)) return [];
  const salida = [];
  for (const nombre of readdirSync(dir).sort()) {
    const ruta = path.join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida.push(...listarMd(ruta));
    else if (nombre.endsWith(".md")) salida.push(ruta);
  }
  return salida;
}

const celdas = (linea) =>
  linea
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

// "TST-F1-001 a 005, TST-F1-009" → [TST-F1-001 … TST-F1-005, TST-F1-009]
export function expandirLista(texto, prefijo) {
  const ids = [];
  const limpio = texto.replace(/`/g, "").trim();
  if (!limpio || /^[—–-]$/.test(limpio)) return ids;
  for (const parte of limpio.split(",")) {
    const p = parte.trim();
    if (!p) continue;
    const rango = p.match(new RegExp(`^(${prefijo}-[A-Z]\\d+-)(\\d+)\\s+a\\s+(?:${prefijo}-[A-Z]\\d+-)?(\\d+)$`));
    if (rango) {
      const [, base, desde, hasta] = rango;
      const ancho = desde.length;
      for (let n = Number(desde); n <= Number(hasta); n++) ids.push(base + String(n).padStart(ancho, "0"));
      continue;
    }
    ids.push(p);
  }
  return ids;
}

export function leerSpecs(raiz = process.cwd()) {
  const dirSpecs = path.join(raiz, "specs");
  const errores = [];
  const avisos = [];
  const par = new Map();
  const req = new Map(); // id → {archivo, prioridad, tsts: []}
  const tst = new Map(); // id → {archivo, req, tipo}
  const des = new Map(); // id → {archivo, cubre: []}
  const task = new Map(); // id → {archivo, req, tst, des, depende, p, critico, archivos}

  const definir = (mapa, id, valor, donde) => {
    if (mapa.has(id)) errores.push(`${id} duplicado: ${mapa.get(id).archivo} y ${donde}`);
    else mapa.set(id, valor);
  };

  for (const ruta of listarMd(dirSpecs)) {
    const archivo = path.relative(raiz, ruta).split(path.sep).join("/");
    if (archivo === "specs/trazabilidad.md") continue;
    const lineas = readFileSync(ruta, "utf8").split(/\r?\n/);
    let reqActual = null;
    let tstActual = null;
    let tstCuerpo = "";
    let desActual = null;
    let columnasTask = null;

    const cerrarTst = () => {
      if (tstActual && !(/\bCuando\b/i.test(tstCuerpo) && /\bEntonces\b/i.test(tstCuerpo)))
        errores.push(`${tstActual} (${archivo}): falta el Gherkin (Dado / Cuando / Entonces)`);
      tstActual = null;
      tstCuerpo = "";
    };
    const cerrarDes = () => {
      if (desActual && des.get(desActual)?.archivo === archivo && des.get(desActual).cubre.length === 0)
        errores.push(`${desActual} (${archivo}): falta la línea "Cubre: REQ-…"`);
      desActual = null;
    };

    lineas.forEach((linea, i) => {
      const donde = `${archivo}:${i + 1}`;
      const enc = linea.match(/^(#{1,6})\s/);
      if (enc) {
        cerrarTst();
        if (enc[1].length <= 2) cerrarDes();
      }

      let m = linea.match(/^###\s+(REQ-[A-Z]\d+-\d+)\b(.*)$/);
      if (m) {
        const prioridad = m[2]
          .split("·")
          .map((s) => s.trim())
          .find((s) => PRIORIDADES.has(s));
        if (!prioridad) errores.push(`${m[1]} (${donde}): falta la prioridad (· Must | Should | Could)`);
        definir(req, m[1], { archivo, prioridad: prioridad ?? "?", tsts: [] }, donde);
        reqActual = m[1];
        return;
      }
      m = linea.match(/^####\s+(TST-[A-Z]\d+-\d+)\s*·\s*([\wáéíóú]+)/);
      if (m) {
        if (!TIPOS_TST.has(m[2]))
          errores.push(`${m[1]} (${donde}): tipo "${m[2]}" (feliz | negativo | borde | riesgo)`);
        if (!reqActual) errores.push(`${m[1]} (${donde}): no está debajo de ningún REQ`);
        definir(tst, m[1], { archivo, req: reqActual, tipo: m[2] }, donde);
        if (reqActual && req.get(reqActual)?.archivo === archivo) req.get(reqActual).tsts.push(m[1]);
        tstActual = m[1];
        return;
      }
      if (/^#{3,4}\s+(REQ|TST)-/.test(linea)) {
        errores.push(`${donde}: encabezado de REQ o TST con formato inesperado: "${linea.slice(0, 60)}"`);
        return;
      }
      m = linea.match(/^##+\s+(DES-[A-Z]\d+-\d+)\b/);
      if (m) {
        cerrarDes();
        definir(des, m[1], { archivo, cubre: [] }, donde);
        desActual = m[1];
        return;
      }
      if (desActual && /^\s*\**Cubre\**:/i.test(linea)) {
        des.get(desActual)?.cubre.push(...(linea.match(/REQ-[A-Z]\d+-\d+/g) ?? []));
        return;
      }
      if (tstActual) tstCuerpo += `${linea}\n`;

      if (!linea.trim().startsWith("|")) {
        columnasTask = null;
        return;
      }
      const c = celdas(linea);
      if (/^PAR-\d+$/.test(c[0])) {
        definir(par, c[0], { archivo, nombre: c[1], valor: c[2] }, donde);
        return;
      }
      if (c[0] === "ID" && c.includes("Tarea")) {
        columnasTask = Object.fromEntries(c.map((nombre, idx) => [nombre, idx]));
        for (const col of ["REQ", "TST", "DES", "Depende de", "P", "Crítico", "Archivos"])
          if (!(col in columnasTask)) errores.push(`${donde}: a la tabla de tareas le falta la columna "${col}"`);
        return;
      }
      if (columnasTask && /^TASK-[A-Z]\d+-\d+$/.test(c[0])) {
        const col = (n) => c[columnasTask[n]] ?? "";
        const depende = col("Depende de");
        definir(
          task,
          c[0],
          {
            archivo,
            req: expandirLista(col("REQ"), "REQ"),
            tst: expandirLista(col("TST"), "TST"),
            des: expandirLista(col("DES"), "DES"),
            depende: /^pendiente/i.test(depende) ? [] : expandirLista(depende, "TASK"),
            p: col("P"),
            critico: col("Crítico").toLowerCase(),
            archivos: col("Archivos")
              .replace(/`/g, "")
              .split(",")
              .map((s) => s.trim())
              .filter((s) => s && !/^[—–-]$/.test(s)),
          },
          donde,
        );
      } else if (/^TASK-/.test(c[0])) {
        errores.push(
          `${donde}: fila de TASK fuera de una tabla con encabezado "| ID | Tarea | …" o con ID mal formado`,
        );
      }
    });
    cerrarTst();
    cerrarDes();
  }
  return { par, req, tst, des, task, errores, avisos };
}

function hayCiclo(task) {
  const estado = new Map();
  const visitar = (id, camino) => {
    if (estado.get(id) === "listo") return null;
    if (estado.get(id) === "visitando") return [...camino, id];
    estado.set(id, "visitando");
    for (const dep of task.get(id)?.depende ?? []) {
      const ciclo = task.has(dep) ? visitar(dep, [...camino, id]) : null;
      if (ciclo) return ciclo;
    }
    estado.set(id, "listo");
    return null;
  };
  for (const id of task.keys()) {
    const ciclo = visitar(id, []);
    if (ciclo) return ciclo;
  }
  return null;
}

export function revisar(specs, { parcial = false } = {}) {
  const { req, tst, des, task, errores, avisos } = specs;
  const feature = (id) => id.split("-")[1];

  for (const [id, d] of des)
    for (const r of d.cubre) if (!req.has(r)) errores.push(`${id} (${d.archivo}) cubre ${r}, que no existe`);

  for (const [id, t] of task) {
    for (const r of t.req) if (!req.has(r)) errores.push(`${id}: REQ inexistente ${r}`);
    for (const s of t.tst) if (!tst.has(s)) errores.push(`${id}: TST inexistente ${s}`);
    for (const d of t.des) if (!des.has(d)) errores.push(`${id}: DES inexistente ${d}`);
    for (const d of t.depende) if (!task.has(d)) errores.push(`${id}: depende de ${d}, que no existe`);
    if (!["sí", "si", "no"].includes(t.critico)) errores.push(`${id}: Crítico tiene que ser "sí" o "no"`);
    if (!["[P]", "—", "-", ""].includes(t.p)) errores.push(`${id}: P tiene que ser "[P]" o "—"`);
    if (t.p === "[P]" && t.depende.length) avisos.push(`${id}: marcada [P] pero depende de ${t.depende.join(", ")}`);
    if (t.archivos.length === 0) errores.push(`${id}: la columna Archivos está vacía`);
  }
  const ciclo = hayCiclo(task);
  if (ciclo) errores.push(`Ciclo de dependencias: ${ciclo.join(" → ")}`);

  if (parcial) return;

  for (const [id, r] of req) {
    const tipos = new Set(r.tsts.map((t) => tst.get(t)?.tipo));
    if (!tipos.has("feliz")) errores.push(`${id} (${r.archivo}): no tiene TST feliz`);
    if (!tipos.has("negativo")) errores.push(`${id} (${r.archivo}): no tiene TST negativo`);
  }
  for (const [id, t] of task) {
    if (t.req.length === 0) errores.push(`${id}: no cita ningún REQ (scope creep)`);
    if (t.tst.length === 0) errores.push(`${id}: no cita ningún TST`);
    for (const s of t.tst) {
      const dueño = tst.get(s)?.req;
      if (dueño && !t.req.includes(dueño)) errores.push(`${id}: ${s} prueba ${dueño}, que la TASK no nombra`);
    }
  }
  const featuresConTareas = new Set([...task.keys()].map(feature));
  const tstEnTask = new Set([...task.values()].flatMap((t) => t.tst));
  for (const [id, s] of tst)
    if (featuresConTareas.has(feature(id)) && !tstEnTask.has(id))
      errores.push(`${id} (${s.archivo}): ninguna TASK lo cubre`);

  const featuresConDiseno = new Set([...des.keys()].map(feature));
  const reqConDes = new Set([...des.values()].flatMap((d) => d.cubre));
  for (const id of req.keys())
    if (featuresConDiseno.has(feature(id)) && !reqConDes.has(id)) avisos.push(`${id}: ningún DES lo cubre`);
}

// ---------- TST citados por los tests del código ----------
// Un test cita un TST en su título: `it("TST-F1-001 …", …)`, `test(…)`, y en `it.each(tabla)("…", …)` o
// `test.each(tabla)(…)` también en las filas de la tabla. Se lee el archivo entero y no línea por línea, porque Biome
// parte en varias líneas las llamadas largas (TASK-D1-08): la tabla de un `it.each`, o el título que baja a la línea
// siguiente. Los textos ('…', "…", `…`) y los comentarios se saltean al buscar dónde cierra cada argumento.
const LLAMADA_TEST = /(?<![\w$.])(it|test)\s*(\.\s*each\s*)?\(/g;
const ID_TST = /TST-[A-Z]\d+-\d+/g;

/** Índice donde termina el texto o el comentario que empieza en `i`, o `i` si ahí no empieza ninguno. */
function saltarTextoOComentario(texto, i) {
  const c = texto[i];
  if (c === '"' || c === "'" || c === "`") {
    for (let j = i + 1; j < texto.length; j++) {
      if (texto[j] === "\\") j++;
      else if (texto[j] === c) return j;
    }
    return texto.length;
  }
  if (c === "/" && texto[i + 1] === "/") {
    const fin = texto.indexOf("\n", i);
    return fin < 0 ? texto.length : fin;
  }
  if (c === "/" && texto[i + 1] === "*") {
    const fin = texto.indexOf("*/", i + 2);
    return fin < 0 ? texto.length : fin + 1;
  }
  return i;
}

/**
 * Desde `i` (dentro de una lista de argumentos), el índice del primer carácter de `cortes` que queda fuera de
 * paréntesis, corchetes, llaves, textos y comentarios. Sin corte, el largo del texto.
 */
function hastaElCorte(texto, i, cortes) {
  let nivel = 0;
  for (let j = i; j < texto.length; j++) {
    const salto = saltarTextoOComentario(texto, j);
    if (salto !== j) {
      j = salto;
      continue;
    }
    const c = texto[j];
    if (nivel === 0 && cortes.includes(c)) return j;
    if (c === "(" || c === "[" || c === "{") nivel++;
    else if (c === ")" || c === "]" || c === "}") nivel--;
  }
  return texto.length;
}

/**
 * El mismo texto con las líneas comentadas (`// …` al principio de la línea) en blanco, así un test comentado no cuenta.
 * Solo esas: leer todo el archivo como JavaScript (expresiones regulares con comillas, por ejemplo) no hace falta acá.
 */
const sinLineasComentadas = (texto) => texto.replace(/^[ \t]*\/\/.*$/gm, "");

/** Los TST que citan los tests de un archivo, sin repetir, en el orden en que aparecen. Un test comentado no cuenta. */
export function tstsEnTests(codigo) {
  const texto = sinLineasComentadas(codigo);
  const ids = new Set();
  for (const m of texto.matchAll(LLAMADA_TEST)) {
    let i = m.index + m[0].length;
    let citado = "";
    if (m[2]) {
      // `it.each(tabla)`: la tabla, y después tiene que abrir la llamada con el título.
      const cierre = hastaElCorte(texto, i, ")");
      citado += texto.slice(i, cierre);
      const apertura = /^\s*\(/.exec(texto.slice(cierre + 1));
      if (apertura === null) continue;
      i = cierre + 1 + apertura[0].length;
    }
    citado += texto.slice(i, hastaElCorte(texto, i, ",)"));
    for (const id of citado.match(ID_TST) ?? []) ids.add(id);
  }
  return [...ids];
}

function testsEnCodigo(raiz) {
  const encontrados = new Map(); // TST → [archivo]
  const recorrer = (dir) => {
    if (!existsSync(dir)) return;
    for (const nombre of readdirSync(dir)) {
      if (nombre === "node_modules" || nombre.startsWith(".")) continue;
      const ruta = path.join(dir, nombre);
      if (statSync(ruta).isDirectory()) recorrer(ruta);
      else if (/\.(test|spec)\.[jt]sx?$/.test(nombre)) {
        const rel = path.relative(raiz, ruta).split(path.sep).join("/");
        for (const id of tstsEnTests(readFileSync(ruta, "utf8"))) {
          if (!encontrados.has(id)) encontrados.set(id, []);
          if (!encontrados.get(id).includes(rel)) encontrados.get(id).push(rel);
        }
      }
    }
  };
  recorrer(path.join(raiz, "src"));
  recorrer(path.join(raiz, "e2e"));
  return encontrados;
}

/**
 * Los que ya estaban así el 2026-12-22: reglas de cálculo cuyo resultado muestra la pantalla de otro requisito (la
 * sugerencia, la rutina armada, el personaje). No es para sumar uno nuevo: para eso va un test de pantalla.
 */
const REGLAS_SIN_PANTALLA = new Set(
  (
    "F2-02 F2-08 F4-01 F4-02 F4-07 F6-06 F6-07 F6-08 F6-09 F6-12 F6-15 F6-16 " +
    "F7-01 F7-02 F7-03 F7-04 F7-05 F7-06 F7-08 F8-07"
  )
    .split(" ")
    .map((id) => `REQ-${id}`),
);

/**
 * Requisitos obligatorios que ningún test prueba desde una pantalla (D154): todos sus tests viven en `src/data`,
 * `src/domain`, `src/catalogo` o `src/config`. Así se escapó REQ-F5-08: las funciones estaban probadas y ninguna pantalla
 * las usaba. Es un aviso, no una falla.
 */
export function mustSinPantalla(req, conTest) {
  const soloDeAdentro = (archivo) => /^src\/(data|domain|catalogo|config)\//.test(archivo);
  return [...req]
    .filter(([, r]) => r.prioridad === "Must")
    .map(([id, r]) => [id, r.tsts.flatMap((t) => conTest.get(t) ?? [])])
    .filter(([, archivos]) => archivos.length > 0 && archivos.every(soloDeAdentro))
    .map(([id]) => id);
}

function escribirMatriz(specs, raiz, conTest) {
  const { req, tst, des, task } = specs;
  const desDe = (r) => [...des].filter(([, d]) => d.cubre.includes(r)).map(([id]) => id);
  const taskDe = (r) => [...task].filter(([, t]) => t.req.includes(r)).map(([id]) => id);
  const taskDeTst = (s) => [...task].filter(([, t]) => t.tst.includes(s)).map(([id]) => id);
  const fila = (xs) => (xs.length ? xs.join(", ") : "—");
  const hoy = new Date().toISOString().slice(0, 10);
  const conTestCount = [...tst.keys()].filter((s) => conTest.has(s)).length;

  let md = `# Trazabilidad REQ → DES → TST → TASK\n\nGenerado por \`npm run specs:matriz\` el ${hoy}. No se edita a mano.\n\n`;
  md += `Totales: ${req.size} REQ · ${des.size} DES · ${tst.size} TST (${conTestCount} con test en el código) · ${task.size} TASK.\n\n`;
  md += "## Por requisito\n\n| REQ | Archivo | Prioridad | DES | TST | TASK |\n|---|---|---|---|---|---|\n";
  for (const [id, r] of req)
    md += `| ${id} | ${r.archivo} | ${r.prioridad} | ${fila(desDe(id))} | ${fila(r.tsts)} | ${fila(taskDe(id))} |\n`;
  md += "\n## Por TST\n\n| TST | REQ | Tipo | TASK | Test en el código |\n|---|---|---|---|---|\n";
  for (const [id, s] of tst)
    md += `| ${id} | ${s.req ?? "—"} | ${s.tipo} | ${fila(taskDeTst(id))} | ${fila(conTest.get(id) ?? [])} |\n`;
  writeFileSync(path.join(raiz, "specs", "trazabilidad.md"), md);
}

function main() {
  const args = process.argv.slice(2);
  const parcial = args.includes("--parcial");
  const matriz = args.includes("--matriz");
  const raiz = process.cwd();
  if (!existsSync(path.join(raiz, "specs"))) {
    console.log("specs: todavía no hay carpeta specs/ (nada que revisar)");
    return 0;
  }
  const specs = leerSpecs(raiz);
  revisar(specs, { parcial });
  const conTest = parcial ? new Map() : testsEnCodigo(raiz);
  for (const id of mustSinPantalla(specs.req, conTest))
    if (!REGLAS_SIN_PANTALLA.has(id))
      specs.avisos.push(`${id}: es Must y solo tiene tests de datos o de dominio: falta uno desde la pantalla`);
  for (const a of specs.avisos) console.log(`AVISO ${a}`);
  for (const e of specs.errores) console.log(`FALLA ${e}`);
  const resumen = `${specs.par.size} PAR · ${specs.req.size} REQ · ${specs.tst.size} TST · ${specs.des.size} DES · ${specs.task.size} TASK`;
  if (specs.errores.length) {
    console.log(`specs${parcial ? " (parcial)" : ""}: ${specs.errores.length} FALLA · ${resumen}`);
    return 1;
  }
  if (matriz) escribirMatriz(specs, raiz, conTest);
  console.log(
    `specs${parcial ? " (parcial)" : ""}: OK · ${resumen}${matriz ? " · matriz escrita en specs/trazabilidad.md" : ""}`,
  );
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exit(main());
