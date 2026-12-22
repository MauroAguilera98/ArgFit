// REQ-F6-02 · REQ-F5-01 · TST-F6-110 · TST-F5-132 · TST-F5-133 · TASK-D3-18 · TASK-D3-23
// REQ-F6-02 · TST-F6-112 · TST-F6-113 · TST-F6-114 · TST-F6-116 · TST-F6-118 · TST-F6-119 · TST-F6-120 · TST-F5-134 · TASK-D3-18
// REQ-F6-02 · REQ-F6-17 · TST-F6-112 · TASK-D3-24
// REQ-F6-02 · REQ-F5-01 · TST-F6-121 · TST-F6-122 · TST-F6-123 · TST-F6-124 · TST-F6-125 · TST-F6-126 · TST-F5-135 · TASK-D3-18
// D142 `[SUPUESTO D142]` de punta a punta, con la base de verdad: el tope vigente de un ejercicio por segundos queda en la
// foto del plan al empezar la sesión (`fotoDelPlan`, la que usa "Empezar"). El texto "el tope del rango sube de X a Y s"
// del resumen es lo que usa la sesión siguiente, la cadena avanza 45 → 50 → 55 → 60 → variante de a una subida por sesión
// que cumple, las bajadas bajan ese tope vigente, y la tarjeta muestra el objetivo sin precargarlo en la primera serie.
// La alternativa por dolor no hereda el tope subido del ejercicio cortado (TST-F6-113), y una sesión de descarga entre
// medio no hace perder la subida que anunció el resumen anterior (TST-F6-112, D149, como con kg).
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { Candado } from "../data/candado";
import type { EstadoInicio } from "../data/inicio";
import { guardarRutina } from "../data/rutinas";
import { idDeSerie } from "../data/series";
import { diaLogico, HORA_DE_CORTE, semanaDe } from "../domain/tiempo";
import type { EjercicioPlanificado, Serie, Sesion } from "../domain/tipos";
import { conAlternativa } from "../features/sesion/Sesion";
import { PlanRuta } from "./rutasPlan";
import { SesionRuta } from "./rutasSesion";
import {
  armarFichas,
  conHistoria,
  fichasDeSesion,
  fotoDelPlan,
  leerEntorno,
  rangoDeAlternativa,
  topeDeRutinaDelPuesto,
} from "./sesion/cargarSesion";
import { crearServiciosSesion } from "./sesion/servicios";

afterEach(cleanup);

const DIA_MS = 86_400_000;
const PLANCHA = "P-plancha";
/** La alternativa por segundos del mismo patrón (core). */
const LATERAL = "P-lateral";
const DEL_PLAN = { ejercicioId: PLANCHA, series: 3, repsMin: 30, repsMax: 45, descansoSeg: 60 };

type Perfil = NonNullable<EstadoInicio["perfil"]>;
const perfil: Perfil = {
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: Date.now() },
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
};
const entorno = { perfil, aptitudes: [] as EstadoInicio["aptitudes"] };

let base: BaseDePrueba;
let db: BaseDePrueba["db"];
beforeEach(async () => {
  base = await abrirBaseDePrueba();
  db = base.db;
  await db.ejerciciosPropios.put({
    id: PLANCHA,
    nombre: "Mi plancha",
    tipo: "fuerza",
    patron: "core",
    equipo: "peso corporal",
    modo: "segundos",
    paso: 0,
    zonasCargaAlta: ["ninguna"],
  });
  await db.ejerciciosPropios.put({
    id: LATERAL,
    nombre: "Mi plancha lateral",
    tipo: "fuerza",
    patron: "core",
    equipo: "peso corporal",
    modo: "segundos",
    paso: 0,
    zonasCargaAlta: ["ninguna"],
  });
});
afterEach(async () => {
  await cerrarBaseDePrueba(base);
});

/** Una rutina de un día con la plancha (3 series de 30 a 45 s), con entrenamiento hoy; creada hace `hace` días. */
async function rutinaDeHoy(hace = 40) {
  const referencia = new Date(Date.now() - HORA_DE_CORTE * 60 * 60_000);
  const hoy = referencia.getDay() === 0 ? 7 : referencia.getDay();
  await guardarRutina(db, base.generacion, {
    rutina: { id: "r1", nombre: "Core", origen: "propia" },
    versionId: "v1",
    planId: "p1",
    dias: [{ nombre: "Core", ejercicios: [DEL_PLAN] }],
    diasSemana: [hoy],
    ahora: Date.now() - hace * DIA_MS,
  });
}

/**
 * Una sesión terminada en `inicio`, con la foto que se le pase y una serie de trabajo por valor de `segundos` (del
 * ejercicio de la foto). `descarga`: empezada en una semana de descarga.
 */
async function sesionTerminada(
  id: string,
  inicio: number,
  foto: EjercicioPlanificado,
  segundos: number[],
  dolor = 0,
  descarga = false,
  diaDeRutina = 0,
) {
  const dia = diaLogico(inicio);
  await db.sesiones.put({
    id,
    tipo: "fuerza",
    diaLogico: dia,
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina,
    fotoPlan: [foto],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
    ...(descarga ? { descarga: true } : {}),
  });
  await db.series.bulkPut(
    segundos.map(
      (seg, i): Serie => ({
        id: idDeSerie(id, 0, foto.ejercicioId, i + 1),
        sesionId: id,
        ejercicioId: foto.ejercicioId,
        diaLogico: dia,
        carga: 0,
        cargaIngresada: 0,
        unidad: "kg",
        reps: null,
        segundos: seg,
        rir: null,
        calentamiento: false,
        dolor: i === 1 ? dolor : 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: inicio + (i + 1) * 60_000,
      }),
    ),
  );
}

/** La foto con la que "Empezar" abriría la sesión del ítem (`fotoDelPlan`, con el historial de la base). */
async function fotoAl(ahora: number, item = DEL_PLAN): Promise<EjercicioPlanificado> {
  const e = await conHistoria(db, await leerEntorno(db, ahora), [PLANCHA]);
  const [foto] = fotoDelPlan(e, entorno, [item], ahora);
  if (foto === undefined) throw new Error("sin foto");
  return foto;
}

/** La línea de la plancha en el resumen al terminar `foto` (como `terminar`: fichas con la foto de la sesión). */
async function resumenAl(ahora: number, foto: EjercicioPlanificado) {
  const e = await conHistoria(db, await leerEntorno(db, ahora), [PLANCHA]);
  const [ficha] = armarFichas(e, entorno, [{ ...foto, posicion: 0, descansoSeg: 60 }], ahora);
  if (ficha === undefined) throw new Error("sin ficha");
  return ficha.sugerencia;
}

describe("el tope vigente por segundos queda en la foto del plan (REQ-F6-02, D142)", () => {
  it("TST-F6-110 cadena de 6 sesiones: el texto 'sube de X a Y s' es lo que usa la siguiente, hasta la variante", async () => {
    await rutinaDeHoy();
    // Una sesión cada 2 días, de hace 14 a hace 4 días: ni pausa ni semana de descarga.
    const inicio = (k: number) => Date.now() - (14 - 2 * k) * DIA_MS;
    // Lo que se hace en cada sesión: `null` es llegar al tope de la foto; un número, quedarse ahí; `dolor`, dolor 2.
    const pasos: { hechos: number | null; dolor?: number; sube: boolean }[] = [
      { hechos: null, sube: true }, // 45 → 50
      { hechos: 48, sube: false }, // 50: no llega
      { hechos: null, sube: true }, // 50 → 55
      { hechos: null, dolor: 2, sube: true }, // 55 → 60: llega con dolor 2, sube igual (decisión de Mauro, "Hasta 3")
      { hechos: null, sube: false }, // 60: variante
      { hechos: null, sube: false }, // 60: variante
    ];
    const topes: number[] = [];
    let foto = await fotoAl(inicio(0));
    for (const [k, paso] of pasos.entries()) {
      topes.push(foto.repsMax);
      const seg = paso.hechos ?? foto.repsMax;
      await sesionTerminada(`s${k}`, inicio(k), foto, [seg, seg, seg], paso.dolor);
      const resumen = await resumenAl(inicio(k) + 3_600_000, foto);
      const siguiente = await fotoAl(inicio(k + 1));
      // El resumen dice exactamente el tope que usa la sesión siguiente.
      expect(resumen.segMax).toBe(siguiente.repsMax);
      if (paso.sube) {
        expect(resumen.regla).toBe("sube-rango");
        expect(siguiente.repsMax).toBe(foto.repsMax + 5);
        expect(resumen.explicacion).toBe(
          `el tope del rango sube de ${foto.repsMax} a ${siguiente.repsMax} s porque llegaste a ${foto.repsMax} s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.`,
        );
      } else {
        expect(siguiente.repsMax).toBe(foto.repsMax);
      }
      // El mínimo del rango sigue siendo el del plan.
      expect(siguiente.repsMin).toBe(30);
      foto = siguiente;
    }
    expect(topes).toEqual([45, 50, 50, 55, 60, 60]);
    const ultimo = await resumenAl(inicio(5) + 3_600_000, { ...DEL_PLAN, repsMax: 60 });
    expect(ultimo.variante?.criterio).toBe("mas-dificil");
    expect(ultimo.explicacion).toBe(
      "llegaste al tope de 60 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio: es el máximo (60 s), así que probá una variante más difícil del mismo patrón.",
    );
    // Nunca más de +5 s de una sesión a la otra, nunca más de 60 s.
    for (let i = 1; i < topes.length; i++) expect((topes[i] ?? 0) - (topes[i - 1] ?? 0)).toBeLessThanOrEqual(5);
    expect(Math.max(...topes)).toBeLessThanOrEqual(60);
  });

  it("TST-F6-110 las bajadas bajan el tope vigente: 20 días sin el ejercicio o 2 malas sesiones dejan 55 en 52", async () => {
    await rutinaDeHoy();
    const en55 = { ...DEL_PLAN, repsMax: 55 };
    // Pausa: la última sesión (con la foto en 55, ya subida) fue hace 20 días.
    await sesionTerminada("vieja", Date.now() - 20 * DIA_MS, en55, [40, 40, 40]);
    const tras = await fotoAl(Date.now());
    expect(tras.repsMax).toBe(52);
    expect((await resumenAl(Date.now(), en55)).regla).toBe("bajada-pausa");
    // Dos malas sesiones seguidas (debajo del mínimo de 30 s) con la foto en 55: baja desde 55, no desde 45.
    await db.sesiones.clear();
    await db.series.clear();
    await sesionTerminada("m1", Date.now() - 4 * DIA_MS, en55, [55, 20, 55]);
    await sesionTerminada("m2", Date.now() - 2 * DIA_MS, en55, [55, 55, 25]);
    expect((await fotoAl(Date.now())).repsMax).toBe(52);
  });

  it("TST-F6-110 reps y kg guardan en la foto el rango del plan, como siempre", async () => {
    await rutinaDeHoy();
    const e = await conHistoria(db, await leerEntorno(db, Date.now()), ["EJ-001"]);
    const deReps = { ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 };
    expect(fotoDelPlan(e, entorno, [deReps], Date.now())).toEqual([
      { ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10 },
    ]);
  });
});

describe("'Empezar' guarda el tope vigente y la tarjeta muestra el objetivo (REQ-F5-01, D142)", () => {
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil,
    aptitudes: [{ id: "apt-1", fecha: Date.now(), respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });

  it("TST-F5-132 tras 3 × 45 s sin dolor, la sesión nueva guarda 50 s en la foto y lo muestra como objetivo, con los segundos vacíos", async () => {
    await rutinaDeHoy();
    await sesionTerminada("antes", Date.now() - 2 * DIA_MS, { ...DEL_PLAN }, [45, 45, 45]);
    render(<SesionRuta base={base} estado={estado()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const saltear = screen.queryByRole("button", { name: "Saltear el calentamiento" });
    if (saltear !== null) fireEvent.click(saltear);
    expect(await screen.findByText("Objetivo de hoy: llegar a 50 s en cada serie, sin dolor.")).toBeInTheDocument();
    expect(screen.getByLabelText("Segundos", { exact: true })).toHaveValue("");
    const nueva = (await db.sesiones.toArray()).find((s) => s.estado === "en curso");
    expect(nueva?.fotoPlan).toEqual([{ ejercicioId: PLANCHA, series: 3, repsMin: 30, repsMax: 50 }]);
  });
});

describe("la previa muestra lo mismo que la tarjeta (REQ-F5-01, D142)", () => {
  it("TST-F5-133 tras 3 × 45 s sin dolor, la previa y el título de la tarjeta dicen '3 × 30 a 50', no el rango de la rutina", async () => {
    await rutinaDeHoy();
    await sesionTerminada("antes", Date.now() - 2 * DIA_MS, { ...DEL_PLAN }, [45, 45, 45]);
    const estado: EstadoInicio = {
      aviso: null,
      perfil,
      aptitudes: [{ id: "apt-1", fecha: Date.now(), respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
      respondidas: [],
      recomendacionVista: null,
    };
    render(<SesionRuta base={base} estado={estado} />);
    const empezar = await screen.findByRole("button", { name: "Empezar" });
    const linea = screen
      .getAllByRole("listitem")
      .find((li) => li.querySelector(".fila-ejercicio-nombre")?.textContent === "Mi plancha");
    expect(linea).toHaveTextContent("Mi plancha · 3 × 30 a 50");
    expect(screen.queryByText(/30 a 45/)).not.toBeInTheDocument();
    fireEvent.click(empezar);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const saltear = screen.queryByRole("button", { name: "Saltear el calentamiento" });
    if (saltear !== null) fireEvent.click(saltear);
    expect(await screen.findByRole("heading", { level: 2, name: /^Mi plancha · 3 × 30 a 50$/ })).toBeInTheDocument();
    expect(screen.getByText("Objetivo de hoy: llegar a 50 s en cada serie, sin dolor.")).toBeInTheDocument();
  });
});

describe("una descarga entre medio no hace perder la subida ganada (REQ-F6-02, REQ-F6-17, D149)", () => {
  it("TST-F6-112 normal que llega al tope → descarga → normal: el resumen dijo 'sube de 45 a 50 s' y la siguiente a la descarga usa 50 (D149)", async () => {
    await rutinaDeHoy();
    // Tres semanas seguidas, una sesión por semana: la del medio es de descarga (con la mitad de las series).
    const t1 = Date.now() - 15 * DIA_MS;
    const t2 = Date.now() - 8 * DIA_MS;
    const t3 = Date.now() - DIA_MS;
    await db.meta.put({ clave: "descargas", valor: [semanaDe(t2)] });
    // Normal: llega a 45 s en las 3 series sin dolor. El resumen anuncia la subida.
    const f1 = await fotoAl(t1);
    expect(f1.repsMax).toBe(45);
    await sesionTerminada("normal-1", t1, f1, [45, 45, 45]);
    const r1 = await resumenAl(t1 + 3_600_000, f1);
    expect(r1.explicacion).toBe(
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
    // Descarga: no sube (REQ-F6-17), así que su foto queda en 45.
    const f2 = await fotoAl(t2);
    expect(f2.repsMax).toBe(45);
    const descarga = { ...f2, series: 2 };
    await sesionTerminada("descarga", t2, descarga, [45, 45], 0, true);
    const r2 = await resumenAl(t2 + 3_600_000, descarga);
    expect(r2.regla).toBe("descarga");
    expect(r2.explicacion).toBe("mismo tope: es tu semana de descarga, con la mitad de las series.");
    // Después de la descarga: la descarga no hace perder la subida (D149, Mauro: "Mantener la subida"). La primera
    // sesión normal usa los 50 s que anunció el resumen de antes de la descarga, y el texto dice de dónde viene.
    const f3 = await fotoAl(t3);
    expect(f3.repsMax).toBe(50);
    const r3 = await resumenAl(t3, f3);
    expect(r3.explicacion).toBe(
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio. Viene de tu última sesión antes de la descarga: la descarga no te hace perder la subida.",
    );
    // La cadena sigue desde ahí: la normal que llega a 50 sin dolor sube a 55.
    await sesionTerminada("normal-3", t3, f3, [50, 50, 50]);
    expect((await fotoAl(Date.now())).repsMax).toBe(55);
  });
});

describe("la alternativa por dolor no hereda el tope subido del ejercicio cortado (REQ-F6-02, D142)", () => {
  const EN_60: EjercicioPlanificado = { ejercicioId: PLANCHA, series: 3, repsMin: 30, repsMax: 60 };

  /** La sesión en curso de hoy con la plancha en 60 s en la foto (la cadena ya la subió desde los 45 de la rutina). */
  async function enCurso(seriesHechas: Serie[] = []): Promise<Sesion> {
    const inicio = Date.now() - 10 * 60_000;
    const sesion: Sesion = {
      id: "hoy",
      tipo: "fuerza",
      diaLogico: diaLogico(inicio),
      inicio,
      fin: null,
      creadaEn: inicio,
      estado: "en curso",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [EN_60],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    };
    await db.sesiones.put(sesion);
    if (seriesHechas.length > 0) await db.series.bulkPut(seriesHechas);
    return sesion;
  }

  /** La ficha de la alternativa al cortar la plancha del puesto 0, como "Usar alternativa" (`fichaDe`). */
  async function fichaDeLaLateral(sesion: Sesion) {
    const e = await conHistoria(db, await leerEntorno(db, Date.now()), [PLANCHA, LATERAL]);
    const lateral = e.fichas.find((f) => f.id === LATERAL);
    if (lateral === undefined) throw new Error("sin lateral");
    const { items } = fichasDeSesion(e, entorno, sesion, [], Date.now());
    const servicios = crearServiciosSesion({
      base: { db, generacion: base.generacion },
      candado: { esDueno: () => true } as unknown as Candado,
      entorno,
      sesion,
      plan: items,
      ejercicios: e.fichas,
      alDeclarar: async () => undefined,
    });
    return servicios.fichaDe(0, lateral);
  }

  /** Una serie de la plancha lateral en el puesto 0 de la sesión de hoy (la alternativa ya empezada). */
  const serieLateral = (sesion: Sesion): Serie => ({
    id: idDeSerie(sesion.id, 0, LATERAL, 1),
    sesionId: sesion.id,
    ejercicioId: LATERAL,
    diaLogico: sesion.diaLogico,
    carga: 0,
    cargaIngresada: 0,
    unidad: "kg",
    reps: null,
    segundos: 40,
    rir: null,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: sesion.inicio + 60_000,
  });

  it("TST-F6-113 sin historial propio la alternativa tiene el tope de la rutina (45 s), no los 60 s de la plancha cortada", async () => {
    await rutinaDeHoy();
    const ficha = await fichaDeLaLateral(await enCurso());
    expect(ficha.ejercicio.id).toBe(LATERAL);
    expect(ficha.repsMax).toBe(45);
    expect(ficha.sugerencia.segMax).toBe(45);
  });

  it("TST-F6-113 con historial propio (3 × 30 s sin dolor) el objetivo es su sugerencia, 35 s, no los 60 s de la cortada", async () => {
    await rutinaDeHoy();
    await sesionTerminada(
      "lateral",
      Date.now() - 3 * DIA_MS,
      { ejercicioId: LATERAL, series: 3, repsMin: 20, repsMax: 30 },
      [30, 30, 30],
    );
    const ficha = await fichaDeLaLateral(await enCurso());
    expect(ficha.sugerencia.segMax).toBe(35);
    expect(ficha.repsMax).toBe(35);
  });

  it("TST-F6-113 al retomar la sesión con la alternativa ya empezada, la tarjeta dice 'llegar a 45 s', no 60", async () => {
    await rutinaDeHoy();
    const sesion = await enCurso();
    await db.series.put(serieLateral(sesion));
    const e = await conHistoria(db, await leerEntorno(db, Date.now()), [PLANCHA, LATERAL]);
    const { items, fichas } = fichasDeSesion(e, entorno, sesion, [serieLateral(sesion)], Date.now());
    expect(items[0]?.repsMax).toBe(45);
    expect(fichas[0]?.repsMax).toBe(45);
    const estado: EstadoInicio = {
      aviso: null,
      perfil,
      aptitudes: [{ id: "apt-1", fecha: Date.now(), respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
      respondidas: [],
      recomendacionVista: null,
    };
    render(<SesionRuta base={base} estado={estado} />);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const saltear = screen.queryByRole("button", { name: "Saltear el calentamiento" });
    if (saltear !== null) fireEvent.click(saltear);
    expect(await screen.findByText("Objetivo de hoy: llegar a 45 s en cada serie, sin dolor.")).toBeInTheDocument();
    expect(screen.queryByText(/llegar a 60 s/)).not.toBeInTheDocument();
  });

  it("TST-F6-113 el tope de la rutina del puesto: por id, si el chequeo lo cambió el menor de los que salieron, sin rutina el mínimo", () => {
    const dias = [
      {
        nombre: "Core",
        ejercicios: [
          { ejercicioId: "X", series: 3, repsMin: 30, repsMax: 50, descansoSeg: 60 },
          { ejercicioId: PLANCHA, series: 3, repsMin: 30, repsMax: 45, descansoSeg: 60 },
        ],
      },
    ];
    const sesion = (fotoPlan: EjercicioPlanificado[]) => ({ fotoPlan, diaDeRutina: 0 });
    expect(topeDeRutinaDelPuesto(dias, sesion([EN_60]), 0)).toBe(45);
    // La plancha en la foto reemplaza a "X" (chequeo del día): su tope de rutina es el de "X".
    expect(topeDeRutinaDelPuesto(dias, sesion([EN_60, { ...EN_60, ejercicioId: "otro" }]), 0)).toBe(45);
    expect(topeDeRutinaDelPuesto(dias, sesion([EN_60, { ...EN_60, ejercicioId: "Y" }]), 1)).toBe(50);
    // Si no se sabe a cuál reemplaza, el menor de los que no quedaron en la foto (la opción que sube menos).
    expect(topeDeRutinaDelPuesto(dias, sesion([{ ...EN_60, ejercicioId: "Y" }]), 0)).toBe(45);
    // Sin rutina: el mínimo del rango (la opción que sube menos).
    expect(topeDeRutinaDelPuesto(null, sesion([EN_60]), 0)).toBe(30);
    expect(topeDeRutinaDelPuesto(dias, sesion([EN_60]), 3)).toBeNull();
  });

  it("TST-F6-113 con reps o kg en el puesto la alternativa usa el rango de la foto, como siempre", () => {
    const fichas = [
      { id: "EJ-001", paso: 250 },
      { id: "EJ-002", paso: "reps" },
    ] as unknown as Parameters<typeof rangoDeAlternativa>[0]["fichas"];
    const foto: EjercicioPlanificado = { ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10 };
    expect(rangoDeAlternativa({ fichas }, null, { fotoPlan: [foto], diaDeRutina: 0 }, 0, "EJ-002")).toEqual({
      repsMin: 6,
      repsMax: 10,
    });
  });
});

describe("el mismo ejercicio en dos días con rangos distintos comparte un tope (REQ-F6-02, D142)", () => {
  const DIA_A = { ejercicioId: PLANCHA, series: 3, repsMin: 20, repsMax: 30, descansoSeg: 60 };
  const DIA_B = { ...DIA_A, repsMin: 40, repsMax: 50 };

  /** La plancha con 20 a 30 s el día A y 40 a 50 s el día B. */
  async function rutinaDosDias() {
    await guardarRutina(db, base.generacion, {
      rutina: { id: "r1", nombre: "Core", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: [
        { nombre: "A", ejercicios: [DIA_A] },
        { nombre: "B", ejercicios: [DIA_B] },
      ],
      diasSemana: [1, 4],
      ahora: Date.now() - 60 * DIA_MS,
    });
  }

  it("TST-F6-114 tras subir a 35 en A, la foto de B guarda 35 a 35 y dos malas sesiones con dolor no lo suben a 40", async () => {
    await rutinaDosDias();
    const t = (hace: number) => Date.now() - hace * DIA_MS;
    // Día A: sin historial, el tope es el de la rutina (30); 3 × 30 s sin dolor → 35.
    const a = await fotoAl(t(12), DIA_A);
    expect(a).toEqual({ ejercicioId: PLANCHA, series: 3, repsMin: 20, repsMax: 30 });
    await sesionTerminada("a", t(12), a, [30, 30, 30]);
    // Día B: el tope vigente es 35 y el mínimo de B (40) baja al tope.
    const b1 = await fotoAl(t(10), DIA_B);
    expect(b1).toEqual({ ejercicioId: PLANCHA, series: 3, repsMin: 35, repsMax: 35 });
    await sesionTerminada("b1", t(10), b1, [33, 33, 33], 2);
    const b2 = await fotoAl(t(8), DIA_B);
    expect(b2.repsMax).toBe(35);
    await sesionTerminada("b2", t(8), b2, [33, 33, 33], 2);
    // Dos malas sesiones con dolor: el tope no sube (antes 35 → 40); ya está en el mínimo, así que tampoco baja.
    const resumen = await resumenAl(t(8) + 3_600_000, b2);
    expect(resumen.regla).toBe("bajada-mala-sesion");
    expect(resumen.segMax).toBe(35);
    expect(resumen.explicacion).toBe(
      "mismo tope: las 2 últimas sesiones (sin contar las de descarga) no llegaron al mínimo del rango (35 s), pero el tope (35 s) ya está en el mínimo del rango, así que no baja más.",
    );
    expect(resumen.explicacion).not.toMatch(/−\d+ %|40 s/);
    expect((await fotoAl(t(6), DIA_B)).repsMax).toBe(35);
    expect(await fotoAl(t(6), DIA_A)).toEqual({ ejercicioId: PLANCHA, series: 3, repsMin: 20, repsMax: 35 });
  });

  it("TST-F6-114 con la cadena bajada por una pausa (25 → 22), B guarda 22 a 22 y dos malas sesiones no la llevan a 40", async () => {
    await rutinaDosDias();
    await sesionTerminada("a", Date.now() - 20 * DIA_MS, { ...DIA_A, repsMax: 25 }, [25, 25, 25]);
    const b1 = await fotoAl(Date.now() - 4 * DIA_MS, DIA_B);
    expect(b1).toEqual({ ejercicioId: PLANCHA, series: 3, repsMin: 22, repsMax: 22 });
    await sesionTerminada("b1", Date.now() - 4 * DIA_MS, b1, [20, 20, 20], 2);
    const b2 = await fotoAl(Date.now() - 2 * DIA_MS, DIA_B);
    expect(b2.repsMax).toBe(22);
    await sesionTerminada("b2", Date.now() - 2 * DIA_MS, b2, [20, 20, 20], 2);
    const resumen = await resumenAl(Date.now() - 2 * DIA_MS + 3_600_000, b2);
    expect(resumen.segMax).toBe(22);
    expect((await fotoAl(Date.now(), DIA_B)).repsMax).toBe(22);
  });

  it("TST-F6-114 el ejercicio dos veces en el mismo día con rangos distintos guarda un solo tope, el menor", async () => {
    await rutinaDeHoy();
    const e = await conHistoria(db, await leerEntorno(db, Date.now()), [PLANCHA]);
    const fotos = fotoDelPlan(e, entorno, [DIA_A, DIA_B], Date.now());
    expect(fotos.map((f) => [f.repsMin, f.repsMax])).toEqual([
      [20, 30],
      [30, 30],
    ]);
  });
});

// ---- Flujo real con el reloj de cada paso: empezar, cortar por dolor, elegir la alternativa, terminar, la siguiente ----

/** Un día de octubre de 2026 a la hora dada (hora local; antes de las 04:00 cuenta para el día lógico anterior). */
const dia = (n: number, h = 18, min = 0) => new Date(2026, 9, 1 + n, h, min).getTime();
/** Otro ejercicio por segundos del patrón core, para cortarlo y reemplazarlo. */
const OTRA = "P-otra";
const enCadaPaso = () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(dia(-40));
    await db.ejerciciosPropios.put({
      id: OTRA,
      nombre: "Mi hollow",
      tipo: "fuerza",
      patron: "core",
      equipo: "peso corporal",
      modo: "segundos",
      paso: 0,
      zonasCargaAlta: ["ninguna"],
    });
  });
  afterEach(() => {
    vi.useRealTimers();
  });
};

type Item = { ejercicioId: string; series: number; repsMin: number; repsMax: number; descansoSeg: number };
const item = (ejercicioId: string, repsMin: number, repsMax: number): Item => ({
  ejercicioId,
  series: 3,
  repsMin,
  repsMax,
  descansoSeg: 60,
});

/** La rutina con esos días, creada 40 días antes del primer paso. */
async function rutinaCon(dias: Item[][]) {
  await guardarRutina(db, base.generacion, {
    rutina: { id: "r1", nombre: "Core", origen: "propia" },
    versionId: "v1",
    planId: "p1",
    dias: dias.map((ejercicios, i) => ({ nombre: `Día ${i + 1}`, ejercicios })),
    diasSemana: dias.map((_, i) => i + 1),
    ahora: dia(-40),
  });
}

const candadoPropio = { esDueno: () => true, soltar: () => undefined } as unknown as Candado;

/** "Empezar" a la hora `t`: la foto que guarda la app (`fotoDelPlan`) y la sesión en curso. */
async function empezar(id: string, t: number, items: Item[], diaDeRutina = 0): Promise<Sesion> {
  vi.setSystemTime(t);
  const e = await conHistoria(
    db,
    await leerEntorno(db, t),
    items.map((i) => i.ejercicioId),
  );
  const sesion: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(t),
    inicio: t,
    fin: null,
    creadaEn: t,
    estado: "en curso",
    versionRutinaId: "v1",
    diaDeRutina,
    fotoPlan: fotoDelPlan(e, entorno, items, t),
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  await db.sesiones.put(sesion);
  return sesion;
}

/** Series de trabajo en el puesto `posicion`, una por minuto desde `t` (dolor en la primera, si se pide). */
async function hacer(
  sesionId: string,
  t: number,
  posicion: number,
  ejercicioId: string,
  segundos: number[],
  op: { dolor?: number; desde?: number } = {},
) {
  vi.setSystemTime(t + segundos.length * 60_000);
  const delDia = (await db.sesiones.get(sesionId))?.diaLogico ?? diaLogico(t);
  await db.series.bulkPut(
    segundos.map(
      (seg, i): Serie => ({
        id: idDeSerie(sesionId, posicion, ejercicioId, (op.desde ?? 1) + i),
        sesionId,
        ejercicioId,
        diaLogico: delDia,
        carga: 0,
        cargaIngresada: 0,
        unidad: "kg",
        reps: null,
        segundos: seg,
        rir: null,
        calentamiento: false,
        dolor: i === 0 ? (op.dolor ?? 0) : 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: t + (i + 1) * 60_000,
      }),
    ),
  );
}

/** Los servicios de la pantalla para la sesión tal como está guardada, leídos a la hora `t`. */
async function serviciosAl(sesionId: string, t: number, extra: string[] = []) {
  vi.setSystemTime(t);
  const sesion = await db.sesiones.get(sesionId);
  if (sesion === undefined) throw new Error("sin sesión");
  const series = await db.series.where("sesionId").equals(sesionId).toArray();
  const e = await conHistoria(db, await leerEntorno(db, t), [
    ...sesion.fotoPlan.map((f) => f.ejercicioId),
    ...series.map((x) => x.ejercicioId),
    ...extra,
  ]);
  const { items, fichas } = fichasDeSesion(e, entorno, sesion, series, t);
  const servicios = crearServiciosSesion({
    base: { db, generacion: base.generacion },
    candado: candadoPropio,
    entorno,
    sesion,
    plan: items,
    ejercicios: e.fichas,
    alDeclarar: async () => undefined,
  });
  return { e, fichas, servicios, sesion };
}

/** "Usar alternativa" en el puesto `posicion` a la hora `t`: la ficha que muestra la tarjeta (`fichaDe`). */
async function elegir(sesionId: string, t: number, posicion: number, ejercicioId: string) {
  const { e, servicios } = await serviciosAl(sesionId, t, [ejercicioId]);
  const ejercicio = e.fichas.find((f) => f.id === ejercicioId);
  if (ejercicio === undefined) throw new Error("sin ejercicio");
  return servicios.fichaDe(posicion, ejercicio);
}

/** "Terminar" a la hora `t`: el texto del resumen de cada ejercicio. */
async function terminar(sesionId: string, t: number): Promise<Record<string, string>> {
  const { servicios } = await serviciosAl(sesionId, t);
  const datos = await servicios.terminar();
  return Object.fromEntries(datos.proximas.map((p) => [p.ejercicioId, p.explicacion]));
}

/** El tope que guardaría "Empezar" para `ejercicioId` a la hora `t` (sin guardar nada). */
async function topeAl(t: number, it: Item): Promise<number> {
  vi.setSystemTime(t);
  const e = await conHistoria(db, await leerEntorno(db, t), [it.ejercicioId]);
  const [foto] = fotoDelPlan(e, entorno, [it], t);
  if (foto === undefined) throw new Error("sin foto");
  return foto.repsMax;
}

describe("la alternativa por segundos guarda el objetivo que se mostró (REQ-F6-02, D142)", () => {
  enCadaPaso();
  const PLANCHA_45 = item(PLANCHA, 30, 45);
  const LATERAL_30 = item(LATERAL, 20, 30);

  it("TST-F6-118 corte de dolor en curso: la lateral se muestra en 30 (freno), hace 3 × 20 y la siguiente sigue en 30, no 35", async () => {
    await rutinaCon([[PLANCHA_45], [LATERAL_30]]);
    // La lateral en su día: 3 × 30 s sin dolor → el resumen dice que sube a 35.
    await empezar("s1", dia(0), [LATERAL_30], 1);
    await hacer("s1", dia(0), 0, LATERAL, [30, 30, 30]);
    expect((await terminar("s1", dia(0, 19)))[LATERAL]).toBe(
      "el tope del rango sube de 30 a 35 s porque llegaste a 30 s en las 3 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
    // La plancha se corta con dolor 5 y se elige la lateral: con el corte en curso, freno, se muestra 30.
    await empezar("s2", dia(2), [PLANCHA_45], 0);
    await hacer("s2", dia(2), 0, PLANCHA, [40], { dolor: 5 });
    const elegida = await elegir("s2", dia(2, 18, 10), 0, LATERAL);
    expect(elegida.repsMax).toBe(30);
    expect((await db.sesiones.get("s2"))?.objetivosAlternativa).toEqual([
      { ejercicioId: LATERAL, repsMin: 30, repsMax: 30 },
    ]);
    // Al retomar se lee lo guardado.
    await hacer("s2", dia(2, 18, 12), 0, LATERAL, [20], { desde: 1 });
    expect((await serviciosAl("s2", dia(2, 18, 20))).fichas[0]?.repsMax).toBe(30);
    await hacer("s2", dia(2, 18, 20), 0, LATERAL, [20, 20], { desde: 2 });
    const texto = (await terminar("s2", dia(2, 19)))[LATERAL];
    expect(texto?.startsWith("mismo tope: ")).toBe(true);
    // La sesión siguiente arranca en el objetivo que se mostró (30), no en 35.
    expect(await topeAl(dia(4), LATERAL_30)).toBe(30);
  });

  it("TST-F6-118 borde de las 04:00: se muestra 42 por la pausa (elegida después de las 04:00) y la siguiente no pasa de 42, no 50", async () => {
    const LATERAL_45 = item(LATERAL, 30, 45);
    await rutinaCon([[PLANCHA_45], [LATERAL_45]]);
    await empezar("s1", dia(0), [LATERAL_45], 1);
    await hacer("s1", dia(0), 0, LATERAL, [45, 45, 45]);
    await terminar("s1", dia(0, 19));
    // Empieza a las 03:40 del día 14 (día lógico 13: sin pausa) y elige la lateral a las 04:10 (día lógico 14: pausa).
    await empezar("s2", dia(14, 3, 40), [PLANCHA_45], 0);
    await hacer("s2", dia(14, 3, 40), 0, PLANCHA, [40], { dolor: 5 });
    const elegida = await elegir("s2", dia(14, 4, 10), 0, LATERAL);
    expect(elegida.repsMax).toBe(42);
    await hacer("s2", dia(14, 4, 12), 0, LATERAL, [42, 42, 42]);
    const texto = (await terminar("s2", dia(14, 5)))[LATERAL];
    expect(texto).toBe("mismo tope: la última sesión no tenía este ejercicio en el plan, así que no se sube.");
    expect(await topeAl(dia(16), LATERAL_45)).toBe(42);
  });
});

/** Isométricos de empuje por segundos: el puesto que se corta, en otro patrón que la lateral (core), así no hay freno. */
const EMPUJE = "P-empuje";
const EMPUJE_LARGO = "P-empuje-largo";
async function conEmpujes() {
  for (const [id, nombre] of [
    [EMPUJE, "Mi isométrico de empuje"],
    [EMPUJE_LARGO, "Mi isométrico largo"],
  ] as const) {
    await db.ejerciciosPropios.put({
      id,
      nombre,
      tipo: "fuerza",
      patron: "empuje",
      equipo: "peso corporal",
      modo: "segundos",
      paso: 0,
      zonasCargaAlta: ["ninguna"],
    });
  }
}

describe("la alternativa por segundos no salta al tope de la rutina del puesto (REQ-F6-02, D142)", () => {
  // TST-F6-116 reescrito con el flujo real (corte en la sesión en curso, "Usar alternativa", "Terminar", "Empezar").
  enCadaPaso();
  const LATERAL_30 = item(LATERAL, 20, 30);
  const MISMO = "mismo tope: la última sesión no tenía este ejercicio en el plan, así que no se sube.";

  /** La lateral sube a 35 en su día (3 × 30 s) y después se hace como alternativa del puesto `puesto` con `segundos`. */
  async function lateralEn35YComoAlternativa(puesto: Item, segundos: number[]) {
    await conEmpujes();
    await rutinaCon([[puesto], [LATERAL_30]]);
    await empezar("s1", dia(0), [LATERAL_30], 1);
    await hacer("s1", dia(0), 0, LATERAL, [30, 30, 30]);
    await terminar("s1", dia(0, 19));
    await empezar("s2", dia(2), [puesto], 0);
    await hacer("s2", dia(2), 0, puesto.ejercicioId, [40], { dolor: 5 });
    expect((await elegir("s2", dia(2, 18, 10), 0, LATERAL)).repsMax).toBe(35);
    await hacer("s2", dia(2, 18, 12), 0, LATERAL, segundos);
    expect((await terminar("s2", dia(2, 19)))[LATERAL]).toBe(MISMO);
  }

  it("TST-F6-116 la lateral con objetivo 35 que no llegó como alternativa sigue en 35, no salta a 60 (rutina 30 a 60), al elegirla y al retomar", async () => {
    const EMPUJE_60 = item(EMPUJE, 30, 60);
    await lateralEn35YComoAlternativa(EMPUJE_60, [30, 30, 30]);
    await empezar("s3", dia(4), [EMPUJE_60], 0);
    await hacer("s3", dia(4), 0, EMPUJE, [40], { dolor: 5 });
    const elegida = await elegir("s3", dia(4, 18, 10), 0, LATERAL);
    expect(elegida.repsMax).toBe(35);
    expect(elegida.sugerencia.segMax).toBe(35);
    expect(elegida.repsMin).toBeLessThanOrEqual(35);
    expect(elegida.sugerencia.explicacion).toBe(MISMO);
    await hacer("s3", dia(4, 18, 12), 0, LATERAL, [35], { desde: 1 });
    expect((await serviciosAl("s3", dia(4, 18, 20))).fichas[0]?.repsMax).toBe(35);
  });

  it("TST-F6-116 con la rutina de 30 a 45 tampoco salta a 45, y al llegar a 35 como alternativa no sube (no estaba en el plan)", async () => {
    const EMPUJE_45 = item(EMPUJE, 30, 45);
    await lateralEn35YComoAlternativa(EMPUJE_45, [35, 35, 35]);
    await empezar("s3", dia(4), [EMPUJE_45], 0);
    await hacer("s3", dia(4), 0, EMPUJE, [40], { dolor: 5 });
    expect((await elegir("s3", dia(4, 18, 10), 0, LATERAL)).repsMax).toBe(35);
    expect(await topeAl(dia(6), LATERAL_30)).toBe(35);
  });

  it("TST-F6-116 sin historial propio antes, la lateral hecha como alternativa con 45 de rutina sigue en 45 en un puesto de 60", async () => {
    await conEmpujes();
    const CORTO = item(EMPUJE, 30, 45);
    const LARGO = item(EMPUJE_LARGO, 30, 60);
    await rutinaCon([[CORTO], [LARGO]]);
    // La primera vez es como alternativa el día corto (45 s en la rutina del puesto), sin llegar.
    await empezar("s1", dia(0), [CORTO], 0);
    await hacer("s1", dia(0), 0, EMPUJE, [40], { dolor: 5 });
    expect((await elegir("s1", dia(0, 18, 10), 0, LATERAL)).repsMax).toBe(45);
    await hacer("s1", dia(0, 18, 12), 0, LATERAL, [40, 40, 40]);
    await terminar("s1", dia(0, 19));
    // El día largo (60 s en la rutina): su tope es el que se le mostró, 45, al elegirla y al retomar.
    await empezar("s2", dia(2), [LARGO], 1);
    await hacer("s2", dia(2), 0, EMPUJE_LARGO, [40], { dolor: 5 });
    expect((await elegir("s2", dia(2, 18, 10), 0, LATERAL)).repsMax).toBe(45);
    await hacer("s2", dia(2, 18, 12), 0, LATERAL, [20], { desde: 1 });
    expect((await serviciosAl("s2", dia(2, 18, 20))).fichas[0]?.repsMax).toBe(45);
  });

  it("TST-F6-116 sin historial ninguno, la alternativa usa el tope de la rutina del puesto de hoy (60 s)", async () => {
    await conEmpujes();
    const LARGO = item(EMPUJE_LARGO, 30, 60);
    await rutinaCon([[LARGO]]);
    await empezar("s1", dia(0), [LARGO], 0);
    await hacer("s1", dia(0), 0, EMPUJE_LARGO, [40], { dolor: 5 });
    expect((await elegir("s1", dia(0, 18, 10), 0, LATERAL)).repsMax).toBe(60);
  });

  it("TST-F6-116 la lateral en el plan después de hacerla como alternativa guarda en la foto su tope, 35, no el de la rutina", async () => {
    await lateralEn35YComoAlternativa(item(EMPUJE, 30, 60), [30, 30, 30]);
    vi.setSystemTime(dia(4));
    const e = await conHistoria(db, await leerEntorno(db, dia(4)), [LATERAL]);
    expect(fotoDelPlan(e, entorno, [item(LATERAL, 40, 60)], dia(4))).toEqual([
      { ejercicioId: LATERAL, series: 3, repsMin: 35, repsMax: 35 },
    ]);
  });
});

describe("el mismo ejercicio dos veces en un día: todos sus puestos tienen que llegar (REQ-F6-02, D142)", () => {
  enCadaPaso();
  const DOS = [item(PLANCHA, 30, 45), item(PLANCHA, 30, 45)];

  it("TST-F6-119 el primer puesto llega a 45 y el segundo hace 30: no sube y el texto lo dice", async () => {
    await rutinaCon([[item(PLANCHA, 30, 45)]]);
    const s = await empezar("s1", dia(0), DOS, 0);
    expect(s.fotoPlan.map((f) => f.repsMax)).toEqual([45, 45]);
    await hacer("s1", dia(0), 0, PLANCHA, [45, 45, 45]);
    await hacer("s1", dia(0, 18, 10), 1, PLANCHA, [30, 30, 30]);
    expect((await terminar("s1", dia(0, 19)))[PLANCHA]).toBe(
      "mismo tope: todavía no hiciste las 6 series al tope (45 s) sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
    expect(await topeAl(dia(2), item(PLANCHA, 30, 45))).toBe(45);
  });

  it("TST-F6-119 con los dos puestos en 45 sin dolor sube a 50; con el segundo puesto a medias, no", async () => {
    await rutinaCon([[item(PLANCHA, 30, 45)]]);
    await empezar("s1", dia(0), DOS, 0);
    await hacer("s1", dia(0), 0, PLANCHA, [45, 45, 45]);
    await hacer("s1", dia(0, 18, 10), 1, PLANCHA, [45, 45, 45]);
    expect((await terminar("s1", dia(0, 19)))[PLANCHA]).toBe(
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 6 series, sin dolor de más de 3 ni punzante en ninguna serie de este ejercicio.",
    );
    expect(await topeAl(dia(2), item(PLANCHA, 30, 45))).toBe(50);
    await empezar("s2", dia(2), DOS, 0);
    await hacer("s2", dia(2), 0, PLANCHA, [50, 50, 50]);
    await hacer("s2", dia(2, 18, 10), 1, PLANCHA, [50]);
    await terminar("s2", dia(2, 19));
    expect(await topeAl(dia(4), item(PLANCHA, 30, 45))).toBe(50);
  });
});

describe("el mismo ejercicio como alternativa en dos puestos tiene un solo objetivo (REQ-F6-02, D142)", () => {
  enCadaPaso();

  it("TST-F6-120 la lateral en el puesto de 50 y en el de 20: un solo objetivo, 20, al elegirla, al retomar y en la siguiente", async () => {
    await rutinaCon([[item(PLANCHA, 30, 50), item(OTRA, 10, 20)], [item(LATERAL, 10, 60)]]);
    await empezar("s1", dia(0), [item(PLANCHA, 30, 50), item(OTRA, 10, 20)], 0);
    await hacer("s1", dia(0), 0, PLANCHA, [40], { dolor: 5 });
    const primera = await elegir("s1", dia(0, 18, 5), 0, LATERAL);
    expect(primera.repsMax).toBe(50);
    await hacer("s1", dia(0, 18, 10), 1, OTRA, [15], { dolor: 5 });
    const segunda = await elegir("s1", dia(0, 18, 15), 1, LATERAL);
    expect(segunda.repsMax).toBe(20);
    // La tarjeta del primer puesto pasa a mostrar el mismo objetivo (el menor).
    const fichas = conAlternativa(
      [
        { ...primera, posicion: 0 },
        { ...segunda, posicion: 1 },
      ],
      1,
      segunda,
    );
    expect(fichas.map((f) => f.repsMax)).toEqual([20, 20]);
    expect((await db.sesiones.get("s1"))?.objetivosAlternativa).toEqual([
      { ejercicioId: LATERAL, repsMin: 10, repsMax: 20 },
    ]);
    await hacer("s1", dia(0, 18, 16), 0, LATERAL, [20, 20]);
    await hacer("s1", dia(0, 18, 20), 1, LATERAL, [20, 20], { desde: 2 });
    const retomadas = (await serviciosAl("s1", dia(0, 18, 30))).fichas;
    expect(retomadas.map((f) => [f.ejercicio.id, f.repsMax])).toEqual([
      [LATERAL, 20],
      [LATERAL, 20],
    ]);
    await terminar("s1", dia(0, 19));
    expect(await topeAl(dia(2), item(LATERAL, 10, 60))).toBe(20);
  });

  it("TST-F6-120 en el orden inverso (20 y después 50) el segundo puesto también muestra 20", async () => {
    await rutinaCon([[item(OTRA, 10, 20), item(PLANCHA, 30, 50)]]);
    await empezar("s1", dia(0), [item(OTRA, 10, 20), item(PLANCHA, 30, 50)], 0);
    await hacer("s1", dia(0), 0, OTRA, [15], { dolor: 5 });
    expect((await elegir("s1", dia(0, 18, 5), 0, LATERAL)).repsMax).toBe(20);
    await hacer("s1", dia(0, 18, 10), 1, PLANCHA, [40], { dolor: 5 });
    expect((await elegir("s1", dia(0, 18, 15), 1, LATERAL)).repsMax).toBe(20);
  });

  it("TST-F6-120 si el ejercicio ya está en el plan del día, la alternativa no muestra más que su tope de la foto", async () => {
    await rutinaCon([[item(PLANCHA, 30, 60), item(LATERAL, 10, 25)]]);
    await empezar("s1", dia(0), [item(PLANCHA, 30, 60), item(LATERAL, 10, 25)], 0);
    await hacer("s1", dia(0), 0, PLANCHA, [40], { dolor: 5 });
    expect((await elegir("s1", dia(0, 18, 5), 0, LATERAL)).repsMax).toBe(25);
    await hacer("s1", dia(0, 18, 6), 0, LATERAL, [25, 25, 25]);
    await hacer("s1", dia(0, 18, 10), 1, LATERAL, [25, 25, 25]);
    // Hecha también como alternativa: no sube aunque el puesto del plan haya llegado.
    expect((await terminar("s1", dia(0, 19)))[LATERAL]).toBe(
      "mismo tope: en tu última sesión también hiciste este ejercicio como alternativa en otro puesto, y una sesión así no sube el tope.",
    );
    expect(await topeAl(dia(2), item(LATERAL, 10, 25))).toBe(25);
  });
});

describe("el detalle del día en el plan muestra el tope vigente (REQ-F5-01, D142)", () => {
  it("TST-F5-134 tras 3 × 45 s sin dolor, 'Ver la sesión' dice '3 × 30 a 50', lo mismo que la previa y la tarjeta", async () => {
    await rutinaDeHoy();
    await sesionTerminada("vie", Date.now() - 3 * DIA_MS, { ...DEL_PLAN }, [45, 45, 45]);
    const estado: EstadoInicio = {
      aviso: null,
      perfil,
      aptitudes: [{ id: "apt-1", fecha: Date.now(), respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
      respondidas: [],
      recomendacionVista: null,
    };
    render(<PlanRuta base={base} estado={estado} avisos={null} />);
    const hoy = await screen.findByRole("region", { name: /Sesión de hoy/ });
    expect(await within(hoy).findByText("3 × 30 a 50")).toBeInTheDocument();
    expect(within(hoy).queryByText("3 × 30 a 45")).not.toBeInTheDocument();
  });
});

describe("la garantía única: ningún tope pasa del último objetivo mostrado + 5 s (REQ-F6-02, D142)", () => {
  // `[SUPUESTO D142]` cada sesión guarda el objetivo mostrado de cada ejercicio por segundos (la foto, y lo elegido como
  // alternativa), aunque no haga series; la sugerencia nunca pasa de ese objetivo + 5 s (+0 si esa sesión no dejaba
  // subir), venga de donde venga.
  enCadaPaso();

  for (const [propio, otro] of [
    [40, 20],
    [45, 15],
    [55, 25],
  ] as const) {
    it(`TST-F6-121 la plancha como alternativa en el puesto de ${otro} s con su puesto salteado: la siguiente arranca en ${otro}, no en ${propio}`, async () => {
      await conEmpujes();
      const PROPIO = item(PLANCHA, 10, propio);
      const OTRO = item(EMPUJE, 10, otro);
      await rutinaCon([[PROPIO, OTRO]]);
      await empezar("s1", dia(0), [PROPIO, OTRO], 0);
      await hacer("s1", dia(0), 1, EMPUJE, [otro], { dolor: 5 });
      expect((await elegir("s1", dia(0, 18, 10), 1, PLANCHA)).repsMax).toBe(otro);
      await hacer("s1", dia(0, 18, 12), 1, PLANCHA, [otro, otro, otro]);
      expect((await terminar("s1", dia(0, 19)))[PLANCHA]).toBe(
        "mismo tope: en tu última sesión también hiciste este ejercicio como alternativa en otro puesto, y una sesión así no sube el tope.",
      );
      // Sin la garantía, la sesión no daba la base (su puesto quedó sin series) y la siguiente volvía al tope de la rutina.
      expect(await topeAl(dia(2), PROPIO)).toBe(otro);
      await empezar("s2", dia(2), [PROPIO, OTRO], 0);
      await hacer("s2", dia(2), 1, EMPUJE, [otro], { dolor: 5 });
      expect((await elegir("s2", dia(2, 18, 10), 1, PLANCHA)).repsMax).toBe(otro);
    });
  }

  it("TST-F6-121 lo mismo sin ninguna serie de la plancha, con dolor 3 en ella o en una sesión de descarga: la siguiente arranca en 20", async () => {
    await conEmpujes();
    const PROPIO = item(PLANCHA, 10, 40);
    const OTRO = item(EMPUJE, 10, 20);
    const casos: { nombre: string; series: number[]; dolor?: number; descarga?: boolean }[] = [
      { nombre: "sin series", series: [] },
      { nombre: "dolor 3", series: [20, 20, 20], dolor: 3 },
      { nombre: "descarga", series: [20, 20], descarga: true },
    ];
    for (const [k, caso] of casos.entries()) {
      await db.sesiones.clear();
      await db.series.clear();
      await db.versionesRutina.clear();
      await rutinaCon([[PROPIO, OTRO]]);
      const inicio = dia(10 * k);
      await empezar("s1", inicio, [PROPIO, OTRO], 0);
      if (caso.descarga === true) await db.sesiones.update("s1", { descarga: true });
      await hacer("s1", inicio, 1, EMPUJE, [20], { dolor: 5 });
      expect((await elegir("s1", inicio + 10 * 60_000, 1, PLANCHA)).repsMax).toBe(20);
      if (caso.series.length > 0)
        await hacer("s1", inicio + 12 * 60_000, 1, PLANCHA, caso.series, { dolor: caso.dolor ?? 0 });
      await terminar("s1", inicio + 60 * 60_000);
      expect([caso.nombre, await topeAl(inicio + 2 * 86_400_000, PROPIO)]).toEqual([caso.nombre, 20]);
    }
  });

  it("TST-F6-122 una sesión vieja sin objetivo guardado, retomada: muestra 35 y la siguiente no pasa de lo hecho (35), no 60", async () => {
    await conEmpujes();
    const EMPUJE_60 = item(EMPUJE, 30, 60);
    const LATERAL_30 = item(LATERAL, 20, 30);
    await rutinaCon([[EMPUJE_60], [LATERAL_30]]);
    await empezar("s1", dia(0), [LATERAL_30], 1);
    await hacer("s1", dia(0), 0, LATERAL, [30, 30, 30]);
    await terminar("s1", dia(0, 19));
    await empezar("s2", dia(2), [EMPUJE_60], 0);
    await hacer("s2", dia(2), 0, EMPUJE, [40], { dolor: 5 });
    // La lateral se eligió antes de la actualización: hay una serie suya en el puesto, sin objetivo guardado.
    await hacer("s2", dia(2, 18, 10), 0, LATERAL, [35]);
    expect((await db.sesiones.get("s2"))?.objetivosAlternativa).toBeUndefined();
    const retomada = (await serviciosAl("s2", dia(2, 18, 20))).fichas[0];
    expect([retomada?.ejercicio.id, retomada?.repsMax]).toEqual([LATERAL, 35]);
    await hacer("s2", dia(2, 18, 20), 0, LATERAL, [35, 30], { desde: 2 });
    await terminar("s2", dia(2, 19));
    // Sin dato, la cota usa lo que hay: el máximo hecho en esa sesión (35). Antes, el tope de la rutina del puesto (60).
    expect(await topeAl(dia(4), item(LATERAL, 20, 60))).toBe(35);
    await empezar("s3", dia(4), [EMPUJE_60], 0);
    await hacer("s3", dia(4), 0, EMPUJE, [40], { dolor: 5 });
    const elegida = await elegir("s3", dia(4, 18, 10), 0, LATERAL);
    expect(elegida.repsMax).toBe(35);
    expect(elegida.sugerencia.explicacion).toBe(
      "mismo tope: la última sesión no tenía este ejercicio en el plan, así que no se sube.",
    );
  });

  it("TST-F6-123 con un tope de rutina de más de 100 s la alternativa se elige y su objetivo (120 s) queda guardado", async () => {
    await conEmpujes();
    const LARGO = item(EMPUJE_LARGO, 60, 120);
    await rutinaCon([[LARGO]]);
    await empezar("s1", dia(0), [LARGO], 0);
    await hacer("s1", dia(0), 0, EMPUJE_LARGO, [90], { dolor: 5 });
    const elegida = await elegir("s1", dia(0, 18, 10), 0, LATERAL);
    expect(elegida.repsMax).toBe(120);
    expect((await db.sesiones.get("s1"))?.objetivosAlternativa).toEqual([
      { ejercicioId: LATERAL, repsMin: 60, repsMax: 120 },
    ]);
  });

  it("TST-F6-124 una alternativa por kg o reps en un puesto por segundos usa el rango de la rutina del puesto (40 a 50), como main", async () => {
    await rutinaCon([[item(PLANCHA, 20, 30)], [item(PLANCHA, 40, 50)]]);
    await empezar("s1", dia(0), [item(PLANCHA, 20, 30)], 0);
    await hacer("s1", dia(0), 0, PLANCHA, [30, 30, 30]);
    await terminar("s1", dia(0, 19));
    const s2 = await empezar("s2", dia(2), [item(PLANCHA, 40, 50)], 1);
    // La foto de la plancha bajó a 35 a 35 (un tope por ejercicio): la alternativa no lo hereda.
    expect(s2.fotoPlan[0]).toMatchObject({ repsMin: 35, repsMax: 35 });
    await hacer("s2", dia(2), 0, PLANCHA, [30], { dolor: 5 });
    for (const id of ["EJ-001", "EJ-029"]) {
      const f = await elegir("s2", dia(2, 18, 10), 0, id);
      expect([id, f.repsMin, f.repsMax]).toEqual([id, 40, 50]);
    }
    // Al retomar con la alternativa ya empezada, lo mismo.
    await db.series.put({
      id: idDeSerie("s2", 0, "EJ-029", 1),
      sesionId: "s2",
      ejercicioId: "EJ-029",
      diaLogico: s2.diaLogico,
      carga: 0,
      cargaIngresada: 0,
      unidad: "kg",
      reps: 45,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: dia(2, 18, 12),
    });
    const retomada = (await serviciosAl("s2", dia(2, 18, 20))).fichas[0];
    expect([retomada?.ejercicio.id, retomada?.repsMin, retomada?.repsMax]).toEqual(["EJ-029", 40, 50]);
  });

  it("TST-F6-120 al retomar, el puesto del plan con el mismo ejercicio que la alternativa baja al objetivo guardado (20), no queda en 25", async () => {
    const DIA = [item(PLANCHA, 30, 60), item(LATERAL, 10, 20)];
    await rutinaCon([DIA]);
    await empezar("s1", dia(0), DIA, 0);
    await hacer("s1", dia(0), 1, LATERAL, [20, 20, 20]);
    await terminar("s1", dia(0, 19));
    const s2 = await empezar("s2", dia(2), DIA, 0);
    expect(s2.fotoPlan[1]?.repsMax).toBe(25);
    // La plancha se corta con dolor 5 (freno del patrón): la lateral como alternativa se muestra en 20, no sube.
    await hacer("s2", dia(2), 0, PLANCHA, [40], { dolor: 5 });
    expect((await elegir("s2", dia(2, 18, 10), 0, LATERAL)).repsMax).toBe(20);
    await hacer("s2", dia(2, 18, 12), 0, LATERAL, [20]);
    const retomadas = (await serviciosAl("s2", dia(2, 18, 20))).fichas;
    expect(retomadas.map((f) => [f.ejercicio.id, f.repsMax])).toEqual([
      [LATERAL, 20],
      [LATERAL, 20],
    ]);
  });

  it("TST-F6-125 una plancha sin historial como alternativa de un ejercicio por reps (8 a 12) usa su rango por segundos, no 12 s", async () => {
    const REPS = item("EJ-029", 8, 12);
    await rutinaCon([[REPS]]);
    await empezar("s1", dia(0), [REPS], 0);
    // Sin la plancha en la rutina: el rango por defecto de los ejercicios por segundos (20 a 45 s).
    const sola = await elegir("s1", dia(0, 18, 10), 0, LATERAL);
    expect([sola.repsMin, sola.repsMax]).toEqual([20, 45]);
    expect((await db.sesiones.get("s1"))?.objetivosAlternativa).toEqual([
      { ejercicioId: LATERAL, repsMin: 20, repsMax: 45 },
    ]);
    // Con la lateral en otro día de la rutina (25 a 30 s): su rango de la rutina.
    await db.sesiones.clear();
    await db.versionesRutina.clear();
    await rutinaCon([[REPS], [item(LATERAL, 25, 30)]]);
    await empezar("s2", dia(2), [REPS], 0);
    const enLaRutina = await elegir("s2", dia(2, 18, 10), 0, LATERAL);
    expect([enLaRutina.repsMin, enLaRutina.repsMax]).toEqual([25, 30]);
  });
});

describe("el detalle del día con la sesión de hoy muestra el objetivo de esa sesión (REQ-F5-01, D142)", () => {
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil,
    aptitudes: [{ id: "apt-1", fecha: Date.now(), respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });
  /** La sesión de hoy con la foto en 50 s (la cadena subió de 45), empezada hace 10 minutos. */
  async function hoyEn50(estadoSesion: "en curso" | "completa", segundos: number[], dolor = 0) {
    await rutinaDeHoy();
    await sesionTerminada("vie", Date.now() - 3 * DIA_MS, { ...DEL_PLAN }, [45, 45, 45]);
    const inicio = Date.now() - 10 * 60_000;
    await sesionTerminada("hoy", inicio, { ...DEL_PLAN, repsMax: 50 }, segundos, dolor);
    if (estadoSesion === "en curso") await db.sesiones.update("hoy", { estado: "en curso", fin: null });
  }
  async function detalle() {
    render(<PlanRuta base={base} estado={estado()} avisos={null} />);
    return screen.findByRole("region", { name: /Sesión de hoy/ });
  }

  it("TST-F5-135 con la sesión de hoy terminada (3 × 50 s sin dolor) dice '3 × 30 a 50', no el 55 de la sesión siguiente", async () => {
    await hoyEn50("completa", [50, 50, 50]);
    const hoy = await detalle();
    expect(await within(hoy).findByText("3 × 30 a 50")).toBeInTheDocument();
    expect(within(hoy).queryByText("3 × 30 a 55")).not.toBeInTheDocument();
  });

  it("TST-F5-135 con la sesión de hoy en curso y dolor 5 en la plancha (freno) dice '3 × 30 a 50', su foto, no 45", async () => {
    await hoyEn50("en curso", [40], 5);
    // `sesionTerminada` pone el dolor en la segunda serie: con una sola, se la pone a mano.
    await db.series.update(idDeSerie("hoy", 0, PLANCHA, 1), { dolor: 5 });
    const hoy = await detalle();
    expect(await within(hoy).findByText("3 × 30 a 50")).toBeInTheDocument();
    expect(within(hoy).queryByText("3 × 30 a 45")).not.toBeInTheDocument();
  });
});

describe("la alternativa por segundos sin historial no pasa de su propio tope en la rutina (REQ-F6-02, D142)", () => {
  // `[SUPUESTO D142]` (TST-F6-126): un ejercicio por segundos sin historial elegido como alternativa toma el menor entre el
  // tope del puesto que reemplaza y su propio tope en la rutina; su propio puesto nunca hereda más que lo que permite la
  // regla desde su propio rango. Antes, la lateral en el puesto de 133 s mostraba 133 y el día B decía "20 a 133".
  enCadaPaso();
  const LARGO_133 = item(EMPUJE_LARGO, 30, 133);
  const LATERAL_40 = item(LATERAL, 20, 40);
  const estado = (): EstadoInicio => ({
    aviso: null,
    perfil,
    aptitudes: [{ id: "apt-1", fecha: Date.now(), respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
    respondidas: [],
    recomendacionVista: null,
  });

  /** Día A el jueves (el isométrico largo, 30 a 133 s) y día B el sábado (la lateral, 20 a 40 s): `dia(0)` y `dia(2)`. */
  async function rutinaAyB() {
    await conEmpujes();
    await guardarRutina(db, base.generacion, {
      rutina: { id: "r1", nombre: "Core", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: [
        { nombre: "Día A", ejercicios: [LARGO_133] },
        { nombre: "Día B", ejercicios: [LATERAL_40] },
      ],
      diasSemana: [new Date(dia(0)).getDay(), new Date(dia(2)).getDay()],
      ahora: dia(-40),
    });
  }

  /** El día B: la foto que guarda "Empezar", la previa, la tarjeta y el detalle del día de la lateral dicen 20 a 40. */
  async function diaBEn40() {
    expect(await topeAl(dia(2), LATERAL_40)).toBe(40);
    vi.setSystemTime(dia(2));
    render(<SesionRuta base={base} estado={estado()} />);
    const empezarB = await screen.findByRole("button", { name: "Empezar" });
    const linea = screen
      .getAllByRole("listitem")
      .find((li) => li.querySelector(".fila-ejercicio-nombre")?.textContent === "Mi plancha lateral");
    expect(linea).toHaveTextContent("Mi plancha lateral · 3 × 20 a 40");
    expect(screen.queryByText(/20 a 133/)).not.toBeInTheDocument();
    fireEvent.click(empezarB);
    await screen.findByRole("heading", { name: "Sesión de fuerza" });
    const saltear = screen.queryByRole("button", { name: "Saltear el calentamiento" });
    if (saltear !== null) fireEvent.click(saltear);
    expect(
      await screen.findByRole("heading", { level: 2, name: /^Mi plancha lateral · 3 × 20 a 40$/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("Objetivo de hoy: llegar a 40 s en cada serie, sin dolor.")).toBeInTheDocument();
    const nueva = (await db.sesiones.toArray()).find((x) => x.estado === "en curso");
    expect(nueva?.fotoPlan).toEqual([{ ejercicioId: LATERAL, series: 3, repsMin: 20, repsMax: 40 }]);
  }

  it("TST-F6-126 el día A la lateral sin historial en el puesto de 133 s muestra 40 (su tope en la rutina), no 133, y el día B dice 20 a 40", async () => {
    await rutinaAyB();
    await empezar("s1", dia(0), [LARGO_133], 0);
    await hacer("s1", dia(0), 0, EMPUJE_LARGO, [60], { dolor: 6 });
    const elegida = await elegir("s1", dia(0, 18, 10), 0, LATERAL);
    expect(elegida.repsMax).toBe(40);
    expect(elegida.sugerencia.segMax).toBe(40);
    expect((await db.sesiones.get("s1"))?.objetivosAlternativa).toEqual([
      { ejercicioId: LATERAL, repsMin: 30, repsMax: 40 },
    ]);
    await hacer("s1", dia(0, 18, 12), 0, LATERAL, [40, 40, 40]);
    // Al retomar sigue en 40.
    expect((await serviciosAl("s1", dia(0, 18, 20))).fichas[0]?.repsMax).toBe(40);
    await terminar("s1", dia(0, 19));
    await diaBEn40();
  });

  it("TST-F6-126 con el objetivo de 133 s ya guardado (antes del arreglo), el día B igual dice 20 a 40, no 20 a 133", async () => {
    await rutinaAyB();
    await empezar("s1", dia(0), [LARGO_133], 0);
    await hacer("s1", dia(0), 0, EMPUJE_LARGO, [60], { dolor: 6 });
    await db.sesiones.update("s1", { objetivosAlternativa: [{ ejercicioId: LATERAL, repsMin: 30, repsMax: 133 }] });
    await hacer("s1", dia(0, 18, 12), 0, LATERAL, [60, 60, 60]);
    await terminar("s1", dia(0, 19));
    await diaBEn40();
  });

  it("TST-F6-126 la lateral que no está en la rutina sigue con el tope del puesto que reemplaza (133 s)", async () => {
    await conEmpujes();
    await rutinaCon([[LARGO_133]]);
    await empezar("s1", dia(0), [LARGO_133], 0);
    await hacer("s1", dia(0), 0, EMPUJE_LARGO, [60], { dolor: 6 });
    expect((await elegir("s1", dia(0, 18, 10), 0, LATERAL)).repsMax).toBe(133);
  });
});

describe("con kg o reps, la foto y la alternativa dan lo mismo que main (REQ-F6-02, D142)", () => {
  enCadaPaso();
  const POR_SEGUNDOS = [PLANCHA, LATERAL, OTRA];
  const KG_O_REPS = ["EJ-001", "EJ-002", "EJ-029"];
  /** Main antes de D142, sin cambios: la foto copia el rango de cada ítem del día (`empezar` de `rutasSesion`). */
  const fotoMain = (items: readonly Item[]): EjercicioPlanificado[] =>
    items.map((it) => ({ ejercicioId: it.ejercicioId, series: it.series, repsMin: it.repsMin, repsMax: it.repsMax }));
  /** Main antes de D142, sin cambios: la alternativa toma el rango de la foto del puesto, 8 a 12 sin foto (`fichaDe`). */
  const alternativaMain = (foto: readonly EjercicioPlanificado[], posicion: number) => ({
    repsMin: foto[posicion]?.repsMin ?? 8,
    repsMax: foto[posicion]?.repsMax ?? 12,
  });
  const cuenta = { comparadas: 0, enPuestoPorSegundos: 0, conFotoBajada: 0, retomadas: 0 };

  it.each(Array.from({ length: 12 }, (_, i) => i))(
    "TST-F6-124 diferencial %i: con historial por segundos al azar, la foto de cada ejercicio por kg o reps y la alternativa por kg o reps en cada puesto (al elegirla y al retomar) dan lo de main",
    async (caso) => {
      let semilla = 2024 + caso * 7919;
      const azar = () => {
        semilla = (semilla * 1_103_515_245 + 12_345) % 2_147_483_648;
        return semilla / 2_147_483_648;
      };
      const entre = (a: number, b: number) => a + Math.floor(azar() * (b - a + 1));
      const uno = <T,>(xs: readonly T[]): T => xs[Math.floor(azar() * xs.length)] as T;
      const dias: Item[][] = [0, 1].map(() =>
        Array.from({ length: entre(2, 4) }, () => {
          if (azar() < 0.6) {
            const min = entre(10, 40);
            return item(uno(POR_SEGUNDOS), min, min + 5 * entre(1, 4));
          }
          const min = entre(5, 10);
          return item(uno(KG_O_REPS), min, min + entre(2, 6));
        }),
      );
      await rutinaCon(dias);
      for (let k = 0; k < 6; k++) {
        const d = entre(0, 1);
        const items = dias[d] ?? [];
        const t = dia(2 * k, 18, entre(0, 30));
        const sid = `s${k}`;
        const sesion = await empezar(sid, t, items, d);
        const main = fotoMain(items);
        items.forEach((it, i) => {
          if (KG_O_REPS.includes(it.ejercicioId)) expect(sesion.fotoPlan[i]).toEqual(main[i]);
          else if (sesion.fotoPlan[i]?.repsMin !== it.repsMin || sesion.fotoPlan[i]?.repsMax !== it.repsMax)
            cuenta.conFotoBajada++;
        });
        // Cada puesto con una alternativa por kg o reps: lo mismo que main (al elegirla).
        for (let p = 0; p < items.length; p++) {
          const alt = uno(KG_O_REPS);
          const f = await elegir(sid, t + 5 * 60_000, p, alt);
          expect([p, alt, f.repsMin, f.repsMax]).toEqual([p, alt, ...Object.values(alternativaMain(main, p))]);
          cuenta.comparadas++;
          if (POR_SEGUNDOS.includes(items[p]?.ejercicioId ?? "")) cuenta.enPuestoPorSegundos++;
        }
        // Un puesto queda con la alternativa por kg o reps ya empezada; los demás por segundos, al tope o cerca.
        const conAlt = entre(0, items.length - 1);
        const alt = uno(KG_O_REPS);
        await db.series.put({
          id: idDeSerie(sid, conAlt, alt, 1),
          sesionId: sid,
          ejercicioId: alt,
          diaLogico: sesion.diaLogico,
          carga: 2000,
          cargaIngresada: 20,
          unidad: "kg",
          reps: 8,
          segundos: null,
          rir: 2,
          calentamiento: false,
          dolor: 0,
          punzante: false,
          zonaDolor: null,
          confirmadaEn: t + 10 * 60_000,
        });
        for (let p = 0; p < items.length; p++) {
          const it = items[p];
          if (p === conAlt || it === undefined || !POR_SEGUNDOS.includes(it.ejercicioId) || azar() < 0.2) continue;
          const tope = sesion.fotoPlan[p]?.repsMax ?? it.repsMax;
          await hacer(
            sid,
            t + (20 + 5 * p) * 60_000,
            p,
            it.ejercicioId,
            [0, 1, 2].map(() => (azar() < 0.8 ? tope : tope - entre(1, 5))),
          );
        }
        // Al retomar, la ficha de la alternativa sigue en lo de main.
        const retomada = (await serviciosAl(sid, t + 50 * 60_000)).fichas.find((x) => x.posicion === conAlt);
        expect([retomada?.ejercicio.id, retomada?.repsMin, retomada?.repsMax]).toEqual([
          alt,
          ...Object.values(alternativaMain(main, conAlt)),
        ]);
        cuenta.retomadas++;
        await terminar(sid, t + 60 * 60_000);
      }
    },
  );

  it("TST-F6-124 el diferencial no es trivial: compara puestos por segundos con la foto bajada por el historial", () => {
    expect(cuenta.comparadas).toBeGreaterThan(150);
    expect(cuenta.enPuestoPorSegundos).toBeGreaterThan(80);
    expect(cuenta.conFotoBajada).toBeGreaterThan(20);
    expect(cuenta.retomadas).toBe(72);
  });
});
