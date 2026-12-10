// REQ-F9-07 · TST-F9-016 · TASK-D1-01
import { describe, expect, it } from "vitest";

// DES-D1-02: reglas de dependencia entre carpetas, controladas leyendo los `import` de todo src/ (tests incluidos).
const fuentes = import.meta.glob("/src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

/**
 * DES-D1-02: de qué carpetas puede importar cada capa. Ninguna importa de una capa de arriba. `config/` es una hoja;
 * `domain/` y `catalogo/` son la base y se leen entre sí, pero `catalogo/` toma de `domain/` solo tipos.
 */
const PUEDE_IMPORTAR: Readonly<Record<string, readonly string[]>> = {
  config: [],
  domain: ["catalogo"],
  catalogo: ["domain"],
  data: ["domain", "catalogo", "config"],
  ui: ["domain", "catalogo", "config"],
  features: ["ui", "data", "domain", "catalogo", "config"],
  app: ["features", "ui", "data", "domain", "catalogo", "config"],
};

/** Especificadores de `import … from "x"`, `import "x"`, `export … from "x"` e `import("x")`. */
function especificadores(texto: string): string[] {
  const salida: string[] = [];
  for (const m of texto.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g)) salida.push(m[1] ?? "");
  return salida;
}

/** Especificadores de los `import … from "x"` que traen valores (todos menos los `import type`). */
function especificadoresDeValores(texto: string): string[] {
  const salida: string[] = [];
  for (const m of texto.matchAll(/\bimport\s+(type\s+)?[^"';]*?\bfrom\s*["']([^"']+)["']/g)) {
    if (m[1] === undefined) salida.push(m[2] ?? "");
  }
  return salida;
}

/** Ruta absoluta (`/src/…`) a la que apunta un import relativo; `null` si es un paquete. */
function resolver(desde: string, especificador: string): string | null {
  if (!especificador.startsWith(".")) return null;
  const partes = desde.split("/").slice(0, -1);
  for (const parte of especificador.split("/")) {
    if (parte === "..") partes.pop();
    else if (parte !== ".") partes.push(parte);
  }
  return partes.join("/");
}

const sinExtension = (ruta: string): string => ruta.replace(/\.(?:tsx?|m?js)$/, "");
const carpetaDe = (ruta: string): string | undefined => ruta.split("/")[2]; // "/src/<carpeta>/…"
const esCapa = (carpeta: string | undefined): carpeta is string => carpeta !== undefined && carpeta in PUEDE_IMPORTAR;

/** Capa de src/ a la que apunta `esp` desde `archivo`; `undefined` si es un paquete o no es una capa. */
function capaDestino(archivo: string, esp: string): string | undefined {
  const destino = resolver(archivo, esp);
  if (destino === null || !destino.startsWith("/src/")) return undefined;
  const carpeta = carpetaDe(destino);
  return esCapa(carpeta) ? carpeta : undefined;
}

/** Imports de `archivo` que rompen las reglas de DES-D1-02. */
function violaciones(archivo: string, texto: string): string[] {
  const carpeta = carpetaDe(archivo);
  const permitidas = esCapa(carpeta) ? PUEDE_IMPORTAR[carpeta] : undefined;
  const rotas: string[] = [];
  for (const esp of especificadores(texto)) {
    const destino = resolver(archivo, esp);
    const carpetaDestino = capaDestino(archivo, esp);
    if (
      permitidas !== undefined &&
      carpetaDestino !== undefined &&
      carpetaDestino !== carpeta &&
      !permitidas.includes(carpetaDestino)
    ) {
      rotas.push(`${archivo} importa ${esp}: ${carpeta}/ no puede importar de ${carpetaDestino}/`);
    }
    if (carpeta === "features" && (esp === "dexie" || esp.startsWith("dexie/"))) {
      rotas.push(`${archivo} importa ${esp}: features/ lee y escribe solo a través de data/`);
    }
    // `data/db` expone la instancia de la base: con ella una feature se salta `escribir()`. Solo se usan
    // los módulos de data/ que exportan funciones (series, sesiones, exportar…).
    if (
      carpeta === "features" &&
      destino !== null &&
      (sinExtension(destino) === "/src/data/db" || destino.startsWith("/src/data/db/"))
    ) {
      rotas.push(`${archivo} importa ${esp}: features/ no puede usar la instancia de la base, solo funciones de data/`);
    }
  }
  // Un valor de domain/ dentro de catalogo/ cerraría un ciclo, porque domain/ sí lee el catálogo.
  if (carpeta === "catalogo" && !/\.test\.tsx?$/.test(archivo)) {
    for (const esp of especificadoresDeValores(texto)) {
      if (capaDestino(archivo, esp) === "domain") {
        rotas.push(`${archivo} importa ${esp}: catalogo/ toma de domain/ solo tipos (import type)`);
      }
    }
  }
  return rotas;
}

describe("reglas de dependencia (DES-D1-02)", () => {
  it("TST-F9-016 el detector marca los imports prohibidos y deja pasar los permitidos", () => {
    const desdeDomain = (texto: string) => violaciones("/src/domain/xp.ts", texto);
    expect(desdeDomain(`import { db } from "../data/db";`)).toHaveLength(1);
    expect(desdeDomain(`import { Rutas } from "../app/rutas";`)).toHaveLength(1);
    expect(desdeDomain(`export * from "../features/sesion/algo";`)).toHaveLength(1);
    expect(desdeDomain(`const m = await import("../ui/Boton");`)).toHaveLength(1);
    expect(desdeDomain(`import type { Serie } from "./tipos";\nimport { diaLogico } from "./tiempo";`)).toEqual([]);
    expect(desdeDomain(`import "../data";`)).toHaveLength(1);
    expect(desdeDomain(`import { VERSION_APP } from "../config/version";`)).toHaveLength(1);
    expect(desdeDomain(`import { BIBLIOTECA } from "../catalogo/biblioteca";`)).toEqual([]);

    const desdeFeatures = (texto: string) => violaciones("/src/features/sesion/Sesion.tsx", texto);
    expect(desdeFeatures(`import Dexie from "dexie";`)).toHaveLength(1);
    expect(desdeFeatures(`import { liveQuery } from "dexie";`)).toHaveLength(1);
    expect(
      desdeFeatures(`import { guardarSerie } from "../../data/series";\nimport { xpTotal } from "../../domain/xp";`),
    ).toEqual([]);
    expect(desdeFeatures(`import { URL_REPORTE } from "../../app/version";`)).toHaveLength(1);
    expect(desdeFeatures(`import { URL_REPORTE } from "../../config/version";`)).toEqual([]);

    // data/ sí puede usar Dexie y domain/, pero no una pantalla:
    const desdeData = (texto: string) => violaciones("/src/data/db.ts", texto);
    expect(desdeData(`import Dexie from "dexie";\nimport type { Serie } from "../domain/tipos";`)).toEqual([]);
    expect(desdeData(`import { MisDatos } from "../features/datos/MisDatos";`)).toHaveLength(1);

    const desdeUi = (texto: string) => violaciones("/src/ui/Grafico.tsx", texto);
    expect(desdeUi(`import type { Filtros } from "../features/biblioteca/buscar";`)).toHaveLength(1);
    expect(desdeUi(`import { VERSION_APP } from "../app/version";`)).toHaveLength(1);
    expect(desdeUi(`import { semanaDe } from "../domain/tiempo";`)).toEqual([]);

    const desdeCatalogo = (texto: string) => violaciones("/src/catalogo/guias.ts", texto);
    expect(desdeCatalogo(`import { APOYO } from "../ui/figura/esqueleto";`)).toHaveLength(1);
    expect(desdeCatalogo(`import type { Ejercicio } from "../domain/tipos";`)).toEqual([]);
    expect(desdeCatalogo(`import { armarSemana } from "../domain/plan";`)).toHaveLength(1);
    const testDeCatalogo = `import { armarSemana } from "../domain/plan";`;
    expect(violaciones("/src/catalogo/guias.test.ts", testDeCatalogo)).toEqual([]);

    const desdeConfig = (texto: string) => violaciones("/src/config/version.ts", texto);
    expect(desdeConfig(`import { BIBLIOTECA } from "../catalogo/biblioteca";`)).toHaveLength(1);
    // app/ arma todo: puede importar de cualquier capa.
    expect(violaciones("/src/app/rutas.tsx", `import { Inicio } from "../features/inicio/Inicio";`)).toEqual([]);
  });

  it("TST-F9-016 src/domain/ no importa nada de data/, features/, app/, ui/ ni config/", () => {
    const archivos = Object.keys(fuentes).filter((a) => carpetaDe(a) === "domain");
    expect(archivos.length).toBeGreaterThan(0);
    const rotas = archivos.flatMap((a) => violaciones(a, fuentes[a] ?? ""));
    expect(rotas).toEqual([]);
  });

  it("TST-F9-016 src/features/ no importa Dexie directo ni la instancia de data/db", () => {
    const rotas = Object.keys(fuentes)
      .filter((a) => carpetaDe(a) === "features")
      .flatMap((a) => violaciones(a, fuentes[a] ?? ""));
    expect(rotas).toEqual([]);
  });

  it("TST-F9-016 cada capa de src/ importa solo de las capas que DES-D1-02 le permite", () => {
    const archivos = Object.keys(fuentes).filter((a) => esCapa(carpetaDe(a)));
    expect(new Set(archivos.map(carpetaDe))).toEqual(new Set(Object.keys(PUEDE_IMPORTAR)));
    const rotas = archivos.flatMap((a) => violaciones(a, fuentes[a] ?? ""));
    expect(rotas).toEqual([]);
  });
});
