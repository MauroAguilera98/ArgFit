// REQ-F6-02 · TST-F6-201 · TASK-D3-32
// REQ-F6-14 · TST-F6-182 · TST-F6-183 · TASK-D3-29
// REQ-F1-25 · TST-F1-125 · TST-F1-126 · TST-F1-127 · TST-F1-128 · TASK-F1-20
// REQ-F5-07 · TST-F5-149 · TASK-F5-30
// REQ-F6-10 · TST-F6-173 · TST-F6-174 · TASK-D3-26
// REQ-F1-24 · TST-F1-118 · TASK-F1-18
// REQ-F5-13 · TST-F5-138 · TASK-D2-09
// REQ-F5-01 · REQ-F5-04 · REQ-F5-15 · TST-F5-001 · TST-F5-007 · TST-F5-008 · TST-F5-031 · TASK-F5-24
// REQ-F5-01 · TST-F5-106 · TST-F5-108 · TST-F5-110 · TASK-F5-23
// REQ-F4-36 · REQ-F4-05 · TST-F4-010 · TST-F4-011 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-140 · TASK-F4-30 · TASK-D4-75 · DES-D4-51
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20 · REQ-F7-06 · TASK-F7-05
// REQ-F6-04 · REQ-F6-05 · REQ-F6-08 · REQ-F5-09 · REQ-F5-10 · TST-F6-004 · TST-F6-010 · TST-F6-029 · TST-F5-018 · TST-F5-021 · TST-F5-001 · TST-F6-030 · REQ-F5-07 · REQ-F5-04 · TST-F5-007 · TST-F5-008 · TST-F5-014 · TST-F5-015 · REQ-F5-16 · TST-F5-044 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F5-01 · TASK-F5-02 · TASK-F5-04 · TASK-F5-06 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09 · REQ-F5-23 · TST-F5-061 · TST-F5-062 · TASK-F5-13 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TASK-D3-13 · TST-F1-071 · TASK-D4-47 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TST-F5-077 · TST-F5-139 · TASK-F5-17 · DES-F5-07 · TST-F5-078 · TST-F5-079 · TASK-F5-18 · REQ-F5-21 · REQ-F4-04 · REQ-F5-25 · TST-F4-008 · TST-F4-009 · TST-F4-132 · TST-F4-134 · TST-F5-080 · TASK-F4-29 · REQ-F3-04 · TST-F3-033 · TASK-F3-07
// @vitest-environment jsdom
// La conexión de la sesión con los datos (glue): historial leído por índice, cargas sugeridas con el dolor de zonas no
// declaradas (D38), alternativa por dolor y los servicios reales de la pantalla al terminar.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode, useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import { BIBLIOTECA, nombreDe } from "../catalogo/biblioteca";
import { CONDICIONES } from "../catalogo/condiciones";
import { MUEVE_LA_ZONA } from "../catalogo/movilidadPorZona";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { CANAL_SESION, type Candado } from "../data/candado";
import type { EstadoInicio } from "../data/inicio";
import { cancelarDescarga, empezarDescarga } from "../data/progreso";
import { guardarRutina } from "../data/rutinas";
import { idDeSerie } from "../data/series";
import { editarSesion, empezarSesion, terminarSesion } from "../data/sesiones";
import {
  AVISO_SESION_SIN_TEST,
  armarCalentamiento,
  cierrePostura,
  PATRON_DE_ZONA,
  vueltaALaCalma,
  zonasDeLaSesion,
} from "../domain/calentamiento";
import { MENSAJE_ERROR_GUARDAR } from "../domain/puedeEntrenar";
import { HORA_DE_CORTE } from "../domain/tiempo";
import type { Ejercicio, Serie, Sesion, TestFisico } from "../domain/tipos";
import { Sesion as PantallaSesion } from "../features/sesion/Sesion";
import { EVENTO_REVISAR_APTITUD } from "./eventos";
import { AVISO_DESCARGA_CAMBIO, LINEA_DESCARGA, MovilidadRuta, SesionRuta } from "./rutasSesion";
import { alternativaDe, armarFichas, bloquesDe, conHistoria, leerEntorno } from "./sesion/cargarSesion";
import { crearServiciosSesion } from "./sesion/servicios";

afterEach(cleanup);

const DIA_MS = 86_400_000;
const HOY = new Date(2026, 11, 2, 12, 0).getTime();
const SENTADILLA = BIBLIOTECA.find((e) => e.id === "EJ-001") as Ejercicio;
const PRESS = BIBLIOTECA.find((e) => e.id === "EJ-025") as Ejercicio;

type Perfil = NonNullable<EstadoInicio["perfil"]>;
const perfil = (o: Partial<Perfil> = {}): Perfil => ({
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: HOY },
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
  ...o,
});

let base: BaseDePrueba;
let db: BaseDePrueba["db"];
beforeEach(async () => {
  base = await abrirBaseDePrueba();
  db = base.db;
});
afterEach(async () => {
  vi.restoreAllMocks();
  await cerrarBaseDePrueba(base);
});

/** Una sesión terminada hace `hace` días, con las series que se pidan (id determinista, como en la app). */
async function sesionPasada(id: string, hace: number, series: Partial<Serie>[], estado: Sesion["estado"] = "completa") {
  const inicio = HOY - hace * DIA_MS;
  const dia = new Date(inicio);
  const diaLogico = `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, "0")}-${String(dia.getDate()).padStart(2, "0")}`;
  await db.sesiones.put({
    id,
    tipo: "fuerza",
    diaLogico,
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado,
    versionRutinaId: null,
    diaDeRutina: null,
    fotoPlan: [...new Set(series.map((s) => s.ejercicioId ?? "EJ-001"))].map((ejercicioId) => ({
      ejercicioId,
      series: 3,
      repsMin: 6,
      repsMax: 10,
    })),
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  await db.series.bulkPut(
    series.map((s, i) => {
      const ejercicioId = s.ejercicioId ?? "EJ-001";
      return {
        id: idDeSerie(id, 0, ejercicioId, i + 1),
        sesionId: id,
        ejercicioId,
        diaLogico,
        carga: 8000,
        cargaIngresada: 80,
        unidad: "kg",
        reps: 10,
        segundos: null,
        rir: 3,
        calentamiento: false,
        dolor: 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: inicio + i * 60_000,
        ...s,
      } satisfies Serie;
    }),
  );
}

const item = (ejercicioId: string) => ({
  ejercicioId,
  posicion: 0,
  series: 3,
  repsMin: 6,
  repsMax: 10,
  descansoSeg: 90,
});

describe("conHistoria: qué series se leen (DES-D3-03, REQ-F5-15)", () => {
  it("TST-F6-010 lee también las series de un ejercicio que la biblioteca no conoce, y el freno por dolor sin patrón se indica", async () => {
    // [dolor 5 en un ejercicio retirado, una sesión de press]: el desconocido frena todos los patrones (fail-closed).
    await sesionPasada("a", 20, [{ ejercicioId: "EJ-RETIRADO", dolor: 5 }]);
    await sesionPasada("b", 13, [{ ejercicioId: PRESS.id }, { ejercicioId: PRESS.id }, { ejercicioId: PRESS.id }]);
    const leido = await conHistoria(db, await leerEntorno(db, HOY), [PRESS.id]);
    expect(leido.series.some((s) => s.ejercicioId === "EJ-RETIRADO")).toBe(true);
    // Con una rutina vigente la regla del freno por dolor se evalúa (sin ella la sugerencia es "sin-plan").
    const vigente = { version: { id: "v1", creadaEn: HOY - 60 * DIA_MS } } as unknown as typeof leido.vigente;
    const e = { ...leido, vigente };
    const [ficha] = armarFichas(e, { perfil: perfil(), aptitudes: [] }, [item(PRESS.id)], HOY);
    expect(ficha?.sugerencia.regla).toBe("freno-dolor");
    expect(ficha?.sugerencia.datos.dolorSinPatron).toBe(true);
  });

  it("TST-F6-010 no lee las series de patrones que no tienen nada que ver con los ejercicios pedidos", async () => {
    await sesionPasada("a", 5, [{ ejercicioId: SENTADILLA.id }, { ejercicioId: PRESS.id }]);
    const e = await conHistoria(db, await leerEntorno(db, HOY), [PRESS.id]);
    expect(e.series.map((s) => s.ejercicioId)).toEqual([PRESS.id]);
  });

  it("TST-F6-010 sin ids lee todo el historial", async () => {
    await sesionPasada("a", 5, [{ ejercicioId: SENTADILLA.id }, { ejercicioId: PRESS.id }]);
    const e = await conHistoria(db, await leerEntorno(db, HOY), null);
    expect(e.series).toHaveLength(2);
  });
});

describe("armarFichas: dolor en una zona no declarada (D38, REQ-F6-08)", () => {
  /** Press de la semana anterior y una sentadilla con dolor 8 en la rodilla hace `hace` días. */
  async function conDolorDeRodilla(hace: number, zona: string | null = "rodilla") {
    await sesionPasada("previa", hace + 7, [{ ejercicioId: SENTADILLA.id }, { ejercicioId: SENTADILLA.id }]);
    await sesionPasada("dolor", hace, [{ ejercicioId: SENTADILLA.id, dolor: 8, zonaDolor: zona }]);
  }
  const estricta = async (ahora: number, zonas: string[] = ["ninguna"]) => {
    const e = await conHistoria(db, await leerEntorno(db, ahora), [SENTADILLA.id]);
    const [ficha] = armarFichas(
      e,
      { perfil: perfil({ zonasSensibles: zonas }), aptitudes: [] },
      [item(SENTADILLA.id)],
      ahora,
    );
    return ficha?.sugerencia.datos.estricto;
  };

  it("TST-F6-004 con dolor 8 en la rodilla (sin declarar) el día siguiente la sentadilla va con topes estrictos", async () => {
    await conDolorDeRodilla(1);
    expect(await estricta(HOY)).toBe(true);
  });

  it("TST-F6-004 el día 14 sigue estricta y el día 15 vuelve a lo normal", async () => {
    await conDolorDeRodilla(14);
    expect(await estricta(HOY)).toBe(true);
    await cerrarBaseDePrueba(base);
    base = await abrirBaseDePrueba();
    db = base.db;
    await conDolorDeRodilla(15);
    expect(await estricta(HOY)).toBe(false);
  });

  it("TST-F6-004 sin zona anotada en la serie, o con 'Otra zona', no hay modo estricto por dolor de zona", async () => {
    await conDolorDeRodilla(1, null);
    expect(await estricta(HOY)).toBe(false);
    await cerrarBaseDePrueba(base);
    base = await abrirBaseDePrueba();
    db = base.db;
    await conDolorDeRodilla(1, "otra");
    expect(await estricta(HOY)).toBe(false);
  });

  it("TST-F6-004 un ejercicio que no carga alto esa zona no cambia (el press con dolor en la rodilla)", async () => {
    await conDolorDeRodilla(1);
    const e = await conHistoria(db, await leerEntorno(db, HOY), [PRESS.id]);
    const [ficha] = armarFichas(e, { perfil: perfil(), aptitudes: [] }, [item(PRESS.id)], HOY);
    expect(ficha?.sugerencia.datos.estricto).toBe(false);
  });
});

describe("armarFichas: por mancuerna (REQ-F5-22, D133)", () => {
  it("TST-F5-083 la ficha del remo con apoyo con mancuernas (EJ-040) lleva el rótulo; la goblet con una mancuerna (EJ-003) no (TST-F5-084)", async () => {
    const ids = ["EJ-040", "EJ-003", "EJ-001"];
    const e = await conHistoria(db, await leerEntorno(db, HOY), ids);
    const fichas = armarFichas(
      e,
      { perfil: perfil(), aptitudes: [] },
      ids.map((id, posicion) => ({ ...item(id), posicion })),
      HOY,
    );
    expect(fichas.map((f) => [f.ejercicio.id, f.porMancuerna])).toEqual([
      ["EJ-040", true],
      ["EJ-003", false],
      ["EJ-001", false],
    ]);
  });
});

describe("armarFichas: la marca de dominadas (peso corporal + lastre) no se usa como carga en kg (REQ-F3-04, D132)", () => {
  /** Las fichas de la primera vez con una marca de fuerza guardada (67 kg de peso corporal) y una rutina vigente. */
  async function primeraVez(ids: string[], valores: Record<string, number>) {
    const leido = await conHistoria(db, await leerEntorno(db, HOY), ids);
    const vigente = { version: { id: "v1", creadaEn: HOY - 60 * DIA_MS } } as unknown as typeof leido.vigente;
    const marca = {
      id: "t1",
      tipo: "fuerza",
      fecha: HOY - DIA_MS,
      valores,
      completo: true,
      pesoCorporal: 67,
    } satisfies TestFisico;
    const e = { ...leido, vigente, tests: [...leido.tests, marca] };
    return armarFichas(
      e,
      { perfil: perfil(), aptitudes: [] },
      ids.map((id, posicion) => ({ ...item(id), posicion })),
      HOY,
    );
  }

  it("TST-F3-033 con una marca de dominadas de 96 kg, las dominadas (por repeticiones) no traen una carga en kg", async () => {
    const [ficha] = await primeraVez(["EJ-044"], { dominada: 9600 });
    expect(ficha?.sugerencia.regla).toBe("primera-vez");
    expect(ficha?.sugerencia.carga).toBeNull();
    expect(ficha?.sugerencia.explicacion).not.toMatch(/1RM/);
  });

  it("TST-F3-033 las dominadas con lastre no reciben la marca de dominadas: su primera carga no sale del 60 % de 96 kg", async () => {
    const [ficha] = await primeraVez(["EJ-045"], { dominada: 9600 });
    expect(ficha?.sugerencia.regla).toBe("primera-vez");
    // El 60 % de 96 kg hacia abajo al paso de 1,25 kg sería 57,5 kg.
    expect(ficha?.sugerencia.carga).not.toBe(5750);
    expect(ficha?.sugerencia.explicacion).not.toMatch(/1RM/);
  });

  it("TST-F3-033 con una marca de remo de 26,66 kg por mancuerna, la primera carga del remo es 14 kg por mancuerna", async () => {
    const [ficha] = await primeraVez(["EJ-040"], { "remo-con-apoyo": 2666 });
    // 60 % de 26,66 = 15,99 kg, hacia abajo al paso de 2 kg: 14 kg.
    expect(ficha?.sugerencia.carga).toBe(1400);
    expect(ficha?.sugerencia.explicacion).toMatch(/60 % de tu 1RM estimado del test/);
  });
});

describe("armarFichas: la primera carga depende del nivel y del peso corporal (REQ-F6-14, PAR-59, D156)", () => {
  /** La primera carga (kg) de cada ejercicio en la sesión, con el peso corporal del último test. */
  async function primera(ids: string[], experiencia: Perfil["experiencia"], pesoCorporal: number | null) {
    const leido = await conHistoria(db, await leerEntorno(db, HOY), ids);
    const medida = { id: "t1", tipo: "fuerza", fecha: HOY - DIA_MS, valores: {}, completo: true, pesoCorporal };
    const e = { ...leido, tests: pesoCorporal === null ? [] : [medida as unknown as TestFisico] };
    const fichas = armarFichas(
      e,
      { perfil: { ...perfil(), experiencia, sexo: "hombre", zonasSensibles: ["ninguna"] }, aptitudes: [] },
      ids.map((id, posicion) => ({ ...item(id), posicion })),
      HOY,
    );
    return fichas.map((f) => (f.sugerencia.carga ?? 0) / 100);
  }
  // Sentadilla, peso muerto, press banca, press militar, remo con mancuernas (por mancuerna) y prensa.
  const CON_ESTANDAR = ["EJ-001", "EJ-015", "EJ-025", "EJ-034", "EJ-040", "EJ-006"];

  it("TST-F6-182 hombre de 75 kg: intermedio y avanzado arrancan con el 30 % y el 40 % del estándar; el principiante, con la carga mínima", async () => {
    expect(await primera(CON_ESTANDAR, "intermedio", 75)).toEqual([55, 67.5, 37.5, 22.5, 16, 112.5]);
    expect(await primera(CON_ESTANDAR, "avanzado", 75)).toEqual([75, 90, 52.5, 32.5, 22, 150]);
    expect(await primera(CON_ESTANDAR, "principiante", 75)).toEqual([20, 20, 20, 20, 2, 2.5]);
  });

  it("TST-F6-202 un principiante de 80 kg que hizo 3 series de 15 flexiones arranca el press con mancuernas en 8 kg, y no en 2", async () => {
    expect(await primera(["EJ-026"], "principiante", 80)).toEqual([2]);
    await sesionPasada(
      "flexiones",
      3,
      [1, 2, 3].map(() => ({ ejercicioId: "EJ-029", carga: 0, cargaIngresada: 0, reps: 15, rir: 2 })),
    );
    await db.sesiones.update("flexiones", {
      fotoPlan: [{ ejercicioId: "EJ-029", series: 3, repsMin: 6, repsMax: 10 }],
    });
    expect(await primera(["EJ-026"], "principiante", 80)).toEqual([8]);
  });

  it("TST-F6-183 sin peso corporal sale la carga mínima, y las dominadas con lastre nunca usan el estándar", async () => {
    expect(await primera(CON_ESTANDAR, "avanzado", null)).toEqual([20, 20, 20, 20, 2, 2.5]);
    const [lastre] = await primera(["EJ-045"], "avanzado", 75);
    expect(lastre).toBeLessThanOrEqual(5);
  });
});

describe("alternativaDe: 'Otra zona' evita todo lo que carga alto el ejercicio cortado (REQ-F6-04)", () => {
  it("TST-F6-004 con 'otra' la alternativa no carga alto ninguna zona del ejercicio de la sentadilla", async () => {
    const alt = await alternativaDe(db, perfil(), { ejercicioId: SENTADILLA.id }, "otra");
    expect(alt).not.toBeNull();
    for (const z of SENTADILLA.cargaAltaPara) expect(alt?.cargaAltaPara).not.toContain(z);
  });

  it("TST-F6-004 con una zona concreta se evita esa zona y las declaradas", async () => {
    const alt = await alternativaDe(
      db,
      perfil({ zonasSensibles: ["lumbar"] }),
      { ejercicioId: SENTADILLA.id },
      "rodilla",
    );
    expect(alt?.cargaAltaPara ?? []).not.toContain("rodilla");
    expect(alt?.cargaAltaPara ?? []).not.toContain("lumbar");
  });

  it("TST-F6-004 un ejercicio que la biblioteca no conoce no tiene alternativa", async () => {
    expect(await alternativaDe(db, perfil(), { ejercicioId: "EJ-RETIRADO" }, "otra")).toBeNull();
  });
});

describe("servicios reales de la sesión (REQ-F5-09)", () => {
  const candadoBase: Candado = {
    tomar: async () => true,
    seguirAqui: async () => true,
    soltar: vi.fn(),
    esDueno: () => true,
    estado: () => "dueno",
    alCambiar: () => () => undefined,
    cerrar: () => undefined,
  };
  const candado = candadoBase;

  /** Un candado que deja de ser dueño cuando se suelta: así se ve si `terminar` lo suelta antes de tiempo. */
  function candadoQueSeSuelta() {
    let dueno = true;
    const c: Candado = {
      ...candado,
      soltar: vi.fn(() => {
        dueno = false;
      }),
      esDueno: () => dueno,
      estado: () => (dueno ? "dueno" : "libre"),
    };
    return c;
  }

  async function abrir(candado = candadoBase) {
    const ctx = { db, generacion: base.generacion, candado };
    const { sesion } = await empezarSesion(ctx, {
      id: "ses-real",
      tipo: "fuerza",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const aptitudes: EstadoInicio["aptitudes"] = [];
    const entorno = { perfil: perfil(), aptitudes };
    const e = await leerEntorno(db, Date.now());
    const servicios = crearServiciosSesion({
      base,
      candado,
      entorno,
      sesion,
      plan: [{ ...item(PRESS.id), series: 1 }],
      ejercicios: e.fichas,
      alDeclarar: async () => undefined,
    });
    const fichas = armarFichas(e, entorno, [{ ...item(PRESS.id), series: 1 }], Date.now());
    render(<PantallaSesion datos={{ sesion, series: [], fichas, unidad: "kg", duena: true }} servicios={servicios} />);
    return sesion;
  }

  it("TST-F5-018 terminar con los servicios reales cierra la sesión y muestra el resumen con la próxima carga", async () => {
    await abrir();
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await db.series.count()).toBe(1));
    fireEvent.click(await screen.findByRole("button", { name: "Terminar sesión" }));
    expect(await screen.findByText("Sesión completa")).toBeInTheDocument();
    expect((await db.sesiones.get("ses-real"))?.estado).toBe("completa");
    expect(await screen.findByText(/Press banca con barra/)).toBeInTheDocument();
  });

  it("TST-F5-018 si falla el paso posterior al cierre, el resumen se muestra igual (sin próximas cargas), la sesión queda cerrada y el candado se suelta recién al final", async () => {
    const c = candadoQueSeSuelta();
    await abrir(c);
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await db.series.count()).toBe(1));
    const duenoAlFallar: boolean[] = [];
    vi.spyOn(db.ejerciciosPropios, "toArray").mockImplementation(() => {
      duenoAlFallar.push(c.esDueno());
      return Promise.reject(new Error("ARGFIT-PRUEBA")) as never;
    });
    fireEvent.click(await screen.findByRole("button", { name: "Terminar sesión" }));
    expect(await screen.findByText("Sesión completa")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect((await db.sesiones.get("ses-real"))?.estado).toBe("completa");
    expect(duenoAlFallar.length).toBeGreaterThan(0);
    expect(duenoAlFallar.every((d) => d)).toBe(true);
    expect(c.soltar).toHaveBeenCalledTimes(1);
    expect(c.esDueno()).toBe(false);
  });

  it("TST-F5-018 terminar mantiene el candado mientras calcula las próximas cargas y lo suelta al final", async () => {
    const c = candadoQueSeSuelta();
    const ctx = { db, generacion: base.generacion, candado: c };
    const { sesion } = await empezarSesion(ctx, {
      id: "ses-candado",
      tipo: "fuerza",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const e = await leerEntorno(db, Date.now());
    const servicios = crearServiciosSesion({
      base,
      candado: c,
      entorno: { perfil: perfil(), aptitudes: [] },
      sesion,
      plan: [item(PRESS.id)],
      ejercicios: e.fichas,
      alDeclarar: async () => undefined,
    });
    await servicios.guardar(
      {
        id: idDeSerie("ses-candado", 0, PRESS.id, 1),
        sesionId: "ses-candado",
        ejercicioId: PRESS.id,
        diaLogico: sesion.diaLogico,
        carga: 4000,
        cargaIngresada: 40,
        unidad: "kg",
        reps: 8,
        segundos: null,
        rir: 2,
        calentamiento: false,
        dolor: 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: Date.now() - 1000,
      },
      false,
    );
    const original = db.ejerciciosPropios.toArray.bind(db.ejerciciosPropios);
    const duenoAlCalcular: boolean[] = [];
    vi.spyOn(db.ejerciciosPropios, "toArray").mockImplementation((() => {
      duenoAlCalcular.push(c.esDueno());
      return original();
    }) as never);
    const resumen = await servicios.terminar();
    expect(resumen.proximas.map((p) => p.ejercicioId)).toEqual([PRESS.id]);
    expect(duenoAlCalcular.length).toBeGreaterThan(0);
    expect(duenoAlCalcular.every((d) => d)).toBe(true);
    expect(c.soltar).toHaveBeenCalledTimes(1);
    expect(c.esDueno()).toBe(false);
    expect((await db.sesiones.get("ses-candado"))?.estado).toBe("completa");
  });

  it("TST-F5-021 el aviso de profesional del servicio sale del bloqueo guardado", async () => {
    await abrir();
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 8" }));
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    // El aviso del corte (no el "Cuándo parar" fijo de la referencia, que ya está en pantalla antes de guardar).
    expect(await screen.findByText(/consultá a un profesional de la salud antes de volver/i)).toBeInTheDocument();
    expect(await db.bloqueos.count()).toBe(1);
  });

  it("TST-F6-004 elegir 'Otra zona' guarda la zona y ofrece una alternativa sin carga alta en las zonas de la sentadilla", async () => {
    const ctxBase = { db, generacion: base.generacion, candado };
    await empezarSesion(ctxBase, {
      id: "ses-otra",
      tipo: "fuerza",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: SENTADILLA.id, series: 3, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const e = await leerEntorno(db, Date.now());
    const servicios = crearServiciosSesion({
      base,
      candado,
      entorno: { perfil: perfil(), aptitudes: [] },
      sesion: (await db.sesiones.get("ses-otra")) as Sesion,
      plan: [item(SENTADILLA.id)],
      ejercicios: e.fichas,
      alDeclarar: async () => undefined,
    });
    const serie: Serie = {
      id: idDeSerie("ses-otra", 0, SENTADILLA.id, 1),
      sesionId: "ses-otra",
      ejercicioId: SENTADILLA.id,
      diaLogico: (await db.sesiones.get("ses-otra"))?.diaLogico ?? "",
      carga: 8000,
      cargaIngresada: 80,
      unidad: "kg",
      reps: 8,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: 6,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: Date.now() - 1000,
    };
    await servicios.guardar(serie, false);
    const r = await servicios.asignarZona(serie, "otra");
    expect(r.zonaNoDeclarada).toBe(false);
    expect(r.alternativa).not.toBeNull();
    for (const z of SENTADILLA.cargaAltaPara) expect(r.alternativa?.cargaAltaPara).not.toContain(z);
    expect((await db.series.get(serie.id))?.zonaDolor).toBe("otra");
  });
});

/** La pantalla con la dueña atada al candado, como la arma `SesionRuta`. */
function Conectada({
  candado,
  sesion,
  fichas,
  servicios,
}: {
  candado: Candado;
  sesion: Sesion;
  fichas: ReturnType<typeof armarFichas>;
  servicios: ReturnType<typeof crearServiciosSesion>;
}) {
  const [duena, setDuena] = useState(true);
  useEffect(() => candado.alCambiar((e) => setDuena(e === "dueno")), [candado]);
  return <PantallaSesion datos={{ sesion, series: [], fichas, unidad: "kg", duena }} servicios={servicios} />;
}

describe("terminar suelta el candado sin pasar por 'otra pestaña' (REQ-F5-07, REQ-F5-09)", () => {
  /** Un candado de prueba que, como el real, avisa a quien escucha cuando se suelta. */
  function candadoQueAvisa() {
    const oyentes = new Set<(e: "libre" | "dueno" | "otra-pestana") => void>();
    let estado: "libre" | "dueno" | "otra-pestana" = "dueno";
    const c: Candado = {
      tomar: async () => true,
      seguirAqui: vi.fn(async () => true),
      soltar: vi.fn(() => {
        estado = "libre";
        for (const o of oyentes) o(estado);
      }),
      esDueno: () => estado === "dueno",
      estado: () => estado,
      alCambiar: (o) => {
        oyentes.add(o);
        return () => oyentes.delete(o);
      },
      cerrar: () => undefined,
    };
    return c;
  }

  async function abrir(candado: Candado) {
    const { sesion } = await empezarSesion(
      { db, generacion: base.generacion, candado },
      {
        id: "ses-candado",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10 }],
        chequeoZonas: [],
      },
    );
    const entorno = { perfil: perfil(), aptitudes: [] };
    const e = await leerEntorno(db, Date.now());
    const servicios = crearServiciosSesion({
      base,
      candado,
      entorno,
      sesion,
      plan: [item(PRESS.id)],
      ejercicios: e.fichas,
      alDeclarar: async () => undefined,
    });
    const fichas = armarFichas(e, entorno, [item(PRESS.id)], Date.now());
    render(<Conectada candado={candado} sesion={sesion} fichas={fichas} servicios={servicios} />);
  }

  it("TST-F5-018 mientras se calculan las próximas cargas no aparece el aviso de otra pestaña ni se desactiva 'Terminar', y al final el candado queda suelto", async () => {
    const candado = candadoQueAvisa();
    await abrir(candado);
    // La lectura de las próximas cargas queda colgada hasta que la prueba la suelte.
    let seguir: (v: never[]) => void = () => undefined;
    const lectura = vi
      .spyOn(db.ejerciciosPropios, "toArray")
      .mockImplementation(
        () => new Promise((ok) => (seguir = ok)) as unknown as ReturnType<typeof db.ejerciciosPropios.toArray>,
      );
    const terminar = screen.getByRole("button", { name: "Terminar sesión" });
    fireEvent.click(terminar);
    // Con series sin hacer pregunta antes (TST-F5-142).
    fireEvent.click(screen.getByRole("button", { name: "Sí, terminar" }));
    await waitFor(() => expect(lectura).toHaveBeenCalled());
    await waitFor(async () => expect((await db.sesiones.get("ses-candado"))?.estado).toBe("incompleta"));
    expect(screen.queryByRole("status", { name: "Sesión abierta en otra pestaña" })).toBeNull();
    expect(terminar).not.toBeDisabled();
    seguir([]);
    expect(await screen.findByText(/Sesión incompleta/)).toBeInTheDocument();
    expect(screen.queryByRole("status", { name: "Sesión abierta en otra pestaña" })).toBeNull();
    expect(candado.soltar).toHaveBeenCalledTimes(1);
    expect(candado.estado()).toBe("libre");
  });

  it("TST-F5-018 si falla el cálculo de las próximas cargas el candado queda suelto igual y no aparece el aviso", async () => {
    const candado = candadoQueAvisa();
    await abrir(candado);
    vi.spyOn(db.ejerciciosPropios, "toArray").mockRejectedValue(new Error("ARGFIT-PRUEBA"));
    fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí, terminar" }));
    expect(await screen.findByText(/Sesión incompleta/)).toBeInTheDocument();
    expect(screen.queryByRole("status", { name: "Sesión abierta en otra pestaña" })).toBeNull();
    expect(candado.soltar).toHaveBeenCalledTimes(1);
    expect(candado.estado()).toBe("libre");
  });
});

const ejDia = (ejercicioId: string) => ({ ejercicioId, series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 });
const dias = [
  { nombre: "Día A", ejercicios: ["EJ-001", "EJ-025", "EJ-039", "EJ-015", "EJ-060"].map(ejDia) },
  { nombre: "Día B", ejercicios: ["EJ-006", "EJ-026", "EJ-042", "EJ-018", "EJ-062"].map(ejDia) },
];
/**
 * Los días de la semana de una rutina de 2 días con el primero (`hoyToca`) hoy y el otro el día lógico siguiente (el
 * lunes, si hoy es domingo). Así hay sesión hoy y también después de que un test adelanta el reloj 13 h, que cae hoy o en el
 * día lógico siguiente: el día es el lógico (PAR-55, corte a las 04:00), entre las 00:00 y las 04:00 todavía es el día
 * anterior. `diasSemana[i]` es el día de la sesión `i` en cualquier orden (D152): el domingo va con el lunes ([7, 1]).
 * No depende del día ni de la hora en que corre el test (TASK-D2-08: se probó con el reloj en cada día de la semana a las
 * 02:00, 04:40, 14:50 y 16:00).
 */
function rutinaConHoy<T>(hoyToca: T, otro: T): { dias: T[]; diasSemana: number[] } {
  const referencia = new Date(Date.now() - HORA_DE_CORTE * 60 * 60_000);
  const hoy = referencia.getDay() === 0 ? 7 : referencia.getDay();
  return { dias: [hoyToca, otro], diasSemana: [hoy, hoy === 7 ? 1 : hoy + 1] };
}

/** Una rutina de 2 días con entrenamiento hoy (el día A) y otro día de la semana. */
async function conRutinaDeHoy() {
  const [a, b] = dias as [(typeof dias)[number], (typeof dias)[number]];
  await guardarRutina(db, base.generacion, {
    rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
    versionId: "v1",
    planId: "p1",
    ...rutinaConHoy(a, b),
    ahora: Date.now() - 10 * DIA_MS,
  });
}

describe("un ejercicio que va en dos días con repeticiones distintas (REQ-F6-02, D160)", () => {
  it.each([
    { hoy: [3, 6], otro: [10, 15], titulo: "3 a 6", peso: "57,5", reps: "6" },
    { hoy: [10, 15], otro: [3, 6], titulo: "10 a 15", peso: "37,5", reps: "15" },
  ])("TST-F6-201 el día de $titulo la serie viene con sus repeticiones y su peso", async (c) => {
    const dia = ([repsMin, repsMax]: number[]) => ({
      nombre: `De ${repsMin} a ${repsMax}`,
      ejercicios: [
        { ejercicioId: PRESS.id, series: 3, repsMin: repsMin as number, repsMax: repsMax as number, descansoSeg: 150 },
      ],
    });
    await guardarRutina(db, base.generacion, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      ...rutinaConHoy(dia(c.hoy), dia(c.otro)),
      ahora: Date.now() - 10 * DIA_MS,
    });
    const repsMax = c.otro[1] as number;
    await sesionPasada(
      "anterior",
      (HOY - Date.now()) / DIA_MS + 2,
      [1, 2, 3].map(() => ({ ejercicioId: PRESS.id, carga: 5000, cargaIngresada: 50, reps: repsMax, rir: 2 })),
    );
    await db.sesiones.update("anterior", {
      fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: c.otro[0] as number, repsMax }],
    });
    await empezarSesion(
      { db, generacion: base.generacion, candado: { esDueno: () => true } },
      {
        id: "hoy",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: "v1",
        diaDeRutina: 0,
        fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: c.hoy[0] as number, repsMax: c.hoy[1] as number }],
        chequeoZonas: [],
      },
    );
    render(
      <SesionRuta
        base={base}
        estado={{
          aviso: null,
          perfil: perfil(),
          aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
          respondidas: [],
          recomendacionVista: null,
        }}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Saltear el calentamiento" }));
    expect(screen.getByRole("heading", { name: new RegExp(`3 × ${c.titulo}`) })).toBeInTheDocument();
    expect(screen.getByLabelText("Repeticiones")).toHaveValue(c.reps);
    expect(screen.getByLabelText("Carga (kg)")).toHaveValue(c.peso);
  });
});

describe("sesión abandonada con la pestaña abierta (REQ-F5-04)", () => {
  const HORA = 3_600_000;
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil: perfil(),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  afterEach(() => vi.useRealTimers());

  // La pantalla escucha la vuelta a la pestaña desde un efecto, y React conecta los efectos un instante después de dibujar:
  // con el título ya a la vista puede no estar escuchando todavía. Con la máquina cargada el aviso llegaba antes, se perdía
  // y la sesión no se cerraba (así fallaba TST-F5-008 de a ratos en la CI). Por eso se espera a que haya quien escuche.
  let altas: MockInstance;
  let bajas: MockInstance;
  beforeEach(() => {
    altas = vi.spyOn(document, "addEventListener");
    bajas = vi.spyOn(document, "removeEventListener");
  });
  const deLaPestana = (llamadas: readonly (readonly unknown[])[]) =>
    llamadas.filter(([tipo]) => tipo === "visibilitychange").length;
  /** La persona vuelve a la pestaña, con la pantalla ya escuchando. */
  async function volverALaPestana() {
    await waitFor(() => expect(deLaPestana(altas.mock.calls) - deLaPestana(bajas.mock.calls)).toBe(1));
    document.dispatchEvent(new Event("visibilitychange"));
  }

  /** Una sesión en curso abierta en la pantalla; después el reloj salta 13 h sin series nuevas. */
  async function abiertaYOlvidada() {
    await conRutinaDeHoy();
    await empezarSesion(
      { db, generacion: base.generacion, candado: { esDueno: () => true } },
      {
        id: "ses-vieja",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: "v1",
        diaDeRutina: 0,
        fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
        chequeoZonas: [],
      },
    );
    render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 13 * HORA });
  }

  it("TST-F5-008 al volver a la pestaña después de 13 h la sesión se cierra como incompleta y se avisa como al abrir la app", async () => {
    await abiertaYOlvidada();
    await volverALaPestana();
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    expect((await db.sesiones.get("ses-vieja"))?.estado).toBe("incompleta");
    expect(screen.queryByRole("heading", { name: "Sesión de fuerza" })).toBeNull();
  });

  it("TST-F5-008 una serie confirmada 13 h después no cae en la sesión de ayer: se cierra y se avisa", async () => {
    await abiertaYOlvidada();
    // La sesión abre en el calentamiento (TST-F5-078): se saltea para llegar a la serie.
    fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    expect(await db.series.count()).toBe(0);
    expect((await db.sesiones.get("ses-vieja"))?.estado).toBe("incompleta");
  });

  it("TST-F5-008 terminar 13 h después la cierra como incompleta por abandono y lleva al mismo aviso", async () => {
    await abiertaYOlvidada();
    fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí, terminar" }));
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    const cerrada = await db.sesiones.get("ses-vieja");
    expect(cerrada?.estado).toBe("incompleta");
    expect(cerrada?.cerradaSola).toBe(true);
  });

  it("TST-F5-008 un tilde de calentamiento 13 h después no se guarda en la sesión de ayer: se cierra y se avisa", async () => {
    await abiertaYOlvidada();
    const calentamiento = screen.getByRole("region", { name: "Calentamiento" });
    fireEvent.click(within(calentamiento).getAllByRole("button", { name: /^Listo:/ })[0] as HTMLElement);
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    const cerrada = await db.sesiones.get("ses-vieja");
    expect(cerrada?.estado).toBe("incompleta");
    expect(cerrada?.cerradaSola).toBe(true);
    expect(cerrada?.marcasHecho).toEqual([]);
  });

  it("TST-F1-071 la vista previa de la sesión de hoy no termina con 'Volver al plan': la barra de pestañas ya lleva al plan", async () => {
    await conRutinaDeHoy();
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Volver al plan" })).toBeNull();
  });

  it("TST-F5-008 después del cierre por abandono, 'Empezar' abre una sesión nueva y no la que se cerró", async () => {
    await conRutinaDeHoy();
    render(<SesionRuta base={base} estado={estado()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const [primera] = await db.sesiones.toArray();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 13 * HORA });
    await volverALaPestana();
    await screen.findByText(/quedó 12 horas sin tocar/);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    const enCurso = await db.sesiones.where("estado").equals("en curso").toArray();
    expect(enCurso).toHaveLength(1);
    expect(enCurso[0]?.id).not.toBe(primera?.id);
    expect((await db.sesiones.get(primera?.id ?? ""))?.estado).toBe("incompleta");
  });

  /** Una movilidad abierta en la pantalla; después el reloj salta 13 h sin marcas nuevas. */
  async function movilidadOlvidada() {
    render(<MovilidadRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Movilidad y postura" });
    const [abierta] = await db.sesiones.toArray();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 13 * HORA });
    return abierta as Sesion;
  }

  it("TST-F5-149 si otra pestaña toca 'Seguir', la movilidad de esta pasa a solo lectura en el momento", async () => {
    render(<MovilidadRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Movilidad y postura" });
    expect(screen.getByRole("button", { name: "Terminar" })).toBeEnabled();
    const otra = new BroadcastChannel(CANAL_SESION);
    otra.postMessage({ t: "seguir", de: "otra" });
    await waitFor(() => expect(screen.getByRole("button", { name: "Terminar" })).toBeDisabled());
    expect(screen.getAllByRole("button", { name: /^Listo:/ })[0]).toBeDisabled();
    otra.close();
    // Y se puede retomar acá.
    fireEvent.click(screen.getByRole("button", { name: /Seguir/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Terminar" })).toBeEnabled());
  });

  it("TST-F5-008 una marca de movilidad 13 h después no cae en la sesión de ayer: se cierra y se avisa", async () => {
    const abierta = await movilidadOlvidada();
    fireEvent.click(screen.getAllByRole("button", { name: /^Listo:/ })[0] as HTMLElement);
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    const cerrada = await db.sesiones.get(abierta.id);
    expect(cerrada?.estado).toBe("incompleta");
    expect(cerrada?.cerradaSola).toBe(true);
    expect(cerrada?.marcasHecho).toEqual([]);
  });

  it("TST-F5-008 terminar la movilidad 13 h después no la da por completa con el día de ayer: se cierra sola y se avisa", async () => {
    const abierta = await movilidadOlvidada();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    const cerrada = await db.sesiones.get(abierta.id);
    expect(cerrada?.estado).toBe("incompleta");
    expect(cerrada?.cerradaSola).toBe(true);
    expect(screen.queryByText(/Sesión completa/)).toBeNull();
  });

  it("TST-F5-008 al volver a la pestaña de la movilidad después de 13 h se cierra como incompleta y se avisa", async () => {
    const abierta = await movilidadOlvidada();
    await volverALaPestana();
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    expect((await db.sesiones.get(abierta.id))?.estado).toBe("incompleta");
    // Nadie pidió otra movilidad: no se crea sola hasta tocar el botón.
    const empezar = await screen.findByRole("button", { name: "Empezar movilidad" });
    expect(await db.sesiones.count()).toBe(1);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(0);
    fireEvent.click(empezar);
    fireEvent.click(empezar);
    await waitFor(async () => expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(1));
    expect(await screen.findByRole("button", { name: "Terminar" })).toBeInTheDocument();
    const enCurso = await db.sesiones.where("estado").equals("en curso").toArray();
    expect(enCurso).toHaveLength(1);
    expect(enCurso[0]?.id).not.toBe(abierta.id);
    expect(await db.sesiones.count()).toBe(2);
  });

  it("TST-F5-008 tras terminar la movilidad 13 h después no se abre sola una movilidad nueva", async () => {
    await movilidadOlvidada();
    fireEvent.click(screen.getByRole("button", { name: "Terminar" }));
    await screen.findByRole("button", { name: "Empezar movilidad" });
    await new Promise((ok) => setTimeout(ok, 50));
    expect(await db.sesiones.count()).toBe(1);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(0);
  });

  it("TST-F5-008 tras marcar la movilidad 13 h después no se abre sola una movilidad nueva", async () => {
    await movilidadOlvidada();
    fireEvent.click(screen.getAllByRole("button", { name: /^Listo:/ })[0] as HTMLElement);
    await screen.findByRole("button", { name: "Empezar movilidad" });
    await new Promise((ok) => setTimeout(ok, 50));
    expect(await db.sesiones.count()).toBe(1);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(0);
  });

  it("TST-F5-008 recargar la pantalla de una movilidad olvidada 13 h la cierra y no abre otra sola", async () => {
    const { unmount } = render(<MovilidadRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Movilidad y postura" });
    const [abierta] = await db.sesiones.toArray();
    unmount();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 13 * HORA });
    render(<MovilidadRuta base={base} estado={estado()} />);
    const empezar = await screen.findByRole("button", { name: "Empezar movilidad" });
    expect(screen.getByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    expect((await db.sesiones.get(abierta?.id ?? ""))?.estado).toBe("incompleta");
    expect(await db.sesiones.count()).toBe(1);
    fireEvent.click(empezar);
    await waitFor(async () => expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(1));
    expect(await db.sesiones.count()).toBe(2);
  });

  it("TST-F5-007 la movilidad al volver a la pestaña a los 20 minutos sigue abierta", async () => {
    const abierta = await movilidadOlvidada();
    vi.useFakeTimers({ toFake: ["Date"], now: abierta.inicio + 20 * 60_000 });
    await volverALaPestana();
    await new Promise((ok) => setTimeout(ok, 50));
    expect(screen.queryByText(/quedó 12 horas sin tocar/)).toBeNull();
    expect((await db.sesiones.get(abierta.id))?.estado).toBe("en curso");
  });

  it("TST-F5-007 al volver a la pestaña a los 20 minutos la sesión sigue abierta", async () => {
    await conRutinaDeHoy();
    await empezarSesion(
      { db, generacion: base.generacion, candado: { esDueno: () => true } },
      {
        id: "ses-viva",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: "v1",
        diaDeRutina: 0,
        fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
        chequeoZonas: [],
      },
    );
    render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 20 * 60_000 });
    await volverALaPestana();
    await new Promise((ok) => setTimeout(ok, 50));
    expect(screen.getByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    expect((await db.sesiones.get("ses-viva"))?.estado).toBe("en curso");
  });
});

describe("empezar la sesión (REQ-F5-01)", () => {
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil: perfil(),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });

  it("TST-F5-001 si falla el alta de la sesión se avisa sin detalles y 'Reintentar' la abre con la misma sesión", async () => {
    await conRutinaDeHoy();
    render(<SesionRuta base={base} estado={estado()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    vi.spyOn(db.sesiones, "put").mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    // Sin zonas declaradas el chequeo sigue solo; el primer intento falla.
    const reintentar = await screen.findByRole("button", { name: "Reintentar" });
    expect(screen.getByRole("alert")).toHaveTextContent(/No se pudo empezar/);
    expect(screen.getByRole("alert")).not.toHaveTextContent(/ARGFIT-PRUEBA/);
    expect(await db.sesiones.count()).toBe(0);
    fireEvent.click(reintentar);
    expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(1);
  });

  describe("fuerza en pausa por síntomas (REQ-F1-25)", () => {
    /** Con "sí" en esas preguntas (0 a 6). */
    const conSi = (indices: number[], vistoBuenoMedico = false): EstadoInicio => ({
      ...estado(),
      aptitudes: [
        {
          id: "apt-si",
          fecha: HOY,
          respuestas: Array.from({ length: 7 }, (_, i) => indices.includes(i)),
          vistoBuenoMedico,
        },
      ],
    });
    const enPausa = () => screen.findByRole("heading", { name: "Consultá a un médico" });

    it.each([
      ["dolor en el pecho", [1]],
      ["mareos o desmayos", [2]],
    ])("TST-F1-126 con 'sí' en %s no se abre la sesión: dice qué hacer, con el 107 y el 911", async (_, indices) => {
      await conRutinaDeHoy();
      render(<SesionRuta base={base} estado={conSi(indices)} />);
      expect(await enPausa()).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(/107 o 911/);
      expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
      expect(screen.getByRole("link", { name: "tu perfil" })).toHaveAttribute("href", "/perfil");
      expect(await db.sesiones.count()).toBe(0);
    });

    it("TST-F1-125 con el visto bueno de un médico la sesión se abre", async () => {
      await conRutinaDeHoy();
      const { rerender } = render(<SesionRuta base={base} estado={conSi([1, 2])} />);
      await enPausa();
      rerender(<SesionRuta base={base} estado={conSi([1, 2], true)} />);
      expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    });

    it("TST-F1-128 con 'sí' en otra pregunta se entrena con el modo prudente, como siempre", async () => {
      await conRutinaDeHoy();
      render(<SesionRuta base={base} estado={conSi([0, 3, 4, 5, 6])} />);
      expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: "Consultá a un médico" })).toBeNull();
    });

    it("TST-F1-128 la movilidad se abre igual", async () => {
      await conRutinaDeHoy();
      render(<MovilidadRuta base={base} estado={conSi([1])} />);
      expect(await screen.findByRole("heading", { level: 1, name: /movilidad/i })).toBeInTheDocument();
    });

    it("TST-F1-127 una sesión de fuerza ya empezada no se corta", async () => {
      await conRutinaDeHoy();
      await empezarSesion(
        { db, generacion: base.generacion, candado: { esDueno: () => true } },
        {
          id: "ses-abierta",
          tipo: "fuerza",
          ahora: Date.now() - 60_000,
          versionRutinaId: "v1",
          diaDeRutina: 0,
          fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
          chequeoZonas: [],
        },
      );
      render(<SesionRuta base={base} estado={conSi([1])} />);
      expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    });
  });

  describe("con la aptitud vencida (REQ-F1-24, TASK-F1-18)", () => {
    const revisar = vi.fn();
    beforeEach(() => {
      revisar.mockClear();
      window.addEventListener(EVENTO_REVISAR_APTITUD, revisar);
    });
    afterEach(() => window.removeEventListener(EVENTO_REVISAR_APTITUD, revisar));
    /** La respuesta guardada, de hace `dias` días, sin ninguna sesión de fuerza. */
    const respuestaDeHace = (dias: number) =>
      db.aptitud.put({
        id: "apt-guardada",
        fecha: Date.now() - dias * DIA_MS,
        respuestas: Array(7).fill(false),
        vistoBuenoMedico: false,
      });

    it("TST-F1-118 si venció con la pantalla abierta (56 días sin entrenar), 'Empezar' no abre la sesión y pide volver a mirarla", async () => {
      await conRutinaDeHoy();
      await respuestaDeHace(56);
      render(<SesionRuta base={base} estado={estado()} />);
      fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
      await waitFor(() => expect(revisar).toHaveBeenCalledTimes(1));
      expect(await db.sesiones.count()).toBe(0);
      expect(screen.queryByRole("heading", { name: "Sesión de fuerza" })).toBeNull();
    });

    it("TST-F1-118 con 55 días sin entrenar 'Empezar' abre la sesión como siempre", async () => {
      await conRutinaDeHoy();
      await respuestaDeHace(55);
      render(<SesionRuta base={base} estado={estado()} />);
      fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
      expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
      expect(await db.sesiones.count()).toBe(1);
      expect(revisar).not.toHaveBeenCalled();
    });

    it("TST-F1-118 con el estado que ya la marca vencida no se ve la sesión: lleva al inicio", async () => {
      await conRutinaDeHoy();
      render(<SesionRuta base={base} estado={{ ...estado(), aptitudVencida: true }} />);
      await waitFor(() => expect(window.location.pathname).toBe("/inicio"));
      expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
      expect(await db.sesiones.count()).toBe(0);
      window.history.pushState({}, "", "/");
    });
  });

  it("TST-F5-138 sin espacio al empezar, el aviso lo dice en palabras con qué hacer y 'Reintentar' abre la sesión", async () => {
    await conRutinaDeHoy();
    render(<SesionRuta base={base} estado={estado()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    vi.spyOn(db.sesiones, "put").mockRejectedValueOnce(new DOMException("lleno", "QuotaExceededError"));
    const reintentar = await screen.findByRole("button", { name: "Reintentar" });
    const aviso = screen.getByRole("alert");
    expect(aviso).toHaveTextContent(/^No se pudo empezar la sesión: este dispositivo se quedó sin espacio\./);
    expect(aviso).toHaveTextContent(/Liberá espacio/);
    expect(aviso).toHaveTextContent(/tocá "Reintentar"/);
    expect(aviso).toHaveTextContent(/exportá un respaldo desde Mis datos/);
    expect(aviso).not.toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(await db.sesiones.count()).toBe(0);
    fireEvent.click(reintentar);
    expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(1);
  });

  it("TST-F5-044 mientras 'Reintentar' abre la sesión se anuncia ocupado y un segundo toque no la abre dos veces", async () => {
    await conRutinaDeHoy();
    render(<SesionRuta base={base} estado={estado()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    vi.spyOn(db.sesiones, "put").mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    const reintentar = await screen.findByRole("button", { name: "Reintentar" });
    expect(reintentar).not.toHaveAttribute("aria-busy", "true");
    // El alta queda colgada hasta que la prueba la suelte (con un error, para no dejar una transacción a medias).
    let soltar: (e: Error) => void = () => undefined;
    const put = vi.spyOn(db.sesiones, "put").mockImplementation(
      () =>
        new Promise((_ok, falla) => {
          soltar = falla;
        }) as ReturnType<typeof db.sesiones.put>,
    );
    // El espía es el mismo del primer intento: se cuentan solo las llamadas del reintento.
    put.mockClear();
    reintentar.focus();
    fireEvent.click(reintentar);
    fireEvent.click(reintentar);
    await waitFor(() => expect(reintentar).toHaveAttribute("aria-busy", "true"));
    expect(reintentar).toHaveAttribute("aria-disabled", "true");
    expect(reintentar).not.toBeDisabled();
    fireEvent.click(reintentar);
    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put).toHaveBeenCalledTimes(1);
    soltar(new Error("ARGFIT-PRUEBA"));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reintentar" })).not.toHaveAttribute("aria-busy", "true"),
    );
    expect(put).toHaveBeenCalledTimes(1);
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-001 si los ejercicios del día quedaron todos bloqueados y sin reemplazo no hay botón 'Empezar'", async () => {
    await conRutinaDeHoy();
    // Con todos los ejercicios bloqueados por dolor tampoco hay reemplazos: nada que hacer hoy.
    await db.bloqueos.bulkPut(BIBLIOTECA.map((x) => ({ id: `b-${x.id}`, ejercicioId: x.id, fecha: HOY })));
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByText(/no hay ejercicios de esta sesión para vos/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
    expect(screen.getByRole("link", { name: /movilidad suave/i })).toHaveAttribute("href", "/sesion/movilidad");
  });
});

describe("si algo falla al abrir la sesión (REQ-F5-01)", () => {
  const estado = (p: Partial<Perfil> = {}): EstadoInicio => ({
    aviso: null,
    perfil: perfil(p),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });

  it("TST-F5-001 si falla la lectura al abrir la sesión de fuerza se avisa con reintento, no como si faltara el plan", async () => {
    await conRutinaDeHoy();
    vi.spyOn(db.ejerciciosPropios, "toArray").mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    render(<SesionRuta base={base} estado={estado()} />);
    const aviso = await screen.findByRole("alert");
    expect(aviso).not.toHaveTextContent(/ARGFIT/);
    expect(screen.queryByText(/primero elegí tu plan/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("heading", { name: /Sesión de hoy/ })).toBeInTheDocument();
  });

  it("TST-F5-001 sin plan sigue diciendo que primero hay que elegir el plan", async () => {
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByText(/primero elegí tu plan/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
  });

  it("TST-F5-001 si falla el alta de la movilidad se avisa con reintento en vez de quedar en blanco", async () => {
    vi.spyOn(db.sesiones, "put").mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    render(<MovilidadRuta base={base} estado={estado()} />);
    const aviso = await screen.findByRole("alert");
    expect(aviso).not.toHaveTextContent(/ARGFIT/);
    expect(await db.sesiones.count()).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("heading", { name: "Movilidad y postura" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(1);
  });

  it("TST-F6-174 con 8 en hombro, 'Hacer movilidad suave' guarda el chequeo y la movilidad no mueve el hombro", async () => {
    await conRutinaDeHoy();
    window.history.pushState({}, "", "/sesion");
    const { unmount } = render(<SesionRuta base={base} estado={estado({ zonasSensibles: ["hombro"] })} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    fireEvent.click(await screen.findByRole("button", { name: "8" }));
    fireEvent.click(await screen.findByRole("button", { name: /Hacer movilidad suave/ }));
    await waitFor(() => expect(window.location.pathname).toBe("/sesion/movilidad"));
    expect(window.location.href).not.toMatch(/hombro|dolor/);
    unmount();
    render(<MovilidadRuta base={base} estado={estado({ zonasSensibles: ["hombro"] })} />);
    await screen.findByRole("heading", { name: "Movilidad y postura" });
    const [abierta] = await db.sesiones.toArray();
    expect(abierta?.fotoPlan.length).toBeGreaterThan(0);
    for (const f of abierta?.fotoPlan ?? []) expect(MUEVE_LA_ZONA.hombro).not.toContain(f.ejercicioId);
  });

  it("TST-F6-174 sin chequeo de hoy, un dolor de 5 en rodilla de hace 3 días tampoco se mueve", async () => {
    const ayer = Date.now() - 3 * DIA_MS;
    await sesionPasada("s-3", 0, [{ dolor: 5, zonaDolor: "rodilla", confirmadaEn: ayer }]);
    await db.sesiones.update("s-3", { inicio: ayer, fin: ayer + 1000, creadaEn: ayer });
    render(<MovilidadRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Movilidad y postura" });
    const abierta = (await db.sesiones.toArray()).find((x) => x.tipo === "movilidad");
    for (const f of abierta?.fotoPlan ?? []) expect(MUEVE_LA_ZONA.rodilla).not.toContain(f.ejercicioId);
  });

  it("TST-F6-030 si no se puede guardar el chequeo al elegir 'Descansar hoy' se avisa y no se sale de la pantalla", async () => {
    await conRutinaDeHoy();
    window.history.pushState({}, "", "/sesion");
    render(<SesionRuta base={base} estado={estado({ zonasSensibles: ["rodilla"] })} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    fireEvent.click(await screen.findByRole("button", { name: "8" }));
    vi.spyOn(db.meta, "put").mockRejectedValue(new Error("ARGFIT-PRUEBA"));
    fireEvent.click(await screen.findByRole("button", { name: "Descansar hoy" }));
    expect(await screen.findByRole("alert")).not.toHaveTextContent(/ARGFIT/);
    expect(window.location.pathname).toBe("/sesion");
    expect(screen.getByRole("button", { name: "Descansar hoy" })).toBeInTheDocument();
  });
});

describe("retomar la sesión en curso (REQ-F5-15)", () => {
  const ej = (ejercicioId: string) => ({ ejercicioId, series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 });
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil: perfil(),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  const candado = { esDueno: () => true };
  const abrirEnCurso = async () => {
    await empezarSesion(
      { db, generacion: base.generacion, candado },
      {
        id: "ses-ret",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [ej("EJ-001"), ej("EJ-025")],
        chequeoZonas: [],
      },
    );
    return vi.spyOn(db.sesiones, "toArray");
  };
  const retomar = async () => {
    const r = render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    r.unmount();
  };

  afterEach(() => vi.useRealTimers());

  describe("marca de nivel en la alternativa de un corte ya guardado (REQ-F2-03, D76)", () => {
    const zonas = ["lumbar", "hombro", "rodilla", "cadera", "codo y muñeca", "cervical", "tobillo", "otra"];
    /** Un ejercicio y una zona cuya alternativa real, para esa persona, es de nivel intermedio. */
    async function parConAlternativaIntermedia(p: Perfil) {
      for (const e of BIBLIOTECA.filter((x) => x.tipo === "fuerza")) {
        for (const zona of zonas) {
          const alt = await alternativaDe(db, p, { ejercicioId: e.id }, zona);
          if (alt?.nivel === "intermedio") return { ejercicio: e, zona, alt };
        }
      }
      throw new Error("la biblioteca no tiene una alternativa intermedia para probar");
    }
    async function retomarConCorte(experiencia: string) {
      // En casa con barra de dominadas: en el gimnasio, con dolor, siempre hay una alternativa de principiante (TST-F2-088).
      const persona = perfil({ experiencia, lugar: "casa", equipo: ["barra de dominadas"] });
      const { ejercicio, zona, alt } = await parConAlternativaIntermedia(persona);
      const r = await empezarSesion(
        { db, generacion: base.generacion, candado },
        {
          id: "ses-corte",
          tipo: "fuerza",
          ahora: Date.now() - 60_000,
          versionRutinaId: null,
          diaDeRutina: null,
          fotoPlan: [ej(ejercicio.id)],
          chequeoZonas: [],
        },
      );
      await db.series.put({
        id: idDeSerie("ses-corte", 0, ejercicio.id, 1),
        sesionId: "ses-corte",
        ejercicioId: ejercicio.id,
        diaLogico: r.sesion.diaLogico,
        carga: 2000,
        cargaIngresada: 20,
        unidad: "kg",
        reps: 8,
        segundos: null,
        rir: 2,
        calentamiento: false,
        dolor: 5,
        punzante: false,
        zonaDolor: zona,
        confirmadaEn: Date.now() - 30_000,
      });
      render(<SesionRuta base={base} estado={{ ...estado(), perfil: persona }} />);
      const corte = await screen.findByRole("region", { name: "Ejercicio cortado por dolor" });
      await waitFor(() => expect(corte).toHaveTextContent(alt.nombre));
      expect(screen.getByRole("button", { name: "Hacer esta alternativa" })).toBeInTheDocument();
      return corte;
    }

    it('TST-F2-028 al retomar una sesión con un corte, a una persona principiante la alternativa intermedia le llega con la marca "Intermedio"', async () => {
      const corte = await retomarConCorte("principiante");
      const marca = corte.querySelector(".marca-nivel");
      expect(marca).toHaveTextContent("Intermedio");
      expect(marca).toHaveClass("marca-nivel-amarillo");
    });

    it("TST-F2-029 al retomar una sesión con un corte, a una persona intermedia la misma alternativa le llega sin marca", async () => {
      const corte = await retomarConCorte("intermedio");
      expect(corte.querySelector(".marca-nivel")).toBeNull();
    });
  });

  it("TST-F5-031 retomar dos veces seguidas sin escribir nada lee el historial una sola vez", async () => {
    const historial = await abrirEnCurso();
    await retomar();
    expect(historial).toHaveBeenCalledTimes(1);
    await retomar();
    expect(historial).toHaveBeenCalledTimes(1);
  });

  it("TST-F5-031 una escritura entre medio (una marca, una serie) vuelve a leer el historial", async () => {
    const historial = await abrirEnCurso();
    await retomar();
    await editarSesion(
      { db, generacion: base.generacion, candado },
      "ses-ret",
      { marcasHecho: ["cal:EJ-060"] },
      Date.now(),
    );
    await retomar();
    expect(historial).toHaveBeenCalledTimes(2);
  });

  it("TST-F5-031 pasados 5 minutos se vuelve a leer: lo que depende de la hora no queda viejo", async () => {
    const historial = await abrirEnCurso();
    await retomar();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 6 * 60_000 });
    await retomar();
    expect(historial).toHaveBeenCalledTimes(2);
  });
});

describe("nota de condiciones arriba de la sesión de movilidad y postura (REQ-F1-18)", () => {
  const nota = CONDICIONES.find((c) => c.id === "hiperlaxitud")?.notas.movilidad ?? "";
  const estado = (condiciones: string[]): EstadoInicio => ({
    aviso: null,
    perfil: perfil({ condiciones }),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });

  it("TST-F1-062 con hiperlaxitud, la sesión de movilidad muestra la nota de movilidad, informativa (no una alerta)", async () => {
    render(<MovilidadRuta base={base} estado={estado(["hiperlaxitud"])} />);
    await screen.findByRole("heading", { name: "Movilidad y postura" });
    const texto = screen.getByText(nota);
    expect(texto.closest("[role='alert']")).toBeNull();
    expect(texto).not.toHaveAttribute("role");
  });

  it("TST-F1-064 con 'Ninguna', la sesión de movilidad no muestra ninguna nota de condiciones", async () => {
    render(<MovilidadRuta base={base} estado={estado(["ninguna"])} />);
    await screen.findByRole("heading", { name: "Movilidad y postura" });
    expect(screen.queryByText(nota)).toBeNull();
    for (const c of CONDICIONES) for (const n of Object.values(c.notas)) expect(screen.queryByText(n)).toBeNull();
  });
});

describe("series de aproximación en la sesión real (REQ-F5-23, DES-F5-05)", () => {
  const estado = (o: Partial<Perfil>): EstadoInicio => ({
    aviso: null,
    perfil: perfil(o),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  const apartado = () => screen.queryByRole("region", { name: "Series de aproximación (opcional)" });

  it("TST-F5-061 las fichas llevan la carga mínima del equipo con el ajuste de la persona", async () => {
    // 30 kg: distinto de la barra de Preferencias (20 kg), así se ve que manda el ajuste de la persona.
    await db.ajustesEjercicio.put({ ejercicioId: SENTADILLA.id, paso: 500, cargaMinima: 3000 });
    const e = await conHistoria(db, await leerEntorno(db, HOY), [SENTADILLA.id, PRESS.id]);
    const [sentadilla, press] = armarFichas(
      e,
      { perfil: perfil(), aptitudes: [] },
      [item(SENTADILLA.id), { ...item(PRESS.id), posicion: 1 }],
      HOY,
    );
    expect(sentadilla).toMatchObject({ paso: 500, cargaMinima: 3000 });
    // Sin ajuste, el press banca (barra) lleva la carga mínima predeterminada: el peso de la barra, 20 kg por defecto (D138).
    expect(PRESS.equipo).toBe("barra");
    expect(press?.cargaMinima).toBe(2000);
  });

  it.each([
    ["intermedio que no eligió la ve", {}, true],
    ["principiante que no eligió la ve", { experiencia: "principiante" }, true],
    ["intermedio de antes, con el 'no' que venía sin marcar, la ve", { seriesAproximacion: false }, true],
    ["que las apagó no la ve", { sinAproximacion: true }, false],
  ])("TST-F5-062 en la sesión abierta desde el plan, un perfil %s", async (_t, o, ve) => {
    await sesionPasada("previa", 3, [{ ejercicioId: SENTADILLA.id }, { ejercicioId: SENTADILLA.id }]);
    await conRutinaDeHoy();
    render(<SesionRuta base={base} estado={estado(o as Partial<Perfil>)} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    // La sesión abre en el calentamiento (TST-F5-078): se saltea para ver la serie.
    fireEvent.click(await screen.findByRole("button", { name: "Saltear el calentamiento" }));
    await screen.findByRole("button", { name: "Hecha" });
    if (ve) expect(apartado()).not.toBeNull();
    else expect(apartado()).toBeNull();
  });
});

describe("sesión de una semana de descarga (REQ-F6-17, PAR-78)", () => {
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil: perfil(),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  const seriesDeLaPrevia = () =>
    screen
      .getAllByRole("listitem")
      .map((li) => li.textContent?.match(/· (\d+) × 8 a 12/)?.[1])
      .filter((x) => x !== undefined);

  it("TST-F6-061 en descarga la sesión de hoy va con 2 series donde la rutina tiene 3, y la foto del plan las guarda así", async () => {
    await conRutinaDeHoy();
    await empezarDescarga(db, base.generacion, Date.now());
    render(<SesionRuta base={base} estado={estado()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const [sesion] = await db.sesiones.toArray();
    expect(sesion?.fotoPlan.map((f) => f.series)).toEqual([2, 2, 2, 2, 2]);
    expect(sesion?.fotoPlan.map((f) => [f.repsMin, f.repsMax])).toEqual(Array(5).fill([8, 12]));
    // La sesión queda marcada como de descarga: no habilita una suba ni es mala sesión (DES-D3-09).
    expect(sesion?.descarga).toBe(true);
    // La rutina guardada no cambió.
    const version = await db.versionesRutina.get("v1");
    expect(version?.dias[0]?.ejercicios.map((e) => e.series)).toEqual([3, 3, 3, 3, 3]);
  });

  it("TST-F6-063 cancelada la descarga, la previa vuelve a las series de la rutina", async () => {
    await conRutinaDeHoy();
    await empezarDescarga(db, base.generacion, Date.now());
    const { unmount } = render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("button", { name: "Empezar" });
    expect(screen.getByText(/Semana de descarga/)).toBeInTheDocument();
    expect(seriesDeLaPrevia()).toEqual(["2", "2", "2", "2", "2"]);
    unmount();
    await cancelarDescarga(db, base.generacion, Date.now());
    render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("button", { name: "Empezar" });
    expect(screen.queryByText(/Semana de descarga/)).toBeNull();
    expect(seriesDeLaPrevia()).toEqual(["3", "3", "3", "3", "3"]);
  });

  it("TST-F6-062 si otra pestaña cancela la descarga con la previa abierta, Empezar no crea la sesión reducida y la rearma", async () => {
    await conRutinaDeHoy();
    await empezarDescarga(db, base.generacion, Date.now());
    render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("button", { name: "Empezar" });
    expect(seriesDeLaPrevia()).toEqual(["2", "2", "2", "2", "2"]);
    // La otra pestaña cancela (todavía no hay sesión).
    await cancelarDescarga(db, base.generacion, Date.now());
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    expect(await screen.findByText(AVISO_DESCARGA_CAMBIO)).toBeInTheDocument();
    await waitFor(() => expect(seriesDeLaPrevia()).toEqual(["3", "3", "3", "3", "3"]));
    expect(await db.sesiones.count()).toBe(0);
    expect(screen.queryByText(/Semana de descarga/)).toBeNull();
    // Con la previa rearmada, empieza una sesión normal, sin la marca.
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const [sesion] = await db.sesiones.toArray();
    expect(sesion?.fotoPlan.map((f) => f.series)).toEqual([3, 3, 3, 3, 3]);
    expect(sesion?.descarga).toBeUndefined();
  });

  it("TST-F6-062 al terminar una sesión de descarga, las próximas cargas del resumen no suben mientras siga la semana de descarga", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: HOY + 3_600_000 });
    // Press al tope del rango la semana pasada (3 × 10 con RIR 3, 80 kg): sin descarga, la próxima subiría.
    const tope = { ejercicioId: PRESS.id };
    await sesionPasada("antes", 5, [tope, tope, tope]);
    const entorno = { perfil: perfil(), aptitudes: [] };
    const sinDescarga = armarFichas(
      await conHistoria(db, await leerEntorno(db, HOY), [PRESS.id]),
      entorno,
      [item(PRESS.id)],
      HOY,
    );
    expect(sinDescarga[0]?.sugerencia.carga).toBeGreaterThan(8000);
    await empezarDescarga(db, base.generacion, HOY);
    let dueno = true;
    const c: Candado = {
      tomar: async () => true,
      seguirAqui: async () => true,
      soltar: vi.fn(() => {
        dueno = false;
      }),
      esDueno: () => dueno,
      estado: () => (dueno ? "dueno" : "libre"),
      alCambiar: () => () => undefined,
      cerrar: () => undefined,
    };
    const ctx = { db, generacion: base.generacion, candado: c };
    const { sesion } = await empezarSesion(ctx, {
      id: "ses-desc",
      tipo: "fuerza",
      ahora: HOY,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 2, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
      descarga: true,
    });
    expect(sesion.descarga).toBe(true);
    const servicios = crearServiciosSesion({
      base,
      candado: c,
      entorno,
      sesion,
      plan: [{ ...item(PRESS.id), series: 2 }],
      ejercicios: (await leerEntorno(db, HOY)).fichas,
      alDeclarar: async () => undefined,
    });
    for (const n of [1, 2]) {
      await servicios.guardar(
        {
          id: idDeSerie("ses-desc", 0, PRESS.id, n),
          sesionId: "ses-desc",
          ejercicioId: PRESS.id,
          diaLogico: sesion.diaLogico,
          carga: 8000,
          cargaIngresada: 80,
          unidad: "kg",
          reps: 10,
          segundos: null,
          rir: 3,
          calentamiento: false,
          dolor: 0,
          punzante: false,
          zonaDolor: null,
          confirmadaEn: HOY + n * 60_000,
        },
        false,
      );
    }
    const resumen = await servicios.terminar();
    expect((await db.sesiones.get("ses-desc"))?.estado).toBe("completa");
    expect(resumen.proximas.map((p) => p.carga)).toEqual(["80 kg"]);
    expect(resumen.proximas[0]?.explicacion).toContain("semana de descarga");
  });
});

describe("entrar directo a la sesión desde el plan (REQ-F5-26, DES-F5-07)", () => {
  const HORA = 3_600_000;
  const estado = (p: Partial<Perfil> = {}): EstadoInicio => ({
    aviso: null,
    perfil: perfil(p),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  /**
   * Llegar a `/sesion` como lo hace el toque de "Empezar sesión" en el plan: con el permiso (la hora del toque, ahora) en el
   * estado del historial.
   */
  const desdeElPlan = (permiso: unknown = { empezar: Date.now() }) => window.history.pushState(permiso, "", "/sesion");
  /** El permiso ya no está en la entrada del historial (se consumió al entrar, valiera o no). */
  const sinPermisoEnElHistorial = () =>
    expect((window.history.state as { empezar?: unknown } | null)?.empezar).toBeUndefined();
  /** Llegar a `/sesion` por dirección, recarga o atrás: sin estado. */
  const sinPermiso = () => window.history.pushState(null, "", "/sesion");
  afterEach(() => {
    vi.useRealTimers();
    window.history.replaceState(null, "", "/");
  });

  it("TST-F5-075 con zonas declaradas, el toque del plan muestra el chequeo de zonas sin la previa y sin crear una sesión", async () => {
    await conRutinaDeHoy();
    desdeElPlan();
    render(<SesionRuta base={base} estado={estado({ zonasSensibles: ["rodilla"] })} />);
    expect(await screen.findByRole("heading", { name: /zonas hoy/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
    expect(screen.queryByRole("heading", { name: /Sesión de hoy/ })).toBeNull();
    // Fuera de la semana de descarga, el chequeo no trae la línea de la descarga.
    expect(screen.queryByText(LINEA_DESCARGA)).toBeNull();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-075 en semana de descarga, con zonas y el toque del plan, el chequeo muestra la línea de la descarga", async () => {
    await conRutinaDeHoy();
    await empezarDescarga(db, base.generacion, Date.now());
    desdeElPlan();
    render(<SesionRuta base={base} estado={estado({ zonasSensibles: ["rodilla"] })} />);
    expect(await screen.findByRole("heading", { name: /zonas hoy/ })).toBeInTheDocument();
    // La previa no se vio: la línea que estaba ahí aparece en el chequeo.
    expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
    expect(screen.getByText(LINEA_DESCARGA)).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-075 sin zonas declaradas, el toque del plan abre la sesión con exactamente 1 sesión creada", async () => {
    await conRutinaDeHoy();
    desdeElPlan();
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(1);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(1);
  });

  it("TST-F5-075 en modo estricto de React (efectos dobles), el permiso abre 1 sola sesión", async () => {
    await conRutinaDeHoy();
    desdeElPlan();
    render(
      <StrictMode>
        <SesionRuta base={base} estado={estado()} />
      </StrictMode>,
    );
    expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(1);
  });

  it("TST-F5-076 sin zonas y sin el permiso (dirección escrita o guardada) se ve la previa con 'Empezar' y no se crea ninguna sesión", async () => {
    await conRutinaDeHoy();
    sinPermiso();
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Sesión de hoy/ })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-139 en la previa los ejercicios arrancan plegados bajo 'Ver la sesión' y cada uno lleva 'series × repeticiones' a la derecha", async () => {
    await conRutinaDeHoy();
    sinPermiso();
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    const resumen = screen.getByText("Ver la sesión");
    expect(resumen).toHaveClass("desplegable");
    const detalle = resumen.closest("details");
    expect(detalle).not.toBeNull();
    expect(detalle).not.toHaveAttribute("open");
    const filas = detalle?.querySelectorAll(".fila-ejercicio") ?? [];
    expect(filas.length).toBeGreaterThan(0);
    // La ficha es el último elemento de la fila: el estilo de `.fila-ejercicio` la deja a la derecha, como en el plan.
    for (const fila of filas) {
      expect(fila.lastElementChild).toHaveClass("fila-ejercicio-ficha");
      expect(fila.lastElementChild?.textContent).toMatch(/\d+ × \d+ a \d+/);
    }
    fireEvent.click(resumen);
    expect(detalle).toHaveAttribute("open");
  });

  it("TST-F5-076 un permiso vencido (el toque fue hace 11 s) se ignora: previa y ninguna sesión", async () => {
    await conRutinaDeHoy();
    desdeElPlan({ empezar: Date.now() - 11_000 });
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    sinPermisoEnElHistorial();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-076 un permiso con la hora del futuro se ignora: previa y ninguna sesión", async () => {
    await conRutinaDeHoy();
    desdeElPlan({ empezar: Date.now() + 5_000 });
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    sinPermisoEnElHistorial();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-076 el permiso viejo sin hora ('empezar: true') se ignora: previa y ninguna sesión", async () => {
    await conRutinaDeHoy();
    desdeElPlan({ empezar: true });
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    sinPermisoEnElHistorial();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-076 un permiso que no es una hora válida se ignora: previa y ninguna sesión", async () => {
    await conRutinaDeHoy();
    for (const raro of [
      { empezar: "true" },
      { empezar: String(Date.now()) },
      { empezar: Number.NaN },
      { empezar: Number.POSITIVE_INFINITY },
      { empezar: 1 },
      "empezar",
      { otro: true },
    ]) {
      desdeElPlan(raro);
      const { unmount } = render(<SesionRuta base={base} estado={estado()} />);
      expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
      unmount();
    }
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-076 el permiso se consume al entrar: el historial queda en la misma dirección sin él", async () => {
    await conRutinaDeHoy();
    desdeElPlan();
    render(<SesionRuta base={base} estado={estado({ zonasSensibles: ["rodilla"] })} />);
    await screen.findByRole("heading", { name: /zonas hoy/ });
    expect(window.location.pathname).toBe("/sesion");
    sinPermisoEnElHistorial();
  });

  it("TST-F5-076 después de entrar desde el plan, volver a montar la pantalla (recargar o atrás) muestra la previa y no crea otra sesión", async () => {
    await conRutinaDeHoy();
    desdeElPlan();
    const primera = render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const [sesion] = await db.sesiones.toArray();
    // La sesión se termina: si el permiso hubiera quedado en el historial, volver a entrar abriría una segunda.
    await terminarSesion(
      { db, generacion: base.generacion, candado: { esDueno: () => true } },
      sesion?.id ?? "",
      Date.now(),
      "incompleta",
    );
    primera.unmount();
    // Recargar o volver con atrás deja la misma entrada del historial, que ya no tiene el permiso.
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(1);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(0);
  });

  it("TST-F5-076 con zonas, después de entrar desde el plan, volver a montar la pantalla muestra la previa y no el chequeo", async () => {
    await conRutinaDeHoy();
    desdeElPlan();
    const primera = render(<SesionRuta base={base} estado={estado({ zonasSensibles: ["rodilla"] })} />);
    await screen.findByRole("heading", { name: /zonas hoy/ });
    primera.unmount();
    render(<SesionRuta base={base} estado={estado({ zonasSensibles: ["rodilla"] })} />);
    expect(await screen.findByRole("button", { name: "Empezar" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /zonas hoy/ })).toBeNull();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-077 con el permiso pero con la sesión anterior cerrada sola por abandono, se ve la previa con su aviso y no se saltea", async () => {
    await conRutinaDeHoy();
    await empezarSesion(
      { db, generacion: base.generacion, candado: { esDueno: () => true } },
      {
        id: "ses-vieja",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: "v1",
        diaDeRutina: 0,
        fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
        chequeoZonas: [],
      },
    );
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 13 * HORA });
    desdeElPlan();
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Empezar" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(1);
    expect(await db.sesiones.where("estado").equals("en curso").count()).toBe(0);
  });

  it("TST-F5-077 con el permiso pero sin ejercicios para hoy, se ve la previa con su mensaje y no se crea ninguna sesión", async () => {
    await conRutinaDeHoy();
    await db.bloqueos.bulkPut(BIBLIOTECA.map((x) => ({ id: `b-${x.id}`, ejercicioId: x.id, fecha: HOY })));
    desdeElPlan();
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByText(/no hay ejercicios de esta sesión para vos/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-077 con el permiso, si la semana de descarga cambió al empezar, se ve la previa rearmada con su aviso y no se crea nada", async () => {
    await conRutinaDeHoy();
    // La lectura de la previa todavía ve la descarga; la base ya la tiene cancelada (otra pestaña).
    await empezarDescarga(db, base.generacion, Date.now());
    const vieja = await db.meta.get("descargas");
    await cancelarDescarga(db, base.generacion, Date.now());
    const leer = db.meta.get.bind(db.meta);
    let unaVez = true;
    vi.spyOn(db.meta, "get").mockImplementation(((clave: string) => {
      if (clave === "descargas" && unaVez) {
        unaVez = false;
        return Promise.resolve(vieja);
      }
      return leer(clave);
    }) as typeof db.meta.get);
    desdeElPlan();
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByText(AVISO_DESCARGA_CAMBIO)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Empezar" })).toBeInTheDocument();
    expect(await db.sesiones.count()).toBe(0);
    expect(screen.getByRole("button", { name: "Empezar" })).toBeInTheDocument();
  });
});

describe("calentamiento y vuelta a la calma según la foto del plan de la sesión (REQ-F4-04, REQ-F5-25, D128)", () => {
  const delPatron = (patron: string, n: number) =>
    BIBLIOTECA.filter((e) => e.tipo === "fuerza" && e.patron === patron)
      .slice(0, n)
      .map((e) => e.id);
  const EMPUJE = delPatron("empuje", 2);
  const PIERNAS = delPatron("piernas", 2);
  const CORE = delPatron("core", 2);
  const foto = (ids: readonly string[]) => ({
    fotoPlan: ids.map((ejercicioId) => ({ ejercicioId, series: 3, repsMin: 6, repsMax: 10 })),
  });
  const zonaDe = (id: string) =>
    Object.keys(PATRON_DE_ZONA).find((z) => PATRON_DE_ZONA[z] === BIBLIOTECA.find((e) => e.id === id)?.patron);
  const bloque = (bloques: ReturnType<typeof bloquesDe>, titulo: string) =>
    bloques.find((b) => b.titulo === titulo)?.pasos ?? [];
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil: perfil(),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });

  it("TST-F4-132 la sesión de un día de empuje y la de un día de piernas dan calentamientos y vueltas a la calma distintos", async () => {
    const e = await leerEntorno(db, HOY);
    const empuje = bloquesDe(e, perfil(), foto(EMPUJE));
    const piernas = bloquesDe(e, perfil(), foto(PIERNAS));
    const calEmpuje = bloque(empuje, "Calentamiento");
    const calPiernas = bloque(piernas, "Calentamiento");
    expect(calEmpuje).toHaveLength(4);
    expect(new Set(calEmpuje.map((p) => zonaDe(p.ejercicioId)))).toEqual(new Set(["hombros", "toracica"]));
    expect(new Set(calPiernas.map((p) => zonaDe(p.ejercicioId)))).toEqual(new Set(["cadera", "tobillos"]));
    expect(calEmpuje.map((p) => p.clave)).not.toEqual(calPiernas.map((p) => p.clave));
    expect(calEmpuje.every((p) => p.clave === `cal:${p.ejercicioId}`)).toBe(true);
    // TST-F5-080: la vuelta a la calma de cada una empieza por sus zonas.
    const calmaEmpuje = bloque(empuje, "Estiramientos");
    const calmaPiernas = bloque(piernas, "Estiramientos");
    expect(calmaEmpuje.slice(0, 2).map((p) => zonaDe(p.ejercicioId))).toEqual(["hombros", "toracica"]);
    expect(calmaPiernas.slice(0, 2).map((p) => zonaDe(p.ejercicioId))).toEqual(["cadera", "tobillos"]);
    expect(calmaEmpuje.every((p) => p.clave === `calma:${p.ejercicioId}`)).toBe(true);
    // Lo mismo que arma el dominio con las zonas de esos ejercicios (el Plan usa la misma regla).
    const zonas = zonasDeLaSesion(["empuje"], null);
    const cal = armarCalentamiento(perfil(), [], [], null, zonas);
    expect(calEmpuje.map((p) => p.ejercicioId)).toEqual(cal.ejercicios.map((p) => p.ejercicioId));
    expect(calmaEmpuje.map((p) => p.ejercicioId)).toEqual(
      vueltaALaCalma(
        perfil(),
        [],
        [],
        cal.ejercicios.map((p) => p.ejercicioId),
        zonas,
      ).map((p) => p.ejercicioId),
    );
  });

  it("TST-F4-134 una sesión solo de core recibe el calentamiento general sin test, con su aviso de siempre", async () => {
    const e = await leerEntorno(db, HOY);
    expect(bloque(bloquesDe(e, perfil(), foto(CORE)), "Calentamiento").map((p) => p.ejercicioId)).toEqual(
      armarCalentamiento(perfil(), [], []).ejercicios.map((p) => p.ejercicioId),
    );
    expect(armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(["empuje"], null)).aviso).toBe(
      AVISO_SESION_SIN_TEST,
    );
  });

  it("TST-F4-134 reabrir da los mismos bloques, y un reemplazo por dolor (serie de otro ejercicio y bloqueo) no los cambia", async () => {
    const sesion = foto([...EMPUJE, ...PIERNAS]);
    const antes = bloquesDe(await leerEntorno(db, HOY), perfil(), sesion);
    expect(bloquesDe(await leerEntorno(db, HOY), perfil(), sesion)).toEqual(antes);
    // El primer ejercicio se bloquea por dolor y en su puesto se hace uno de core: la foto del plan no cambia.
    const e = await leerEntorno(db, HOY);
    const conDolor = { ...e, bloqueados: [...e.bloqueados, EMPUJE[0] ?? ""] };
    expect(bloquesDe(conDolor, perfil(), sesion)).toEqual(antes);
  });

  it("TST-F4-008 con un ejercicio propio de piernas en la foto, aporta su patrón; uno desconocido no aporta nada", async () => {
    await db.ejerciciosPropios.put({
      id: "P-piernas",
      nombre: "Mi sentadilla",
      tipo: "fuerza",
      patron: "piernas",
      equipo: "peso corporal",
      modo: "reps",
      paso: 0,
      zonasCargaAlta: ["ninguna"],
    });
    const e = await leerEntorno(db, HOY);
    const conPropio = bloque(bloquesDe(e, perfil(), foto(["P-piernas", "EJ-NO-EXISTE"])), "Calentamiento");
    expect(new Set(conPropio.map((p) => zonaDe(p.ejercicioId)))).toEqual(new Set(["cadera", "tobillos"]));
  });

  it("TST-F6-173 con 5 en rodilla en el chequeo de la sesión, ni el calentamiento ni los estiramientos ni la postura la mueven", async () => {
    const e = await leerEntorno(db, HOY);
    const sesion = { ...foto(PIERNAS), id: "s-hoy", inicio: HOY, chequeoZonas: ["rodilla:5"] };
    const con = bloquesDe(e, perfil(), sesion, true);
    expect(con.map((b) => b.titulo)).toEqual(["Calentamiento", "Estiramientos", "Refuerzo de postura"]);
    for (const p of con.flatMap((b) => b.pasos)) expect(MUEVE_LA_ZONA.rodilla).not.toContain(p.ejercicioId);
    // Con 3 no cambia nada.
    expect(bloquesDe(e, perfil(), { ...sesion, chequeoZonas: ["rodilla:3"] }, true)).toEqual(
      bloquesDe(e, perfil(), foto(PIERNAS), true),
    );
  });

  it("TST-F6-173 un dolor de otra sesión de hace 3 días cuenta, y uno de esta misma sesión no cambia los bloques", async () => {
    const sesion = { ...foto(PIERNAS), id: "s-hoy", inicio: HOY, chequeoZonas: [] };
    const antes = bloquesDe(await leerEntorno(db, HOY), perfil(), sesion);
    await sesionPasada("s-hoy", 0, [{ dolor: 6, zonaDolor: "rodilla" }], "en curso");
    expect(bloquesDe(await leerEntorno(db, HOY), perfil(), sesion)).toEqual(antes);
    await sesionPasada("s-3", 3, [{ dolor: 6, zonaDolor: "rodilla" }]);
    const despues = bloquesDe(await leerEntorno(db, HOY), perfil(), sesion);
    for (const p of despues.flatMap((b) => b.pasos)) expect(MUEVE_LA_ZONA.rodilla).not.toContain(p.ejercicioId);
  });

  /** Una rutina con el día de piernas hoy y el de empuje otro día. */
  async function rutinaDePiernasHoy() {
    await guardarRutina(db, base.generacion, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      ...rutinaConHoy(
        { nombre: "Piernas", ejercicios: PIERNAS.map(ejDia) },
        { nombre: "Empuje", ejercicios: EMPUJE.map(ejDia) },
      ),
      ahora: Date.now() - 10 * DIA_MS,
    });
  }

  it("TST-F4-134 la sesión nueva y la retomada muestran el mismo calentamiento, de piernas, y la marca guardada coincide", async () => {
    await rutinaDePiernasHoy();
    const esperado = armarCalentamiento(perfil(), [], [], null, zonasDeLaSesion(["piernas"], null)).ejercicios;
    const primero = esperado[0]?.ejercicioId ?? "";
    // Con la regla anterior (general, sin test) empezaría por hombros: así se ve que sale de los ejercicios del día.
    expect(zonaDe(primero)).toBe("cadera");
    expect(armarCalentamiento(perfil(), [], []).ejercicios[0]?.ejercicioId).not.toBe(primero);
    render(<SesionRuta base={base} estado={estado()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const cal = screen.getByRole("region", { name: "Calentamiento" });
    expect(within(cal).getByRole("button", { name: `Listo: ${nombreDe(primero)}` })).toBeInTheDocument();
    cleanup();
    // Retomar: misma sesión, mismo primer paso.
    render(<SesionRuta base={base} estado={estado()} />);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const otra = screen.getByRole("region", { name: "Calentamiento" });
    fireEvent.click(within(otra).getByRole("button", { name: `Listo: ${nombreDe(primero)}` }));
    await waitFor(async () => {
      const [s] = await db.sesiones.toArray();
      expect(s?.marcasHecho).toContain(`cal:${primero}`);
    });
  });
});

describe("refuerzo de postura de la sesión según su versión de rutina (REQ-F4-36, REQ-F4-05, DES-F4-15)", () => {
  const estado = (o: Partial<Perfil> = {}): EstadoInicio => ({
    aviso: null,
    perfil: perfil(o),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  const diaDeHoy = () => {
    const referencia = new Date(Date.now() - HORA_DE_CORTE * 60 * 60_000);
    return referencia.getDay() === 0 ? 7 : referencia.getDay();
  };
  const guardarVersion = (versionId: string, refuerzo: boolean | undefined, ahora: number, editaExistente = false) =>
    guardarRutina(db, base.generacion, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId,
      planId: `p-${versionId}`,
      dias,
      diasSemana: [diaDeHoy(), (diaDeHoy() % 7) + 1],
      ahora,
      editaExistente,
      ...(refuerzo === undefined ? {} : { refuerzoPostura: refuerzo }),
    });
  const etapas = () =>
    within(screen.getByRole("list", { name: "Etapas de la sesión" }))
      .getAllByRole("listitem")
      .map((li) => li.textContent ?? "");
  const conRefuerzo = () => etapas().some((t) => t.includes("Refuerzo de postura"));
  const empezar = async (o: Partial<Perfil> = {}) => {
    render(<SesionRuta base={base} estado={estado(o as Partial<Perfil>)} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
  };
  const retomar = async (o: Partial<Perfil> = {}) => {
    render(<SesionRuta base={base} estado={estado(o as Partial<Perfil>)} />);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
  };

  it("TST-F4-135 con 'Sí, sumarlo', postura sin test y sin trabajo sentado, la sesión de fuerza termina con el refuerzo después de los estiramientos", async () => {
    await guardarVersion("v1", true, Date.now() - 10 * DIA_MS);
    await empezar();
    const t = etapas();
    expect(t.findIndex((x) => x.includes("Refuerzo de postura"))).toBeGreaterThan(
      t.findIndex((x) => x.includes("Estiramientos")),
    );
  });

  it("TST-F4-136 con 'No' y trabajo sentado la sesión no tiene refuerzo, y sí estiramientos", async () => {
    await guardarVersion("v1", false, Date.now() - 10 * DIA_MS);
    await empezar({ trabajoSentado: true });
    expect(conRefuerzo()).toBe(false);
    expect(etapas().some((x) => x.includes("Estiramientos"))).toBe(true);
  });

  it.each([
    [true, true],
    [false, false],
  ] as const)(
    "TST-F4-137 TST-F4-010 TST-F4-011 una rutina sin elección sigue la regla anterior: trabajo sentado %s → refuerzo %s",
    async (sentado, esperado) => {
      await guardarVersion("v1", undefined, Date.now() - 10 * DIA_MS);
      await empezar({ trabajoSentado: sentado });
      expect(conRefuerzo()).toBe(esperado);
    },
  );

  it("TST-F4-140 la sesión en curso conserva el refuerzo de su versión aunque se guarde la rutina con 'No'; la siguiente ya no lo tiene", async () => {
    await guardarVersion("v1", true, Date.now() - 10 * DIA_MS);
    await empezar();
    expect(conRefuerzo()).toBe(true);
    cleanup();
    const [enCurso] = await db.sesiones.toArray();
    expect(enCurso?.versionRutinaId).toBe("v1");
    // Se edita la rutina y se responde "No": versión nueva vigente.
    await guardarVersion("v2", false, Date.now() - 1_000, true);
    // Retomar la sesión en curso: sigue con su refuerzo (su versión es v1).
    await retomar();
    expect(conRefuerzo()).toBe(true);
    cleanup();
    // La sesión siguiente de esa rutina (se saca la de hoy para poder empezar otra el mismo día): sin refuerzo.
    await db.sesiones.clear();
    await db.series.clear();
    await empezar();
    expect(conRefuerzo()).toBe(false);
    expect((await db.sesiones.toArray())[0]?.versionRutinaId).toBe("v2");
  });

  it("TST-F4-140 al revés: una sesión empezada con 'No' sigue sin refuerzo aunque la rutina pase a 'Sí, sumarlo'", async () => {
    await guardarVersion("v1", false, Date.now() - 10 * DIA_MS);
    await empezar({ trabajoSentado: true });
    expect(conRefuerzo()).toBe(false);
    cleanup();
    await guardarVersion("v2", true, Date.now() - 1_000, true);
    await retomar({ trabajoSentado: true });
    expect(conRefuerzo()).toBe(false);
  });

  it.each([
    [true, true],
    [false, false],
  ] as const)(
    "TST-F4-137 una sesión en curso con una versión de rutina que no está sigue la regla anterior: trabajo sentado %s → refuerzo %s",
    async (sentado, esperado) => {
      await empezarSesion(
        { db, generacion: base.generacion, candado: { esDueno: () => true } },
        {
          id: "ses-sin-version",
          tipo: "fuerza",
          ahora: Date.now() - 60_000,
          versionRutinaId: "v-que-no-esta",
          diaDeRutina: null,
          fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12 }],
          chequeoZonas: [],
        },
      );
      await retomar({ trabajoSentado: sentado });
      expect(conRefuerzo()).toBe(esperado);
    },
  );

  it.each([
    [true, true],
    [false, false],
  ] as const)(
    "TST-F4-137 una sesión sin versión de rutina (versionRutinaId null) sigue la regla anterior: trabajo sentado %s → refuerzo %s",
    async (sentado, esperado) => {
      await empezarSesion(
        { db, generacion: base.generacion, candado: { esDueno: () => true } },
        {
          id: "ses-sin-version-null",
          tipo: "fuerza",
          ahora: Date.now() - 60_000,
          versionRutinaId: null,
          diaDeRutina: null,
          fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12 }],
          chequeoZonas: [],
        },
      );
      await retomar({ trabajoSentado: sentado });
      expect(conRefuerzo()).toBe(esperado);
    },
  );

  it("TST-F4-135 los estiramientos no repiten los ejercicios del refuerzo que de verdad se ofrece", async () => {
    const e = await leerEntorno(db, HOY);
    const sesion = { fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10 }] };
    for (const eleccion of [true, false, undefined]) {
      const bloques = bloquesDe(e, perfil(), sesion, eleccion);
      const refuerzo = bloques.find((b) => b.titulo === "Refuerzo de postura")?.pasos ?? [];
      const calma = bloques.find((b) => b.titulo === "Estiramientos")?.pasos ?? [];
      const esperado = cierrePostura(perfil(), e.tests, e.bloqueados, eleccion);
      expect(refuerzo.map((p) => p.ejercicioId)).toEqual(esperado?.ejercicios.map((p) => p.ejercicioId) ?? []);
      const enRefuerzo = new Set(refuerzo.map((p) => p.ejercicioId));
      expect(calma.some((p) => enRefuerzo.has(p.ejercicioId))).toBe(false);
    }
    expect(bloquesDe(e, perfil(), sesion)).toEqual(bloquesDe(e, perfil(), sesion, undefined));
  });
});

describe("el RIR de la primera serie con el historial y los servicios reales (REQ-F5-01, TASK-F5-23)", () => {
  afterEach(() => vi.useRealTimers());
  const candadoDueno: Candado = {
    tomar: async () => true,
    seguirAqui: async () => true,
    soltar: vi.fn(),
    esDueno: () => true,
    estado: () => "dueno",
    alCambiar: () => () => undefined,
    cerrar: () => undefined,
  };
  const entorno = () => ({ perfil: perfil(), aptitudes: [] as EstadoInicio["aptitudes"] });
  const fichasDeHoy = async () =>
    armarFichas(
      await conHistoria(db, await leerEntorno(db, Date.now()), [PRESS.id]),
      entorno(),
      [item(PRESS.id)],
      Date.now(),
    );
  const grupoRir = () => screen.getByRole("group", { name: /^RIR/ });
  const rirElegido = () =>
    within(grupoRir())
      .queryAllByRole("button", { pressed: true })
      .map((b) => b.textContent);
  const deHoy = async () => (await db.series.toArray()).filter((s) => s.sesionId === "ses-hoy");

  /** La sesión de hoy con el press de 3 series, armada como la arma la app: fichas del historial y servicios reales. */
  async function abrirHoy() {
    vi.useFakeTimers({ toFake: ["Date"], now: HOY + 3_600_000 });
    const ctx = { db, generacion: base.generacion, candado: candadoDueno };
    const { sesion } = await empezarSesion(ctx, {
      id: "ses-hoy",
      tipo: "fuerza",
      ahora: Date.now(),
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    });
    const fichas = await fichasDeHoy();
    const servicios = crearServiciosSesion({
      base,
      candado: candadoDueno,
      entorno: entorno(),
      sesion,
      plan: [item(PRESS.id)],
      ejercicios: (await leerEntorno(db, Date.now())).fichas,
      alDeclarar: async () => undefined,
    });
    return { sesion, fichas, servicios };
  }

  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil: perfil(),
    aptitudes: [{ id: "apt-1", fecha: HOY, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  /** La última sesión del press: 3 × 9 con 80 kg y RIR 3. Hoy precarga 80 kg × 10, el tope del rango. */
  const historial = () =>
    sesionPasada(
      "antes",
      5,
      [9, 9, 9].map((reps) => ({ ejercicioId: PRESS.id, reps, rir: 3 })),
    );
  /** Lo que antes guardaba "Hecha" sin mirar: lo precargado (80 kg × 10) con el RIR de la sesión anterior o un 2. */
  const serieSinMirar = (sesion: Sesion, n: number, rir: number): Serie => ({
    id: idDeSerie("ses-hoy", 0, PRESS.id, n),
    sesionId: "ses-hoy",
    ejercicioId: PRESS.id,
    diaLogico: sesion.diaLogico,
    carga: 8000,
    cargaIngresada: 80,
    unidad: "kg",
    reps: 10,
    segundos: null,
    rir,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: Date.now() + n,
  });

  it("TST-F5-106 con RIR 3 en la sesión anterior, la primera serie de hoy arranca sin RIR; 1 toque elige y se guarda ese", async () => {
    await historial();
    const { sesion, fichas, servicios } = await abrirHoy();
    render(<PantallaSesion datos={{ sesion, series: [], fichas, unidad: "kg", duena: true }} servicios={servicios} />);
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("80");
    expect(screen.getByLabelText(/^Repeticiones/)).toHaveValue("10");
    // Ni el 3 de la sesión anterior ni un 2 por defecto.
    expect(rirElegido()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "RIR 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await deHoy()).toHaveLength(1));
    expect((await deHoy())[0]).toMatchObject({ carga: 8000, reps: 10, rir: 1 });
  });

  it("TST-F5-108 al recargar a mitad de la sesión, la serie siguiente toma el RIR de la última guardada de esta sesión", async () => {
    await historial();
    const { sesion, servicios } = await abrirHoy();
    await servicios.guardar({ ...serieSinMirar(sesion, 1, 1), reps: 8 }, false);
    // Recargar: la ruta vuelve a leer todo de la base.
    render(<SesionRuta base={base} estado={estado()} />);
    expect(await screen.findByRole("form", { name: "Serie 2 de 3" })).toBeInTheDocument();
    expect(rirElegido()).toEqual(["1"]);
  });

  it("TST-F5-110 tocar 'Hecha' en cada serie sin tocar el RIR no guarda nada ni llama a guardar, y la próxima carga no sube", async () => {
    await historial();
    const { sesion, fichas, servicios } = await abrirHoy();
    const hoy = fichas[0]?.sugerencia;
    expect(hoy).toMatchObject({ carga: 8000, repsMax: 10 });
    const guardar = vi.spyOn(servicios, "guardar");
    render(<PantallaSesion datos={{ sesion, series: [], fichas, unidad: "kg", duena: true }} servicios={servicios} />);
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      expect(await screen.findByRole("alert")).toHaveTextContent("Falta el RIR");
      expect(screen.getByRole("form", { name: "Serie 1 de 3" })).toBeInTheDocument();
    }
    expect(guardar).not.toHaveBeenCalled();
    expect(await deHoy()).toHaveLength(0);
    // La próxima sesión ve el mismo historial que hoy: la misma carga, sin suba.
    const proxima = (await fichasDeHoy())[0]?.sugerencia;
    expect(proxima?.carga).toBe(hoy?.carga);
    expect(proxima?.regla).toBe(hoy?.regla);
  });

  it("TST-F5-110 de control: lo que antes guardaba 'Hecha' sin mirar (80 kg × 10 con RIR 2 o el 3 anterior) sí subía la carga", async () => {
    for (const rir of [2, 3]) {
      await db.series.clear();
      await db.sesiones.clear();
      await historial();
      const { sesion, servicios } = await abrirHoy();
      for (const n of [1, 2, 3]) await servicios.guardar(serieSinMirar(sesion, n, rir), false);
      await terminarSesion(
        { db, generacion: base.generacion, candado: candadoDueno },
        "ses-hoy",
        Date.now(),
        "completa",
      );
      vi.useFakeTimers({ toFake: ["Date"], now: HOY + 2 * DIA_MS });
      expect((await fichasDeHoy())[0]?.sugerencia.carga).toBeGreaterThan(8000);
      vi.useRealTimers();
    }
  });
});
