// REQ-F2-02 · TST-F2-003 · REQ-F4-03 · REQ-F4-06 · REQ-F4-07 · REQ-F4-09 · TST-F4-005 · TST-F4-006 · TST-F4-007 · TST-F4-008 · TST-F4-012 · TST-F4-013 · TST-F4-014 · TST-F4-015 · TST-F4-016 · TST-F4-017 · TST-F4-021 · TST-F4-022 · TASK-F4-03
// REQ-F4-23 · TST-F4-152 · TASK-D4-78
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId, ZONAS_CARGA } from "../catalogo/biblioteca";
import { disponible, type PerfilDisponible, remoInvertidoSinBarra } from "./disponible";
import type { PerfilPlan } from "./plan";
import {
  agregarEjercicio,
  avisoDuracion,
  campoConError,
  type DiaRutina,
  ejerciciosDeHoy,
  MOTIVO_BLOQUEADO,
  marcasDeRutina,
  patronesFaltantes,
  reemplazarControlado,
  rutinaSinBloqueados,
  validarEjercicioDeRutina,
  validarRutinaPropia,
} from "./rutinaPropia";
import type { EjercicioDeRutina, EjercicioPropio } from "./tipos";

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
    const marcas = marcasDeRutina(dias, perfil({ zonasSensibles: ["rodilla"] }), [], []);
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
    const a = avisoDuracion(diaDe(7), 45, false, false);
    expect(a.minutos).toBe(40);
    expect(a.aviso).toBe(false);
    expect(a.texto).toBeNull();
  });

  it("TST-F4-022 con perfil de 45 minutos y una sesión de 55 estimados ve el aviso con la duración y la rutina sigue siendo válida", () => {
    const d = diaDe(10);
    const a = avisoDuracion(d, 45, false, false);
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
    expect(avisoDuracion(dia3300, 50, false, false).aviso).toBe(false);
    expect(avisoDuracion(dia3300, 49, false, false).aviso).toBe(true);
    // Con las series de aproximación prendidas, el primero con barra suma 90 s (D159).
    expect(avisoDuracion(dia3300, 50).aviso).toBe(true);
  });
});

describe("sesión de hoy con bloqueos y marcas (REQ-F4-08, REQ-F4-12)", () => {
  const propio = (zonasCargaAlta: string[]): EjercicioPropio => ({
    id: "propio-1",
    nombre: "Mi remo raro",
    tipo: "fuerza",
    patron: "tirón",
    equipo: "mancuernas",
    modo: "reps",
    paso: 250,
    zonasCargaAlta,
  });

  it("TST-F4-008 un ejercicio bloqueado no se muestra como planeado: se reemplaza por su alternativa y se avisa, sin pedir aceptación", () => {
    const d = dia("A", ["EJ-025", "EJ-001", "EJ-039"]);
    const hoy = ejerciciosDeHoy(d, perfil(), ["EJ-025"], [], []);
    expect(hoy.ejercicios.map((x) => x.ejercicio.ejercicioId)).not.toContain("EJ-025");
    const sustituido = hoy.ejercicios.find((x) => x.sustituyeA === "EJ-025");
    expect(sustituido).toBeDefined();
    expect(ejercicioPorId(sustituido?.ejercicio.ejercicioId ?? "")?.patron).toBe(ejercicioPorId("EJ-025")?.patron);
    expect(hoy.avisos).toHaveLength(1);
    // Conserva series y repeticiones del ejercicio original.
    expect(sustituido?.ejercicio.series).toBe(3);
  });

  it("TST-F4-008 un bloqueado sin alternativa sale de la sesión con aviso; sin bloqueados no cambia nada", () => {
    const d = dia("A", ["EJ-001", "EJ-039"]);
    const igual = ejerciciosDeHoy(d, perfil(), [], [], []);
    expect(igual.avisos).toEqual([]);
    expect(igual.ejercicios.map((x) => x.ejercicio.ejercicioId)).toEqual(["EJ-001", "EJ-039"]);
    const sin = ejerciciosDeHoy(dia("A", ["propio-1"]), perfil(), ["propio-1"], [], [propio(["ninguna"])]);
    expect(sin.ejercicios).toEqual([]);
    expect(sin.avisos).toHaveLength(1);
  });

  it("TST-F4-007 un ejercicio que quedó con carga alta para una zona declarada después va marcado en la sesión de hoy", () => {
    const hoy = ejerciciosDeHoy(dia("A", ["EJ-001", "EJ-039"]), perfil({ zonasSensibles: ["lumbar"] }), [], [], []);
    const marcado = hoy.ejercicios.find((x) => x.ejercicio.ejercicioId === "EJ-001");
    expect(marcado?.marca?.zonas).toEqual(["lumbar"]);
    expect(marcado?.marca?.alternativa).not.toBeNull();
  });

  it("TST-F4-007 un ejercicio propio con carga alta lumbar también se marca, sin alternativa de la ficha", () => {
    const marcas = marcasDeRutina(
      [dia("A", ["propio-1"])],
      perfil({ zonasSensibles: ["lumbar"] }),
      [],
      [],
      [propio(["lumbar"])],
    );
    expect(marcas).toHaveLength(1);
    expect(marcas[0]).toMatchObject({ ejercicioId: "propio-1", zonas: ["lumbar"], alternativa: null });
    expect(
      marcasDeRutina([dia("A", ["propio-1"])], perfil({ zonasSensibles: ["lumbar"] }), [], [], [propio(["ninguna"])]),
    ).toEqual([]);
    expect(
      marcasDeRutina([dia("A", ["propio-1"])], perfil({ zonasSensibles: ["rodilla"] }), [], [], [propio(["lumbar"])]),
    ).toEqual([]);
  });

  it("TST-F4-007 reemplazar una fila por un ejercicio bloqueado pide el desbloqueo y, sin confirmar, no cambia", () => {
    const d = dia("A", ["EJ-001", "EJ-039"]);
    const sin = reemplazarControlado(d, 0, "EJ-025", ["EJ-025"]);
    expect(sin.ok).toBe(false);
    if (!sin.ok) expect(sin.requiereDesbloqueo).toBe(true);
    const con = reemplazarControlado(d, 0, "EJ-025", ["EJ-025"], true);
    expect(con.ok && con.dia.ejercicios[0]?.ejercicioId).toBe("EJ-025");
    // Dejar el mismo ejercicio, o uno libre, no pide nada.
    expect(reemplazarControlado(d, 0, "EJ-006", ["EJ-025"]).ok).toBe(true);
    expect(reemplazarControlado(d, 5, "EJ-006", []).ok).toBe(false);
  });

  it("TST-F4-008 la rutina sin bloqueados no contiene ningún id bloqueado", () => {
    const dias = [dia("A", ["EJ-025", "EJ-001"]), dia("B", ["EJ-039", "EJ-025"])];
    const limpia = rutinaSinBloqueados(dias, perfil(), ["EJ-025"], []);
    expect(limpia.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId))).not.toContain("EJ-025");
    expect(limpia.map((d) => d.ejercicios.length)).toEqual(dias.map((d) => d.ejercicios.length));
  });
});

describe("marcas de carga alta: la alternativa sale de lo disponible (REQ-F2-02)", () => {
  const disponibleOk = (id: string, p: PerfilDisponible) => {
    const e = ejercicioPorId(id);
    return e !== undefined && disponible(e, p) && !remoInvertidoSinBarra(e, p);
  };

  it("TST-F2-003 en casa solo con mancuernas y zona lumbar, la marca del ejercicio EJ-017 no sugiere uno que no puede hacer", () => {
    const p = perfil({ lugar: "casa", equipo: ["mancuernas"], zonasSensibles: ["lumbar"] });
    const marcas = marcasDeRutina([dia("A", ["EJ-017"])], p, [], []);
    const marca = marcas.find((m) => m.ejercicioId === "EJ-017");
    // Sigue habiendo una alternativa (no se filtra de más) y es una que la persona puede hacer.
    const alternativa = marca?.alternativa ?? null;
    expect(alternativa).not.toBeNull();
    if (alternativa !== null) expect(disponibleOk(alternativa, p)).toBe(true);
  });

  it("TST-F2-003 para varios perfiles y todas las zonas, toda alternativa sugerida es disponible para ese perfil", () => {
    const perfiles: PerfilDisponible[] = [
      { lugar: "casa", equipo: ["mancuernas"] },
      { lugar: "casa", equipo: [] },
      { lugar: "gimnasio", equipo: [] },
    ];
    const todos = [
      dia(
        "A",
        BIBLIOTECA.map((e) => e.id),
      ),
    ];
    for (const base of perfiles) {
      let sugeridas = 0;
      for (const zona of ZONAS_CARGA) {
        const p = perfil({ ...base, zonasSensibles: [zona] });
        for (const m of marcasDeRutina(todos, p, [], [])) {
          if (m.alternativa === null) continue;
          sugeridas++;
          expect(disponibleOk(m.alternativa, p), `${m.ejercicioId} → ${m.alternativa} (${p.lugar}, ${zona})`).toBe(
            true,
          );
        }
      }
      // Cada perfil, también en casa, conserva alternativas: el filtro no deja todo en null.
      expect(sugeridas, `${base.lugar} con ${base.equipo.join(", ") || "sin equipo"}`).toBeGreaterThan(0);
    }
  });
});

describe("el campo con el error de un ejercicio de la rutina (REQ-F4-23, hallazgo A14)", () => {
  it("TST-F4-152 dice cuál de los cuatro valores está mal, en el orden de pantalla, con el mismo motivo que la validación", () => {
    const casos: [Partial<EjercicioDeRutina>, string | null][] = [
      [{}, null],
      [{ series: 0 }, "series"],
      [{ series: 11, repsMin: 0 }, "series"],
      [{ repsMin: 0 }, "repsMin"],
      [{ repsMin: 101 }, "repsMin"],
      [{ repsMax: 200 }, "repsMax"],
      [{ repsMin: 12, repsMax: 8 }, "repsMax"],
      [{ descansoSeg: 601 }, "descansoSeg"],
      [{ descansoSeg: -1, repsMax: 7 }, "repsMax"],
    ];
    for (const [parcial, campo] of casos) {
      const e = ej("EJ-001", parcial);
      const r = campoConError(e);
      const v = validarEjercicioDeRutina(e);
      expect(r?.campo ?? null).toBe(campo);
      expect(v.ok).toBe(campo === null);
      if (!v.ok) expect(r?.motivo).toBe(v.motivo);
    }
    // Por segundos el máximo llega a 600.
    expect(campoConError(ej("EJ-058", { repsMin: 20, repsMax: 600 }), "segundos")).toBeNull();
    expect(campoConError(ej("EJ-058", { repsMin: 20, repsMax: 601 }), "segundos")?.campo).toBe("repsMax");
  });
});
