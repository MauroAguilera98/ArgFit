// REQ-F5-12 · REQ-F5-19 · TST-F5-098 · TST-F5-099 · DES-F5-02 · TASK-F5-21
// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { borrarDescanso, CLAVE_DESCANSO, guardarDescanso, retomarDescanso } from "./descansoGuardado";

const AHORA = Date.UTC(2026, 11, 12, 15, 0);

describe("descanso guardado en la pestaña (REQ-F5-12)", () => {
  beforeEach(() => sessionStorage.clear());

  it("TST-F5-098 un descanso corriendo de esta sesión se retoma con su fin original", () => {
    guardarDescanso({ sesionId: "ses-1", total: 90, fin: AHORA + 50_000, pausa: null });
    expect(retomarDescanso("ses-1", AHORA + 10_000)).toEqual({
      sesionId: "ses-1",
      total: 90,
      fin: AHORA + 50_000,
      pausa: null,
    });
    // Solo en la pestaña: nada en el almacenamiento que dura entre sesiones del navegador.
    expect(localStorage.getItem(CLAVE_DESCANSO)).toBeNull();
  });

  it("TST-F5-098 un descanso en pausa se retoma en pausa con lo que quedaba, pase el tiempo que pase", () => {
    guardarDescanso({ sesionId: "ses-1", total: 90, fin: null, pausa: 50 });
    expect(retomarDescanso("ses-1", AHORA + 3_600_000)).toEqual({ sesionId: "ses-1", total: 90, fin: null, pausa: 50 });
  });

  it("TST-F5-099 un descanso cuyo fin ya pasó no se retoma y se borra", () => {
    guardarDescanso({ sesionId: "ses-1", total: 90, fin: AHORA, pausa: null });
    expect(retomarDescanso("ses-1", AHORA)).toBeNull();
    expect(sessionStorage.getItem(CLAVE_DESCANSO)).toBeNull();
  });

  it("TST-F5-099 el de otra sesión, uno roto o uno borrado no se retoman", () => {
    guardarDescanso({ sesionId: "ses-1", total: 90, fin: AHORA + 50_000, pausa: null });
    expect(retomarDescanso("ses-2", AHORA)).toBeNull();
    for (const roto of [
      "{",
      JSON.stringify({ sesionId: "ses-1", total: 90, fin: null, pausa: null }),
      JSON.stringify({ sesionId: "ses-1", total: 90, fin: AHORA + 1000, pausa: 5 }),
      JSON.stringify({ sesionId: "ses-1", total: 0, fin: AHORA + 1000, pausa: null }),
      JSON.stringify({ sesionId: "ses-1", total: 90, fin: null, pausa: 0 }),
      JSON.stringify({ sesionId: "ses-1", total: "90", fin: AHORA + 1000, pausa: null }),
    ]) {
      sessionStorage.setItem(CLAVE_DESCANSO, roto);
      expect(retomarDescanso("ses-1", AHORA), roto).toBeNull();
    }
    guardarDescanso({ sesionId: "ses-1", total: 90, fin: AHORA + 50_000, pausa: null });
    borrarDescanso();
    expect(retomarDescanso("ses-1", AHORA)).toBeNull();
  });
});
