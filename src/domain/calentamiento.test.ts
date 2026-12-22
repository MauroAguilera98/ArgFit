// REQ-F4-10 · TST-F4-162 · TASK-D3-28
// REQ-F4-04 · REQ-F4-05 · REQ-F4-10 · REQ-F4-11 · TST-F4-008 · TST-F4-009 · TST-F4-010 · TST-F4-011 · TST-F4-023 · TST-F4-024 · TST-F4-025 · TST-F4-026 · TST-F4-035 · TST-F4-027 · TASK-F4-02 · TASK-F4-16 · REQ-F5-25 · TST-F5-072 · TST-F5-073 · TASK-F5-16 · TST-F4-132 · TST-F4-133 · TST-F4-134 · TST-F5-080 · TASK-F4-29 · REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TASK-F4-30
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId, ZONAS_CARGA } from "../catalogo/biblioteca";
import {
  AVISO_SESION_SIN_TEST,
  AVISO_SIN_TEST,
  armarBloqueMovilidad,
  armarCalentamiento,
  armarSesionMovilidad,
  cierrePostura,
  correspondeCierre,
  DINAMICOS_DE_ZONA,
  indiceMasCorta,
  PATRON_DE_ZONA,
  patronesDeLaSesion,
  SEG_CALENTAMIENTO,
  sumaRefuerzoPostura,
  vueltaALaCalma,
  ZONAS_DE_PATRON,
  zonasDebiles,
  zonasDeLaSesion,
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

describe("refuerzo de postura a elección de la rutina (REQ-F4-36, DES-F4-15)", () => {
  const sentado = perfil({ trabajoSentado: true });
  const sinSentarBuena = perfil();
  const buena = [posturaCon(3)];

  it("TST-F4-135 con la elección en sí hay refuerzo aunque la postura sea 75 y no haya trabajo sentado", () => {
    expect(sumaRefuerzoPostura(true, sinSentarBuena, buena)).toBe(true);
    expect(sumaRefuerzoPostura(true, sinSentarBuena, [])).toBe(true);
    const c = cierrePostura(sinSentarBuena, buena, [], true);
    expect(c).not.toBeNull();
    expect(c?.duracionSeg).toBeGreaterThanOrEqual(2 * 60);
    expect(c?.duracionSeg).toBeLessThanOrEqual(4 * 60);
    for (const e of c?.ejercicios ?? []) expect(ejercicioPorId(e.ejercicioId)?.tipo).toBe("postura");
  });

  it("TST-F4-136 con la elección en no no hay refuerzo aunque haya trabajo sentado o postura menor a 60", () => {
    expect(sumaRefuerzoPostura(false, sentado, [posturaCon(1)])).toBe(false);
    expect(cierrePostura(sentado, [], [], false)).toBeNull();
    expect(cierrePostura(perfil(), [posturaCon(1)], [], false)).toBeNull();
  });

  it("TST-F4-136 con no, los estiramientos se siguen armando", () => {
    expect(vueltaALaCalma(sentado, [], [], [], null).length).toBeGreaterThan(0);
  });

  it("TST-F4-137 un valor que no es booleano no cuenta como elección: vale la regla anterior", () => {
    // Se fuerza el tipo: simula un dato guardado dañado que llegó hasta acá.
    for (const raro of ["si", 1, 0, null, ""] as unknown as boolean[]) {
      expect(sumaRefuerzoPostura(raro, sentado, [])).toBe(true);
      expect(sumaRefuerzoPostura(raro, sinSentarBuena, buena)).toBe(false);
    }
  });

  it("TST-F4-137 sin elección guardada vale la regla anterior, igual que correspondeCierre", () => {
    for (const [p, t] of [
      [sentado, []],
      [sentado, buena],
      [sinSentarBuena, buena],
      [sinSentarBuena, []],
      [sinSentarBuena, [posturaCon(1)]],
    ] as const) {
      expect(sumaRefuerzoPostura(undefined, p, t)).toBe(correspondeCierre(p, t));
      expect(cierrePostura(p, t, [], undefined) !== null).toBe(correspondeCierre(p, t));
      // Sin el argumento es lo mismo que sin elección.
      expect(cierrePostura(p, t, [])).toEqual(cierrePostura(p, t, [], undefined));
    }
  });

  it("TST-F4-138 el valor inicial de la pregunta sale de la misma regla: sí con trabajo sentado, no sin trabajo sentado y sin test", () => {
    expect(sumaRefuerzoPostura(undefined, sentado, [])).toBe(true);
    expect(sumaRefuerzoPostura(undefined, sinSentarBuena, [])).toBe(false);
  });

  it("TST-F4-135 aun con sí, si no quedan 2 minutos de ejercicios de postura proponibles no se ofrece", () => {
    const todos = BIBLIOTECA.filter((e) => e.tipo === "postura").map((e) => e.id);
    expect(cierrePostura(sinSentarBuena, buena, todos, true)).toBeNull();
    expect(cierrePostura(sinSentarBuena, buena, todos.slice(0, todos.length - 1), true)).toBeNull();
  });

  it("TST-F4-135 con sí el refuerzo pasa por los mismos filtros: zonas declaradas y bloqueos", () => {
    const todos = BIBLIOTECA.filter((e) => e.tipo === "postura");
    const bloqueados = todos.slice(0, 2).map((e) => e.id);
    const p = perfil({ zonasSensibles: ["lumbar", "cervical"] });
    for (const e of cierrePostura(p, buena, bloqueados, true)?.ejercicios ?? []) {
      expect(bloqueados).not.toContain(e.ejercicioId);
      const ficha = ejercicioPorId(e.ejercicioId);
      expect(ficha !== undefined && proponible(ficha, p, bloqueados)).toBe(true);
    }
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

  it("TST-F4-162 cuatro días de cuerpo completo quedan separados: una sola vez hay dos sesiones pegadas, no dos", () => {
    const pegadas = (dias: number[]) => dias.filter((d) => dias.includes((d % 7) + 1)).length;
    expect(diasPropuestos(4, true)).toEqual([1, 3, 5, 6]);
    expect(pegadas(diasPropuestos(4, true))).toBe(1);
    expect(pegadas(diasPropuestos(4))).toBe(2);
    // Torso y pierna sigue en pares: cada día pegado trabaja otra cosa. Con otra cantidad de días no cambia nada.
    expect(diasPropuestos(4)).toEqual([1, 2, 4, 5]);
    for (const n of [1, 2, 3, 5, 6]) expect(diasPropuestos(n, true)).toEqual(diasPropuestos(n));
    expect(validarDiasSemana(diasPropuestos(4, true)).ok).toBe(true);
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

// ---------------------------------------------------------------------------------------------------------------
// D128 (TASK-F4-29): el calentamiento y la vuelta a la calma salen de los ejercicios de la sesión.
// ---------------------------------------------------------------------------------------------------------------

/** Zona del test de un ejercicio de movilidad (por su patrón), o undefined. */
const zonaDe = (id: string): string | undefined =>
  Object.keys(PATRON_DE_ZONA).find((z) => PATRON_DE_ZONA[z] === ejercicioPorId(id)?.patron);
const zonasDePasos = (pasos: readonly { ejercicioId: string }[]) => pasos.map((p) => zonaDe(p.ejercicioId));
const EMPUJE = ["empuje"];
const PIERNAS = ["piernas"];
const COMPLETO = ["empuje", "tirón", "piernas", "bisagra de cadera"];
const ids = (pasos: readonly { ejercicioId: string }[]) => pasos.map((p) => p.ejercicioId);

describe("zonas de la sesión (DES-F4-04, D128)", () => {
  it("TST-F4-132 cada patrón aporta las zonas de la tabla y ordena por puntos; a igualdad, el orden de las zonas", () => {
    expect(zonasDeLaSesion(EMPUJE, null)).toEqual(["hombros", "toracica"]);
    expect(zonasDeLaSesion(["tirón"], null)).toEqual(["hombros", "toracica"]);
    expect(zonasDeLaSesion(PIERNAS, null)).toEqual(["cadera", "tobillos"]);
    expect(zonasDeLaSesion(["bisagra de cadera"], null)).toEqual(["cadera", "isquiotibiales"]);
    // cadera 2, isquiotibiales 1, tobillos 1: empate entre las dos últimas por el orden de ZONAS_MOVILIDAD.
    expect(zonasDeLaSesion(["piernas", "bisagra de cadera"], null)).toEqual(["cadera", "isquiotibiales", "tobillos"]);
    expect(zonasDeLaSesion(["empuje", "empuje", "piernas"], null)).toEqual([
      "hombros",
      "toracica",
      "cadera",
      "tobillos",
    ]);
    expect(zonasDeLaSesion(["piernas", "piernas", "empuje"], null)).toEqual([
      "cadera",
      "tobillos",
      "hombros",
      "toracica",
    ]);
    expect(zonasDeLaSesion(COMPLETO, null)).toEqual(["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"]);
  });

  it("TST-F4-133 las zonas débiles con puntos van primero, en su orden; las que la sesión no trabaja no entran", () => {
    expect(zonasDeLaSesion(COMPLETO, ["tobillos", "isquiotibiales"])).toEqual([
      "tobillos",
      "isquiotibiales",
      "hombros",
      "toracica",
      "cadera",
    ]);
    expect(zonasDeLaSesion(EMPUJE, ["tobillos", "isquiotibiales"])).toEqual(["hombros", "toracica"]);
    expect(zonasDeLaSesion(EMPUJE, ["toracica", "cadera"])).toEqual(["toracica", "hombros"]);
    expect(zonasDeLaSesion(EMPUJE, ["toracica", "toracica"])).toEqual(["toracica", "hombros"]);
  });

  it("TST-F4-134 sin patrones que aporten zonas devuelve null (core, acondicionamiento, desconocidos o vacío)", () => {
    expect(zonasDeLaSesion([], null)).toBeNull();
    expect(zonasDeLaSesion(["core", "acondicionamiento"], ["hombros", "cadera"])).toBeNull();
    // Un patrón raro (de un dato importado) no toma nada del prototipo del objeto.
    expect(zonasDeLaSesion(["toString", "constructor", "postura", "hombros"], null)).toBeNull();
  });

  it("[SUPUESTO] la tabla de patrones solo nombra zonas del test de movilidad", () => {
    for (const zonas of Object.values(ZONAS_DE_PATRON)) {
      for (const z of zonas) expect(Object.keys(PATRON_DE_ZONA)).toContain(z);
    }
  });

  it("los patrones salen de las fichas de fuerza de los ids, propios incluidos; los ids desconocidos no aportan", () => {
    const propio = { id: "P-1", patron: "piernas", tipo: "fuerza" as const };
    const movilidadPropia = { id: "P-2", patron: "hombros", tipo: "movilidad" as const };
    const fichas = [...BIBLIOTECA, propio, movilidadPropia];
    expect(patronesDeLaSesion(["EJ-025", "P-1", "P-2", "EJ-NO-EXISTE"], fichas)).toEqual(["empuje", "piernas"]);
    // Un ejercicio de movilidad de la biblioteca en la rutina no aporta zonas.
    const mov = BIBLIOTECA.find((e) => e.tipo === "movilidad");
    expect(patronesDeLaSesion([mov?.id ?? ""], fichas)).toEqual([]);
  });
});

describe("calentamiento según los ejercicios de la sesión (REQ-F4-04, D128)", () => {
  it("TST-F4-132 empuje, piernas y cuerpo completo dan calentamientos distintos, cada uno de sus zonas, de 4 a 6 minutos", () => {
    const empuje = armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(EMPUJE, null));
    const piernas = armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(PIERNAS, null));
    const completo = armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(COMPLETO, null));
    expect(zonasDePasos(empuje.ejercicios)).toEqual(["hombros", "hombros", "toracica", "toracica"]);
    expect(zonasDePasos(piernas.ejercicios)).toEqual(["cadera", "cadera", "tobillos", "tobillos"]);
    expect(zonasDePasos(completo.ejercicios)).toEqual(["hombros", "toracica", "cadera", "isquiotibiales"]);
    for (const c of [empuje, piernas, completo]) {
      expect(c.ejercicios).toHaveLength(4);
      expect(c.ejercicios.every((p) => p.segundos === SEG_CALENTAMIENTO)).toBe(true);
      expect(c.duracionSeg).toBeGreaterThanOrEqual(4 * 60);
      expect(c.duracionSeg).toBeLessThanOrEqual(6 * 60);
      expect(c.general).toBe(false);
    }
    expect(new Set([empuje, piernas, completo].map((c) => ids(c.ejercicios).join())).size).toBe(3);
    expect(empuje.zonas).toEqual(["hombros", "toracica"]);
    expect(completo.zonas).toEqual(["hombros", "toracica", "cadera", "isquiotibiales"]);
  });

  it("TST-F4-132 con 3 zonas, 2 de la primera y 1 de cada una de las otras dos; primero los dinámicos", () => {
    const c = armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(["piernas", "bisagra de cadera"], null));
    expect(zonasDePasos(c.ejercicios)).toEqual(["cadera", "cadera", "isquiotibiales", "tobillos"]);
    expect(ids(c.ejercicios)).toEqual([
      ...(DINAMICOS_DE_ZONA.cadera ?? []).slice(0, 2),
      DINAMICOS_DE_ZONA.isquiotibiales?.[0],
      DINAMICOS_DE_ZONA.tobillos?.[0],
    ]);
  });

  it("TST-F4-008 con cadera 1 y tobillos 2 y una sesión de piernas, el calentamiento es de cadera y tobillos, de 4 a 6 minutos", () => {
    const tests = [movilidadCon({ cadera: 1, tobillos: 2 })];
    const c = armarCalentamiento(perfil(), tests, [], null, zonasDeLaSesion(PIERNAS, zonasDebiles(tests)));
    expect(new Set(zonasDePasos(c.ejercicios))).toEqual(new Set(["cadera", "tobillos"]));
    expect(c.duracionSeg).toBeGreaterThanOrEqual(4 * 60);
    expect(c.duracionSeg).toBeLessThanOrEqual(6 * 60);
    expect(c.aviso).toBeNull();
  });

  it("TST-F4-133 con tobillos e isquiotibiales como zonas más bajas, el cuerpo completo empieza por ellas; el empuje no las tiene", () => {
    const tests = [movilidadCon({ tobillos: 1, isquiotibiales: 2 })];
    const debiles = zonasDebiles(tests);
    expect(debiles).toEqual(["tobillos", "isquiotibiales"]);
    const completo = armarCalentamiento(perfil(), tests, [], debiles, zonasDeLaSesion(COMPLETO, debiles));
    expect(zonasDePasos(completo.ejercicios)).toEqual(["tobillos", "isquiotibiales", "hombros", "toracica"]);
    const empuje = armarCalentamiento(perfil(), tests, [], debiles, zonasDeLaSesion(EMPUJE, debiles));
    expect(zonasDePasos(empuje.ejercicios).some((z) => z === "tobillos" || z === "isquiotibiales")).toBe(false);
    expect(empuje.ejercicios).toHaveLength(4);
  });

  it("TST-F4-009 sin test, sale de los ejercicios de la sesión con el aviso de que falta el test; sin zonas, el general", () => {
    const deSesion = armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(EMPUJE, null));
    expect(deSesion.general).toBe(false);
    expect(deSesion.aviso).toBe(AVISO_SESION_SIN_TEST);
    expect(deSesion.aviso).toMatch(/falta el test/i);
    const soloCore = armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(["core"], null));
    expect(soloCore).toEqual(armarCalentamiento(perfil(), [], []));
    expect(soloCore.general).toBe(true);
    expect(soloCore.aviso).toBe(AVISO_SIN_TEST);
  });

  it("TST-F4-134 empuje con el hombro declarado o con lo de hombros bloqueado: nada bloqueado ni de carga alta, y se completa hasta 4", () => {
    const deHombros = BIBLIOTECA.filter((e) => e.tipo === "movilidad" && e.patron === PATRON_DE_ZONA.hombros).map(
      (e) => e.id,
    );
    const zonas = zonasDeLaSesion(EMPUJE, null);
    const casos: [PerfilPlan, string[]][] = [
      [perfil({ zonasSensibles: ["hombro"] }), []],
      [perfil(), deHombros],
      [perfil({ zonasSensibles: ["hombro"] }), deHombros],
    ];
    for (const [p, bloqueados] of casos) {
      const c = armarCalentamiento(p, [], bloqueados, null, zonas);
      expect(c.ejercicios).toHaveLength(4);
      expect(c.duracionSeg).toBeGreaterThanOrEqual(4 * 60);
      for (const paso of c.ejercicios) {
        expect(bloqueados).not.toContain(paso.ejercicioId);
        const ficha = ejercicioPorId(paso.ejercicioId);
        if (p.zonasSensibles.includes("hombro")) expect(ficha?.cargaAltaPara ?? []).not.toContain("hombro");
        if (ficha !== undefined) expect(proponible(ficha, p, bloqueados)).toBe(true);
      }
    }
    // Con todo hombros bloqueado, se completa primero con la otra zona de la sesión (columna torácica).
    const sinHombros = armarCalentamiento(perfil(), [], deHombros, null, zonas);
    expect(zonasDePasos(sinHombros.ejercicios).slice(0, 2)).toEqual(["toracica", "toracica"]);
  });

  it("TST-F4-134 una sesión solo de core recibe el calentamiento de las zonas débiles", () => {
    const tests = [movilidadCon({ cadera: 1, tobillos: 2 })];
    const c = armarCalentamiento(perfil(), tests, [], null, zonasDeLaSesion(["core"], zonasDebiles(tests)));
    expect(c).toEqual(armarCalentamiento(perfil(), tests, []));
    expect(new Set(zonasDePasos(c.ejercicios))).toEqual(new Set(["cadera", "tobillos"]));
  });

  it("sin el argumento nuevo (o con null o sin zonas) da exactamente lo mismo que antes", () => {
    const testsVarios = [[], [movilidadCon({ cadera: 1, tobillos: 2 })]];
    for (const tests of testsVarios) {
      for (const p of [perfil(), perfil({ zonasSensibles: ["lumbar"] }), perfil({ lugar: "casa" })]) {
        const antes = armarCalentamiento(p, tests, []);
        expect(armarCalentamiento(p, tests, [], null, null)).toEqual(antes);
        expect(armarCalentamiento(p, tests, [], null, [])).toEqual(antes);
        const calma = vueltaALaCalma(p, tests, [], ids(antes.ejercicios));
        expect(vueltaALaCalma(p, tests, [], ids(antes.ejercicios), null)).toEqual(calma);
        expect(vueltaALaCalma(p, tests, [], ids(antes.ejercicios), [])).toEqual(calma);
      }
    }
  });
});

describe("vuelta a la calma según los ejercicios de la sesión (REQ-F5-25, D128)", () => {
  const dinamicos = new Set(Object.values(DINAMICOS_DE_ZONA).flat());

  it("TST-F5-080 la de empuje empieza por hombros y columna torácica y la de piernas por cadera y tobillos", () => {
    for (const [patrones, primeras] of [
      [EMPUJE, ["hombros", "toracica"]],
      [PIERNAS, ["cadera", "tobillos"]],
    ] as const) {
      const zonas = zonasDeLaSesion(patrones, null);
      const cal = armarCalentamiento(perfil(), [], [], null, zonas);
      const v = vueltaALaCalma(perfil(), [], [], ids(cal.ejercicios), zonas);
      expect(zonasDePasos(v).slice(0, 2)).toEqual([...primeras]);
      expect(v).toHaveLength(3);
      expect(v.every((p) => p.segundos === 60)).toBe(true);
      expect(new Set(zonasDePasos(v)).size).toBe(3);
      expect(v.some((p) => dinamicos.has(p.ejercicioId) || ids(cal.ejercicios).includes(p.ejercicioId))).toBe(false);
    }
  });

  it("TST-F5-073 con las zonas de la sesión respeta bloqueos, zonas declaradas y lo excluido", () => {
    const zonas = zonasDeLaSesion(COMPLETO, null);
    const primera = vueltaALaCalma(perfil(), [], [], [], zonas);
    const bloqueados = ids(primera);
    for (const zona of ZONAS_CARGA) {
      const p = perfil({ zonasSensibles: [zona] });
      for (const paso of vueltaALaCalma(p, [], bloqueados, [], zonas)) {
        expect(bloqueados).not.toContain(paso.ejercicioId);
        const ficha = ejercicioPorId(paso.ejercicioId);
        if (ficha !== undefined) expect(proponible(ficha, p, bloqueados)).toBe(true);
      }
    }
    const todos = BIBLIOTECA.filter((e) => e.tipo === "movilidad").map((e) => e.id);
    expect(vueltaALaCalma(perfil(), [], todos, [], zonas)).toEqual([]);
  });
});

describe("invariantes del calentamiento y la vuelta a la calma con zonas de la sesión (D128)", () => {
  const combinaciones: string[][] = [
    [],
    ["core"],
    EMPUJE,
    ["tirón"],
    PIERNAS,
    ["bisagra de cadera"],
    ["empuje", "tirón"],
    ["piernas", "bisagra de cadera"],
    ["empuje", "piernas", "core"],
    COMPLETO,
    [...COMPLETO, ...COMPLETO, "acondicionamiento"],
  ];
  const movilidad = BIBLIOTECA.filter((e) => e.tipo === "movilidad");
  const perfiles: PerfilPlan[] = [
    perfil(),
    perfil({ lugar: "casa", equipo: [] }),
    perfil({ experiencia: "principiante" }),
    perfil({ experiencia: "principiante", lugar: "casa", equipo: [] }),
    ...ZONAS_CARGA.map((z) => perfil({ zonasSensibles: [z] })),
    perfil({ zonasSensibles: [...ZONAS_CARGA] }),
  ];
  const bloqueos = [[], movilidad.slice(0, 20).map((e) => e.id), Object.values(DINAMICOS_DE_ZONA).flat()];
  const conTests = [[], [movilidadCon({ tobillos: 0, hombros: 1 })], [movilidadCon({ isquiotibiales: 1, cadera: 2 })]];

  it("TST-F4-134 nunca propone algo no proponible ni repetido, y con candidatos son 4 de 75 s", () => {
    let casos = 0;
    for (const patrones of combinaciones)
      for (const p of perfiles)
        for (const bloqueados of bloqueos)
          for (const tests of conTests) {
            const zonas = zonasDeLaSesion(patrones, zonasDebiles(tests));
            const c = armarCalentamiento(p, tests, bloqueados, null, zonas);
            const candidatos = movilidad.filter(
              (e) => zonaDe(e.id) !== undefined && proponible(e, p, bloqueados),
            ).length;
            expect(c.ejercicios).toHaveLength(Math.min(4, candidatos));
            expect(new Set(ids(c.ejercicios)).size).toBe(c.ejercicios.length);
            for (const paso of c.ejercicios) {
              expect(paso.segundos).toBe(SEG_CALENTAMIENTO);
              const ficha = ejercicioPorId(paso.ejercicioId);
              expect(ficha?.tipo).toBe("movilidad");
              if (ficha !== undefined) expect(proponible(ficha, p, bloqueados)).toBe(true);
            }
            if (candidatos >= 4) {
              expect(c.duracionSeg).toBeGreaterThanOrEqual(4 * 60);
              expect(c.duracionSeg).toBeLessThanOrEqual(6 * 60);
            }
            const excluir = ids(c.ejercicios);
            const v = vueltaALaCalma(p, tests, bloqueados, excluir, zonas);
            expect(v.length).toBeLessThanOrEqual(3);
            expect(new Set(zonasDePasos(v)).size).toBe(v.length);
            for (const paso of v) {
              expect(paso.segundos).toBe(60);
              expect(excluir).not.toContain(paso.ejercicioId);
              expect(Object.values(DINAMICOS_DE_ZONA).flat()).not.toContain(paso.ejercicioId);
              const ficha = ejercicioPorId(paso.ejercicioId);
              if (ficha !== undefined) expect(proponible(ficha, p, bloqueados)).toBe(true);
            }
            casos++;
          }
    expect(casos).toBeGreaterThan(400);
  });
});
