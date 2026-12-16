// REQ-F8-08 · TST-F8-019 · TST-F8-020 · TASK-D2-01 · TASK-D1-08
import fc from "fast-check";
import { afterEach, describe, expect, it, vi } from "vitest";
import { diaLogico, diasEntre, horaEfectiva, semanaDe, sumarDias } from "./tiempo";

const usarZona = (zona: string) => vi.stubEnv("TZ", zona);
afterEach(() => vi.unstubAllEnvs());

// Instantes en hora LOCAL del dispositivo (así el test no depende de la zona de quien lo corre).
const local = (a: number, m: number, d: number, h = 0, min = 0, s = 0, ms = 0) =>
  new Date(a, m - 1, d, h, min, s, ms).getTime();

describe("zona horaria y reloj de los tests (TASK-D1-08, DES-D1-01)", () => {
  it("TST-F8-019 sin cambiar la zona, los tests corren en Buenos Aires (UTC−3, sin horario de verano) y arrancan a las 12:00 del miércoles 16/12/2026", () => {
    // ICU puede nombrarla "America/Buenos_Aires" (alias).
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toMatch(/Buenos_Aires$/);
    expect(new Date(local(2026, 1, 15)).getTimezoneOffset()).toBe(180);
    expect(new Date(local(2026, 7, 15)).getTimezoneOffset()).toBe(180);
    // vitest.setup.ts: el reloj arranca fijo y corre solo, así el día lógico y la semana no dependen de cuándo se corre.
    const ahora = new Date();
    expect([ahora.getDay(), ahora.getHours()]).toEqual([3, 12]);
    expect(diaLogico(Date.now())).toBe("2026-12-16");
  });

  it("TST-F8-019 un test que cambia la zona vuelve a la fija al terminar", () => {
    usarZona("Europe/Madrid");
    expect(new Date(local(2026, 1, 15)).getTimezoneOffset()).toBe(-60);
    vi.unstubAllEnvs();
    expect(new Date(local(2026, 1, 15)).getTimezoneOffset()).toBe(180);
  });
});

describe("día lógico (PAR-55, DES-D2-07)", () => {
  it("TST-F8-019 el día cambia a las 04:00 locales: 03:59:59.999 es del día anterior y 04:00 es del nuevo", () => {
    usarZona("America/Argentina/Buenos_Aires");
    expect(diaLogico(local(2026, 12, 2, 3, 59, 59, 999))).toBe("2026-12-01");
    expect(diaLogico(local(2026, 12, 2, 4, 0, 0, 0))).toBe("2026-12-02");
    expect(diaLogico(local(2026, 12, 2, 0, 30))).toBe("2026-12-01"); // entrenar a las 00:30 cuenta para el día anterior
    expect(diaLogico(local(2026, 12, 2, 23, 59, 59, 999))).toBe("2026-12-02");
  });

  it("TST-F8-019 pasa bien el cambio de año y el 29 de febrero", () => {
    usarZona("America/Argentina/Buenos_Aires");
    expect(diaLogico(local(2027, 1, 1, 1))).toBe("2026-12-31");
    expect(diaLogico(local(2028, 3, 1, 3))).toBe("2028-02-29");
    expect(diaLogico(local(2028, 3, 1, 4))).toBe("2028-03-01");
  });

  it("TST-F8-019 un cambio de horario de verano no corre el día (Madrid, 29 de marzo y 25 de octubre de 2026)", () => {
    usarZona("Europe/Madrid");
    // 29/3: a las 02:00 los relojes pasan a las 03:00; 03:30 sigue siendo antes de las 04:00 locales.
    expect(diaLogico(local(2026, 3, 29, 3, 30))).toBe("2026-03-28");
    expect(diaLogico(local(2026, 3, 29, 4, 0))).toBe("2026-03-29");
    // 25/10: la hora de 02:00 a 03:00 se repite; las dos son del día anterior, y 04:00 abre el día 25.
    expect(diaLogico(Date.UTC(2026, 9, 25, 0, 30))).toBe("2026-10-24"); // 02:30 local, primera vez
    expect(diaLogico(Date.UTC(2026, 9, 25, 1, 30))).toBe("2026-10-24"); // 02:30 local, segunda vez
    expect(diaLogico(local(2026, 10, 25, 4, 0))).toBe("2026-10-25");
  });

  it("TST-F8-019 viaje de Buenos Aires a Madrid: cada día queda con la fecha del lugar donde se escribió", () => {
    usarZona("America/Argentina/Buenos_Aires");
    const salida = local(2026, 12, 2, 20, 0); // 20:00 en Buenos Aires
    expect(diaLogico(salida)).toBe("2026-12-02");
    usarZona("Europe/Madrid");
    const llegada = local(2026, 12, 3, 9, 0); // 09:00 en Madrid
    expect(diaLogico(llegada)).toBe("2026-12-03");
    // El mismo instante de la salida, mirado desde Madrid (02:00 del 3), todavía es del día lógico 2: no hay un día extra.
    expect(diaLogico(salida)).toBe("2026-12-02");
  });

  it("TST-F8-019 rechaza instantes que no son un número finito", () => {
    expect(() => diaLogico(Number.NaN)).toThrow(RangeError);
    expect(() => diaLogico(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => diaLogico(Number.NEGATIVE_INFINITY)).toThrow(RangeError);
  });

  it("TST-F8-019 rechaza instantes finitos que no forman una fecha válida o se salen de los años 1000 a 9999", () => {
    const limiteDeDate = 8.64e15; // el mayor instante que Date acepta
    expect(() => diaLogico(limiteDeDate + 1)).toThrow(RangeError);
    expect(() => diaLogico(-limiteDeDate - 1)).toThrow(RangeError);
    expect(() => diaLogico(Date.UTC(10000, 0, 2))).toThrow(RangeError);
    expect(() => diaLogico(-1e14)).toThrow(RangeError);
    expect(diaLogico(Date.UTC(9999, 5, 1, 12))).toBe("9999-06-01"); // el borde válido sigue andando
  });

  it("TST-F8-019 contra un oráculo independiente (UTC − 4 h) coincide en 2.000 instantes al azar", () => {
    usarZona("UTC");
    fc.assert(
      fc.property(fc.integer({ min: Date.UTC(2020, 0, 1), max: Date.UTC(2040, 0, 1) }), (t) => {
        expect(diaLogico(t)).toBe(new Date(t - 4 * 3_600_000).toISOString().slice(0, 10));
      }),
      { numRuns: 2000 },
    );
  });
});

describe("semana (PAR-55)", () => {
  it("TST-F8-019 la semana arranca el lunes a las 04:00", () => {
    usarZona("America/Argentina/Buenos_Aires");
    expect(semanaDe(local(2026, 12, 7, 4, 0))).toBe("2026-12-07"); // lunes 04:00 abre la semana
    expect(semanaDe(local(2026, 12, 7, 3, 59, 59, 999))).toBe("2026-11-30"); // todavía domingo lógico
    expect(semanaDe(local(2026, 12, 2, 10))).toBe("2026-11-30"); // miércoles
    expect(semanaDe(local(2026, 12, 13, 23, 0))).toBe("2026-12-07"); // domingo
    expect(semanaDe(local(2026, 12, 14, 2, 0))).toBe("2026-12-07"); // lunes 02:00 = domingo lógico
  });

  it("TST-F8-019 toda semana empieza un lunes y dura 7 días", () => {
    usarZona("Europe/Madrid");
    fc.assert(
      fc.property(fc.integer({ min: Date.UTC(2020, 0, 1), max: Date.UTC(2040, 0, 1) }), (t) => {
        const lunes = semanaDe(t);
        expect(new Date(`${lunes}T00:00:00Z`).getUTCDay()).toBe(1);
        const dias = diasEntre(lunes, diaLogico(t));
        expect(dias).toBeGreaterThanOrEqual(0);
        expect(dias).toBeLessThanOrEqual(6);
      }),
      { numRuns: 2000 },
    );
  });
});

describe("días entre fechas", () => {
  it("TST-F8-019 diasEntre y sumarDias no se corren con el cambio de horario ni en año bisiesto", () => {
    expect(diasEntre("2026-03-28", "2026-03-30")).toBe(2);
    expect(diasEntre("2026-10-24", "2026-10-26")).toBe(2);
    expect(diasEntre("2028-02-28", "2028-03-01")).toBe(2);
    expect(diasEntre("2026-12-05", "2026-12-01")).toBe(-4);
    expect(sumarDias("2026-12-31", 1)).toBe("2027-01-01");
    expect(sumarDias("2028-03-01", -1)).toBe("2028-02-29");
  });

  it("TST-F8-019 sumarDias y diasEntre son inversas", () => {
    fc.assert(
      fc.property(fc.integer({ min: -4000, max: 4000 }), (n) => {
        expect(diasEntre("2026-12-02", sumarDias("2026-12-02", n))).toBe(n);
      }),
    );
  });

  it("TST-F8-019 sumarDias rechaza cantidades que no son enteras y resultados fuera de rango", () => {
    for (const n of [0.5, -1.25, Number.NaN, Number.POSITIVE_INFINITY, 1e20]) {
      expect(() => sumarDias("2026-12-01", n), String(n)).toThrow(RangeError);
    }
    expect(() => sumarDias("9999-12-31", 1)).toThrow(RangeError);
    expect(() => sumarDias("1000-01-01", -1)).toThrow(RangeError);
    expect(sumarDias("2026-12-01", 0)).toBe("2026-12-01");
  });

  it("TST-F8-019 rechaza fechas que no son AAAA-MM-DD válidas", () => {
    expect(() => diasEntre("2026-13-01", "2026-12-01")).toThrow(RangeError);
    expect(() => sumarDias("2026-02-30", 1)).toThrow(RangeError);
    expect(() => sumarDias("hoy", 1)).toThrow(RangeError);
  });
});

describe("hora efectiva (DES-D2-07)", () => {
  it("TST-F8-020 con el reloj atrasado 6 horas, el día lógico sigue siendo el de la última escritura", () => {
    usarZona("America/Argentina/Buenos_Aires");
    const hechoEn = local(2026, 12, 2, 15, 0);
    const relojAtrasado = hechoEn - 6 * 3_600_000; // 09:00
    expect(horaEfectiva(relojAtrasado, hechoEn)).toBe(hechoEn);
    expect(diaLogico(horaEfectiva(relojAtrasado, hechoEn))).toBe("2026-12-02");
  });

  it("TST-F8-020 aunque el reloj atrasado cruce a un día anterior, la hora efectiva no baja", () => {
    usarZona("America/Argentina/Buenos_Aires");
    const hechoEn = local(2026, 12, 2, 5, 0); // 05:00 = día lógico 2/12
    const relojAtrasado = hechoEn - 6 * 3_600_000; // 23:00 del 1/12
    expect(diaLogico(relojAtrasado)).toBe("2026-12-01");
    expect(diaLogico(horaEfectiva(relojAtrasado, hechoEn))).toBe("2026-12-02");
  });

  it("TST-F8-020 la hora efectiva nunca es menor que el reloj ni que el máximo guardado", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 4e12 }), fc.integer({ min: 0, max: 4e12 }), (ahora, maxAhora) => {
        const ef = horaEfectiva(ahora, maxAhora);
        expect(ef).toBeGreaterThanOrEqual(ahora);
        expect(ef).toBeGreaterThanOrEqual(maxAhora);
      }),
    );
  });
});
