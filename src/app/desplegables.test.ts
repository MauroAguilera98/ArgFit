// REQ-F1-10 · TST-F1-098 · TASK-D4-58 · TST-F1-099 · TST-F1-100 · TASK-D4-72 · DES-D4-49
import { describe, expect, it } from "vitest";
import css from "../ui/tema.css?raw";

// DES-D4-41: todo plegable arranca cerrado. Se controla leyendo cada `<details` de src/ (sin los tests): no puede llevar
// `open` fijo ni en `true`, y ningún JSX pasa la opción `abierta` suelta (la que abría la referencia del ejercicio).
const fuentes = import.meta.glob("/src/**/*.tsx", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

/** `open={expresión}` controlado por estado: solo estos, y su `useState` inicial tiene que ser `false`. */
const CONTROLADOS: readonly { archivo: string; estado: string }[] = [
  { archivo: "/src/features/plan/PanelEjercicios.tsx", estado: "elegidosAbierto" },
];

/** Las etiquetas `<details …>` de un texto: se recorre con la cuenta de llaves porque un `>` puede ir dentro de `{…}`. */
function etiquetasDetails(texto: string): string[] {
  const salida: string[] = [];
  for (const m of texto.matchAll(/<details\b/g)) {
    let prof = 0;
    let i = m.index + m[0].length;
    for (; i < texto.length; i++) {
      const c = texto[i];
      if (c === "{") prof++;
      else if (c === "}") prof--;
      else if (c === ">" && prof === 0) break;
    }
    salida.push(texto.slice(m.index, i + 1));
  }
  return salida;
}

/** Cada falla: archivo y etiqueta. */
function plegablesAbiertos(fuentesPorArchivo: Record<string, string>): string[] {
  const salida: string[] = [];
  for (const [archivo, texto] of Object.entries(fuentesPorArchivo)) {
    if (archivo.endsWith(".test.tsx")) continue;
    for (const etiqueta of etiquetasDetails(texto)) {
      const open = /\bopen\b(\s*=\s*(\{[\s\S]*\}|"[^"]*"))?/.exec(etiqueta);
      if (open === null) continue;
      const valor = open[2];
      const controlado = CONTROLADOS.some(
        (c) => c.archivo === archivo && valor !== undefined && valor.includes(c.estado),
      );
      if (!controlado) salida.push(`${archivo}: ${etiqueta.replace(/\s+/g, " ")}`);
    }
    for (const m of texto.matchAll(/\sabierta\s*\/?>/g)) {
      salida.push(
        `${archivo}: prop abierta suelta cerca de "${texto.slice(Math.max(0, m.index - 40), m.index + m[0].length)}"`,
      );
    }
  }
  return salida;
}

describe("plegables que arrancan cerrados (REQ-F1-10, DES-D4-41)", () => {
  it("TST-F1-098 ningún <details> lleva open fijo ni se pasa la opción abierta suelta", () => {
    expect(Object.keys(fuentes).length).toBeGreaterThan(50);
    expect(plegablesAbiertos(fuentes)).toEqual([]);
  });

  it("TST-F1-098 un plegable controlado por estado arranca con ese estado en false", () => {
    for (const c of CONTROLADOS) {
      const texto = fuentes[c.archivo] ?? "";
      expect(texto, c.archivo).toMatch(new RegExp(`const \\[${c.estado}, \\w+\\] = useState\\(false\\)`));
    }
  });

  it("TST-F1-098 un <details open> y una prop abierta suelta se detectan (borde rechazado)", () => {
    const falsa = {
      "/src/x/A.tsx": "<details open>\n</details>",
      "/src/x/B.tsx": "<details open={true} className='a'>",
      "/src/x/C.tsx": '<Referencia id="EJ-1" nombre="x" abierta />',
      "/src/x/D.tsx": "<details className='a'><summary>x</summary></details>",
    };
    const fallas = plegablesAbiertos(falsa);
    expect(fallas).toHaveLength(3);
    expect(fallas.some((f) => f.startsWith("/src/x/D.tsx"))).toBe(false);
  });
});

// DES-D4-49: un plegable que explica algo puntual lleva `ayuda` (signo de pregunta en un círculo); uno que muestra
// contenido sigue con la flecha. Todo `<summary` de src/ pertenece a una de las dos listas: uno nuevo obliga a elegir.
const EXPLICAN: readonly RegExp[] = [
  /^Cómo se hace$/,
  /^¿Qué es el RIR\?$/,
  /^¿De dónde sale tu XP\?$/,
  /^¿De dónde salen tus atributos\?$/,
  /^Qué significa cada rango$/,
  /^¿Qué es la semana de descarga\?$/,
];
const MUESTRAN: readonly RegExp[] = [
  /Ver la sesión/,
  /Ver todos los ejercicios/,
  /Semanas anteriores/,
  /^Ya elegidos/,
  /^Cambiar ejercicio$/,
  /^Detalle para reportar$/,
  /^Fuentes y límites$/,
  /^Créditos de las ilustraciones$/,
];

type Resumen = { archivo: string; clases: string; texto: string };

/** Cada `<summary …>…</summary>` de src/ (sin tests): sus clases y su texto sin etiquetas. */
function resumenes(fuentesPorArchivo: Record<string, string>): Resumen[] {
  const salida: Resumen[] = [];
  for (const [archivo, texto] of Object.entries(fuentesPorArchivo)) {
    if (archivo.endsWith(".test.tsx")) continue;
    for (const m of texto.matchAll(/<summary\b([^>]*)>([\s\S]*?)<\/summary>/g)) {
      const clases = /className="([^"]*)"/.exec(m[1] ?? "")?.[1] ?? "";
      const interior = (m[2] ?? "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      salida.push({ archivo, clases, texto: interior });
    }
  }
  return salida;
}

const tiene = (r: Resumen, clase: string) => r.clases.split(/\s+/).includes(clase);
const enLista = (lista: readonly RegExp[], r: Resumen) => lista.some((re) => re.test(r.texto));

describe("plegables que explican y plegables que muestran (REQ-F1-10, DES-D4-49)", () => {
  const todos = resumenes(fuentes);

  it("TST-F1-099 cada plegable de explicación lleva desplegable y ayuda", () => {
    const explican = todos.filter((r) => enLista(EXPLICAN, r));
    expect(explican).toHaveLength(EXPLICAN.length); // uno por texto: si aparece otro igual, se suma a la lista a propósito
    for (const r of explican) {
      expect(tiene(r, "desplegable"), `${r.archivo}: ${r.texto}`).toBe(true);
      expect(tiene(r, "ayuda"), `${r.archivo}: ${r.texto}`).toBe(true);
    }
  });

  it("TST-F1-100 ningún plegable de contenido lleva ayuda", () => {
    const muestran = todos.filter((r) => enLista(MUESTRAN, r));
    expect(muestran.length).toBeGreaterThanOrEqual(MUESTRAN.length);
    for (const r of muestran) expect(tiene(r, "ayuda"), `${r.archivo}: ${r.texto}`).toBe(false);
  });

  it("TST-F1-100 todo <summary> de src/ está en la lista de explicación o en la de contenido, y en una sola", () => {
    expect(todos.length).toBeGreaterThan(10);
    const sinLista = todos.filter((r) => !enLista(EXPLICAN, r) && !enLista(MUESTRAN, r));
    expect(sinLista.map((r) => `${r.archivo}: ${r.texto}`)).toEqual([]);
    const enAmbas = todos.filter((r) => enLista(EXPLICAN, r) && enLista(MUESTRAN, r));
    expect(enAmbas).toEqual([]);
  });

  it("TST-F1-100 un summary nuevo fuera de las listas y uno de contenido con ayuda se detectan (borde rechazado)", () => {
    const falsa = {
      "/src/x/A.tsx": '<summary className="desplegable">Algo nuevo</summary>',
      "/src/x/B.tsx": '<summary className="desplegable ayuda">Ver la sesión</summary>',
    };
    const rs = resumenes(falsa);
    expect(rs).toHaveLength(2);
    expect(rs.filter((r) => !enLista(EXPLICAN, r) && !enLista(MUESTRAN, r)).map((r) => r.texto)).toEqual([
      "Algo nuevo",
    ]);
    expect(rs.filter((r) => enLista(MUESTRAN, r) && tiene(r, "ayuda"))).toHaveLength(1);
  });

  it("TST-F1-099 la hoja dibuja el círculo con el signo en ::before, sin flecha, y el abierto se ve distinto", () => {
    const antes = /summary\.desplegable\.ayuda::before\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(antes).toMatch(/content:\s*"\?"/);
    expect(antes).toMatch(/width:\s*22px/);
    expect(antes).toMatch(/height:\s*22px/);
    expect(antes).toMatch(/border-radius:\s*50%/);
    expect(antes).toMatch(/border:[^;]*var\(--acento\)/);
    expect(antes).toMatch(/color:\s*var\(--acento\)/);
    expect(antes).toMatch(/flex:\s*none/);
    const despues = /summary\.desplegable\.ayuda::after\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(despues).toMatch(/content:\s*none/);
    const abierto = /details\[open\]\s*>\s*summary\.desplegable\.ayuda::before\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(abierto).toMatch(/background:\s*var\(--acento\)/);
    expect(abierto).toMatch(/color:\s*var\(--sobre-acento\)/);
  });

  it("TST-F1-099 el signo no se lee por lector de pantalla (texto alternativo vacío) y sin colores sueltos", () => {
    const antes = /summary\.desplegable\.ayuda::before\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(css).toMatch(/summary\.desplegable\.ayuda::before\s*\{\s*content:\s*"\?"\s*\/\s*"";/);
    expect(antes).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });
});
