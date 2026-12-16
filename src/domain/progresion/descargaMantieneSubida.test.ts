// REQ-F6-02 · REQ-F6-17 · REQ-F6-15 · TST-F6-165 · TST-F6-166 · TST-F6-167 · TST-F6-168 · TST-F6-169 · TST-F6-170 · TST-F6-171 · TASK-D3-24
// D149 (Mauro, 2026-12-16, "Mantener la subida"): la descarga no hace perder una subida ya ganada. La primera sesión
// normal después de una o más sesiones de descarga de un ejercicio recibe la subida que habría recibido sin la descarga
// (la decisión se toma con la última sesión normal que cuenta), salvo que en la descarga haya algo que hoy frena una
// subida o corresponda una bajada; se usa una sola vez, y la garantía única por segundos deja +5 s sobre ese objetivo.
import { describe, expect, it } from "vitest";
import { diaLogico } from "../tiempo";
import type { ContextoCarga, EjercicioCarga, ModoCarga, Serie, Sesion } from "../tipos";
import { cotaSegundos, sugerirCarga, TEXTO_SUBIDA_GUARDADA } from "./sugerirCarga";

const local = (a: number, m: number, d: number, h = 18) => new Date(a, m - 1, d, h, 0).getTime();
const DIA = 86_400_000;
const EJ = "EJ-D149";
const OTRO = "EJ-D149-OTRO";
const CORE_SEG = "EJ-D149-SEG";

/** Lunes 16/11: la sesión normal; miércoles 18/11: la descarga; la próxima sesión se calcula el lunes 23/11. */
const NORMAL = local(2026, 11, 16);
const DESCARGA = local(2026, 11, 18);
const DESPUES = local(2026, 11, 23, 9);

type Hist = { sesiones: Sesion[]; series: Serie[] };
type Def = {
  kg?: number;
  reps?: number;
  seg?: number;
  rir?: number | null;
  dolor?: number;
  punzante?: boolean;
  calentamiento?: boolean;
  ejercicioId?: string;
};

const kg: EjercicioCarga = {
  id: EJ,
  patron: "sentadilla",
  modo: "kg",
  paso: 250,
  cargaMinima: 2000,
  cargaAltaPara: [],
  estandar: 2500,
};
const reps: EjercicioCarga = { ...kg, modo: "reps", paso: 0, cargaMinima: 0, estandar: null };
const seg: EjercicioCarga = { ...kg, id: CORE_SEG, patron: "core", modo: "segundos", paso: 0, cargaMinima: 0 };

const contexto = (parcial: Partial<ContextoCarga> = {}): ContextoCarga => ({
  zonasDeclaradas: [],
  modoPrudente: false,
  patrones: { [EJ]: "sentadilla", [OTRO]: "sentadilla", [CORE_SEG]: "core" },
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
  ...parcial,
});

/**
 * Una sesión de fuerza terminada con las series de un ejercicio en la posición 0 (y, con `ejercicioId`, de otro en la
 * posición 1). `planificadas` y el rango van a la foto del plan del ejercicio principal.
 */
function sesion(
  id: string,
  inicio: number,
  ejercicio: EjercicioCarga,
  defs: Def[],
  o: { planificadas?: number; min?: number; max?: number; descarga?: boolean } = {},
): Hist {
  const modo: ModoCarga = ejercicio.modo;
  const min = o.min ?? (modo === "segundos" ? 30 : 6);
  const max = o.max ?? (modo === "segundos" ? 45 : 10);
  const s: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [
      {
        ejercicioId: ejercicio.id,
        series: o.planificadas ?? defs.filter((d) => d.ejercicioId === undefined && !d.calentamiento).length,
        repsMin: min,
        repsMax: max,
      },
    ],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
    ...(o.descarga === true ? { descarga: true } : {}),
  };
  const numeros = new Map<string, number>();
  const series = defs.map((d, i): Serie => {
    const ej = d.ejercicioId ?? ejercicio.id;
    const n = (numeros.get(ej) ?? 0) + 1;
    numeros.set(ej, n);
    const posicion = d.ejercicioId === undefined ? 0 : 1;
    return {
      id: `${id}:${posicion}:${ej}:${n}`,
      sesionId: id,
      ejercicioId: ej,
      diaLogico: s.diaLogico,
      carga: Math.round((d.kg ?? 0) * 100),
      cargaIngresada: d.kg ?? 0,
      unidad: "kg",
      reps: modo === "segundos" && d.ejercicioId === undefined ? null : (d.reps ?? null),
      segundos: modo === "segundos" && d.ejercicioId === undefined ? (d.seg ?? null) : null,
      rir: d.rir === undefined ? (modo === "segundos" ? null : 2) : d.rir,
      calentamiento: d.calentamiento ?? false,
      dolor: d.dolor ?? 0,
      punzante: d.punzante ?? false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    };
  });
  return { sesiones: [s], series };
}
const juntar = (...hs: Hist[]): Hist => ({
  sesiones: hs.flatMap((h) => h.sesiones),
  series: hs.flatMap((h) => h.series),
});
const iguales = (n: number, d: Def): Def[] => Array.from({ length: n }, () => ({ ...d }));

/** La normal que gana la subida (3 × 80 kg × 10 con RIR 2, rango 6 a 10) y una descarga sin nada raro (2 × 80 × 8). */
const normalKg = () => sesion("normal", NORMAL, kg, iguales(3, { kg: 80, reps: 10, rir: 2 }));
const descargaKg = (defs: Def[] = iguales(2, { kg: 80, reps: 8, rir: 3 }), id = "desc", inicio = DESCARGA) =>
  sesion(id, inicio, kg, defs, { planificadas: 2, descarga: true });

describe("la descarga no hace perder la subida ganada (D149, REQ-F6-02, REQ-F6-17)", () => {
  it("TST-F6-165 kg y reps: la primera sesión normal después de la descarga recibe la subida de la normal de antes", () => {
    const sinDescarga = sugerirCarga(kg, normalKg(), contexto(), DESPUES);
    expect(sinDescarga.carga).toBe(8250);
    const r = sugerirCarga(kg, juntar(normalKg(), descargaKg()), contexto(), DESPUES);
    expect(r.carga).toBe(8250);
    expect(r.regla).toBe("doble-progresion");
    expect(r.datos.base).toBe(8000);
    expect(r.explicacion).toBe(
      `82,5 kg: +2,5 kg porque hiciste las 3 series de 10 con RIR 2. ${TEXTO_SUBIDA_GUARDADA}`,
    );
    // Dos sesiones de descarga seguidas tampoco la hacen perder.
    const dos = juntar(normalKg(), descargaKg(), descargaKg(undefined, "desc2", local(2026, 11, 20)));
    expect(sugerirCarga(kg, dos, contexto(), DESPUES).carga).toBe(8250);
    // Durante la semana de descarga no sube (como siempre).
    const durante = sugerirCarga(
      kg,
      juntar(normalKg(), descargaKg()),
      contexto({ enDescarga: true }),
      local(2026, 11, 20, 9),
    );
    expect(durante.carga).toBe(8000);
    expect(durante.regla).toBe("descarga");
    // Peso corporal por reps (8 a 12): el tope del rango sube 2 reps, como sin la descarga.
    const normalReps = sesion("n", NORMAL, reps, iguales(3, { reps: 12, rir: 2 }), { min: 8, max: 12 });
    const descReps = sesion("d", DESCARGA, reps, iguales(2, { reps: 10, rir: 3 }), {
      min: 8,
      max: 12,
      descarga: true,
    });
    const r2 = sugerirCarga(reps, juntar(normalReps, descReps), contexto(), DESPUES);
    expect(r2.regla).toBe("sube-rango");
    expect(r2.repsMax).toBe(14);
    expect(r2.explicacion).toContain(TEXTO_SUBIDA_GUARDADA);
  });

  it("TST-F6-166 segundos y top set: +5 s y el top set + paso después de la descarga", () => {
    const normal = sesion("n", NORMAL, seg, iguales(3, { seg: 45 }));
    // Dolor 2 en la descarga no frena (dolor leve, decisión de Mauro "Hasta 3").
    const desc = sesion("d", DESCARGA, seg, iguales(2, { seg: 45, dolor: 2 }), { descarga: true });
    const r = sugerirCarga(seg, juntar(normal, desc), contexto(), DESPUES);
    expect(r.segMax).toBe(50);
    expect(r.regla).toBe("sube-rango");
    expect(r.explicacion).toBe(
      `el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio. ${TEXTO_SUBIDA_GUARDADA}`,
    );
    // Top set (D141): top set de 100 kg en 10 con RIR 2 y 2 back-off de 85 kg; la descarga con un top set y una back-off.
    const conTop = sesion("t", NORMAL, kg, [
      { kg: 100, reps: 10, rir: 2 },
      { kg: 85, reps: 8, rir: 3 },
      { kg: 85, reps: 8, rir: 3 },
    ]);
    const descTop = descargaKg([
      { kg: 100, reps: 8, rir: 3 },
      { kg: 85, reps: 8, rir: 3 },
    ]);
    const t = sugerirCarga(kg, juntar(conTop, descTop), contexto(), DESPUES);
    expect(t.carga).toBe(8750);
    expect(t.topSet?.carga).toBe(10250);
    expect(t.topSet?.series).toEqual([1]);
    expect(t.explicacion).toContain(TEXTO_SUBIDA_GUARDADA);
  });

  it("TST-F6-167 dolor en la descarga: la subida guardada se pierde", () => {
    const texto =
      "80 kg: misma carga: hubo dolor que frena la subida (de 4 o más, punzante o que no se puede leer) en este ejercicio o en su patrón, en la descarga o justo antes, así que no se mantiene la subida de antes de la descarga.";
    const conDolor: Def[][] = [
      [
        { kg: 80, reps: 8, rir: 3, dolor: 4 },
        { kg: 80, reps: 8, rir: 3 },
      ],
      [
        { kg: 80, reps: 8, rir: 3 },
        { kg: 80, reps: 8, rir: 3, punzante: true },
      ],
      [
        { kg: 80, reps: 8, rir: 3, dolor: Number.NaN },
        { kg: 80, reps: 8, rir: 3 },
      ],
      [{ kg: 20, reps: 10, calentamiento: true, dolor: 5 }, ...iguales(2, { kg: 80, reps: 8, rir: 3 })],
    ];
    for (const defs of conDolor) {
      const r = sugerirCarga(kg, juntar(normalKg(), descargaKg(defs)), contexto(), DESPUES);
      expect(r.carga).toBe(8000);
      expect(r.explicacion).toBe(texto);
    }
    // Un corte en otro ejercicio del mismo patrón durante la descarga también la hace perder, aunque después haya dos
    // sesiones del patrón sin dolor y el freno de PAR-34 ya no esté.
    const descOtro = descargaKg([
      ...iguales(2, { kg: 80, reps: 8, rir: 3 }),
      { kg: 40, reps: 8, rir: 3, dolor: 5, ejercicioId: OTRO },
    ]);
    const patron1 = sesion("p1", local(2026, 11, 19), kg, [{ kg: 40, reps: 8, rir: 3, ejercicioId: OTRO }]);
    const patron2 = sesion("p2", local(2026, 11, 20), kg, [{ kg: 40, reps: 8, rir: 3, ejercicioId: OTRO }]);
    const sinFreno = sugerirCarga(kg, juntar(normalKg(), descOtro, patron1, patron2), contexto(), DESPUES);
    expect(sinFreno.carga).toBe(8000);
    expect(sinFreno.explicacion).toBe(texto);
    // Sin ese corte, las mismas sesiones mantienen la subida.
    const sinCorte = descargaKg([
      ...iguales(2, { kg: 80, reps: 8, rir: 3 }),
      { kg: 40, reps: 8, rir: 3, ejercicioId: OTRO },
    ]);
    expect(sugerirCarga(kg, juntar(normalKg(), sinCorte, patron1, patron2), contexto(), DESPUES).carga).toBe(8250);
    // Revisión crítica del PR #339: un corte del patrón en una sesión de la descarga SIN este ejercicio también la hace
    // perder, aunque después haya dos descargas limpias del ejercicio y el freno de PAR-34 ya no esté.
    const descSoloOtro = sesion(
      "dOtro",
      local(2026, 11, 17),
      kg,
      [{ kg: 40, reps: 8, rir: 3, dolor: 6, ejercicioId: OTRO }],
      {
        planificadas: 0,
        descarga: true,
      },
    );
    const desc2 = descargaKg(undefined, "desc2", local(2026, 11, 20));
    const otroSinEj = sugerirCarga(kg, juntar(normalKg(), descSoloOtro, descargaKg(), desc2), contexto(), DESPUES);
    expect(otroSinEj.carga).toBe(8000);
    expect(otroSinEj.explicacion).toBe(texto);
    // Y el freno por dolor que ya regía en la normal de antes (dolor 5 en una serie) no lo vencen las descargas limpias.
    const normalConDolor = sesion("normal", NORMAL, kg, [
      { kg: 80, reps: 10, rir: 2, dolor: 5 },
      ...iguales(2, { kg: 80, reps: 10, rir: 2 }),
    ]);
    const frenoAntes = sugerirCarga(kg, juntar(normalConDolor, descargaKg(), desc2), contexto(), DESPUES);
    expect(frenoAntes.carga).toBe(8000);
    expect(frenoAntes.explicacion).toBe(texto);
    // Igual con un corte en otro ejercicio del patrón justo antes de la normal.
    const corteAntes = sesion(
      "cAntes",
      local(2026, 11, 14),
      kg,
      [{ kg: 40, reps: 8, rir: 3, dolor: 6, ejercicioId: OTRO }],
      {
        planificadas: 0,
      },
    );
    const frenoPrevio = sugerirCarga(kg, juntar(corteAntes, normalKg(), descargaKg()), contexto(), DESPUES);
    expect(frenoPrevio.carga).toBe(8000);
    expect(frenoPrevio.explicacion).toBe(texto);
    // Por segundos: dolor 4 en la descarga deja 45 s; la cota tampoco pasa de 45.
    const normal = sesion("n", NORMAL, seg, iguales(3, { seg: 45 }));
    const desc4 = sesion("d", DESCARGA, seg, [{ seg: 45, dolor: 4 }, { seg: 45 }], { descarga: true });
    expect(sugerirCarga(seg, juntar(normal, desc4), contexto(), DESPUES).segMax).toBe(45);
    expect(cotaSegundos(seg, juntar(normal, desc4), null)?.tope).toBe(45);
  });

  it("TST-F6-168 otros frenos en la descarga y bajadas que mandan sobre la subida guardada", () => {
    const casos: { defs: Def[]; carga: number; texto: string }[] = [
      {
        // Una serie planificada fuera de rango (PAR-40).
        defs: [
          { kg: 80, reps: 500, rir: 3 },
          { kg: 80, reps: 8, rir: 3 },
        ],
        carga: 8000,
        texto: "una de las series planificadas tiene datos fuera de rango",
      },
      { defs: [{ kg: 80, reps: 8, rir: 3 }], carga: 8000, texto: "no hiciste todas las series planificadas" },
      {
        // D149 (Mauro, "Okey a todos"): RIR sin anotar.
        defs: [
          { kg: 80, reps: 8, rir: null },
          { kg: 80, reps: 8, rir: 3 },
        ],
        carga: 8000,
        texto: "una serie no tiene el RIR anotado",
      },
      {
        // D149 (Mauro, "Okey a todos"): una sesión mala (RIR 0).
        defs: [
          { kg: 80, reps: 8, rir: 0 },
          { kg: 80, reps: 8, rir: 3 },
        ],
        carga: 8000,
        texto: "terminó con RIR 0 o debajo del mínimo del rango",
      },
      {
        // D149 (Mauro, "Okey a todos"): la descarga con otra carga: base de la descarga, sin la subida.
        defs: iguales(2, { kg: 75, reps: 8, rir: 3 }),
        carga: 7500,
        texto: "usaste otra carga u otro rango",
      },
    ];
    for (const c of casos) {
      const r = sugerirCarga(kg, juntar(normalKg(), descargaKg(c.defs)), contexto(), DESPUES);
      expect(r.carga).toBe(c.carga);
      expect(r.explicacion).toContain(c.texto);
      expect(r.explicacion).toContain("así que no se mantiene la subida de antes de la descarga.");
    }
    // Reloj: la descarga empezó antes que la última serie de la normal.
    const normalAdelantada = normalKg();
    for (const s of normalAdelantada.series) s.confirmadaEn = DESCARGA + DIA;
    const reloj = sugerirCarga(kg, juntar(normalAdelantada, descargaKg()), contexto(), DESPUES);
    expect(reloj.carga).toBe(8000);
    expect(reloj.explicacion).toContain("revisá el reloj");
    // Pausa: 16 días sin el ejercicio después de la descarga bajan la carga (PAR-37), no sube.
    const pausa = sugerirCarga(kg, juntar(normalKg(), descargaKg()), contexto(), local(2026, 12, 4, 9));
    expect(pausa.regla).toBe("bajada-pausa");
    expect(pausa.carga).toBeLessThan(8000);
    // Desbloqueo después de la normal y antes de la descarga: correspondía bajar al empezarla; no sube. (Con RIR 3, que
    // pide el modo estricto de los 14 días después de desbloquear, para que la normal habilite la subida.)
    const conRir3 = sesion("normal", NORMAL, kg, iguales(3, { kg: 80, reps: 10, rir: 3 }));
    const desbloqueo = sugerirCarga(
      kg,
      juntar(conRir3, descargaKg()),
      contexto({ desbloqueos: [{ ejercicioId: EJ, fecha: NORMAL + 2 * 3_600_000 }] }),
      DESPUES,
    );
    expect(desbloqueo.carga).toBe(8000);
    expect(desbloqueo.explicacion).toContain("correspondió una bajada");
    // Desbloqueo después de la descarga: baja (−30 %, PAR-35), como siempre.
    const despuesDesbloqueo = sugerirCarga(
      kg,
      juntar(normalKg(), descargaKg()),
      contexto({ desbloqueos: [{ ejercicioId: EJ, fecha: DESCARGA + DIA }] }),
      DESPUES,
    );
    expect(despuesDesbloqueo.regla).toBe("bajada-desbloqueo");
    expect(despuesDesbloqueo.carga).toBeLessThan(8000);
    // 14 días o más entre la normal y la descarga: correspondía bajar al empezarla; si la hizo igual con 80 kg, no sube.
    const lejos = sesion("lejos", local(2026, 11, 2), kg, iguales(3, { kg: 80, reps: 10, rir: 2 }));
    const tarde = sugerirCarga(kg, juntar(lejos, descargaKg()), contexto(), DESPUES);
    expect(tarde.carga).toBe(8000);
    expect(tarde.explicacion).toContain("correspondió una bajada");
    // Con la barra en la carga mínima (20 kg) y 15 días sin el ejercicio, la bajada no baja nada, pero igual manda.
    const minima = sesion("min", NORMAL, kg, iguales(3, { kg: 20, reps: 10, rir: 2 }));
    const descMin = descargaKg(iguales(2, { kg: 20, reps: 8, rir: 3 }));
    const r = sugerirCarga(kg, juntar(minima, descMin), contexto(), local(2026, 12, 3, 9));
    expect(r.carga).toBe(2000);
    expect(r.explicacion).not.toContain(TEXTO_SUBIDA_GUARDADA);
    // Editar la rutina después de la normal vuelve al rango de la rutina y no mantiene la subida.
    const rutina = sugerirCarga(
      kg,
      juntar(normalKg(), descargaKg()),
      contexto({ rutina: { repsMin: 6, repsMax: 10, creadaEn: NORMAL + DIA } }),
      DESPUES,
    );
    expect(rutina.carga).toBe(8000);
    expect(rutina.explicacion).toContain("editaste la rutina");
  });

  it("TST-F6-169 se usa una sola vez: si la primera normal después de la descarga no cumple, no se arrastra", () => {
    const despues = sesion("n2", DESPUES, kg, iguales(3, { kg: 82.5, reps: 9, rir: 2 }));
    const r = sugerirCarga(kg, juntar(normalKg(), descargaKg(), despues), contexto(), local(2026, 11, 25, 9));
    expect(r.carga).toBe(8250);
    expect(r.regla).toBe("misma-carga");
    expect(r.explicacion).not.toContain(TEXTO_SUBIDA_GUARDADA);
    // Si cumple, la cadena sigue como siempre desde esa sesión.
    const cumple = sesion("n2", DESPUES, kg, iguales(3, { kg: 82.5, reps: 10, rir: 2 }));
    const sigue = sugerirCarga(kg, juntar(normalKg(), descargaKg(), cumple), contexto(), local(2026, 11, 25, 9));
    expect(sigue.carga).toBe(8500);
    expect(sigue.explicacion).not.toContain(TEXTO_SUBIDA_GUARDADA);
    // La primera normal sin una serie válida de ese ejercicio (solo el calentamiento) la gasta.
    const soloCalentamiento = sesion("n2", DESPUES, kg, [{ kg: 40, reps: 8, calentamiento: true }], {
      planificadas: 3,
    });
    const gastada = sugerirCarga(
      kg,
      juntar(normalKg(), descargaKg(), soloCalentamiento),
      contexto(),
      local(2026, 11, 25, 9),
    );
    expect(gastada.carga).toBe(8000);
    expect(gastada.explicacion).toContain("era para la primera sesión normal con este ejercicio");
    // Por segundos: 45 → descarga → la normal con 50 s llega a 48: la siguiente queda en 50 (no 55) y la cota también.
    const n1 = sesion("n1", NORMAL, seg, iguales(3, { seg: 45 }));
    const d = sesion("d", DESCARGA, seg, iguales(2, { seg: 45 }), { descarga: true });
    const n2 = sesion("n2", DESPUES, seg, iguales(3, { seg: 48 }), { max: 50 });
    const h = juntar(n1, d, n2);
    expect(sugerirCarga(seg, h, contexto(), local(2026, 11, 25, 9)).segMax).toBe(50);
    expect(cotaSegundos(seg, h, null)).toMatchObject({ objetivo: 50, tope: 50, motivo: "no-llega" });
  });

  it("TST-F6-170 garantía única por segundos: + 5 s sobre el objetivo de la última normal solo si la descarga mantuvo la subida", () => {
    const n = (segundos: number, max = 45) => sesion("n", NORMAL, seg, iguales(3, { seg: segundos }), { max });
    const d = (segundos: number, max = 45, extra: Def = {}) =>
      sesion("d", DESCARGA, seg, [{ seg: segundos, ...extra }, { seg: segundos }], { max, descarga: true });
    // Mantuvo la subida: objetivo 45 (el de la descarga y el de la normal), tope 50.
    expect(cotaSegundos(seg, juntar(n(45), d(40)), null)).toMatchObject({ objetivo: 45, tope: 50, motivo: "sube" });
    // La normal no llegó (44 s): nada que mantener, tope 45 y la sugerencia 45.
    expect(cotaSegundos(seg, juntar(n(44), d(45)), null)).toMatchObject({ tope: 45, motivo: "descarga" });
    expect(sugerirCarga(seg, juntar(n(44), d(45)), contexto(), DESPUES).segMax).toBe(45);
    // La descarga con otro objetivo (40 s) o con dolor 4: + 0 s.
    expect(cotaSegundos(seg, juntar(n(45), d(40, 40)), null)).toMatchObject({ objetivo: 40, tope: 40 });
    expect(sugerirCarga(seg, juntar(n(45), d(40, 40)), contexto(), DESPUES).segMax).toBe(40);
    expect(cotaSegundos(seg, juntar(n(45), d(45, 45, { punzante: true })), null)?.tope).toBe(45);
    // La descarga con una serie sin hacer: + 0 s.
    const incompleta = sesion("d", DESCARGA, seg, [{ seg: 45 }], { max: 45, planificadas: 2, descarga: true });
    expect(cotaSegundos(seg, juntar(n(45), incompleta), null)?.tope).toBe(45);
    expect(sugerirCarga(seg, juntar(n(45), incompleta), contexto(), DESPUES).segMax).toBe(45);
    // Con el tope en 60 s, después de la descarga no pasa de 60: variante.
    const en60 = sugerirCarga(seg, juntar(n(60, 60), d(60, 60)), contexto(), DESPUES);
    expect(en60.segMax).toBe(60);
    expect(en60.variante).toBeDefined();
    // Ningún otro camino: la sesión en curso después de la descarga usa su propio objetivo.
    const enCurso = sesion("hoy", DESPUES, seg, [], { max: 50, planificadas: 3 });
    const sesionEnCurso = enCurso.sesiones[0] as Sesion;
    enCurso.sesiones = [{ ...sesionEnCurso, estado: "en curso", fin: null }];
    const cota = cotaSegundos(seg, juntar(n(45), d(45), enCurso), null);
    expect(cota).toMatchObject({ objetivo: 50, tope: 50, motivo: "en-curso" });
  });
});

/** Azar con semilla, para que el test sea reproducible. */
function azar(semilla: number) {
  let x = semilla >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4_294_967_296;
  };
}

describe("propiedad: la descarga nunca sube más que sin ella (D149)", () => {
  it("TST-F6-171 2.000 historiales al azar: con la subida mantenida, lo mismo que sin las descargas; si no, no sube", () => {
    const r = azar(149);
    const entre = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
    const cuenta = { mantenidas: 0, perdidas: 0, sinSubida: 0 };
    for (let caso = 0; caso < 2000; caso++) {
      const ejercicio = [kg, reps, seg][caso % 3] as EjercicioCarga;
      const max = ejercicio.modo === "segundos" ? 45 : 10;
      const min = ejercicio.modo === "segundos" ? 30 : 6;
      const valor = (x: number): Def =>
        ejercicio.modo === "segundos"
          ? { seg: x }
          : ejercicio.modo === "reps"
            ? { reps: x, rir: entre(1, 3) }
            : { kg: 80, reps: x, rir: entre(1, 3) };
      const alTope = r() < 0.6;
      const normalDefs = Array.from({ length: 3 }, () => valor(alTope ? max : entre(min, max)));
      const valorDef = (d: Def) => (ejercicio.modo === "segundos" ? d.seg : d.reps) ?? 0;
      const t0 = local(2026, 11, 2) + entre(0, 6) * DIA;
      const normal = sesion(`n${caso}`, t0, ejercicio, normalDefs, { min, max });
      const descargas: Hist[] = [];
      let t = t0;
      for (let k = 0; k < entre(1, 2); k++) {
        t += entre(1, 3) * DIA;
        const defs = Array.from({ length: 2 }, () => {
          const d = valor(entre(min - 2, max));
          if (r() < 0.08) d.dolor = entre(1, 6);
          if (r() < 0.04 && ejercicio.modo !== "segundos") d.rir = null;
          if (r() < 0.04 && ejercicio.modo === "kg") d.kg = 75;
          return d;
        });
        if (r() < 0.06) defs.pop();
        descargas.push(sesion(`d${caso}-${k}`, t, ejercicio, defs, { min, max, planificadas: 2, descarga: true }));
      }
      // Sin pausas (PAR-37) con o sin las descargas: menos de 14 días desde la normal.
      const ahora = t + entre(1, 3) * DIA;
      const con = sugerirCarga(ejercicio, juntar(normal, ...descargas), contexto(), ahora);
      const sin = sugerirCarga(ejercicio, normal, contexto(), ahora);
      const valorDe = (s: typeof con) =>
        ejercicio.modo === "kg" ? s.carga : ejercicio.modo === "reps" ? s.repsMax : s.segMax;
      // Oráculo aparte: la normal habilitaba y cada descarga está completa, sin corte de dolor (ni dolor de más de 3 en
      // segundos), con el RIR anotado (salvo segundos), sin RIR 0 ni series debajo del mínimo y con la misma carga.
      const habilita = normalDefs.every(
        (d) => valorDef(d) >= max && (ejercicio.modo === "segundos" || (d.rir ?? 0) >= 2),
      );
      const descargaSirve = descargas.every(
        (h) =>
          h.series.length === 2 &&
          h.series.every(
            (s) =>
              s.dolor <= 3 &&
              !s.punzante &&
              (ejercicio.modo === "segundos" || (s.rir !== null && s.rir > 0)) &&
              ((ejercicio.modo === "segundos" ? s.segundos : s.reps) ?? 0) >= min &&
              (ejercicio.modo !== "kg" || s.carga === 8000),
          ),
      );
      if (habilita && descargaSirve) {
        cuenta.mantenidas++;
        expect(valorDe(con)).toBe(valorDe(sin));
        expect(con.regla).toBe(sin.regla);
        expect(con.explicacion).toBe(
          ["doble-progresion", "sube-rango"].includes(sin.regla)
            ? `${sin.explicacion} ${TEXTO_SUBIDA_GUARDADA}`
            : sin.explicacion,
        );
      } else {
        if (habilita) cuenta.perdidas++;
        else cuenta.sinSubida++;
        // No sube: la carga o el tope quedan en lo de la última descarga.
        const ultima = descargas[descargas.length - 1] as Hist;
        if (ejercicio.modo === "kg")
          expect(con.carga).toBeLessThanOrEqual(Math.min(...ultima.series.map((s) => s.carga)));
        else expect(valorDe(con)).toBeLessThanOrEqual(max);
        expect(con.explicacion).not.toContain(TEXTO_SUBIDA_GUARDADA);
      }
      // Nunca más que sin la descarga.
      expect(valorDe(con) ?? 0).toBeLessThanOrEqual(valorDe(sin) ?? 0);
    }
    expect(cuenta.mantenidas).toBeGreaterThan(200);
    expect(cuenta.perdidas).toBeGreaterThan(100);
    expect(cuenta.sinSubida).toBeGreaterThan(300);
  });
});
