// REQ-F4-27 · TST-F4-093 · TST-F4-094 · TST-F4-096 · TASK-F4-17 · REQ-F4-20 · TST-F4-056 · TST-F4-153 · TASK-F4-33 · REQ-F4-29 · TST-F4-099 · TST-F4-101 · TASK-F4-20
// Rutina al azar (DES-F4-08): el mismo armador de plantillas con otro orden de candidatos. Los asserts son invariantes
// (filtros, patrones, cantidad de días), no listas fijas de ejercicios; el azar es una secuencia con semilla.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { ejercicioPorId, ZONAS_CARGA } from "../catalogo/biblioteca";
import { CLASES, DIAS, HUECOS, type IdDia, type IdHueco, tipoPorId } from "../catalogo/plantillas";
import { DIVISIONES, NOMBRE_RUTINA_AL_AZAR } from "./creadorRutina";
import { disponible, MAQUINA_MULTIUSO } from "./disponible";
import { type PerfilPlan, patronesQueFaltan, proponible, requisitosFaltantes, tiposPara } from "./plan";
import { divisionPrearmada, ordenAlAzar, rutinaAlAzar, VARIEDAD } from "./rutinaAlAzar";
import { validarRutinaPropia } from "./rutinaPropia";

const enGimnasio = (experiencia: string) => ({ experiencia, lugar: "gimnasio", equipo: [] as string[] });

type PerfilAlAzar = PerfilPlan & { diasPorSemana: number };

/** Generador con semilla (mulberry32): la misma semilla da la misma secuencia, de 0 inclusive a 1 exclusive. */
function conSemilla(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ficha = (id: string) => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};
const idsDe = (dias: readonly { ejercicios: readonly { ejercicioId: string }[] }[]) =>
  dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId));
/** Los días de plantilla del tipo elegido, en orden (sin la alternancia de semanas de T3a). */
const diasDePlantilla = (tipo: string): readonly IdDia[] => {
  const t = tipoPorId(tipo);
  if (t === undefined) throw new Error(`tipo ${tipo}`);
  return t.sesiones;
};

const PERFIL_093: PerfilAlAzar = {
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  diasPorSemana: 4,
  minutosPorSesion: 45,
  zonasSensibles: ["lumbar"],
};

describe("rutinaAlAzar (REQ-F4-27, DES-F4-08)", () => {
  it("TST-F4-093 gimnasio, intermedio, 4 días, 45 min y lumbar: 4 días de T4a o T4b, sin carga alta lumbar, con los patrones de cada día y los 5 de la semana", () => {
    const azar = conSemilla(93);
    for (let tirada = 0; tirada < 30; tirada++) {
      const r = rutinaAlAzar(PERFIL_093, [], azar);
      expect(r.dias).toHaveLength(4);
      expect(["T4a", "T4b"]).toContain(r.tipo);
      expect(r.nombre).toBe(NOMBRE_RUTINA_AL_AZAR);
      const plantilla = diasDePlantilla(r.tipo);
      r.dias.forEach((d, i) => {
        const dia = plantilla[i];
        if (dia === undefined) throw new Error("día de más");
        const ids = d.ejercicios.map((e) => e.ejercicioId);
        expect(ids.length).toBeGreaterThan(0);
        expect(requisitosFaltantes(dia, ids)).toEqual([]);
        for (const id of ids) expect(ficha(id).cargaAltaPara).not.toContain("lumbar");
        // Rangos por defecto de la plantilla y sin cargas: perfil intermedio, 4 series en los principales y 3 en el
        // resto (PAR-77, D118), y nada más que los campos de una fila.
        for (const e of d.ejercicios) {
          expect(e.series).toBe(e.repsMin === CLASES.P.repsMin ? 4 : 3);
          expect(Object.keys(e).sort()).toEqual(["descansoSeg", "ejercicioId", "repsMax", "repsMin", "series"]);
        }
      });
      expect(r.omitidos.every((o) => o.length === 0)).toBe(true);
      expect(patronesQueFaltan(idsDe(r.dias))).toEqual([]);
      expect(validarRutinaPropia(r)).toEqual({ ok: true });
    }
  });

  it("TST-F4-093 los nombres de los días son los de la plantilla y el que se repite lleva ' 2'", () => {
    const azar = conSemilla(7);
    let vioT4b = false;
    for (let tirada = 0; tirada < 40; tirada++) {
      const r = rutinaAlAzar(PERFIL_093, [], azar);
      const plantilla = diasDePlantilla(r.tipo);
      const vistos = new Map<string, number>();
      r.dias.forEach((d, i) => {
        const base = DIAS[plantilla[i] as IdDia].nombre;
        const n = (vistos.get(base) ?? 0) + 1;
        vistos.set(base, n);
        expect(d.nombre).toBe(n === 1 ? base : `${base} ${n}`);
      });
      expect(new Set(r.dias.map((d) => d.nombre)).size).toBe(r.dias.length);
      if (r.tipo === "T4b") vioT4b = true;
    }
    expect(vioT4b).toBe(true);
  });

  it("TST-F4-094 casa con mancuernas, principiante, 3 días y un bloqueado: en 200 tiradas siempre cuerpo completo A, B y A, sin barra, máquina ni polea, sin intermedios ni el bloqueado", () => {
    const perfil: PerfilAlAzar = {
      lugar: "casa",
      equipo: ["mancuernas"],
      experiencia: "principiante",
      diasPorSemana: 3,
      minutosPorSesion: 45,
      zonasSensibles: ["ninguna"],
    };
    // El primer candidato que esta persona puede hacer en el hueco de piernas de cuerpo completo A.
    const bloqueado = HUECOS.PIE_A.candidatos.find((id) => proponible(ficha(id), perfil, [])) ?? "";
    expect(bloqueado).not.toBe("");
    const azar = conSemilla(94);
    for (let tirada = 0; tirada < 200; tirada++) {
      const r = rutinaAlAzar(perfil, [bloqueado], azar);
      expect(r.tipo).toBe("T3a");
      expect(r.dias.map((d) => d.nombre)).toEqual([DIAS.CC_A.nombre, DIAS.CC_B.nombre, `${DIAS.CC_A.nombre} 2`]);
      for (const id of idsDe(r.dias)) {
        const f = ficha(id);
        expect(["mancuernas", "peso corporal"]).toContain(f.equipo);
        expect(id).not.toBe("EJ-065");
        expect(f.nivel).not.toBe("intermedio");
        expect(id).not.toBe(bloqueado);
      }
    }
  });

  it("TST-F4-096 para el perfil de TST-F4-093, 50 tiradas dan al menos 2 rutinas distintas", () => {
    const azar = conSemilla(2026);
    const distintas = new Set<string>();
    for (let tirada = 0; tirada < 50; tirada++) distintas.add(JSON.stringify(rutinaAlAzar(PERFIL_093, [], azar).dias));
    expect(distintas.size).toBeGreaterThanOrEqual(2);
  });

  it("TST-F4-096 un azar que devuelve NaN, 1, -1 o Infinity cuenta como 0: no rompe ni viola los filtros", () => {
    const conCero = rutinaAlAzar(PERFIL_093, [], () => 0);
    for (const valor of [Number.NaN, 1, -1, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const r = rutinaAlAzar(PERFIL_093, [], () => valor);
      expect(r).toEqual(conCero);
      for (const id of idsDe(r.dias)) expect(ficha(id).cargaAltaPara).not.toContain("lumbar");
    }
  });

  it("TST-F4-096 días por semana fuera de 1 a 6 o no enteros tiran ARGFIT-F4-DIAS", () => {
    for (const dias of [0, 7, 2.5, Number.NaN, -1]) {
      expect(() => rutinaAlAzar({ ...PERFIL_093, diasPorSemana: dias }, [], () => 0)).toThrow(RangeError);
      expect(() => rutinaAlAzar({ ...PERFIL_093, diasPorSemana: dias }, [], () => 0)).toThrow(/ARGFIT-F4-DIAS/);
    }
  });

  it("TST-F4-096 un principiante recibe siempre el tipo recomendado; los demás niveles, cualquiera de los tipos de sus días", () => {
    const azar = conSemilla(5);
    for (let dias = 1; dias <= 6; dias++) {
      const principiante = rutinaAlAzar({ ...PERFIL_093, experiencia: "principiante", diasPorSemana: dias }, [], azar);
      expect(principiante.tipo).toBe(tiposPara(dias, enGimnasio("principiante"))[0]?.id);
      const posibles = tiposPara(dias, enGimnasio("avanzado")).map((t) => t.id);
      const vistos = new Set<string>();
      for (let tirada = 0; tirada < 60; tirada++)
        vistos.add(rutinaAlAzar({ ...PERFIL_093, experiencia: "avanzado", diasPorSemana: dias }, [], azar).tipo);
      expect([...vistos].every((t) => posibles.includes(t as (typeof posibles)[number]))).toBe(true);
      expect(vistos.size).toBe(posibles.length);
    }
  });
});

describe("ordenAlAzar (DES-F4-08)", () => {
  it("TST-F4-096 solo mezcla los primeros 3 candidatos y devuelve siempre una permutación de lo que recibe", () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.string({ minLength: 1, maxLength: 4 }), { maxLength: 9 }),
        fc.integer(),
        (candidatos, semilla) => {
          const r = ordenAlAzar(conSemilla(semilla))(candidatos, "PIE_A");
          expect([...r].sort()).toEqual([...candidatos].sort());
          expect(r.slice(VARIEDAD)).toEqual(candidatos.slice(VARIEDAD));
          expect([...r.slice(0, VARIEDAD)].sort()).toEqual([...candidatos.slice(0, VARIEDAD)].sort());
        },
      ),
      { numRuns: 300 },
    );
  });
});

// ---------------------------------------------------------------------------------------------------------------
// TST-F4-096: 1.000 perfiles al azar con una tirada distinta cada uno.
// ---------------------------------------------------------------------------------------------------------------

const EQUIPOS_CASA = ["mancuernas", "bandas", "barra de dominadas", MAQUINA_MULTIUSO] as const;
const NIVELES = ["principiante", "intermedio", "avanzado"] as const;
const zonasDe = (mascara: number): string[] => ZONAS_CARGA.filter((_z, j) => (mascara >> j) & 1);
const IDS_HUECOS = Object.keys(HUECOS) as IdHueco[];

/**
 * Oráculo hecho a mano con los campos de la ficha (no usa `proponible`): bloqueado, carga alta para una zona declarada,
 * nivel y equipo (con `disponible`, el filtro único de REQ-F2-02, y el remo invertido que en casa pide la barra).
 */
function violaciones(id: string, perfil: PerfilPlan, zonas: readonly string[], bloqueados: readonly string[]) {
  const f = ficha(id);
  const malas: string[] = [];
  if (bloqueados.includes(id)) malas.push("bloqueado");
  if (f.cargaAltaPara.some((z) => zonas.includes(z))) malas.push("carga alta en una zona declarada");
  if (perfil.experiencia === "principiante" && f.nivel === "intermedio") malas.push("intermedio para principiante");
  if (!disponible(f, perfil)) malas.push("sin el equipo");
  if (id === "EJ-065" && perfil.lugar !== "gimnasio" && !perfil.equipo.includes("barra de dominadas"))
    malas.push("remo invertido sin barra");
  return malas;
}

describe("rutinaAlAzar: día sin ningún candidato (TST-F4-096)", () => {
  it("TST-F4-096 con un día vacío la validación rechaza solo por ese motivo: sin ese día, la rutina pasa", () => {
    // Casa con solo barra de dominadas, principiante, 5 días y las dos flexiones posibles bloqueadas: el día de empuje
    // no tiene ningún candidato.
    const perfil = {
      lugar: "casa" as const,
      equipo: ["barra de dominadas"],
      experiencia: "principiante" as const,
      diasPorSemana: 5,
      minutosPorSesion: 45,
      zonasSensibles: ["ninguna"],
    };
    for (let semilla = 0; semilla < 50; semilla++) {
      const r = rutinaAlAzar(perfil, ["EJ-038", "EJ-029"], conSemilla(semilla));
      expect(r.dias).toHaveLength(5);
      const vacios = r.dias.filter((d) => d.ejercicios.length === 0);
      expect(vacios.length).toBeGreaterThan(0);
      expect(validarRutinaPropia(r)).toEqual({ ok: false, motivo: "Cada día necesita al menos 1 ejercicio." });
      expect(validarRutinaPropia({ ...r, dias: r.dias.filter((d) => d.ejercicios.length > 0) })).toEqual({ ok: true });
    }
  });
});

describe("rutinaAlAzar: 1.000 perfiles al azar (TST-F4-096)", () => {
  it("TST-F4-096 0 ejercicios bloqueados, de carga alta para una zona, sin equipo, intermedios para principiante o repetidos en el día; huecos vacíos solo sin candidatos; pasa la validación de rutina propia", () => {
    const perfilArb = fc.record({
      casa: fc.boolean(),
      equipoCasa: fc.subarray([...EQUIPOS_CASA], { minLength: 1 }),
      experiencia: fc.constantFrom(...NIVELES),
      diasPorSemana: fc.integer({ min: 1, max: 6 }),
      minutosPorSesion: fc.integer({ min: 15, max: 120 }),
      mascara: fc.integer({ min: 0, max: 2 ** ZONAS_CARGA.length - 1 }),
    });
    const bloqueoArb = fc
      .constantFrom(...IDS_HUECOS)
      .chain((hueco) => fc.subarray([...HUECOS[hueco].candidatos]).map((ids) => ({ hueco, ids })));
    fc.assert(
      fc.property(perfilArb, bloqueoArb, fc.integer(), (p, bloqueo, semilla) => {
        const zonas = zonasDe(p.mascara);
        const perfil: PerfilAlAzar = {
          lugar: p.casa ? "casa" : "gimnasio",
          equipo: p.casa ? p.equipoCasa : [],
          experiencia: p.experiencia,
          diasPorSemana: p.diasPorSemana,
          minutosPorSesion: p.minutosPorSesion,
          zonasSensibles: zonas.length === 0 ? ["ninguna"] : zonas,
        };
        const bloqueados = bloqueo.ids;
        const r = rutinaAlAzar(perfil, bloqueados, conSemilla(semilla));
        expect(r.dias).toHaveLength(p.diasPorSemana);
        expect(r.omitidos).toHaveLength(p.diasPorSemana);
        expect(diasDePlantilla(r.tipo)).toHaveLength(p.diasPorSemana);
        const plantilla = diasDePlantilla(r.tipo);
        r.dias.forEach((d, i) => {
          const ids = d.ejercicios.map((e) => e.ejercicioId);
          expect(new Set(ids).size).toBe(ids.length);
          for (const id of ids) expect(violaciones(id, perfil, zonas, bloqueados)).toEqual([]);
          const dia = plantilla[i] as IdDia;
          const obligatorios = DIAS[dia].obligatorios.map((o) => o.hueco as string);
          for (const hueco of r.omitidos[i] ?? []) {
            expect(obligatorios).toContain(hueco);
            // Vacío solo si ningún candidato de ese hueco se podía proponer (bloqueado o fuera de zona, equipo o nivel)
            // o, como en TST-F4-004, el único que quedaba ya lo usa otro hueco obligatorio del día (sin repetidos).
            const candidatos = HUECOS[hueco as IdHueco].candidatos;
            const libres = candidatos.filter(
              (id) => violaciones(id, perfil, zonas, bloqueados).length === 0 && !ids.includes(id),
            );
            expect(libres).toEqual([]);
          }
          // Los obligatorios no omitidos están todos: ninguno se recorta por los minutos (D22).
          expect(ids.length).toBeGreaterThanOrEqual(obligatorios.length - (r.omitidos[i]?.length ?? 0));
        });
        // Con todos los días con ejercicios pasa la validación; un día vacío (sin ningún candidato) la frena solo por eso.
        const vacios = r.dias.filter((d) => d.ejercicios.length === 0);
        if (vacios.length === 0) expect(validarRutinaPropia(r)).toEqual({ ok: true });
        else {
          expect(validarRutinaPropia(r)).toEqual({ ok: false, motivo: "Cada día necesita al menos 1 ejercicio." });
          expect(validarRutinaPropia({ ...r, dias: r.dias.filter((d) => d.ejercicios.length > 0) }).ok).toBe(
            vacios.length < r.dias.length,
          );
        }
      }),
      { numRuns: 1000 },
    );
  });
});

describe("rutinaAlAzar y el volumen según el nivel (REQ-F4-29, D118)", () => {
  it("TST-F4-101 principiante con 3 días: en 300 tiradas con perfiles distintos nunca sale push/pull/piernas", () => {
    const azar = conSemilla(118);
    const vistos = new Set<string>();
    for (let tirada = 0; tirada < 300; tirada++) {
      const lugar = tirada % 2 === 0 ? "gimnasio" : "casa";
      const r = rutinaAlAzar(
        { ...PERFIL_093, lugar, equipo: ["mancuernas"], experiencia: "principiante", diasPorSemana: 3 },
        [],
        azar,
      );
      vistos.add(r.tipo);
      expect(tiposPara(3, enGimnasio("principiante")).map((t) => t.id)).toContain(r.tipo);
    }
    expect(vistos.has("T3b")).toBe(false);
    expect([...vistos]).toEqual(["T3a"]);
    // Con 6 días el principiante sigue con push/pull/piernas dos veces.
    expect(rutinaAlAzar({ ...PERFIL_093, experiencia: "principiante", diasPorSemana: 6 }, [], azar).tipo).toBe("T6");
  });

  it("TST-F4-099 la rutina al azar lleva 4 series en los principales para intermedio y avanzado, y 3 en todo para el principiante", () => {
    const azar = conSemilla(77);
    for (const experiencia of ["principiante", "intermedio", "avanzado"] as const)
      for (let dias = 1; dias <= 6; dias++) {
        const r = rutinaAlAzar({ ...PERFIL_093, experiencia, diasPorSemana: dias }, [], azar);
        for (const e of r.dias.flatMap((d) => d.ejercicios)) {
          const principal = e.repsMin === CLASES.P.repsMin;
          expect(e.series).toBe(principal && experiencia !== "principiante" ? 4 : 3);
        }
      }
  });
});

describe("división prearmada (REQ-F4-20, DES-F4-08)", () => {
  const division = (id: string) => {
    const d = DIVISIONES.find((x) => x.id === id);
    if (d === undefined) throw new Error(`falta la división ${id}`);
    return d;
  };

  it("TST-F4-056 cada día de cada división llega con los lugares de su día de plantilla y 'Personalizado' llega vacío", () => {
    const azar = conSemilla(56);
    for (let tirada = 0; tirada < 30; tirada++)
      for (const d of DIVISIONES) {
        const r = divisionPrearmada(d, PERFIL_093, [], azar);
        expect(r.dias.map((x) => x.nombre)).toEqual(d.dias.map((x) => x.nombre));
        r.dias.forEach((x, i) => {
          const plantilla = d.dias[i]?.plantilla ?? null;
          const ids = x.ejercicios.map((e) => e.ejercicioId);
          if (plantilla === null) {
            expect(ids).toEqual([]);
            return;
          }
          expect(ids.length).toBeGreaterThan(0);
          expect(requisitosFaltantes(plantilla, ids)).toEqual([]);
          for (const id of ids) expect(ficha(id).cargaAltaPara).not.toContain("lumbar");
        });
        expect(r.omitidos.every((o) => o.length === 0)).toBe(true);
      }
  });

  it("TST-F4-056 'Empuje, tirón y pierna' cubre los 5 patrones de la semana y, sin días vacíos, pasa la validación", () => {
    const r = divisionPrearmada(division("empuje-tiron-pierna"), PERFIL_093, [], conSemilla(1));
    expect(patronesQueFaltan(idsDe(r.dias))).toEqual([]);
    expect(validarRutinaPropia({ nombre: "Empuje, tirón y pierna", dias: r.dias })).toEqual({ ok: true });
  });

  it("TST-F4-153 un día sin ningún candidato queda vacío con sus lugares omitidos, y los demás días siguen armados", () => {
    const tiron = DIAS.PULL_A;
    const sinTiron = [...tiron.obligatorios, ...tiron.opcionales].flatMap((o) => [...HUECOS[o.hueco].candidatos]);
    const r = divisionPrearmada(division("empuje-tiron-pierna"), PERFIL_093, sinTiron, conSemilla(153));
    expect(r.dias[1]?.ejercicios).toEqual([]);
    expect(r.omitidos[1]?.length).toBeGreaterThan(0);
    expect(r.dias[0]?.ejercicios.length).toBeGreaterThan(0);
    expect(r.dias[2]?.ejercicios.length).toBeGreaterThan(0);
    for (const id of idsDe(r.dias)) expect(sinTiron).not.toContain(id);
  });

  it("TST-F4-153 500 perfiles al azar: 0 ejercicios bloqueados, de carga alta para una zona, sin equipo, intermedios para principiante o repetidos en el día", () => {
    const perfilArb = fc.record({
      casa: fc.boolean(),
      equipoCasa: fc.subarray([...EQUIPOS_CASA], { minLength: 1 }),
      experiencia: fc.constantFrom(...NIVELES),
      mascara: fc.integer({ min: 0, max: 2 ** ZONAS_CARGA.length - 1 }),
      division: fc.constantFrom(...DIVISIONES),
    });
    const bloqueoArb = fc
      .constantFrom(...IDS_HUECOS)
      .chain((hueco) => fc.subarray([...HUECOS[hueco].candidatos]).map((ids) => ({ hueco, ids })));
    fc.assert(
      fc.property(perfilArb, bloqueoArb, fc.integer(), (p, bloqueo, semilla) => {
        const zonas = zonasDe(p.mascara);
        const perfil: PerfilAlAzar = {
          lugar: p.casa ? "casa" : "gimnasio",
          equipo: p.casa ? p.equipoCasa : [],
          experiencia: p.experiencia,
          diasPorSemana: 3,
          minutosPorSesion: 45,
          zonasSensibles: zonas.length === 0 ? ["ninguna"] : zonas,
        };
        const r = divisionPrearmada(p.division, perfil, bloqueo.ids, conSemilla(semilla));
        expect(r.dias).toHaveLength(p.division.dias.length);
        r.dias.forEach((d, i) => {
          const ids = d.ejercicios.map((e) => e.ejercicioId);
          expect(new Set(ids).size).toBe(ids.length);
          for (const id of ids) expect(violaciones(id, perfil, zonas, bloqueo.ids)).toEqual([]);
          const plantilla = p.division.dias[i]?.plantilla ?? null;
          if (plantilla === null) expect(ids).toEqual([]);
          else {
            const obligatorios = DIAS[plantilla].obligatorios.map((o) => o.hueco as string);
            for (const hueco of r.omitidos[i] ?? []) expect(obligatorios).toContain(hueco);
          }
        });
      }),
      { numRuns: 500 },
    );
  });
});
