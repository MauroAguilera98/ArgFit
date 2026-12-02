// REQ-F9-07 · TST-F9-016 · TASK-D1-01
import { describe, expect, it } from "vitest";

// DES-D1-02: reglas de dependencia entre carpetas, controladas leyendo los `import` de todo src/ (tests incluidos).
const fuentes = import.meta.glob("/src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

const CARPETAS_PROHIBIDAS_PARA_DOMAIN = ["data", "features", "app", "ui"];

/** Especificadores de `import … from "x"`, `import "x"`, `export … from "x"` e `import("x")`. */
function especificadores(texto: string): string[] {
  const salida: string[] = [];
  for (const m of texto.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g)) salida.push(m[1] ?? "");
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

/** Imports de `archivo` que rompen las reglas de DES-D1-02. */
function violaciones(archivo: string, texto: string): string[] {
  const carpeta = carpetaDe(archivo);
  const rotas: string[] = [];
  for (const esp of especificadores(texto)) {
    const destino = resolver(archivo, esp);
    const carpetaDestino = destino === null ? undefined : carpetaDe(destino);
    if (
      carpeta === "domain" &&
      carpetaDestino !== undefined &&
      CARPETAS_PROHIBIDAS_PARA_DOMAIN.includes(carpetaDestino)
    ) {
      rotas.push(`${archivo} importa ${esp}: domain/ no puede importar de ${carpetaDestino}/`);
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

    const desdeFeatures = (texto: string) => violaciones("/src/features/sesion/Sesion.tsx", texto);
    expect(desdeFeatures(`import Dexie from "dexie";`)).toHaveLength(1);
    expect(desdeFeatures(`import { liveQuery } from "dexie";`)).toHaveLength(1);
    expect(
      desdeFeatures(`import { guardarSerie } from "../../data/series";\nimport { xpTotal } from "../../domain/xp";`),
    ).toEqual([]);
    // data/ sí puede usar Dexie y domain/:
    expect(
      violaciones("/src/data/db.ts", `import Dexie from "dexie";\nimport type { Serie } from "../domain/tipos";`),
    ).toEqual([]);
  });

  it("TST-F9-016 src/domain/ no importa nada de data/, features/, app/ ni ui/", () => {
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
});
