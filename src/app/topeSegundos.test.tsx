// REQ-F6-02 · REQ-F5-01 · TST-F6-110 · TST-F5-132 · TST-F5-133 · TASK-D3-18
// REQ-F6-02 · TST-F6-112 · TST-F6-113 · TST-F6-114 · TST-F6-116 · TASK-D3-18
// D142 `[SUPUESTO D142]` de punta a punta, con la base de verdad: el tope vigente de un ejercicio por segundos queda en la
// foto del plan al empezar la sesión (`fotoDelPlan`, la que usa "Empezar"). El texto "el tope del rango sube de X a Y s"
// del resumen es lo que usa la sesión siguiente, la cadena avanza 45 → 50 → 55 → 60 → variante de a una subida por sesión
// que cumple, las bajadas bajan ese tope vigente, y la tarjeta muestra el objetivo sin precargarlo en la primera serie.
// La alternativa por dolor no hereda el tope subido del ejercicio cortado (TST-F6-113), y una sesión de descarga entre
// medio deja el tope donde estaba aunque el resumen anterior haya dicho que subía (TST-F6-112, como con kg en main).
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { Candado } from "../data/candado";
import type { EstadoInicio } from "../data/inicio";
import { guardarRutina } from "../data/rutinas";
import { idDeSerie } from "../data/series";
import { diaLogico, HORA_DE_CORTE, semanaDe } from "../domain/tiempo";
import type { EjercicioPlanificado, Serie, Sesion } from "../domain/tipos";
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
  avisoAceptado: { version: "1", fecha: Date.now() },
  edad: 30,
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

/** Una serie de trabajo de `ejercicioId` en el puesto 0 de la sesión `sesionId`, sin RIR. */
const serieDe = (
  sesionId: string,
  inicio: number,
  ejercicioId: string,
  numero: number,
  seg: number,
  dolor = 0,
): Serie => ({
  id: idDeSerie(sesionId, 0, ejercicioId, numero),
  sesionId,
  ejercicioId,
  diaLogico: diaLogico(inicio),
  carga: 0,
  cargaIngresada: 0,
  unidad: "kg",
  reps: null,
  segundos: seg,
  rir: null,
  calentamiento: false,
  dolor,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: inicio + numero * 60_000,
});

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
      { hechos: null, dolor: 2, sube: false }, // 55: llega con dolor
      { hechos: null, sube: true }, // 55 → 60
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
          `el tope del rango sube de ${foto.repsMax} a ${siguiente.repsMax} s porque llegaste a ${foto.repsMax} s en las 3 series, sin dolor en ninguna serie de este ejercicio.`,
        );
      } else {
        expect(siguiente.repsMax).toBe(foto.repsMax);
      }
      // El mínimo del rango sigue siendo el del plan.
      expect(siguiente.repsMin).toBe(30);
      foto = siguiente;
    }
    expect(topes).toEqual([45, 50, 50, 55, 55, 60]);
    const ultimo = await resumenAl(inicio(5) + 3_600_000, { ...DEL_PLAN, repsMax: 60 });
    expect(ultimo.variante?.criterio).toBe("mas-dificil");
    expect(ultimo.explicacion).toBe(
      "llegaste al tope de 60 s en las 3 series, sin dolor en ninguna serie de este ejercicio: es el máximo (60 s), así que probá una variante más difícil del mismo patrón.",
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
    const linea = screen.getAllByRole("listitem").find((li) => li.textContent?.startsWith("Mi plancha"));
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

describe("una descarga entre medio deja el tope donde estaba (REQ-F6-02, D142)", () => {
  it("TST-F6-112 normal que llega al tope → descarga → normal: el resumen dijo 'sube de 45 a 50 s' y la siguiente a la descarga sigue en 45", async () => {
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
      "el tope del rango sube de 45 a 50 s porque llegaste a 45 s en las 3 series, sin dolor en ninguna serie de este ejercicio.",
    );
    // Descarga: no sube (REQ-F6-17), así que su foto queda en 45 y no en los 50 que anunció el resumen.
    const f2 = await fotoAl(t2);
    expect(f2.repsMax).toBe(45);
    const descarga = { ...f2, series: 2 };
    await sesionTerminada("descarga", t2, descarga, [45, 45], 0, true);
    const r2 = await resumenAl(t2 + 3_600_000, descarga);
    expect(r2.regla).toBe("descarga");
    expect(r2.explicacion).toBe("mismo tope: es tu semana de descarga, con la mitad de las series.");
    // Después de la descarga: la última sesión es la de descarga, que nunca habilita una subida (como con kg en main).
    const f3 = await fotoAl(t3);
    expect(f3.repsMax).toBe(45);
    const r3 = await resumenAl(t3, f3);
    expect(r3.explicacion).toBe(
      "mismo tope: la última sesión fue de descarga, y una sesión de descarga no sube la carga.",
    );
    // La cadena sigue desde ahí: la normal que llega a 45 sin dolor sube a 50.
    await sesionTerminada("normal-3", t3, f3, [45, 45, 45]);
    expect((await fotoAl(Date.now())).repsMax).toBe(50);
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
      candado: {} as Candado,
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
    const fichas = [{ id: "EJ-001", paso: 250 }] as unknown as Parameters<typeof rangoDeAlternativa>[0]["fichas"];
    const foto: EjercicioPlanificado = { ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10 };
    expect(rangoDeAlternativa({ fichas }, null, { fotoPlan: [foto], diaDeRutina: 0 }, 0)).toEqual({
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

describe("la alternativa por segundos sigue su propia cadena aunque su última sesión haya sido como alternativa (REQ-F6-02, D142)", () => {
  const EN_60: EjercicioPlanificado = { ejercicioId: PLANCHA, series: 3, repsMin: 30, repsMax: 60 };

  /** La plancha con 30 a 45 s el día 0 y 30 a 60 s el día 1 (una sola versión de rutina). */
  async function rutinaConDosTopes() {
    await guardarRutina(db, base.generacion, {
      rutina: { id: "r1", nombre: "Core", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: [
        { nombre: "Corto", ejercicios: [DEL_PLAN] },
        { nombre: "Largo", ejercicios: [{ ...DEL_PLAN, repsMax: 60 }] },
      ],
      diasSemana: [1, 4],
      ahora: Date.now() - 60 * DIA_MS,
    });
  }

  /** Una sesión terminada donde la plancha (`foto`) se cortó y la lateral se hizo en su puesto, con esos segundos. */
  async function conLateralEnLugarDeLaPlancha(
    id: string,
    inicio: number,
    foto: EjercicioPlanificado,
    segundos: number[],
    diaDeRutina: number,
  ) {
    await sesionTerminada(id, inicio, foto, [], 0, false, diaDeRutina);
    await db.series.bulkPut(segundos.map((seg, i) => serieDe(id, inicio, LATERAL, i + 1, seg)));
  }

  /** La sesión en curso de hoy con la plancha en la foto, el día `diaDeRutina`. */
  async function enCursoHoy(foto: EjercicioPlanificado, diaDeRutina: number): Promise<Sesion> {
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
      diaDeRutina,
      fotoPlan: [foto],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    };
    await db.sesiones.put(sesion);
    return sesion;
  }

  /** La ficha de la lateral al elegirla y al retomar la sesión con una serie suya ya hecha. */
  async function alElegirYAlRetomar(sesion: Sesion) {
    const e = await conHistoria(db, await leerEntorno(db, Date.now()), [PLANCHA, LATERAL]);
    const lateral = e.fichas.find((f) => f.id === LATERAL);
    if (lateral === undefined) throw new Error("sin lateral");
    const { items } = fichasDeSesion(e, entorno, sesion, [], Date.now());
    const elegida = await crearServiciosSesion({
      base: { db, generacion: base.generacion },
      candado: {} as Candado,
      entorno,
      sesion,
      plan: items,
      ejercicios: e.fichas,
      alDeclarar: async () => undefined,
    }).fichaDe(0, lateral);
    const hecha = serieDe(sesion.id, sesion.inicio, LATERAL, 1, 20);
    const retomada = fichasDeSesion(e, entorno, sesion, [hecha], Date.now()).fichas[0];
    return { elegida, retomada };
  }

  it("TST-F6-116 la lateral con objetivo 35 que no llegó como alternativa sigue en 35, no salta a 60 (rutina 30 a 60)", async () => {
    await rutinaConDosTopes();
    // En el plan: 3 × 30 s sin dolor con 20 a 30 → 35. Después, como alternativa, 3 × 30 s (no llega a 35).
    await sesionTerminada(
      "lat",
      Date.now() - 6 * DIA_MS,
      { ejercicioId: LATERAL, series: 3, repsMin: 20, repsMax: 30 },
      [30, 30, 30],
    );
    await conLateralEnLugarDeLaPlancha("alt", Date.now() - 3 * DIA_MS, EN_60, [30, 30, 30], 1);
    const { elegida, retomada } = await alElegirYAlRetomar(await enCursoHoy(EN_60, 1));
    for (const f of [elegida, retomada]) {
      expect(f?.ejercicio.id).toBe(LATERAL);
      expect(f?.repsMax).toBe(35);
      expect(f?.sugerencia.segMax).toBe(35);
      expect(f?.repsMin).toBeLessThanOrEqual(35);
      expect(f?.sugerencia.explicacion).toBe(
        "mismo tope: la última sesión no tenía este ejercicio en el plan, así que no se sube.",
      );
    }
  });

  it("TST-F6-116 con la rutina de 30 a 45 tampoco salta a 45, y al llegar a 35 como alternativa no sube (no estaba en el plan)", async () => {
    await rutinaDeHoy();
    await sesionTerminada(
      "lat",
      Date.now() - 6 * DIA_MS,
      { ejercicioId: LATERAL, series: 3, repsMin: 20, repsMax: 30 },
      [30, 30, 30],
    );
    await conLateralEnLugarDeLaPlancha("alt", Date.now() - 3 * DIA_MS, EN_60, [35, 35, 35], 0);
    const { elegida, retomada } = await alElegirYAlRetomar(await enCursoHoy(EN_60, 0));
    expect(elegida.repsMax).toBe(35);
    expect(retomada?.repsMax).toBe(35);
  });

  it("TST-F6-116 sin historial propio antes, la lateral hecha como alternativa con 45 de rutina sigue en 45 en un puesto de 60", async () => {
    await rutinaConDosTopes();
    // La primera vez fue como alternativa el día corto (tope de la rutina del puesto: 45 s), sin llegar.
    await conLateralEnLugarDeLaPlancha("alt", Date.now() - 3 * DIA_MS, { ...EN_60, repsMax: 50 }, [40, 40, 40], 0);
    // Hoy, el día largo (60 s en la rutina): su tope es el de su cadena, 45, no 60.
    const { elegida, retomada } = await alElegirYAlRetomar(await enCursoHoy(EN_60, 1));
    expect(elegida.repsMax).toBe(45);
    expect(retomada?.repsMax).toBe(45);
    // Sin historial ninguno, el tope de la rutina del puesto de hoy (60 s), como antes.
    await db.series.clear();
    await db.sesiones.where("id").equals("alt").delete();
    expect((await alElegirYAlRetomar(await enCursoHoy(EN_60, 1))).elegida.repsMax).toBe(60);
  });

  it("TST-F6-116 la lateral en el plan después de hacerla como alternativa guarda en la foto su tope, 35, no el de la rutina", async () => {
    await rutinaDeHoy();
    await sesionTerminada(
      "lat",
      Date.now() - 6 * DIA_MS,
      { ejercicioId: LATERAL, series: 3, repsMin: 20, repsMax: 30 },
      [30, 30, 30],
    );
    await conLateralEnLugarDeLaPlancha("alt", Date.now() - 3 * DIA_MS, EN_60, [30, 30, 30], 0);
    const e = await conHistoria(db, await leerEntorno(db, Date.now()), [LATERAL]);
    const [foto] = fotoDelPlan(
      e,
      entorno,
      [{ ejercicioId: LATERAL, series: 3, repsMin: 40, repsMax: 60, descansoSeg: 60 }],
      Date.now(),
    );
    expect(foto).toEqual({ ejercicioId: LATERAL, series: 3, repsMin: 35, repsMax: 35 });
  });
});
