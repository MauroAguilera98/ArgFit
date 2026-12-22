// REQ-F5-29 · REQ-F5-30 · TST-F5-154 · TST-F5-155 · TST-F5-156 · TST-F5-157 · TASK-F5-32
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { ejercicioCarga } from "../../data/ajustes";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../../data/baseDePrueba";
import { empezarSesion } from "../../data/sesiones";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import type { Ejercicio, Serie, Sesion as SesionGuardada } from "../../domain/tipos";
import { Cronometro, PREPARACION_S } from "./Cronometro";
import { type DatosSesion, type FichaSesion, type ServiciosSesion, Sesion } from "./Sesion";
import { CLAVE_A_MEDIAS, guardarAMedias, leerAMedias } from "./serieAMedias";

const EJ = (id: string) => BIBLIOTECA.find((e) => e.id === id) as Ejercicio;
let base: BaseDePrueba;
let sesion: SesionGuardada;

const ficha = (posicion: number, id: string): FichaSesion => ({
  posicion,
  ejercicio: EJ(id),
  series: 3,
  repsMin: 6,
  repsMax: 10,
  descansoSeg: 90,
  modo: "kg",
  paso: EJ(id).paso as number,
  sugerencia: sugerirCarga(
    ejercicioCarga(EJ(id)),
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
});

const guardar = vi.fn(async (serie: Serie) => ({
  serie,
  reaccion: { cortar: false, sugerirProfesional: false, bloqueo: null },
}));
function abrir(series: Serie[] = [], extra: Partial<DatosSesion> = {}) {
  const datos = {
    sesion,
    series,
    fichas: [ficha(0, "EJ-025"), ficha(1, "EJ-039")],
    unidad: "kg",
    duena: true,
    enPausa: false,
    ...extra,
  } as unknown as DatosSesion;
  const servicios = {
    guardar,
    terminar: vi.fn(),
    marcar: vi.fn(),
    seguirAqui: vi.fn(),
    esperarAvisosZona: vi.fn(),
  } as unknown as ServiciosSesion;
  return render(<Sesion datos={datos} servicios={servicios} />);
}
/** El campo a la vista: los de los otros ejercicios están ocultos. */
const campo = (name: string) => screen.getByRole("textbox", { name });
const boton = (nombre: string | RegExp) => screen.getByRole("button", { name: nombre });

describe("lo que había en pantalla sobrevive a una recarga (REQ-F5-30)", () => {
  beforeEach(async () => {
    base = await abrirBaseDePrueba();
    sesion = (
      await empezarSesion(
        { db: base.db, generacion: base.generacion, candado: { esDueno: () => true } },
        {
          id: "s-a-medias",
          tipo: "fuerza",
          ahora: Date.now(),
          versionRutinaId: "v",
          diaDeRutina: 0,
          fotoPlan: [
            { ejercicioId: "EJ-025", series: 3, repsMin: 6, repsMax: 10 },
            { ejercicioId: "EJ-039", series: 3, repsMin: 6, repsMax: 10 },
          ],
          chequeoZonas: [],
        },
      )
    ).sesion;
  });
  afterEach(async () => {
    cleanup();
    sessionStorage.clear();
    guardar.mockClear();
    await cerrarBaseDePrueba(base);
  });

  it("TST-F5-156 al recargar vuelve al mismo ejercicio, con la carga, las reps, el RIR y el dolor que ya estaban", () => {
    const { unmount } = abrir();
    fireEvent.click(boton("Siguiente ejercicio"));
    fireEvent.change(campo("Carga (kg)"), { target: { value: "42,5" } });
    fireEvent.change(campo("Repeticiones"), { target: { value: "7" } });
    fireEvent.click(boton("RIR 2"));
    fireEvent.click(boton(/^Marcar dolor/));
    fireEvent.click(boton("Dolor 3"));
    unmount();
    abrir();
    expect(screen.getByRole("form", { name: "Serie 1 de 3" })).toBeVisible();
    expect(screen.getByRole("heading", { name: new RegExp(EJ("EJ-039").nombre) })).toBeVisible();
    expect(campo("Carga (kg)")).toHaveValue("42,5");
    expect(campo("Repeticiones")).toHaveValue("7");
    expect(boton("RIR 2")).toHaveAttribute("aria-pressed", "true");
    expect(boton(/^Marcar dolor, ahora 3 de 10/)).toBeInTheDocument();
  });

  it("TST-F5-156 con el calentamiento salteado y la primera serie a medio cargar, no vuelve al calentamiento", () => {
    const pasos = [{ clave: "cal-0", ejercicioId: "EJ-025", nombre: EJ("EJ-025").nombre, segundos: 30 }];
    const extra = {
      bloques: [{ titulo: "Calentamiento", pasos }],
    } as unknown as Partial<DatosSesion>;
    const { unmount } = abrir([], extra);
    fireEvent.click(boton("Saltear el calentamiento"));
    fireEvent.click(boton("RIR 3"));
    unmount();
    abrir([], extra);
    expect(boton("RIR 3")).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: "Saltear el calentamiento" })).toBeNull();
  });

  it("TST-F5-157 una serie ya confirmada no vuelve a llenar la siguiente, y lo guardado de otra sesión o roto se ignora", async () => {
    abrir();
    fireEvent.change(campo("Carga (kg)"), { target: { value: "42,5" } });
    fireEvent.click(boton("RIR 2"));
    expect(leerAMedias(sesion.id)?.serie?.valores.carga).toBe("42,5");
    fireEvent.click(boton("Hecha"));
    await waitFor(() => expect(guardar).toHaveBeenCalledTimes(1));
    expect(leerAMedias(sesion.id)?.serie).toBeUndefined();
    expect(leerAMedias("otra")).toBeNull();
    sessionStorage.setItem(CLAVE_A_MEDIAS, "{no es json");
    expect(leerAMedias(sesion.id)).toBeNull();
    guardarAMedias({
      sesionId: sesion.id,
      posicion: 0,
      serie: { clave: "0:EJ-025:1", valores: { carga: "1", reps: "1", rir: "1" }, dolor: 99, punzante: false },
    });
    expect(leerAMedias(sesion.id)).toEqual({ sesionId: sesion.id, posicion: 0 });
  });
});

describe("cronómetro de una serie por segundos (REQ-F5-29)", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(cleanup);
  const correr = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

  it("TST-F5-154 da 5 segundos para acomodarse, cuenta y 'Paré' anota el tiempo", () => {
    let t = 0;
    const alAnotar = vi.fn();
    render(<Cronometro alAnotar={alAnotar} deshabilitado={false} reloj={() => t} />);
    fireEvent.click(boton("Cronómetro"));
    expect(screen.getByRole("timer")).toHaveTextContent(`−${PREPARACION_S} s`);
    expect(screen.getByRole("status")).toHaveTextContent("Acomodate: empieza en 5 segundos.");
    t = 3000;
    correr(400);
    expect(screen.getByRole("timer")).toHaveTextContent("−2 s");
    t = 5000 + 31_900;
    correr(400);
    expect(screen.getByRole("timer")).toHaveTextContent("31 s");
    fireEvent.click(boton("Paré"));
    expect(alAnotar).toHaveBeenCalledWith(31);
    expect(boton("Cronómetro")).toBeInTheDocument();
  });

  it("TST-F5-155 'Cancelar' antes de empezar no anota nada, y a los 600 s para solo", () => {
    let t = 0;
    const alAnotar = vi.fn();
    render(<Cronometro alAnotar={alAnotar} deshabilitado={false} reloj={() => t} />);
    fireEvent.click(boton("Cronómetro"));
    t = 2000;
    correr(400);
    fireEvent.click(boton("Cancelar"));
    expect(alAnotar).not.toHaveBeenCalled();
    fireEvent.click(boton("Cronómetro"));
    t = 2000 + 5000 + 700_000;
    correr(400);
    expect(alAnotar).toHaveBeenCalledTimes(1);
    expect(alAnotar).toHaveBeenCalledWith(600);
  });
});
