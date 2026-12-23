// REQ-F5-27 · TST-F5-114 · TST-F5-122 · TASK-F5-25
// REQ-F2-01 · REQ-F2-03 · REQ-F2-08 · REQ-F2-09 · TST-F2-001 · TST-F2-002 · TST-F2-005 · TST-F2-006 · TST-F2-007 · TST-F2-017 · TST-F2-018 · TST-F2-019 · TST-F2-020 · TASK-F2-01 · TASK-F2-11 · REQ-F1-17 · TST-F1-058 · TASK-F1-08 · TASK-D1-06 · TST-F2-044 · TST-F2-045 · TST-F2-046 · TASK-F2-14
// REQ-F2-03 · TST-F2-089 · TASK-F2-30
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20
import { afterEach, describe, expect, it, vi } from "vitest";
import { alternativaPara, disponible } from "../domain/disponible";
import type { Ejercicio, Perfil } from "../domain/tipos";
import {
  ALTERNATIVAS_PAR43,
  BIBLIOTECA,
  controlarBiblioteca,
  dosMancuernas,
  ejercicioPorId,
  estaRetirado,
  nombreDe,
  PATRONES_FUERZA,
  UNILATERALES,
  unilateral,
  ZONAS_CARGA,
} from "./biblioteca";
import { BIBLIOTECA_COMPLETA } from "./bibliotecaCompleta";
import historicos from "./ids-historicos.json";
import { RETIRADOS } from "./retirados";
import { TEXTOS_FICHA } from "./textosFicha";

const perfil = (parcial: Partial<Pick<Perfil, "lugar" | "equipo">> = {}): Pick<Perfil, "lugar" | "equipo"> => ({
  lugar: "gimnasio",
  equipo: [],
  ...parcial,
});
// DES-D1-06: el ejercicio completo (con pasos, errores y cuándo parar), para que el control vea también los textos.
const ej = (id: string): Ejercicio => {
  const e = BIBLIOTECA_COMPLETA.find((x) => x.id === id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

afterEach(() => vi.unstubAllGlobals());

describe("la ficha de cada ejercicio (DES-F2-01)", () => {
  it("TST-F2-001 los ejercicios tienen todos los campos y 'zonas que carga' nunca está vacío (vale lista vacía = ninguna)", () => {
    expect(controlarBiblioteca(BIBLIOTECA_COMPLETA)).toEqual([]);
    for (const e of BIBLIOTECA) {
      expect(Array.isArray(e.cargaAltaPara)).toBe(true);
      expect(e.cargaAltaPara.every((z) => (ZONAS_CARGA as readonly string[]).includes(z))).toBe(true);
    }
  });

  it("TST-F2-001 los ejercicios nuevos de D117 llevan sus zonas de carga alta (elevación a una pierna: tobillo; flexiones en pica: hombro, codo y muñeca)", () => {
    expect(ejercicioPorId("EJ-163")?.cargaAltaPara).toEqual(["tobillo"]);
    expect(ejercicioPorId("EJ-165")?.cargaAltaPara).toEqual(["hombro", "codo", "muñeca"]);
    for (const id of ["EJ-164", "EJ-166", "EJ-167"]) expect(ejercicioPorId(id)?.cargaAltaPara).toEqual([]);
  });

  it("TST-F2-001 pasos de 1 a 5, errores de 0 a 3 y cuándo parar menciona dolor de 4 o más y punzante", () => {
    expect(BIBLIOTECA_COMPLETA).toHaveLength(BIBLIOTECA.length);
    for (const e of BIBLIOTECA_COMPLETA) {
      expect(e.pasos.length).toBeGreaterThanOrEqual(1);
      expect(e.pasos.length).toBeLessThanOrEqual(5);
      expect(e.errores.length).toBeLessThanOrEqual(3);
      expect(e.cuandoParar).toMatch(/\b4\b/);
      expect(e.cuandoParar).toMatch(/punzante/i);
    }
  });

  it("TST-F2-001 los ids de las alternativas existen y no son el propio ejercicio ni de carga alta para esa zona", () => {
    const ids = new Set(BIBLIOTECA.map((e) => e.id));
    for (const e of BIBLIOTECA) {
      for (const z of e.cargaAltaPara) expect(e.alternativas[z]?.length ?? 0).toBeGreaterThan(0);
      for (const [zona, alts] of Object.entries(e.alternativas)) {
        for (const a of alts) {
          expect(ids.has(a)).toBe(true);
          expect(a).not.toBe(e.id);
          expect(ej(a).cargaAltaPara).not.toContain(zona);
        }
      }
    }
  });

  it("TST-F2-002 un ejercicio al que le falta el campo de zonas hace fallar el control y lo nombra", () => {
    const { cargaAltaPara: _quitado, ...sinZonas } = ej("EJ-015");
    const problemas = controlarBiblioteca([...BIBLIOTECA_COMPLETA.filter((e) => e.id !== "EJ-015"), sinZonas]);
    expect(problemas.some((p) => p.includes("EJ-015") && p.includes("cargaAltaPara"))).toBe(true);
  });

  it("TST-F2-002 el control también ve pasos de más, cuándo parar sin umbral e ids repetidos", () => {
    const base = ej("EJ-003");
    const malo = { ...base, pasos: ["a", "b", "c", "d", "e", "f"], cuandoParar: "Pará si te cansás." };
    const problemas = controlarBiblioteca([malo, base]);
    expect(problemas.some((p) => p.includes("pasos"))).toBe(true);
    expect(problemas.some((p) => p.includes("cuandoParar"))).toBe(true);
    expect(problemas.some((p) => p.includes("repetido"))).toBe(true);
  });
});

describe("ids que no se reutilizan (REQ-F2-09)", () => {
  it("TST-F2-020 sin ids repetidos, ninguno está en retirados y ninguno del histórico desapareció sin retirarse", () => {
    const ids = BIBLIOTECA.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id in RETIRADOS).toBe(false);
    for (const id of historicos.ids) expect(ids.includes(id) || id in RETIRADOS).toBe(true);
  });

  it("TST-F2-019 un renombre se ve en todo el historial: el registro guarda solo el id", () => {
    const sesiones = Array.from({ length: 20 }, (_, i) => ({ id: `S${i}`, ejercicioId: "EJ-043", carga: 0, reps: 10 }));
    const renombrada = BIBLIOTECA.map((e) => (e.id === "EJ-043" ? { ...e, nombre: "Remo sentado con banda" } : e));
    for (const s of sesiones) {
      expect(nombreDe(s.ejercicioId, [], renombrada)).toBe("Remo sentado con banda");
      expect(nombreDe(s.ejercicioId)).toBe("Remo con banda");
    }
    // El renombre no toca los datos del registro.
    expect(sesiones.every((s) => s.carga === 0 && s.reps === 10)).toBe(true);
  });

  it("TST-F2-020 un ejercicio retirado se ve con su último nombre y marca, y no se puede sumar a una rutina nueva", () => {
    const retirados = { "EJ-043": "Remo con banda" };
    const sinEl = BIBLIOTECA.filter((e) => e.id !== "EJ-043");
    expect(nombreDe("EJ-043", [], sinEl, retirados)).toBe("Remo con banda");
    expect(estaRetirado("EJ-043", retirados)).toBe(true);
    expect(estaRetirado("EJ-043")).toBe(false);
    expect(
      controlarBiblioteca(BIBLIOTECA_COMPLETA, retirados).some((p) => p.includes("EJ-043") && p.includes("retirado")),
    ).toBe(true);
  });

  it("TST-F2-020 el nombre de un ejercicio propio se busca después de la biblioteca y los retirados", () => {
    expect(nombreDe("P-1", [{ id: "P-1", nombre: "Remo Hammer" }])).toBe("Remo Hammer");
    expect(nombreDe("P-2", [{ id: "P-1", nombre: "Remo Hammer" }])).toBeUndefined();
  });
});

describe("alternativas (REQ-F2-03)", () => {
  it("TST-F2-005 gimnasio con lumbar: la alternativa del peso muerto es de bisagra, sin carga alta lumbar (hip thrust con barra)", () => {
    const alt = alternativaPara(ej("EJ-015"), ["lumbar"], perfil(), []);
    expect(alt).not.toBeNull();
    expect(alt?.patron).toBe("bisagra de cadera");
    expect(alt?.cargaAltaPara).not.toContain("lumbar");
    expect(alt?.id).toBe("EJ-018");
  });

  it("TST-F2-006 gimnasio con lumbar y rodilla: la alternativa de la sentadilla trasera no es la búlgara, no carga ninguna de las dos y la prensa está entre las opciones de rodilla", () => {
    const alt = alternativaPara(ej("EJ-001"), ["lumbar", "rodilla"], perfil(), []);
    expect(alt).not.toBeNull();
    expect(alt?.id).not.toBe("EJ-007");
    expect(alt?.cargaAltaPara.some((z) => ["lumbar", "rodilla"].includes(z))).toBe(false);
    // PAR-43: la primera de lumbar es el hip thrust, pero es de bisagra y no se ofrece (TASK-F2-14); la prensa (piernas,
    // cuádriceps) es la primera de lumbar del mismo patrón y músculo, y también la primera de rodilla.
    expect(alt?.id).toBe("EJ-006");
    expect(ej("EJ-001").alternativas.rodilla?.[0]).toBe("EJ-006");
  });

  it("TST-F2-006 la zona del dolor recién reportada también se evita y un bloqueado no se propone", () => {
    const sinPrensa = alternativaPara(ej("EJ-001"), ["lumbar"], perfil(), ["EJ-006"], "rodilla");
    expect(sinPrensa).not.toBeNull();
    expect(sinPrensa?.id).not.toBe("EJ-006");
    expect(sinPrensa?.cargaAltaPara).not.toContain("rodilla");
    expect(sinPrensa?.cargaAltaPara).not.toContain("lumbar");
  });

  it("TST-F2-006 sin ninguna alternativa devuelve null", () => {
    const todos = BIBLIOTECA.filter((e) => e.patron === "core").map((e) => e.id);
    expect(alternativaPara(ej("EJ-058"), [], perfil(), todos)).toBeNull();
  });

  it("TST-F2-007 para cada lugar, equipo en casa, patrón y zona hay al menos 1 ejercicio disponible sin carga alta para esa zona", () => {
    const equipos = ["mancuernas", "bandas", "barra de dominadas"];
    const combinaciones: Pick<Perfil, "lugar" | "equipo">[] = [{ lugar: "gimnasio", equipo: [] }];
    for (let m = 1; m < 8; m++) {
      combinaciones.push({ lugar: "casa", equipo: equipos.filter((_, i) => (m >> i) & 1) });
    }
    expect(combinaciones).toHaveLength(8);
    const faltan: string[] = [];
    for (const p of combinaciones) {
      for (const patron of PATRONES_FUERZA) {
        for (const zona of ZONAS_CARGA) {
          const hay = BIBLIOTECA.some(
            (e) => e.tipo === "fuerza" && e.patron === patron && disponible(e, p) && !e.cargaAltaPara.includes(zona),
          );
          if (!hay) faltan.push(`${p.lugar} ${p.equipo.join("+")} ${patron} ${zona}`);
        }
      }
    }
    expect(faltan).toEqual([]);
  });

  it("TST-F2-007 cada ejercicio de carga alta tiene alternativa para cada zona que carga, en todas las combinaciones de zonas (2⁸ = 256, con codo y muñeca separadas)", () => {
    const sin: string[] = [];
    for (const e of BIBLIOTECA.filter((x) => x.cargaAltaPara.length > 0 && x.tipo === "fuerza")) {
      for (let m = 0; m < 1 << ZONAS_CARGA.length; m++) {
        const zonas: string[] = ZONAS_CARGA.filter((_, i) => (m >> i) & 1);
        if (!e.cargaAltaPara.some((z) => zonas.includes(z))) continue;
        for (const lugar of [
          { lugar: "gimnasio", equipo: [] as string[] },
          { lugar: "casa", equipo: [] as string[] },
        ]) {
          if (!disponible(e, lugar)) continue;
          if (alternativaPara(e, zonas, lugar, []) === null) sin.push(`${e.id} ${lugar.lugar} ${zonas.join("+")}`);
        }
      }
    }
    expect(sin).toEqual([]);
  });
});

describe("alternativas de PAR-43 (aprobado por Mauro)", () => {
  // Tabla escrita a mano desde PAR-43, con los ids de la biblioteca, en el orden en que PAR-43 las lista.
  const PAR43: Record<string, string[]> = {
    // hip thrust (con barra y con mancuerna), prensa, sentadilla goblet, remo con apoyo en el pecho, press sentado con respaldo
    lumbar: ["EJ-018", "EJ-019", "EJ-006", "EJ-003", "EJ-040", "EJ-035"],
    // press sentado con respaldo con mancuernas, jalón al pecho, sentadilla goblet, prensa
    cervical: ["EJ-035", "EJ-047", "EJ-003", "EJ-006"],
    // press con mancuernas agarre neutro, flexiones con agarre neutro, jalón al pecho agarre neutro, remo con apoyo en el pecho
    hombro: ["EJ-026", "EJ-030", "EJ-048", "EJ-040"],
    // extensión de tríceps en polea con cuerda, curl martillo, press con agarre neutro, sentadilla goblet
    // (D113: la lista de "codo y muñeca" pasa idéntica a cada una de las dos zonas)
    codo: ["EJ-056", "EJ-054", "EJ-026", "EJ-003"],
    muñeca: ["EJ-056", "EJ-054", "EJ-026", "EJ-003"],
    // puente de glúteos, prensa, abducción en máquina, peso muerto rumano con mancuernas
    cadera: ["EJ-020", "EJ-006", "EJ-014", "EJ-017"],
    // prensa con rodilla hasta 90°, sentadilla a cajón, hip thrust, peso muerto rumano
    rodilla: ["EJ-006", "EJ-004", "EJ-018", "EJ-019", "EJ-017"],
    // elevación de talones sentado, prensa, hip thrust, bicicleta fija
    tobillo: ["EJ-013", "EJ-006", "EJ-018", "EJ-019", "EJ-063"],
  };

  it("TST-F2-005 cada ejercicio de carga alta propone primero las alternativas que PAR-43 lista para su zona, en ese orden", () => {
    for (const e of BIBLIOTECA.filter((x) => x.cargaAltaPara.length > 0)) {
      for (const zona of e.cargaAltaPara) {
        const esperado = (PAR43[zona] ?? []).filter((id) => id !== e.id && !ej(id).cargaAltaPara.includes(zona));
        expect(e.alternativas[zona]?.slice(0, esperado.length), `${e.id} ${zona}`).toEqual(esperado);
      }
    }
  });

  it("TST-F2-005 casos concretos: el press banca con hombro va a las de PAR-43 (incluidos el jalón neutro y el remo con apoyo, sin el press sentado) y el curl martillo es solo de codo", () => {
    const hombro = ej("EJ-025").alternativas.hombro ?? [];
    expect(hombro.slice(0, 4)).toEqual(["EJ-026", "EJ-030", "EJ-048", "EJ-040"]);
    expect(hombro).not.toContain("EJ-035");
    for (const e of BIBLIOTECA) {
      for (const [zona, alts] of Object.entries(e.alternativas)) {
        if (alts.includes("EJ-054")) expect(["codo", "muñeca"], e.id).toContain(zona);
      }
    }
    expect(ej("EJ-052").alternativas.codo?.[0]).toBe("EJ-056");
    expect(ej("EJ-052").alternativas.muñeca?.[0]).toBe("EJ-056");
    expect(ej("EJ-012").alternativas.tobillo?.slice(0, 2)).toEqual(["EJ-013", "EJ-006"]);
    expect(ej("EJ-011").alternativas.rodilla?.slice(0, 2)).toEqual(["EJ-006", "EJ-004"]);
  });

  it("TST-F2-007 en las 256 combinaciones de zonas, y con cada zona de dolor, ninguna salida de alternativaPara carga alta para las zonas a evitar", () => {
    const perfiles = [
      { lugar: "gimnasio", equipo: [] as string[] },
      { lugar: "casa", equipo: ["mancuernas", "bandas", "barra de dominadas"] },
      { lugar: "casa", equipo: [] as string[] },
    ];
    for (const e of BIBLIOTECA.filter((x) => x.cargaAltaPara.length > 0)) {
      for (let m = 0; m < 1 << ZONAS_CARGA.length; m++) {
        const zonas: string[] = ZONAS_CARGA.filter((_, i) => (m >> i) & 1);
        for (const p of perfiles) {
          for (const dolor of [undefined, ...ZONAS_CARGA]) {
            const evitar = dolor === undefined ? zonas : [...new Set([...zonas, dolor])];
            const alt = alternativaPara(e, zonas, p, [], dolor);
            if (alt === null) continue;
            expect(
              alt.cargaAltaPara.some((z) => evitar.includes(z)),
              `${e.id} ${zonas.join("+")} dolor ${dolor}`,
            ).toBe(false);
            expect(disponible(alt, p)).toBe(true);
            expect(alt.id).not.toBe(e.id);
          }
        }
      }
    }
  }, 30_000); // recorre 256 combinaciones × 8 dolores × 9 perfiles: en la CI puede pasar los 5 s por defecto
});

describe("la biblioteca sin conexión (REQ-F2-08)", () => {
  it("TST-F2-017 10 fichas al azar se ven completas desde los datos del bundle, sin ningún pedido", () => {
    const fetchEspia = vi.fn();
    vi.stubGlobal("fetch", fetchEspia);
    for (let i = 0; i < 10; i++) {
      const e = BIBLIOTECA_COMPLETA[(i * 17 + 5) % BIBLIOTECA_COMPLETA.length];
      expect(e).toBeDefined();
      if (e === undefined) continue;
      expect(controlarBiblioteca([e], RETIRADOS, BIBLIOTECA)).toEqual([]);
    }
    expect(fetchEspia).not.toHaveBeenCalled();
  });

  it("TST-F2-018 buscar y abrir fichas no hace ningún pedido de red", () => {
    const fetchEspia = vi.fn();
    vi.stubGlobal("fetch", fetchEspia);
    expect(ejercicioPorId("EJ-047")).toBeDefined();
    expect(nombreDe("EJ-047")).toBeDefined();
    expect(fetchEspia).not.toHaveBeenCalled();
  });
});

describe("codo y muñeca como zonas separadas (REQ-F1-17, D113)", () => {
  it("TST-F1-058 las zonas son 8, con 'codo' y 'muñeca' en el lugar de la combinada, que ya no aparece en la biblioteca", () => {
    expect(ZONAS_CARGA).toHaveLength(8);
    expect(ZONAS_CARGA.indexOf("codo")).toBe(ZONAS_CARGA.indexOf("hombro") + 1);
    expect(ZONAS_CARGA.indexOf("muñeca")).toBe(ZONAS_CARGA.indexOf("codo") + 1);
    expect(ZONAS_CARGA as readonly string[]).not.toContain("codo y muñeca");
    expect(Object.keys(ALTERNATIVAS_PAR43)).not.toContain("codo y muñeca");
    for (const e of BIBLIOTECA) {
      expect(e.cargaAltaPara, e.id).not.toContain("codo y muñeca");
      expect(Object.keys(e.alternativas), e.id).not.toContain("codo y muñeca");
    }
  });

  it("TST-F1-058 cada ejercicio que cargaba la zona combinada carga las dos, con la misma lista de alternativas en cada una", () => {
    const conCodo = BIBLIOTECA.filter((e) => e.cargaAltaPara.includes("codo"));
    const conMuneca = BIBLIOTECA.filter((e) => e.cargaAltaPara.includes("muñeca"));
    expect(conCodo.map((e) => e.id)).toEqual(conMuneca.map((e) => e.id));
    // Las 4 de la zona combinada, las flexiones en pica (EJ-165, D117) y 6 de los ejercicios comunes sumados después
    // (EJ-224, EJ-225, EJ-232, EJ-245, EJ-249 y EJ-251), los curls de muñeca e invertido (EJ-189 a EJ-191, D154) y las
    // flexiones con los pies en una silla (EJ-262, D164).
    expect(conCodo).toHaveLength(15);
    for (const e of conCodo) {
      expect(e.alternativas.codo, e.id).toBeDefined();
      expect(e.alternativas.muñeca, e.id).toEqual(e.alternativas.codo);
    }
    expect(ALTERNATIVAS_PAR43.muñeca).toEqual(ALTERNATIVAS_PAR43.codo);
  });
});

describe("ejercicios con dos mancuernas (REQ-F5-22, D133)", () => {
  it("TST-F5-083 son los de equipo mancuernas, con carga en kg y 'mancuernas' en plural en el nombre", () => {
    expect(BIBLIOTECA.filter(dosMancuernas).map((e) => e.id)).toEqual([
      "EJ-007",
      "EJ-009",
      "EJ-010",
      "EJ-017",
      "EJ-026",
      "EJ-027",
      "EJ-035",
      "EJ-037",
      "EJ-040",
      "EJ-053",
      "EJ-054",
      "EJ-066",
      "EJ-078",
      "EJ-172",
      "EJ-174",
      "EJ-178",
      "EJ-189",
      "EJ-190",
      "EJ-207",
      "EJ-210",
      "EJ-219",
      "EJ-236",
      "EJ-243",
      "EJ-244",
      "EJ-247",
      "EJ-256",
      "EJ-257",
    ]);
  });

  it("TST-F5-084 una sola mancuerna, un ejercicio de reps o un ejercicio propio no lo llevan", () => {
    const goblet = BIBLIOTECA.find((e) => e.id === "EJ-003");
    expect(goblet?.nombre).toMatch(/mancuerna\b/);
    expect(goblet && dosMancuernas(goblet)).toBe(false);
    const base = BIBLIOTECA.find((e) => e.id === "EJ-026");
    if (base === undefined) throw new Error("falta EJ-026");
    expect(dosMancuernas({ ...base, paso: "reps" })).toBe(false);
    expect(dosMancuernas({ ...base, equipo: "barra" })).toBe(false);
    expect(dosMancuernas({ ...base, nombre: "Press con mancuernasoide" })).toBe(false);
    // Un ejercicio propio, aunque diga "mancuernas" y lleve kg, no lo lleva.
    expect(dosMancuernas({ ...base, id: "propio-1", nombre: "Curl con mancuernas" })).toBe(false);
  });
});

describe("ejercicios a un lado (REQ-F5-27, D140)", () => {
  /** Un paso que manda a hacer el otro lado al terminar: "cambiá de lado/pierna/brazo/mano" o "repetí del otro lado". */
  const CAMBIO_DE_LADO = /cambi(?:á|ar) de (?:lado|pierna|brazo|mano)|del otro lado/i;
  const dicenCambioDeLado = (id: string) => (TEXTOS_FICHA[id]?.pasos ?? []).some((p) => CAMBIO_DE_LADO.test(p));
  const DE_FUERZA = BIBLIOTECA.filter((e) => e.tipo === "fuerza");
  /** Dicen "cambiá de lado" pero no son de a un lado: alternan en el lugar en cada repetición (DES-F5-08). */
  const EXCLUIDAS: Record<string, string> = {
    "EJ-060": "dead bug: alterna brazo y pierna en cada repetición, en el lugar",
    "EJ-061": "bird dog: alterna brazo y pierna en cada repetición, en el lugar",
    "EJ-196": "crunch con giro: alterna el giro en cada repetición",
  };
  /** Unilaterales cuyos pasos no dicen "cambiá de lado": trabajan un lado por cómo se describe la posición. */
  const SIN_CAMBIO_ESCRITO: Record<string, string> = {
    "EJ-007": "búlgara: el peso va en la pierna de adelante, la de atrás en el banco",
    "EJ-008": "estocada atrás: empuja con la pierna de adelante",
    "EJ-009": "estocada caminando: alterna las piernas al avanzar",
    "EJ-010": "subida a cajón: sube empujando solo con la pierna de arriba",
    "EJ-023": "patada de glúteo en polea: lleva una pierna atrás",
    "EJ-024": "peso muerto rumano a una pierna: se apoya en una pierna",
    "EJ-041": "remo a una mano: mano y rodilla en el banco",
    "EJ-059": "plancha lateral: de costado sobre un antebrazo",
    "EJ-062": "pallof press con banda: de costado a la banda",
    "EJ-070": "elevación lateral en polea: un brazo, de costado",
    "EJ-073": "zancada lateral: paso al costado, vuelve con esa pierna",
    "EJ-074": "abducción con banda: abre una pierna",
    "EJ-077": "leñador con banda: diagonal hacia la cadera contraria",
    "EJ-163": "talones a una pierna: la otra pierna en el aire",
    "EJ-208": "rotación externa en polea: de costado, la mano de afuera",
    "EJ-209": "rotación externa en polea a la altura del hombro: un codo a 90°",
    "EJ-211": "rotación externa con mancuerna: el codo de ese lado en el muslo",
    "EJ-215": "elevación lateral acostado: de costado, el brazo de arriba",
  };

  it("TST-F5-122 toda ficha de fuerza cuyos pasos dicen 'cambiá de lado' es unilateral, salvo las excluidas con su motivo", () => {
    const conCambio = DE_FUERZA.filter((e) => dicenCambioDeLado(e.id)).map((e) => e.id);
    const faltan = conCambio.filter((id) => !UNILATERALES.has(id) && EXCLUIDAS[id] === undefined);
    expect(faltan).toEqual([]);
    // Las excluidas dicen "cambiá de lado" (si no, sobran en la lista) y no están marcadas.
    for (const id of Object.keys(EXCLUIDAS)) {
      expect(dicenCambioDeLado(id), id).toBe(true);
      expect(UNILATERALES.has(id), id).toBe(false);
    }
  });

  it("TST-F5-122 y al revés: cada unilateral es de fuerza y, o sus pasos dicen 'cambiá de lado', o está en la lista con su motivo", () => {
    const ids = [...UNILATERALES];
    expect(ids).toHaveLength(39);
    expect([...ids].sort()).toEqual(ids);
    for (const id of ids) {
      expect(BIBLIOTECA.find((e) => e.id === id)?.tipo, id).toBe("fuerza");
      expect(unilateral({ id }), id).toBe(true);
    }
    const sinCambio = ids.filter((id) => !dicenCambioDeLado(id));
    expect(sinCambio).toEqual(Object.keys(SIN_CAMBIO_ESCRITO).sort());
  });

  it("TST-F5-114 lo bilateral, lo que alterna en el lugar y los ejercicios propios no lo llevan", () => {
    // Press banca, curl con mancuernas (las dos a la vez), sentadilla goblet, dead bug, bird dog, crunch con giro, marcha.
    for (const id of ["EJ-025", "EJ-053", "EJ-003", "EJ-060", "EJ-061", "EJ-196", "EJ-222"]) {
      expect(unilateral({ id }), id).toBe(false);
    }
    expect(unilateral({ id: "propio-1" })).toBe(false);
    expect(BIBLIOTECA.filter((e) => e.tipo !== "fuerza").some(unilateral)).toBe(false);
  });
});

describe("etiquetas de carga alta (PAR-43, REQ-F2-03, D154)", () => {
  /** Lo que PAR-43 nombra para cada zona y está en la biblioteca. Lo que no está (saltos, tras nuca) no se puede etiquetar. */
  const DE_PAR43: Readonly<Record<string, readonly string[]>> = {
    lumbar: ["EJ-015", "EJ-017", "EJ-024", "EJ-016", "EJ-001", "EJ-039", "EJ-034"],
    cervical: ["EJ-034", "EJ-051", "EJ-001"],
    hombro: ["EJ-032", "EJ-025", "EJ-045"],
    codo: ["EJ-055", "EJ-052", "EJ-032", "EJ-002"],
    muñeca: ["EJ-055", "EJ-052", "EJ-032", "EJ-002"],
    cadera: ["EJ-001", "EJ-002", "EJ-242", "EJ-007"],
    rodilla: ["EJ-001", "EJ-002", "EJ-007", "EJ-011"],
    tobillo: ["EJ-012", "EJ-009"],
  };

  it("TST-F2-089 cada ejercicio que PAR-43 nombra para una zona lleva su etiqueta, también el peso muerto sumo la de cadera", () => {
    expect(Object.keys(DE_PAR43).sort()).toEqual([...ZONAS_CARGA].sort());
    expect(nombreDe("EJ-242")).toMatch(/sumo/);
    for (const [zona, ids] of Object.entries(DE_PAR43))
      for (const id of ids) expect(ejercicioPorId(id)?.cargaAltaPara, `${id} ${nombreDe(id)}`).toContain(zona);
  });

  it("TST-F2-089 el press militar de pie carga el hombro, y los curls de muñeca e invertido el codo y la muñeca", () => {
    expect(ejercicioPorId("EJ-034")?.cargaAltaPara).toContain("hombro");
    for (const id of ["EJ-189", "EJ-190", "EJ-191"])
      expect(ejercicioPorId(id)?.cargaAltaPara, id).toEqual(["codo", "muñeca"]);
  });
});
