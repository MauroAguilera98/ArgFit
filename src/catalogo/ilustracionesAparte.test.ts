// REQ-F2-14 · TST-F2-036 · TASK-D4-27 · DES-D4-27
import { describe, expect, it } from "vitest";
import config from "../../vite.config.ts?raw";
import { BIBLIOTECA } from "./biblioteca";
import { ILUSTRACIONES } from "./ilustraciones";
import { BASICOS, OTRAS } from "./ilustracionesAbiertas";
import { APARTE, PESO_APARTE_KB, RUTAS_APARTE, rutaAparte } from "./ilustracionesAparte";

const crudo = (patron: Record<string, unknown>) => patron as Record<string, string>;
const SVG = crudo(
  import.meta.glob("../../public/ilustraciones/*.svg", { query: "?raw", import: "default", eager: true }),
);
const LICENCIA = crudo(
  import.meta.glob("../../public/ilustraciones/LICENCIA.md", { query: "?raw", import: "default", eager: true }),
);
const archivo = (ruta: string) => SVG[`../../public${ruta}`];

describe("ilustraciones que se descargan aparte (REQ-F2-14, DES-D4-27)", () => {
  it("TST-F2-036 cada ejercicio del catálogo existe, tiene sus dos archivos y no repite una ilustración incluida ni una propia", () => {
    expect(Object.keys(APARTE).length).toBeGreaterThan(0);
    for (const [id, a] of Object.entries(APARTE)) {
      expect(
        BIBLIOTECA.some((e) => e.id === id),
        `${id} no está en la biblioteca`,
      ).toBe(true);
      expect(BASICOS[id] ?? OTRAS[id], `${id} ya tiene ilustración incluida`).toBeUndefined();
      expect(ILUSTRACIONES[id], `${id} ya tiene ilustración propia`).toBeUndefined();
      expect(a.origen.trim()).not.toBe("");
      expect(archivo(rutaAparte(id, "inicio")), `${id} sin inicio`).toBeDefined();
      expect(archivo(rutaAparte(id, "final")), `${id} sin final`).toBeDefined();
    }
    // Ningún archivo suelto: todo lo publicado está en la lista que se descarga.
    expect(
      Object.keys(SVG)
        .map((ruta) => ruta.replace("../../public", ""))
        .sort(),
    ).toEqual([...RUTAS_APARTE].sort());
  });

  it("TST-F2-036 las direcciones son fijas, del mismo origen y sin parámetros", () => {
    for (const ruta of RUTAS_APARTE) expect(ruta).toMatch(/^\/ilustraciones\/EJ-\d{3}-(inicio|final)\.svg$/);
  });

  it("TST-F2-036 cada archivo es una sola silueta con el crédito, sin código ni referencias externas", () => {
    for (const [ruta, svg] of Object.entries(SVG)) {
      expect(svg, ruta).toMatch(
        /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 512 512"><title>EJ-\d{3} (inicio|final) · Everkinetic y Bryl Lim · CC BY-SA 4\.0<\/title><path fill-rule="evenodd" d="[-\d\sA-Za-z.]+"\/><\/svg>\n$/,
      );
    }
    const licencia = Object.values(LICENCIA)[0] ?? "";
    for (const dato of ["CC BY-SA 4.0", "Everkinetic", "Bryl Lim", "Cambios hechos"]) expect(licencia).toContain(dato);
  });

  it("TST-F2-036 el peso que dice el botón es el de los archivos, y quedan fuera del precache", () => {
    const bytes = Object.values(SVG).reduce((suma, t) => suma + new TextEncoder().encode(t).length, 0);
    expect(Math.round(bytes / 1024)).toBe(PESO_APARTE_KB);
    expect(config).toContain('globIgnores: ["ilustraciones/**"]');
  });
});
