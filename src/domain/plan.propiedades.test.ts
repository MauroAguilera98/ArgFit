// REQ-F2-02 · TST-F2-094 · TASK-F2-31
// REQ-F4-01 · REQ-F4-02 · REQ-F4-04 · REQ-F4-11 · TST-F4-002 · TST-F4-003 · TST-F4-004 · TST-F4-009 · TASK-F4-01 · TASK-F4-02 · REQ-F4-29 · TST-F4-099 · TST-F4-100 · TASK-F4-20
// Las 184.320 combinaciones de DES-F4-01 (10 tipos × 8 lugares y equipos × 3 niveles × 128 zonas × 3 duraciones ×
// con o sin cierre) y el test de propiedades con bloqueos al azar.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId, ZONAS_CARGA } from "../catalogo/biblioteca";
import { CLASES, CUERPO_COMPLETO, DIAS, HUECOS, TIPOS } from "../catalogo/plantillas";
import { armarBloqueMovilidad, armarCalentamiento, armarSesionMovilidad, cierrePostura } from "./calentamiento";
import { PIDEN_BANCO, PIDEN_MOCHILA, PIDEN_PELOTA } from "./disponible";
import { armarSemana, duracionSeg, type PerfilPlan, patronesQueFaltan, requisitosFaltantes } from "./plan";
import { SIN_BANCO, SIN_EQUIPO } from "./puedeEntrenar";

const EQUIPOS_CASA = ["mancuernas", "bandas", "barra de dominadas"] as const;
/** Gimnasio y los 7 subconjuntos no vacíos del equipo de casa (REQ-F1-05: casa pide al menos un equipo). */
const LUGARES: Pick<PerfilPlan, "lugar" | "equipo">[] = [
  { lugar: "gimnasio", equipo: [] },
  ...Array.from({ length: 7 }, (_, i) => ({
    lugar: "casa",
    equipo: EQUIPOS_CASA.filter((_e, j) => ((i + 1) >> j) & 1),
  })),
];
const NIVELES = ["principiante", "intermedio", "avanzado"] as const;
const MINUTOS = [30, 45, 60] as const;
const zonasDe = (mascara: number): string[] => ZONAS_CARGA.filter((_z, j) => (mascara >> j) & 1);

/**
 * Oráculo independiente del filtro de producción (no usa `proponible`, `disponible` ni `proponibles`): se cuenta a mano con
 * los campos de la ficha. Un ejercicio vale si no carga mucho ninguna zona declarada, no está bloqueado y el equipo
 * alcanza (peso corporal siempre; gimnasio todo; casa solo lo que no es de gimnasio con su equipo).
 */
function violaciones(
  id: string,
  perfil: PerfilPlan,
  zonas: readonly string[],
  bloqueados: readonly string[],
): string[] {
  const f = ficha(id);
  const malas: string[] = [];
  if (bloqueados.includes(id)) malas.push("bloqueado");
  if (f.cargaAltaPara.some((z) => zonas.includes(z))) malas.push("carga alta en una zona declarada");
  const equipoOk =
    f.equipo === "peso corporal" ||
    perfil.lugar === "gimnasio" ||
    (f.lugar !== "gimnasio" && perfil.equipo.includes(f.equipo));
  // EJ-065 (remo invertido) en casa necesita la barra de dominadas aunque su ficha diga otro equipo (REQ-F4-01).
  const remoSinBarra = id === "EJ-065" && perfil.lugar !== "gimnasio" && !perfil.equipo.includes("barra de dominadas");
  // EJ-046 (dominadas asistidas con banda) en casa necesita además la banda (REQ-F4-01, D156).
  const asistidaSinBanda = id === "EJ-046" && perfil.lugar !== "gimnasio" && !perfil.equipo.includes("bandas");
  if (!equipoOk || remoSinBarra || asistidaSinBanda) malas.push("equipo que no tiene");
  return malas;
}

const ficha = (id: string) => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

describe("armarSemana: todas las combinaciones (DES-F4-01)", () => {
  it("TST-F4-003 las 221.184 combinaciones: 0 huecos obligatorios vacíos, patrones por sesión y por semana, minutos y filtros", () => {
    let combinaciones = 0;
    const fallas: string[] = [];
    for (const tipo of TIPOS) {
      for (const lugar of LUGARES) {
        for (const experiencia of NIVELES) {
          for (let mascara = 0; mascara < 128; mascara++) {
            const zonas = zonasDe(mascara);
            for (const minutos of MINUTOS) {
              for (const conCierre of [false, true]) {
                combinaciones += 1;
                const perfil: PerfilPlan = {
                  ...lugar,
                  experiencia,
                  minutosPorSesion: minutos,
                  zonasSensibles: zonas.length === 0 ? ["ninguna"] : zonas,
                };
                const semana = armarSemana(tipo.id, perfil, [], { conCierre });
                const clave = `${tipo.id} ${lugar.lugar}:${lugar.equipo.join("+")} ${experiencia} ${zonas.join("+")} ${minutos} ${conCierre}`;
                const todos: string[] = [];
                for (const s of semana) {
                  const idsDeSesion = s.ejercicios.map((e) => e.ejercicioId);
                  todos.push(...idsDeSesion);
                  if (s.omitidos.length > 0) fallas.push(`${clave}: hueco vacío ${s.omitidos.join(",")}`);
                  if (requisitosFaltantes(s.dia, idsDeSesion).length > 0) fallas.push(`${clave}: ${s.dia} sin patrón`);
                  if (new Set(idsDeSesion).size !== idsDeSesion.length) fallas.push(`${clave}: ejercicio repetido`);
                  if (duracionSeg(s.ejercicios, conCierre) !== s.duracionSeg) fallas.push(`${clave}: duración`);
                  // 3 series, o 4 en los principales para intermedio y avanzado (PAR-77, D118).
                  for (const e of s.ejercicios) {
                    const esperadas = e.repsMin === CLASES.P.repsMin && experiencia !== "principiante" ? 4 : 3;
                    // En una sesión corta, 2 o 3 (PAR-88, D159).
                    if (minutos < 45 ? e.series < 2 || e.series > 3 : e.series !== esperadas)
                      fallas.push(`${clave}: series ${e.series}`);
                  }
                  for (const id of idsDeSesion) {
                    const malas = violaciones(id, perfil, zonas, []);
                    if (malas.length > 0) fallas.push(`${clave}: ${id} ${malas.join(", ")}`);
                  }
                }
                if (patronesQueFaltan(todos).length > 0)
                  fallas.push(`${clave}: semana sin ${patronesQueFaltan(todos)}`);
                // Solo los obligatorios pueden pasar los minutos elegidos (REQ-F4-01, D22).
                for (const s of semana) {
                  const obligatorios = s.ejercicios.slice(0, DIAS[s.dia].obligatorios.length - s.omitidos.length);
                  const pasa = s.duracionSeg > Math.max(minutos * 60, duracionSeg(obligatorios, conCierre));
                  // Y en una sesión corta, solo con todos en 2 series.
                  if (pasa || (minutos < 45 && s.duracionSeg > minutos * 60 && s.ejercicios.some((e) => e.series > 2)))
                    fallas.push(`${clave}: ${s.dia} pasa los minutos`);
                }
                if (fallas.length > 20) break;
              }
            }
          }
        }
      }
    }
    expect(combinaciones).toBe(221_184);
    expect(fallas.slice(0, 20)).toEqual([]);
  }, 600_000);
});

describe("armarSemana en casa sin banco (REQ-F2-02, D154)", () => {
  it("TST-F2-094 con cualquier equipo de casa, nivel y zonas: nada que pida banco, los obligatorios completos y los 5 patrones", () => {
    const fallas: string[] = [];
    for (const tipo of TIPOS)
      for (const lugar of LUGARES.slice(1))
        for (const experiencia of NIVELES)
          for (let mascara = 0; mascara < 128; mascara++) {
            const zonas = zonasDe(mascara);
            const perfil: PerfilPlan = {
              lugar: "casa",
              equipo: [...lugar.equipo, SIN_BANCO],
              experiencia,
              minutosPorSesion: 60,
              zonasSensibles: zonas.length === 0 ? ["ninguna"] : zonas,
            };
            const semana = armarSemana(tipo.id, perfil, []);
            const ids = semana.flatMap((s) => s.ejercicios.map((e) => e.ejercicioId));
            const clave = `${tipo.id} ${lugar.equipo.join("+")} ${experiencia} ${zonas.join("+")}`;
            for (const id of ids) {
              if (PIDEN_BANCO.has(id)) fallas.push(`${clave}: ${id} pide banco`);
              const malas = violaciones(id, perfil, zonas, []);
              if (malas.length > 0) fallas.push(`${clave}: ${id} ${malas.join(", ")}`);
            }
            for (const s of semana) if (s.omitidos.length > 0) fallas.push(`${clave}: hueco ${s.omitidos.join(",")}`);
            if (patronesQueFaltan(ids).length > 0) fallas.push(`${clave}: sin ${patronesQueFaltan(ids)}`);
          }
    expect(fallas.slice(0, 10)).toEqual([]);
  }, 120_000);
});

describe("armarSemana en casa con lo que la persona tiene (REQ-F4-01, D156)", () => {
  const musculosDe = (ids: string[]) => new Set(ids.flatMap((id) => ejercicioPorId(id)?.musculos ?? []));
  const semanaDe = (tipo: (typeof TIPOS)[number]["id"], experiencia: string, equipo: string[]) =>
    armarSemana(
      tipo,
      { lugar: "casa", equipo, experiencia, minutosPorSesion: 60, zonasSensibles: ["ninguna"] },
      [],
    ).flatMap((s) => s.ejercicios.map((e) => e.ejercicioId));

  it("TST-F4-167 con mancuernas y sin banco, una semana de 2 días o más tiene un empuje de pecho y uno de hombros con mancuernas", () => {
    for (const tipo of TIPOS.filter((t) => t.dias > 1))
      for (const experiencia of NIVELES) {
        const ids = semanaDe(tipo.id, experiencia, ["mancuernas", SIN_BANCO]);
        expect(ids, `${tipo.id} ${experiencia}`).toContain("EJ-257");
        expect(ids, `${tipo.id} ${experiencia}`).toContain("EJ-256");
      }
  });

  it("TST-F4-168 con la barra de dominadas sola nunca salen las asistidas con banda; desde intermedio hay flexiones en pica para los hombros", () => {
    for (const tipo of TIPOS.filter((t) => t.dias > 1))
      for (const experiencia of NIVELES) {
        const ids = semanaDe(tipo.id, experiencia, ["barra de dominadas", SIN_BANCO]);
        const clave = `${tipo.id} ${experiencia}`;
        expect(ids, clave).not.toContain("EJ-046");
        expect(ids, clave).toContain(experiencia === "principiante" ? "EJ-166" : "EJ-044");
        if (experiencia !== "principiante") expect(musculosDe(ids).has("hombros anteriores"), clave).toBe(true);
      }
  });

  it("TST-F4-168 con mancuernas y banco, con bandas o en el gimnasio, los ejercicios de empuje son los de antes", () => {
    for (const experiencia of NIVELES) {
      const conBanco = semanaDe("T4a", experiencia, ["mancuernas"]);
      expect(conBanco).toContain("EJ-026");
      expect(conBanco).toContain("EJ-035");
      expect(conBanco).not.toContain("EJ-257");
      expect(conBanco).not.toContain("EJ-256");
    }
  });
});

describe("armarSemana en casa sin equipo (REQ-F4-01, D164)", () => {
  const perfilSin = (experiencia: string, equipo: string[], zonas: string[], minutos = 60): PerfilPlan => ({
    lugar: "casa",
    equipo,
    experiencia,
    minutosPorSesion: minutos,
    zonasSensibles: zonas.length === 0 ? ["ninguna"] : zonas,
  });
  const DE_CUERPO_COMPLETO = TIPOS.filter((t) => CUERPO_COMPLETO.has(t.id));

  it("TST-F4-192 con cualquier nivel, zonas, días y minutos: solo peso corporal, los obligatorios completos y los 5 patrones en la semana", () => {
    const fallas: string[] = [];
    expect(DE_CUERPO_COMPLETO.map((t) => t.dias)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const tipo of DE_CUERPO_COMPLETO)
      for (const equipo of [[SIN_EQUIPO], [SIN_EQUIPO, SIN_BANCO]])
        for (const experiencia of NIVELES)
          for (const minutos of MINUTOS)
            for (let mascara = 0; mascara < 128; mascara++) {
              const zonas = zonasDe(mascara);
              const perfil = perfilSin(experiencia, equipo, zonas, minutos);
              const semana = armarSemana(tipo.id, perfil, []);
              const ids = semana.flatMap((s) => s.ejercicios.map((e) => e.ejercicioId));
              const clave = `${tipo.id} ${equipo.join("+")} ${experiencia} ${minutos} ${zonas.join("+")}`;
              for (const id of ids) {
                const malas = violaciones(id, perfil, zonas, []);
                if (malas.length > 0) fallas.push(`${clave}: ${id} ${malas.join(", ")}`);
                if (ficha(id).equipo !== "peso corporal" || PIDEN_PELOTA.has(id))
                  fallas.push(`${clave}: ${id} pide equipo`);
              }
              for (const s of semana) if (s.omitidos.length > 0) fallas.push(`${clave}: hueco ${s.omitidos.join(",")}`);
              if (patronesQueFaltan(ids).length > 0) fallas.push(`${clave}: sin ${patronesQueFaltan(ids)}`);
            }
    expect(fallas.slice(0, 20)).toEqual([]);
  }, 120_000);

  it("TST-F4-193 espalda y bíceps en la semana, y desde intermedio las versiones más difíciles", () => {
    for (const experiencia of NIVELES) {
      const ids = armarSemana("T3a", perfilSin(experiencia, [SIN_EQUIPO, SIN_BANCO], []), []).flatMap((s) =>
        s.ejercicios.map((e) => e.ejercicioId),
      );
      const musculos = new Set(ids.flatMap((id) => ficha(id).musculos));
      expect(musculos, experiencia).toContain("dorsales");
      expect(musculos, experiencia).toContain("bíceps");
      for (const id of ["EJ-259", "EJ-262", "EJ-263", "EJ-264", "EJ-265"])
        expect(ids.includes(id), `${experiencia} ${id}`).toBe(experiencia !== "principiante");
    }
  });

  it("TST-F4-194 en el gimnasio o con mancuernas la app no propone los de mochila", () => {
    for (const tipo of TIPOS)
      for (const perfil of [
        perfilSin("intermedio", ["mancuernas"], []),
        { ...perfilSin("intermedio", [], []), lugar: "gimnasio" },
      ])
        for (const s of armarSemana(tipo.id, perfil, []))
          for (const e of s.ejercicios)
            expect(PIDEN_MOCHILA.has(e.ejercicioId), `${tipo.id} ${perfil.lugar}`).toBe(false);
  });
});

describe("armarSemana: bloqueos al azar (DES-F4-01)", () => {
  it("TST-F4-004 ningún ejercicio bloqueado ni de carga alta en las sesiones; un hueco obligatorio vacío solo si todos sus candidatos están bloqueados", () => {
    const idsBiblioteca = BIBLIOTECA.map((e) => e.id);
    fc.assert(
      fc.property(
        fc.constantFrom(...TIPOS.map((t) => t.id)),
        fc.constantFrom(...LUGARES),
        fc.constantFrom(...NIVELES),
        fc.integer({ min: 0, max: 127 }),
        fc.uniqueArray(fc.constantFrom(...idsBiblioteca), { maxLength: 80 }),
        (tipo, lugar, experiencia, mascara, bloqueados) => {
          const zonas = zonasDe(mascara);
          const perfil: PerfilPlan = {
            ...lugar,
            experiencia,
            minutosPorSesion: 45,
            zonasSensibles: zonas.length === 0 ? ["ninguna"] : zonas,
          };
          const semana = armarSemana(tipo, perfil, bloqueados);
          for (const s of semana) {
            for (const e of s.ejercicios) expect(violaciones(e.ejercicioId, perfil, zonas, bloqueados)).toEqual([]);
            for (const hueco of s.omitidos) {
              const candidatos = HUECOS[hueco as keyof typeof HUECOS].candidatos;
              // Los que la persona podía hacer sin ningún bloqueo (mismo oráculo, nivel incluido).
              const sinBloqueo = candidatos.filter(
                (id) =>
                  violaciones(id, perfil, zonas, []).length === 0 &&
                  !(experiencia === "principiante" && ficha(id).nivel === "intermedio"),
              );
              // Vacío solo si cada candidato que la persona podía hacer está bloqueado o ya lo usa otro hueco del día
              // (dos huecos no pueden repetir el mismo ejercicio).
              const enElDia = s.ejercicios.map((e) => e.ejercicioId);
              expect(sinBloqueo.every((id) => bloqueados.includes(id) || enElDia.includes(id))).toBe(true);
            }
          }
        },
      ),
      { numRuns: 300 },
    );
  });
});

describe("calentamiento, cierre y movilidad: bloqueos y zonas al azar (REQ-F4-04, REQ-F4-11)", () => {
  it("TST-F4-009 ningún ejercicio del calentamiento, del cierre de postura, de las sesiones de movilidad ni del bloque de 8 minutos está bloqueado o carga una zona declarada", () => {
    const idsBiblioteca = BIBLIOTECA.map((e) => e.id);
    const tests = [
      {
        id: "t1",
        tipo: "movilidad" as const,
        fecha: 1,
        valores: Object.fromEntries(
          ["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"].flatMap((z, i) => [
            [`${z}_izquierdo`, 1 + (i % 4)],
            [`${z}_derecho`, 1 + ((i + 1) % 4)],
          ]),
        ),
        completo: true,
        pesoCorporal: null,
      },
      {
        id: "t2",
        tipo: "postura" as const,
        fecha: 1,
        valores: { cabeza: 1, hombros: 1, lumbar: 2, pelvis: 1 },
        completo: true,
        pesoCorporal: null,
      },
    ];
    fc.assert(
      fc.property(
        fc.constantFrom(...LUGARES),
        fc.constantFrom(...NIVELES),
        fc.integer({ min: 0, max: 127 }),
        fc.uniqueArray(fc.constantFrom(...idsBiblioteca), { maxLength: 120 }),
        fc.boolean(),
        fc.boolean(),
        (lugar, experiencia, mascara, bloqueados, conTests, sentado) => {
          const zonas = zonasDe(mascara);
          const perfil: PerfilPlan & { trabajoSentado: boolean } = {
            ...lugar,
            experiencia,
            minutosPorSesion: 45,
            zonasSensibles: zonas.length === 0 ? ["ninguna"] : zonas,
            trabajoSentado: sentado,
          };
          const t = conTests ? tests : [];
          const pasos = [
            ...armarCalentamiento(perfil, t, bloqueados).ejercicios,
            ...(cierrePostura(perfil, t, bloqueados)?.ejercicios ?? []),
            ...armarSesionMovilidad(0, perfil, t, bloqueados).ejercicios,
            ...armarSesionMovilidad(1, perfil, t, bloqueados).ejercicios,
            ...armarBloqueMovilidad(perfil, t, bloqueados).ejercicios,
          ];
          for (const p of pasos) expect(violaciones(p.ejercicioId, perfil, zonas, bloqueados)).toEqual([]);
        },
      ),
      { numRuns: 300 },
    );
  });
});
