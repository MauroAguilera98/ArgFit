// REQ-F4-01 · REQ-F4-02 · TST-F4-002 · TST-F4-003 · TST-F4-004 · TASK-F4-01
// Las 184.320 combinaciones de DES-F4-01 (10 tipos × 8 lugares y equipos × 3 niveles × 128 zonas × 3 duraciones ×
// con o sin cierre) y el test de propiedades con bloqueos al azar.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId, ZONAS_CARGA } from "../catalogo/biblioteca";
import { HUECOS, TIPOS } from "../catalogo/plantillas";
import { armarSemana, duracionSeg, type PerfilPlan, patronesQueFaltan, proponible, requisitosFaltantes } from "./plan";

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

const ficha = (id: string) => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

describe("armarSemana: todas las combinaciones (DES-F4-01)", () => {
  it("TST-F4-003 las 184.320 combinaciones: 0 huecos obligatorios vacíos, patrones por sesión y por semana, minutos y filtros", () => {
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
                  for (const e of s.ejercicios) if (e.series !== 3) fallas.push(`${clave}: series ${e.series}`);
                  for (const id of idsDeSesion) {
                    if (!proponible(ficha(id), perfil, [])) fallas.push(`${clave}: ${id} viola un filtro`);
                  }
                }
                if (patronesQueFaltan(todos).length > 0)
                  fallas.push(`${clave}: semana sin ${patronesQueFaltan(todos)}`);
                // Solo los obligatorios pueden pasar los minutos elegidos (REQ-F4-01, D22).
                for (const s of semana) {
                  const soloOblig = armarSemana(tipo.id, perfil, [], { conCierre, minutos: 0 }).find(
                    (x) => x.dia === s.dia,
                  );
                  if (s.duracionSeg > Math.max(minutos * 60, soloOblig?.duracionSeg ?? 0))
                    fallas.push(`${clave}: ${s.dia} pasa los minutos`);
                }
                if (fallas.length > 20) break;
              }
            }
          }
        }
      }
    }
    expect(combinaciones).toBe(184_320);
    expect(fallas.slice(0, 20)).toEqual([]);
  }, 600_000);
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
            for (const e of s.ejercicios) {
              expect(bloqueados).not.toContain(e.ejercicioId);
              expect(proponible(ficha(e.ejercicioId), perfil, bloqueados)).toBe(true);
            }
            for (const hueco of s.omitidos) {
              const candidatos = HUECOS[hueco as keyof typeof HUECOS].candidatos;
              const sinBloqueo = candidatos.filter((id) => proponible(ficha(id), perfil, []));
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
