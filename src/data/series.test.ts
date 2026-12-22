// REQ-F5-27 · TST-F5-113 · TST-F5-115 · TST-F5-116 · TASK-F5-25
// REQ-F5-03 · REQ-F5-04 · REQ-F5-05 · REQ-F5-07 · REQ-F5-13 · TST-F5-008 · TST-F5-005 · TST-F5-006 · TST-F5-009 · TST-F5-010 · TST-F5-011 · TST-F5-014 · TST-F5-015 · TST-F5-016 · TST-F5-143 · TST-F5-027 · TST-F5-028 · TASK-D2-02 · REQ-F1-18 · TST-F1-062 · TASK-F1-09
// REQ-F7-06 · TST-F7-048 · TST-F7-050 · TASK-F7-05
// REQ-F5-15 · TST-F5-105 · TASK-F5-22
import "fake-indexeddb/auto";
import fc from "fast-check";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA, zonasDeclaradas } from "../catalogo/biblioteca";
import {
  CONFIRMACION_DESBLOQUEO,
  desbloqueosDe,
  estadoEjercicio,
  type ReaccionDolor,
  reaccionDolor,
} from "../domain/progresion/dolor";
import { reconstruirPuntajes } from "../domain/puntajes";
import type { Perfil, Serie, Sesion, TestFisico } from "../domain/tipos";
import { ErrorCandado, type LocksLike, NOMBRE_LOCK_ESCRITURA } from "./candado";
import { type ArgFitDb, crearDb, leerGeneracion, leerMaxAhora } from "./db";
import { ErrorGeneracion, ErrorGuardado } from "./escribir";
import {
  asignarZonaDolor,
  borrarSerie,
  type Contexto,
  type DatosSerie,
  ErrorSerie,
  editarSerie,
  guardarSerie,
  idDeSerie,
} from "./series";

let db: ArgFitDb;
let nombre: string;
let ctx: Contexto;

const dueno = { esDueno: () => true };
const DIA = "2026-12-02";
const T0 = new Date(2026, 11, 2, 10, 0, 0).getTime();

const perfil = (): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: T0 },
  mayorDeEdad: true,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 60,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
  sexo: "hombre",
  unidades: "kg",
});
const pesoCorporal = (): TestFisico => ({
  id: "t-peso",
  tipo: "peso",
  fecha: T0 - 86_400_000,
  valores: {},
  completo: true,
  pesoCorporal: 75,
});
const sesion = (o: Partial<Sesion> = {}): Sesion => ({
  id: "s1",
  tipo: "fuerza",
  diaLogico: DIA,
  inicio: T0,
  fin: null,
  creadaEn: T0,
  estado: "en curso",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "press-banca", series: 3, repsMin: 6, repsMax: 10 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...o,
});
const serieBase = (numero: number, o: Partial<Serie> = {}): Serie => ({
  id: idDeSerie("s1", 0, "press-banca", numero),
  sesionId: "s1",
  ejercicioId: "press-banca",
  diaLogico: DIA,
  carga: 8000,
  cargaIngresada: 80,
  unidad: "kg",
  reps: 8,
  segundos: null,
  // Sin RIR anotado (cuenta 0, PAR-24, TASK-F7-06): los 1RM de estos ejemplos son los de una serie al fallo.
  rir: null,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: T0 + numero * 60_000,
  ...o,
});
const datos = (serie: Serie, o: Partial<DatosSerie> = {}): DatosSerie => ({
  serie,
  modo: "kg",
  ejercicios: BIBLIOTECA,
  ahora: serie.confirmadaEn,
  ...o,
});

beforeEach(async () => {
  nombre = `argfit-test-${crypto.randomUUID()}`;
  db = crearDb(nombre);
  await db.open();
  await db.perfil.put(perfil());
  await db.tests.put(pesoCorporal());
  await db.sesiones.put(sesion());
  ctx = { db, generacion: await leerGeneracion(db), candado: dueno };
});
afterEach(async () => {
  vi.restoreAllMocks();
  db.close();
  await db.delete();
});

describe("serie en una sesión abandonada (REQ-F5-04)", () => {
  const HORA = 3_600_000;

  it("TST-F5-008 una sesión con más de 12 h sin series nuevas no recibe la serie de hoy: se rechaza y no se escribe nada", async () => {
    await guardarSerie(ctx, datos(serieBase(1)));
    const ultima = serieBase(1).confirmadaEn;
    const tarde = serieBase(2, { confirmadaEn: ultima + 12 * HORA + 1 });
    await expect(guardarSerie(ctx, datos(tarde))).rejects.toMatchObject({ codigo: "ARGFIT-D2-SESION-CERRADA" });
    expect(await db.series.get(tarde.id)).toBeUndefined();
    expect(await db.series.count()).toBe(1);
  });

  it("TST-F5-008 el borde: a las 12 h exactas de la última serie la sesión sigue en curso y la serie se guarda", async () => {
    await guardarSerie(ctx, datos(serieBase(1)));
    const ultima = serieBase(1).confirmadaEn;
    const justo = serieBase(2, { confirmadaEn: ultima + 12 * HORA });
    expect((await guardarSerie(ctx, datos(justo))).yaExistia).toBe(false);
    expect(await db.series.count()).toBe(2);
  });
});

describe("guardar una serie (DES-D2-02)", () => {
  it("TST-F5-005 la serie queda guardada, completa, y la hora del hecho sube meta.maxAhora", async () => {
    const s = serieBase(1);
    const r = await guardarSerie(ctx, datos(s));
    expect(r.yaExistia).toBe(false);
    // Una conexión nueva (como al volver a abrir la app) ve la serie.
    db.close();
    const otra = crearDb(nombre);
    expect(await otra.series.get(s.id)).toEqual(s);
    expect(await leerMaxAhora(otra)).toBe(s.confirmadaEn);
    expect((await otra.sesiones.get("s1"))?.estado).toBe("en curso");
    otra.close();
    db = crearDb(nombre);
    await db.open();
  });

  it("TST-F5-009 una confirmación deja una sola serie con el id determinista", async () => {
    const s = serieBase(1);
    await guardarSerie(ctx, datos(s));
    const filas = await db.series.toArray();
    expect(filas).toHaveLength(1);
    expect(filas[0]?.id).toBe(`s1:0:press-banca:1`);
  });

  it("TST-F5-010 cinco toques en 300 ms dejan una sola serie y un solo bloqueo (0 duplicados)", async () => {
    const toques = [0, 1, 2, 3, 4].map((i) =>
      guardarSerie(ctx, datos(serieBase(1, { dolor: 7, confirmadaEn: T0 + i * 60 }))),
    );
    const resultados = await Promise.all(toques);
    expect(await db.series.count()).toBe(1);
    expect(await db.bloqueos.count()).toBe(1);
    expect(resultados.filter((r) => !r.yaExistia)).toHaveLength(1);
    // La fila que queda es la del primer toque: los demás no la pisan.
    expect((await db.series.get("s1:0:press-banca:1"))?.confirmadaEn).toBe(T0);
  });

  it("TST-F5-010 un id que no es sesión:posición:ejercicio:número no se guarda", async () => {
    await expect(guardarSerie(ctx, datos(serieBase(1, { id: crypto.randomUUID() })))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SERIE-ID",
    });
    await expect(
      guardarSerie(ctx, datos(serieBase(1, { id: idDeSerie("s1", 0, "sentadilla", 1) }))),
    ).rejects.toBeInstanceOf(ErrorSerie);
    expect(await db.series.count()).toBe(0);
  });

  it("TST-F5-006 un valor fuera de rango no deja nada a medias: ni serie, ni bloqueo, ni puntaje", async () => {
    await expect(guardarSerie(ctx, datos(serieBase(1, { reps: 0, dolor: 8 })))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SERIE-INVALIDA",
    });
    expect([await db.series.count(), await db.bloqueos.count(), await db.puntajesMedidos.count()]).toEqual([0, 0, 0]);
    expect(await leerMaxAhora(db)).toBe(0);
  });

  it("TST-F5-006 si falla la última escritura de la transacción no queda la serie, ni el bloqueo, y la sesión sigue en curso", async () => {
    vi.spyOn(db.puntajesMedidos, "bulkPut").mockRejectedValue(new Error("falla a mitad"));
    await expect(guardarSerie(ctx, datos(serieBase(1, { dolor: 7 })))).rejects.toThrow();
    expect([await db.series.count(), await db.bloqueos.count()]).toEqual([0, 0]);
    expect((await db.sesiones.get("s1"))?.estado).toBe("en curso");
    expect(await leerMaxAhora(db)).toBe(0);
  });

  it("TST-F5-006 una serie en una sesión que no existe, o ya terminada, no se guarda", async () => {
    await expect(
      guardarSerie(ctx, datos(serieBase(1, { sesionId: "nadie", id: "nadie:0:press-banca:1" }))),
    ).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SESION-NO-EXISTE",
    });
    await db.sesiones.put(sesion({ estado: "completa", fin: T0 + 1 }));
    await expect(guardarSerie(ctx, datos(serieBase(1)))).rejects.toMatchObject({ codigo: "ARGFIT-D2-SESION-CERRADA" });
    expect(await db.series.count()).toBe(0);
  });
});

describe("dolor alto (DES-D2-02, DES-D3-04)", () => {
  it("TST-F5-005 dolor 7 se guarda al confirmar con su bloqueo y la zona en blanco; después se agrega la zona", async () => {
    const s = serieBase(1, { dolor: 7 });
    const r = await guardarSerie(ctx, datos(s));
    expect(r.reaccion).toMatchObject({ cortar: true, bloquear: true, pedirZona: true });
    expect(await db.bloqueos.get(s.id)).toEqual({ id: s.id, ejercicioId: "press-banca", fecha: s.confirmadaEn });
    expect((await db.series.get(s.id))?.zonaDolor).toBeNull();
    await asignarZonaDolor(ctx, s.id, "hombro");
    expect((await db.series.get(s.id))?.zonaDolor).toBe("hombro");
    expect(await db.bloqueos.count()).toBe(1);
  });

  it("TST-F5-009 el bloqueo no se reescribe: repetir la serie conserva la fecha de la primera escritura", async () => {
    const s = serieBase(1, { dolor: 8 });
    await guardarSerie(ctx, datos(s));
    await guardarSerie(ctx, datos(s, { ahora: s.confirmadaEn + 5_000 }));
    expect((await db.bloqueos.get(s.id))?.fecha).toBe(s.confirmadaEn);
  });

  it("TST-F5-016 borrar la serie que causó un bloqueo no borra el bloqueo (DES-D3-04)", async () => {
    const s = serieBase(1, { dolor: 9 });
    await guardarSerie(ctx, datos(s));
    await borrarSerie(ctx, s.id, s.confirmadaEn + 1_000);
    expect(await db.series.count()).toBe(0);
    expect(await db.bloqueos.get(s.id)).toBeDefined();
  });

  it("TST-F5-143 borrada la serie y desbloqueado el ejercicio, un dolor nuevo en la misma serie lo vuelve a bloquear", async () => {
    const s = serieBase(1, { dolor: 8 });
    await guardarSerie(ctx, datos(s));
    await borrarSerie(ctx, s.id, s.confirmadaEn + 1_000);
    const desbloqueo = s.confirmadaEn + 2_000;
    await db.confirmaciones.put({
      id: `${CONFIRMACION_DESBLOQUEO}:${s.ejercicioId}`,
      tipo: CONFIRMACION_DESBLOQUEO,
      ejercicioId: s.ejercicioId,
      zona: null,
      fecha: desbloqueo,
    });
    await guardarSerie(ctx, datos({ ...s, dolor: 9 }, { ahora: s.confirmadaEn + 3_000 }));
    expect((await db.bloqueos.get(s.id))?.fecha).toBeGreaterThan(desbloqueo);
    // Corregir otra cosa de esa serie no mueve la fecha.
    const fecha = (await db.bloqueos.get(s.id))?.fecha;
    await editarSerie(ctx, datos({ ...s, dolor: 9, reps: 5 }, { ahora: s.confirmadaEn + 9_000 }));
    expect((await db.bloqueos.get(s.id))?.fecha).toBe(fecha);
  });

  it("TST-F5-005 la confirmación de sobre-tope tiene id determinista y se escribe una sola vez", async () => {
    const s = serieBase(1);
    await guardarSerie(ctx, datos(s, { sobreTope: true }));
    await guardarSerie(ctx, datos(s, { sobreTope: true }));
    const filas = await db.confirmaciones.toArray();
    expect(filas.map((f) => f.id)).toEqual([`${s.id}:sobre-tope`]);
    expect(filas[0]).toMatchObject({ ejercicioId: "press-banca", fecha: s.confirmadaEn });
  });
});

describe("puntajes medidos en la misma transacción (DES-D3-02)", () => {
  it("TST-F5-016 corregir 85 por 80 reescribe el puntaje de ese día; borrar la serie lo quita", async () => {
    const mal = serieBase(1, { carga: 8500, cargaIngresada: 85 });
    await guardarSerie(ctx, datos(mal));
    const antes = (await db.puntajesMedidos.get(`fuerza:${DIA}`))?.puntaje;
    expect(antes).toBeGreaterThan(0);
    await editarSerie(ctx, datos({ ...mal, carga: 8000, cargaIngresada: 80 }));
    const despues = (await db.puntajesMedidos.get(`fuerza:${DIA}`))?.puntaje ?? 0;
    expect(despues).toBeLessThan(antes ?? 0);
    expect((await db.series.get(mal.id))?.carga).toBe(8000);
    await borrarSerie(ctx, mal.id, mal.confirmadaEn);
    expect(await db.puntajesMedidos.get(`fuerza:${DIA}`)).toBeUndefined();
  });

  it("TST-F5-016 editar una serie mantiene la hora en que se confirmó y su día lógico", async () => {
    const s = serieBase(1);
    await guardarSerie(ctx, datos(s));
    await editarSerie(ctx, datos({ ...s, reps: 9, confirmadaEn: s.confirmadaEn + 9_999, diaLogico: "2020-01-01" }));
    const fila = await db.series.get(s.id);
    expect(fila).toMatchObject({ reps: 9, confirmadaEn: s.confirmadaEn, diaLogico: DIA });
  });

  it("TST-F5-016 editar una serie que no existe no crea nada", async () => {
    await expect(editarSerie(ctx, datos(serieBase(1)))).rejects.toMatchObject({ codigo: "ARGFIT-D2-SERIE-NO-EXISTE" });
    expect(await db.series.count()).toBe(0);
  });

  it("TST-F5-016 las filas de días anteriores no se tocan al corregir una serie posterior (P4)", async () => {
    const ayer = "2026-12-01";
    await db.puntajesMedidos.put({
      id: `fuerza:${ayer}`,
      atributo: "fuerza",
      diaLogico: ayer,
      fecha: T0 - 86_400_000,
      puntaje: 11,
      datos: {},
    });
    await guardarSerie(ctx, datos(serieBase(1)));
    expect((await db.puntajesMedidos.get(`fuerza:${ayer}`))?.puntaje).toBe(11);
  });
});

describe("Fuerza con las series guardadas por código del ejercicio (REQ-F7-06, D133)", () => {
  const porCodigo = (ejercicioId: string, numero: number, o: Partial<Serie> = {}) =>
    serieBase(numero, { id: idDeSerie("s1", 0, ejercicioId, numero), ejercicioId, ...o });

  it("TST-F7-048 guardar una serie de sentadilla con su código (EJ-001) 80 × 8 escribe la fila de Fuerza del día", async () => {
    await guardarSerie(ctx, datos(porCodigo("EJ-001", 1)));
    const fila = await db.puntajesMedidos.get(`fuerza:${DIA}`);
    expect(fila?.puntaje).toBe(54); // 80 × (1 + 8 ÷ 30) = 101,33 ÷ 75 ÷ 2,5 = 54,04
    expect(fila?.datos.ejercicios).toBe(1);
  });

  it("TST-F7-050 guardar dominadas sin lastre (EJ-044, carga 0) × 8 escribe la fila con el peso corporal: 70", async () => {
    await guardarSerie(ctx, datos(porCodigo("EJ-044", 1, { carga: 0, cargaIngresada: 0 })));
    expect((await db.puntajesMedidos.get(`fuerza:${DIA}`))?.puntaje).toBe(70);
  });

  it("TST-F7-048 la lectura por índice trae las series por código de la ventana que no son de sus sesiones", async () => {
    // Una serie de sentadilla por código, dentro de la ventana, sin su sesión guardada: solo la trae el índice.
    await db.series.put(
      serieBase(1, {
        id: idDeSerie("sin-sesion", 0, "EJ-001", 1),
        sesionId: "sin-sesion",
        ejercicioId: "EJ-001",
        diaLogico: "2026-11-20",
        confirmadaEn: T0 - 12 * 86_400_000,
      }),
    );
    await guardarSerie(ctx, datos(porCodigo("EJ-044", 1, { carga: 0, cargaIngresada: 0 })));
    const fila = await db.puntajesMedidos.get(`fuerza:${DIA}`);
    expect(fila?.datos.ejercicios).toBe(2);
    expect(fila?.puntaje).toBe(62); // sentadilla 54,04 y dominadas 70,37
  });
});

describe("dos pestañas y pestaña congelada (DES-D2-03)", () => {
  it("TST-F5-015 una pestaña que no es la dueña de la sesión no guarda nada", async () => {
    const sinCandado: Contexto = { ...ctx, candado: { esDueno: () => false } };
    await expect(guardarSerie(sinCandado, datos(serieBase(1)))).rejects.toBeInstanceOf(ErrorCandado);
    expect(await db.series.count()).toBe(0);
  });

  it("TST-F5-014 registrando alternadamente en dos pestañas: 0 pérdidas y 0 duplicados", async () => {
    let duenaA = true;
    const a: Contexto = { ...ctx, candado: { esDueno: () => duenaA } };
    const b: Contexto = { ...ctx, candado: { esDueno: () => !duenaA } };
    await guardarSerie(a, datos(serieBase(1)));
    duenaA = false; // B tomó "seguir en esta pestaña"
    await guardarSerie(b, datos(serieBase(2)));
    await expect(guardarSerie(a, datos(serieBase(3)))).rejects.toBeInstanceOf(ErrorCandado);
    duenaA = true;
    await guardarSerie(a, datos(serieBase(3)));
    await guardarSerie(a, datos(serieBase(2))); // el mismo toque llegando por la otra pestaña: misma fila
    expect((await db.series.toArray()).map((s) => s.id).sort()).toEqual([
      "s1:0:press-banca:1",
      "s1:0:press-banca:2",
      "s1:0:press-banca:3",
    ]);
  });

  it("TST-F5-015 una pestaña congelada que vuelve después de importar o borrar todo no puede escribir", async () => {
    await db.meta.put({ clave: "generacion", valor: ctx.generacion + 1 }); // otra pestaña importó
    await expect(guardarSerie(ctx, datos(serieBase(1)))).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.series.count()).toBe(0);
  });

  it("TST-F5-015 una pestaña congelada que vuelve después de que otra terminó la sesión no puede escribir", async () => {
    await db.sesiones.put(sesion({ estado: "incompleta", fin: T0 + 10 }));
    await expect(guardarSerie(ctx, datos(serieBase(1)))).rejects.toMatchObject({ codigo: "ARGFIT-D2-SESION-CERRADA" });
    expect(await db.series.count()).toBe(0);
  });
});

describe("lo que trae una serie se valida (DES-D2-02, PAR-40)", () => {
  const rechaza = async (serie: Serie, o: Partial<DatosSerie> = {}) => {
    await expect(guardarSerie(ctx, datos(serie, o))).rejects.toMatchObject({ codigo: "ARGFIT-D2-SERIE-INVALIDA" });
    expect(await db.series.count()).toBe(0);
  };

  it("TST-F5-005 la carga ingresada tiene que ser un número finito y no negativo", async () => {
    for (const mala of [Number.NaN, Number.POSITIVE_INFINITY, -1])
      await rechaza(serieBase(1, { cargaIngresada: mala }));
  });

  it("TST-F5-005 la unidad solo puede ser kg o lb", async () => {
    await rechaza(serieBase(1, { unidad: "stone" as never }));
  });

  it("TST-F5-005 en kg, carga y carga ingresada coinciden y la carga va de a 0,25 kg", async () => {
    await rechaza(serieBase(1, { carga: 8000, cargaIngresada: 79 })); // dice 79 kg y guarda 80
    await rechaza(serieBase(2, { carga: 8010, cargaIngresada: 80.1 })); // 80,1 kg no es un paso de 0,25
    const ok = await guardarSerie(ctx, datos(serieBase(3, { carga: 8025, cargaIngresada: 80.25 })));
    expect(ok.yaExistia).toBe(false);
  });

  it("TST-F5-005 en lb, la carga guardada es la conversión a kg de lo ingresado (±1 centésima)", async () => {
    await rechaza(serieBase(1, { unidad: "lb", cargaIngresada: 176.5, carga: 8000 })); // 176,5 lb son 80,06 kg
    const ok = await guardarSerie(ctx, datos(serieBase(2, { unidad: "lb", cargaIngresada: 176.5, carga: 8005 })));
    expect(ok.serie.carga).toBe(8005);
  });

  it("TST-F5-005 el día lógico tiene que ser una fecha real y la de la sesión de la serie", async () => {
    await rechaza(serieBase(1, { diaLogico: "2026-02-31" }));
    await rechaza(serieBase(2, { diaLogico: "ayer" }));
    await rechaza(serieBase(3, { diaLogico: "2026-12-03" })); // fecha válida, pero la sesión es del 2026-12-02
  });

  it("TST-F5-005 una serie confirmada más de 5 minutos después de la hora real se rechaza; con 5 minutos justos, no", async () => {
    const serie = serieBase(1, { confirmadaEn: T0 + 5 * 60_000 + 1 });
    await rechaza(serie, { ahora: T0 });
    const justo = await guardarSerie(ctx, datos(serieBase(2, { confirmadaEn: T0 + 5 * 60_000 }), { ahora: T0 }));
    expect(justo.yaExistia).toBe(false);
    expect(await leerMaxAhora(db)).toBe(T0 + 5 * 60_000);
  });
});

describe("el registro pide un lock de escritura alrededor de la transacción (DES-D2-03)", () => {
  /** Un `navigator.locks` de mentira que anota qué se pidió y deja correr de a uno por nombre. */
  const crearLocks = () => {
    const eventos: string[] = [];
    const colas = new Map<string, Promise<unknown>>();
    const locks: LocksLike = {
      request: (nombre, opciones, callback) => {
        eventos.push(`pide:${nombre}:${opciones.mode ?? ""}`);
        const previo = colas.get(nombre) ?? Promise.resolve();
        const corre = previo.then(async () => {
          eventos.push("entra");
          try {
            return await callback({ name: nombre });
          } finally {
            eventos.push("sale");
          }
        });
        colas.set(
          nombre,
          corre.catch(() => undefined),
        );
        return corre;
      },
    };
    return { locks, eventos };
  };

  it("TST-F5-015 guardar una serie pide el lock exclusivo y la escritura ocurre adentro", async () => {
    const { locks, eventos } = crearLocks();
    const real = db.series.put.bind(db.series);
    vi.spyOn(db.series, "put").mockImplementation(((fila: Serie) => {
      eventos.push("escribe");
      return real(fila);
    }) as never);
    await guardarSerie({ ...ctx, locks }, datos(serieBase(1)));
    expect(eventos).toEqual([`pide:${NOMBRE_LOCK_ESCRITURA}:exclusive`, "entra", "escribe", "sale"]);
  });

  it("TST-F5-015 dos registros a la vez no se pisan: el segundo entra cuando el primero salió", async () => {
    const { locks, eventos } = crearLocks();
    await Promise.all([
      guardarSerie({ ...ctx, locks }, datos(serieBase(1))),
      guardarSerie({ ...ctx, locks }, datos(serieBase(2))),
    ]);
    expect(eventos.filter((e) => e === "entra" || e === "sale")).toEqual(["entra", "sale", "entra", "sale"]);
    expect(await db.series.count()).toBe(2);
  });

  it("TST-F5-015 un error adentro del lock llega a quien llamó y el lock se suelta", async () => {
    const { locks, eventos } = crearLocks();
    const sinCandado: Contexto = { ...ctx, locks, candado: { esDueno: () => false } };
    await expect(guardarSerie(sinCandado, datos(serieBase(1)))).rejects.toBeInstanceOf(ErrorCandado);
    expect(eventos.at(-1)).toBe("sale");
  });

  it("TST-F5-015 asignar la zona, editar y borrar una serie también piden el lock exclusivo, con la escritura adentro", async () => {
    const { locks, eventos } = crearLocks();
    const con = { ...ctx, locks };
    const s = serieBase(1, { dolor: 5 });
    await guardarSerie(con, datos(s));
    eventos.length = 0;
    await asignarZonaDolor(con, s.id, "hombro");
    await editarSerie(con, datos({ ...s, reps: 9 }));
    await borrarSerie(con, s.id, T0 + 900_000);
    const pedidos = eventos.filter((e) => e.startsWith("pide:"));
    expect(pedidos).toEqual(Array(3).fill(`pide:${NOMBRE_LOCK_ESCRITURA}:exclusive`));
    expect(eventos.filter((e) => e === "entra" || e === "sale")).toEqual([
      "entra",
      "sale",
      "entra",
      "sale",
      "entra",
      "sale",
    ]);
  });

  it("TST-F5-015 dos escrituras mezcladas (zona y edición) a la vez entran una por vez", async () => {
    const { locks, eventos } = crearLocks();
    const con = { ...ctx, locks };
    const s = serieBase(1, { dolor: 5 });
    await guardarSerie(con, datos(s));
    eventos.length = 0;
    await Promise.all([asignarZonaDolor(con, s.id, "hombro"), editarSerie(con, datos({ ...s, reps: 9 }))]);
    expect(eventos.filter((e) => e === "entra" || e === "sale")).toEqual(["entra", "sale", "entra", "sale"]);
  });

  it("TST-F5-015 sin Web Locks (locks indefinido) se guarda igual", async () => {
    const r = await guardarSerie({ ...ctx, locks: undefined }, datos(serieBase(1)));
    expect(r.yaExistia).toBe(false);
  });
});

describe("sin espacio o base cerrada (REQ-F5-13)", () => {
  it("TST-F5-027 sin espacio no guarda; al reintentar con espacio queda una sola serie", async () => {
    const s = serieBase(1, { dolor: 7 });
    const llena = new DOMException("sin lugar", "QuotaExceededError");
    vi.spyOn(db.series, "put").mockRejectedValueOnce(llena);
    const falla = guardarSerie(ctx, datos(s));
    await expect(falla).rejects.toBeInstanceOf(ErrorGuardado);
    await expect(falla).rejects.toMatchObject({ codigo: "ARGFIT-D2-SIN-ESPACIO" });
    expect(await db.series.count()).toBe(0);
    await guardarSerie(ctx, datos(s)); // "reintentar"
    expect(await db.series.count()).toBe(1);
    expect(await db.bloqueos.count()).toBe(1);
  });

  it("TST-F5-028 la serie que falló no figura en el historial y el mensaje de error no lleva datos de salud", async () => {
    const s = serieBase(1, { dolor: 7, zonaDolor: "rodilla" });
    vi.spyOn(db.series, "put").mockRejectedValueOnce(new DOMException("lleno", "QuotaExceededError"));
    const error = await guardarSerie(ctx, datos(s)).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ErrorGuardado);
    expect(String((error as Error).message)).toMatch(/^ARGFIT-D2-/);
    expect(String((error as Error).message)).not.toContain("rodilla");
    expect(await db.series.get(s.id)).toBeUndefined();
  });

  it("TST-F5-028 con la base cerrada por una actualización desde otra pestaña, no se guarda y se avisa", async () => {
    db.close({ disableAutoOpen: true });
    await expect(guardarSerie(ctx, datos(serieBase(1)))).rejects.toMatchObject({ codigo: "ARGFIT-D2-BASE-CERRADA" });
    db = crearDb(nombre);
    await db.open();
    expect(await db.series.count()).toBe(0);
  });
});

describe("sesión olvidada (DES-D2-02)", () => {
  it("TST-F5-014 las series de una sesión 'cargando después' se guardan sin pedir el candado y con su bloqueo", async () => {
    await db.sesiones.put(
      sesion({ id: "o1", estado: "cargando despues", cargadaDespues: true, diaLogico: "2026-11-30" }),
    );
    const sinCandado: Contexto = { ...ctx, candado: { esDueno: () => false } };
    const s = serieBase(1, {
      sesionId: "o1",
      id: idDeSerie("o1", 0, "press-banca", 1),
      diaLogico: "2026-11-30",
      dolor: 7,
      confirmadaEn: T0 - 2 * 86_400_000,
    });
    await guardarSerie(sinCandado, datos(s, { ahora: T0 }));
    expect(await db.series.get(s.id)).toBeDefined();
    // El bloqueo guarda el instante de la primera escritura (ahora), no el de la sesión olvidada.
    expect((await db.bloqueos.get(s.id))?.fecha).toBe(T0);
    // maxAhora sube con el instante del hecho (el de la serie), no con la hora en que se cargó después.
    expect(await leerMaxAhora(db)).toBe(s.confirmadaEn);
  });

  it("TST-F5-005 editar una serie de una sesión cerrada no pide el candado", async () => {
    const s = serieBase(1);
    await guardarSerie(ctx, datos(s));
    await db.sesiones.put(sesion({ estado: "completa", fin: T0 + 600_000 }));
    const sinCandado: Contexto = { ...ctx, candado: { esDueno: () => false } };
    await editarSerie(sinCandado, datos({ ...s, reps: 10 }));
    expect((await db.series.get(s.id))?.reps).toBe(10);
    await borrarSerie(sinCandado, s.id, T0 + 700_000);
    expect(await db.series.count()).toBe(0);
  });
});

describe("rendimiento (REQ-F5-03)", () => {
  it("TST-F5-005 guardar una serie no lee las series de más de 63 días atrás y deja los puntajes que da la lectura completa (DES-D3-02)", async () => {
    // Una serie base vieja (fuera de la ventana de 8 semanas), una reciente (dentro) y sus sesiones.
    const viejo = "2026-06-01";
    const reciente = "2026-11-20";
    await db.sesiones.bulkPut([
      sesion({ id: "viejo", estado: "completa", diaLogico: viejo, fin: T0 }),
      sesion({ id: "reciente", estado: "completa", diaLogico: reciente, fin: T0 }),
    ]);
    await db.series.bulkPut([
      serieBase(1, {
        id: idDeSerie("viejo", 0, "sentadilla", 1),
        sesionId: "viejo",
        ejercicioId: "sentadilla",
        diaLogico: viejo,
      }),
      serieBase(1, {
        id: idDeSerie("reciente", 0, "sentadilla", 1),
        sesionId: "reciente",
        ejercicioId: "sentadilla",
        diaLogico: reciente,
      }),
    ]);
    const todas = vi.spyOn(db.series, "toArray");
    await guardarSerie(ctx, datos(serieBase(1)));
    expect(todas).not.toHaveBeenCalled();
    const [sesiones, series, planes, pausas, tests, existentes] = await Promise.all([
      db.sesiones.toArray(),
      db.series.toArray(),
      db.plan.toArray(),
      db.pausas.toArray(),
      db.tests.toArray(),
      db.puntajesMedidos.toArray(),
    ]);
    const completa = reconstruirPuntajes(
      "fuerza",
      DIA,
      { sesiones, series, planes, pausas, tests, perfil: { sexo: "hombre" }, inicio: null },
      T0 + 60_000,
    );
    const guardadas = existentes.filter((f) => f.atributo === "fuerza" && f.diaLogico >= DIA);
    expect(completa.length).toBeGreaterThan(0);
    expect(guardadas.map((f) => [f.id, f.puntaje])).toEqual(completa.map((f) => [f.id, f.puntaje]));
    // El ejercicio de la serie reciente cuenta (está en la ventana); el de la vieja, no.
    expect(guardadas[0]?.datos.ejercicios).toBe(2);
  });

  it("TST-F5-005 confirmar una serie con un año de datos tarda 1 s o menos", async () => {
    const sesiones: Sesion[] = [];
    const series: Serie[] = [];
    for (let i = 0; i < 200; i++) {
      const dia = new Date(2026, 0, 1 + i, 10).getTime();
      sesiones.push(
        sesion({
          id: `h${i}`,
          estado: "completa",
          inicio: dia,
          fin: dia + 3_600_000,
          diaLogico: `2026-${String(1 + Math.floor(i / 28)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`,
        }),
      );
      for (let j = 0; j < 25; j++) {
        series.push(
          serieBase(j + 1, {
            id: idDeSerie(`h${i}`, j % 5, "sentadilla", j + 1),
            sesionId: `h${i}`,
            ejercicioId: "sentadilla",
            diaLogico: sesiones[i]?.diaLogico ?? DIA,
            confirmadaEn: dia + j * 1000,
          }),
        );
      }
    }
    await db.sesiones.bulkPut(sesiones);
    await db.series.bulkPut(series);
    const t = performance.now();
    await guardarSerie(ctx, datos(serieBase(1)));
    expect(performance.now() - t).toBeLessThan(1000);
  });
});

describe("la serie lee solo lo que la regla necesita (TASK-F5-22)", () => {
  /** La reacción como se calculaba antes de TASK-F5-22: con las sesiones, los bloqueos y las confirmaciones enteras. */
  async function reaccionLeyendoTodo(serie: Serie): Promise<ReaccionDolor> {
    const [sesiones, series, p, bloqueos, confirmaciones] = await Promise.all([
      db.sesiones.toArray(),
      db.series.where("ejercicioId").equals(serie.ejercicioId).toArray(),
      db.perfil.get("yo"),
      // El bloqueo que escribe esta misma serie va después de calcular la reacción.
      db.bloqueos.filter((b) => b.id !== serie.id).toArray(),
      db.confirmaciones.toArray(),
    ]);
    const desbloqueos = desbloqueosDe(confirmaciones);
    const bloqueados = [...new Set(bloqueos.map((b) => b.ejercicioId))].filter(
      (id) => estadoEjercicio(id, bloqueos, desbloqueos) === "bloqueado",
    );
    return reaccionDolor(
      serie,
      { sesiones, series },
      {
        zonasDeclaradas: zonasDeclaradas(p?.zonasSensibles ?? []),
        perfil: { lugar: p?.lugar ?? "", equipo: p?.equipo ?? [] },
        bloqueados,
        ejercicios: BIBLIOTECA,
      },
    );
  }

  const EJ = "EJ-025";
  const OTROS = ["EJ-026", "EJ-027", "EJ-039", "EJ-001"];
  const DIA_MS = 86_400_000;
  const dolorArb = fc.oneof(fc.constant(0), fc.integer({ min: 0, max: 10 }));
  const previaArb = fc.record({
    estado: fc.constantFrom("completa", "incompleta"),
    dolores: fc.array(fc.record({ dolor: dolorArb, punzante: fc.boolean(), otro: fc.boolean() }), {
      minLength: 1,
      maxLength: 3,
    }),
  });
  const casoArb = fc.record({
    previas: fc.array(previaArb, { maxLength: 6 }),
    bloqueos: fc.subarray(OTROS),
    desbloqueos: fc.subarray(OTROS),
    hoy: fc.array(dolorArb, { maxLength: 2 }),
    serie: fc.record({ dolor: dolorArb, punzante: fc.boolean() }),
  });

  it("TST-F5-105 con o sin dolor, cortar, bloquear, pedir la zona y la alternativa dan lo mismo que leyendo todo el historial", async () => {
    await fc.assert(
      fc.asyncProperty(casoArb, async (c) => {
        await Promise.all([
          db.series.clear(),
          db.bloqueos.clear(),
          db.confirmaciones.clear(),
          db.puntajesMedidos.clear(),
        ]);
        await db.sesiones.clear();
        await db.sesiones.put(sesion({ fotoPlan: [{ ejercicioId: EJ, series: 5, repsMin: 6, repsMax: 10 }] }));
        for (const [i, p] of c.previas.entries()) {
          const id = `prev-${i}`;
          const inicio = T0 - (c.previas.length - i) * 2 * DIA_MS;
          const dia = new Date(inicio).toISOString().slice(0, 10);
          await db.sesiones.put(
            sesion({ id, diaLogico: dia, inicio, creadaEn: inicio, fin: inicio + 3_600_000, estado: p.estado }),
          );
          for (const [n, d] of p.dolores.entries()) {
            const ejercicioId = d.otro ? "EJ-026" : EJ;
            await db.series.put(
              serieBase(n + 1, {
                id: idDeSerie(id, 0, ejercicioId, n + 1),
                sesionId: id,
                ejercicioId,
                diaLogico: dia,
                dolor: d.dolor,
                punzante: d.punzante,
                confirmadaEn: inicio + n * 60_000,
              }),
            );
          }
        }
        for (const id of c.bloqueos) await db.bloqueos.put({ id: `b-${id}`, ejercicioId: id, fecha: T0 - 10 * DIA_MS });
        for (const id of c.desbloqueos)
          await db.confirmaciones.put({
            id: `d-${id}`,
            tipo: "desbloqueo",
            ejercicioId: id,
            zona: null,
            fecha: T0 - DIA_MS,
          });
        for (const [n, dolor] of c.hoy.entries())
          await db.series.put(serieBase(n + 1, { id: idDeSerie("s1", 0, EJ, n + 1), ejercicioId: EJ, dolor }));
        const nueva = serieBase(c.hoy.length + 1, {
          id: idDeSerie("s1", 0, EJ, c.hoy.length + 1),
          ejercicioId: EJ,
          dolor: c.serie.dolor,
          punzante: c.serie.punzante,
          confirmadaEn: T0 + 30 * 60_000,
        });
        const r = await guardarSerie(ctx, datos(nueva));
        expect(r.reaccion).toEqual(await reaccionLeyendoTodo(nueva));
      }),
      { numRuns: 60 },
    );
  });

  it("TST-F5-105 sin dolor no se leen enteras las sesiones, los bloqueos, las confirmaciones ni los puntajes", async () => {
    await guardarSerie(ctx, datos(serieBase(1)));
    const enteras = [db.sesiones, db.series, db.bloqueos, db.confirmaciones, db.puntajesMedidos].map((t) =>
      vi.spyOn(t, "toArray"),
    );
    await guardarSerie(ctx, datos(serieBase(2)));
    for (const espia of enteras) expect(espia).not.toHaveBeenCalled();
    expect(await db.series.count()).toBe(2);
  });

  it("TST-F5-105 con dolor tampoco se leen enteras las sesiones ni los puntajes, y el corte y el bloqueo siguen", async () => {
    const enteras = [db.sesiones, db.series, db.puntajesMedidos].map((t) => vi.spyOn(t, "toArray"));
    const r = await guardarSerie(ctx, datos(serieBase(1, { dolor: 8 })));
    for (const espia of enteras) expect(espia).not.toHaveBeenCalled();
    expect(r.reaccion).toMatchObject({ cortar: true, bloquear: true, pedirZona: true });
    expect(await db.bloqueos.get(serieBase(1).id)).toBeDefined();
  });
});

describe("reps de cada lado (REQ-F5-27)", () => {
  it("TST-F5-113 guarda las reps de cada lado con las reps del lado peor, en la misma fila y sin migrar la base", async () => {
    const serie = serieBase(1, { reps: 8, porLado: { izq: 10, der: 8 } });
    await guardarSerie(ctx, datos(serie));
    expect(await db.series.get(serie.id)).toEqual(serie);
    expect(db.verno).toBe(3); // la versión de hoy (D146 la subió a 3 por otra cosa): las reps por lado no la cambian
  });

  it("TST-F5-116 sin anotar los lados la fila queda como siempre, sin el campo", async () => {
    const serie = serieBase(1);
    await guardarSerie(ctx, datos(serie));
    expect("porLado" in ((await db.series.get(serie.id)) ?? {})).toBe(false);
  });

  const SERIES_CON_LADOS_INVALIDOS: [string, Partial<Serie>][] = [
    ["reps que no son las del lado peor", { reps: 10, porLado: { izq: 10, der: 8 } }],
    ["un lado en 0", { reps: 0, porLado: { izq: 0, der: 8 } }],
    ["un lado en 101", { reps: 8, porLado: { izq: 101, der: 8 } }],
    ["un lado con decimales", { reps: 8, porLado: { izq: 9.5, der: 8 } }],
    ["lados en una serie por segundos", { reps: null, segundos: 30, porLado: { izq: 30, der: 30 } }],
  ];
  it.each(SERIES_CON_LADOS_INVALIDOS)("TST-F5-115 rechaza la serie con %s y no escribe nada", async (_t, o) => {
    const serie = serieBase(1, o);
    const modo = serie.segundos !== null ? "segundos" : "kg";
    await expect(guardarSerie(ctx, datos(serie, { modo }))).rejects.toMatchObject({
      codigo: "ARGFIT-D2-SERIE-INVALIDA",
    });
    expect(await db.series.count()).toBe(0);
  });
});
