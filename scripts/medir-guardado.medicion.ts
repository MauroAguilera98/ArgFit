// REQ-F5-03 · REQ-F5-15 · TST-F5-100 · TST-F5-104 · TASK-F5-22
// @vitest-environment jsdom
// Medición reproducible de TASK-F5-22. No corre con `npm test` (no es `src/**/*.test.ts`): `node scripts/medir-guardado.mjs`.
// Con fake-indexeddb y un año inventado de datos (200 sesiones × 20 series, bloqueos, misiones, tests, plan, pausas y los
// puntajes que la app calcularía), mide:
//   1. `guardarSerie` y el `guardar` de los servicios de la pantalla: p50 y p95 de 50 guardados sin dolor.
//   2. Desde "Hecha" hasta que la serie figura guardada en la pantalla ("Serie 1: …"): p50 y p95 de 20 toques.
//   3. Terminar la sesión con los servicios reales (`terminar`): p50 y p95 de 8 cierres, y cuántas veces lee el historial.
// Solo usa API que existe igual en `main` (2519e17) y en la rama: la misma medición sirve para el antes y el después.
// Los datos son inventados; no hay nada de una persona real.
import "fake-indexeddb/auto";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { crearServiciosSesion } from "../src/app/sesion/servicios";
import { BIBLIOTECA } from "../src/catalogo/biblioteca";
import { ejercicioCarga } from "../src/data/ajustes";
import type { Candado } from "../src/data/candado";
import { type ArgFitDb, crearDb, leerGeneracion } from "../src/data/db";
import { guardarSerie, reescribirPuntajes } from "../src/data/series";
import { empezarSesion } from "../src/data/sesiones";
import { sugerirCarga } from "../src/domain/progresion/sugerirCarga";
import { diaLogico } from "../src/domain/tiempo";
import type { Ejercicio, Perfil, Serie, Sesion as SesionGuardada } from "../src/domain/tipos";
import { type FichaSesion, Sesion } from "../src/features/sesion/Sesion";

const EJERCICIOS = ["EJ-001", "EJ-025", "EJ-039", "EJ-006", "EJ-015"] as const;
const FICHAS = EJERCICIOS.map((id) => BIBLIOTECA.find((e) => e.id === id) as Ejercicio);
const DIA_MS = 86_400_000;

const PERFIL: Perfil = {
  id: "yo",
  avisoAceptado: { version: "1", fecha: 1 },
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

const percentil = (xs: number[], p: number): number => {
  const o = [...xs].sort((a, b) => a - b);
  return o[Math.min(o.length - 1, Math.ceil((p / 100) * o.length) - 1)] ?? Number.NaN;
};
const resumen = (nombre: string, xs: number[]) =>
  `${nombre.padEnd(46)} n=${String(xs.length).padStart(2)}  p50=${percentil(xs, 50).toFixed(1).padStart(7)} ms  p95=${percentil(xs, 95).toFixed(1).padStart(7)} ms`;

/** Un año hacia atrás desde ayer: 200 sesiones de fuerza terminadas, 20 series cada una, y el resto de las tablas. */
async function sembrarAnio(db: ArgFitDb, ahora: number): Promise<void> {
  const sesiones: SesionGuardada[] = [];
  const series: Serie[] = [];
  for (let n = 0; n < 200; n++) {
    const inicio = ahora - (1 + Math.floor(n * 1.8)) * DIA_MS - 6 * 3_600_000;
    const id = `ses-gen-${String(n).padStart(3, "0")}`;
    const dia = diaLogico(inicio);
    sesiones.push({
      id,
      tipo: "fuerza",
      diaLogico: dia,
      inicio,
      fin: inicio + 3_600_000,
      creadaEn: inicio,
      estado: "completa",
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: EJERCICIOS.map((ejercicioId) => ({ ejercicioId, series: 4, repsMin: 6, repsMax: 10 })),
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    EJERCICIOS.forEach((ejercicioId, posicion) => {
      for (let numero = 1; numero <= 4; numero++) {
        const carga = 4000 + Math.floor((199 - n) / 20) * 250;
        series.push({
          id: `${id}:${posicion}:${ejercicioId}:${numero}`,
          sesionId: id,
          ejercicioId,
          diaLogico: dia,
          carga,
          cargaIngresada: carga / 100,
          unidad: "kg",
          reps: 8,
          segundos: null,
          rir: 2,
          calentamiento: false,
          // Algún dolor leve suelto, como en un año real; ninguno corta.
          dolor: (n + numero) % 17 === 0 ? 2 : 0,
          punzante: false,
          zonaDolor: null,
          confirmadaEn: inicio + posicion * 600_000 + numero * 90_000,
        });
      }
    });
  }
  const primerDia = sesiones[sesiones.length - 1]?.diaLogico ?? diaLogico(ahora);
  await db.transaction("rw", db.tables, async () => {
    await db.perfil.put(PERFIL);
    await db.sesiones.bulkPut(sesiones);
    await db.series.bulkPut(series);
    await db.bloqueos.bulkPut(
      [0, 1, 2, 3, 4, 5].map((i) => ({ id: `bloq-${i}`, ejercicioId: `EJ-1${i}0`, fecha: ahora - (300 - i) * DIA_MS })),
    );
    await db.confirmaciones.bulkPut(
      [0, 1, 2].map((i) => ({
        id: `desb-${i}`,
        tipo: "desbloqueo",
        ejercicioId: `EJ-1${i}0`,
        zona: null,
        fecha: ahora - (200 - i) * DIA_MS,
      })),
    );
    await db.misiones.bulkPut(
      sesiones.flatMap((s) =>
        ["M01", "M02", "M03"].map((m) => ({
          id: `${s.diaLogico}:${m}`,
          diaLogico: s.diaLogico,
          misionId: m,
          hechaEn: s.inicio,
        })),
      ),
    );
    await db.tests.bulkPut(
      Array.from({ length: 12 }, (_, i) => ({
        id: `test-${i}`,
        tipo: "flexiones",
        fecha: ahora - (360 - i * 30) * DIA_MS,
        valores: { reps: 10 + i },
        completo: true,
        pesoCorporal: 75,
      })),
    );
    await db.plan.put({
      id: "plan-1",
      desde: ahora - 365 * DIA_MS,
      versionRutinaId: "v1",
      diasSemana: [1, 3, 5],
      movimientos: [],
    });
    await db.pausas.put({
      id: "pausa-1",
      semanaDesde: diaLogico(ahora - 120 * DIA_MS),
      semanaHasta: diaLogico(ahora - 106 * DIA_MS),
      motivo: "viaje",
      terminoAntes: false,
    });
    // Los puntajes medidos de todo el año, calculados como los escribiría la app.
    await reescribirPuntajes(db, primerDia, ahora, ["fuerza", "disciplina"]);
  });
}

function candadoDueno(): Candado {
  return {
    tomar: async () => true,
    seguirAqui: async () => true,
    soltar: () => undefined,
    esDueno: () => true,
    estado: () => "dueno",
    alCambiar: () => () => undefined,
    cerrar: () => undefined,
  };
}

async function sesionNueva(db: ArgFitDb, generacion: number, id: string, ahora: number): Promise<SesionGuardada> {
  const r = await empezarSesion(
    { db, generacion, candado: { esDueno: () => true } },
    {
      id,
      tipo: "fuerza",
      ahora,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: EJERCICIOS.map((ejercicioId) => ({ ejercicioId, series: 5, repsMin: 6, repsMax: 10 })),
      chequeoZonas: [],
    },
  );
  return r.sesion;
}

const serieDe = (sesion: SesionGuardada, posicion: number, numero: number, confirmadaEn: number): Serie => {
  const ejercicioId = EJERCICIOS[posicion % EJERCICIOS.length] as string;
  return {
    id: `${sesion.id}:${posicion}:${ejercicioId}:${numero}`,
    sesionId: sesion.id,
    ejercicioId,
    diaLogico: sesion.diaLogico,
    carga: 6000,
    cargaIngresada: 60,
    unidad: "kg",
    reps: 8,
    segundos: null,
    rir: 2,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn,
  };
};

const fichaDe = (posicion: number): FichaSesion => {
  const ejercicio = FICHAS[posicion % FICHAS.length] as Ejercicio;
  return {
    posicion,
    ejercicio,
    series: 3,
    repsMin: 6,
    repsMax: 10,
    descansoSeg: 90,
    modo: "kg",
    paso: typeof ejercicio.paso === "number" ? ejercicio.paso : 125,
    sugerencia: sugerirCarga(
      ejercicioCarga(ejercicio),
      { sesiones: [], series: [] },
      {
        zonasDeclaradas: [],
        modoPrudente: false,
        patrones: {},
        desbloqueos: [],
        experiencia: "intermedio",
        sexo: "hombre",
        pesoCorporal: 75,
        marca1RM: null,
        rutina: null,
      },
      Date.now(),
    ),
    rirPrevio: 2,
  };
};

const esperar = () => new Promise((ok) => setTimeout(ok, 0));

async function medir(): Promise<string[]> {
  const db = crearDb(`argfit-medicion-${crypto.randomUUID()}`);
  await db.open();
  const ahora = Date.now();
  await sembrarAnio(db, ahora);
  const generacion = await leerGeneracion(db);
  const base = { db, generacion };
  const ctx = { db, generacion, candado: { esDueno: () => true } };
  const lineas = [
    `historial: ${await db.sesiones.count()} sesiones, ${await db.series.count()} series, ${await db.misiones.count()} misiones, ${await db.puntajesMedidos.count()} puntajes, ${await db.bloqueos.count()} bloqueos, ${await db.tests.count()} tests`,
  ];

  // 1a. guardarSerie directo: 50 series sin dolor de la sesión de hoy (10 puestos × 5 series).
  const hoy = await sesionNueva(db, generacion, "ses-medir-1", ahora - 3_600_000);
  const tGuardar: number[] = [];
  for (let i = 0; i < 50; i++) {
    const s = serieDe(hoy, Math.floor(i / 5), (i % 5) + 1, Date.now());
    const t = performance.now();
    await guardarSerie(ctx, { serie: s, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope: false });
    tGuardar.push(performance.now() - t);
  }
  lineas.push(resumen("guardarSerie (sin dolor)", tGuardar));

  // 1b. El `guardar` de los servicios de la pantalla (lo que espera el toque de "Hecha" donde se espera).
  const servicios1 = crearServiciosSesion({
    base,
    candado: candadoDueno(),
    entorno: { perfil: PERFIL, aptitudes: [] },
    sesion: hoy,
    plan: [],
    ejercicios: BIBLIOTECA,
    alDeclarar: async () => undefined,
  });
  const tServicio: number[] = [];
  for (let i = 0; i < 50; i++) {
    const s = serieDe(hoy, 10 + Math.floor(i / 5), (i % 5) + 1, Date.now());
    const t = performance.now();
    await servicios1.guardar(s, false);
    tServicio.push(performance.now() - t);
  }
  lineas.push(resumen("servicios.guardar (sin dolor)", tServicio));

  // 2. Desde "Hecha" hasta ver "Serie 1: …" en la pantalla, con los servicios reales. 20 puestos distintos.
  const tPantalla: number[] = [];
  for (let i = 0; i < 20; i++) {
    const posicion = 30 + i;
    render(
      createElement(Sesion, {
        datos: { sesion: hoy, series: [], fichas: [fichaDe(posicion)], unidad: "kg", duena: true },
        servicios: servicios1,
      }),
    );
    const hecha = screen.getByRole("button", { name: "Hecha" });
    const t = performance.now();
    fireEvent.click(hecha);
    while (screen.queryByText(/^Serie 1: /) === null) await esperar();
    tPantalla.push(performance.now() - t);
    // Que termine la escritura de atrás antes de la próxima vuelta (en la rama la pantalla no la espera).
    while ((await db.series.get(`${hoy.id}:${posicion}:${EJERCICIOS[posicion % 5]}:1`)) === undefined) await esperar();
    cleanup();
  }
  lineas.push(resumen("'Hecha' → la serie se ve guardada", tPantalla));

  // 3. Terminar con los servicios reales: 8 sesiones nuevas de 10 series cada una (una por vez, como en la app).
  const tTerminar: number[] = [];
  const lecturasSeries: number[] = [];
  const tablaSeries = db.series;
  const toArrayOriginal = tablaSeries.toArray.bind(tablaSeries);
  for (let k = 0; k < 8; k++) {
    const sesion = k === 0 ? hoy : await sesionNueva(db, generacion, `ses-medir-cierre-${k}`, Date.now() - 3_600_000);
    if (k > 0) {
      for (let i = 0; i < 10; i++) {
        await guardarSerie(ctx, {
          serie: serieDe(sesion, Math.floor(i / 5), (i % 5) + 1, Date.now()),
          modo: "kg",
          ejercicios: BIBLIOTECA,
          ahora: Date.now(),
        });
      }
    }
    const servicios = crearServiciosSesion({
      base,
      candado: candadoDueno(),
      entorno: { perfil: PERFIL, aptitudes: [] },
      sesion,
      plan: EJERCICIOS.map((ejercicioId) => ({ ejercicioId, series: 5, repsMin: 6, repsMax: 10, descansoSeg: 90 })),
      ejercicios: BIBLIOTECA,
      alDeclarar: async () => undefined,
    });
    let leidas = 0;
    tablaSeries.toArray = (() => {
      leidas++;
      return toArrayOriginal();
    }) as typeof tablaSeries.toArray;
    const t = performance.now();
    const r = await servicios.terminar();
    tTerminar.push(performance.now() - t);
    tablaSeries.toArray = toArrayOriginal as typeof tablaSeries.toArray;
    lecturasSeries.push(leidas);
    if (r.xp === undefined) throw new Error("ARGFIT-MEDICION-SIN-XP");
  }
  lineas.push(resumen("terminar la sesión (servicios reales)", tTerminar));
  lineas.push(`${"lecturas enteras de la tabla series al terminar".padEnd(46)} ${lecturasSeries.join(", ")}`);
  db.close();
  await db.delete();
  return lineas;
}

describe("TASK-F5-22 · medición de guardar y terminar con 1 año de datos", () => {
  it("mide y deja las líneas en la salida", async () => {
    const lineas = await medir();
    console.log(`\n${lineas.join("\n")}\n`);
    expect(lineas.length).toBeGreaterThan(4);
  }, 600_000);
});
