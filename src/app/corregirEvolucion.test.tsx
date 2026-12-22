// REQ-F5-08 · TST-F5-016 · TST-F5-017 · TST-F5-143 · TASK-F5-27
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { ejercicioCarga } from "../data/ajustes";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { leerHechos } from "../data/progreso";
import { borrarSerie, idDeSerie } from "../data/series";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { diaLogico } from "../domain/tiempo";
import type { Ejercicio, Serie, Sesion } from "../domain/tipos";
import { xpTotal } from "../domain/xp";
import { EvolucionRuta } from "./rutasProgreso";

const DIA = 86_400_000;
const PRESS = BIBLIOTECA.find((e) => e.id === "EJ-025") as Ejercicio;
let base: BaseDePrueba;

beforeEach(async () => {
  sessionStorage.clear();
  base = await abrirBaseDePrueba();
});
afterEach(async () => {
  cleanup();
  await cerrarBaseDePrueba(base);
});

/** La sesión de ayer, completa, con 1 serie de press banca cargada por error como 85 kg. */
async function sesionDeAyer(): Promise<string> {
  const inicio = Date.now() - DIA;
  const dia = diaLogico(inicio);
  const sesion: Sesion = {
    id: "ayer",
    tipo: "fuerza",
    diaLogico: dia,
    inicio,
    fin: inicio + 3_000_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: null,
    diaDeRutina: null,
    fotoPlan: [{ ejercicioId: PRESS.id, series: 1, repsMin: 6, repsMax: 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  await base.db.sesiones.put(sesion);
  await base.db.series.bulkPut(
    [85].map(
      (kg, i): Serie => ({
        id: idDeSerie("ayer", 0, PRESS.id, i + 1),
        sesionId: "ayer",
        ejercicioId: PRESS.id,
        diaLogico: dia,
        carga: kg * 100,
        cargaIngresada: kg,
        unidad: "kg",
        reps: 8,
        segundos: null,
        rir: 2,
        calentamiento: false,
        dolor: 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: inicio + (i + 1) * 60_000,
      }),
    ),
  );
  return dia;
}
async function proxima() {
  const [sesiones, series] = [await base.db.sesiones.toArray(), await base.db.series.toArray()];
  return sugerirCarga(
    ejercicioCarga(PRESS),
    { sesiones, series },
    {
      zonasDeclaradas: [],
      modoPrudente: false,
      patrones: {},
      desbloqueos: [],
      experiencia: "intermedio",
      sexo: "hombre",
      pesoCorporal: 75,
      marca1RM: null,
      rutina: { repsMin: 6, repsMax: 10, series: 1 } as never,
    },
    Date.now(),
  );
}
async function abrirDia(dia: string) {
  render(<EvolucionRuta base={base} />);
  await screen.findByRole("heading", { level: 1, name: "Tu evolución" });
  await waitFor(() => expect(document.querySelector(`.constancia-toque[data-dia="${dia}"]`)).not.toBeNull());
  fireEvent.click(document.querySelector(`.constancia-toque[data-dia="${dia}"]`) as Element);
  const detalle = await screen.findByRole("region", { name: /^Sesiones del/ });
  fireEvent.click(within(detalle).getByText("Corregir o borrar"));
  return detalle;
}
const boton = (name: string | RegExp) => screen.getByRole("button", { name });

describe("corregir o borrar lo de otro día desde Evolución (REQ-F5-08, DES-F5-09)", () => {
  it("TST-F5-016 corregir de 85 a 80 kg la serie de ayer recalcula la próxima carga con 80", async () => {
    const dia = await sesionDeAyer();
    const antes = await proxima();
    const detalle = await abrirDia(dia);
    fireEvent.click(boton(`Corregir ${PRESS.nombre}, serie 1`));
    const carga = within(detalle).getByLabelText(/^Carga/);
    expect(carga).toHaveValue("85");
    fireEvent.change(carga, { target: { value: "80" } });
    fireEvent.click(boton("Guardar cambios"));
    await waitFor(async () => expect((await base.db.series.toArray()).map((s) => s.carga)).toEqual([8000]));
    const despues = await proxima();
    expect(antes.datos.referencia).toBe(8500);
    expect(despues.datos.referencia).toBe(8000);
    expect(despues.carga ?? 0).toBeLessThan(antes.carga ?? 0);
    expect(await within(detalle).findByText(/serie 1: 80 kg × 8/)).toBeInTheDocument();
  });

  it("TST-F5-017 borrar la sesión pide confirmación: cancelar no cambia nada y confirmar la saca con sus series y su XP", async () => {
    const dia = await sesionDeAyer();
    const antes = xpTotal(await leerHechos(base.db), Date.now()).xp;
    expect(antes).toBeGreaterThan(0);
    await abrirDia(dia);
    fireEvent.click(boton("Borrar la sesión"));
    expect(boton("No, dejarla")).toHaveFocus();
    fireEvent.click(boton("No, dejarla"));
    expect(await base.db.sesiones.count()).toBe(1);
    fireEvent.click(boton("Borrar la sesión"));
    fireEvent.click(boton("Sí, borrar"));
    await waitFor(async () => expect(await base.db.sesiones.count()).toBe(0));
    expect(await base.db.series.count()).toBe(0);
    expect(screen.getByRole("heading", { level: 1, name: "Tu evolución" })).toHaveFocus();
    expect(xpTotal(await leerHechos(base.db), Date.now()).xp).toBe(0);
  });

  it("TST-F5-017 borrar todas las series de un ejercicio de una sesión completa la deja incompleta y no devuelve XP", async () => {
    await sesionDeAyer();
    const [s] = await base.db.sesiones.toArray();
    const [una] = await base.db.series.toArray();
    if (s === undefined || una === undefined) throw new Error("sin datos");
    await base.db.sesiones.put({
      ...s,
      fotoPlan: [...s.fotoPlan, { ejercicioId: "EJ-039", series: 2, repsMin: 6, repsMax: 10 }],
    });
    const otras = [1, 2].map((n) => ({ ...una, id: idDeSerie("ayer", 1, "EJ-039", n), ejercicioId: "EJ-039" }));
    await base.db.series.bulkPut(otras);
    const ctx = { db: base.db, generacion: base.generacion, candado: { esDueno: () => false } };
    const xp = async () => xpTotal(await leerHechos(base.db), Date.now()).xp;
    const pasos = [await xp()];
    for (const x of otras) {
      await borrarSerie(ctx, x.id, Date.now());
      pasos.push(await xp());
    }
    expect((await base.db.sesiones.get("ayer"))?.estado).toBe("incompleta");
    expect(pasos[1]).toBeLessThan(pasos[0] ?? 0);
    expect(pasos[2]).toBeLessThan(pasos[1] ?? 0);
  });

  it("TST-F5-143 subir a 8 el dolor de una serie de ayer pregunta la zona y avisa que el ejercicio quedó en pausa", async () => {
    const dia = await sesionDeAyer();
    await abrirDia(dia);
    fireEvent.click(boton(`Corregir ${PRESS.nombre}, serie 1`));
    fireEvent.click(boton(/^Marcar dolor, ahora 0/));
    fireEvent.click(boton("Dolor 8"));
    fireEvent.click(boton("Guardar cambios"));
    fireEvent.click(await screen.findByRole("button", { name: "hombro" }));
    expect(await screen.findByText(/quedó en pausa por el dolor.*consultá a un profesional/)).toBeInTheDocument();
    expect((await base.db.series.toArray())[0]).toMatchObject({ dolor: 8, zonaDolor: "hombro" });
    expect(await base.db.bloqueos.count()).toBe(1);
  });
});
