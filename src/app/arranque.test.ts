// REQ-F5-15 · REQ-F9-07 · TST-F5-031 · TST-F9-016 · TASK-D1-07
// PAR-62 (DES-D1-06): qué entra al JavaScript inicial. El build mete en el chunk de entrada todo lo que `main.tsx` alcanza
// por imports estáticos; lo que llega solo por `import()` va en su propio chunk. Este test recorre esos imports en el código
// fuente (sin depender del build) y falla si el arranque vuelve a arrastrar el catálogo de ejercicios o la pantalla del plan.
import { describe, expect, it } from "vitest";

const fuentes = import.meta.glob("/src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

/** Lo que no entra al arranque: el catálogo (255 ejercicios), sus textos y la pantalla del plan, que lo usa. */
const FUERA_DEL_ARRANQUE = [
  "/src/catalogo/biblioteca.ts",
  "/src/catalogo/bibliotecaCompleta.ts",
  "/src/catalogo/textosFicha.ts",
  "/src/app/rutasPlan.tsx",
] as const;

/** Especificadores de los imports y re-exports estáticos que traen valores: sin `import type`, `export type` ni `import()`. */
function importsEstaticos(texto: string): string[] {
  const salida: string[] = [];
  for (const m of texto.matchAll(/\b(?:import|export)\s+(type\s+)?[^"'();]*?\bfrom\s*["']([^"']+)["']/g)) {
    if (m[1] === undefined) salida.push(m[2] ?? "");
  }
  for (const m of texto.matchAll(/^\s*import\s*["']([^"']+)["']/gm)) salida.push(m[1] ?? "");
  return salida;
}

/** Archivo de src/ al que apunta un import relativo (con o sin extensión); `null` si es un paquete o no es TS. */
function resolver(desde: string, especificador: string, existe: (ruta: string) => boolean): string | null {
  if (!especificador.startsWith(".")) return null;
  const partes = desde.split("/").slice(0, -1);
  for (const parte of especificador.split("/")) {
    if (parte === "..") partes.pop();
    else if (parte !== ".") partes.push(parte);
  }
  const base = partes.join("/");
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find(existe) ?? null;
}

/** Cada módulo que se alcanza desde `entrada` por imports estáticos, con el módulo que lo trajo (para explicar la cadena). */
function alcanzables(entrada: string, leer: Readonly<Record<string, string>>): Map<string, string | null> {
  const existe = (ruta: string) => ruta in leer;
  const padre = new Map<string, string | null>([[entrada, null]]);
  const pendientes = [entrada];
  for (let actual = pendientes.pop(); actual !== undefined; actual = pendientes.pop()) {
    for (const esp of importsEstaticos(leer[actual] ?? "")) {
      const destino = resolver(actual, esp, existe);
      if (destino !== null && !padre.has(destino)) {
        padre.set(destino, actual);
        pendientes.push(destino);
      }
    }
  }
  return padre;
}

/** "main.tsx → rutas.tsx → …" hasta `destino`, para que la falla diga por dónde entra. */
function cadena(padre: ReadonlyMap<string, string | null>, destino: string): string {
  const pasos: string[] = [];
  for (let x: string | null | undefined = destino; x !== null && x !== undefined; x = padre.get(x))
    pasos.unshift(x.replace("/src/", ""));
  return pasos.join(" → ");
}

describe("JavaScript inicial sin el catálogo (PAR-62, TASK-D1-07)", () => {
  it("TST-F5-031 el arranque no alcanza el catálogo ni la pantalla del plan por imports estáticos", () => {
    const padre = alcanzables("/src/main.tsx", fuentes);
    // El recorrido funciona: llega a las rutas.
    expect(padre.has("/src/app/rutas.tsx")).toBe(true);
    const adentro = FUERA_DEL_ARRANQUE.filter((f) => padre.has(f)).map((f) => cadena(padre, f));
    expect(adentro).toEqual([]);
    // Las zonas sensibles sí entran, desde su módulo chico.
    expect(padre.has("/src/catalogo/zonas.ts")).toBe(true);
  });

  it("TST-F5-031 el plan se sigue cargando: las rutas lo piden con import() apenas carga la app", () => {
    const rutas = fuentes["/src/app/rutas.tsx"] ?? "";
    expect(rutas).toMatch(/^const rutasPlan = import\("\.\/rutasPlan"\);$/m);
    expect(importsEstaticos(rutas)).not.toContain("./rutasPlan");
  });

  it("TST-F5-031 el recorrido marca un import estático del catálogo y deja pasar los de tipos y los import()", () => {
    const leer = {
      "/src/main.tsx": `import "./ui/tema.css";\nimport { Rutas } from "./app/rutas";`,
      "/src/app/rutas.tsx": `import type { X } from "../catalogo/textosFicha";\nconst p = import("./rutasPlan");\nexport { y } from "../data/series";`,
      "/src/app/rutasPlan.tsx": `import { BIBLIOTECA } from "../catalogo/biblioteca";`,
      "/src/catalogo/textosFicha.ts": "",
      "/src/data/series.ts": `import {\n  zonasDeclaradas,\n} from "../catalogo/biblioteca";`,
      "/src/catalogo/biblioteca.ts": "",
    };
    const padre = alcanzables("/src/main.tsx", leer);
    expect(padre.has("/src/app/rutasPlan.tsx")).toBe(false);
    expect(padre.has("/src/catalogo/textosFicha.ts")).toBe(false);
    expect(cadena(padre, "/src/catalogo/biblioteca.ts")).toBe(
      "main.tsx → app/rutas.tsx → data/series.ts → catalogo/biblioteca.ts",
    );
  });
});
