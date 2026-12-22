// REQ-F6-04 · REQ-F5-28 · TST-F6-180 · TST-F6-181 · TST-F5-152 · TST-F5-153 · TASK-F5-31
// REQ-F5-08 · REQ-F5-09 · TST-F5-140 · TST-F5-141 · TST-F5-142 · TST-F5-143 · TST-F5-144 · TASK-F5-27
// REQ-F6-18 · TST-F6-175 · TASK-F5-28
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TEXTO_ALARMA_PECHO, TEXTO_DESCANSO_POR_DOLOR } from "../../catalogo/alarma";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { ejercicioCarga } from "../../data/ajustes";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../../data/baseDePrueba";
import { asignarZonaDolor, borrarSerie, editarSerie, guardarSerie, idDeSerie } from "../../data/series";
import { borrarSesion, empezarSesion } from "../../data/sesiones";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { Ejercicio, Serie, Sesion as SesionGuardada } from "../../domain/tipos";
import { modoDeSerie, serieCorregida, valoresDeSerie } from "./CorregirSerie";
import { type DatosSesion, type FichaSesion, type ServiciosSesion, Sesion } from "./Sesion";

afterEach(cleanup);

const PRESS = BIBLIOTECA.find((e) => e.id === "EJ-025") as Ejercicio;
let base: BaseDePrueba;
let db: BaseDePrueba["db"];
let sesionId: string;
let sesion: SesionGuardada;

const ficha = (): FichaSesion => ({
  posicion: 0,
  ejercicio: PRESS,
  series: 3,
  repsMin: 6,
  repsMax: 10,
  descansoSeg: 90,
  modo: "kg",
  paso: PRESS.paso as number,
  sugerencia: sugerirCarga(
    ejercicioCarga(PRESS),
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
const hecha = (n: number, o: Partial<Serie> = {}): Serie => ({
  id: idDeSerie(sesionId, 0, PRESS.id, n),
  sesionId,
  ejercicioId: PRESS.id,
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
  confirmadaEn: Date.now() - 30_000 + n,
  ...o,
});

const terminar = vi.fn();
const alDescartada = vi.fn();
function servicios(o: Partial<ServiciosSesion> = {}): ServiciosSesion {
  const ctx = { db, generacion: base.generacion, candado: { esDueno: () => true } };
  const d = { modo: "kg", ejercicios: BIBLIOTECA } as const;
  return {
    guardar: (serie, sobreTope) => guardarSerie(ctx, { ...d, serie, ahora: Date.now(), sobreTope }),
    editar: (serie, sobreTope) =>
      editarSerie(ctx, { ...d, serie, modo: modoDeSerie(serie, "kg"), ahora: Date.now(), sobreTope }),
    borrar: (serie) => borrarSerie(ctx, serie.id, Date.now()),
    descartar: async () => {
      await borrarSesion(ctx, sesion.id, Date.now());
      alDescartada();
    },
    asignarZona: async (serie, zona) => {
      await asignarZonaDolor(ctx, serie.id, zona);
      return { alternativa: null, zonaNoDeclarada: false };
    },
    alternativa: async () => null,
    fichaDe: async () => ficha(),
    declararZona: async () => undefined,
    marcar: async () => undefined,
    terminar,
    seguirAqui: async () => true,
    sugerirProfesional: async () => false,
    ...o,
  };
}
async function abrir(series: Serie[], o: Partial<ServiciosSesion> = {}, mas: Partial<DatosSesion> = {}) {
  await db.series.bulkPut(series);
  render(
    <Sesion
      datos={{ sesion, series, fichas: [ficha()], unidad: "kg", duena: true, ...mas }}
      servicios={servicios(o)}
    />,
  );
}
const boton = (name: string | RegExp) => screen.getByRole("button", { name });
const escribir = (campo: RegExp, valor: string, en: HTMLElement) =>
  fireEvent.change(within(en).getByLabelText(campo), { target: { value: valor } });
const formulario = () => document.querySelector(".corregir-serie") as HTMLElement;

beforeEach(async () => {
  base = await abrirBaseDePrueba();
  db = base.db;
  sesionId = `ses-${crypto.randomUUID()}`;
  terminar.mockReset().mockResolvedValue({
    hechas: 0,
    planificadas: 3,
    completa: false,
    cortados: [],
    cuenta: "series",
    nombres: {},
    proximas: [],
  });
  alDescartada.mockReset();
  sesion = (
    await empezarSesion(
      { db, generacion: base.generacion, candado: { esDueno: () => true } },
      {
        id: sesionId,
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
        chequeoZonas: [],
      },
    )
  ).sesion;
});
afterEach(async () => {
  cleanup();
  await cerrarBaseDePrueba(base);
});

describe("corregir o borrar una serie en la sesión (REQ-F5-08, DES-F5-09)", () => {
  it("TST-F5-140 corregir 85 a 80 kg guarda la misma serie con la carga nueva y devuelve el foco a su botón", async () => {
    await abrir([hecha(1, { carga: 8500, cargaIngresada: 85 })]);
    fireEvent.click(boton("Corregir la serie 1"));
    expect(within(formulario()).getByLabelText(/^Carga/)).toHaveValue("85");
    expect(within(formulario()).getByLabelText(/^Repeticiones/)).toHaveValue("8");
    escribir(/^Carga/, "80", formulario());
    fireEvent.click(boton("Guardar cambios"));
    expect(await screen.findByText(/^Serie 1: 80 kg × 8/)).toBeInTheDocument();
    const filas = await db.series.toArray();
    expect(filas).toHaveLength(1);
    expect(filas[0]).toMatchObject({ id: hecha(1).id, carga: 8000, cargaIngresada: 80, reps: 8, rir: 2 });
    await waitFor(() => expect(boton("Corregir la serie 1")).toHaveFocus());
  });

  it("TST-F5-140 un valor fuera de rango se rechaza, cancelar no cambia nada y un error al guardar conserva lo escrito", async () => {
    const editar = vi.fn().mockRejectedValue(new Error("ARGFIT-PRUEBA"));
    await abrir([hecha(1)], { editar });
    fireEvent.click(boton("Corregir la serie 1"));
    escribir(/^Carga/, "999", formulario());
    fireEvent.click(boton("Guardar cambios"));
    expect(await screen.findByRole("alert")).toHaveTextContent(/0 a 500 kg/);
    expect(editar).not.toHaveBeenCalled();
    escribir(/^Carga/, "62,5", formulario());
    fireEvent.click(boton("Guardar cambios"));
    await waitFor(() => expect(editar).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(MENSAJE_ERROR_GUARDAR)).toBeInTheDocument();
    expect(within(formulario()).getByLabelText(/^Carga/)).toHaveValue("62,5");
    fireEvent.click(boton("Cancelar"));
    expect(screen.getByText(/^Serie 1: 60 kg × 8/)).toBeInTheDocument();
    expect((await db.series.toArray())[0]).toMatchObject({ carga: 6000 });
  });

  it("TST-F5-140 la serie se corrige en la unidad en que se cargó y lo que no se toca no cambia", () => {
    const enLb = hecha(1, { carga: 6123, cargaIngresada: 135, unidad: "lb" });
    expect(valoresDeSerie(enLb, "kg", false)).toEqual({ carga: "135", reps: "8", rir: "2" });
    const aUnLado = hecha(1, { porLado: { izq: 10, der: 8 } });
    expect(valoresDeSerie(aUnLado, "kg", true)).toMatchObject({ izq: "10", der: "8" });
    // Al juntar los lados no queda pegado el dato viejo.
    const sinLados = serieCorregida(
      aUnLado,
      { carga: 6000, cargaIngresada: 60, reps: 9, segundos: null, rir: 2 },
      0,
      false,
    );
    expect(sinLados).not.toHaveProperty("porLado");
    expect(sinLados.reps).toBe(9);
  });

  it("TST-F5-141 borrar pide confirmación; al confirmar se vuelve a hacer ese número y las otras no cambian", async () => {
    await abrir([hecha(1), hecha(2, { reps: 7 })]);
    fireEvent.click(boton("Corregir la serie 1"));
    fireEvent.click(boton("Borrar serie"));
    expect(boton("No, dejarla")).toHaveFocus();
    fireEvent.click(boton("No, dejarla"));
    expect(await db.series.count()).toBe(2);
    fireEvent.click(boton("Borrar serie"));
    fireEvent.click(boton("Sí, borrar"));
    await waitFor(() => expect(document.querySelector(".corregir-serie")).toBeNull());
    expect(screen.queryByText(/^Serie 1: /)).toBeNull();
    expect((await db.series.toArray()).map((s) => s.reps)).toEqual([7]);
    fireEvent.click(boton("Hecha"));
    await waitFor(async () => expect(await db.series.count()).toBe(2));
    expect((await db.series.toArray()).map((s) => s.id).sort()).toEqual([hecha(1).id, hecha(2).id].sort());
  });

  it("TST-F5-141 con la 1 borrada, dos toques seguidos en 'Hecha' guardan solo la 1", async () => {
    await abrir([hecha(2)]);
    fireEvent.click(boton("Hecha"));
    fireEvent.click(await screen.findByRole("button", { name: "Hecha" }));
    await new Promise((ok) => setTimeout(ok, 30));
    expect((await db.series.toArray()).map((s) => s.id).sort()).toEqual([hecha(1).id, hecha(2).id].sort());
  });

  it("TST-F5-140 una serie vieja en repeticiones de un ejercicio que hoy va por segundos se corrige en repeticiones", () => {
    const vieja = hecha(1, { reps: 12 });
    expect(modoDeSerie(vieja, "segundos")).toBe("reps");
    const enSegundos = hecha(1, { reps: null, segundos: 40, rir: 2 });
    expect(modoDeSerie(enSegundos, "kg")).toBe("segundos");
    // El RIR que ya tenía no se pierde.
    const r = serieCorregida(
      enSegundos,
      { carga: 0, cargaIngresada: 0, reps: null, segundos: 45, rir: null },
      0,
      false,
    );
    expect(r).toMatchObject({ segundos: 45, rir: 2 });
  });

  it("TST-F5-140 corregir una carga por encima del tope de la semana pide confirmar, como al cargarla (REQ-F6-03)", async () => {
    const f = ficha();
    const conTope: FichaSesion = {
      ...f,
      sugerencia: {
        ...f.sugerencia,
        datos: { ...f.sugerencia.datos, referencia: 6000, estricto: false },
        topeSemana: 6600,
      },
    };
    await abrir([hecha(1)], {}, { fichas: [conTope] });
    fireEvent.click(boton("Corregir la serie 1"));
    escribir(/^Carga/, "120", formulario());
    fireEvent.click(boton("Guardar cambios"));
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(/tope semanal/i);
    expect((await db.series.toArray())[0]).toMatchObject({ carga: 6000 });
    fireEvent.click(boton("Confirmar y guardar"));
    await waitFor(async () => expect((await db.series.toArray())[0]).toMatchObject({ carga: 12000 }));
    expect(await db.confirmaciones.get(`${hecha(1).id}:sobre-tope`)).toBeDefined();
  });

  it("TST-F5-143 sacar el dolor vuelve a armar los puestos que habían cambiado por esa zona", async () => {
    const rearmar = vi.fn();
    await abrir([hecha(1, { dolor: 5, zonaDolor: "hombro" })], { rearmar }, { fuera: [1] });
    fireEvent.click(boton("Corregir la serie 1"));
    fireEvent.click(within(formulario()).getByRole("button", { name: /^Marcar dolor, ahora 5/ }));
    fireEvent.click(within(formulario()).getByRole("button", { name: "Dolor 0" }));
    fireEvent.click(boton("Guardar cambios"));
    await waitFor(() => expect(rearmar).toHaveBeenCalledTimes(1));
  });

  it("TST-F5-143 un dolor tocado sin querer se corrige: el ejercicio vuelve y la serie queda sin zona", async () => {
    await abrir([hecha(1, { dolor: 5, zonaDolor: "hombro" })]);
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
    fireEvent.click(boton("Corregir la serie 1"));
    fireEvent.click(within(formulario()).getByRole("button", { name: /^Marcar dolor, ahora 5/ }));
    fireEvent.click(within(formulario()).getByRole("button", { name: "Dolor 0" }));
    fireEvent.click(boton("Guardar cambios"));
    expect(await screen.findByRole("button", { name: "Hecha" })).toBeInTheDocument();
    expect((await db.series.toArray())[0]).toMatchObject({ dolor: 0, punzante: false, zonaDolor: null });
  });

  it("TST-F5-143 al revés: subir el dolor de una serie ya guardada corta el ejercicio y, si toca, lo bloquea", async () => {
    await abrir([hecha(1)]);
    fireEvent.click(boton("Corregir la serie 1"));
    fireEvent.click(within(formulario()).getByRole("button", { name: /^Marcar dolor, ahora 0/ }));
    fireEvent.click(within(formulario()).getByRole("button", { name: "Dolor 8" }));
    fireEvent.click(boton("Guardar cambios"));
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
    expect(await db.bloqueos.get(hecha(1).id)).toBeDefined();
    // Con dolor no queda un descanso corriendo que empuje a seguir.
    expect(screen.queryByRole("region", { name: "Descanso" })).toBeNull();
  });
});

describe("terminar con series sin hacer y descartar (REQ-F5-09, REQ-F5-08)", () => {
  it("TST-F5-142 con series sin hacer pregunta y no cierra hasta confirmar; con todas hechas cierra directo", async () => {
    await abrir([hecha(1)]);
    fireEvent.click(boton("Terminar sesión"));
    const aviso = screen.getByRole("alertdialog");
    expect(aviso).toHaveTextContent("Te quedan 2 series sin hacer. ¿Terminás igual?");
    expect(boton("Seguir entrenando")).toHaveFocus();
    fireEvent.click(boton("Seguir entrenando"));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(terminar).not.toHaveBeenCalled();
    fireEvent.click(boton("Terminar sesión"));
    fireEvent.click(boton("Sí, terminar"));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
    cleanup();
    terminar.mockClear();
    await abrir([hecha(1), hecha(2), hecha(3)]);
    fireEvent.click(boton("Terminar sesión"));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
  });

  it("TST-F5-142 si las series se completan con la pregunta abierta, la pregunta se va y 'Descartar sesión' vuelve", async () => {
    await abrir([hecha(1), hecha(2)]);
    fireEvent.click(boton("Terminar sesión"));
    expect(screen.queryByRole("button", { name: "Descartar sesión" })).toBeNull();
    fireEvent.click(boton("Hecha"));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(boton("Descartar sesión")).toBeInTheDocument();
  });

  it("TST-F5-142 un ejercicio cortado por dolor no debe series: no empuja a seguir", async () => {
    await abrir([hecha(1, { dolor: 7, zonaDolor: "hombro" })]);
    fireEvent.click(boton("Terminar sesión"));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("TST-F5-144 descartar pide confirmación y borra la sesión con sus series; cancelar no cambia nada", async () => {
    await abrir([hecha(1)]);
    fireEvent.click(boton("Descartar sesión"));
    expect(screen.getByRole("alertdialog")).toHaveTextContent(/no se puede deshacer/);
    fireEvent.click(boton("Seguir entrenando"));
    expect(await db.sesiones.count()).toBe(1);
    fireEvent.click(boton("Descartar sesión"));
    fireEvent.click(boton("Sí, descartar"));
    await waitFor(() => expect(alDescartada).toHaveBeenCalledTimes(1));
    expect(await db.sesiones.count()).toBe(0);
    expect(await db.series.count()).toBe(0);
    expect(terminar).not.toHaveBeenCalled();
  });
});

describe("dolor en el pecho: corta la sesión entera (REQ-F6-18)", () => {
  it("TST-F6-175 al elegir 'pecho' no hay alternativa ni series: solo qué hacer y terminar, sin preguntar por lo que falta", async () => {
    const asignarZona = vi.fn(async (serie: Serie, zona: string) => {
      const ctx = { db, generacion: base.generacion, candado: { esDueno: () => true } };
      await asignarZonaDolor(ctx, serie.id, zona);
      return { alternativa: null, zonaNoDeclarada: false };
    });
    const cambiosPorZona = vi.fn();
    await abrir([hecha(1, { dolor: 6 })], { asignarZona, cambiosPorZona });
    fireEvent.click(boton("pecho"));
    const aviso = await screen.findByRole("alert", { name: "Señal de alarma" });
    expect(aviso).toHaveTextContent(TEXTO_ALARMA_PECHO);
    expect(aviso).toHaveTextContent(/llamá a emergencias \(107 o 911/);
    expect(aviso).toHaveFocus();
    expect(screen.queryByRole("button", { name: /Hecha|alternativa|Siguiente|Descartar/ })).toBeNull();
    expect(cambiosPorZona).not.toHaveBeenCalled();
    expect((await db.series.toArray())[0]).toMatchObject({ zonaDolor: "pecho" });
    fireEvent.click(boton("Terminar sesión"));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
  });

  it("TST-F6-175 una sesión retomada con ese dolor abre en el aviso, y 'Lo marqué por error' vuelve a preguntar la zona", async () => {
    await abrir([hecha(1, { dolor: 6, zonaDolor: "pecho" })]);
    fireEvent.click(boton("Lo marqué por error"));
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
    expect((await db.series.toArray())[0]).toMatchObject({ dolor: 6, zonaDolor: null });
  });
});

describe("dolor de 7 o más en plena sesión y malestar al empezar (REQ-F6-04, REQ-F5-28)", () => {
  const conAlternativa = () => {
    const asignarZona = vi.fn(async (serie: Serie, zona: string) => {
      const ctx = { db, generacion: base.generacion, candado: { esDueno: () => true } };
      await asignarZonaDolor(ctx, serie.id, zona);
      return { alternativa: BIBLIOTECA.find((e) => e.id === "EJ-028") as Ejercicio, zonaNoDeclarada: false };
    });
    return { asignarZona };
  };

  it("TST-F6-180 con 7 o más propone terminar por hoy, y la alternativa aparece solo si la persona decide seguir", async () => {
    await abrir([hecha(1, { dolor: 8 })], conAlternativa());
    fireEvent.click(boton("hombro"));
    expect(await screen.findByText(TEXTO_DESCANSO_POR_DOLOR)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hacer esta alternativa" })).toBeNull();
    fireEvent.click(boton("Seguir con otro ejercicio"));
    expect(boton("Hacer esta alternativa")).toBeInTheDocument();
    fireEvent.click(boton("Terminar por hoy"));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
  });

  it("TST-F6-181 con 4 a 6 ofrece la alternativa directo, sin proponer terminar", async () => {
    await abrir([hecha(1, { dolor: 5 })], conAlternativa());
    fireEvent.click(boton("hombro"));
    expect(await screen.findByRole("button", { name: "Hacer esta alternativa" })).toBeInTheDocument();
    expect(screen.queryByText(TEXTO_DESCANSO_POR_DOLOR)).toBeNull();
    expect(screen.queryByRole("button", { name: "Terminar por hoy" })).toBeNull();
  });

  it("TST-F5-152 'Hoy me siento mal' dice qué conviene y 'Descansar hoy' descarta la sesión recién abierta", async () => {
    await abrir([]);
    fireEvent.click(boton("Hoy me siento mal"));
    const aviso = screen.getByRole("region", { name: "Hoy me siento mal" });
    expect(aviso).toHaveFocus();
    expect(aviso).toHaveTextContent(/107 o 911/);
    fireEvent.click(boton("Seguir con la sesión"));
    expect(screen.queryByRole("region", { name: "Hoy me siento mal" })).toBeNull();
    fireEvent.click(boton("Hoy me siento mal"));
    fireEvent.click(boton("Descansar hoy"));
    await waitFor(() => expect(alDescartada).toHaveBeenCalledTimes(1));
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F5-153 con una serie hecha ya no se ofrece: descartar borraría lo entrenado", async () => {
    await abrir([hecha(1)]);
    expect(screen.queryByRole("button", { name: "Hoy me siento mal" })).toBeNull();
    expect(boton("Terminar sesión")).toBeInTheDocument();
  });
});
