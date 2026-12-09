// REQ-F2-02 · REQ-F2-03 · TST-F2-003 · TST-F2-004 · TST-F2-026 · TST-F2-027 · TST-F2-028 · TST-F2-029 · TASK-F2-02 · TASK-F2-04 · TASK-F2-05 · TASK-D1-06
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import { alternativaPara, disponible, EN_MULTIUSO, marcaDeNivel, remoInvertidoSinBarra } from "./disponible";
import { NIVELES } from "./puedeEntrenar";
import type { EjercicioBase, Perfil } from "./tipos";

type P = Pick<Perfil, "lugar" | "equipo">;
const casaMancuernasBandas: P = { lugar: "casa", equipo: ["mancuernas", "bandas"] };
const EQUIPO_CASA = new Set(["mancuernas", "bandas", "peso corporal"]);

const ej = (id: string): EjercicioBase => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

describe("disponible (DES-F2-02)", () => {
  it("TST-F2-003 en casa con mancuernas y bandas, las alternativas del patrón tirón usan mancuernas, bandas o peso corporal", () => {
    const tirones = BIBLIOTECA.filter((e) => e.patron === "tirón" && disponible(e, casaMancuernasBandas));
    expect(tirones.length).toBeGreaterThan(0);
    for (const e of tirones) expect(EQUIPO_CASA.has(e.equipo)).toBe(true);
    // Las alternativas que propone la app para un tirón de gimnasio también lo cumplen.
    const alt = alternativaPara(ej("EJ-039"), ["lumbar"], casaMancuernasBandas, []);
    expect(alt).not.toBeNull();
    expect(alt === null || EQUIPO_CASA.has(alt.equipo)).toBe(true);
  });

  it("TST-F2-004 en casa con mancuernas y bandas no aparece barra, máquina, polea ni barra de dominadas", () => {
    const disponibles = BIBLIOTECA.filter((e) => disponible(e, casaMancuernasBandas));
    expect(disponibles.length).toBeGreaterThan(0);
    for (const e of disponibles) {
      expect(["barra", "máquina", "polea", "barra de dominadas"]).not.toContain(e.equipo);
      expect(e.lugar).toBe("gimnasio y casa");
    }
  });

  it("TST-F2-004 el peso corporal está siempre disponible, en casa sin equipo y en el gimnasio", () => {
    for (const lugar of ["casa", "gimnasio"]) {
      expect(disponible({ id: "EJ-X", lugar: "gimnasio y casa", equipo: "peso corporal" }, { lugar, equipo: [] })).toBe(
        true,
      );
    }
  });

  it("TST-F2-003 un ejercicio de gimnasio no está disponible en casa aunque el equipo coincida; el de la barra de dominadas sí con ella", () => {
    expect(
      disponible({ id: "EJ-X", lugar: "gimnasio", equipo: "mancuernas" }, { lugar: "casa", equipo: ["mancuernas"] }),
    ).toBe(false);
    expect(disponible(ej("EJ-044"), { lugar: "casa", equipo: ["barra de dominadas"] })).toBe(true);
    expect(disponible(ej("EJ-044"), { lugar: "casa", equipo: ["bandas"] })).toBe(false);
  });

  it("TST-F2-004 la alternativa respeta el equipo de casa y no propone un bloqueado ni uno de carga alta para la zona", () => {
    const base = alternativaPara(ej("EJ-032"), ["hombro"], casaMancuernasBandas, []);
    expect(base).not.toBeNull();
    const otra = alternativaPara(ej("EJ-032"), ["hombro"], casaMancuernasBandas, base === null ? [] : [base.id]);
    expect(otra?.id).not.toBe(base?.id);
    for (const a of [base, otra]) {
      expect(a?.cargaAltaPara ?? []).not.toContain("hombro");
      expect(a === null || disponible(a, casaMancuernasBandas)).toBe(true);
    }
  });
});

describe("remo invertido en casa (DES-F4-01)", () => {
  it("TST-F2-004 en casa sin barra de dominadas ninguna alternativa propone el remo invertido en barra baja", () => {
    const perfiles: P[] = [
      { lugar: "casa", equipo: [] },
      casaMancuernasBandas,
      { lugar: "casa", equipo: ["máquina multiuso"] },
    ];
    const zonasPosibles: (string | null)[] = [
      null,
      "lumbar",
      "hombro",
      "rodilla",
      "codo",
      "muñeca",
      "cuello",
      "cadera",
    ];
    for (const perfil of perfiles)
      for (const base of BIBLIOTECA)
        for (const zona of zonasPosibles) {
          const otra = alternativaPara(base, base.cargaAltaPara, perfil, [], zona);
          expect(otra?.id).not.toBe("EJ-065");
        }
    // Con la barra de dominadas o en el gimnasio la regla no lo excluye.
    const remo = ej("EJ-065");
    expect(remoInvertidoSinBarra(remo, { lugar: "casa", equipo: [] })).toBe(true);
    expect(remoInvertidoSinBarra(remo, { lugar: "casa", equipo: ["barra de dominadas"] })).toBe(false);
    expect(remoInvertidoSinBarra(remo, { lugar: "gimnasio", equipo: [] })).toBe(false);
  });
});

describe("máquina multiuso en casa (D65)", () => {
  const conMultiuso: P = { lugar: "casa", equipo: ["máquina multiuso"] };
  it("TST-F2-026 con la máquina multiuso aparecen los de polea y sus estaciones (jalón, press de pecho, curl femoral)", () => {
    for (const id of ["EJ-047", "EJ-042", "EJ-028", "EJ-011", "EJ-022"])
      expect(disponible(ej(id), conMultiuso)).toBe(true);
    expect(BIBLIOTECA.filter((e) => e.equipo === "polea").every((e) => disponible(e, conMultiuso))).toBe(true);
  });
  it("TST-F2-027 la prensa, las paralelas y la barra no se dan por incluidas, ni la polea sin la máquina", () => {
    for (const id of ["EJ-006", "EJ-032", "EJ-036", "EJ-063"]) expect(disponible(ej(id), conMultiuso)).toBe(false);
    expect(BIBLIOTECA.filter((e) => e.equipo === "barra").some((e) => disponible(e, conMultiuso))).toBe(false);
    expect(disponible(ej("EJ-047"), casaMancuernasBandas)).toBe(false);
  });
  it("TST-F2-026 con la máquina se suma exactamente lo de polea y EN_MULTIUSO, también junto con otro equipo", () => {
    const combinado: P = { lugar: "casa", equipo: ["mancuernas", "bandas", "máquina multiuso"] };
    for (const e of BIBLIOTECA) {
      const extra = e.equipo === "polea" || EN_MULTIUSO.includes(e.id);
      expect(disponible(e, conMultiuso)).toBe(e.equipo === "peso corporal" || extra);
      expect(disponible(e, combinado)).toBe(disponible(e, casaMancuernasBandas) || extra);
    }
  });
  it("TST-F2-026 las alternativas con solo la máquina multiuso quedan dentro de lo disponible", () => {
    for (const base of BIBLIOTECA) {
      const otra = alternativaPara(base, base.cargaAltaPara ?? [], conMultiuso, []);
      expect(otra === null || disponible(otra, conMultiuso)).toBe(true);
    }
  });
});

describe("marcaDeNivel (DES-F2-02, D76)", () => {
  const RANGO: Record<string, number> = { principiante: 0, intermedio: 1, avanzado: 2 };

  it("TST-F2-028 una principiante ve 'Intermedio' en amarillo y 'Avanzado' en rojo; una intermedia, 'Avanzado' en amarillo", () => {
    expect(marcaDeNivel("principiante", "intermedio")).toEqual({ texto: "Intermedio", tono: "amarillo" });
    expect(marcaDeNivel("principiante", "avanzado")).toEqual({ texto: "Avanzado", tono: "rojo" });
    expect(marcaDeNivel("intermedio", "avanzado")).toEqual({ texto: "Avanzado", tono: "amarillo" });
  });

  it("TST-F2-029 sin marca cuando el ejercicio es del nivel de la persona o de uno más bajo", () => {
    expect(marcaDeNivel("intermedio", "intermedio")).toBeNull();
    expect(marcaDeNivel("intermedio", "principiante")).toBeNull();
    expect(marcaDeNivel("principiante", "principiante")).toBeNull();
    for (const nivel of NIVELES) expect(marcaDeNivel("avanzado", nivel)).toBeNull();
  });

  it("TST-F2-028 en las 9 combinaciones hay marca solo si el ejercicio es de un nivel más alto, y su texto es ese nivel", () => {
    for (const persona of NIVELES) {
      for (const nivel of NIVELES) {
        const marca = marcaDeNivel(persona, nivel);
        const masAlto = (RANGO[nivel] ?? 0) > (RANGO[persona] ?? 0);
        expect(marca !== null).toBe(masAlto);
        if (marca !== null) expect(marca.texto.toLowerCase()).toBe(nivel);
      }
    }
  });

  it("TST-F2-028 alternativaPara no filtra por nivel: para un propio de piernas que carga el hombro puede dar uno intermedio", () => {
    // Un ejercicio propio no trae alternativas de ficha: sale la primera de su patrón sin carga alta para la zona.
    const propio = { id: "propio-1", patron: "piernas", alternativas: {}, cargaAltaPara: ["hombro"] };
    const alt = alternativaPara(propio, ["hombro"], { lugar: "gimnasio", equipo: [] }, []);
    expect(alt).not.toBeNull();
    expect(alt?.nivel).toBe("intermedio");
    expect(alt?.cargaAltaPara).not.toContain("hombro");
    expect(alt === null ? null : marcaDeNivel("principiante", alt.nivel)).toEqual({
      texto: "Intermedio",
      tono: "amarillo",
    });
  });
});
