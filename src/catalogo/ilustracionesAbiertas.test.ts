// REQ-F2-13 · REQ-F2-18 · TST-F2-033 · TST-F2-055 · TASK-D4-25 · TASK-D4-26 · TASK-D4-59 · DES-D4-26 · DES-D4-42 · REQ-F3-01 · REQ-F3-02 · TST-F3-045 · TASK-D4-76 · DES-D4-52
import { describe, expect, it } from "vitest";
import { gruposDeEjercicio } from "../domain/gruposMusculares";
import { BIBLIOTECA } from "./biblioteca";
import { CREDITO_ABIERTAS, FUENTES_ABIERTAS } from "./creditosAbiertas";
import { BASICOS, BASICOS_POR_GRUPO, ilustracionAbiertaDe, OTRAS } from "./ilustracionesAbiertas";

const crudo = (patron: Record<string, unknown>) => patron as Record<string, string>;
const SVG = crudo(import.meta.glob("./abiertas/*.svg", { query: "?raw", import: "default", eager: true }));
const PROPIAS = crudo(
  import.meta.glob(["./figura.ts", "./ilustraciones.ts", "../ui/figura/*.{ts,tsx}", "!../ui/figura/*.test.{ts,tsx}"], {
    query: "?raw",
    import: "default",
    eager: true,
  }),
);
// D136: las ilustraciones nuevas incluidas (14 WebP) cuentan para PAR-72. Se miden como dirección de datos (`?inline`).
const NUEVAS = crudo(import.meta.glob("./nuevas/*.webp", { query: "?inline", import: "default", eager: true }));
// D137 (DES-D4-52): las 6 guías de los tests con ilustración nueva también cuentan.
const GUIAS = crudo(import.meta.glob("./guias-nuevas/*.webp", { query: "?inline", import: "default", eager: true }));
const bytesDatos = (uris: Record<string, string>) =>
  Object.values(uris).reduce((suma, uri) => suma + Math.floor(((uri.length - uri.indexOf(",") - 1) * 3) / 4), 0);
const bytesNuevas = () => bytesDatos(NUEVAS);
const bytesGuias = () => bytesDatos(GUIAS);
const LICENCIA = crudo(import.meta.glob("./abiertas/LICENCIA.md", { query: "?raw", import: "default", eager: true }));

const bytes = (textos: Record<string, string>) =>
  Object.values(textos).reduce((suma, t) => suma + new TextEncoder().encode(t).length, 0);

/** Motivos por los que un conjunto de básicos no puede entrar (lo que controla TST-F2-033). */
function problemas(
  basicos: typeof BASICOS,
  archivos: Record<string, string>,
  tope: number,
  otras: typeof OTRAS = OTRAS,
): string[] {
  const salida: string[] = [];
  const porGrupo = new Map<string, number>();
  for (const [id, b] of Object.entries(basicos)) {
    porGrupo.set(b.grupo, (porGrupo.get(b.grupo) ?? 0) + 1);
    const ejercicio = BIBLIOTECA.find((e) => e.id === id);
    if (ejercicio === undefined) {
      salida.push(`${id}: no está en la biblioteca`);
      continue;
    }
    const grupos = gruposDeEjercicio(ejercicio);
    if (grupos.principal !== b.grupo && !grupos.secundarios.includes(b.grupo))
      salida.push(`${id}: no trabaja ${b.grupo}`);
    const posiciones = b.cuadros.length === 1 ? ["inicio"] : ["inicio", "final"];
    for (const posicion of posiciones)
      if (archivos[`./abiertas/${id}-${posicion}.svg`] === undefined)
        salida.push(`${id}: falta la posición ${posicion}`);
    if (b.origen.trim() === "") salida.push(`${id}: sin origen`);
  }
  for (const [id, o] of Object.entries(otras)) {
    if (basicos[id] !== undefined) salida.push(`${id}: está en básicos y en otras`);
    if (BIBLIOTECA.find((e) => e.id === id)?.tipo !== "fuerza")
      salida.push(`${id}: no es un ejercicio de fuerza de la biblioteca`);
    for (const posicion of o.cuadros.length === 1 ? ["inicio"] : ["inicio", "final"])
      if (archivos[`./abiertas/${id}-${posicion}.svg`] === undefined)
        salida.push(`${id}: falta la posición ${posicion}`);
    if (o.origen.trim() === "") salida.push(`${id}: sin origen`);
  }
  for (const [grupo, n] of porGrupo) if (n > BASICOS_POR_GRUPO) salida.push(`${grupo}: ${n} básicos, el tope es 3`);
  for (const ruta of Object.keys(archivos)) {
    const id = ruta.match(/(EJ-\d{3})-(?:inicio|final)\.svg$/)?.[1];
    if (id === undefined || (basicos[id] === undefined && otras[id] === undefined))
      salida.push(`${ruta}: archivo sin ejercicio en el catálogo`);
  }
  const total = bytes(archivos) + bytes(PROPIAS) + bytesNuevas() + bytesGuias();
  if (total > tope) salida.push(`peso: ${total} bytes, el tope de PAR-72 es ${tope}`);
  return salida;
}

// PAR-72 (D137): 1,7 MB = 1.700 KB.
const PAR_72 = 1700 * 1024;

describe("ilustraciones de fuente abierta (REQ-F2-13, DES-D4-26)", () => {
  it("TST-F2-033 los básicos incluidos pasan los controles: grupo, tope de 3, archivos y peso de PAR-72", () => {
    expect(Object.keys(BASICOS).length).toBeGreaterThan(0);
    expect(problemas(BASICOS, SVG, PAR_72)).toEqual([]);
  });

  it("TST-F2-033 un cuarto básico en un grupo, una posición sin archivo o un origen vacío hacen fallar el control (negativo)", () => {
    const cuarto = {
      ...BASICOS,
      "EJ-026": { grupo: "Pecho", origen: "dumbbell-bench-press", cuadros: [1] },
    } as typeof BASICOS;
    expect(problemas(cuarto, SVG, PAR_72)).toEqual(
      expect.arrayContaining(["Pecho: 4 básicos, el tope es 3", "EJ-026: falta la posición inicio"]),
    );
    const sinOrigen = { ...BASICOS, "EJ-025": { grupo: "Pecho", origen: " ", cuadros: [1, 3] } } as typeof BASICOS;
    expect(problemas(sinOrigen, SVG, PAR_72)).toContain("EJ-025: sin origen");
    const otroGrupo = {
      ...BASICOS,
      "EJ-025": { grupo: "Core", origen: "bench-press", cuadros: [1, 3] },
    } as typeof BASICOS;
    expect(problemas(otroGrupo, SVG, PAR_72)).toContain("EJ-025: no trabaja Core");
  });

  it("TST-F2-033 las demás ilustraciones incluidas (D99) también se controlan: en la biblioteca, con sus archivos y sin repetir (negativo)", () => {
    expect(Object.keys(OTRAS).length).toBeGreaterThan(0);
    const mala = {
      ...OTRAS,
      "EJ-999": { origen: "x", cuadros: [1, 3] },
      "EJ-025": { origen: "bench-press", cuadros: [1, 3] },
    } as typeof OTRAS;
    expect(problemas(BASICOS, SVG, PAR_72, mala)).toEqual(
      expect.arrayContaining([
        "EJ-999: no es un ejercicio de fuerza de la biblioteca",
        "EJ-999: falta la posición inicio",
        "EJ-025: está en básicos y en otras",
      ]),
    );
    // Un archivo que no está en ninguna de las dos listas se nombra.
    expect(problemas(BASICOS, SVG, PAR_72, {})).toContain(
      "./abiertas/EJ-002-inicio.svg: archivo sin ejercicio en el catálogo",
    );
  });

  it("TST-F2-033 pasar el tope de peso de PAR-72 hace fallar el control (negativo)", () => {
    expect(problemas(BASICOS, SVG, 1024).some((p) => p.startsWith("peso: "))).toBe(true);
  });

  it("TST-F2-055 la suma de PAR-72 incluye las 14 ilustraciones nuevas (D136): sin ellas el control pasa con menos peso", () => {
    expect(Object.keys(NUEVAS)).toHaveLength(14);
    const sinNuevas = bytes(SVG) + bytes(PROPIAS) + bytesGuias();
    const con = sinNuevas + bytesNuevas();
    expect(bytesNuevas()).toBeGreaterThan(200 * 1024);
    expect(con).toBeLessThanOrEqual(PAR_72);
    // Un tope justo por debajo de la suma con las nuevas hace fallar el control: ellas cuentan.
    expect(problemas(BASICOS, SVG, con - 1).some((p) => p.startsWith("peso: "))).toBe(true);
    expect(problemas(BASICOS, SVG, sinNuevas).some((p) => p.startsWith("peso: "))).toBe(true);
  });

  it("TST-F3-045 la suma de PAR-72 incluye las 6 guías de los tests con ilustración nueva (D137) y entra en 1.700 KB", () => {
    expect(Object.keys(GUIAS)).toHaveLength(6);
    const sinGuias = bytes(SVG) + bytes(PROPIAS) + bytesNuevas();
    const con = sinGuias + bytesGuias();
    expect(bytesGuias()).toBeGreaterThan(50 * 1024);
    expect(con).toBeLessThanOrEqual(PAR_72);
    // Un tope justo por debajo de la suma con las guías hace fallar el control: ellas cuentan.
    expect(problemas(BASICOS, SVG, con - 1).some((p) => p.startsWith("peso: "))).toBe(true);
    expect(problemas(BASICOS, SVG, sinGuias).some((p) => p.startsWith("peso: "))).toBe(true);
  });

  it("TST-F2-033 cada archivo es una sola silueta con su crédito, sin color propio, sin código ni referencias a otros archivos", () => {
    for (const [ruta, texto] of Object.entries(SVG)) {
      expect(texto, ruta).toMatch(
        /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 512 512"><title>EJ-\d{3} (?:inicio|final) · Everkinetic y Bryl Lim · CC BY-SA 4\.0<\/title><path fill-rule="evenodd" d="[a-zA-Z0-9 .-]+"\/><\/svg>\n$/,
      );
    }
  });

  it("TST-F2-033 el crédito nombra autores y licencia, y la carpeta lleva su LICENCIA con los cambios", () => {
    expect(CREDITO_ABIERTAS).toBe("Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0");
    expect(FUENTES_ABIERTAS.autores.map((a) => a.nombre)).toEqual(["Everkinetic", "Bryl Lim (Workout Guide)"]);
    const licencia = Object.values(LICENCIA)[0] ?? "";
    for (const dato of ["CC BY-SA 4.0", "creativecommons.org/licenses/by-sa/4.0", "Everkinetic", "Bryl Lim", "Cambios"])
      expect(licencia).toContain(dato);
  });

  it("TST-F2-033 un ejercicio fuera del catálogo no tiene ilustración de fuente abierta, y los de las dos listas sí", () => {
    expect(ilustracionAbiertaDe("EJ-004")).toBeUndefined();
    expect(ilustracionAbiertaDe("EJ-002")?.final).toBeDefined();
    expect(ilustracionAbiertaDe("EJ-025")?.final).toBeDefined();
    expect(ilustracionAbiertaDe("EJ-058")?.final).toBeUndefined();
  });
});
