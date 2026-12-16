// REQ-F1-04 · REQ-F1-07 · REQ-F1-08 · TST-F1-010 · TST-F1-011 · TST-F1-020 · TST-F1-021 · TST-F1-022 · TST-F1-023 · TASK-F1-03 · REQ-F1-20 · TST-F1-072 · TST-F1-073 · TASK-F1-11
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { modoPrudenteActivo } from "../domain/progresion/zonas";
import { marcasDeRutina } from "../domain/rutinaPropia";
import type { Sesion } from "../domain/tipos";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import {
  aceptarAviso,
  CONFIRMACION_SACAR_ZONA,
  confirmarVistoBueno,
  guardarAptitud,
  guardarBarraDiscos,
  guardarMayorDeEdad,
  leerEstadoInicio,
  responderPerfil,
  sacarZonas,
} from "./inicio";
import { guardarRutina } from "./rutinas";

let db: ArgFitDb;
let gen: number;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  gen = await leerGeneracion(db);
});
afterEach(async () => {
  db.close();
  await db.delete();
});

const NO = [false, false, false, false, false, false, false];
const SI_MAREOS = [false, false, false, false, true, false, false];

// El perfil de estos tests no declara lugar: en el gimnasio toda la biblioteca está disponible para las alternativas.
const enGimnasio = (zonasSensibles: string[]) => ({ lugar: "gimnasio" as const, equipo: [], zonasSensibles });

async function crearPerfil(zonas: string[]) {
  await aceptarAviso(db, gen, "1", 1);
  await guardarMayorDeEdad(db, gen, 30, 2);
  await responderPerfil(db, gen, { campo: "zonas", valor: zonas });
}

describe("guardado del perfil editado (DES-F1-04)", () => {
  it("TST-F1-020 al sumar la zona lumbar, la sentadilla trasera queda marcada con la alternativa y el historial de sesiones no cambia", async () => {
    await crearPerfil(["ninguna"]);
    const dias = [
      { nombre: "A", ejercicios: [{ ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 }] },
    ];
    await guardarRutina(db, gen, {
      rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias,
      diasSemana: [1],
      ahora: 5,
    });
    const sesion: Sesion = {
      id: "s1",
      tipo: "fuerza",
      diaLogico: "2026-11-30",
      inicio: 10,
      fin: 20,
      creadaEn: 10,
      estado: "completa",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10 }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    };
    await db.sesiones.put(sesion);
    const antes = JSON.stringify(await db.sesiones.toArray());
    expect(marcasDeRutina(dias, enGimnasio(["ninguna"]), [], [])).toEqual([]);
    await responderPerfil(db, gen, { campo: "zonas", valor: ["lumbar"] });
    const perfil = await db.perfil.get("yo");
    expect(perfil?.zonasSensibles).toEqual(["lumbar"]);
    const marca = marcasDeRutina(dias, enGimnasio(perfil?.zonasSensibles ?? []), [], []).find(
      (m) => m.ejercicioId === "EJ-001",
    );
    expect(marca?.zonas).toEqual(["lumbar"]);
    expect(ejercicioPorId(marca?.alternativa ?? "")?.cargaAltaPara).not.toContain("lumbar");
    expect(JSON.stringify(await db.sesiones.toArray())).toBe(antes);
  });

  it("TST-F1-021 al confirmar, escribe la confirmación de sacar zona con su zona y el perfil en una sola transacción", async () => {
    await crearPerfil(["lumbar", "hombro"]);
    await sacarZonas(db, gen, ["lumbar"], 50, "sz-1");
    const e = await leerEstadoInicio(db);
    expect(e.perfil?.zonasSensibles).toEqual(["hombro"]);
    const c = await db.confirmaciones.toArray();
    expect(c).toEqual([
      { id: "sz-1:lumbar", tipo: CONFIRMACION_SACAR_ZONA, ejercicioId: "", zona: "lumbar", fecha: 50 },
    ]);
    // Repetir el mismo toque no duplica ni rompe: la zona ya no está y la confirmación es la misma fila.
    await sacarZonas(db, gen, ["lumbar"], 50, "sz-1").catch(() => undefined);
    expect(await db.confirmaciones.count()).toBe(1);
    await sacarZonas(db, gen, ["hombro"], 60, "sz-2");
    expect((await leerEstadoInicio(db)).perfil?.zonasSensibles).toEqual(["ninguna"]);
  });

  it("TST-F1-021 la resta se hace sobre el perfil leído dentro de la transacción y una zona que no estaba declarada se rechaza sin escribir", async () => {
    await crearPerfil(["lumbar", "hombro"]);
    await expect(sacarZonas(db, gen, ["rodilla"], 70, "sz-3")).rejects.toThrow(/ARGFIT-F1-RESPUESTA/);
    await expect(sacarZonas(db, gen, [], 70, "sz-4")).rejects.toThrow(/ARGFIT-F1-RESPUESTA/);
    expect(await db.confirmaciones.count()).toBe(0);
    expect((await leerEstadoInicio(db)).perfil?.zonasSensibles).toEqual(["lumbar", "hombro"]);
    // Dos pantallas que sacan zonas distintas no se pisan: cada una resta sobre el perfil que hay en ese momento.
    await sacarZonas(db, gen, ["lumbar"], 80, "sz-5");
    await sacarZonas(db, gen, ["hombro"], 81, "sz-6");
    expect((await leerEstadoInicio(db)).perfil?.zonasSensibles).toEqual(["ninguna"]);
    expect(await db.confirmaciones.count()).toBe(2);
  });

  it("TST-F1-021 si falla a mitad de la transacción, ni la confirmación ni el perfil quedan escritos", async () => {
    await crearPerfil(["lumbar", "hombro"]);
    const espia = vi
      .spyOn(db.perfil, "put")
      .mockImplementation(() => Dexie.Promise.reject(new Error("falla de prueba")));
    await expect(sacarZonas(db, gen, ["lumbar"], 90, "sz-7")).rejects.toThrow();
    espia.mockRestore();
    expect(await db.confirmaciones.count()).toBe(0);
    expect((await leerEstadoInicio(db)).perfil?.zonasSensibles).toEqual(["lumbar", "hombro"]);
  });

  it("TST-F1-021 cambiar lumbar por hombro deja hombro declarada y la confirmación de lumbar, en la misma transacción", async () => {
    await crearPerfil(["lumbar"]);
    // La pantalla manda las que salen y la selección final (las que quedan y las nuevas).
    await sacarZonas(db, gen, ["lumbar"], 50, "sz-8", ["hombro"]);
    expect((await leerEstadoInicio(db)).perfil?.zonasSensibles).toEqual(["hombro"]);
    expect((await db.confirmaciones.toArray()).map((c) => c.zona)).toEqual(["lumbar"]);
    // Con otra que queda: se conserva y la nueva se suma una sola vez.
    await responderPerfil(db, gen, { campo: "zonas", valor: ["hombro", "rodilla"] });
    await sacarZonas(db, gen, ["rodilla"], 60, "sz-9", ["hombro", "lumbar"]);
    expect((await leerEstadoInicio(db)).perfil?.zonasSensibles).toEqual(["hombro", "lumbar"]);
  });

  it("TST-F1-021 si falla al escribir el perfil, ni la confirmación ni la zona nueva quedan; una zona que sale y entra a la vez se rechaza", async () => {
    await crearPerfil(["lumbar"]);
    const espia = vi
      .spyOn(db.perfil, "put")
      .mockImplementation(() => Dexie.Promise.reject(new Error("falla de prueba")));
    await expect(sacarZonas(db, gen, ["lumbar"], 90, "sz-10", ["hombro"])).rejects.toThrow();
    espia.mockRestore();
    await expect(sacarZonas(db, gen, ["lumbar"], 91, "sz-11", ["lumbar"])).rejects.toThrow(/ARGFIT-F1-RESPUESTA/);
    await expect(sacarZonas(db, gen, ["lumbar"], 92, "sz-12", ["codo-inventado"])).rejects.toThrow(
      /ARGFIT-F1-RESPUESTA/,
    );
    expect(await db.confirmaciones.count()).toBe(0);
    expect((await leerEstadoInicio(db)).perfil?.zonasSensibles).toEqual(["lumbar"]);
  });

  it("TST-F1-022 una edad de 16 se rechaza y no escribe", async () => {
    await expect(guardarMayorDeEdad(db, gen, 16, 3)).rejects.toThrow(/ARGFIT-F1-EDAD/);
  });

  it("TST-F1-023 cambiar las unidades a lb cambia solo `unidades` por el mismo camino del cuestionario", async () => {
    await crearPerfil(["ninguna"]);
    const antes = JSON.stringify({ ...(await db.perfil.get("yo")), unidades: undefined });
    await responderPerfil(db, gen, { campo: "unidades", valor: "lb" });
    expect(JSON.stringify({ ...(await db.perfil.get("yo")), unidades: undefined })).toBe(antes);
    expect((await db.perfil.get("yo"))?.unidades).toBe("lb");
  });

  it("TST-F1-010 con el modo prudente activo, confirmar el visto bueno lo apaga y guarda la fecha", async () => {
    await crearPerfil(["ninguna"]);
    await guardarAptitud(db, gen, SI_MAREOS, 100, "apt-1");
    expect(modoPrudenteActivo((await leerEstadoInicio(db)).aptitudes)).toBe(true);
    await confirmarVistoBueno(db, gen, 777);
    expect((await db.aptitud.get("apt-1"))?.vistoBuenoEn).toBe(777);
    expect(modoPrudenteActivo((await leerEstadoInicio(db)).aptitudes)).toBe(false);
  });

  it("TST-F1-011 con el modo prudente apagado, volver a responder con 'sí' en mareos lo activa de nuevo y el historial no se pisa", async () => {
    await crearPerfil(["ninguna"]);
    await guardarAptitud(db, gen, NO, 100, "apt-1");
    await confirmarVistoBueno(db, gen, 150);
    expect(modoPrudenteActivo((await leerEstadoInicio(db)).aptitudes)).toBe(false);
    await guardarAptitud(db, gen, SI_MAREOS, 200, "apt-2");
    expect(modoPrudenteActivo((await leerEstadoInicio(db)).aptitudes)).toBe(true);
    expect(await db.aptitud.count()).toBe(2);
  });
});

describe("barra y discos de Preferencias (REQ-F1-20, DES-F1-07)", () => {
  it("TST-F1-072 guardar la barra de 15 kg sin el disco de 25 escribe solo la barra y los discos del perfil", async () => {
    await crearPerfil(["ninguna"]);
    const antes = await db.perfil.get("yo");
    const otrasTablas = { series: await db.series.toArray(), sesiones: await db.sesiones.toArray() };
    const valor = { unidad: "kg" as const, barra: 1500, discos: [2000, 1500, 1000, 500, 250, 125] };
    await guardarBarraDiscos(db, gen, valor);
    expect(await db.perfil.get("yo")).toEqual({ ...antes, barraDiscos: valor });
    expect({ series: await db.series.toArray(), sesiones: await db.sesiones.toArray() }).toEqual(otrasTablas);
  });

  it.each([
    ["barra de 0", { unidad: "kg" as const, barra: 0, discos: [2000] }],
    ["barra de 80 kg", { unidad: "kg" as const, barra: 8000, discos: [2000] }],
    ["sin discos", { unidad: "kg" as const, barra: 2000, discos: [] }],
  ])("TST-F1-073 con %s no guarda nada", async (_t, valor) => {
    await crearPerfil(["ninguna"]);
    const antes = await db.perfil.get("yo");
    await expect(guardarBarraDiscos(db, gen, valor)).rejects.toThrow("ARGFIT-F1-RESPUESTA");
    expect(await db.perfil.get("yo")).toEqual(antes);
  });
});
