// REQ-F8-01 · REQ-F8-02 · TST-F8-003 · TST-F8-005 · TASK-F8-01 · REQ-F1-18 · TST-F1-062 · TASK-F1-09 · TASK-F8-04
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Estos tests cubren las misiones visibles (DES-F8-01 y 02), que vuelven con `MISIONES_VISIBLES = true`. Con las misiones
// escondidas (D124) el comportamiento se prueba en TASK-F8-04; acá se prenden para que sigan cubriendo esas funciones.
vi.mock("../domain/misiones", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../domain/misiones")>()),
  MISIONES_VISIBLES: true,
}));

import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import * as progreso from "../data/progreso";
import type { Perfil } from "../domain/tipos";
import { MisionesHoy } from "./rutasAviso";

const local = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h, 0).getTime();
/** Viernes 4 y sábado 5 de diciembre de 2026 (el plan entrena martes, jueves y sábado). */
const VIERNES = local(2026, 12, 4, 10);
const SABADO = local(2026, 12, 5, 8);

let db: ArgFitDb;
let generacion: number;
let ahora: number;

const perfil = (): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: local(2026, 1, 1) },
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

beforeEach(async () => {
  ahora = VIERNES;
  vi.spyOn(Date, "now").mockImplementation(() => ahora);
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  await db.perfil.put(perfil());
  await db.rutinas.put({ id: "r", nombre: "Mi rutina", origen: "propia" });
  await db.versionesRutina.put({ id: "v", rutinaId: "r", creadaEn: local(2026, 1, 1), dias: [] });
  await db.plan.put({
    id: "p",
    desde: local(2026, 1, 1),
    versionRutinaId: "v",
    diasSemana: [2, 4, 6],
    movimientos: [],
  });
  generacion = await leerGeneracion(db);
});
afterEach(async () => {
  cleanup();
  vi.restoreAllMocks();
  db.close();
  await db.delete();
});

const abrirPanel = () => fireEvent.click(screen.getByRole("button", { name: /Misiones de hoy/ }));
const hecha = () => screen.getAllByRole("button", { name: /Marcar como hecha/ })[0] as HTMLElement;

describe("misiones de hoy con la app abierta de un día lógico a otro (REQ-F8-01)", () => {
  it("TST-F8-003 con la lista del viernes en pantalla y el reloj en el sábado, tocar 'Hecha' muestra la lista del sábado y no deja una marca suelta", async () => {
    render(<MisionesHoy base={{ db, generacion }} />);
    await screen.findByRole("button", { name: /Misiones de hoy/ }, { timeout: 4000 });
    abrirPanel();
    expect(screen.queryByText(/Completá la sesión de hoy/)).toBeNull();
    const boton = hecha();
    ahora = SABADO;
    fireEvent.click(boton);
    await waitFor(() => expect(screen.getByText(/Completá la sesión de hoy/)).toBeInTheDocument());
    expect(await db.misiones.count()).toBe(0);
    expect((await db.misionesDia.toArray()).map((f) => f.diaLogico).sort()).toEqual(["2026-12-04", "2026-12-05"]);
    // El rechazo se dice en pantalla: el botón no queda "como si nada".
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("TST-F8-003 al volver la pestaña a estar visible el sábado, la pantalla pasa a las misiones del sábado sin tocar nada", async () => {
    render(<MisionesHoy base={{ db, generacion }} />);
    await screen.findByRole("button", { name: /Misiones de hoy/ }, { timeout: 4000 });
    abrirPanel();
    expect(screen.queryByText(/Completá la sesión de hoy/)).toBeNull();
    ahora = SABADO;
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await waitFor(() => expect(screen.getByText(/Completá la sesión de hoy/)).toBeInTheDocument());
  });

  it("TST-F8-005 si cargar las misiones falla, queda un aviso en vez de que el panel desaparezca", async () => {
    vi.spyOn(progreso, "asegurarMisionesDelDia").mockRejectedValue(new Error("falla"));
    render(<MisionesHoy base={{ db, generacion }} />);
    expect(await screen.findByRole("alert", {}, { timeout: 4000 })).toHaveTextContent(/misiones/i);
  });
});
