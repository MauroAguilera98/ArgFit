// REQ-F9-13 · TST-F9-034 · TST-F9-035 · TST-F9-036 · TASK-F9-08
// Planilla de series (DES-D2-09): CSV con `;`, coma decimal, BOM y `\r\n`; celdas escapadas y sin fórmulas; rango y dolor
// opcionales; sin series no hay archivo. Lee la base sin escribir nada.
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { EjercicioPropio, Rutina, Serie, Sesion, VersionRutina } from "../domain/tipos";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "./baseDePrueba";
import type { ArchivoListo } from "./exportar";
import {
  armarPlanilla,
  celdaPlanilla,
  type DatosPlanilla,
  exportarPlanilla,
  leerDatosPlanilla,
  nombrePlanilla,
} from "./planilla";

const BOM = "﻿";

const rutina: Rutina = { id: "r1", nombre: "Torso y pierna", origen: "propia" };
const version: VersionRutina = {
  id: "v1",
  rutinaId: "r1",
  creadaEn: 1,
  dias: [
    { nombre: "Torso A", ejercicios: [] },
    { nombre: "Pierna A", ejercicios: [] },
  ],
};

const sesion = (id: string, dia: string, diaDeRutina: number, extra: Partial<Sesion> = {}): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio: Date.parse(`${dia}T10:00:00`),
  fin: Date.parse(`${dia}T11:00:00`),
  creadaEn: Date.parse(`${dia}T10:00:00`),
  estado: "completa",
  versionRutinaId: "v1",
  diaDeRutina,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...extra,
});

const serie = (
  sesionId: string,
  dia: string,
  pos: number,
  ej: string,
  n: number,
  carga: number,
  extra: Partial<Serie> = {},
): Serie => ({
  id: `${sesionId}:${pos}:${ej}:${n}`,
  sesionId,
  ejercicioId: ej,
  diaLogico: dia,
  carga,
  cargaIngresada: carga / 100,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: Date.parse(`${dia}T10:30:00`) + pos * 1000 + n,
  ...extra,
});

/** 2 sesiones de fuerza con 6 series en total, una con 82,5 kg (TST-F9-034); se cargan desordenadas a propósito. */
const datosBase = (): DatosPlanilla => ({
  rutinas: [rutina],
  versiones: [version],
  propios: [],
  sesiones: [
    sesion("s2", "2026-11-05", 1, { descarga: true }),
    sesion("s1", "2026-11-03", 0),
    { ...sesion("m1", "2026-11-04", 0), tipo: "movilidad", versionRutinaId: null, diaDeRutina: null },
  ],
  series: [
    serie("s2", "2026-11-05", 0, "EJ-001", 2, 10000),
    serie("s2", "2026-11-05", 0, "EJ-001", 1, 10000),
    serie("s1", "2026-11-03", 1, "EJ-039", 1, 6000),
    serie("s1", "2026-11-03", 0, "EJ-025", 1, 8250),
    serie("s1", "2026-11-03", 0, "EJ-025", 2, 8000, { rir: null }),
    serie("s2", "2026-11-05", 1, "EJ-058", 1, 0, { reps: null, segundos: 40, rir: null }),
  ],
});

/** Parte el CSV en filas y celdas, respetando comillas (un lector mínimo para comprobar el formato). */
function leerCsv(texto: string): string[][] {
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') {
        celda += '"';
        i++;
      } else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === ";") {
      fila.push(celda);
      celda = "";
    } else if (c === "\r" && texto[i + 1] === "\n") {
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = "";
      i++;
    } else celda += c;
  }
  if (celda !== "" || fila.length > 0) {
    fila.push(celda);
    filas.push(fila);
  }
  return filas;
}

const sinBom = (t: string) => {
  expect(t.startsWith(BOM)).toBe(true);
  return t.slice(1);
};

const TODO = { desde: null, hasta: null, conDolor: false, unidades: "kg" as const };

describe("armar la planilla (REQ-F9-13, DES-D2-09)", () => {
  it("TST-F9-034 una fila de encabezados y una por serie de fuerza, de la más vieja a la más nueva, con coma decimal", () => {
    const r = armarPlanilla(datosBase(), TODO);
    if (r === null) throw new Error("sin planilla");
    expect(r.filas).toBe(6);
    const texto = sinBom(r.texto);
    expect(texto.endsWith("\r\n")).toBe(true);
    expect(texto.replace(/\r\n/g, "")).not.toMatch(/\n/); // fin de línea siempre \r\n
    const filas = leerCsv(texto);
    expect(filas).toHaveLength(7);
    const [cab, ...resto] = filas;
    expect(cab).toEqual([
      "Fecha",
      "Rutina",
      "Día",
      "Ejercicio",
      "Serie",
      "Carga (kg)",
      "Reps",
      "Segundos",
      "RIR",
      "Descarga",
      "1RM estimado",
    ]);
    expect(cab?.some((c) => /dolor|zona/i.test(c))).toBe(false);
    for (const f of resto) expect(f).toHaveLength(cab?.length ?? 0);
    // Orden: fecha, después posición y número de serie.
    expect(resto.map((f) => `${f[0]}|${f[4]}`)).toEqual([
      "2026-11-03|1",
      "2026-11-03|2",
      "2026-11-03|1",
      "2026-11-05|1",
      "2026-11-05|2",
      "2026-11-05|1",
    ]);
    const primera = resto[0] ?? [];
    expect(primera[1]).toBe("Torso y pierna");
    expect(primera[2]).toBe("Torso A");
    expect(primera[3]).toBe("Press banca con barra");
    expect(primera[5]).toBe("82,5");
    expect(primera[6]).toBe("8");
    expect(primera[7]).toBe("");
    expect(primera[8]).toBe("2");
    expect(primera[9]).toBe("no");
    // El 1RM es el de Evolución y cuenta el RIR (PAR-24, TASK-F7-06): 82,5 × (30 + 8 + 2) ÷ 30 = 110.
    expect(primera[10]).toBe("110");
    expect(resto[1]?.[8]).toBe(""); // RIR sin cargar
    expect(resto[1]?.[10]).toBe("101,33"); // sin RIR, como al fallo: 80 × 38 ÷ 30
    const sentadilla = resto[3] ?? [];
    expect(sentadilla[2]).toBe("Pierna A");
    expect(sentadilla[9]).toBe("sí");
    const plancha = resto[5] ?? [];
    expect(plancha[6]).toBe("");
    expect(plancha[7]).toBe("40");
    expect(plancha[10]).toBe(""); // sin 1RM donde no aplica
    // Ninguna fila sale de la sesión de movilidad.
    expect(resto.some((f) => f[0] === "2026-11-04")).toBe(false);
  });

  it("TST-F9-034 el rango deja solo las series de esos días, con los dos extremos incluidos", () => {
    const r = armarPlanilla(datosBase(), { ...TODO, desde: "2026-11-04", hasta: "2026-11-05" });
    expect(r?.filas).toBe(3);
    const solo = armarPlanilla(datosBase(), { ...TODO, desde: "2026-11-03", hasta: "2026-11-03" });
    expect(solo?.filas).toBe(3);
  });

  it("TST-F9-035 con un rango sin series no hay planilla", () => {
    expect(armarPlanilla(datosBase(), { ...TODO, desde: "2026-12-01", hasta: null })).toBeNull();
    expect(armarPlanilla({ ...datosBase(), series: [] }, TODO)).toBeNull();
  });

  it("TST-F9-036 un ejercicio propio con ; y comillas queda en una celda, como texto, y la carga sale en lb con el dolor", () => {
    const propio: EjercicioPropio = {
      id: "p1",
      nombre: '=SUMA; "press"',
      tipo: "fuerza",
      patron: "empuje",
      equipo: "mancuernas",
      modo: "reps",
      paso: 100,
      zonasCargaAlta: ["ninguna"],
    };
    const datos: DatosPlanilla = {
      ...datosBase(),
      propios: [propio],
      series: [
        serie("s1", "2026-11-03", 0, "p1", 1, 4536, { cargaIngresada: 100, unidad: "lb" }),
        serie("s1", "2026-11-03", 0, "p1", 2, 4536, { dolor: 3, zonaDolor: "hombro" }),
      ],
    };
    const r = armarPlanilla(datos, { ...TODO, conDolor: true, unidades: "lb" });
    if (r === null) throw new Error("sin planilla");
    const filas = leerCsv(sinBom(r.texto));
    expect(filas[0]?.slice(-2)).toEqual(["Dolor", "Zona"]);
    expect(filas[0]?.[5]).toBe("Carga (lb)");
    for (const f of filas) expect(f).toHaveLength(13);
    const [, a, b] = filas;
    // El nombre entero en una sola celda, con el apóstrofo que lo deja como texto.
    expect(a?.[3]).toBe(`'=SUMA; "press"`);
    expect(r.texto).toContain(`"'=SUMA; ""press"""`);
    // Lo escrito en lb sale tal cual; lo escrito en kg se convierte (45,36 kg ≈ 100 lb).
    expect(a?.[5]).toBe("100");
    expect(b?.[5]).toBe("100");
    expect(a?.[11]).toBe("0");
    expect(a?.[12]).toBe("");
    expect(b?.[11]).toBe("3");
    expect(b?.[12]).toBe("hombro");
  });
});

describe("celdas de la planilla (DES-D2-09)", () => {
  it("TST-F9-036 escapa ;, comillas y saltos de línea, y deja como texto lo que empieza con =, +, -, @, tabulación o retorno de carro", () => {
    expect(celdaPlanilla("Press banca")).toBe("Press banca");
    expect(celdaPlanilla("a;b")).toBe('"a;b"');
    expect(celdaPlanilla('dijo "hola"')).toBe('"dijo ""hola"""');
    expect(celdaPlanilla("línea 1\nlínea 2")).toBe('"línea 1\nlínea 2"');
    expect(celdaPlanilla("línea 1\r\nlínea 2")).toBe('"línea 1\r\nlínea 2"');
    for (const inicio of ["=", "+", "-", "@"]) {
      const c = celdaPlanilla(`${inicio}1+1`);
      expect(c.startsWith("'")).toBe(true);
      expect(c).toBe(`'${inicio}1+1`);
    }
    expect(celdaPlanilla("=A1;B1")).toBe(`"'=A1;B1"`);
    // La tabulación y el retorno de carro al principio también abren una fórmula en algunas planillas (DES-D2-09).
    expect(celdaPlanilla("\t=1+1")).toBe("'\t=1+1");
    expect(celdaPlanilla("\r=1+1")).toBe(`"'\r=1+1"`);
    expect(celdaPlanilla("")).toBe("");
    // Un valor que no empieza con esos signos no se toca, aunque los tenga adentro.
    expect(celdaPlanilla("1-2")).toBe("1-2");
  });

  it("TST-F9-036 ninguna celda del archivo empieza con un signo que la planilla tome como fórmula", () => {
    const datos = datosBase();
    datos.rutinas = [{ ...rutina, nombre: "+Rutina" }];
    datos.versiones = [
      {
        ...version,
        dias: [
          { nombre: "-Día", ejercicios: [] },
          { nombre: "@Día", ejercicios: [] },
        ],
      },
    ];
    const r = armarPlanilla(datos, TODO);
    if (r === null) throw new Error("sin planilla");
    for (const fila of leerCsv(sinBom(r.texto))) for (const c of fila) expect(c).not.toMatch(/^[=+\-@]/);
  });

  it("TST-F9-034 el nombre del archivo es argfit-planilla-AAAA-MM-DD.csv", () => {
    expect(nombrePlanilla(Date.parse("2026-12-08T12:00:00"))).toBe("argfit-planilla-2026-12-08.csv");
  });
});

describe("exportar la planilla desde la base (DES-D2-09)", () => {
  let base: BaseDePrueba | null = null;
  afterEach(async () => {
    if (base !== null) await cerrarBaseDePrueba(base);
    base = null;
  });

  async function sembrar(b: BaseDePrueba) {
    const d = datosBase();
    await b.db.rutinas.bulkPut(d.rutinas);
    await b.db.versionesRutina.bulkPut(d.versiones);
    await b.db.sesiones.bulkPut(d.sesiones);
    await b.db.series.bulkPut(d.series);
  }

  it("TST-F9-034 lee la base, entrega el CSV con su nombre y no escribe nada", async () => {
    base = await abrirBaseDePrueba();
    await sembrar(base);
    const antes = await base.db.meta.toArray();
    const entregado: ArchivoListo[] = [];
    const ahora = Date.parse("2026-12-08T12:00:00");
    const r = await exportarPlanilla(base.db, { desde: null, hasta: null, conDolor: false }, ahora, async (a) => {
      entregado.push(a);
      return "hecha";
    });
    expect(r).toEqual({ estado: "hecha", nombre: "argfit-planilla-2026-12-08.csv", filas: 6 });
    expect(entregado).toHaveLength(1);
    expect(entregado[0]?.tipo).toMatch(/^text\/csv/);
    expect(leerCsv(sinBom(entregado[0]?.texto ?? ""))).toHaveLength(7);
    expect(await base.db.meta.toArray()).toEqual(antes);
    const datos = await leerDatosPlanilla(base.db);
    expect(datos.series).toHaveLength(6);
  });

  it("TST-F9-035 con un rango sin series no entrega ningún archivo", async () => {
    base = await abrirBaseDePrueba();
    await sembrar(base);
    const entregar = vi.fn(async () => "hecha" as const);
    const r = await exportarPlanilla(
      base.db,
      { desde: "2027-01-01", hasta: null, conDolor: false },
      Date.now(),
      entregar,
    );
    expect(r.estado).toBe("vacia");
    expect(entregar).not.toHaveBeenCalled();
  });

  it("TST-F9-036 usa la unidad del perfil", async () => {
    base = await abrirBaseDePrueba();
    await sembrar(base);
    const entregado: ArchivoListo[] = [];
    await exportarPlanilla(base.db, { desde: null, hasta: null, conDolor: true }, Date.now(), async (a) => {
      entregado.push(a);
      return "hecha";
    });
    // Sin perfil vale kg; la columna del dolor se suma cuando se pide.
    const cab = leerCsv(sinBom(entregado[0]?.texto ?? ""))[0];
    expect(cab?.[5]).toBe("Carga (kg)");
    expect(cab?.slice(-2)).toEqual(["Dolor", "Zona"]);
  });
});
