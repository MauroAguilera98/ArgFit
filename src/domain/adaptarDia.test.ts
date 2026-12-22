// REQ-F6-10 · TST-F6-172 · TASK-D3-26
// REQ-F6-10 · REQ-F6-04 · REQ-F6-04 · TST-F6-028 · TST-F6-029 · TST-F6-030 · TST-F6-031 · TASK-F5-04
// REQ-F6-05 · TST-F6-152 · TST-F6-153 · TST-F6-154 · TASK-D3-22
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ZONAS_CARGA } from "../catalogo/biblioteca";
import { MUEVE_LA_ZONA } from "../catalogo/movilidadPorZona";
import {
  adaptarDia,
  cambiosPorZonaEnCurso,
  DOLOR_ADAPTAR,
  DOLOR_DESCANSO,
  descartaPorZona,
  zonasSinMovilidad,
} from "./adaptarDia";
import { armarCalentamiento, armarSesionMovilidad, movilidadAEvitar, zonasDeLaSesion } from "./calentamiento";
import type { EjercicioDeRutina, Serie } from "./tipos";

const ej = (ejercicioId: string): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 6,
  repsMax: 10,
  descansoSeg: 90,
});
const perfil = (zonas: string[]) => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 60,
  zonasSensibles: zonas,
});
const entorno = (zonas: string[], bloqueados: string[] = []) => ({ perfil: perfil(zonas), tests: [], bloqueados });
const ficha = (id: string) => BIBLIOTECA.find((e) => e.id === id);
// Sentadilla trasera (EJ-001) carga alta lumbar y rodilla; prensa de piernas (EJ-006) no carga ninguna zona.
const DIA = [ej("EJ-001"), ej("EJ-006")];

describe("adaptarDia (DES-D3-04)", () => {
  it("TST-F6-028 con dolor 2 en la zona lumbar la sesión planificada sigue igual", () => {
    const r = adaptarDia({ lumbar: 2 }, DIA, entorno(["lumbar"]));
    expect(r.ejercicios).toEqual(DIA);
    expect(r.cambios).toEqual([]);
    expect(r.movilidadSuave).toBeNull();
    expect(r.proponerDescanso).toBe(false);
  });

  it("TST-F6-029 con dolor 5 lumbar ningún ejercicio de la sesión tiene carga alta lumbar y se ofrece movilidad suave", () => {
    const r = adaptarDia({ lumbar: 5 }, DIA, entorno(["lumbar"]));
    expect(r.ejercicios.length).toBeGreaterThan(0);
    for (const e of r.ejercicios) expect(ficha(e.ejercicioId)?.cargaAltaPara ?? []).not.toContain("lumbar");
    expect(r.cambios[0]?.ejercicioId).toBe("EJ-001");
    expect(r.movilidadSuave?.length ?? 0).toBeGreaterThan(0);
    expect(r.proponerDescanso).toBe(false);
    // El sustituto conserva series, reps y descanso del ejercicio que reemplaza.
    expect(r.ejercicios[0]).toMatchObject({ series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 });
  });

  it("TST-F6-029 la movilidad suave no trae ejercicios de carga alta para ninguna zona declarada", () => {
    const r = adaptarDia({ lumbar: 6, rodilla: 0 }, DIA, entorno(["lumbar", "rodilla"]));
    for (const p of r.movilidadSuave ?? []) {
      const alta = ficha(p.ejercicioId)?.cargaAltaPara ?? [];
      expect(alta).not.toContain("lumbar");
      expect(alta).not.toContain("rodilla");
    }
  });

  it("TST-F6-030 con dolor 8 en la rodilla propone descansar y consultar a un profesional, y si entrena igual aplica la regla de 4", () => {
    const r = adaptarDia({ rodilla: 8 }, DIA, entorno(["rodilla"]));
    expect(r.proponerDescanso).toBe(true);
    expect(r.sugerirProfesional).toBe(true);
    for (const e of r.ejercicios) expect(ficha(e.ejercicioId)?.cargaAltaPara ?? []).not.toContain("rodilla");
  });

  it("TST-F6-030 el umbral exacto: 3 no adapta, 4 adapta, 6 no propone descanso y 7 sí", () => {
    expect(adaptarDia({ lumbar: DOLOR_ADAPTAR - 1 }, DIA, entorno(["lumbar"])).cambios).toEqual([]);
    expect(adaptarDia({ lumbar: DOLOR_ADAPTAR }, DIA, entorno(["lumbar"])).cambios.length).toBe(1);
    expect(adaptarDia({ lumbar: DOLOR_DESCANSO - 1 }, DIA, entorno(["lumbar"])).proponerDescanso).toBe(false);
    expect(adaptarDia({ lumbar: DOLOR_DESCANSO }, DIA, entorno(["lumbar"])).proponerDescanso).toBe(true);
  });

  it("TST-F6-029 un ejercicio sin alternativa sale de la sesión y se dice, sin dejar uno de carga alta", () => {
    // Sin ninguna alternativa en la biblioteca: el ejercicio sale.
    const solo = BIBLIOTECA.filter((e) => e.id === "EJ-001");
    const r = adaptarDia({ lumbar: 5 }, [ej("EJ-001")], { ...entorno(["lumbar"]), biblioteca: solo });
    expect(r.ejercicios).toEqual([]);
    expect(r.cambios).toEqual([{ ejercicioId: "EJ-001", sustitutoId: null }]);
  });

  it("TST-F6-029 un ejercicio bloqueado no vuelve como sustituto", () => {
    const base = adaptarDia({ lumbar: 5 }, [ej("EJ-001")], entorno(["lumbar"]));
    const sustituto = base.cambios[0]?.sustitutoId;
    expect(sustituto).not.toBeNull();
    const sin = adaptarDia({ lumbar: 5 }, [ej("EJ-001")], entorno(["lumbar"], [sustituto ?? ""]));
    expect(sin.ejercicios.map((e) => e.ejercicioId)).not.toContain(sustituto);
  });

  it("TST-F6-029 un dolor ilegible (fuera de 0 a 10) se trata como 7 o más: ante la duda se descansa", () => {
    expect(adaptarDia({ lumbar: 11 }, DIA, entorno(["lumbar"])).proponerDescanso).toBe(true);
    expect(adaptarDia({ lumbar: Number.NaN }, DIA, entorno(["lumbar"])).proponerDescanso).toBe(true);
  });

  it("TST-F6-031 sin zonas declaradas no hay nada que adaptar", () => {
    const r = adaptarDia({}, DIA, entorno(["ninguna"]));
    expect(r.ejercicios).toEqual(DIA);
    expect(r.cambios).toEqual([]);
  });

  it("TST-F6-029 descartaPorZona dice si un ejercicio tiene carga alta para una zona a evitar", () => {
    const f = ficha("EJ-001");
    expect(f).toBeDefined();
    if (f === undefined) return;
    expect(descartaPorZona(f, ["lumbar"])).toBe(true);
    expect(descartaPorZona(f, ["codo y muñeca"])).toBe(false);
  });

  it("TST-F6-029 una zona declarada sin valor en el chequeo cuenta como 7 o más: ante la duda se descansa", () => {
    const r = adaptarDia({}, DIA, entorno(["lumbar"]));
    expect(r.proponerDescanso).toBe(true);
    expect(r.zonasAEvitar).toEqual(["lumbar"]);
    // Las otras zonas sí tienen valor: solo la que falta cuenta como 7.
    const dos = adaptarDia({ lumbar: 1 }, DIA, entorno(["lumbar", "rodilla"]));
    expect(dos.proponerDescanso).toBe(true);
    expect(dos.zonasAEvitar).toEqual(["rodilla"]);
  });

  it("TST-F6-029 un dolor reciente en una zona no declarada (D38) saca los ejercicios de carga alta de esa zona durante 14 días", () => {
    const fecha = new Date(2026, 11, 1, 10).getTime();
    const con = (dias: number) =>
      adaptarDia({}, DIA, {
        ...entorno([]),
        zonasDolor: [{ zona: "rodilla", fecha }],
        ahora: new Date(2026, 11, 1 + dias, 12).getTime(),
      });
    for (const dias of [1, 14]) {
      const r = con(dias);
      expect(r.zonasAEvitar).toEqual(["rodilla"]);
      expect(r.cambios[0]?.ejercicioId).toBe("EJ-001");
      for (const e of r.ejercicios) expect(ficha(e.ejercicioId)?.cargaAltaPara ?? []).not.toContain("rodilla");
      expect(r.proponerDescanso).toBe(false);
    }
    const dia15 = con(15);
    expect(dia15.cambios).toEqual([]);
    expect(dia15.ejercicios).toEqual(DIA);
  });
});

describe('cambiosPorZonaEnCurso (D145, "También hoy", DES-D3-04)', () => {
  const enCurso = (usados: string[] = [], bloqueados: string[] = [], lugar = "gimnasio") => ({
    perfil: { lugar, equipo: [] },
    evitar: [],
    bloqueados,
    biblioteca: BIBLIOTECA,
    usados,
  });
  const puestos = (...ids: string[]) => ids.map((ejercicioId, posicion) => ({ posicion, ejercicioId }));
  const altaPara = (id: string | null) => (id === null ? [] : (ficha(id)?.cargaAltaPara ?? []));

  it("TST-F6-152 con la rodilla a evitar, la sentadilla sin empezar pasa a su alternativa y la estocada empezada sigue", () => {
    // Estocada hacia atrás (EJ-008, empezada y bloqueada hoy), sentadilla trasera (EJ-001, rodilla) y prensa no usada.
    const r = cambiosPorZonaEnCurso(puestos("EJ-008", "EJ-001"), new Set([0]), ["rodilla"], enCurso([], ["EJ-008"]));
    expect(r).toEqual([{ posicion: 1, ejercicioId: "EJ-001", sustitutoId: "EJ-006" }]);
    expect(altaPara("EJ-006")).not.toContain("rodilla");
  });

  it("TST-F6-152 sin zonas a evitar no cambia nada; un puesto que no carga la zona sigue igual", () => {
    expect(cambiosPorZonaEnCurso(puestos("EJ-008", "EJ-001"), new Set([0]), [], enCurso())).toEqual([]);
    expect(cambiosPorZonaEnCurso(puestos("EJ-001", "EJ-006"), new Set(), ["cervical"], enCurso())).toEqual([
      { posicion: 0, ejercicioId: "EJ-001", sustitutoId: expect.any(String) },
    ]);
    expect(cambiosPorZonaEnCurso(puestos("EJ-006", "EJ-018"), new Set(), ["rodilla"], enCurso())).toEqual([]);
  });

  it("TST-F6-153 los puestos empezados no cambian aunque carguen la zona; la alternativa no repite un ejercicio de la sesión", () => {
    expect(cambiosPorZonaEnCurso(puestos("EJ-008", "EJ-001"), new Set([0, 1]), ["rodilla"], enCurso())).toEqual([]);
    // La prensa ya está en la sesión (en la foto o en una serie): no se repite; la alternativa siguiente tampoco puede ser ella.
    const r = cambiosPorZonaEnCurso(puestos("EJ-006", "EJ-001"), new Set([0]), ["rodilla"], enCurso());
    expect(r.map((c) => c.sustitutoId)).not.toContain("EJ-006");
    const conSerie = cambiosPorZonaEnCurso(puestos("EJ-008", "EJ-001"), new Set([0]), ["rodilla"], enCurso(["EJ-006"]));
    expect(conSerie[0]?.sustitutoId).not.toBe("EJ-006");
    // Dos puestos que cargan la rodilla nunca reciben la misma alternativa.
    const dos = cambiosPorZonaEnCurso(puestos("EJ-008", "EJ-001", "EJ-007"), new Set([0]), ["rodilla"], enCurso());
    const elegidas = dos.map((c) => c.sustitutoId).filter((x) => x !== null);
    expect(new Set(elegidas).size).toBe(elegidas.length);
  });

  it("TST-F6-153 nunca propone un bloqueado ni uno de carga alta para la zona evitada o una declarada", () => {
    const r = cambiosPorZonaEnCurso(puestos("EJ-008", "EJ-001", "EJ-007", "EJ-011"), new Set([0]), ["rodilla"], {
      ...enCurso([], ["EJ-008", "EJ-006"]),
      evitar: ["lumbar"],
    });
    expect(r.map((c) => c.posicion)).toEqual([1, 2, 3]);
    for (const c of r) {
      expect(["EJ-008", "EJ-006"]).not.toContain(c.sustitutoId);
      expect(altaPara(c.sustitutoId)).not.toContain("rodilla");
      expect(altaPara(c.sustitutoId)).not.toContain("lumbar");
    }
    // Con la prensa bloqueada la sentadilla pasa a la sentadilla a cajón.
    expect(r[0]).toEqual({ posicion: 1, ejercicioId: "EJ-001", sustitutoId: "EJ-004" });
  });

  it("TST-F6-154 sin alternativa válida el puesto sale (sustituto null); un ejercicio sin ficha también sale", () => {
    // La búlgara (cadera y rodilla) sin otra opción del mismo patrón que no cargue la rodilla y no esté en la sesión.
    const r = cambiosPorZonaEnCurso(puestos("EJ-008", "EJ-001", "EJ-007"), new Set([0]), ["rodilla"], enCurso());
    expect(r).toEqual([
      { posicion: 1, ejercicioId: "EJ-001", sustitutoId: "EJ-006" },
      { posicion: 2, ejercicioId: "EJ-007", sustitutoId: null },
    ]);
    expect(cambiosPorZonaEnCurso(puestos("EJ-008", "PROPIO-x"), new Set([0]), ["rodilla"], enCurso())).toEqual([
      { posicion: 1, ejercicioId: "PROPIO-x", sustitutoId: null },
    ]);
  });
});

describe("movilidad suave con dolor (REQ-F6-10, DES-D3-10)", () => {
  const suave = (zona: string, dolor = 5) =>
    adaptarDia({ [zona]: dolor }, DIA, entorno([zona])).movilidadSuave?.map((p) => p.ejercicioId) ?? [];

  it("TST-F6-172 con 4 o más en cada zona, nada la mueve ni la apoya, y dura 8 minutos o más", () => {
    for (const zona of ZONAS_CARGA) {
      const r = adaptarDia({ [zona]: 5 }, DIA, entorno([zona])).movilidadSuave ?? [];
      for (const p of r) expect(MUEVE_LA_ZONA[zona], `${zona} ${p.ejercicioId}`).not.toContain(p.ejercicioId);
      expect(
        r.reduce((a, p) => a + p.segundos, 0),
        zona,
      ).toBeGreaterThanOrEqual(480);
    }
  });

  it("TST-F6-172 la movilidad de la rodilla y la del hombro no son la misma, y con 7 o más vale lo mismo", () => {
    expect(suave("rodilla")).not.toEqual(suave("hombro"));
    expect(suave("hombro", 8)).toEqual(suave("hombro"));
  });

  it("TST-F6-172 la tabla cubre las 8 zonas y solo nombra ejercicios de movilidad y postura que existen", () => {
    expect(Object.keys(MUEVE_LA_ZONA).sort()).toEqual([...ZONAS_CARGA].sort());
    for (const [zona, ids] of Object.entries(MUEVE_LA_ZONA)) {
      expect(new Set(ids).size, zona).toBe(ids.length);
      for (const id of ids) expect(["movilidad", "postura"], `${zona} ${id}`).toContain(ficha(id)?.tipo);
    }
    // Los que ya tenían etiqueta de carga alta también están.
    for (const e of BIBLIOTECA.filter((x) => x.tipo !== "fuerza"))
      for (const z of e.cargaAltaPara) expect(MUEVE_LA_ZONA[z], e.id).toContain(e.id);
  });

  it("TST-F6-174 el chequeo de hoy con menos de 4 tapa un dolor de otro día, nunca uno de hoy (pudo ser después)", () => {
    const HOY = new Date(2026, 11, 22, 18, 0).getTime();
    const dolio = (hace: number) =>
      ({ dolor: 8, punzante: false, zonaDolor: "rodilla", confirmadaEn: HOY - hace * 3_600_000 }) as Serie;
    expect(zonasSinMovilidad([dolio(72)], [], {}, HOY)).toEqual(["rodilla"]);
    expect(zonasSinMovilidad([dolio(72)], [], { rodilla: 2 }, HOY)).toEqual([]);
    expect(zonasSinMovilidad([dolio(1)], [], { rodilla: 2 }, HOY)).toEqual(["rodilla"]);
    expect(zonasSinMovilidad([], ["hombro"], { hombro: 0 }, HOY)).toEqual(["hombro"]);
    expect(zonasSinMovilidad([dolio(24 * 20)], [], {}, HOY)).toEqual([]);
  });

  it("TST-F6-173 con cualquier combinación de zonas con dolor, el calentamiento y la movilidad no quedan vacíos ni las mueven", () => {
    for (let m = 1; m < 1 << ZONAS_CARGA.length; m++) {
      const zonas = ZONAS_CARGA.filter((_, i) => (m >> i) & 1);
      const evitar = movilidadAEvitar(zonas);
      const bloques = [
        armarSesionMovilidad(0, perfil([]), [], evitar).ejercicios,
        ...["empuje", "piernas", "core"].map(
          (patron) => armarCalentamiento(perfil([]), [], evitar, null, zonasDeLaSesion([patron], null)).ejercicios,
        ),
      ];
      for (const b of bloques) {
        expect(b.length, zonas.join()).toBeGreaterThan(0);
        for (const p of b) expect(evitar, zonas.join()).not.toContain(p.ejercicioId);
      }
    }
  });
});
