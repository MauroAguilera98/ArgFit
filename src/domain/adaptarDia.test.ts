// REQ-F6-10 · REQ-F6-04 · TST-F6-028 · TST-F6-029 · TST-F6-030 · TST-F6-031 · TASK-F5-04
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { adaptarDia, DOLOR_ADAPTAR, DOLOR_DESCANSO, descartaPorZona } from "./adaptarDia";
import type { EjercicioDeRutina } from "./tipos";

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
});
