// REQ-F4-04 · REQ-F4-05 · REQ-F4-10 · REQ-F4-11 · TST-F4-008 · TST-F4-009 · TST-F4-010 · TST-F4-011 · TST-F4-023 · TST-F4-024 · TST-F4-025 · TST-F4-026 · TST-F4-035 · TST-F4-027 · TASK-F4-02 · TASK-F4-16 · REQ-F5-25 · TST-F5-072 · TST-F5-073 · TASK-F5-16
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId, ZONAS_CARGA } from "../catalogo/biblioteca";
import {
  AVISO_SIN_TEST,
  armarBloqueMovilidad,
  armarCalentamiento,
  armarSesionMovilidad,
  cierrePostura,
  DINAMICOS_DE_ZONA,
  indiceMasCorta,
  PATRON_DE_ZONA,
  vueltaALaCalma,
  zonasDebiles,
} from "./calentamiento";
import { diasDeMovilidad, diasPropuestos, moverSesion, sesionDeHoy, sesionesDeSemana, validarDiasSemana } from "./dias";
import { armarSemana, type PerfilPlan, proponible } from "./plan";
import { estadoSemana } from "./semana";
import { semanaDe } from "./tiempo";
import type { Plan, TestFisico } from "./tipos";

const perfil = (p: Partial<PerfilPlan> = {}): PerfilPlan => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 45,
  zonasSensibles: ["ninguna"],
  trabajoSentado: false,
  ...p,
});

const FECHA = new Date(2026, 10, 2, 12, 0).getTime();
const testFisico = (tipo: string, valores: Record<string, number>, completo = true, fecha = FECHA): TestFisico => ({
  id: `t-${tipo}-${fecha}`,
  tipo,
  fecha,
  valores,
  completo,
  pesoCorporal: null,
});
const movilidadCon = (z: Record<string, number>): TestFisico => {
  const base: Record<string, number> = { hombros: 4, toracica: 4, cadera: 4, isquiotibiales: 4, tobillos: 4, ...z };
  const valores: Record<string, number> = {};
  for (const [k, v] of Object.entries(base)) {
    valores[`${k}_izquierdo`] = v;
    valores[`${k}_derecho`] = v;
  }
  return testFisico("movilidad", valores);
};
const posturaCon = (n: number): TestFisico =>
  testFisico("postura", { cabeza: n, hombros: n, lumbar: n, pelvis: n }, true, FECHA + 1);

const patronesDeZonas = (ids: string[]) => new Set(ids.map((id) => ejercicioPorId(id)?.patron));

describe("calentamiento (DES-F4-04)", () => {
  it("TST-F4-008 el calentamiento sale de los ejercicios dinámicos de cada zona débil, no de los estiramientos sostenidos", () => {
    const c = armarCalentamiento(perfil(), [movilidadCon({ cadera: 1, isquiotibiales: 2 })], []);
    expect(c.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-106", "EJ-119", "EJ-092", "EJ-111"]);
  });

  it("TST-F4-009 sin test, el calentamiento general toma el primer dinámico de cada zona", () => {
    const c = armarCalentamiento(perfil(), [], []);
    expect(c.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-080", "EJ-083", "EJ-106", "EJ-093"]);
  });

  it("TST-F4-008 si los dinámicos de la zona están bloqueados, el calentamiento sigue con el resto de la zona", () => {
    const bloqueados = [...(DINAMICOS_DE_ZONA.cadera ?? []), ...(DINAMICOS_DE_ZONA.tobillos ?? [])];
    const c = armarCalentamiento(perfil(), [movilidadCon({ cadera: 1, tobillos: 2 })], bloqueados);
    expect(c.ejercicios).toHaveLength(4);
    expect(c.ejercicios.some((e) => bloqueados.includes(e.ejercicioId))).toBe(false);
    expect(patronesDeZonas(c.ejercicios.map((e) => e.ejercicioId))).toEqual(new Set(["cadera", "tobillos"]));
  });

  it("los dinámicos de cada zona existen en la biblioteca, son de movilidad y de esa zona", () => {
    for (const [zona, ids] of Object.entries(DINAMICOS_DE_ZONA)) {
      for (const id of ids) {
        const e = ejercicioPorId(id);
        expect(e?.tipo, id).toBe("movilidad");
        expect(e?.patron, id).toBe(PATRON_DE_ZONA[zona]);
      }
    }
  });

  it("TST-F4-008 con cadera 1 y tobillos 2 como zonas más bajas, el calentamiento es de cadera y tobillos y dura de 4 a 6 minutos", () => {
    const tests = [movilidadCon({ cadera: 1, tobillos: 2, hombros: 3 })];
    expect(zonasDebiles(tests)).toEqual(["cadera", "tobillos"]);
    const c = armarCalentamiento(perfil(), tests, []);
    expect(c.general).toBe(false);
    const patrones = patronesDeZonas(c.ejercicios.map((e) => e.ejercicioId));
    expect(patrones).toEqual(new Set(["cadera", "tobillos"]));
    expect(c.duracionSeg).toBeGreaterThanOrEqual(4 * 60);
    expect(c.duracionSeg).toBeLessThanOrEqual(6 * 60);
  });

  it("TST-F4-009 sin test de movilidad, el calentamiento es general, lo dice y no inventa una zona débil", () => {
    expect(zonasDebiles([])).toBeNull();
    const c = armarCalentamiento(perfil(), [], []);
    expect(c.general).toBe(true);
    expect(c.aviso).toBe(AVISO_SIN_TEST);
    expect(c.zonas).toEqual([]);
    expect(c.duracionSeg).toBeGreaterThanOrEqual(4 * 60);
    // Un test a medias no cuenta como test (REQ-F3-07).
    expect(zonasDebiles([testFisico("movilidad", { hombros_izquierdo: 0 }, false)])).toBeNull();
  });

  it("TST-F4-008 con la zona lumbar declarada, el calentamiento no incluye ejercicios de carga alta para ella", () => {
    const p = perfil({ zonasSensibles: ["lumbar"] });
    const c = armarCalentamiento(p, [movilidadCon({ toracica: 0, cadera: 1 })], []);
    for (const e of c.ejercicios) expect(ejercicioPorId(e.ejercicioId)?.cargaAltaPara ?? []).not.toContain("lumbar");
    expect(c.duracionSeg).toBeGreaterThanOrEqual(4 * 60);
  });
});

describe("cierre de postura (REQ-F4-05)", () => {
  it("TST-F4-010 con trabajo sentado la sesión termina con un cierre de 2 a 4 minutos de ejercicios de postura", () => {
    const c = cierrePostura(perfil({ trabajoSentado: true }), [], []);
    expect(c).not.toBeNull();
    expect(c?.duracionSeg).toBeGreaterThanOrEqual(2 * 60);
    expect(c?.duracionSeg).toBeLessThanOrEqual(4 * 60);
    for (const e of c?.ejercicios ?? []) expect(ejercicioPorId(e.ejercicioId)?.tipo).toBe("postura");
  });

  it("TST-F4-010 con postura menor a 60 y sin trabajo sentado también hay cierre", () => {
    expect(cierrePostura(perfil(), [posturaCon(1)], [])).not.toBeNull();
  });

  it("TST-F4-011 con postura 75 y sin trabajo sentado no hay cierre propuesto", () => {
    expect(cierrePostura(perfil(), [posturaCon(3)], [])).toBeNull();
    expect(cierrePostura(perfil(), [], [])).toBeNull();
  });

  it("TST-F4-010 con zonas declaradas y ejercicios bloqueados el cierre no los propone", () => {
    const todos = BIBLIOTECA.filter((e) => e.tipo === "postura");
    const bloqueados = todos.slice(0, 3).map((e) => e.id);
    const c = cierrePostura(perfil({ trabajoSentado: true, zonasSensibles: ["lumbar", "cervical"] }), [], bloqueados);
    for (const e of c?.ejercicios ?? []) {
      expect(bloqueados).not.toContain(e.ejercicioId);
      const ficha = ejercicioPorId(e.ejercicioId);
      expect(ficha).toBeDefined();
      if (ficha !== undefined)
        expect(proponible(ficha, perfil({ zonasSensibles: ["lumbar", "cervical"] }), bloqueados)).toBe(true);
    }
  });
});

describe("sesiones de movilidad (REQ-F4-11)", () => {
  const ENTRENO = [1, 3, 5];

  it("TST-F4-026 plan de 3 días con hombros débil: 2 sesiones opcionales en días de descanso, de 8 a 20 minutos, con hombros", () => {
    expect(diasDeMovilidad(ENTRENO)).toEqual([2, 4]);
    const tests = [movilidadCon({ hombros: 0, cadera: 1 })];
    for (const v of [0, 1] as const) {
      const s = armarSesionMovilidad(v, perfil(), tests, []);
      expect(s.duracionSeg).toBeGreaterThanOrEqual(8 * 60);
      expect(s.duracionSeg).toBeLessThanOrEqual(20 * 60);
      expect(patronesDeZonas(s.ejercicios.map((e) => e.ejercicioId)).has(PATRON_DE_ZONA.hombros)).toBe(true);
    }
    const a = armarSesionMovilidad(0, perfil(), tests, []).ejercicios.map((e) => e.ejercicioId);
    const b = armarSesionMovilidad(1, perfil(), tests, []).ejercicios.map((e) => e.ejercicioId);
    expect(b).not.toEqual(a);
  });

  it("TST-F4-026 los días de movilidad por defecto coinciden con la tabla de DES-F4-03", () => {
    const esperado: Record<number, number[]> = { 1: [1, 4], 2: [2, 5], 3: [2, 4], 4: [3, 6], 5: [4, 7], 6: [7] };
    for (const n of [1, 2, 3, 4, 5, 6]) expect(diasDeMovilidad(diasPropuestos(n))).toEqual(esperado[n]);
  });

  it("TST-F4-035 con 6 días: 1 sesión el domingo y un bloque de 8 minutos al final de la sesión de fuerza más corta", () => {
    expect(diasDeMovilidad(diasPropuestos(6))).toEqual([7]);
    const semana = armarSemana("T6", perfil(), []);
    const i = indiceMasCorta(semana.map((s) => s.duracionSeg));
    expect(semana[i]?.duracionSeg).toBe(Math.min(...semana.map((s) => s.duracionSeg)));
    expect(indiceMasCorta([300, 200, 200])).toBe(1);
    const bloque = armarBloqueMovilidad(perfil(), [], []);
    expect(bloque.duracionSeg).toBe(8 * 60);
  });

  it("TST-F4-026 con las 7 zonas declaradas siguen quedando de 8 a 20 minutos de movilidad", () => {
    const p = perfil({ zonasSensibles: [...ZONAS_CARGA], experiencia: "principiante" });
    for (const v of [0, 1] as const) {
      const s = armarSesionMovilidad(v, p, [], []);
      expect(s.duracionSeg).toBeGreaterThanOrEqual(8 * 60);
      expect(s.duracionSeg).toBeLessThanOrEqual(20 * 60);
    }
  });

  it("TST-F4-027 un plan de 4 días cuenta la semana como cumplida con las sesiones de fuerza, sin las de movilidad", () => {
    const planes: Plan[] = [{ id: "p", desde: 0, versionRutinaId: "v", diasSemana: [1, 2, 4, 5], movimientos: [] }];
    const semana = "2026-11-02";
    const mov = { sesiones: [], series: [], planes };
    // Sin ninguna sesión no se cumple; las sesiones de movilidad no figuran en `diasSemana`, no suman a lo planificado.
    expect(estadoSemana(semana, mov, []).planificadas).toBe(4);
    expect(diasDeMovilidad([1, 2, 4, 5])).toHaveLength(2);
  });
});

describe("días de la semana (REQ-F4-10)", () => {
  const plan = { diasSemana: [1, 3, 5], movimientos: [] as Plan["movimientos"] };
  const lunes = "2026-11-30";

  it("TST-F4-023 al mover la sesión del miércoles al jueves, el jueves muestra esa sesión y el miércoles queda de descanso", () => {
    const r = moverSesion(plan, "2026-12-02", "2026-12-03");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const dias = sesionesDeSemana(lunes, { ...plan, movimientos: r.movimientos });
    expect(dias.find((d) => d.diaLogico === "2026-12-03")?.indice).toBe(1);
    expect(dias.some((d) => d.diaLogico === "2026-12-02")).toBe(false);
  });

  it("TST-F4-024 mover del viernes al lunes de la semana siguiente se rechaza y explica la misma semana", () => {
    const r = moverSesion(plan, "2026-12-04", "2026-12-07");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/misma semana/);
    // A un día que ya tiene sesión tampoco.
    expect(moverSesion(plan, "2026-12-04", "2026-11-30").ok).toBe(false);
  });

  it("TST-F4-025 con una sesión el martes, el miércoles a las 02:00 todavía figura como la de hoy", () => {
    const p = { diasSemana: [2], movimientos: [] as Plan["movimientos"] };
    const miercoles2am = new Date(2026, 11, 2, 2, 0).getTime();
    expect(semanaDe(miercoles2am)).toBe(lunes);
    expect(sesionDeHoy(miercoles2am, p)?.diaLogico).toBe("2026-12-01");
    const miercoles5am = new Date(2026, 11, 2, 5, 0).getTime();
    expect(sesionDeHoy(miercoles5am, p)).toBeNull();
  });

  it("TST-F4-023 mover dos veces la misma sesión no deja cadenas y volver al día original borra el movimiento", () => {
    const uno = moverSesion(plan, "2026-12-02", "2026-12-03");
    if (!uno.ok) throw new Error("no movió");
    const dos = moverSesion({ ...plan, movimientos: uno.movimientos }, "2026-12-03", "2026-12-02");
    expect(dos.ok && dos.movimientos).toEqual([]);
  });

  it("TST-F4-030 los días de entrenamiento van de 1 a 6 distintos: 7 se rechaza con el motivo del descanso", () => {
    expect(validarDiasSemana([1, 2, 3, 4, 5, 6]).ok).toBe(true);
    const siete = validarDiasSemana([1, 2, 3, 4, 5, 6, 7]);
    expect(siete.ok).toBe(false);
    if (!siete.ok) expect(siete.motivo).toMatch(/descanso/);
    expect(validarDiasSemana([]).ok).toBe(false);
    expect(validarDiasSemana([1, 1]).ok).toBe(false);
    expect(validarDiasSemana([0, 2]).ok).toBe(false);
  });
});

describe("vuelta a la calma (REQ-F5-25)", () => {
  it("TST-F5-072 sin test arma 3 estiramientos de 60 s de zonas distintas, que no son los dinámicos del calentamiento", () => {
    const v = vueltaALaCalma(perfil(), [], []);
    expect(v).toHaveLength(3);
    expect(v.every((p) => p.segundos === 60)).toBe(true);
    const dinamicos = new Set(Object.values(DINAMICOS_DE_ZONA).flat());
    expect(v.some((p) => dinamicos.has(p.ejercicioId))).toBe(false);
    const ids = v.map((p) => p.ejercicioId);
    expect(new Set(ids).size).toBe(3);
    expect(new Set(ids.map((id) => BIBLIOTECA.find((e) => e.id === id)?.patron)).size).toBe(3);
    for (const id of ids) expect(BIBLIOTECA.find((e) => e.id === id)?.tipo).toBe("movilidad");
  });

  it("TST-F5-073 no repite lo excluido, respeta bloqueos y zonas declaradas, y sin candidatos queda vacía", () => {
    const primera = vueltaALaCalma(perfil(), [], []);
    const otra = vueltaALaCalma(
      perfil(),
      [],
      [],
      primera.map((p) => p.ejercicioId),
    );
    expect(otra.some((p) => primera.some((x) => x.ejercicioId === p.ejercicioId))).toBe(false);
    const bloqueados = primera.map((p) => p.ejercicioId);
    expect(vueltaALaCalma(perfil(), [], bloqueados).some((p) => bloqueados.includes(p.ejercicioId))).toBe(false);
    // Con cada zona declarada (y con las 2 zonas débiles en todas las del test), nada de carga alta para esa zona.
    const debilEnTodo = testFisico("movilidad", { hombros: 1, toracica: 1, cadera: 1, isquiotibiales: 1, tobillos: 1 });
    for (const zona of ZONAS_CARGA) {
      for (const tests of [[], [debilEnTodo]]) {
        for (const p of vueltaALaCalma(perfil({ zonasSensibles: [zona] }), tests, [])) {
          expect(BIBLIOTECA.find((x) => x.id === p.ejercicioId)?.cargaAltaPara ?? []).not.toContain(zona);
        }
      }
    }
    const todos = BIBLIOTECA.filter((e) => e.tipo === "movilidad").map((e) => e.id);
    expect(vueltaALaCalma(perfil(), [], todos)).toEqual([]);
  });
});
