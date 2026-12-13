// REQ-F6-02 · REQ-F5-01 · TST-F6-110 · TST-F5-132 · TASK-D3-18
// D142 `[SUPUESTO D142]` de punta a punta, con la base de verdad: el tope vigente de un ejercicio por segundos queda en la
// foto del plan al empezar la sesión (`fotoDelPlan`, la que usa "Empezar"). El texto "el tope del rango sube de X a Y s"
// del resumen es lo que usa la sesión siguiente, la cadena avanza 45 → 50 → 55 → 60 → variante de a una subida por sesión
// que cumple, las bajadas bajan ese tope vigente, y la tarjeta muestra el objetivo sin precargarlo en la primera serie.
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { EstadoInicio } from "../data/inicio";
import { guardarRutina } from "../data/rutinas";
import { idDeSerie } from "../data/series";
import { diaLogico, HORA_DE_CORTE } from "../domain/tiempo";
import type { EjercicioPlanificado, Serie } from "../domain/tipos";
import { SesionRuta } from "./rutasSesion";
import { armarFichas, conHistoria, fotoDelPlan, leerEntorno } from "./sesion/cargarSesion";

afterEach(cleanup);

const DIA_MS = 86_400_000;
const PLANCHA = "P-plancha";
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

/** Una sesión terminada en `inicio`, con la foto que se le pase y una serie de trabajo por valor de `segundos`. */
async function sesionTerminada(id: string, inicio: number, foto: EjercicioPlanificado, segundos: number[], dolor = 0) {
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
    diaDeRutina: 0,
    fotoPlan: [foto],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  await db.series.bulkPut(
    segundos.map(
      (seg, i): Serie => ({
        id: idDeSerie(id, 0, PLANCHA, i + 1),
        sesionId: id,
        ejercicioId: PLANCHA,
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

/** La foto con la que "Empezar" abriría hoy la sesión (`fotoDelPlan`, con el historial de la base). */
async function fotoAl(ahora: number): Promise<EjercicioPlanificado> {
  const e = await conHistoria(db, await leerEntorno(db, ahora), [PLANCHA]);
  const [foto] = fotoDelPlan(e, entorno, [DEL_PLAN], ahora);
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
