// REQ-F4-18 · TST-F4-072 · TST-F4-073 · TASK-F4-12 · REQ-F8-04 · REQ-F8-05 · REQ-F8-06 · TST-F8-009 · TST-F8-010 · TST-F8-011 · TST-F8-012 · TST-F8-013 · TST-F8-014 · TST-F8-015 · TST-F8-016 · TST-F8-026 · TST-F8-027 · TST-F8-028 · TASK-D3-08 · TASK-D3-10 · TASK-D3-11
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  diasConMovilidadHecha,
  estadoSemana,
  inicioDeDia,
  minimoParaCumplir,
  pausaVigente,
  planificadasDe,
  racha,
  semanaCumplida,
  sesionHecha,
  terminarPausaAntes,
  validarPausa,
} from "./semana";
import { sumarDias } from "./tiempo";
import type { DiaLogico, Pausa, Plan, Serie, Sesion } from "./tipos";

// Fábricas: todo sale de los tipos compartidos (evidencia-tst §3).
const plan = (desde: number, dias: number[], id = "plan-1"): Plan => ({
  id,
  desde,
  versionRutinaId: "v1",
  diasSemana: dias,
  movimientos: [],
});
const sesion = (id: string, dia: DiaLogico, parcial: Partial<Sesion> = {}): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio: inicioDeDia(dia) + 8 * 3_600_000,
  fin: inicioDeDia(dia) + 9 * 3_600_000,
  creadaEn: inicioDeDia(dia) + 8 * 3_600_000,
  estado: "completa",
  versionRutinaId: "v1",
  diaDeRutina: 0,
  fotoPlan: [{ ejercicioId: "EJ-1", series: 3, repsMin: 6, repsMax: 10 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...parcial,
});
const serie = (s: Sesion, numero: number, parcial: Partial<Serie> = {}): Serie => ({
  id: `${s.id}:0:EJ-1:${numero}`,
  sesionId: s.id,
  ejercicioId: "EJ-1",
  diaLogico: s.diaLogico,
  carga: 8000,
  cargaIngresada: 80,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: s.inicio + numero * 60_000,
  ...parcial,
});
const pausa = (desde: DiaLogico, hasta: DiaLogico, id = "pausa-1"): Pausa => ({
  id,
  semanaDesde: desde,
  semanaHasta: hasta,
  motivo: "vacaciones",
  terminoAntes: false,
});

const LUNES = "2026-11-30"; // semana en curso en los ejemplos (miércoles 2 de diciembre de 2026)
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();
const PLAN_3 = [plan(new Date(2026, 0, 1).getTime(), [1, 3, 5])];
const PLAN_4 = [plan(new Date(2026, 0, 1).getTime(), [1, 2, 4, 5])];

/** Una sesión de fuerza con una serie de trabajo por cada día pedido de la semana de `lunes`. */
function sesionesDeSemana(lunes: DiaLogico, cuantas: number) {
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  for (let i = 0; i < cuantas; i++) {
    const s = sesion(`s-${lunes}-${i}`, sumarDias(lunes, i * 2));
    sesiones.push(s);
    series.push(serie(s, 1));
  }
  return { sesiones, series };
}

describe("semana cumplida (PAR-53, DES-D3-07)", () => {
  it("TST-F8-011 hacen falta ⌈2/3⌉ de las planificadas: 3 → 2 y 4 → 3, sin errores de redondeo", () => {
    expect(minimoParaCumplir(3)).toBe(2);
    expect(minimoParaCumplir(4)).toBe(3);
    for (let n = 1; n <= 14; n++) expect(minimoParaCumplir(n)).toBe(Math.ceil((2 * n) / 3));
  });

  it("TST-F8-011 planificadas = días del plan vigente el lunes 04:00 de esa semana", () => {
    const planes = [
      plan(inicioDeDia("2026-01-05"), [1, 3, 5], "a"),
      plan(inicioDeDia("2026-11-30"), [1, 2, 4, 5], "b"),
    ];
    expect(planificadasDe("2026-11-23", planes)).toBe(3);
    // Un plan que desde el lunes a las 04:00 en punto ya es el vigente.
    expect(planificadasDe("2026-11-30", planes)).toBe(4);
    // Antes del primer plan no hay planificadas.
    expect(planificadasDe("2025-12-29", planes)).toBe(0);
  });

  it("TST-F8-011 con 2 de 3 hechas la semana queda cumplida; con 2 de 4, no", () => {
    const w = sesionesDeSemana(LUNES, 2);
    expect(semanaCumplida(LUNES, { ...w, planes: PLAN_3 })).toBe(true);
    expect(semanaCumplida(LUNES, { ...w, planes: PLAN_4 })).toBe(false);
  });

  it("TST-F8-012 una sesión vacía no cuenta; una cortada por dolor sí (D31)", () => {
    const vacia = sesion("vacia", "2026-11-30");
    const cortada = sesion("cortada", "2026-12-01", { estado: "incompleta" });
    const enCurso = sesion("curso", "2026-12-02", { estado: "en curso", fin: null });
    const conTrabajo = sesion("trabajo", "2026-12-03");
    const series = [serie(cortada, 1, { calentamiento: true, dolor: 5 }), serie(enCurso, 1), serie(conTrabajo, 1)];
    expect(sesionHecha(vacia, series)).toBe(false);
    expect(sesionHecha(cortada, series)).toBe(true);
    expect(sesionHecha(enCurso, series)).toBe(false);
    expect(sesionHecha(conTrabajo, series)).toBe(true);
    // Solo calentamiento y sin dolor: no hay serie de trabajo.
    const soloCalentar = sesion("calentar", "2026-12-04");
    expect(sesionHecha(soloCalentar, [serie(soloCalentar, 1, { calentamiento: true })])).toBe(false);
  });

  it("TST-F8-012 una sesión cerrada cuya única serie trae un dolor ilegible cuenta como cortada por dolor (PAR-34)", () => {
    // La única serie es de calentamiento: sin el corte por dolor no habría serie de trabajo y no contaría.
    for (const dolor of [Number.NaN, 11, -1, 2.5]) {
      const cortada = sesion("ilegible", "2026-12-01", { estado: "incompleta" });
      expect(sesionHecha(cortada, [serie(cortada, 1, { calentamiento: true, dolor })])).toBe(true);
    }
  });

  it("TST-F8-012 una semana con 0 planificadas no cuenta, ni suma ni corta (como una pausa)", () => {
    const e = estadoSemana(LUNES, { sesiones: [], series: [], planes: [] }, []);
    expect(e.estado).toBe("sin plan");
    expect(semanaCumplida(LUNES, { sesiones: [], series: [], planes: [] })).toBe(false);
  });

  it("TST-F8-011 solo cuentan las sesiones de fuerza hechas dentro de la semana (lunes 04:00 a lunes 04:00)", () => {
    const domingo = sesion("dom", "2026-11-29");
    const lunes2 = sesion("lun", "2026-11-30");
    const martes = sesion("mar", "2026-12-01");
    const movilidad = sesion("mov", "2026-12-02", { tipo: "movilidad" });
    const series = [domingo, lunes2, martes, movilidad].map((s) => serie(s, 1));
    const e = estadoSemana(LUNES, { sesiones: [domingo, lunes2, martes, movilidad], series, planes: PLAN_3 }, []);
    expect(e.hechas).toBe(2);
    expect(e.planificadas).toBe(3);
    expect(e.estado).toBe("cumplida");
  });
});

/** `n` semanas consecutivas terminando en `ultima` (ordenadas de la más vieja a la más nueva). */
const semanas = (ultima: DiaLogico, estados: ("c" | "n")[]) =>
  estados.map((e, i) => ({
    semana: sumarDias(ultima, -7 * (estados.length - 1 - i)),
    hechas: e === "c" ? 3 : 1,
    planificadas: 3,
  }));

describe("racha (PAR-54)", () => {
  it("TST-F8-011 una racha de 5 pasa a 6 cuando la semana en curso se cumple", () => {
    const base = semanas("2026-11-23", ["c", "c", "c", "c", "c"]);
    expect(racha(base, [], AHORA)).toBe(5);
    expect(racha([...base, { semana: LUNES, hechas: 2, planificadas: 3 }], [], AHORA)).toBe(6);
  });

  it("TST-F8-011 la semana en curso todavía no cumplida no corta la racha", () => {
    const base = semanas("2026-11-23", ["c", "c", "c", "c", "c"]);
    expect(racha([...base, { semana: LUNES, hechas: 0, planificadas: 3 }], [], AHORA)).toBe(5);
  });

  it("TST-F8-012 una semana cerrada no cumplida corta la racha a 0", () => {
    const base = semanas("2026-11-23", ["c", "c", "c", "c", "c", "n"]);
    expect(racha(base, [], AHORA)).toBe(0);
  });

  it("TST-F8-013 una semana en pausa deja la racha igual: 5, pausa, y se sigue en 5", () => {
    const base = semanas("2026-11-16", ["c", "c", "c", "c", "c"]);
    const conPausa = [...base, { semana: "2026-11-23", hechas: 0, planificadas: 3 }];
    expect(racha(conPausa, [pausa("2026-11-23", "2026-11-23")], AHORA)).toBe(5);
    // Ejemplo de DES-D3-07: cumplida, cumplida, pausa, cumplida → 3.
    const ej = [
      { semana: "2026-11-02", hechas: 3, planificadas: 3 },
      { semana: "2026-11-09", hechas: 3, planificadas: 3 },
      { semana: "2026-11-16", hechas: 0, planificadas: 3 },
      { semana: "2026-11-23", hechas: 3, planificadas: 3 },
    ];
    expect(racha(ej, [pausa("2026-11-16", "2026-11-16")], AHORA)).toBe(3);
    // Sin la pausa declarada, esa semana corta.
    expect(racha(ej, [], AHORA)).toBe(1);
  });

  it("TST-F8-012 una semana con 0 planificadas ni suma ni corta", () => {
    const ej = [
      { semana: "2026-11-09", hechas: 3, planificadas: 3 },
      { semana: "2026-11-16", hechas: 0, planificadas: 0 },
      { semana: "2026-11-23", hechas: 3, planificadas: 3 },
    ];
    expect(racha(ej, [], AHORA)).toBe(2);
  });

  it("TST-F8-012 la racha nunca es negativa, y agregar una pausa a una semana no cumplida nunca la baja", () => {
    const estado = fc.constantFrom<"c" | "n">("c", "n");
    fc.assert(
      fc.property(fc.array(estado, { minLength: 1, maxLength: 12 }), fc.nat(11), (estados, k) => {
        const lista = semanas("2026-11-23", estados);
        const sinPausa = racha(lista, [], AHORA);
        expect(sinPausa).toBeGreaterThanOrEqual(0);
        const idx = k % lista.length;
        const objetivo = lista[idx];
        if (objetivo === undefined || objetivo.hechas >= 2) return;
        const conPausa = racha(lista, [pausa(objetivo.semana, objetivo.semana)], AHORA);
        expect(conPausa).toBeGreaterThanOrEqual(sinPausa);
      }),
      { seed: 20261202 },
    );
  });

  it("TST-F8-009 dejar misiones o semanas sin cumplir no genera ningún valor negativo ni texto de culpa", () => {
    const e = estadoSemana(LUNES, { sesiones: [], series: [], planes: PLAN_3 }, []);
    expect(e.estado).toBe("no cumplida");
    expect(racha([{ semana: "2026-11-23", hechas: 0, planificadas: 3 }], [], AHORA)).toBe(0);
  });
});

describe("pausas declaradas (PAR-56, REQ-F8-06)", () => {
  it("TST-F8-014 enfermo un miércoles: 2 semanas desde la actual, las dos quedan en pausa", () => {
    const nueva = pausa("2026-11-30", "2026-12-07");
    expect(validarPausa(nueva, [], AHORA)).toEqual({ ok: true });
    for (const semana of ["2026-11-30", "2026-12-07"]) {
      expect(estadoSemana(semana, { sesiones: [], series: [], planes: PLAN_3 }, [nueva]).estado).toBe("en pausa");
    }
    expect(estadoSemana("2026-12-14", { sesiones: [], series: [], planes: PLAN_3 }, [nueva]).estado).toBe(
      "no cumplida",
    );
  });

  it("TST-F8-015 rechaza una pausa de 5 semanas y explica el rango válido", () => {
    const r = validarPausa(pausa("2026-11-30", "2026-12-28"), [], AHORA);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.codigo).toBe("duracion");
      expect(r.motivo).toMatch(/1 a 4 semanas/);
    }
    // Y justo 4 semanas se acepta (borde).
    expect(validarPausa(pausa("2026-11-30", "2026-12-21"), [], AHORA)).toEqual({ ok: true });
  });

  it("TST-F8-015 rechaza una pausa que empieza la semana pasada", () => {
    const r = validarPausa(pausa("2026-11-23", "2026-11-30"), [], AHORA);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.codigo).toBe("pasada");
  });

  it("TST-F8-015 rechaza fechas que no son un lunes, al revés o que se superponen con otra pausa", () => {
    const noLunes = validarPausa(pausa("2026-12-02", "2026-12-02"), [], AHORA);
    expect(noLunes.ok).toBe(false);
    const alReves = validarPausa(pausa("2026-12-07", "2026-11-30"), [], AHORA);
    expect(alReves.ok).toBe(false);
    const otra = pausa("2026-12-07", "2026-12-14", "otra");
    const choca = validarPausa(pausa("2026-11-30", "2026-12-07"), [otra], AHORA);
    expect(choca.ok).toBe(false);
    if (!choca.ok) expect(choca.codigo).toBe("superpuesta");
  });

  it("TST-F8-016 una pausa de 4 semanas que ya terminó: otra enseguida se rechaza y dice desde qué semana se puede (D77)", () => {
    const vieja = pausa("2026-10-26", "2026-11-16", "vieja");
    // Terminó el 16/11; hoy estamos en la semana del 30/11. Una de 2 semanas desde ya deja 6 en pausa entre el 26/10 y el
    // 14/12. A mano: desde el 14/12 el tramo 2/11–21/12 tendría 3 + 2 = 5; desde el 21/12 todo tramo tiene 4 o menos.
    const r = validarPausa(pausa("2026-11-30", "2026-12-07", "nueva"), [vieja], AHORA);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.codigo).toBe("tope");
      expect(r.motivo).toMatch(/hasta 4 semanas de pausa cada 8/);
      expect(r.motivo).toContain("2026-12-21");
    }
    expect(validarPausa(pausa("2026-12-14", "2026-12-21", "nueva"), [vieja], AHORA).ok).toBe(false);
    expect(validarPausa(pausa("2026-12-21", "2026-12-28", "nueva"), [vieja], AHORA)).toEqual({ ok: true });
    // Editar la misma pausa no choca consigo misma ni se cuenta dos veces.
    expect(validarPausa(vieja, [vieja], new Date(2026, 9, 27, 12).getTime())).toEqual({ ok: true });
  });

  it("TST-F8-026 una pausa de 4 semanas que terminó hace 4 semanas: otra de 4 se permite; con 3 semanas libres, no", () => {
    const vieja = pausa("2026-10-26", "2026-11-16", "vieja");
    const hoy = new Date(2026, 11, 23, 12).getTime(); // miércoles 23/12: libres 23/11, 30/11, 7/12 y 14/12
    expect(validarPausa(pausa("2026-12-21", "2027-01-11", "nueva"), [vieja], hoy)).toEqual({ ok: true });
    const r = validarPausa(pausa("2026-12-14", "2027-01-04", "nueva"), [vieja], new Date(2026, 11, 16, 12).getTime());
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.codigo).toBe("tope");
      expect(r.motivo).toContain("2026-12-21");
    }
  });

  it("TST-F8-027 una pausa de 1 semana que terminó la semana pasada: una de 3 se permite y una de 4 se rechaza", () => {
    const pasada = pausa("2026-11-23", "2026-11-23", "pasada");
    expect(validarPausa(pausa("2026-11-30", "2026-12-14", "nueva"), [pasada], AHORA)).toEqual({ ok: true });
    const r = validarPausa(pausa("2026-11-30", "2026-12-21", "nueva"), [pasada], AHORA);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.codigo).toBe("tope");
      // A mano: desde el 21/12 el tramo 23/11–11/1 tendría 1 + 4 = 5; desde el 28/12 (4 semanas libres), 1 + 3 = 4.
      expect(r.motivo).toContain("Podés declarar esta pausa desde el 2026-12-28");
    }
  });

  it("TST-F8-027 cuentan también las pausas futuras, y una terminada antes solo hasta su semana real", () => {
    const futura = pausa("2026-12-21", "2027-01-04", "futura"); // 3 semanas
    expect(validarPausa(pausa("2026-11-30", "2026-12-07", "nueva"), [futura], AHORA).ok).toBe(false);
    expect(validarPausa(pausa("2026-11-30", "2026-11-30", "nueva"), [futura], AHORA)).toEqual({ ok: true });
    // Una de 4 semanas terminada antes al cabo de 1: cuenta 1 semana y deja declarar otra de 3 enseguida.
    const cortada: Pausa = { ...pausa("2026-11-23", "2026-11-23", "cortada"), terminoAntes: true };
    expect(validarPausa(pausa("2026-11-30", "2026-12-14", "nueva"), [cortada], AHORA)).toEqual({ ok: true });
    // Editar una pausa ya guardada (mismo id) a 4 semanas no se suma a su versión anterior.
    const guardada = pausa("2026-12-07", "2026-12-14", "guardada");
    expect(validarPausa(pausa("2026-12-07", "2026-12-28", "guardada"), [guardada], AHORA)).toEqual({ ok: true });
  });

  it("TST-F8-027 propiedad: una pausa aceptada nunca deja más de 4 semanas en pausa en ningún tramo de 8", () => {
    const semanaArb = fc.integer({ min: -12, max: 20 });
    fc.assert(
      fc.property(
        fc.array(fc.tuple(semanaArb, fc.integer({ min: 1, max: 4 })), { maxLength: 4 }),
        fc.integer({ min: 0, max: 16 }),
        fc.integer({ min: 1, max: 4 }),
        (previas, desde, largo) => {
          // Pausas guardadas sin superponerse entre sí (como las deja la app).
          const guardadas: Pausa[] = [];
          for (const [i, [d, l]] of previas.entries()) {
            const p = pausa(sumarDias(LUNES, 7 * d), sumarDias(LUNES, 7 * (d + l - 1)), `p${i}`);
            if (guardadas.every((o) => o.semanaHasta < p.semanaDesde || p.semanaHasta < o.semanaDesde)) {
              guardadas.push(p);
            }
          }
          const nueva = pausa(sumarDias(LUNES, 7 * desde), sumarDias(LUNES, 7 * (desde + largo - 1)), "nueva");
          const r = validarPausa(nueva, guardadas, AHORA);
          const todas = r.ok ? [...guardadas, nueva] : guardadas;
          const enPausa = (w: DiaLogico) => todas.some((p) => p.semanaDesde <= w && w <= p.semanaHasta);
          if (r.ok) {
            for (let w = desde - 7; w <= desde + largo - 1; w++) {
              let n = 0;
              for (let k = 0; k < 8; k++) if (enPausa(sumarDias(LUNES, 7 * (w + k)))) n++;
              expect(n).toBeLessThanOrEqual(4);
            }
          } else if (r.codigo === "tope") {
            // El lunes que propone el mensaje es uno desde el que la misma pausa sí entra.
            const sugerido = /desde el (\d{4}-\d{2}-\d{2})/.exec(r.motivo)?.[1];
            expect(sugerido).toBeDefined();
            const otra = pausa(sugerido as DiaLogico, sumarDias(sugerido as DiaLogico, 7 * (largo - 1)), "nueva");
            expect(validarPausa(otra, guardadas, AHORA)).toEqual({ ok: true });
          }
        },
      ),
      { seed: 20261207 },
    );
  });

  it("TST-F8-028 terminar una pausa la termina ya: la semana actual y las que faltaban dejan de estar en pausa (D97)", () => {
    // Empezó en semanas anteriores: queda hasta la semana pasada, marcada como terminada antes.
    const larga = pausa("2026-11-16", "2026-12-21");
    expect(terminarPausaAntes(larga, AHORA)).toEqual({ ...larga, semanaHasta: "2026-11-23", terminoAntes: true });
    // En su última semana también se corta: la semana actual vuelve a contar.
    const enSuUltima = pausa("2026-11-23", "2026-11-30");
    expect(terminarPausaAntes(enSuUltima, AHORA)).toEqual({
      ...enSuUltima,
      semanaHasta: "2026-11-23",
      terminoAntes: true,
    });
    // Empezó esta semana (de una semana o de varias): no queda ninguna semana en pausa, se saca entera.
    expect(terminarPausaAntes(pausa("2026-11-30", "2026-11-30"), AHORA)).toBeNull();
    expect(terminarPausaAntes(pausa("2026-11-30", "2026-12-21"), AHORA)).toBeNull();
    // Con la pausa terminada ya no se puede terminar de nuevo: no cubre la semana actual.
    expect(pausaVigente(larga, AHORA)).toBe(true);
    expect(pausaVigente(terminarPausaAntes(larga, AHORA) as Pausa, AHORA)).toBe(false);
    // Una pausa que todavía no empezó se cancela entera.
    expect(terminarPausaAntes(pausa("2026-12-14", "2026-12-21"), AHORA)).toBeNull();
    // Una pausa importada que no empieza en lunes nunca queda terminando antes de empezar: se saca entera.
    expect(terminarPausaAntes(pausa("2026-11-25", "2026-12-09"), AHORA)).toBeNull();
    // Una pausa que ya terminó queda como está.
    const vieja = pausa("2026-10-26", "2026-11-16");
    expect(terminarPausaAntes(vieja, AHORA)).toEqual(vieja);
  });

  it("TST-F8-028 terminar una pausa nunca deja en pausa la semana actual, nunca suma semanas y nunca la deja invertida", () => {
    const lunes = fc.integer({ min: -12, max: 12 }).map((n) => sumarDias("2026-11-30", 7 * n));
    fc.assert(
      fc.property(lunes, fc.integer({ min: 0, max: 3 }), (desde, extra) => {
        const original = pausa(desde, sumarDias(desde, 7 * extra));
        const r = terminarPausaAntes(original, AHORA);
        if (r === null) return;
        expect(pausaVigente(r, AHORA)).toBe(false);
        expect(r.semanaDesde).toBe(original.semanaDesde);
        expect(r.semanaHasta <= original.semanaHasta).toBe(true);
        expect(r.semanaDesde <= r.semanaHasta).toBe(true);
        // Terminarla de nuevo no cambia nada.
        expect(terminarPausaAntes(r, AHORA)).toEqual(r);
      }),
      { seed: 20261207 },
    );
  });

  it("TST-F8-010 los motivos de rechazo no tienen palabras de culpa ni de urgencia", () => {
    const prohibidas = /perdiste|última oportunidad|fallaste|culpa|apurate|urgente|ya casi/i;
    const casos = [
      validarPausa(pausa("2026-11-30", "2026-12-28"), [], AHORA),
      validarPausa(pausa("2026-11-23", "2026-11-30"), [], AHORA),
      validarPausa(pausa("2026-12-02", "2026-12-02"), [], AHORA),
      validarPausa(pausa("2026-12-07", "2026-11-30"), [], AHORA),
      validarPausa(pausa("2026-11-30", "2026-12-07"), [pausa("2026-12-07", "2026-12-14", "otra")], AHORA),
      validarPausa(pausa("2026-11-30", "2026-12-07"), [pausa("2026-10-26", "2026-11-16", "otra")], AHORA),
    ];
    for (const r of casos) {
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.motivo).not.toMatch(prohibidas);
    }
  });
});

describe("días con movilidad hecha (REQ-F4-18, D71)", () => {
  const mov = (id: string, dia: DiaLogico, parcial: Partial<Sesion> = {}) =>
    sesion(id, dia, { tipo: "movilidad", diaDeRutina: null, versionRutinaId: null, ...parcial });

  it("TST-F4-072 cuenta las de movilidad y de postura terminadas de la semana, ordenadas y sin repetir", () => {
    const hechas = [
      mov("a", "2026-12-01"),
      mov("b", "2026-12-01"),
      mov("c", "2026-11-30", { tipo: "postura" }),
      mov("d", "2026-12-03", { estado: "incompleta", marcasHecho: ["EJ-1"] }),
    ];
    expect(diasConMovilidadHecha(LUNES, hechas)).toEqual(["2026-11-30", "2026-12-01", "2026-12-03"]);
  });

  it("TST-F4-073 no cuenta una en curso, una incompleta sin nada marcado, una de fuerza ni una de otra semana", () => {
    const no = [
      mov("a", "2026-12-01", { estado: "en curso", fin: null }),
      mov("b", "2026-12-02", { estado: "incompleta", marcasHecho: [] }),
      sesion("c", "2026-12-03"),
      mov("d", "2026-11-29"),
      mov("e", "2026-12-07"),
    ];
    expect(diasConMovilidadHecha(LUNES, no)).toEqual([]);
  });

  it("TST-F4-072 cada día devuelto cae dentro de la semana, para cualquier día de partida", () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: -10, max: 20 }), { maxLength: 8 }), (offsets) => {
        const hechas = offsets.map((o, i) => mov(`m${i}`, sumarDias(LUNES as DiaLogico, o)));
        const dias = diasConMovilidadHecha(LUNES as DiaLogico, hechas);
        for (const d of dias) expect(d >= LUNES && d <= sumarDias(LUNES as DiaLogico, 6)).toBe(true);
        expect(new Set(dias).size).toBe(dias.length);
      }),
    );
  });
});
