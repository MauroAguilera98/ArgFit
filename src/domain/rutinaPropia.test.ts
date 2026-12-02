// REQ-F4-03 · REQ-F4-06 · REQ-F4-07 · REQ-F4-09 · TST-F4-005 · TST-F4-006 · TST-F4-007 · TST-F4-012 · TST-F4-013 · TST-F4-014 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-021 · TST-F4-022 · TASK-F4-03
import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import type { PerfilPlan } from "./plan";
import {
  agregarEjercicio,
  avisoDuracion,
  type DiaRutina,
  MOTIVO_BLOQUEADO,
  marcasDeRutina,
  patronesFaltantes,
  validarEjercicioDeRutina,
  validarRutinaPropia,
} from "./rutinaPropia";
import type { EjercicioDeRutina } from "./tipos";

const perfil = (p: Partial<PerfilPlan> = {}): PerfilPlan => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 45,
  zonasSensibles: ["ninguna"],
  ...p,
});
const ej = (ejercicioId: string, parcial: Partial<EjercicioDeRutina> = {}): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
  ...parcial,
});
const dia = (nombre: string, ids: string[]): DiaRutina => ({ nombre, ejercicios: ids.map((id) => ej(id)) });
const CINCO_A = ["EJ-001", "EJ-025", "EJ-039", "EJ-015", "EJ-060"];
const CINCO_B = ["EJ-006", "EJ-026", "EJ-042", "EJ-018", "EJ-062"];

describe("rutina propia: rangos y validación (REQ-F4-03)", () => {
  it("TST-F4-005 una rutina de 2 días con 5 ejercicios de 3 series de 8 a 12 es válida", () => {
    expect(validarRutinaPropia({ nombre: "Mi rutina", dias: [dia("Día A", CINCO_A), dia("Día B", CINCO_B)] }).ok).toBe(
      true,
    );
  });

  it("TST-F4-006 un rango de 12 a 8 reps o 0 series se rechaza diciendo el rango válido, y no se guarda", async () => {
    const mal = validarEjercicioDeRutina(ej("EJ-001", { repsMin: 12, repsMax: 8 }));
    expect(mal.ok).toBe(false);
    if (!mal.ok) expect(mal.motivo).toMatch(/va de 12/);
    const cero = validarEjercicioDeRutina(ej("EJ-001", { series: 0 }));
    expect(cero.ok).toBe(false);
    if (!cero.ok) expect(cero.motivo).toMatch(/1 a 10/);
    for (const parcial of [
      { series: 11 },
      { repsMin: 0 },
      { repsMax: 101 },
      { descansoSeg: 601 },
      { descansoSeg: -1 },
    ]) {
      expect(validarEjercicioDeRutina(ej("EJ-001", parcial)).ok).toBe(false);
    }
    expect(validarEjercicioDeRutina(ej("EJ-001", { series: 10, repsMin: 1, repsMax: 100, descansoSeg: 600 })).ok).toBe(
      true,
    );
  });

  it("TST-F4-006 las rutinas van de 1 a 6 días: 7 se rechaza explicando el descanso; los ejercicios por tiempo usan segundos", () => {
    const siete = Array.from({ length: 7 }, (_v, i) => dia(`D${i}`, ["EJ-001"]));
    const r = validarRutinaPropia({ nombre: "x", dias: siete });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/descanso/);
    expect(validarRutinaPropia({ nombre: "x", dias: [] }).ok).toBe(false);
    expect(validarEjercicioDeRutina(ej("EJ-058", { repsMin: 20, repsMax: 600 }), "segundos").ok).toBe(true);
    expect(validarEjercicioDeRutina(ej("EJ-058", { repsMin: 20, repsMax: 601 }), "segundos").ok).toBe(false);
  });

  it("TST-F4-007 con zona rodilla, la sentadilla búlgara queda marcada con la alternativa sugerida y no se reemplaza sola", () => {
    const dias = [dia("A", ["EJ-007", "EJ-025"])];
    const marcas = marcasDeRutina(dias, ["rodilla"], [], []);
    const m = marcas.find((x) => x.ejercicioId === "EJ-007");
    expect(m?.zonas).toContain("rodilla");
    expect(m?.alternativa).not.toBeNull();
    expect(ejercicioPorId(m?.alternativa ?? "")?.cargaAltaPara).not.toContain("rodilla");
    expect(dias[0]?.ejercicios.map((e) => e.ejercicioId)).toContain("EJ-007");
  });

  it("TST-F4-007 sumar a mano un ejercicio bloqueado por dolor pide el desbloqueo y, sin confirmar, no se agrega", () => {
    const base = dia("A", ["EJ-001"]);
    const sin = agregarEjercicio(base, "EJ-025", ["EJ-025"]);
    expect(sin.ok).toBe(false);
    if (!sin.ok) {
      expect(sin.requiereDesbloqueo).toBe(true);
      expect(sin.motivo).toBe(MOTIVO_BLOQUEADO);
    }
    const con = agregarEjercicio(base, "EJ-025", ["EJ-025"], true);
    expect(con.ok && con.dia.ejercicios).toHaveLength(2);
    expect(agregarEjercicio(base, "EJ-026", ["EJ-025"]).ok).toBe(true);
  });
});

describe("patrones faltantes (REQ-F4-06)", () => {
  const sinBisagra = [dia("A", ["EJ-001", "EJ-025", "EJ-039", "EJ-060"])];

  it("TST-F4-012 a una rutina con empuje, tirón, piernas y core le falta bisagra, con sugerencias como hip thrust o puente", () => {
    const f = patronesFaltantes(sinBisagra, perfil(), []);
    expect(f.map((x) => x.patron)).toEqual(["bisagra de cadera"]);
    const sug = f[0]?.sugerencias ?? [];
    expect(sug.length).toBeGreaterThanOrEqual(1);
    expect(sug.length).toBeLessThanOrEqual(3);
    expect(sug.some((id) => /hip thrust|puente/i.test(ejercicioPorId(id)?.nombre ?? ""))).toBe(true);
  });

  it("TST-F4-013 con los 5 patrones no hay ningún aviso", () => {
    expect(patronesFaltantes([dia("A", CINCO_A)], perfil(), [])).toEqual([]);
  });

  it("TST-F4-014 en casa con solo barra de dominadas y zona lumbar, las sugerencias son de peso corporal sin carga alta lumbar", () => {
    const p = perfil({ lugar: "casa", equipo: ["barra de dominadas"], zonasSensibles: ["lumbar"] });
    const sug = patronesFaltantes(sinBisagra, p, [])[0]?.sugerencias ?? [];
    expect(sug.length).toBeGreaterThan(0);
    for (const id of sug) {
      const e = ejercicioPorId(id);
      expect(e?.equipo).toBe("peso corporal");
      expect(e?.cargaAltaPara).not.toContain("lumbar");
    }
    expect(sug.some((id) => /puente/i.test(ejercicioPorId(id)?.nombre ?? ""))).toBe(true);
  });

  it("TST-F4-012 las sugerencias no incluyen ejercicios bloqueados ni los que ya están en la rutina", () => {
    const todas = patronesFaltantes(sinBisagra, perfil(), [])[0]?.sugerencias ?? [];
    const bloqueada = todas[0] ?? "";
    const otra = patronesFaltantes(sinBisagra, perfil(), [bloqueada])[0]?.sugerencias ?? [];
    expect(otra).not.toContain(bloqueada);
  });
});

describe("duración de la rutina propia (REQ-F4-09)", () => {
  /** n ejercicios de 3 series con 55 s de descanso: 300 s cada uno + 300 s de calentamiento. */
  const diaDe = (n: number): DiaRutina => ({
    nombre: "D",
    ejercicios: Array.from({ length: n }, () => ej("EJ-001", { descansoSeg: 55 })),
  });

  it("TST-F4-021 con perfil de 45 minutos y una sesión de 40 estimados no hay aviso", () => {
    const a = avisoDuracion(diaDe(7), 45);
    expect(a.minutos).toBe(40);
    expect(a.aviso).toBe(false);
    expect(a.texto).toBeNull();
  });

  it("TST-F4-022 con perfil de 45 minutos y una sesión de 55 estimados ve el aviso con la duración y la rutina sigue siendo válida", () => {
    const d = diaDe(10);
    const a = avisoDuracion(d, 45);
    expect(a.minutos).toBe(55);
    expect(a.texto).toBe("55 min estimados");
    expect(validarRutinaPropia({ nombre: "Larga", dias: [d] }).ok).toBe(true);
  });

  it("TST-F4-021 el borde de 10 % no avisa y un segundo más sí", () => {
    // Un día de 3 000 s estimados: con 50 min (3 000 s) no avisa, y avisa recién cuando pasa de 55 min (3 300 s).
    const dia3300: DiaRutina = {
      nombre: "D",
      ejercicios: Array.from({ length: 10 }, () => ej("EJ-001", { descansoSeg: 55 })),
    };
    expect(avisoDuracion(dia3300, 50).aviso).toBe(false);
    expect(avisoDuracion(dia3300, 49).aviso).toBe(true);
  });
});
