// REQ-F2-18 · TST-F2-090 · TASK-D4-85
// REQ-F2-14 · REQ-F2-18 · TST-F2-036 · TST-F2-055 · TASK-D4-27 · TASK-D4-59 · TASK-D4-80 · DES-D4-27 · DES-D4-42
import { describe, expect, it } from "vitest";
import config from "../../vite.config.ts?raw";
import { BIBLIOTECA } from "./biblioteca";
import { ilustracionDe } from "./ilustraciones";
import {
  IDS_APARTE,
  PESO_APARTE_KB,
  RUTAS_APARTE,
  rutaAparte,
  SIN_NUEVA_TODAVIA,
  VERSION_ILUSTRACION,
} from "./ilustracionesAparte";
import { NUEVAS_INCLUIDAS } from "./ilustracionesNuevas";

// Cada WebP como dirección de datos (`?inline`): de ahí salen su tamaño y su encabezado reales.
const datos = (patron: Record<string, unknown>) => patron as Record<string, string>;
const PUBLICAS = datos(
  import.meta.glob("../../public/ilustraciones/*", { query: "?inline", import: "default", eager: true }),
);
const INCLUIDAS = datos(import.meta.glob("./nuevas/*", { query: "?inline", import: "default", eager: true }));

const bytesDe = (uri: string) => Uint8Array.from(atob(uri.slice(uri.indexOf(",") + 1)), (c) => c.charCodeAt(0));
const esWebp = (b: Uint8Array) =>
  new TextDecoder().decode(b.slice(0, 4)) === "RIFF" && new TextDecoder().decode(b.slice(8, 12)) === "WEBP";
const archivo = (ruta: string) => PUBLICAS[`../../public${ruta}`];

describe("ilustraciones nuevas que se descargan aparte (REQ-F2-14, REQ-F2-18, DES-D4-42)", () => {
  it("TST-F2-055 entre las incluidas (14), las de la descarga (241) y las que faltan (2, D156) están los 257 ejercicios de la biblioteca, sin repetir ninguno", () => {
    const incluidas = Object.keys(NUEVAS_INCLUIDAS);
    expect(incluidas).toHaveLength(14);
    expect(IDS_APARTE).toHaveLength(241);
    expect(SIN_NUEVA_TODAVIA).toEqual(["EJ-256", "EJ-257"]);
    const todas = [...incluidas, ...IDS_APARTE, ...SIN_NUEVA_TODAVIA];
    expect(new Set(todas).size).toBe(todas.length);
    expect(todas.sort()).toEqual(BIBLIOTECA.map((e) => e.id).sort());
    expect(BIBLIOTECA).toHaveLength(257);
  });

  it("TST-F2-055 los que todavía no tienen ilustración nueva muestran su dibujo de contorno", () => {
    for (const id of SIN_NUEVA_TODAVIA) expect(ilustracionDe(id), id).toBeDefined();
  });

  it("TST-F2-036 cada ejercicio de la descarga tiene su archivo, con una sola dirección fija del mismo origen y sin parámetros", () => {
    for (const id of IDS_APARTE) {
      expect(archivo(rutaAparte(id)), `${id} sin archivo`).toBeDefined();
      expect(rutaAparte(id)).toMatch(/^\/ilustraciones\/EJ-\d{3}(-\d+)?\.webp$/);
    }
    expect(RUTAS_APARTE).toHaveLength(IDS_APARTE.length);
    // Ningún archivo suelto: todo lo publicado está en la lista que se descarga.
    expect(
      Object.keys(PUBLICAS)
        .map((ruta) => ruta.replace("../../public", ""))
        .sort(),
    ).toEqual([...RUTAS_APARTE].sort());
  });

  it("TST-F2-090 las 8 rehechas tras publicarse tienen otro archivo, así quien ya había bajado el paquete recibe la nueva", () => {
    expect(Object.keys(VERSION_ILUSTRACION)).toEqual(
      ["174", "183", "216", "217", "218", "219", "222", "240"].map((n) => `EJ-${n}`),
    );
    for (const [id, version] of Object.entries(VERSION_ILUSTRACION)) {
      expect(version).toBeGreaterThanOrEqual(2);
      expect(rutaAparte(id)).toBe(`/ilustraciones/${id}-${version}.webp`);
    }
    expect(rutaAparte("EJ-001")).toBe("/ilustraciones/EJ-001.webp");
  });

  it("TST-F2-055 cada archivo, incluido o de la descarga, es una imagen WebP y ninguno pasa de 40 KB", () => {
    const todos = [...Object.entries(PUBLICAS), ...Object.entries(INCLUIDAS)];
    expect(todos).toHaveLength(255);
    for (const [ruta, uri] of todos) {
      const bytes = bytesDe(uri);
      expect(esWebp(bytes), `${ruta} no es WebP`).toBe(true);
      expect(bytes.length, `${ruta} pesa ${bytes.length} bytes`).toBeLessThanOrEqual(40 * 1024);
    }
  });

  it("TST-F2-055 el peso que dice el recuadro es el de los archivos, y quedan fuera del precache", () => {
    const bytes = Object.values(PUBLICAS).reduce((suma, uri) => suma + bytesDe(uri).length, 0);
    expect(Math.round(bytes / 1024)).toBe(PESO_APARTE_KB);
    expect(config).toContain('globIgnores: ["ilustraciones/**"]');
  });
});
