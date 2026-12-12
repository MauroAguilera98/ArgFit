// REQ-F2-19 · TST-F2-066 · TST-F2-067 · TST-F2-069 · TASK-F2-18 · TASK-F2-20 · DES-F2-08
import { describe, expect, it } from "vitest";
import type { EjercicioBase } from "../domain/tipos";
import { BIBLIOTECA } from "./biblioteca";
import {
  ARCHIVOS_MAQUINAS,
  BARRAS,
  type Barra,
  EQUIPOS_DE_LA_GUIA,
  imagenDeMaquina,
  MAQUINAS,
  type Maquina,
} from "./maquinas";

/** Lo que no cierra entre la guía y la biblioteca; vacío si todo coincide (DES-F2-08). */
function problemas(
  maquinas: readonly Maquina[],
  biblioteca: readonly EjercicioBase[],
  archivos: readonly string[],
  barras: readonly Barra[] = BARRAS,
): string[] {
  const salida: string[] = [];
  const ids = new Set<string>();
  for (const b of barras) {
    if (ids.has(b.id)) salida.push(`${b.id}: repetida`);
    ids.add(b.id);
    if (!/^[a-z0-9-]+$/.test(b.id)) salida.push(`${b.id}: id con caracteres que no van en un archivo`);
    if (b.nombre.trim() === "" || b.peso.trim() === "" || b.comoReconocerla.trim() === "")
      salida.push(`${b.id}: le falta el nombre, el peso o cómo reconocerla`);
  }
  const enLaGuia = new Map<string, string>();
  for (const m of maquinas) {
    if (ids.has(m.id)) salida.push(`${m.id}: repetida`);
    ids.add(m.id);
    if (!/^[a-z0-9-]+$/.test(m.id)) salida.push(`${m.id}: id con caracteres que no van en un archivo`);
    if (m.nombre.trim() === "") salida.push(`${m.id}: sin nombre`);
    if (!EQUIPOS_DE_LA_GUIA.includes(m.equipo)) salida.push(`${m.id}: el equipo "${m.equipo}" no es de la guía`);
    if (m.ejercicios.length === 0) salida.push(`${m.id}: sin ejercicios`);
    for (const id of m.ejercicios) {
      const e = biblioteca.find((x) => x.id === id);
      if (e === undefined) salida.push(`${m.id}: ${id} no está en la biblioteca`);
      else if (e.equipo !== m.equipo)
        salida.push(`${m.id}: ${id} figura con el equipo "${e.equipo}", no "${m.equipo}"`);
      const otra = enLaGuia.get(id);
      if (otra !== undefined) salida.push(`${id}: está en ${otra} y en ${m.id}`);
      enLaGuia.set(id, m.id);
    }
  }
  for (const e of biblioteca)
    if (EQUIPOS_DE_LA_GUIA.includes(e.equipo) && !enLaGuia.has(e.id))
      salida.push(`${e.id} (${e.nombre}, ${e.equipo}): falta su máquina en la guía (src/catalogo/maquinas.ts)`);
  for (const ruta of archivos) {
    const id = /^\.\/maquinas\/([a-z0-9-]+)\.webp$/.exec(ruta)?.[1];
    if (id === undefined || !ids.has(id)) salida.push(`${ruta}: archivo sin máquina en la guía`);
  }
  return salida;
}

describe("guía de máquinas (REQ-F2-19, DES-F2-08)", () => {
  it("TST-F2-066 cada máquina usa un valor del filtro Equipo y sus ejercicios existen con ese equipo; todo ejercicio de máquina o polea está en la guía", () => {
    expect(MAQUINAS.length).toBeGreaterThan(0);
    expect(problemas(MAQUINAS, BIBLIOTECA, ARCHIVOS_MAQUINAS)).toEqual([]);
  });

  it("TST-F2-066 un ejercicio de máquina fuera de la guía, uno con otro equipo, uno inexistente o un archivo suelto hacen fallar el control (negativo)", () => {
    const prensa = BIBLIOTECA.find((e) => e.id === "EJ-006");
    if (prensa === undefined) throw new Error("falta EJ-006 en la biblioteca");
    const nueva: EjercicioBase = { ...prensa, id: "EJ-999", nombre: "Aducción en máquina" };
    expect(problemas(MAQUINAS, [...BIBLIOTECA, nueva], [])).toContain(
      "EJ-999 (Aducción en máquina, máquina): falta su máquina en la guía (src/catalogo/maquinas.ts)",
    );
    const malas: Maquina[] = [
      ...MAQUINAS,
      { id: "otra", nombre: "Otra", equipo: "máquina", ejercicios: ["EJ-001", "EJ-998", "EJ-006"] },
    ];
    expect(problemas(malas, BIBLIOTECA, ["./maquinas/no-existe.webp"])).toEqual(
      expect.arrayContaining([
        'otra: EJ-001 figura con el equipo "barra", no "máquina"',
        "otra: EJ-998 no está en la biblioteca",
        "EJ-006: está en prensa y en otra",
        "./maquinas/no-existe.webp: archivo sin máquina en la guía",
      ]),
    );
    expect(problemas([{ id: "barra", nombre: "Barra", equipo: "barra", ejercicios: ["EJ-001"] }], [], [])).toContain(
      'barra: el equipo "barra" no es de la guía',
    );
  });

  it("TST-F2-069 las barras tienen id de archivo propio, nombre, peso y cómo reconocerlas; una barra con el id de una máquina falla (negativo)", () => {
    expect(BARRAS.length).toBeGreaterThan(0);
    const choca: Barra = { id: "prensa", nombre: "Barra", peso: "20 kg", comoReconocerla: "Larga" };
    expect(problemas(MAQUINAS, BIBLIOTECA, [], [...BARRAS, choca])).toContain("prensa: repetida");
    expect(problemas(MAQUINAS, BIBLIOTECA, [`./maquinas/${BARRAS[0]?.id}.webp`])).toEqual([]);
    const vacia: Barra = { id: "barra-vacia", nombre: "Barra vacía", peso: " ", comoReconocerla: "Corta" };
    expect(problemas(MAQUINAS, BIBLIOTECA, [], [vacia])).toContain(
      "barra-vacia: le falta el nombre, el peso o cómo reconocerla",
    );
  });

  it("TST-F2-067 una máquina sin archivo no tiene imagen; con archivo, su dirección", () => {
    expect(imagenDeMaquina("prensa", {})).toBeUndefined();
    expect(imagenDeMaquina("prensa", { "./maquinas/prensa.webp": "/assets/prensa-123.webp" })).toBe(
      "/assets/prensa-123.webp",
    );
  });
});
