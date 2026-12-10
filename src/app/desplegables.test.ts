// REQ-F1-10 · TST-F1-098 · TASK-D4-58
import { describe, expect, it } from "vitest";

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
