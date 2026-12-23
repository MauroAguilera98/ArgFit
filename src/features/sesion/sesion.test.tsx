// REQ-F5-24 · TST-F5-158 · TASK-D3-33
// REQ-F5-22 · TST-F5-151 · TASK-D3-28
// REQ-F5-16 · TST-F5-150 · TASK-F5-30
// REQ-F5-27 · TST-F5-112 · TST-F5-113 · TST-F5-114 · TST-F5-115 · TST-F5-116 · TST-F5-121 · TASK-F5-26
// REQ-F5-01 · REQ-F5-02 · TST-F5-106 · TST-F5-107 · TST-F5-108 · TST-F5-109 · TST-F5-111 · TASK-F5-23
// REQ-F5-01 · REQ-F5-17 · TST-F5-111 · TST-F5-125 · TST-F5-127 · TASK-D3-18
// REQ-F5-01 · REQ-F5-02 · TST-F5-128 · TST-F5-129 · TST-F5-130 · TST-F5-131 · TASK-D3-18
// REQ-F5-22 · TST-F5-059 · TST-F5-060 · TASK-F5-12 · DES-F5-01 · TST-F5-065 · TST-F5-066 · TST-F5-067 · TST-F5-068 · TASK-F5-14 · TST-F5-074 · TASK-F5-16 · TASK-D1-06 · TST-F5-078 · TST-F5-079 · TASK-F5-18 · TASK-F5-19 · DES-D4-28 · TST-F5-081 · TST-F5-082 · TASK-D4-62 · TASK-D4-64 · TST-F5-085 · TST-F5-086 · TASK-D4-68
// TST-F5-083 · TST-F5-084 · TASK-F5-20 · TASK-D4-60 · TASK-D4-74 · TST-F5-092 · TST-F5-093 · TASK-D3-15 · DES-D4-53 · REQ-F6-03 · TST-F6-071 · TST-F6-078
// REQ-F1-08 · REQ-F5-17 · TST-F5-045 · TASK-F5-05 · REQ-F5-18 · TST-F5-037 · TST-F5-038 · TST-F5-039 · TASK-D4-18 · REQ-F5-01 · REQ-F5-02 · REQ-F5-10 · REQ-F6-03 · REQ-F6-10 · REQ-F5-16 · TST-F5-001 · TST-F5-002 · TST-F5-003 · TST-F5-004 · TST-F5-021 · TST-F5-022 · TST-F5-034 · TST-F6-008 · TST-F6-028 · TST-F6-029 · TST-F6-030 · TST-F6-031 · TST-F5-053 · TST-F5-054 · TST-F5-055 · TST-F5-056 · TASK-F5-10 · REQ-F5-21 · TST-F5-042 · TST-F5-043 · TST-F5-044 · TASK-F5-01 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · TASK-F5-04 · TASK-F5-06 · REQ-F5-23 · TST-F5-061 · TST-F5-062 · TST-F5-063 · TST-F5-064 · TASK-F5-13 · REQ-F5-24 · TST-F5-069 · TST-F5-070 · TST-F5-071 · TASK-F5-15
// REQ-F5-03 · REQ-F5-05 · REQ-F5-13 · TST-F5-100 · TST-F5-101 · TST-F5-102 · TST-F5-103 · TASK-F5-22
// REQ-F5-13 · TST-F5-136 · TST-F5-137 · TST-F5-138 · TASK-D2-09
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA, dosMancuernas, unilateral } from "../../catalogo/biblioteca";
import type { Medida } from "../../catalogo/medida";
import { TEXTOS_FICHA } from "../../catalogo/textosFicha";
import { ejercicioCarga } from "../../data/ajustes";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../../data/baseDePrueba";
import { ErrorCandado } from "../../data/candado";
import { ErrorGuardado } from "../../data/escribir";
import { asignarZonaDolor, guardarSerie, idDeSerie } from "../../data/series";
import { empezarSesion } from "../../data/sesiones";
import { adaptarDia } from "../../domain/adaptarDia";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { Ejercicio, EjercicioBase, Serie, Sesion as SesionGuardada } from "../../domain/tipos";
import { cargaEscrita, PASO_VISTA, parsearCentesimas } from "../../domain/unidades";
import css from "../../ui/tema.css?raw";
import { MENSAJE_SERIE_SIN_ESPACIO, MENSAJE_SIN_ESPACIO } from "../errorGuardar";
import { ChequeoZonas } from "./ChequeoZonas";
import { Movilidad } from "./Movilidad";
import { PasoAPaso } from "./PasoAPaso";
import {
  cargaSugeridaComoTexto,
  MENSAJE_OTRA_PESTANA,
  SerieForm,
  type SerieValida,
  TEXTO_RIR,
  validarValores,
} from "./Serie";
import { type DatosSesion, type FichaSesion, type ServiciosSesion, Sesion } from "./Sesion";

afterEach(cleanup);

type DatosResumenMinimo = Awaited<ReturnType<ServiciosSesion["terminar"]>>;

const PRESS = BIBLIOTECA.find((e) => e.id === "EJ-025") as Ejercicio; // press banca con barra, paso 1,25 kg
let base: BaseDePrueba;
let db: BaseDePrueba["db"];
let sesionId: string;
let toques = 0;
const tocar = (el: Element) => {
  toques++;
  fireEvent.click(el);
};

const ficha = (ejercicio: EjercicioBase = PRESS, posicion = 0, series = 3): FichaSesion => ({
  posicion,
  ejercicio,
  series,
  repsMin: 6,
  repsMax: 10,
  descansoSeg: 90,
  modo: "kg",
  paso: typeof ejercicio.paso === "number" ? ejercicio.paso : 0,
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
});

async function abrirSesion(): Promise<SesionGuardada> {
  const generacion = base.generacion;
  const r = await empezarSesion(
    { db, generacion, candado: { esDueno: () => true } },
    {
      id: sesionId,
      tipo: "fuerza",
      ahora: Date.now() - 60_000,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: PRESS.id, series: 3, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    },
  );
  return r.sesion;
}

async function servicios(o: Partial<ServiciosSesion> = {}): Promise<ServiciosSesion> {
  const generacion = base.generacion;
  const ctx = { db, generacion, candado: { esDueno: () => true } };
  return {
    guardar: (serie, sobreTope) =>
      guardarSerie(ctx, { serie, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope }),
    asignarZona: async (serie, zona) => {
      await asignarZonaDolor(ctx, serie.id, zona);
      return { alternativa: BIBLIOTECA.find((e) => e.id === "EJ-026") ?? null, zonaNoDeclarada: false };
    },
    alternativa: async () => null,
    fichaDe: async (posicion, ejercicio) => ficha(ejercicio, posicion),
    declararZona: async () => undefined,
    marcar: async () => undefined,
    terminar: vi.fn().mockResolvedValue({ sesion: null, series: [], proximas: [] }),
    seguirAqui: async () => true,
    sugerirProfesional: async (serie) => (await db.bloqueos.get(serie.id)) !== undefined,
    ...o,
  };
}

const datos = (sesion: SesionGuardada, series: Serie[] = [], o: Partial<DatosSesion> = {}): DatosSesion => ({
  sesion,
  series,
  fichas: [ficha()],
  unidad: "kg",
  duena: true,
  ...o,
});

const guardadas = () => db.series.toArray();
/** La primera serie de cada ejercicio arranca sin RIR (REQ-F5-01, TASK-F5-23): se elige con un toque antes de "Hecha". */
const elegirRir = (n = 2) => fireEvent.click(screen.getByRole("button", { name: `RIR ${n}` }));
const escribir = (etiqueta: RegExp, valor: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

beforeEach(async () => {
  base = await abrirBaseDePrueba();
  db = base.db;
  sesionId = `ses-${crypto.randomUUID()}`;
  toques = 0;
});
afterEach(async () => {
  await cerrarBaseDePrueba(base);
});

const serieGuardada = (n: number, o: Partial<Serie> = {}): Serie => ({
  id: idDeSerie(sesionId, 0, PRESS.id, n),
  sesionId,
  ejercicioId: PRESS.id,
  diaLogico: "",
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
  confirmadaEn: Date.now() - 30_000,
  ...o,
});

describe("registrar una serie (DES-F5-01)", () => {
  it("TST-F5-001 repetir la serie anterior se confirma en 3 toques o menos y queda guardada igual", async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
    await db.series.put(previa);
    render(<Sesion datos={datos(sesion, [previa])} servicios={await servicios()} />);
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("60");
    expect(screen.getByLabelText(/^Repeticiones/)).toHaveValue("8");
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    expect(toques).toBeLessThanOrEqual(3);
    const [, segunda] = (await guardadas()).sort((a, b) => (a.id < b.id ? -1 : 1));
    expect(segunda).toMatchObject({ carga: 6000, reps: 8, rir: 2, dolor: 0, punzante: false });
  });

  it("TST-F5-002 bajar las reps a 7 con el botón de menos guarda 7 reps y deja precargados los demás valores", async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
    await db.series.put(previa);
    render(<Sesion datos={datos(sesion, [previa])} servicios={await servicios()} />);
    tocar(screen.getByRole("button", { name: "Menos repeticiones" }));
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    const nueva = (await guardadas()).find((s) => s.id.endsWith(":2"));
    expect(nueva).toMatchObject({ reps: 7, carga: 6000, rir: 2 });
    expect(toques).toBeLessThanOrEqual(2);
  });

  it("TST-F5-002 los botones de carga mueven de a un paso del equipo (1,25 kg) y el de más sube", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const carga = screen.getByLabelText(/^Carga/) as HTMLInputElement;
    escribir(/^Carga/, "60");
    tocar(screen.getByRole("button", { name: "Más carga" }));
    expect(carga.value).toBe("61,25");
    tocar(screen.getByRole("button", { name: "Menos carga" }));
    tocar(screen.getByRole("button", { name: "Menos carga" }));
    expect(carga.value).toBe("58,75");
  });

  it("TST-F5-003 acepta coma y punto: 82,25 kg × 6 con RIR 3 queda guardada", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    escribir(/^Carga/, "82,25");
    escribir(/^Repeticiones/, "6");
    elegirRir(3);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ carga: 8225, cargaIngresada: 82.25, reps: 6, rir: 3, unidad: "kg" });
  });

  it("TST-F5-004 cada valor fuera de rango se rechaza con su rango válido y no se guarda nada", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    // Sin RIR elegido (la primera serie arranca así, TASK-F5-23): se rechaza con el rango y no se guarda.
    escribir(/^Carga/, "60");
    escribir(/^Repeticiones/, "8");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Falta el RIR: elegí de 0 a 5/);
    expect(await guardadas()).toHaveLength(0);
    elegirRir(2);
    const casos: [RegExp, string, RegExp][] = [
      [/^Carga/, "999", /0 a 500 kg/],
      [/^Carga/, "82,3", /de a 0,25/],
      [/^Carga/, "", /0 a 500 kg/],
      [/^Repeticiones/, "0", /1 a 100/],
    ];
    for (const [campo, valor, rango] of casos) {
      escribir(/^Carga/, "60");
      escribir(/^Repeticiones/, "8");
      escribir(campo, valor);
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      const alerta = await screen.findByRole("alert");
      expect(alerta.textContent).toMatch(rango);
      expect(screen.getByLabelText(campo)).toHaveAttribute("aria-invalid", "true");
      // El foco va al campo con el error (TASK-F5-23).
      expect(screen.getByLabelText(campo)).toHaveFocus();
      expect(await guardadas()).toHaveLength(0);
    }
    // El RIR ya no se escribe (se elige entre 0 y 5): un −1 que llegara igual a la validación se rechaza con su rango.
    const r = validarValores({ carga: "60", reps: "8", rir: "-1" }, "kg", "kg");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.rir).toMatch(/0 a 5/);
  });

  it("TST-F5-034 el error queda ligado al campo para que el lector lo anuncie con el rango", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    escribir(/^Repeticiones/, "0");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    const campo = screen.getByLabelText(/^Repeticiones/);
    const idError = campo.getAttribute("aria-describedby") ?? "";
    expect(idError).not.toBe("");
    expect(document.getElementById(idError)?.textContent).toMatch(/1 a 100/);
  });

  it("TST-F5-022 una serie sin tocar la escala de dolor queda guardada con dolor 0 y sin cortar", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ dolor: 0, punzante: false, zonaDolor: null });
    expect(screen.queryByText(/dónde te duele/i)).toBeNull();
  });

  it("TST-F6-008 una carga sobre el tope semanal pide confirmar y, si cancela, no se registra", async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
    const f = ficha();
    const conReferencia: FichaSesion = {
      ...f,
      sugerencia: {
        ...f.sugerencia,
        datos: { ...f.sugerencia.datos, referencia: 10000, estricto: false },
        topeSemana: 11000,
      },
    };
    const guardar = vi.fn(async (serie: Serie, sobreTope: boolean) => {
      const ctx = { db, generacion: base.generacion, candado: { esDueno: () => true } };
      return guardarSerie(ctx, { serie, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope });
    });
    render(
      <Sesion datos={datos(sesion, [previa], { fichas: [conReferencia] })} servicios={await servicios({ guardar })} />,
    );
    escribir(/^Carga/, "115");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(/tope semanal/i);
    expect(guardar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar la carga" }));
    expect(guardar).not.toHaveBeenCalled();
    expect(await guardadas()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    fireEvent.click(await screen.findByRole("button", { name: "Confirmar y guardar" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ carga: 11500 }), true));
    expect((await db.confirmaciones.toArray()).some((c) => c.tipo === "sobre-tope")).toBe(true);
  });
});

describe("carga precargada con la unidad cambiada (REQ-F1-08, REQ-F5-01)", () => {
  /** La ficha con una sugerencia que viene de un historial en la otra unidad (100 lb = 4536 centésimas de kg). */
  const conSugerencia = (carga: number): FichaSesion => {
    const f = ficha();
    return { ...f, sugerencia: { ...f.sugerencia, carga } };
  };

  it("TST-F5-001 historial en lb y unidad en kg: la carga precargada cae en la grilla de 0,25 kg sin pasarse y se confirma", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { fichas: [conSugerencia(4536)] })} servicios={await servicios()} />);
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("45,25");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    const [guardada] = await guardadas();
    expect(guardada?.carga).toBeLessThanOrEqual(4536);
    expect((guardada?.carga ?? 1) % 25).toBe(0);
    expect(screen.queryByText(/de a 0,25/)).toBeNull();
  });

  it("TST-F5-001 historial en kg y unidad en lb: la carga precargada cae en la grilla de 0,5 lb sin pasarse", async () => {
    const sesion = await abrirSesion();
    render(
      <Sesion
        datos={datos(sesion, [], { fichas: [conSugerencia(4500)], unidad: "lb" })}
        servicios={await servicios()}
      />,
    );
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("99");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]?.carga).toBeLessThanOrEqual(4500);
  });

  it("TST-F5-001 la precarga baja a la grilla, no va al más cercano: 45,80 kg se precarga 100,5 lb (no 101) y 45,20 kg, 45 kg", async () => {
    // 4580 centésimas de kg = 100,97 lb: al más cercano serían 101 lb (45,81 kg), por encima de la sugerencia.
    expect(cargaSugeridaComoTexto(4580, "lb")).toBe("100,5");
    // 45,20 kg está a 0,05 de 45,25: al más cercano subiría.
    expect(cargaSugeridaComoTexto(4520, "kg")).toBe("45");
    const sesion = await abrirSesion();
    render(
      <Sesion
        datos={datos(sesion, [], { fichas: [conSugerencia(4580)], unidad: "lb" })}
        servicios={await servicios()}
      />,
    );
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("100,5");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]?.carga).toBeLessThanOrEqual(4580);
  });

  it("TST-F5-001 invariante: en kg y en lb la precarga cae en la grilla y, vuelta a kg, nunca supera la sugerencia", () => {
    for (let sugerida = 0; sugerida <= 50_000; sugerida += 1) {
      for (const unidad of ["kg", "lb"] as const) {
        const texto = cargaSugeridaComoTexto(sugerida, unidad);
        const enUnidad = parsearCentesimas(texto);
        const enKg = cargaEscrita(texto, unidad)?.centesimas;
        if (enUnidad === null || enKg === undefined || enUnidad % PASO_VISTA[unidad] !== 0 || enKg > sugerida) {
          throw new Error(`${sugerida} en ${unidad}: ${texto}`);
        }
      }
    }
  });

  it("TST-F5-002 desde una carga fuera de la grilla, los botones − y + caen siempre en la grilla de la unidad", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const carga = screen.getByLabelText(/^Carga/) as HTMLInputElement;
    escribir(/^Carga/, "45,36");
    tocar(screen.getByRole("button", { name: "Más carga" }));
    expect(carga.value).toBe("46,5");
    escribir(/^Carga/, "45,36");
    tocar(screen.getByRole("button", { name: "Menos carga" }));
    expect(carga.value).toBe("44");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]?.carga).toBe(4400);
  });

  it("TST-F5-002 en lb, desde una carga fuera de la grilla, − y + caen en la grilla de 0,5 lb", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { unidad: "lb" })} servicios={await servicios()} />);
    const carga = screen.getByLabelText(/^Carga/) as HTMLInputElement;
    escribir(/^Carga/, "99,21");
    tocar(screen.getByRole("button", { name: "Más carga" }));
    expect(carga.value).toBe("99,5");
    escribir(/^Carga/, "99,21");
    tocar(screen.getByRole("button", { name: "Menos carga" }));
    expect(carga.value).toBe("98,5");
  });
});

describe("aviso del tope de la semana después de un salto con menos reps (REQ-F6-03, D138)", () => {
  /** Referencia de 8 kg y el tope de la semana que da el motor tras el salto a 10 kg: 10 kg exactos, sin multiplicar. */
  const conSalto = (regla: FichaSesion["sugerencia"]["regla"]): FichaSesion => {
    const f = ficha();
    return {
      ...f,
      sugerencia: {
        ...f.sugerencia,
        carga: 1000,
        regla,
        datos: { ...f.sugerencia.datos, referencia: 800, estricto: false },
        topeSemana: 1000,
      },
    };
  };
  const confirmarCon = async (regla: FichaSesion["sugerencia"]["regla"], carga: string) => {
    const sesion = await abrirSesion();
    const guardar = vi.fn(async (serie: Serie, sobreTope: boolean) => {
      const ctx = { db, generacion: base.generacion, candado: { esDueno: () => true } };
      return guardarSerie(ctx, { serie, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope });
    });
    render(
      <Sesion datos={datos(sesion, [], { fichas: [conSalto(regla)] })} servicios={await servicios({ guardar })} />,
    );
    escribir(/^Carga/, carga);
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    return guardar;
  };

  it("TST-F6-071 el jueves, después del salto de 8 a 10 kg: 10 kg se guardan sin el aviso del tope semanal", async () => {
    const guardar = await confirmarCon("misma-carga", "10");
    await waitFor(() => expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ carga: 1000 }), false));
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("TST-F6-071 el jueves, después del salto de 8 a 10 kg: 10,5 kg muestran el aviso y no se guardan sin confirmar", async () => {
    const guardar = await confirmarCon("misma-carga", "10,5");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(/tope semanal/i);
    expect(guardar).not.toHaveBeenCalled();
  });

  it("TST-F6-078 con la sugerencia del salto a 10 kg (antes de usarlo): 11 kg piden confirmar", async () => {
    const guardar = await confirmarCon("salto-menos-reps", "11");
    expect(await screen.findByRole("alertdialog")).toHaveTextContent(/tope semanal/i);
    expect(guardar).not.toHaveBeenCalled();
  });

  it("TST-F6-078 con la sugerencia del salto a 10 kg (antes de usarlo): los 10 kg sugeridos se guardan sin aviso", async () => {
    const guardar = await confirmarCon("salto-menos-reps", "10");
    await waitFor(() => expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ carga: 1000 }), false));
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});

describe("carga sobre el tope con el diálogo abierto (REQ-F6-03, REQ-F6-04)", () => {
  const conReferencia = (): FichaSesion => {
    const f = ficha();
    return {
      ...f,
      sugerencia: {
        ...f.sugerencia,
        datos: { ...f.sugerencia.datos, referencia: 10000, estricto: false },
        topeSemana: 11000,
      },
    };
  };
  const abrirDialogo = async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
    const guardar = vi.fn(async (serie: Serie, sobreTope: boolean) => {
      const ctx = { db, generacion: base.generacion, candado: { esDueno: () => true } };
      return guardarSerie(ctx, { serie, modo: "kg", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope });
    });
    render(
      <Sesion
        datos={datos(sesion, [previa], { fichas: [conReferencia()] })}
        servicios={await servicios({ guardar })}
      />,
    );
    escribir(/^Carga/, "115");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await screen.findByRole("alertdialog");
    return guardar;
  };

  it("TST-F6-008 el diálogo es modal y deja fijas la carga, las repeticiones y el RIR mientras está abierto", async () => {
    await abrirDialogo();
    expect(screen.getByRole("alertdialog")).toHaveAttribute("aria-modal", "true");
    for (const campo of [/^Carga \(/, /^Repeticiones/])
      expect(screen.getByLabelText(campo)).toHaveAttribute("readonly");
    for (const n of ["Más carga", "Menos repeticiones"]) expect(screen.getByRole("button", { name: n })).toBeDisabled();
    // El RIR (seis números desde TASK-F5-23) queda fijo: ninguno se puede tocar mientras el aviso está abierto.
    for (const b of within(screen.getByRole("group", { name: /^RIR/ })).getAllByRole("button"))
      expect(b).toBeDisabled();
  });

  it("TST-F6-008 con el diálogo abierto, subir el dolor a 8 y confirmar guarda esa serie con dolor 8, la corta y la bloquea", async () => {
    const guardar = await abrirDialogo();
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 8" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar y guardar" }));
    await waitFor(() =>
      expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ dolor: 8, carga: 11500 }), true),
    );
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
    expect(await db.bloqueos.count()).toBe(1);
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("TST-F5-042 con el aviso abierto, la escala de dolor queda dentro del aviso: con teclado se llega a ella sin cerrarlo", async () => {
    const guardar = await abrirDialogo();
    const aviso = screen.getByRole("alertdialog");
    const dolor = within(aviso).getByRole("button", { name: /^Marcar dolor/ });
    // Tab desde el aviso llega a la escala sin salir de él.
    const visitados = new Set<Element | null>();
    for (let i = 0; i < 6; i++) {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab" });
      visitados.add(document.activeElement);
    }
    expect(visitados.has(dolor)).toBe(true);
    fireEvent.click(dolor);
    fireEvent.click(within(aviso).getByRole("button", { name: "Dolor 6" }));
    // Al elegir, el foco vuelve al botón del dolor, dentro del aviso.
    expect(within(aviso).getByRole("button", { name: /^Marcar dolor, ahora 6/ })).toHaveFocus();
    // Sigue habiendo una sola escala en pantalla, con el valor elegido.
    expect(screen.getAllByRole("button", { name: /^Marcar dolor/ })).toHaveLength(1);
    fireEvent.click(within(aviso).getByRole("button", { name: "Confirmar y guardar" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ dolor: 6 }), true));
  });

  it("TST-F5-150 después de 'Hecha' el foco pasa a lo que la reemplaza: la serie siguiente y, al final, 'Ejercicio hecho'", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { fichas: [ficha(PRESS, 0, 2)] })} servicios={await servicios()} />);
    escribir(/^Carga/, "60");
    elegirRir();
    const hecha = screen.getByRole("button", { name: "Hecha" });
    hecha.focus();
    fireEvent.click(hecha);
    await waitFor(() => expect(screen.getByText("Serie 2 de 2")).toHaveFocus());
    // Sin perder el foco (la persona ya lo movió), no se lo saca de donde está.
    const terminar = screen.getByRole("button", { name: "Hecha" });
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 5_000 });
    terminar.focus();
    fireEvent.click(terminar);
    await waitFor(() => expect(screen.getByText("Ejercicio hecho.")).toHaveFocus());
    vi.useRealTimers();
  });

  it("TST-F5-150 si la serie corta el ejercicio por dolor el foco va al aviso del corte, que dice qué pasó", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [])} servicios={await servicios()} />);
    escribir(/^Carga/, "60");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 5" }));
    const hecha = screen.getByRole("button", { name: "Hecha" });
    hecha.focus();
    fireEvent.click(hecha);
    const corte = await screen.findByRole("region", { name: "Ejercicio cortado por dolor" });
    await waitFor(() => expect(corte).toHaveFocus());
    expect(corte).toHaveAccessibleDescription("Cortamos este ejercicio por el dolor.");
  });

  it("TST-F5-044 mientras la serie se guarda, 'Hecha' se anuncia ocupado y un segundo toque no guarda dos veces", async () => {
    const sesion = await abrirSesion();
    let soltar: () => void = () => undefined;
    const guardar = vi.fn(
      () =>
        new Promise<never>((_ok, falla) => {
          soltar = () => falla(new Error("ARGFIT-PRUEBA"));
        }),
    );
    render(<Sesion datos={datos(sesion, [])} servicios={await servicios({ guardar })} />);
    escribir(/^Carga/, "60");
    elegirRir();
    // Con dolor de 4 o más se sigue esperando lo guardado (TASK-F5-22): es el camino en que "Hecha" queda ocupado. Sin
    // dolor la serie se ve hecha al toque y el doble toque lo cubre TST-F5-103.
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 5" }));
    const hecha = screen.getByRole("button", { name: "Hecha" });
    expect(hecha).not.toHaveAttribute("aria-busy");
    fireEvent.click(hecha);
    fireEvent.click(hecha);
    await waitFor(() => expect(hecha).toHaveAttribute("aria-busy", "true"));
    expect(hecha).toHaveAttribute("aria-disabled", "true");
    expect(guardar).toHaveBeenCalledTimes(1);
    soltar();
    await waitFor(() => expect(screen.getByRole("button", { name: "Hecha" })).not.toHaveAttribute("aria-busy"));
  });

  it("TST-F5-042 con el aviso abierto, Tab y Mayús + Tab no sacan el foco del aviso", async () => {
    await abrirDialogo();
    const aviso = screen.getByRole("alertdialog");
    expect(aviso).toHaveFocus();
    for (const shiftKey of [false, true]) {
      for (let i = 0; i < 5; i++) {
        fireEvent.keyDown(document.activeElement ?? document.body, { key: "Tab", shiftKey });
        expect(aviso.contains(document.activeElement)).toBe(true);
        expect(document.activeElement).not.toBe(aviso);
      }
    }
  });

  it("TST-F5-043 elegir 'Cambiar la carga' cierra el aviso y devuelve el foco a 'Hecha', también si se abrió con Enter desde la carga", async () => {
    await abrirDialogo();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar la carga" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    const hecha = screen.getByRole("button", { name: "Hecha" });
    await waitFor(() => expect(hecha).toHaveFocus());
    expect(hecha).toBeEnabled();
    // Enter en el campo de la carga envía el formulario: el aviso se abre y al cerrarlo el foco va a "Hecha".
    const carga = screen.getByLabelText(/^Carga \(/);
    carga.focus();
    fireEvent.submit(carga.closest("form") as HTMLFormElement);
    expect(await screen.findByRole("alertdialog")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar la carga" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Hecha" })).toHaveFocus());
  });

  it("TST-F5-043 confirmar desde el aviso sin dolor también devuelve el foco a 'Hecha'", async () => {
    const guardar = await abrirDialogo();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar y guardar" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    // Sin dolor la serie no se corta: "Hecha" sigue en pantalla y recibe el foco.
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Hecha" })).toContain(document.activeElement));
  });

  it("TST-F6-008 confirmar sin tocar el dolor guarda con dolor 0 y sin cortar", async () => {
    const guardar = await abrirDialogo();
    fireEvent.click(screen.getByRole("button", { name: "Confirmar y guardar" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ dolor: 0 }), true));
    expect(screen.queryByText(/dónde te duele/i)).toBeNull();
  });
});

describe("dolor sin frenar (REQ-F5-10)", () => {
  describe("calentamiento, cierre y referencia (REQ-F5-21, D102)", () => {
    const otro = BIBLIOTECA.filter((e) => e.id !== PRESS.id).slice(0, 3);
    const bloque = (titulo: string) => ({
      titulo,
      ...(titulo === "Estiramientos"
        ? { id: "calma" as const }
        : titulo === "Refuerzo de postura"
          ? { id: "cierre" as const }
          : {}),
      pasos: otro.map((e, i) => ({ clave: `${titulo}-${i}`, ejercicioId: e.id, nombre: e.nombre, segundos: 30 })),
    });

    it("TST-F5-053 el calentamiento se ve como opcional, con el primer ejercicio y sus pasos; 'Listo' muestra el segundo", async () => {
      const sesion = await abrirSesion();
      const marcar = vi.fn().mockResolvedValue(undefined);
      render(
        <Sesion
          datos={datos(sesion, [], { bloques: [bloque("Calentamiento"), bloque("Refuerzo de postura")] })}
          servicios={await servicios({ marcar })}
        />,
      );
      const seccion = screen.getByRole("region", { name: "Calentamiento" });
      expect(within(seccion).getByText("Opcional")).toBeInTheDocument();
      const tarjeta = within(seccion).getByRole("article", { name: "Ejercicio actual: Calentamiento" });
      expect(tarjeta).toHaveTextContent("Ejercicio 1 de 3");
      expect(within(tarjeta).getByText("Cómo se hace")).toBeInTheDocument();
      fireEvent.click(within(seccion).getByRole("button", { name: `Listo: ${otro[0]?.nombre}` }));
      await waitFor(() => expect(tarjeta).toHaveTextContent("Ejercicio 2 de 3"));
      expect(marcar).toHaveBeenCalledWith(["Calentamiento-0"]);
    });

    it("TST-F5-054 'Saltear el calentamiento' no marca nada y la sesión de fuerza sigue disponible", async () => {
      const sesion = await abrirSesion();
      const marcar = vi.fn().mockResolvedValue(undefined);
      render(
        <Sesion
          datos={datos(sesion, [], { bloques: [bloque("Calentamiento")] })}
          servicios={await servicios({ marcar })}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
      await waitFor(() =>
        expect(screen.queryByRole("article", { name: "Ejercicio actual: Calentamiento" })).toBeNull(),
      );
      expect(marcar).not.toHaveBeenCalledWith(expect.arrayContaining(["Calentamiento-0"]));
      expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
    });

    it("TST-F5-055 el ejercicio de fuerza actual muestra Cómo se hace, Errores comunes y Cuándo parar", async () => {
      const sesion = await abrirSesion();
      render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
      expect(screen.getByText("Cómo se hace")).toBeInTheDocument();
      expect(screen.getByText("Errores comunes")).toBeInTheDocument();
      expect(screen.getByText("Cuándo parar")).toBeInTheDocument();
    });

    it("TST-F5-055 la referencia de la sesión muestra los pasos, errores y cuándo parar del catálogo de textos, letra por letra", async () => {
      const textos = TEXTOS_FICHA[PRESS.id];
      if (textos === undefined) throw new Error(`faltan los textos de ${PRESS.id}`);
      const sesion = await abrirSesion();
      render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
      const referencia = screen.getByText("Cómo se hace").closest("details");
      if (referencia === null) throw new Error("falta la referencia");
      for (const p of textos.pasos) expect(within(referencia).getByText(p)).toBeInTheDocument();
      for (const x of textos.errores) expect(within(referencia).getByText(x)).toBeInTheDocument();
      expect(within(referencia).getByText(textos.cuandoParar)).toBeInTheDocument();
    });

    it("TST-F5-066 durante la rutina la explicación arranca plegada y se abre con un toque", async () => {
      const sesion = await abrirSesion();
      render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
      const resumen = screen.getByText("Cómo se hace");
      expect(resumen.closest("details")).not.toHaveAttribute("open");
      fireEvent.click(resumen);
      expect(resumen.closest("details")).toHaveAttribute("open");
    });

    it("TST-F5-066 en los bloques de a un ejercicio la explicación también arranca plegada", async () => {
      const sesion = await abrirSesion();
      render(
        <Sesion datos={datos(sesion, [], { bloques: [bloque("Calentamiento")] })} servicios={await servicios()} />,
      );
      const seccion = screen.getByRole("region", { name: "Calentamiento" });
      expect(within(seccion).getByText("Cómo se hace").closest("details")).not.toHaveAttribute("open");
    });

    it("TST-F5-067 el refuerzo de postura no está al pie: se ofrece en el último ejercicio y 'Volver a los ejercicios' regresa", async () => {
      const sesion = await abrirSesion();
      const marcar = vi.fn().mockResolvedValue(undefined);
      render(
        <Sesion
          datos={datos(sesion, [], {
            fichas: [ficha(PRESS, 0), ficha(otro[0] as Ejercicio, 1)],
            bloques: [bloque("Calentamiento"), bloque("Refuerzo de postura")],
          })}
          servicios={await servicios({ marcar })}
        />,
      );
      // Se abre en el calentamiento (TST-F5-078): se saltea para llegar a los ejercicios.
      fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
      expect(screen.queryByRole("region", { name: "Refuerzo de postura" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Seguir con el refuerzo de postura" })).toBeNull();
      // TASK-D4-74 (PV-11): "Ejercicio anterior" y "Siguiente ejercicio" piden 13 rem cada uno: a 360 px se apilan a
      // todo el ancho en vez de partir la etiqueta en dos renglones.
      expect(screen.getByRole("button", { name: "Siguiente ejercicio" }).parentElement).toHaveClass("pasos-ejercicio");
      expect(css).toMatch(/\.pasos-ejercicio button\[type="button"\]\s*\{[^}]*flex:\s*1 1 13rem/);
      fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
      expect(screen.queryByRole("button", { name: "Siguiente ejercicio" })).toBeNull();
      // Con el ejercicio sin hacer, el paso al cierre no se resalta.
      expect(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" })).not.toHaveClass("primario");
      fireEvent.click(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" }));
      const cierre = screen.getByRole("region", { name: "Refuerzo de postura" });
      expect(within(cierre).getByText("Opcional")).toBeInTheDocument();
      // El botón tocado desaparece: el foco pasa al título del cierre.
      await waitFor(() => expect(within(cierre).getByRole("heading", { name: "Refuerzo de postura" })).toHaveFocus());
      // Lo pasado en el cierre se conserva al ir y volver.
      fireEvent.click(within(cierre).getByRole("button", { name: `Pasar: ${otro[0]?.nombre}` }));
      expect(within(cierre).getByText("Ejercicio 2 de 3")).toBeInTheDocument();
      // En el cierre no quedan a la vista el formulario de la serie ni el calentamiento; "Terminar" sigue.
      expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
      expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
      expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
      fireEvent.click(screen.getByRole("button", { name: "Volver a los ejercicios" }));
      expect(screen.queryByRole("region", { name: "Refuerzo de postura" })).toBeNull();
      expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
      await waitFor(() =>
        expect(screen.getByRole("heading", { level: 2, name: new RegExp(otro[0]?.nombre ?? "-") })).toHaveFocus(),
      );
      fireEvent.click(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" }));
      expect(
        within(screen.getByRole("region", { name: "Refuerzo de postura" })).getByText("Ejercicio 2 de 3"),
      ).toBeInTheDocument();
    });

    it("TST-F5-067 sin refuerzo de postura el último ejercicio no ofrece nada después y se termina igual", async () => {
      const sesion = await abrirSesion();
      render(
        <Sesion
          datos={datos(sesion, [], { fichas: [ficha(PRESS, 0)], bloques: [bloque("Calentamiento")] })}
          servicios={await servicios()}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
      expect(screen.queryByRole("button", { name: /refuerzo de postura/ })).toBeNull();
      expect(screen.queryByRole("button", { name: "Siguiente ejercicio" })).toBeNull();
      expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
    });

    it("TST-F5-067 con el último ejercicio cortado por dolor y la zona sin responder, el paso al cierre no se resalta", async () => {
      const sesion = await abrirSesion();
      const cortada = serieGuardada(1, { diaLogico: sesion.diaLogico, dolor: 5 });
      await db.series.put(cortada);
      render(
        <Sesion
          datos={datos(sesion, [cortada], { bloques: [bloque("Calentamiento"), bloque("Refuerzo de postura")] })}
          servicios={await servicios()}
        />,
      );
      expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" })).not.toHaveClass("primario");
    });

    it("TST-F5-067 lo pasado en el calentamiento se conserva al ir al cierre y volver", async () => {
      const sesion = await abrirSesion();
      render(
        <Sesion
          datos={datos(sesion, [], { bloques: [bloque("Calentamiento"), bloque("Refuerzo de postura")] })}
          servicios={await servicios()}
        />,
      );
      const cal = screen.getByRole("region", { name: "Calentamiento" });
      fireEvent.click(within(cal).getByRole("button", { name: `Pasar: ${otro[0]?.nombre}` }));
      expect(within(cal).getByText("Ejercicio 2 de 3")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
      fireEvent.click(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" }));
      fireEvent.click(screen.getByRole("button", { name: "Volver a los ejercicios" }));
      // El calentamiento sigue montado y oculto, con lo resuelto: no vuelve a ofrecerse.
      expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
      expect(screen.getByRole("region", { name: "Calentamiento", hidden: true })).toHaveTextContent(
        /Resolviste el calentamiento/,
      );
    });

    it("TST-F5-067 sin ejercicios de fuerza se ven el calentamiento y el cierre", async () => {
      const sesion = await abrirSesion();
      render(
        <Sesion
          datos={datos(sesion, [], { fichas: [], bloques: [bloque("Calentamiento"), bloque("Refuerzo de postura")] })}
          servicios={await servicios()}
        />,
      );
      expect(screen.getByRole("region", { name: "Calentamiento" })).toBeInTheDocument();
      expect(screen.getByRole("region", { name: "Refuerzo de postura" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Volver a los ejercicios" })).toBeNull();
    });

    describe("estiramientos y refuerzo de postura, cada uno en su etapa (REQ-F5-25, D130)", () => {
      const dos = () => [ficha(PRESS, 0), ficha(otro[0] as Ejercicio, 1)];
      const etapas = () => within(screen.getByRole("list", { name: "Etapas de la sesión" })).getAllByRole("listitem");
      const nombresEtapas = () => etapas().map((e) => (e.textContent ?? "").replace("Hecha: ", ""));
      beforeEach(() => {
        window.scrollTo = vi.fn();
      });
      const alUltimo = () => {
        fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
        fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
      };

      it("TST-F5-074 después de la fuerza van los estiramientos solos, opcionales, y se puede terminar sin hacerlos", async () => {
        const sesion = await abrirSesion();
        const marcar = vi.fn().mockResolvedValue(undefined);
        render(
          <Sesion
            datos={datos(sesion, [], {
              fichas: dos(),
              bloques: [bloque("Calentamiento"), bloque("Estiramientos"), bloque("Refuerzo de postura")],
            })}
            servicios={await servicios({ marcar })}
          />,
        );
        alUltimo();
        expect(screen.queryByRole("region", { name: "Estiramientos" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        const calma = screen.getByRole("region", { name: "Estiramientos" });
        expect(within(calma).getByText("Opcional")).toBeInTheDocument();
        expect(within(calma).getByRole("button", { name: "Saltear los estiramientos" })).toBeInTheDocument();
        // El refuerzo de postura no se ve todavía.
        expect(screen.queryByRole("region", { name: "Refuerzo de postura" })).toBeNull();
        await waitFor(() => expect(within(calma).getByRole("heading", { name: "Estiramientos" })).toHaveFocus());
        fireEvent.click(within(calma).getByRole("button", { name: `Listo: ${otro[0]?.nombre}` }));
        await waitFor(() => expect(marcar).toHaveBeenCalledWith(["Estiramientos-0"]));
        expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
      });

      it("TST-F5-081 al resolver el último estiramiento, con 'Saltear' o con 'Listo', se pasa sola al refuerzo de postura", async () => {
        const sesion = await abrirSesion();
        const marcar = vi.fn().mockResolvedValue(undefined);
        const tresBloques = [bloque("Calentamiento"), bloque("Estiramientos"), bloque("Refuerzo de postura")];
        const { unmount } = render(
          <Sesion
            datos={datos(sesion, [], { fichas: dos(), bloques: tresBloques })}
            servicios={await servicios({ marcar })}
          />,
        );
        alUltimo();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        expect(nombresEtapas()).toEqual(["Calentamiento", "Ejercicios", "Estiramientos", "Refuerzo de postura"]);
        fireEvent.click(screen.getByRole("button", { name: "Saltear los estiramientos" }));
        const cierre = screen.getByRole("region", { name: "Refuerzo de postura" });
        expect(within(cierre).getByText("Opcional")).toBeInTheDocument();
        expect(screen.queryByRole("region", { name: "Estiramientos" })).toBeNull();
        expect(etapas()[3]).toHaveAttribute("aria-current", "step");
        await waitFor(() => expect(within(cierre).getByRole("heading", { name: "Refuerzo de postura" })).toHaveFocus());
        expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
        // Desde el refuerzo no se vuelve a los estiramientos; sí a los ejercicios.
        expect(screen.queryByRole("button", { name: /estiramientos/i })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Volver a los ejercicios" }));
        expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
        unmount();
        // Otra sesión, no una recarga de la misma: sin el ejercicio que quedó a la vista (REQ-F5-30).
        sessionStorage.clear();

        // Con "Listo" en cada estiramiento pasa igual.
        render(
          <Sesion
            datos={datos(sesion, [], { fichas: dos(), bloques: tresBloques })}
            servicios={await servicios({ marcar })}
          />,
        );
        alUltimo();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        const calma = screen.getByRole("region", { name: "Estiramientos" });
        for (const e of otro) fireEvent.click(within(calma).getByRole("button", { name: `Pasar: ${e.nombre}` }));
        expect(await screen.findByRole("region", { name: "Refuerzo de postura" })).toBeVisible();
        expect(screen.queryByRole("region", { name: "Estiramientos" })).toBeNull();
      });

      it("TST-F5-081 con 'Listo' en el último estiramiento pendiente pasa al refuerzo y quedan 'Terminar sesión' y 'Volver a los ejercicios'", async () => {
        const sesion = await abrirSesion();
        const marcar = vi.fn().mockResolvedValue(undefined);
        const tresBloques = [bloque("Calentamiento"), bloque("Estiramientos"), bloque("Refuerzo de postura")];
        render(
          <Sesion
            datos={datos(sesion, [], { fichas: dos(), bloques: tresBloques })}
            servicios={await servicios({ marcar })}
          />,
        );
        alUltimo();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        const calma = screen.getByRole("region", { name: "Estiramientos" });
        // Se pasan todos menos el último, que se resuelve con "Listo".
        for (const e of otro.slice(0, -1))
          fireEvent.click(within(calma).getByRole("button", { name: `Pasar: ${e.nombre}` }));
        expect(screen.getByRole("region", { name: "Estiramientos" })).toBeVisible();
        fireEvent.click(within(calma).getByRole("button", { name: `Listo: ${otro[otro.length - 1]?.nombre}` }));
        expect(await screen.findByRole("region", { name: "Refuerzo de postura" })).toBeVisible();
        expect(screen.queryByRole("region", { name: "Estiramientos" })).toBeNull();
        expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
        expect(screen.getByRole("button", { name: "Volver a los ejercicios" })).toBeVisible();
      });

      it("TST-F5-081 sin estiramientos, el último ejercicio ofrece directo el refuerzo de postura", async () => {
        const sesion = await abrirSesion();
        render(
          <Sesion
            datos={datos(sesion, [], {
              fichas: dos(),
              bloques: [bloque("Calentamiento"), bloque("Refuerzo de postura")],
            })}
            servicios={await servicios()}
          />,
        );
        alUltimo();
        expect(screen.queryByRole("button", { name: /estiramientos/i })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" }));
        expect(screen.getByRole("region", { name: "Refuerzo de postura" })).toBeVisible();
        expect(nombresEtapas()).toEqual(["Calentamiento", "Ejercicios", "Refuerzo de postura"]);
      });

      it("TST-F5-081 en una pestaña que solo mira, los estiramientos ofrecen 'Seguir con el refuerzo de postura'", async () => {
        const sesion = await abrirSesion();
        render(
          <Sesion
            datos={datos(sesion, [], {
              fichas: dos(),
              duena: false,
              bloques: [bloque("Calentamiento"), bloque("Estiramientos"), bloque("Refuerzo de postura")],
            })}
            servicios={await servicios()}
          />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los ejercicios" }));
        fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        expect(screen.getByRole("button", { name: "Saltear los estiramientos" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" }));
        expect(screen.getByRole("region", { name: "Refuerzo de postura" })).toBeVisible();
      });

      it("TST-F5-082 con estiramientos y sin refuerzo de postura, al resolverlos se queda en los estiramientos, con tres etapas", async () => {
        const sesion = await abrirSesion();
        render(
          <Sesion
            datos={datos(sesion, [], { fichas: dos(), bloques: [bloque("Calentamiento"), bloque("Estiramientos")] })}
            servicios={await servicios()}
          />,
        );
        alUltimo();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        fireEvent.click(screen.getByRole("button", { name: "Saltear los estiramientos" }));
        expect(screen.getByRole("region", { name: "Estiramientos" })).toBeVisible();
        expect(screen.getByRole("region", { name: "Estiramientos" })).toHaveTextContent(/Resolviste los estiramientos/);
        expect(screen.queryByRole("region", { name: "Refuerzo de postura" })).toBeNull();
        expect(screen.queryByRole("button", { name: /refuerzo de postura/i })).toBeNull();
        expect(nombresEtapas()).toEqual(["Calentamiento", "Ejercicios", "Estiramientos"]);
        expect(etapas()[2]).toHaveAttribute("aria-current", "step");
        expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
      });
    });

    it("TST-F5-067 con un solo ejercicio y cierre, el paso al cierre está desde el principio", async () => {
      const sesion = await abrirSesion();
      render(
        <Sesion
          datos={datos(sesion, [], { bloques: [bloque("Calentamiento"), bloque("Refuerzo de postura")] })}
          servicios={await servicios()}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
      expect(screen.queryByRole("button", { name: "Ejercicio anterior" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Seguir con el refuerzo de postura" }));
      expect(screen.getByRole("region", { name: "Refuerzo de postura" })).toBeInTheDocument();
    });

    describe("una etapa por vez (REQ-F5-21, DES-D4-28)", () => {
      const tres = () => [bloque("Calentamiento"), bloque("Estiramientos"), bloque("Refuerzo de postura")];
      const dos = [ficha(PRESS, 0), ficha(otro[0] as Ejercicio, 1)];
      const etapas = () => within(screen.getByRole("list", { name: "Etapas de la sesión" })).getAllByRole("listitem");
      beforeEach(() => {
        window.scrollTo = vi.fn();
      });

      it("TST-F5-078 recién empezada se ve solo el calentamiento, sin la fuerza, y la sesión dice en qué etapa está", async () => {
        const sesion = await abrirSesion();
        render(<Sesion datos={datos(sesion, [], { fichas: dos, bloques: tres() })} servicios={await servicios()} />);
        expect(screen.getByRole("region", { name: "Calentamiento" })).toBeVisible();
        // Nada de la fuerza a la vista: ni el progreso, ni las tarjetas, ni la serie, ni los pasos entre ejercicios.
        expect(screen.queryByRole("region", { name: "Progreso de la sesión" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
        expect(screen.queryByRole("heading", { name: new RegExp(PRESS.nombre) })).toBeNull();
        expect(screen.queryByRole("button", { name: "Siguiente ejercicio" })).toBeNull();
        expect(screen.queryByRole("button", { name: /^Seguir con los estiramientos/ })).toBeNull();
        // El indicador: tres etapas y la actual marcada.
        expect(etapas().map((e) => e.textContent)).toEqual([
          "Calentamiento",
          "Ejercicios",
          "Estiramientos",
          "Refuerzo de postura",
        ]);
        expect(etapas()[0]).toHaveAttribute("aria-current", "step");
        expect(etapas().filter((e) => e.hasAttribute("aria-current"))).toHaveLength(1);
        // "Terminar sesión" no queda bloqueado por el calentamiento.
        expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
      });

      it("TST-F5-078 una pestaña que solo mira puede pasar a los ejercicios sin resolver el calentamiento", async () => {
        const sesion = await abrirSesion();
        render(
          <Sesion
            datos={datos(sesion, [], { fichas: dos, bloques: tres(), duena: false })}
            servicios={await servicios()}
          />,
        );
        expect(screen.getByRole("button", { name: "Saltear el calentamiento" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los ejercicios" }));
        expect(screen.getByRole("region", { name: "Progreso de la sesión" })).toBeVisible();
        expect(etapas()[1]).toHaveAttribute("aria-current", "step");
      });

      it("TST-F5-078 ningún bloque ofrece la lista de los ejercicios que vienen", async () => {
        const sesion = await abrirSesion();
        render(<Sesion datos={datos(sesion, [], { fichas: dos, bloques: tres() })} servicios={await servicios()} />);
        const sinLista = () => {
          expect(screen.queryByText(/^Ver los ejercicios de/)).toBeNull();
          expect(screen.queryByRole("region", { name: /^Lista de/, hidden: true })).toBeNull();
          expect(screen.queryByRole("button", { name: /^Marcar como hecho/, hidden: true })).toBeNull();
        };
        sinLista();
        fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
        fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        sinLista();
      });

      it("TST-F5-078 'Saltear el calentamiento' lleva a los ejercicios, sin el calentamiento, con el foco y la página arriba", async () => {
        const sesion = await abrirSesion();
        const marcar = vi.fn().mockResolvedValue(undefined);
        render(
          <Sesion
            datos={datos(sesion, [], { fichas: dos, bloques: tres() })}
            servicios={await servicios({ marcar })}
          />,
        );
        fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
        expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
        expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
        expect(screen.getByRole("region", { name: "Progreso de la sesión" })).toBeInTheDocument();
        // Saltear no marca nada ni bloquea.
        expect(marcar).not.toHaveBeenCalled();
        expect(etapas()[1]).toHaveAttribute("aria-current", "step");
        expect(etapas()[0]).toHaveTextContent("Hecha: Calentamiento");
        expect(etapas()[2]).not.toHaveAttribute("aria-current");
        await waitFor(() =>
          expect(screen.getByRole("heading", { level: 2, name: new RegExp(PRESS.nombre) })).toHaveFocus(),
        );
        expect(window.scrollTo).toHaveBeenCalled();
        // No hay camino de vuelta al calentamiento.
        expect(screen.queryByRole("button", { name: /calentamiento/i })).toBeNull();
      });

      it("TST-F5-078 'Listo' en el último ejercicio del calentamiento pasa a los ejercicios; con uno pendiente, no", async () => {
        const sesion = await abrirSesion();
        const marcar = vi.fn().mockResolvedValue(undefined);
        render(
          <Sesion
            datos={datos(sesion, [], { fichas: dos, bloques: tres() })}
            servicios={await servicios({ marcar })}
          />,
        );
        const cal = screen.getByRole("region", { name: "Calentamiento" });
        for (const e of otro.slice(0, 2)) {
          fireEvent.click(within(cal).getByRole("button", { name: `Listo: ${e.nombre}` }));
          await waitFor(() => expect(marcar).toHaveBeenCalledTimes(otro.indexOf(e) + 1));
        }
        expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
        expect(within(cal).getByText("Ejercicio 3 de 3")).toBeInTheDocument();
        fireEvent.click(within(cal).getByRole("button", { name: `Listo: ${otro[2]?.nombre}` }));
        expect(await screen.findByRole("button", { name: "Hecha" })).toBeInTheDocument();
        expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
        expect(marcar).toHaveBeenLastCalledWith(otro.map((_, i) => `Calentamiento-${i}`));
      });

      it("TST-F5-078 pasar todos los ejercicios del calentamiento también lleva a los ejercicios", async () => {
        const sesion = await abrirSesion();
        render(<Sesion datos={datos(sesion, [], { fichas: dos, bloques: tres() })} servicios={await servicios()} />);
        for (const e of otro) {
          const cal = screen.getByRole("region", { name: "Calentamiento" });
          fireEvent.click(within(cal).getByRole("button", { name: `Pasar: ${e.nombre}` }));
        }
        expect(await screen.findByRole("button", { name: "Hecha" })).toBeInTheDocument();
        expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
      });

      it("TST-F5-078 la etapa de después es una sola: el último ejercicio ofrece pasar y 'Volver a los ejercicios' regresa", async () => {
        const sesion = await abrirSesion();
        render(<Sesion datos={datos(sesion, [], { fichas: dos, bloques: tres() })} servicios={await servicios()} />);
        fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
        fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        expect(screen.getByRole("region", { name: "Estiramientos" })).toBeVisible();
        expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
        expect(etapas()[2]).toHaveAttribute("aria-current", "step");
        expect(etapas()[1]).toHaveTextContent("Hecha: Ejercicios");
        fireEvent.click(screen.getByRole("button", { name: "Volver a los ejercicios" }));
        expect(etapas()[1]).toHaveAttribute("aria-current", "step");
        expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
      });

      it("TST-F5-086 las etapas de la sesión de fuerza siguen igual: indicador, bloques sin lista plegada y 'Saltear' (DES-D4-45)", async () => {
        const sesion = await abrirSesion();
        render(<Sesion datos={datos(sesion, [], { fichas: dos, bloques: tres() })} servicios={await servicios()} />);
        expect(screen.getByRole("list", { name: "Etapas de la sesión" })).toBeInTheDocument();
        const cal = screen.getByRole("region", { name: "Calentamiento" });
        expect(within(cal).getByRole("button", { name: /^Listo:/ })).toBeInTheDocument();
        expect(within(cal).getByRole("button", { name: "Saltear el calentamiento" })).toBeInTheDocument();
        expect(screen.queryByText(/^Ver (todos )?los ejercicios/)).toBeNull();
        fireEvent.click(within(cal).getByRole("button", { name: "Saltear el calentamiento" }));
        expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
        // Ni en los estiramientos ni en el refuerzo de postura hay "Ver todos los ejercicios" ni lista plegada.
        fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
        fireEvent.click(screen.getByRole("button", { name: "Seguir con los estiramientos" }));
        const estiramientos = screen.getByRole("region", { name: "Estiramientos" });
        expect(screen.queryByText(/^Ver (todos )?los ejercicios/)).toBeNull();
        expect(within(estiramientos).queryByText(/ejercicios/i, { selector: "summary" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Saltear los estiramientos" }));
        const refuerzo = screen.getByRole("region", { name: "Refuerzo de postura" });
        expect(screen.queryByText(/^Ver (todos )?los ejercicios/)).toBeNull();
        expect(within(refuerzo).queryByText(/ejercicios/i, { selector: "summary" })).toBeNull();
      });

      it("TST-F5-079 sin calentamiento se ve directo la fuerza, sin indicador si hay una sola etapa", async () => {
        const sesion = await abrirSesion();
        render(<Sesion datos={datos(sesion, [], { fichas: dos })} servicios={await servicios()} />);
        expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
        expect(screen.queryByRole("list", { name: "Etapas de la sesión" })).toBeNull();
        expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
      });

      it("TST-F5-079 con una serie de fuerza registrada abre en los ejercicios, aunque el calentamiento esté sin hacer", async () => {
        const sesion = await abrirSesion();
        const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
        await db.series.put(previa);
        render(
          <Sesion datos={datos(sesion, [previa], { fichas: dos, bloques: tres() })} servicios={await servicios()} />,
        );
        expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
        expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
        expect(etapas()[1]).toHaveAttribute("aria-current", "step");
      });

      it("TST-F5-079 con el calentamiento ya marcado entero abre en los ejercicios", async () => {
        const sesion = await abrirSesion();
        const marcado = { ...sesion, marcasHecho: otro.map((_, i) => `Calentamiento-${i}`) };
        render(<Sesion datos={datos(marcado, [], { fichas: dos, bloques: tres() })} servicios={await servicios()} />);
        expect(screen.queryByRole("region", { name: "Calentamiento" })).toBeNull();
        expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
      });

      it("TST-F5-079 con el calentamiento a medias abre en el calentamiento y 'Terminar sesión' sigue disponible", async () => {
        const sesion = await abrirSesion();
        const media = { ...sesion, marcasHecho: ["Calentamiento-0"] };
        const terminar = vi.fn().mockReturnValue(new Promise(() => undefined));
        render(
          <Sesion
            datos={datos(media, [], { fichas: dos, bloques: tres() })}
            servicios={await servicios({ terminar })}
          />,
        );
        expect(
          within(screen.getByRole("region", { name: "Calentamiento" })).getByText("Ejercicio 2 de 3"),
        ).toBeVisible();
        fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
        fireEvent.click(screen.getByRole("button", { name: "Sí, terminar" }));
        await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
      });

      it("TST-F5-078 sin ejercicios de fuerza no hay etapas: se ven los bloques juntos y sin lista", async () => {
        const sesion = await abrirSesion();
        render(<Sesion datos={datos(sesion, [], { fichas: [], bloques: tres() })} servicios={await servicios()} />);
        expect(screen.queryByRole("list", { name: "Etapas de la sesión" })).toBeNull();
        expect(screen.getByRole("region", { name: "Calentamiento" })).toBeVisible();
        expect(screen.getByRole("region", { name: "Estiramientos" })).toBeVisible();
        expect(screen.queryByText(/^Ver los ejercicios de/)).toBeNull();
      });

      it("TST-F5-085 la sesión de movilidad no tiene la lista ni el desplegable; siguen 'Listo', 'Pasar' y la barra", async () => {
        const sesion = await abrirSesion();
        const marcar = vi.fn().mockResolvedValue(undefined);
        const pasos = otro.map((e, i) => ({ clave: `m-${i}`, ejercicioId: e.id, nombre: e.nombre, segundos: 30 }));
        render(
          <Movilidad
            sesion={sesion}
            titulo="Movilidad"
            pasos={pasos}
            duena
            servicios={{ marcar, terminar: vi.fn() }}
          />,
        );
        // DES-D4-45: ya no hay desplegable "Ver todos los ejercicios" ni lista de filas marcables.
        expect(screen.queryByText("Ver todos los ejercicios")).toBeNull();
        expect(screen.queryByText(/^Ver (todos )?los ejercicios/)).toBeNull();
        expect(screen.queryByRole("list", { name: /^Lista de/, hidden: true })).toBeNull();
        expect(screen.queryByRole("button", { name: /^Marcar como hecho:/, hidden: true })).toBeNull();
        expect(screen.getByRole("progressbar", { name: "Avance: Ejercicios" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: `Pasar: ${otro[0]?.nombre}` })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: `Listo: ${otro[0]?.nombre}` }));
        await waitFor(() => expect(marcar).toHaveBeenCalledWith(["m-0"]));
      });

      it("TST-F5-078 la lista plegada dice 'Ver todos los ejercicios' en movilidad y de qué bloque es en los demás (TASK-D4-60)", () => {
        const pasos = otro.map((e, i) => ({ clave: `m-${i}`, ejercicioId: e.id, nombre: e.nombre, segundos: 30 }));
        const ver = (titulo: string) =>
          render(<PasoAPaso titulo={titulo} pasos={pasos} marcas={[]} soloLectura={false} alMarcar={vi.fn()} />);
        ver("Ejercicios");
        expect(screen.getByText("Ver todos los ejercicios")).toBeInTheDocument();
        expect(screen.queryByText(/ejercicios del ejercicios/)).toBeNull();
        cleanup();
        ver("Calentamiento");
        expect(screen.getByText("Ver los ejercicios del calentamiento")).toBeInTheDocument();
        cleanup();
        ver("Estiramientos");
        expect(screen.getByText("Ver los ejercicios de los estiramientos")).toBeInTheDocument();
        cleanup();
        ver("Refuerzo de postura");
        expect(screen.getByText("Ver los ejercicios del refuerzo de postura")).toBeInTheDocument();
      });

      it("TST-F5-078 el indicador y la fila de la lista se dibujan con las variables del tema y sin estilos en línea", () => {
        expect(css).toMatch(/\.etapas-sesion\s*\{/);
        expect(css).toMatch(/\.etapas-sesion li\[aria-current="step"\]\s*\{[^}]*var\(--acento\)/);
        expect(css).toMatch(/button\.lista-marcable-fila\s*\{[^}]*min-height:\s*44px/);
      });
    });

    it("TST-F5-056 un ejercicio propio sin ficha no muestra explicación y se registra igual", async () => {
      const sesion = await abrirSesion();
      const propio = { ...PRESS, id: "EJP-1" } as Ejercicio;
      render(<Sesion datos={datos(sesion, [], { fichas: [ficha(propio)] })} servicios={await servicios()} />);
      expect(screen.queryByText("Cómo se hace")).toBeNull();
      expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
    });
  });

  it("TST-F5-021 marcar dolor 5 en 2 toques y confirmar corta el ejercicio y pregunta la zona; no hay botón para seguir", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    toques = 0;
    tocar(screen.getByRole("button", { name: /^Marcar dolor/ }));
    tocar(screen.getByRole("button", { name: "Dolor 5" }));
    expect(toques).toBe(2);
    elegirRir();
    tocar(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
    const [serie] = await guardadas();
    expect(serie).toMatchObject({ dolor: 5, zonaDolor: null });
    // El ejercicio se cortó: ya no hay formulario para la serie siguiente.
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
    // El bloqueo (dolor 7 o más) se decide en la misma transacción; con 5 solo corta.
    expect(await db.bloqueos.count()).toBe(0);
  });

  it("TST-F5-021 elegir la zona la guarda en la serie y ofrece la alternativa, sin empujar a seguir", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 5" }));
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    fireEvent.click(await screen.findByRole("button", { name: "hombro" }));
    await waitFor(async () => expect((await guardadas())[0]?.zonaDolor).toBe("hombro"));
    expect(await screen.findByRole("button", { name: /Hacer esta alternativa/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
  });

  describe("marca de nivel en la alternativa del corte por dolor (REQ-F2-03, D76)", () => {
    const INTERMEDIO = BIBLIOTECA.find((e) => e.nivel === "intermedio" && e.id !== PRESS.id) as Ejercicio;
    const PRINCIPIANTE = BIBLIOTECA.find((e) => e.nivel === "principiante") as Ejercicio;
    async function cortarYVerAlternativa(experiencia: string | undefined, alternativa: Ejercicio) {
      const sesion = await abrirSesion();
      const s = await servicios({ asignarZona: async () => ({ alternativa, zonaNoDeclarada: false }) });
      render(<Sesion datos={datos(sesion, [], experiencia === undefined ? {} : { experiencia })} servicios={s} />);
      fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
      fireEvent.click(screen.getByRole("button", { name: "Dolor 5" }));
      elegirRir();
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      fireEvent.click(await screen.findByRole("button", { name: "hombro" }));
      await screen.findByRole("button", { name: /Hacer esta alternativa/ });
      return screen.getByRole("region", { name: "Ejercicio cortado por dolor" });
    }

    it('TST-F2-028 a una persona principiante la alternativa intermedia se le ofrece igual, con la marca "Intermedio"', async () => {
      const corte = await cortarYVerAlternativa("principiante", INTERMEDIO);
      expect(within(corte).getByText(new RegExp(INTERMEDIO.nombre))).toBeInTheDocument();
      const marca = within(corte).getByText("Intermedio");
      expect(marca).toHaveClass("marca-nivel", "marca-nivel-amarillo");
      expect(within(corte).getByRole("button", { name: /Hacer esta alternativa/ })).toBeEnabled();
    });

    it("TST-F2-029 a una persona intermedia no se le muestra ninguna marca en una alternativa intermedia", async () => {
      const corte = await cortarYVerAlternativa("intermedio", INTERMEDIO);
      expect(corte.querySelector(".marca-nivel")).toBeNull();
    });

    it("TST-F2-029 a una persona principiante no se le muestra ninguna marca en una alternativa principiante", async () => {
      const corte = await cortarYVerAlternativa("principiante", PRINCIPIANTE);
      expect(corte.querySelector(".marca-nivel")).toBeNull();
    });

    it("TST-F2-028 en una pestaña que no registra, con el corte ya guardado, la marca se ve igual y el botón queda apagado", async () => {
      const sesion = await abrirSesion();
      const cortada = serieGuardada(1, { dolor: 5, zonaDolor: "hombro" });
      const s = await servicios({ alternativa: async () => INTERMEDIO });
      render(<Sesion datos={datos(sesion, [cortada], { duena: false, experiencia: "principiante" })} servicios={s} />);
      const corte = await screen.findByRole("region", { name: "Ejercicio cortado por dolor" });
      expect(await within(corte).findByText("Intermedio")).toHaveClass("marca-nivel-amarillo");
      expect(within(corte).getByRole("button", { name: "Hacer esta alternativa" })).toBeDisabled();
    });

    it("TST-F2-029 sin el nivel de la persona (sesión armada sin perfil) no hay marca y la alternativa se ofrece igual", async () => {
      const corte = await cortarYVerAlternativa(undefined, INTERMEDIO);
      expect(corte.querySelector(".marca-nivel")).toBeNull();
    });
  });

  it("TST-F5-021 con dolor punzante y la escala en 0 también corta (1 toque más)", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Punzante" }));
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
    expect((await guardadas())[0]).toMatchObject({ dolor: 0, punzante: true });
  });

  it("TST-F5-021 con dolor 7 o más la pantalla sugiere consultar a un profesional y nunca ofrece seguir con el ejercicio", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 8" }));
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/profesional/i)).toBeInTheDocument();
    expect(await db.bloqueos.count()).toBe(1);
    expect(screen.queryByRole("button", { name: /seguir con este ejercicio|una serie más/i })).toBeNull();
  });

  it("TST-F5-021 con dolor 3 la serie queda guardada y el ejercicio sigue; con 4 se corta (borde de PAR-34)", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 3" }));
    expect(screen.queryByText(/corta el ejercicio/i)).toBeNull();
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect(await screen.findByRole("form", { name: /Serie 2 de 3/ })).toBeInTheDocument();
    expect(screen.queryByText(/dónde te duele/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 4" }));
    expect(screen.getByText(/corta el ejercicio/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
    expect(screen.queryByRole("form", { name: /Serie 3 de 3/ })).toBeNull();
  });

  it("TST-F5-021 el aviso de consultar a un profesional sale de lo guardado: al recargar la sesión sigue ahí", async () => {
    const sesion = await abrirSesion();
    const primera = render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 7" }));
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/consultá a un profesional de la salud antes de volver/i)).toBeInTheDocument();
    primera.unmount();
    // Recarga: la pantalla vuelve a armarse con lo guardado, sin la reacción de esa serie.
    render(<Sesion datos={datos(sesion, await guardadas())} servicios={await servicios()} />);
    expect(await screen.findByText(/consultá a un profesional de la salud antes de volver/i)).toBeInTheDocument();
  });

  it("TST-F5-021 con dolor 4 el aviso de profesional no aparece al recargar (solo hay bloqueo con 7 o más)", async () => {
    const sesion = await abrirSesion();
    const primera = render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 4" }));
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await screen.findByText(/dónde te duele/i);
    primera.unmount();
    render(<Sesion datos={datos(sesion, await guardadas())} servicios={await servicios()} />);
    await screen.findByText(/dónde te duele/i);
    expect(screen.queryByText(/consultá a un profesional de la salud antes de volver/i)).toBeNull();
  });

  it("TST-F5-021 si el dolor está en una zona no declarada se ofrece declararla con un toque", async () => {
    const sesion = await abrirSesion();
    const declararZona = vi.fn().mockResolvedValue(undefined);
    const s = await servicios({
      asignarZona: async () => ({ alternativa: null, zonaNoDeclarada: true }),
      declararZona,
    });
    render(<Sesion datos={datos(sesion)} servicios={s} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 5" }));
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    fireEvent.click(await screen.findByRole("button", { name: "rodilla" }));
    fireEvent.click(await screen.findByRole("button", { name: /Declarar esta zona/ }));
    await waitFor(() => expect(declararZona).toHaveBeenCalledWith("rodilla"));
    expect(screen.getByText(/No hay una alternativa/i)).toBeInTheDocument();
  });

  it("TST-F5-021 la pantalla marca el dolor con texto y no solo con color", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 6" }));
    expect(screen.getByRole("button", { name: /^Marcar dolor/ })).toHaveTextContent("6");
    expect(screen.getByText(/corta el ejercicio/i)).toBeInTheDocument();
  });

  it("TST-F5-021 el número elegido de la escala y 'Punzante' usan colores del tema, no los del sistema", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Punzante" }));
    const elegido = screen.getByRole("button", { name: "Dolor 0" });
    const punzante = screen.getByRole("button", { name: "Punzante" });
    for (const b of [elegido, punzante]) {
      expect(b).toHaveAttribute("aria-pressed", "true");
      expect(b.getAttribute("style") ?? "").not.toMatch(/Highlight|background/i);
    }
  });
});

describe("modo prudente y terminar (REQ-F6-11, REQ-F5-09)", () => {
  it("TST-F6-032 con el modo prudente activo la sesión lo dice y explica cómo apagarlo desde el perfil", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { modoPrudente: true })} servicios={await servicios()} />);
    const aviso = screen.getByRole("status", { name: /modo prudente/i });
    expect(aviso).toHaveTextContent(/apagar/i);
    expect(within(aviso).getByRole("link", { name: /perfil/i })).toHaveAttribute("href", "/perfil");
  });

  it("TST-F5-021 el aviso del modo prudente usa la clase común de aviso y comillas tipográficas", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { modoPrudente: true })} servicios={await servicios()} />);
    const aviso = screen.getByRole("status", { name: /modo prudente/i });
    expect(aviso).toHaveClass("aviso", "aviso-marcado");
    expect(aviso.getAttribute("style")).toBeNull();
    expect(aviso).toHaveTextContent("“Tengo el visto bueno de un médico”");
    expect(aviso.textContent).not.toContain('"');
  });

  it("TST-F6-033 sin modo prudente no aparece el aviso", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { modoPrudente: false })} servicios={await servicios()} />);
    expect(screen.queryByRole("status", { name: /modo prudente/i })).toBeNull();
  });

  it("TST-F5-018 dos toques seguidos en 'Terminar sesión' cierran una sola vez", async () => {
    const sesion = await abrirSesion();
    let sale: (v: DatosResumenMinimo) => void = () => undefined;
    const terminar = vi.fn(() => new Promise<DatosResumenMinimo>((r) => (sale = r)));
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ terminar: terminar as never })} />);
    fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
    const b = screen.getByRole("button", { name: "Sí, terminar" });
    fireEvent.click(b);
    fireEvent.click(b);
    fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(terminar).toHaveBeenCalledTimes(1);
    sale({ hechas: 0, planificadas: 3, completa: false, cortados: [], cuenta: "series", nombres: {}, proximas: [] });
    expect(await screen.findByRole("status")).toHaveTextContent(/incompleta/i);
  });
});

describe("otra pestaña (REQ-F5-07, DES-D2-03)", () => {
  it("TST-F5-014 si la sesión la tiene otra pestaña, esta queda de solo lectura y ofrece seguir acá", async () => {
    const sesion = await abrirSesion();
    const seguirAqui = vi.fn().mockResolvedValue(true);
    render(<Sesion datos={datos(sesion, [], { duena: false })} servicios={await servicios({ seguirAqui })} />);
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Seguir en esta pestaña" }));
    await waitFor(() => expect(seguirAqui).toHaveBeenCalled());
    expect(await screen.findByRole("button", { name: "Hecha" })).toBeInTheDocument();
  });

  it("TST-F5-015 si 'Seguir en esta pestaña' no puede tomar la sesión (o falla) se avisa y sigue de solo lectura", async () => {
    const sesion = await abrirSesion();
    const seguirAqui = vi.fn().mockResolvedValueOnce(false).mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    render(<Sesion datos={datos(sesion, [], { duena: false })} servicios={await servicios({ seguirAqui })} />);
    fireEvent.click(screen.getByRole("button", { name: "Seguir en esta pestaña" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/otra pestaña/);
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Seguir en esta pestaña" }));
    await waitFor(() => expect(seguirAqui).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole("alert")).toHaveTextContent(/otra pestaña/);
    expect(screen.getByRole("alert")).not.toHaveTextContent(/ARGFIT/);
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
  });

  it("TST-F5-014 el aviso de la sesión abierta en otra pestaña usa la clase común de aviso", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { duena: false })} servicios={await servicios()} />);
    const aviso = screen.getByRole("status", { name: "Sesión abierta en otra pestaña" });
    expect(aviso).toHaveClass("aviso", "aviso-marcado");
    expect(aviso.getAttribute("style")).toBeNull();
    expect(css).toMatch(/\.aviso\.aviso-marcado\s*\{[^}]*border:\s*2px solid var\(--texto\)/);
  });

  it("TST-F5-014 la movilidad abierta en otra pestaña queda de solo lectura y ofrece seguir acá", async () => {
    const sesion = await abrirSesion();
    const alSeguirAqui = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    const pasos = [{ clave: "0:EJ-060", ejercicioId: "EJ-060", nombre: "Paso", segundos: 30 }];
    const servMov = { marcar: async () => undefined, terminar: vi.fn() };
    const { rerender } = render(
      <Movilidad
        sesion={sesion}
        titulo="Movilidad"
        pasos={pasos}
        duena={false}
        servicios={servMov}
        alSeguirAqui={alSeguirAqui}
      />,
    );
    expect(screen.getByRole("button", { name: "Terminar" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Seguir en esta pestaña" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/otra pestaña/);
    fireEvent.click(screen.getByRole("button", { name: "Seguir en esta pestaña" }));
    await waitFor(() => expect(alSeguirAqui).toHaveBeenCalledTimes(2));
    // La ruta pasa a ser la dueña y lo avisa con `duena`.
    rerender(
      <Movilidad
        sesion={sesion}
        titulo="Movilidad"
        pasos={pasos}
        duena
        servicios={servMov}
        alSeguirAqui={alSeguirAqui}
      />,
    );
    expect(screen.getByRole("button", { name: "Terminar" })).not.toBeDisabled();
    expect(screen.queryByRole("button", { name: "Seguir en esta pestaña" })).toBeNull();
  });
});

describe("chequeo de zonas al empezar (DES-F5-04)", () => {
  const perfil = (zonas: string[]) => ({
    lugar: "gimnasio",
    equipo: [],
    experiencia: "intermedio",
    minutosPorSesion: 60,
    zonasSensibles: zonas,
  });
  const dia = [
    { ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 },
    { ejercicioId: "EJ-006", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 90 },
  ];
  const adaptar = (zonas: string[]) => (chequeo: Record<string, number>) =>
    adaptarDia(chequeo, dia, { perfil: perfil(zonas), tests: [], bloqueados: [] });
  const props = (zonas: string[]) => ({
    zonas,
    adaptar: adaptar(zonas),
    alEmpezar: vi.fn(),
    alDescansar: vi.fn(),
    alMovilidad: vi.fn(),
  });

  it("TST-F6-028 con una zona y dolor 2 un solo toque sigue con la sesión planificada, sin adaptar", async () => {
    const p = props(["lumbar"]);
    render(<ChequeoZonas {...p} />);
    toques = 0;
    tocar(screen.getByRole("button", { name: "2" }));
    await waitFor(() => expect(p.alEmpezar).toHaveBeenCalled());
    expect(toques).toBe(1);
    expect(p.alEmpezar.mock.calls[0]?.[0]).toEqual({ lumbar: 2 });
    expect(p.alEmpezar.mock.calls[0]?.[1].cambios).toEqual([]);
  });

  it("TST-F5-044 mientras la sesión se abre, los botones que la empiezan se anuncian ocupados", async () => {
    const p = props(["lumbar", "rodilla"]);
    const { rerender } = render(<ChequeoZonas {...p} />);
    const seguir = screen.getByRole("button", { name: "Seguir" });
    expect(seguir).not.toHaveAttribute("aria-busy");
    rerender(<ChequeoZonas {...p} ocupado />);
    expect(seguir).toHaveAttribute("aria-busy", "true");
    expect(seguir).toHaveAttribute("aria-disabled", "true");
    // Con una adaptación a la vista, también el botón que empieza la sesión adaptada.
    cleanup();
    render(<ChequeoZonas {...props(["lumbar"])} ocupado />);
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(await screen.findByRole("button", { name: /Empezar la sesión adaptada|Entrenar igual/ })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("TST-F6-029 con dolor 5 lumbar muestra qué ejercicios salen y por cuáles se cambian, y ofrece movilidad suave", async () => {
    const p = props(["lumbar"]);
    render(<ChequeoZonas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(await screen.findByText(/Sentadilla trasera con barra/)).toBeInTheDocument();
    expect(p.alEmpezar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /movilidad suave/i }));
    expect(p.alMovilidad).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /sesión adaptada/i }));
    expect(p.alEmpezar).toHaveBeenCalledTimes(1);
  });

  it("TST-F6-030 con dolor 8 propone descansar y consultar a un profesional; 'Entrenar igual' aplica la regla de 4", async () => {
    const p = props(["rodilla"]);
    render(<ChequeoZonas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "8" }));
    expect(await screen.findByText(/profesional/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Descansar hoy" }));
    expect(p.alDescansar).toHaveBeenCalled();
    expect(p.alEmpezar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Entrenar igual" }));
    const adaptada = p.alEmpezar.mock.calls[0]?.[1];
    expect(adaptada.ejercicios.map((e: { ejercicioId: string }) => e.ejercicioId)).not.toContain("EJ-001");
  });

  it("TST-F6-028 con varias zonas hace falta un valor en cada una y 'Seguir' recién se habilita entonces", async () => {
    const p = props(["lumbar", "rodilla"]);
    render(<ChequeoZonas {...p} />);
    const seguir = screen.getByRole("button", { name: "Seguir" });
    // TASK-D4-74 · DES-D4-50: apagado a la vista (`aria-disabled`), con el motivo al lado; el toque no hace nada.
    const apagado = () => {
      expect(seguir).toHaveAttribute("aria-disabled", "true");
      expect(seguir).toHaveClass("boton-apagado");
      const motivo = document.getElementById(seguir.getAttribute("aria-describedby") ?? "");
      expect(motivo).not.toBeNull();
      expect(motivo?.textContent?.trim().length).toBeGreaterThan(0);
      fireEvent.click(seguir);
      expect(p.alEmpezar).not.toHaveBeenCalled();
    };
    apagado();
    const lumbar = screen.getByRole("group", { name: /lumbar/i });
    fireEvent.click(within(lumbar).getByRole("button", { name: "0" }));
    apagado();
    const rodilla = screen.getByRole("group", { name: /rodilla/i });
    fireEvent.click(within(rodilla).getByRole("button", { name: "1" }));
    expect(seguir).not.toHaveAttribute("aria-disabled");
    expect(seguir).not.toHaveAttribute("aria-describedby");
    expect(seguir).toBeEnabled();
    fireEvent.click(seguir);
    await waitFor(() => expect(p.alEmpezar).toHaveBeenCalled());
  });

  it("TST-F5-021 los números del chequeo se separan con --espacio-botones y el elegido usa colores del tema, no del sistema", () => {
    render(<ChequeoZonas {...props(["lumbar", "rodilla"])} />);
    const lumbar = screen.getByRole("group", { name: /lumbar/i });
    const fila = within(lumbar).getByRole("button", { name: "3" }).parentElement;
    expect(fila).toHaveClass("escala-zona");
    expect(fila?.getAttribute("style")).toBeNull();
    expect(css).toMatch(/\.escala-zona\s*\{[^}]*gap:\s*var\(--espacio-botones\)/);
    fireEvent.click(within(lumbar).getByRole("button", { name: "3" }));
    const elegido = within(lumbar).getByRole("button", { name: "3" });
    expect(elegido).toHaveAttribute("aria-pressed", "true");
    expect(elegido.getAttribute("style") ?? "").not.toMatch(/Highlight|background/i);
    // El par --sobre-acento sobre --acento está medido en tema-contraste.test.ts (AA en claro y oscuro).
    expect(css).toMatch(
      /\.escala-zona > button\[aria-pressed="true"\],\s*\.escala-dolor-opciones > button\[aria-pressed="true"\]\s*\{[^}]*background:\s*var\(--acento\);[^}]*color:\s*var\(--sobre-acento\)/,
    );
  });

  it("TST-F5-021 'Hoy conviene descansar' usa la clase común de aviso, sin recuadro en línea", async () => {
    const p = props(["rodilla"]);
    render(<ChequeoZonas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "8" }));
    const aviso = (await screen.findByRole("heading", { name: "Hoy conviene descansar" })).closest("section");
    expect(aviso).toHaveClass("aviso", "aviso-marcado");
    expect(aviso?.getAttribute("style")).toBeNull();
  });

  it("TST-F6-031 sin zonas declaradas no se pregunta el dolor: se sigue directo", async () => {
    const p = props([]);
    render(<ChequeoZonas {...p} />);
    await waitFor(() => expect(p.alEmpezar).toHaveBeenCalledWith({}, expect.anything()));
    expect(screen.queryByRole("button", { name: "5" })).toBeNull();
  });

  it("TST-F6-029 si la adaptación deja 0 ejercicios no se ofrece empezar: solo movilidad suave o descansar", async () => {
    const soloLumbar = [{ ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 }];
    const alEmpezar = vi.fn();
    const alMovilidad = vi.fn();
    const alDescansar = vi.fn();
    render(
      <ChequeoZonas
        zonas={["lumbar"]}
        adaptar={(c) =>
          // Sin biblioteca de reemplazos: el único ejercicio sale sin sustituto.
          adaptarDia(c, soloLumbar, {
            perfil: perfil(["lumbar"]),
            tests: [],
            bloqueados: [],
            biblioteca: BIBLIOTECA.filter((e) => e.id === "EJ-001"),
          })
        }
        alEmpezar={alEmpezar}
        alDescansar={alDescansar}
        alMovilidad={alMovilidad}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(await screen.findByText(/no queda ningún ejercicio/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /empezar|entrenar igual/i })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /movilidad suave/i }));
    expect(alMovilidad).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Descansar hoy" }));
    expect(alDescansar).toHaveBeenCalled();
    expect(alEmpezar).not.toHaveBeenCalled();
  });

  it("TST-F6-031 sin zonas declaradas y con un día vacío tampoco se empieza: se ofrece movilidad o descansar", async () => {
    const alEmpezar = vi.fn();
    render(
      <ChequeoZonas
        zonas={[]}
        adaptar={() => adaptarDia({}, [], { perfil: perfil([]), tests: [], bloqueados: [] })}
        alEmpezar={alEmpezar}
        alDescansar={vi.fn()}
        alMovilidad={vi.fn()}
      />,
    );
    expect(await screen.findByRole("button", { name: "Descansar hoy" })).toBeInTheDocument();
    expect(alEmpezar).not.toHaveBeenCalled();
  });

  it("TST-F6-029 sin zonas declaradas pero con dolor reciente en la rodilla (D38) se explica qué cambia antes de empezar", async () => {
    const p = props([]);
    const hoy = Date.now();
    render(
      <ChequeoZonas
        {...p}
        adaptar={(c) =>
          adaptarDia(c, dia, {
            perfil: perfil([]),
            tests: [],
            bloqueados: [],
            zonasDolor: [{ zona: "rodilla", fecha: hoy - 86_400_000 }],
            ahora: hoy,
          })
        }
      />,
    );
    expect(await screen.findByText(/Sentadilla trasera con barra/)).toBeInTheDocument();
    expect(p.alEmpezar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /sesión adaptada/i }));
    expect(p.alEmpezar).toHaveBeenCalledTimes(1);
  });

  it("TST-F6-028 los botones de la escala miden 44 px o más", () => {
    render(<ChequeoZonas {...props(["lumbar"])} />);
    for (const b of screen.getAllByRole("button")) {
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      expect(Number.parseInt(b.style.minWidth, 10)).toBeGreaterThanOrEqual(44);
    }
  });
});

describe("explicar el RIR (REQ-F5-17)", () => {
  it("TST-F5-035 junto al campo del RIR hay una explicación plegada que se abre con un toque", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const resumen = screen.getByText("¿Qué es el RIR?");
    expect(resumen.closest("details")).not.toHaveAttribute("open");
    fireEvent.click(resumen);
    expect(resumen.closest("details")).toHaveAttribute("open");
    expect(screen.getByText(TEXTO_RIR)).toBeInTheDocument();
  });

  it("TST-F5-045 el resumen del RIR se ve como algo que se abre: lleva la clase que le dibuja la flecha", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    expect(screen.getByText("¿Qué es el RIR?")).toHaveClass("desplegable");
  });

  it("TST-F5-036 la explicación define el RIR y no da indicaciones de carga ni de salud", () => {
    expect(TEXTO_RIR).toMatch(/repeticiones/);
    expect(TEXTO_RIR).not.toMatch(/\b(kg|lb)\b/i);
    expect(TEXTO_RIR).not.toMatch(/\b(subí|bajá|usá|tomá|dolor|lesión|médico)\b/i);
  });
});

describe("sesión de a un ejercicio (REQ-F5-18)", () => {
  const SENTADILLA = BIBLIOTECA.find((e) => e.id === "EJ-001") as Ejercicio;
  const PESO_MUERTO = BIBLIOTECA.find((e) => e.id === "EJ-039") as Ejercicio;
  const tres = () => [ficha(PRESS, 0), ficha(SENTADILLA, 1), ficha(PESO_MUERTO, 2)];
  const de = (e: Ejercicio, posicion: number, n: number, o: Partial<Serie> = {}) =>
    serieGuardada(n, { id: idDeSerie(sesionId, posicion, e.id, n), ejercicioId: e.id, ...o });

  it("TST-F5-037 muestra un ejercicio a la vez con su progreso y 'Siguiente ejercicio' pasa al próximo", async () => {
    const sesion = await abrirSesion();
    const previas = [de(PRESS, 0, 1, { diaLogico: sesion.diaLogico })];
    await db.series.bulkPut(previas);
    render(<Sesion datos={datos(sesion, previas, { fichas: tres() })} servicios={await servicios()} />);
    expect(screen.getByText("Ejercicio 1 de 3")).toBeInTheDocument();
    expect(screen.getByText(/1 de 9 series/)).toBeInTheDocument();
    // Un solo formulario a la vista; el resto de las tarjetas queda oculto.
    expect(screen.getAllByRole("button", { name: "Hecha" })).toHaveLength(1);
    expect(screen.queryByRole("heading", { name: new RegExp(SENTADILLA.nombre) })).toBeNull();
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    // Entre serie y serie pasa más de un segundo: un toque más rápido sin cambiar nada es un doble toque (TST-F5-103).
    const reloj = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 1_500);
    tocar(await screen.findByRole("button", { name: "Hecha" }));
    expect(await screen.findByText("Ejercicio hecho.")).toBeInTheDocument();
    reloj.mockRestore();
    expect(screen.getByText(/3 de 9 series/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
    expect(screen.getByText("Ejercicio 2 de 3")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: new RegExp(SENTADILLA.nombre) })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: new RegExp(PRESS.nombre) })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ejercicio anterior" }));
    expect(screen.getAllByText(/^Serie \d:/)).toHaveLength(3);
  });

  it("TST-F5-038 un corte por dolor sigue ahí al ir y volver, y las series de cada ejercicio no se mezclan", async () => {
    const sesion = await abrirSesion();
    const corte = de(PRESS, 0, 1, { diaLogico: sesion.diaLogico, dolor: 5 });
    await db.series.put(corte);
    render(<Sesion datos={datos(sesion, [corte], { fichas: tres() })} servicios={await servicios()} />);
    // Se retoma en el ejercicio cortado, con su aviso a la vista.
    expect(screen.getByText("Ejercicio 1 de 3")).toBeInTheDocument();
    expect(screen.getByText(/dónde te duele/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
    // El corte sigue montado, solo oculto: no se pierde su estado (zona por declarar, alternativa).
    expect(screen.getByText(/dónde te duele/i)).not.toBeVisible();
    elegirRir();
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    fireEvent.click(screen.getByRole("button", { name: "Ejercicio anterior" }));
    expect(screen.getByText(/dónde te duele/i)).toBeVisible();
    const todas = await guardadas();
    expect(todas.filter((x) => x.ejercicioId === PRESS.id)).toHaveLength(1);
    expect(todas.filter((x) => x.ejercicioId === SENTADILLA.id)).toHaveLength(1);
  });

  it("TST-F5-039 al retomar con los dos primeros completos abre en el tercero", async () => {
    const sesion = await abrirSesion();
    const hechas = [
      ...[1, 2, 3].map((n) => de(PRESS, 0, n, { diaLogico: sesion.diaLogico })),
      ...[1, 2, 3].map((n) => de(SENTADILLA, 1, n, { diaLogico: sesion.diaLogico })),
    ];
    render(<Sesion datos={datos(sesion, hechas, { fichas: tres() })} servicios={await servicios()} />);
    expect(screen.getByText("Ejercicio 3 de 3")).toBeInTheDocument();
    expect(screen.getByText(/6 de 9 series/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Siguiente ejercicio" })).toBeDisabled();
  });

  it("TST-F5-037 con un solo ejercicio no hay botones para pasar y con ninguno no se rompe", async () => {
    const sesion = await abrirSesion();
    const { unmount } = render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    expect(screen.getByText("Ejercicio 1 de 1")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Siguiente ejercicio" })).toBeNull();
    unmount();
    render(<Sesion datos={datos(sesion, [], { fichas: [] })} servicios={await servicios()} />);
    expect(screen.getByRole("button", { name: "Terminar sesión" })).toBeEnabled();
  });
});

describe("la serie en foco (REQ-F5-22, DES-F5-01)", () => {
  type Extra = { dolor: number; punzante: boolean; sobreTope: boolean };
  const ver = (
    modo: "kg" | "reps" | "segundos",
    inicial: { carga: string; reps: string; rir: string },
    medida: Medida | null = null,
  ) => {
    const alConfirmar = vi.fn(async (_valor: SerieValida, _extra: Extra) => {});
    const vista = render(
      <SerieForm
        etiqueta="Serie 2 de 3"
        modo={modo}
        medida={medida}
        unidad="kg"
        paso={125}
        inicial={inicial}
        topeSemana={null}
        soloLectura={false}
        alConfirmar={alConfirmar}
      />,
    );
    return { ...vista, alConfirmar };
  };
  const principales = (c: HTMLElement) => [...c.querySelectorAll(".serie-principal")];
  /** El tamaño del número principal en el tema: `clamp(mín rem, vw, máx rem)`. Fluido, para que no se corte con zoom. */
  const numero = () => {
    const m = /--serie-numero:\s*clamp\(([\d.]+)rem,\s*[\d.]+vw,\s*([\d.]+)rem\)/.exec(css);
    return { min: Number(m?.[1]), max: Number(m?.[2]) };
  };
  const px = (e: Element | null, propiedad: "fontSize" | "minHeight" | "minWidth") =>
    Number.parseFloat((e as HTMLElement | null)?.style[propiedad] ?? "");

  it("TST-F5-059 con carga, '60' es el valor principal con 'kg' al lado y los botones a los costados; reps y RIR van debajo", () => {
    const { container } = ver("kg", { carga: "60", reps: "8", rir: "2" });
    const carga = screen.getByLabelText("Carga (kg)");
    const reps = screen.getByLabelText("Repeticiones");
    // El RIR es una fila de seis números desde TASK-F5-23: se mide por sus botones.
    const rir = screen.getByRole("group", { name: /^RIR/ });
    const numeroRir = within(rir).getByRole("button", { name: "RIR 0" });
    expect(principales(container)).toHaveLength(1);
    expect(principales(container)[0]).toContainElement(carga);
    expect(carga).toHaveValue("60");
    // El más grande del formulario: su tamaño sale del tema; a pantalla normal duplica al de los otros dos campos y, aun
    // en su mínimo (zoom alto), sigue siendo mayor.
    expect(carga.style.fontSize).toBe("var(--serie-numero)");
    expect(numero().max * 16).toBeGreaterThanOrEqual(px(reps, "fontSize") * 2);
    expect(numero().max * 16).toBeGreaterThanOrEqual(px(numeroRir, "fontSize") * 2);
    expect(numero().min * 16).toBeGreaterThan(px(reps, "fontSize"));
    expect(numero().max).toBeGreaterThan(numero().min);
    const unidad = container.querySelector(".serie-principal-unidad");
    expect(unidad).toHaveTextContent(/^kg$/);
    expect(unidad).toHaveAttribute("aria-hidden", "true");
    const fila = carga.parentElement as HTMLElement;
    expect([...fila.children].map((e) => e.getAttribute("aria-label") ?? e.tagName)).toEqual([
      "Menos carga",
      "INPUT",
      "SPAN",
      "Más carga",
    ]);
    // Debajo de la carga van las repeticiones y, debajo de ellas, el RIR (TASK-F5-23: ya no en dos columnas).
    expect(principales(container)[0]).not.toContainElement(reps);
    expect(principales(container)[0]).not.toContainElement(rir);
    expect(carga.compareDocumentPosition(reps) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    expect(reps.compareDocumentPosition(rir) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
  });

  it("TST-F5-059 la serie precargada se confirma tal cual con un toque en 'Hecha' y cada botón mide 44 px o más", async () => {
    const { alConfirmar } = ver("kg", { carga: "60", reps: "8", rir: "2" });
    // Los del valor principal toman su tamaño del tema, que nunca baja de 44 px; los demás lo llevan fijo.
    const pasoMinimo = Number(/--serie-paso:\s*clamp\((\d+)px,/.exec(css)?.[1]);
    expect(pasoMinimo).toBeGreaterThanOrEqual(44);
    for (const b of screen.getAllByRole("button", { name: /^(Menos|Más) / })) {
      if (b.closest(".serie-principal") !== null) {
        expect(b.style.minHeight).toBe("var(--serie-paso)");
        expect(b.style.minWidth).toBe("var(--serie-paso)");
      } else {
        expect(px(b, "minHeight")).toBeGreaterThanOrEqual(44);
        expect(px(b, "minWidth")).toBeGreaterThanOrEqual(44);
      }
    }
    // Los seis números del RIR (TASK-F5-23) también miden 44 px o más.
    for (const b of within(screen.getByRole("group", { name: /^RIR/ })).getAllByRole("button")) {
      expect(px(b, "minHeight")).toBeGreaterThanOrEqual(44);
      expect(px(b, "minWidth")).toBeGreaterThanOrEqual(44);
    }
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(() => expect(alConfirmar).toHaveBeenCalledTimes(1));
    expect(alConfirmar.mock.calls[0]?.[0]).toMatchObject({ carga: 6000, reps: 8, segundos: null, rir: 2 });
    expect(alConfirmar.mock.calls[0]?.[1]).toEqual({ dolor: 0, punzante: false, sobreTope: false, tocada: false });
  });

  it("TST-F5-059 los pasos de los botones no cambian: carga de a un paso del equipo y repeticiones de a 1; el RIR, 1 toque en su número", async () => {
    const { alConfirmar } = ver("kg", { carga: "60", reps: "8", rir: "2" });
    fireEvent.click(screen.getByRole("button", { name: "Más carga" }));
    expect(screen.getByLabelText("Carga (kg)")).toHaveValue("61,25");
    fireEvent.click(screen.getByRole("button", { name: "Menos repeticiones" }));
    expect(screen.getByLabelText("Repeticiones")).toHaveValue("7");
    // TASK-F5-23: el RIR ya no tiene − y +; se elige tocando su número.
    expect(screen.queryByRole("button", { name: "Más RIR" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RIR 3" }));
    expect(screen.getByRole("button", { name: "RIR 3" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "RIR 2" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(() => expect(alConfirmar).toHaveBeenCalledTimes(1));
    expect(alConfirmar.mock.calls[0]?.[0]).toMatchObject({ carga: 6125, reps: 7, rir: 3 });
  });

  it("TST-F5-059 con la carga sobre el tope semanal, el valor principal queda fijo mientras el aviso está abierto", () => {
    render(
      <SerieForm
        etiqueta="Serie 1 de 3"
        modo="kg"
        unidad="kg"
        paso={125}
        inicial={{ carga: "80", reps: "8", rir: "2" }}
        topeSemana={6600}
        soloLectura={false}
        alConfirmar={vi.fn(async () => {})}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(screen.getByRole("alertdialog", { name: "Carga sobre el tope semanal" })).toBeInTheDocument();
    expect(screen.getByLabelText("Carga (kg)")).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Más carga" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menos repeticiones" })).toBeDisabled();
  });

  it("TST-F5-059 las repeticiones van a todo el ancho y entran 3 cifras a 360 px", () => {
    const { container } = ver("kg", { carga: "60", reps: "100", rir: "2" });
    const reps = screen.getByLabelText("Repeticiones");
    expect(reps).toHaveValue("100");
    // TASK-F5-23: ya no hay media columna (el RIR pasó a su fila de números). A 360 px la tarjeta deja 296 px:
    // 296 − 2 botones de 44 − 2 separaciones de 4 = 200 px de campo; "100" a 16 px mide unos 25.
    expect(container.querySelector(".serie-secundarios")).toBeNull();
    expect(200 - 2 * Number.parseFloat(reps.style.paddingLeft) - 3).toBeGreaterThanOrEqual(25);
  });

  it("TST-F5-151 la bici se anota en minutos y se guarda en segundos; fuera de 1 a 10 lo dice en minutos", async () => {
    const { alConfirmar } = ver("segundos", { carga: "", reps: "480", rir: "" }, "minutos");
    const minutos = screen.getByLabelText("Minutos");
    expect(minutos).toHaveValue("8");
    expect(screen.queryByLabelText("Segundos")).toBeNull();
    fireEvent.change(minutos, { target: { value: "25" } });
    fireEvent.click(screen.getByRole("button", { name: /^Hecha/ }));
    expect(screen.getByText("Los minutos van de 1 a 10.")).toBeInTheDocument();
    expect(alConfirmar).not.toHaveBeenCalled();
    fireEvent.change(minutos, { target: { value: "9" } });
    fireEvent.click(screen.getByRole("button", { name: /^Hecha/ }));
    await waitFor(() => expect(alConfirmar).toHaveBeenCalledTimes(1));
    expect(alConfirmar.mock.calls[0]?.[0]).toMatchObject({ reps: null, segundos: 540, rir: null });
  });

  it("TST-F5-151 un paseo con peso se anota en pasos y se guarda como repeticiones, con su carga", async () => {
    const { alConfirmar } = ver("kg", { carga: "20", reps: "30", rir: "2" }, "pasos");
    expect(screen.getByLabelText("Pasos")).toHaveValue("30");
    expect(screen.queryByLabelText("Repeticiones")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Hecha/ }));
    await waitFor(() => expect(alConfirmar).toHaveBeenCalledTimes(1));
    expect(alConfirmar.mock.calls[0]?.[0]).toMatchObject({ carga: 2000, reps: 30, segundos: null });
  });

  it("TST-F5-060 en un ejercicio por tiempo el valor principal son los segundos y no hay campo de carga", () => {
    const { container } = ver("segundos", { carga: "", reps: "30", rir: "2" });
    expect(screen.queryByLabelText(/^Carga/)).toBeNull();
    const segundos = screen.getByLabelText("Segundos");
    expect(principales(container)).toHaveLength(1);
    expect(principales(container)[0]).toContainElement(segundos);
    expect(segundos.style.fontSize).toBe("var(--serie-numero)");
    // D142: por segundos no hay RIR; el "Hecha" queda más chico que el número.
    expect(screen.queryByRole("group", { name: /^RIR/ })).toBeNull();
    expect(px(screen.getByRole("button", { name: "Hecha" }), "fontSize")).toBeLessThan(numero().min * 16);
    expect(container.querySelector(".serie-secundarios")).toBeNull();
    cleanup();
    const reps = ver("reps", { carga: "", reps: "12", rir: "1" });
    expect(screen.queryByLabelText(/^Carga/)).toBeNull();
    expect(principales(reps.container)[0]).toContainElement(screen.getByLabelText("Repeticiones"));
  });

  it("TST-F5-060 un valor principal fuera de rango no se guarda y el rango válido se lee debajo, ligado al campo", async () => {
    const { alConfirmar } = ver("segundos", { carga: "", reps: "601", rir: "2" });
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    const segundos = screen.getByLabelText("Segundos");
    expect(segundos).toHaveAttribute("aria-invalid", "true");
    const error = document.getElementById(segundos.getAttribute("aria-describedby") ?? "");
    expect(error).toHaveTextContent(/de 0 a 600/);
    expect(error).toHaveAttribute("role", "alert");
    expect(alConfirmar).not.toHaveBeenCalled();
    cleanup();
    const kg = ver("kg", { carga: "501", reps: "8", rir: "2" });
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(screen.getByLabelText("Carga (kg)")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(/de 0 a 500 kg/);
    expect(kg.alConfirmar).not.toHaveBeenCalled();
  });
});

describe("serie compacta (REQ-F5-22, TASK-F5-14)", () => {
  it("TST-F5-068 el dolor va en la misma fila que 'Hecha' y las etiquetas cortas conservan su nombre completo", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const hecha = screen.getByRole("button", { name: "Hecha" });
    const dolor = screen.getByRole("button", { name: /^Marcar dolor/ });
    const fila = hecha.closest(".serie-cierre");
    expect(fila).not.toBeNull();
    expect(fila).toContainElement(dolor);
    // Visible queda corto; el lector de pantalla oye el nombre entero.
    expect(screen.getByLabelText("Carga (kg)")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "RIR (repeticiones que te quedaban)" })).toBeInTheDocument();
    expect(screen.getByText("Carga (kg)")).toHaveClass("solo-lector");
  });

  it("TST-F5-068 con la escala de dolor abierta, los números se abren debajo de la fila sin mover 'Hecha' y elegir 5 sigue cortando el ejercicio", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const dolor = screen.getByRole("button", { name: /^Marcar dolor/ });
    const hechaAntes = screen.getByRole("button", { name: "Hecha" });
    const fila = hechaAntes.parentElement;
    if (fila === null) throw new Error("Sin fila");
    expect(fila).toContainElement(dolor);
    const hijosAntes = [...fila.children];
    fireEvent.click(dolor);
    expect(dolor).toHaveAttribute("aria-expanded", "true");
    const hecha = screen.getByRole("button", { name: "Hecha" });
    // La fila "Dolor" + "Hecha" es la misma, con los mismos botones y en el mismo orden: "Hecha" no se mueve.
    expect(hecha).toBe(hechaAntes);
    expect(hecha.parentElement).toBe(fila);
    expect([...fila.children]).toEqual(hijosAntes);
    // Los 11 números y "Punzante" quedan fuera de la fila, dentro del cierre de la serie y después de "Hecha" (DOM y foco
    // siguen al orden en pantalla: "Dolor", "Hecha", números, "Punzante").
    const numeros = Array.from({ length: 11 }, (_v, n) => screen.getByRole("button", { name: `Dolor ${n}` }));
    const punzante = screen.getByRole("button", { name: "Punzante" });
    const despues = (a: Element, b: Element) =>
      expect(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    despues(dolor, hecha);
    for (const b of [...numeros, punzante]) {
      expect(b.closest(".serie-cierre")).not.toBeNull();
      expect(fila).not.toContainElement(b);
      despues(hecha, b);
    }
    for (const n of numeros) despues(n, punzante);
    const cinco = numeros[5] as HTMLElement;
    fireEvent.click(cinco);
    const aviso = screen.getByText(/la app corta el ejercicio/);
    expect(aviso).toHaveAttribute("role", "status");
    expect(fila).not.toContainElement(aviso);
    despues(hecha, aviso);
    expect(screen.getByRole("button", { name: "Hecha" })).toBe(hechaAntes);
    elegirRir();
    tocar(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
  });
});

describe("series de aproximación antes de la primera serie de trabajo (REQ-F5-23, DES-F5-05)", () => {
  const TITULO = "Series de aproximación (opcional)";
  const EMPUJE_KG = BIBLIOTECA.filter((e) => e.patron === PRESS.patron && typeof e.paso === "number");
  const SIN_KG = BIBLIOTECA.find((e) => e.tipo === "fuerza" && typeof e.paso !== "number") as Ejercicio;
  /** Una ficha que propone `carga` con la carga mínima y el paso del equipo dados (centésimas de kg). */
  const conCarga = (f: FichaSesion, carga: number, cargaMinima = 2000, paso = 250): FichaSesion => ({
    ...f,
    paso,
    cargaMinima,
    sugerencia: { ...f.sugerencia, carga },
  });
  const apartado = () => screen.queryByRole("region", { name: TITULO });

  it("TST-F5-061 con intermedio y la preferencia en sí se ven 8 reps con 30 kg y 4 con 45 kg; al registrar la primera serie dejan de verse y la sesión cuenta solo esa", async () => {
    const sesion = await abrirSesion();
    const d = datos(sesion, [], {
      fichas: [conCarga(ficha(), 6000)],
      seriesAproximacion: true,
      experiencia: "intermedio",
    });
    render(<Sesion datos={d} servicios={await servicios()} />);
    const seccion = apartado();
    expect(seccion).not.toBeNull();
    const lineas = within(seccion as HTMLElement)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(lineas).toEqual(["8 repeticiones con 30 kg", "4 repeticiones con 45 kg"]);
    expect(seccion).toHaveTextContent("No se registran.");
    // El apartado va arriba del formulario de la serie y no toca la carga precargada.
    const hecha = screen.getByRole("button", { name: "Hecha" });
    expect((seccion as HTMLElement).compareDocumentPosition(hecha) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("60");
    expect(await guardadas()).toHaveLength(0);
    elegirRir();
    fireEvent.click(hecha);
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    await waitFor(() => expect(apartado()).toBeNull());
    const [unica] = await guardadas();
    expect(unica).toMatchObject({ carga: 6000, calentamiento: false });
    expect(screen.getByRole("region", { name: "Progreso de la sesión" })).toHaveTextContent("1 de 3 series");
  });

  it("TST-F5-061 en libras las cargas se muestran convertidas como la carga sugerida", async () => {
    const sesion = await abrirSesion();
    const d = datos(sesion, [], {
      fichas: [conCarga(ficha(), 6000)],
      unidad: "lb",
      seriesAproximacion: true,
      experiencia: "avanzado",
    });
    render(<Sesion datos={d} servicios={await servicios()} />);
    const lineas = within(apartado() as HTMLElement)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(lineas).toEqual([
      `8 repeticiones con ${cargaSugeridaComoTexto(3000, "lb")} lb`,
      `4 repeticiones con ${cargaSugeridaComoTexto(4500, "lb")} lb`,
    ]);
  });

  it("TST-F5-061 con una serie de trabajo ya registrada en ese ejercicio no se muestra; una de calentamiento no cuenta", async () => {
    const sesion = await abrirSesion();
    const calentamiento = serieGuardada(1, { diaLogico: sesion.diaLogico, calentamiento: true });
    const fichas = [conCarga(ficha(), 6000)];
    const { unmount } = render(
      <Sesion
        datos={datos(sesion, [calentamiento], { fichas, seriesAproximacion: true, experiencia: "intermedio" })}
        servicios={await servicios()}
      />,
    );
    expect(apartado()).not.toBeNull();
    unmount();
    const trabajo = serieGuardada(1, { diaLogico: sesion.diaLogico });
    render(
      <Sesion
        datos={datos(sesion, [trabajo], { fichas, seriesAproximacion: true, experiencia: "intermedio" })}
        servicios={await servicios()}
      />,
    );
    expect(apartado()).toBeNull();
  });

  it("TST-F5-061 con una serie de trabajo de otro ejercicio en ese puesto (reemplazo por dolor) no se muestra", async () => {
    const sesion = await abrirSesion();
    const delReemplazado = serieGuardada(1, { diaLogico: sesion.diaLogico, ejercicioId: "EJ-999" });
    render(
      <Sesion
        datos={datos(sesion, [delReemplazado], {
          fichas: [conCarga(ficha(), 6000)],
          seriesAproximacion: true,
          experiencia: "intermedio",
        })}
        servicios={await servicios()}
      />,
    );
    expect(apartado()).toBeNull();
  });

  it("TST-F5-061 después de un corte por dolor en la sesión no se muestran en ningún ejercicio", async () => {
    const sesion = await abrirSesion();
    const otroPatron: Ejercicio = { ...PRESS, id: "EJ-998", patron: "otro-patron" };
    const fichas = [conCarga(ficha(), 6000), conCarga(ficha(otroPatron, 1), 6000)];
    const opciones = { fichas, seriesAproximacion: true, experiencia: "intermedio" };
    // Control: sin dolor, el segundo ejercicio (otro patrón) sí las muestra.
    const sinDolor = serieGuardada(1, { diaLogico: sesion.diaLogico });
    const { unmount } = render(<Sesion datos={datos(sesion, [sinDolor], opciones)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
    expect(apartado()).not.toBeNull();
    unmount();
    const conDolor = serieGuardada(1, { diaLogico: sesion.diaLogico, dolor: 7 });
    render(<Sesion datos={datos(sesion, [conDolor], opciones)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
    expect(apartado()).toBeNull();
  });

  it.each([
    ["principiante con la preferencia en sí", { experiencia: "principiante", seriesAproximacion: true }, true],
    ["principiante con la preferencia en no", { experiencia: "principiante", seriesAproximacion: false }, false],
    ["intermedio con la preferencia en no", { experiencia: "intermedio", seriesAproximacion: false }, false],
  ])("TST-F5-062 series de aproximación para un %s", async (_t, o, ve) => {
    const sesion = await abrirSesion();
    render(
      <Sesion datos={datos(sesion, [], { fichas: [conCarga(ficha(), 6000)], ...o })} servicios={await servicios()} />,
    );
    expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
    expect(screen.queryByText(TITULO) !== null).toBe(ve);
  });

  it("TST-F5-062 un ejercicio con mancuernas, máquina o polea no las muestra, y no le quita el lugar al de barra", async () => {
    const sesion = await abrirSesion();
    const sinBarra = EMPUJE_KG.filter((e) => ["mancuernas", "máquina", "polea"].includes(e.equipo));
    expect(new Set(sinBarra.map((e) => e.equipo)).size).toBe(3);
    for (const e of sinBarra.slice(0, 1)) {
      const fichas = [conCarga(ficha(e, 0), 6000), conCarga(ficha(PRESS, 1), 6000)];
      render(<Sesion datos={datos(sesion, [], { fichas, seriesAproximacion: true })} servicios={await servicios()} />);
      expect(apartado()).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
      expect(apartado()).not.toBeNull();
    }
  });

  it("TST-F5-063 si ninguna serie queda después del redondeo, el apartado no se muestra", async () => {
    const sesion = await abrirSesion();
    const d = datos(sesion, [], {
      fichas: [conCarga(ficha(), 2250)],
      seriesAproximacion: true,
      experiencia: "intermedio",
    });
    render(<Sesion datos={d} servicios={await servicios()} />);
    expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
    expect(screen.queryByText(TITULO)).toBeNull();
  });

  it("TST-F5-064 el segundo ejercicio con barra del mismo patrón y uno sin carga en kg no muestran series de aproximación", async () => {
    expect(EMPUJE_KG.length).toBeGreaterThanOrEqual(2);
    const otro = EMPUJE_KG.find((e) => e.id !== PRESS.id && e.equipo === "barra") as Ejercicio;
    const sesion = await abrirSesion();
    const sinKg: FichaSesion = { ...ficha(SIN_KG, 0), modo: typeof SIN_KG.paso === "number" ? "kg" : SIN_KG.paso };
    const fichas = [sinKg, conCarga(ficha(PRESS, 1), 6000), conCarga(ficha(otro, 2), 6000)];
    render(
      <Sesion
        datos={datos(sesion, [], { fichas, seriesAproximacion: true, experiencia: "intermedio" })}
        servicios={await servicios()}
      />,
    );
    // Ejercicio 1 (sin kg): no. Ejercicio 2 (primero del patrón en kg): sí. Ejercicio 3 (mismo patrón): no.
    expect(apartado()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
    expect(apartado()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente ejercicio" }));
    expect(apartado()).toBeNull();
  });
});

describe("qué discos poner (REQ-F5-24, DES-F5-06)", () => {
  const SENTADILLA = BIBLIOTECA.find((e) => e.id === "EJ-001") as Ejercicio; // sentadilla trasera con barra
  const MANCUERNAS = BIBLIOTECA.find((e) => e.equipo === "mancuernas" && typeof e.paso === "number") as Ejercicio;
  const DOMINADAS = BIBLIOTECA.find((e) => e.equipo === "barra de dominadas") as Ejercicio;
  const BOTON = "¿Qué discos pongo?";
  const formulario = (carga: string, o: Partial<Parameters<typeof SerieForm>[0]> = {}) =>
    render(
      <SerieForm
        etiqueta="Serie 1 de 3"
        modo="kg"
        unidad="kg"
        paso={250}
        inicial={{ carga, reps: "8", rir: "2" }}
        topeSemana={null}
        soloLectura={false}
        alConfirmar={vi.fn(async () => {})}
        discos={{ unidad: "kg", barra: 2000, discos: [2500, 2000, 1500, 1000, 500, 250, 125] }}
        {...o}
      />,
    );
  const abrir = () => {
    fireEvent.click(screen.getByRole("button", { name: BOTON }));
    return screen.getByRole("dialog", { name: BOTON });
  };

  it("TST-F5-069 sentadilla trasera con barra y 60 kg: barra de 20 kg y 20 de cada lado; con 72,5, 25 y 1,25", async () => {
    expect(SENTADILLA.equipo).toBe("barra");
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { fichas: [ficha(SENTADILLA)] })} servicios={await servicios()} />);
    fireEvent.change(screen.getByLabelText(/^Carga/), { target: { value: "60" } });
    const ventana = abrir();
    expect(ventana).toHaveTextContent("Barra de 20 kg");
    expect(within(ventana).getByText("De cada lado: 20")).toBeInTheDocument();
    expect(ventana).not.toHaveTextContent("Lo más cercano");
    // El dibujo acompaña sin repetir el texto al lector de pantalla.
    expect(ventana.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(within(ventana).getByRole("button", { name: "Cerrar" }));
    fireEvent.change(screen.getByLabelText(/^Carga/), { target: { value: "72,5" } });
    expect(within(abrir()).getByText("De cada lado: 25 y 1,25")).toBeInTheDocument();
  });

  it("TST-F5-158 curl con barra Z y 20 kg: barra de 10 kg y 5 de cada lado", async () => {
    const CURL_Z = BIBLIOTECA.find((e) => e.id === "EJ-224") as Ejercicio;
    const sesion = await abrirSesion();
    const fichas = [{ ...ficha(CURL_Z), cargaMinima: 1000 }];
    render(<Sesion datos={datos(sesion, [], { fichas })} servicios={await servicios()} />);
    fireEvent.change(screen.getByLabelText(/^Carga/), { target: { value: "20" } });
    const ventana = abrir();
    expect(ventana).toHaveTextContent("Barra de 10 kg");
    expect(within(ventana).getByText("De cada lado: 5")).toBeInTheDocument();
  });

  it("TST-F5-069 el botón mide 44 × 44 px o más y va debajo de la carga", () => {
    formulario("60");
    const boton = screen.getByRole("button", { name: BOTON });
    expect(Number.parseInt(boton.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    expect(Number.parseInt(boton.style.minWidth, 10)).toBeGreaterThanOrEqual(44);
    const carga = screen.getByLabelText(/^Carga/);
    expect(carga.compareDocumentPosition(boton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F5-070 con mancuernas o barra de dominadas no aparece el botón", async () => {
    const sesion = await abrirSesion();
    const { unmount } = render(
      <Sesion datos={datos(sesion, [], { fichas: [ficha(MANCUERNAS)] })} servicios={await servicios()} />,
    );
    fireEvent.change(screen.getByLabelText(/^Carga/), { target: { value: "20" } });
    expect(screen.queryByRole("button", { name: BOTON })).toBeNull();
    unmount();
    render(<Sesion datos={datos(sesion, [], { fichas: [ficha(DOMINADAS)] })} servicios={await servicios()} />);
    expect(screen.queryByRole("button", { name: BOTON })).toBeNull();
  });

  it.each(["", "0", "abc", "999999", "500,25"])("TST-F5-070 con la carga en '%s' no aparece el botón", (carga) => {
    formulario(carga);
    expect(screen.queryByRole("button", { name: BOTON })).toBeNull();
  });

  it("TST-F5-070 en lb tampoco aparece con '999999', ni justo arriba del tope (1102,5 lb); con 1102 lb sí", () => {
    const lb = {
      unidad: "lb" as const,
      discos: { unidad: "lb" as const, barra: 4500, discos: [4500, 2500, 1000, 500, 250] },
    };
    for (const carga of ["999999", "1102,5"]) {
      const { unmount } = formulario(carga, lb);
      expect(screen.queryByRole("button", { name: BOTON })).toBeNull();
      unmount();
    }
    formulario("1102", lb);
    expect(screen.getByRole("button", { name: BOTON })).toBeInTheDocument();
  });

  it("TST-F5-070 con 15 kg la ventana dice que la carga es menor que la barra; al cerrar la carga sigue igual y no se guardó nada", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { fichas: [ficha(SENTADILLA)] })} servicios={await servicios()} />);
    fireEvent.change(screen.getByLabelText(/^Carga/), { target: { value: "15" } });
    const ventana = abrir();
    expect(ventana).toHaveTextContent("es menor que la barra");
    expect(ventana).not.toHaveTextContent("De cada lado");
    fireEvent.click(within(ventana).getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog", { name: BOTON })).toBeNull();
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("15");
    expect(await guardadas()).toHaveLength(0);
  });

  it("TST-F5-070 con la carga igual a la barra dice que va la barra sola", () => {
    formulario("20");
    expect(abrir()).toHaveTextContent("Con 20 kg va la barra sola.");
  });

  it("TST-F5-071 con solo los discos de 20 y 10 y 75 kg: 20 de cada lado y lo más cercano sin pasarse es 60 kg", () => {
    formulario("75", { discos: { unidad: "kg", barra: 2000, discos: [2000, 1000] } });
    const ventana = abrir();
    expect(within(ventana).getByText("De cada lado: 20")).toBeInTheDocument();
    expect(within(ventana).getByText("Lo más cercano sin pasarte: 60 kg")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("75");
  });

  it("TST-F5-071 en lb con los valores por defecto y 135 lb: barra de 45 lb y 45 de cada lado", async () => {
    const sesion = await abrirSesion();
    render(
      <Sesion datos={datos(sesion, [], { fichas: [ficha(SENTADILLA)], unidad: "lb" })} servicios={await servicios()} />,
    );
    fireEvent.change(screen.getByLabelText(/^Carga/), { target: { value: "135" } });
    const ventana = abrir();
    expect(ventana).toHaveTextContent("Barra de 45 lb");
    expect(within(ventana).getByText("De cada lado: 45")).toBeInTheDocument();
  });

  it("TST-F5-071 con barra y discos elegidos en kg y el campo en lb, valen los de lb", () => {
    formulario("135", { unidad: "lb", discos: { unidad: "kg", barra: 1500, discos: [2000] } });
    const ventana = abrir();
    expect(ventana).toHaveTextContent("Barra de 45 lb");
    expect(within(ventana).getByText("De cada lado: 45")).toBeInTheDocument();
  });
});

describe("por mancuerna junto a la carga (REQ-F5-22, D133)", () => {
  const de = (id: string) => BIBLIOTECA.find((e) => e.id === id) as Ejercicio;
  /** Una serie de la sesión con la ficha dada: lo que muestra el campo de carga, sus pasos y lo que se guarda. */
  const registrar = async (f: FichaSesion) => {
    // Cada corrida en una base nueva: la serie de la anterior no precarga nada.
    await cerrarBaseDePrueba(base);
    base = await abrirBaseDePrueba();
    db = base.db;
    sesionId = `ses-${crypto.randomUUID()}`;
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { fichas: [f] })} servicios={await servicios()} />);
    const carga = screen.getByLabelText("Carga (kg)") as HTMLInputElement;
    const rotulo = screen.queryByText(/por mancuerna/i);
    const descripcion = (carga.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ");
    const precargado = carga.value;
    fireEvent.click(screen.getByRole("button", { name: "Más carga" }));
    const mas = carga.value;
    fireEvent.click(screen.getByRole("button", { name: "Menos carga" }));
    fireEvent.click(screen.getByRole("button", { name: "Menos carga" }));
    const menos = carga.value;
    fireEvent.click(screen.getByRole("button", { name: "Más carga" }));
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect((await guardadas()).filter((x) => x.sesionId === sesionId)).toHaveLength(1));
    const guardada = (await guardadas()).find((x) => x.sesionId === sesionId);
    const resultado = {
      visible: rotulo !== null && rotulo.closest(".serie-principal")?.contains(carga) === true,
      descripcion,
      valores: { precargado, mas, menos },
      guardada: guardada && {
        carga: guardada.carga,
        cargaIngresada: guardada.cargaIngresada,
        unidad: guardada.unidad,
        reps: guardada.reps,
        rir: guardada.rir,
      },
    };
    cleanup();
    return resultado;
  };

  it("TST-F5-083 press con mancuernas (EJ-026): se lee 'por mancuerna' junto a la carga, ligado al campo, y nada más cambia", async () => {
    const press = de("EJ-026");
    expect(dosMancuernas(press)).toBe(true);
    const con = await registrar({ ...ficha(press), porMancuerna: true });
    const sin = await registrar({ ...ficha(press), porMancuerna: false });
    expect(con.visible).toBe(true);
    expect(con.descripcion).toMatch(/por mancuerna/i);
    expect(sin.visible).toBe(false);
    expect(sin.descripcion).not.toMatch(/por mancuerna/);
    // Solo un rótulo: el valor precargado, el paso de + y − y la serie guardada son los mismos.
    expect(con.valores.precargado).not.toBe("");
    expect(con.valores).toEqual(sin.valores);
    expect(con.guardada).toBeDefined();
    expect(con.guardada).toEqual(sin.guardada);
  });

  it("TST-F5-083 la carga sigue encontrándose por su nombre y 'por mancuerna' queda como descripción del campo", () => {
    render(
      <SerieForm
        etiqueta="Serie 1 de 3"
        modo="kg"
        unidad="kg"
        paso={200}
        inicial={{ carga: "20", reps: "8", rir: "2" }}
        topeSemana={null}
        soloLectura={false}
        porMancuerna
        alConfirmar={vi.fn(async () => {})}
      />,
    );
    const carga = screen.getByLabelText("Carga (kg)");
    expect(carga).toHaveAccessibleDescription(/por mancuerna/i);
    expect(screen.getByText(/por mancuerna/i)).toBeVisible();
    // Va debajo del número, fuera de su fila: la fila no se ensancha y entra igual a 360 px.
    const fila = carga.parentElement as HTMLElement;
    expect([...fila.children].map((e) => e.getAttribute("aria-label") ?? e.tagName)).toEqual([
      "Menos carga",
      "INPUT",
      "SPAN",
      "Más carga",
    ]);
    expect(fila.querySelector(".serie-principal-unidad")).toHaveTextContent(/^kg$/);
    expect(screen.getByText(/por mancuerna/i)).toHaveClass("serie-principal-detalle");
    expect(css).toMatch(/\.serie-principal-detalle\s*\{/);
    // Con un error, la descripción suma el error sin perder el rótulo.
    fireEvent.change(carga, { target: { value: "501" } });
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(carga).toHaveAccessibleDescription(/por mancuerna.*de 0 a 500 kg/i);
  });

  it("TST-F5-084 barra (EJ-001), una sola mancuerna (EJ-003) y dominadas (EJ-044) no lo muestran", async () => {
    for (const id of ["EJ-001", "EJ-003", "EJ-044"]) {
      const e = de(id);
      expect(dosMancuernas(e), id).toBe(false);
      const sesion = await abrirSesion();
      const { container } = render(
        <Sesion
          datos={datos(sesion, [], { fichas: [{ ...ficha(e), porMancuerna: dosMancuernas(e) }] })}
          servicios={await servicios()}
        />,
      );
      expect(screen.queryByText(/por mancuerna/), id).toBeNull();
      expect(container).not.toHaveTextContent(/por mancuerna/);
      cleanup();
    }
  });

  /** Abre la serie de un ejercicio en la sesión, con el modo de carga y el "por mancuerna" que le da la app. */
  const abrirSerieDe = async (e: Ejercicio) => {
    const sesion = await abrirSesion();
    return render(
      <Sesion
        datos={datos(sesion, [], {
          fichas: [{ ...ficha(e), modo: ejercicioCarga(e).modo, porMancuerna: dosMancuernas(e) }],
        })}
        servicios={await servicios()}
      />,
    );
  };

  it("TST-F5-092 curl con barra, press con mancuernas y remo con una mancuerna: etiqueta con ícono ligada al campo de carga", async () => {
    const casos: [string, RegExp][] = [
      ["EJ-052", /^Total con barra$/],
      ["EJ-026", /por mancuerna/i],
      ["EJ-041", /^Una mancuerna$/],
    ];
    for (const [id, texto] of casos) {
      const { container } = await abrirSerieDe(de(id));
      const carga = screen.getByLabelText("Carga (kg)");
      // El lector de pantalla oye la etiqueta como descripción del campo de carga.
      expect(carga, id).toHaveAccessibleDescription(texto);
      const etiqueta = container.querySelector(".etiqueta-peso");
      expect(etiqueta, id).not.toBeNull();
      expect(etiqueta?.textContent, id).toMatch(texto);
      expect(etiqueta?.querySelector("svg"), id).toHaveAttribute("aria-hidden", "true");
      expect(carga.getAttribute("aria-describedby")?.split(" "), id).toContain(etiqueta?.id);
      // Centrada debajo del número, fuera de la fila − número +: la fila sigue con sus cuatro piezas.
      expect(etiqueta, id).toHaveClass("etiqueta-peso-centrada");
      const fila = carga.parentElement as HTMLElement;
      expect(fila.contains(etiqueta)).toBe(false);
      expect(
        [...fila.children].map((x) => x.getAttribute("aria-label") ?? x.tagName),
        id,
      ).toEqual(["Menos carga", "INPUT", "SPAN", "Más carga"]);
      cleanup();
    }
  });

  it("TST-F5-093 dominadas, prensa en máquina y plancha no muestran la etiqueta de qué peso se anota", async () => {
    for (const id of ["EJ-044", "EJ-006", "EJ-058"]) {
      const { container } = await abrirSerieDe(de(id));
      expect(container.querySelector(".etiqueta-peso"), id).toBeNull();
      for (const t of ["Total con barra", "Una mancuerna"]) expect(screen.queryByText(t), id).toBeNull();
      expect(container, id).not.toHaveTextContent(/por mancuerna/i);
      cleanup();
    }
  });
});

/** El cuerpo de la primera regla del tema cuyo selector contiene `selector` (sin comentarios). */
const reglaCss = (selector: string): string => {
  const limpio = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of limpio.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if ((m[1] ?? "").split(",").some((s) => s.trim() === selector)) return m[2] ?? "";
  }
  return "";
};

describe("pantallas de dolor y de la serie, solo cómo se ven (DES-D4-44, TASK-D4-62)", () => {
  it("TST-F5-021 el ejercicio cortado es una tarjeta de aviso con la franja de alerta, con el mismo texto y la misma región", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 7" }));
    elegirRir();
    tocar(screen.getByRole("button", { name: "Hecha" }));
    const corte = await screen.findByRole("region", { name: "Ejercicio cortado por dolor" });
    expect(corte.tagName).toBe("SECTION");
    expect(corte).toHaveClass("aviso", "aviso-dolor");
    // Sin estilos en línea: el aspecto sale del tema (fondo de tarjeta, esquinas y franja del color de alerta).
    expect(corte.getAttribute("style")).toBeNull();
    expect(corte.firstElementChild).toHaveTextContent("Cortamos este ejercicio por el dolor.");
    expect(within(corte).getByRole("group", { name: /dónde te duele/i })).toBeInTheDocument();
    // Ningún plegable: el aviso queda a la vista entero.
    expect(corte.querySelector("details")).toBeNull();
    expect(corte.closest("details")).toBeNull();
    const regla = reglaCss(".aviso.aviso-dolor");
    expect(regla).toMatch(/border-left:\s*\d+px solid var\(--peligro\)/);
    expect(regla).toMatch(/border:\s*\d+(\.\d+)?px solid var\(--peligro\)/);
    // --peligro contra --superficie y --fondo cumple AA en claro y oscuro (tema-contraste.test.ts).
    expect(reglaCss(".aviso-dolor-titulo")).toMatch(/color:\s*var\(--peligro\)/);
  });

  it("TST-F5-021 la escala abierta es una grilla pareja de botones de 44 px con los mismos valores, y 'Hecha' sigue en la fila", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    const opciones = screen.getByRole("group", { name: "Escala de dolor" });
    expect(opciones).toHaveClass("escala-dolor-opciones");
    // El orden y la grilla salen del tema, no de un estilo en línea.
    expect(opciones.getAttribute("style")).toBeNull();
    const numeros = within(opciones)
      .getAllByRole("button")
      .filter((b) => /^Dolor \d+$/.test(b.getAttribute("aria-label") ?? ""));
    expect(numeros.map((b) => b.textContent)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    for (const b of within(opciones).getAllByRole("button")) {
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      expect(Number.parseInt(b.style.minWidth, 10)).toBeGreaterThanOrEqual(44);
    }
    expect(within(opciones).getByRole("button", { name: "Punzante" })).toBeInTheDocument();
    const grilla = reglaCss(".escala-dolor-opciones");
    expect(grilla).toMatch(/display:\s*grid/);
    // Base: columnas de 44 px o más. Con `clamp`: 6 por fila si entran 6 de 44 px, si no 4 (el 10 nunca queda solo).
    expect(grilla).toMatch(/grid-template-columns:\s*repeat\(auto-fill,\s*minmax\(44px,\s*1fr\)\)/);
    const conClamp =
      css
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .match(/@supports[^{]*clamp[^{]*\{\s*\.escala-dolor-opciones\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(conClamp).toMatch(
      /repeat\(\s*auto-fill,\s*minmax\(\s*max\(\s*44px,\s*clamp\(\s*calc\(\(100% - 5 \* 4px\) \/ 6/,
    );
    expect(conClamp).toMatch(/calc\(\(6 \* 44px \+ 5 \* 4px - 100%\) \* \d+\)/);
    expect(conClamp).toMatch(/calc\(\(100% - 3 \* 4px\) \/ 4/);
    expect(reglaCss(".escala-dolor-opciones > .escala-dolor-punzante")).toMatch(/grid-column:\s*1 \/ -1/);
    // "Hecha" sigue a mano con la escala abierta, en la misma fila del formulario.
    expect(screen.getByRole("button", { name: "Hecha" }).closest(".serie-cierre")).toContainElement(opciones);
  });

  it("TST-F5-035 la explicación del RIR va fuera de la columna del campo, a todo el ancho de la tarjeta", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const resumen = screen.getByText("¿Qué es el RIR?");
    const plegable = resumen.closest("details");
    expect(plegable).not.toHaveAttribute("open");
    expect(plegable).toHaveClass("serie-ayuda");
    // No queda dentro de la grilla de dos columnas de repeticiones y RIR.
    expect(plegable?.closest(".serie-secundarios")).toBeNull();
    expect(plegable?.closest("form")).not.toBeNull();
    fireEvent.click(resumen);
    expect(screen.getByText(TEXTO_RIR)).toBeInTheDocument();
  });

  it("TST-F5-037 el título lleva el nombre en un renglón y 'series × repeticiones' en otro, con el mismo nombre para el lector", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const titulo = screen.getByRole("heading", { level: 2, name: `${PRESS.nombre} · 3 × 6 a 10` });
    expect(titulo).toHaveClass("ejercicio-titulo");
    expect(titulo.querySelector(".ejercicio-titulo-series")).toHaveTextContent("3 × 6 a 10");
    expect(reglaCss(".ejercicio-titulo-series")).toMatch(/display:\s*block/);
    expect(reglaCss(".ejercicio-titulo-series")).toMatch(/white-space:\s*nowrap/);
    // Con foco por código (DES-D1-06) el título no dibuja el recuadro; los controles conservan el suyo.
    expect(reglaCss('.ejercicio-titulo[tabindex="-1"]:focus')).toMatch(/outline:\s*none/);
    expect(reglaCss('.ejercicio-titulo[tabindex="-1"]:focus-visible')).toMatch(/outline:\s*none/);
  });

  it("TST-F5-070 con la carga menor que la barra no se dibuja la barra vacía y el texto lo sigue explicando", () => {
    render(
      <SerieForm
        etiqueta="Serie 1 de 3"
        modo="kg"
        unidad="kg"
        paso={250}
        inicial={{ carga: "15", reps: "8", rir: "2" }}
        topeSemana={null}
        soloLectura={false}
        alConfirmar={vi.fn(async () => {})}
        discos={{ unidad: "kg", barra: 2000, discos: [2500, 2000, 1500, 1000, 500, 250, 125] }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "¿Qué discos pongo?" }));
    const ventana = screen.getByRole("dialog", { name: "¿Qué discos pongo?" });
    expect(ventana).toHaveTextContent("es menor que la barra");
    expect(ventana.querySelector("svg.discos-dibujo")).toBeNull();
    // Con la barra sola sí se dibuja.
    fireEvent.click(within(ventana).getByRole("button", { name: "Cerrar" }));
    fireEvent.change(screen.getByLabelText(/^Carga/), { target: { value: "20" } });
    fireEvent.click(screen.getByRole("button", { name: "¿Qué discos pongo?" }));
    expect(
      screen.getByRole("dialog", { name: "¿Qué discos pongo?" }).querySelector("svg.discos-dibujo"),
    ).not.toBeNull();
  });
});

describe("marca nueva en la serie (DES-D4-10, ideas originales)", () => {
  it("sella la serie que supera el mejor 1RM previo y la vara sube con cada marca", async () => {
    const sesion = await abrirSesion();
    // 60 kg × 8 = 1RM 76 kg: supera el mejor previo de 70 kg.
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
    await db.series.put(previa);
    const fichas = [{ ...ficha(), mejor1RM: 7000 }];
    render(<Sesion datos={datos(sesion, [previa], { fichas })} servicios={await servicios()} />);
    expect(screen.getAllByText("Marca nueva")).toHaveLength(1);
    // Repetir 60 × 8 no supera la marca recién hecha: no sella otra vez.
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    await screen.findByText(/^Serie 2:/);
    expect(screen.getAllByText("Marca nueva")).toHaveLength(1);
    // 65 kg × 8 = 1RM 82,33 kg: marca nueva.
    escribir(/^Carga/, "65");
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(3));
    await waitFor(() => expect(screen.getAllByText("Marca nueva")).toHaveLength(2));
  });

  it("sin historial que cuente no hay marca que superar", async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
    await db.series.put(previa);
    const fichas = [{ ...ficha(), mejor1RM: null }];
    render(<Sesion datos={datos(sesion, [previa], { fichas })} servicios={await servicios()} />);
    expect(screen.queryByText("Marca nueva")).toBeNull();
  });
});

describe("el RIR de la primera serie de cada ejercicio lo elige la persona (REQ-F5-01, TASK-F5-23)", () => {
  const grupoRir = () => screen.getByRole("group", { name: /^RIR/ });
  const rirElegido = () =>
    within(grupoRir())
      .queryAllByRole("button", { pressed: true })
      .map((b) => b.textContent);
  // La biblioteca no trae ejercicios por segundos (son propios, "Por segundos"): las fichas por segundos usan uno de la
  // biblioteca con `modo: "segundos"`, que es lo que mira la pantalla.
  const PLANCHA = BIBLIOTECA.find((e) => e.paso === "reps" && e.tipo === "fuerza") as Ejercicio;

  it("TST-F5-106 la primera serie arranca sin RIR; con 1 toque en el número y 1 en 'Hecha' queda guardada con ese RIR", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    expect(rirElegido()).toEqual([]);
    // Seis números de 0 a 5, cada uno con su nombre para el lector.
    expect(
      within(grupoRir())
        .getAllByRole("button")
        .map((b) => b.getAttribute("aria-label")),
    ).toEqual([0, 1, 2, 3, 4, 5].map((n) => `RIR ${n}`));
    toques = 0;
    tocar(screen.getByRole("button", { name: "RIR 1" }));
    expect(rirElegido()).toEqual(["1"]);
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ rir: 1, reps: 10 });
    expect(toques).toBe(2);
  });

  it("TST-F5-107 'Hecha' sin RIR no guarda: marca el RIR con el error ligado al campo y lleva el foco a él", async () => {
    const sesion = await abrirSesion();
    const guardar = vi.fn<ServiciosSesion["guardar"]>();
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("Falta el RIR");
    expect(alerta).toHaveClass("error-campo");
    const grupo = grupoRir();
    expect(grupo).toHaveAttribute("data-error", "true");
    expect(grupo.getAttribute("aria-describedby")).toBe(alerta.id);
    // Cada número también lleva el error: el lector lo oye al llegar el foco.
    for (const b of within(grupo).getAllByRole("button")) expect(b.getAttribute("aria-describedby")).toBe(alerta.id);
    expect(screen.getByRole("button", { name: "RIR 0" })).toHaveFocus();
    expect(guardar).not.toHaveBeenCalled();
    expect(await guardadas()).toHaveLength(0);
    // Elegir un número borra el error, y entonces sí guarda.
    fireEvent.click(screen.getByRole("button", { name: "RIR 3" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(grupoRir()).not.toHaveAttribute("data-error");
    expect(grupoRir()).not.toHaveAttribute("aria-describedby");
  });

  it("TST-F5-107 el borde de error de los números es el del tema y no cambia de grosor (PV-21)", () => {
    expect(reglaCss('.serie-rir[data-error="true"] .serie-rir-opciones > [type="button"]')).toMatch(
      /border-color:\s*var\(--peligro\)/,
    );
    expect(reglaCss('.serie-rir[data-error="true"] .serie-rir-opciones > [type="button"]')).not.toMatch(
      /border-width|border:/,
    );
  });

  it("TST-F5-108 la segunda serie repite el RIR elegido en la primera y se confirma tal cual con 'Hecha'", async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico, rir: 1 });
    await db.series.put(previa);
    render(<Sesion datos={datos(sesion, [previa])} servicios={await servicios()} />);
    expect(screen.getByRole("form", { name: "Serie 2 de 3" })).toBeInTheDocument();
    expect(rirElegido()).toEqual(["1"]);
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    expect((await guardadas()).find((s) => s.id.endsWith(":2"))).toMatchObject({ rir: 1 });
    // Y la tercera repite el de la segunda.
    await screen.findByRole("form", { name: "Serie 3 de 3" });
    expect(rirElegido()).toEqual(["1"]);
  });

  it("TST-F5-108 dentro de la sesión, la serie siguiente repite el RIR que la persona acaba de cambiar", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: "RIR 4" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(rirElegido()).toEqual(["4"]);
    fireEvent.click(screen.getByRole("button", { name: "RIR 0" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await screen.findByRole("form", { name: "Serie 3 de 3" });
    expect(rirElegido()).toEqual(["0"]);
    expect((await guardadas()).map((s) => s.rir).sort()).toEqual([0, 4]);
  });

  it("TST-F5-109 la alternativa por dolor cuenta como ejercicio nuevo: su primera serie arranca sin RIR y no se guarda sin elegirlo", async () => {
    const sesion = await abrirSesion();
    const cortada = serieGuardada(1, { diaLogico: sesion.diaLogico, rir: 2, dolor: 5, zonaDolor: "hombro" });
    await db.series.put(cortada);
    const ALT = BIBLIOTECA.find((e) => e.id === "EJ-026") as Ejercicio;
    const guardar = vi.fn<ServiciosSesion["guardar"]>();
    const s = await servicios({ alternativa: async () => ALT, guardar });
    render(<Sesion datos={datos(sesion, [cortada])} servicios={s} />);
    fireEvent.click(await screen.findByRole("button", { name: "Hacer esta alternativa" }));
    await screen.findByRole("form", { name: "Serie 1 de 3" });
    expect(screen.getByRole("heading", { level: 2, name: new RegExp(ALT.nombre) })).toBeInTheDocument();
    expect(rirElegido()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Falta el RIR");
    expect(guardar).not.toHaveBeenCalled();
  });

  /** Una plancha por segundos de 20 a 30 s, que guarda con la regla real de segundos. */
  const porSegundos = (e: EjercicioBase = PLANCHA, posicion = 0): FichaSesion => ({
    ...ficha(e, posicion),
    modo: "segundos",
    repsMin: 20,
    repsMax: 30,
  });
  const guardarSegundos = (): ServiciosSesion["guardar"] => {
    const ctx = { db, generacion: base.generacion, candado: { esDueno: () => true } };
    return (serie, sobreTope) =>
      guardarSerie(ctx, { serie, modo: "segundos", ejercicios: BIBLIOTECA, ahora: Date.now(), sobreTope });
  };
  const serieDePlancha = (n: number, o: Partial<Serie> = {}): Serie =>
    serieGuardada(n, {
      id: idDeSerie(sesionId, 0, PLANCHA.id, n),
      ejercicioId: PLANCHA.id,
      carga: 0,
      cargaIngresada: 0,
      reps: null,
      segundos: 25,
      rir: null,
      ...o,
    });

  it("TST-F5-111 un ejercicio por segundos no pide RIR: la primera se guarda al escribir los segundos y la segunda con 1 toque, sin RIR", async () => {
    const sesion = await abrirSesion();
    const s = await servicios({ guardar: guardarSegundos() });
    render(<Sesion datos={datos(sesion, [], { fichas: [porSegundos()] })} servicios={s} />);
    // Mauro (2026-12-13, "Primera serie vacía"): la primera arranca sin segundos, ni el tope del rango.
    expect(screen.getByLabelText("Segundos")).toHaveValue("");
    // D142: ni el RIR ni su explicación.
    expect(screen.queryByRole("group", { name: /^RIR/ })).toBeNull();
    expect(screen.queryByText("¿Qué es el RIR?")).toBeNull();
    escribir(/^Segundos/, "30");
    toques = 0;
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(toques).toBe(1);
    expect(screen.queryByRole("alert")).toBeNull();
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ rir: null, reps: null, segundos: 30 });
    // La serie hecha se lista sin "RIR".
    expect(screen.getByText(/^Serie 1:/).textContent).toBe("Serie 1: 30 s · dolor 0");
    // La segunda tampoco lo pide (se cambian los segundos: un toque igual a menos de 1 s no cuenta, TASK-F5-22).
    expect(screen.queryByRole("group", { name: /^RIR/ })).toBeNull();
    escribir(/^Segundos/, "35");
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    expect((await guardadas()).map((x) => [x.segundos, x.rir])).toEqual([
      [30, null],
      [35, null],
    ]);
  });

  it("TST-F5-128 la primera serie por segundos arranca vacía: 'Hecha' sin escribir no guarda, avisa en el campo y le lleva el foco", async () => {
    const sesion = await abrirSesion();
    const guardar = vi.fn(guardarSegundos());
    render(<Sesion datos={datos(sesion, [], { fichas: [porSegundos()] })} servicios={await servicios({ guardar })} />);
    const segundos = screen.getByLabelText("Segundos");
    expect(segundos).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("Faltan los segundos: escribí de 0 a 600.");
    expect(segundos).toHaveAttribute("aria-invalid", "true");
    expect(segundos.getAttribute("aria-describedby")).toBe(alerta.id);
    expect(segundos).toHaveFocus();
    expect(guardar).not.toHaveBeenCalled();
    expect(await guardadas()).toHaveLength(0);
    // Escribir borra el aviso y entonces sí guarda lo escrito.
    escribir(/^Segundos/, "40");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(segundos).toHaveAttribute("aria-invalid", "false");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ segundos: 40, reps: null, rir: null });
    // La segunda arranca con lo escrito en la primera.
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(screen.getByLabelText("Segundos")).toHaveValue("40");
  });

  it("TST-F5-128 desde vacío, '+' y '−' dejan un valor que la persona eligió: 5 s y 0 s", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion, [], { fichas: [porSegundos()] })} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: "Más segundos" }));
    expect(screen.getByLabelText("Segundos")).toHaveValue("5");
    escribir(/^Segundos/, "");
    fireEvent.click(screen.getByRole("button", { name: "Menos segundos" }));
    expect(screen.getByLabelText("Segundos")).toHaveValue("0");
  });

  it("TST-F5-129 la segunda serie por segundos arranca con lo anotado en la primera, no con el tope, también tras recargar", async () => {
    const sesion = await abrirSesion();
    // En la sesión: 1.ª con 22 s escritos, la 2.ª arranca en 22 (el tope del rango es 30).
    const { unmount } = render(
      <Sesion
        datos={datos(sesion, [], { fichas: [porSegundos()] })}
        servicios={await servicios({ guardar: guardarSegundos() })}
      />,
    );
    escribir(/^Segundos/, "22");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(screen.getByLabelText("Segundos")).toHaveValue("22");
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    unmount();
    // Recargada a mitad: la serie que sigue toma la última guardada.
    const guardada = (await guardadas())[0] as Serie;
    toques = 0;
    render(
      <Sesion
        datos={datos(sesion, [guardada], { fichas: [porSegundos()] })}
        servicios={await servicios({ guardar: guardarSegundos() })}
      />,
    );
    expect(screen.getByRole("form", { name: "Serie 2 de 3" })).toBeInTheDocument();
    expect(screen.getByLabelText("Segundos")).toHaveValue("22");
    tocar(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    expect(toques).toBe(1);
    expect((await guardadas()).map((x) => x.segundos)).toEqual([22, 22]);
  });

  it("TST-F5-130 tocar 'Hecha' muchas veces sin escribir nunca guarda una serie por segundos ni sube el tope", async () => {
    const sesion = await abrirSesion();
    const guardar = vi.fn(guardarSegundos());
    render(<Sesion datos={datos(sesion, [], { fichas: [porSegundos()] })} servicios={await servicios({ guardar })} />);
    for (let i = 0; i < 12; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(await screen.findByRole("alert")).toHaveTextContent("Faltan los segundos");
    expect(screen.getByRole("form", { name: "Serie 1 de 3" })).toBeInTheDocument();
    expect(screen.queryByText(/^Serie 1:/)).toBeNull();
    expect(guardar).not.toHaveBeenCalled();
    expect(await guardadas()).toHaveLength(0);
  });

  it("TST-F5-131 la alternativa por dolor de un ejercicio por segundos arranca vacía y no se guarda sin escribir", async () => {
    const sesion = await abrirSesion();
    const cortada = serieDePlancha(1, { diaLogico: sesion.diaLogico, segundos: 30, dolor: 5, zonaDolor: "lumbar" });
    await db.series.put(cortada);
    const ALT = BIBLIOTECA.find((e) => e.paso === "reps" && e.tipo === "fuerza" && e.id !== PLANCHA.id) as Ejercicio;
    const guardar = vi.fn(guardarSegundos());
    const s = await servicios({
      guardar,
      alternativa: async () => ALT,
      fichaDe: async (posicion, e) => porSegundos(e, posicion),
    });
    render(<Sesion datos={datos(sesion, [cortada], { fichas: [porSegundos()] })} servicios={s} />);
    fireEvent.click(await screen.findByRole("button", { name: "Hacer esta alternativa" }));
    await screen.findByRole("form", { name: "Serie 1 de 3" });
    expect(screen.getByRole("heading", { level: 2, name: new RegExp(ALT.nombre) })).toBeInTheDocument();
    // No hereda los 30 s del ejercicio cortado.
    expect(screen.getByLabelText("Segundos")).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Faltan los segundos");
    expect(guardar).not.toHaveBeenCalled();
  });

  it("TST-F5-131 si la primera serie por segundos no se pudo guardar, vuelve con lo escrito y el reintento guarda eso", async () => {
    const sesion = await abrirSesion();
    const real = guardarSegundos();
    let fallar = true;
    const guardar = vi.fn<ServiciosSesion["guardar"]>(async (serie, sobreTope) => {
      if (fallar) throw new Error("ARGFIT-D2-SIN-ESPACIO");
      return real(serie, sobreTope);
    });
    render(<Sesion datos={datos(sesion, [], { fichas: [porSegundos()] })} servicios={await servicios({ guardar })} />);
    escribir(/^Segundos/, "27");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(screen.getByRole("form", { name: "Serie 1 de 3" })).toBeInTheDocument();
    expect(screen.getByLabelText("Segundos")).toHaveValue("27");
    expect(await guardadas()).toHaveLength(0);
    fallar = false;
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ segundos: 27, rir: null });
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(screen.getByLabelText("Segundos")).toHaveValue("27");
  });

  it("TST-F5-131 con dolor 4 o más, si no se pudo guardar, la serie por segundos conserva lo escrito", async () => {
    const sesion = await abrirSesion();
    const guardar = vi.fn<ServiciosSesion["guardar"]>(async () => {
      throw new Error("ARGFIT-D2-SIN-ESPACIO");
    });
    render(<Sesion datos={datos(sesion, [], { fichas: [porSegundos()] })} servicios={await servicios({ guardar })} />);
    escribir(/^Segundos/, "18");
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 5" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ segundos: 18, dolor: 5 }), false);
    expect(screen.getByLabelText("Segundos")).toHaveValue("18");
  });

  it("TST-F5-125 con reps o con carga el RIR se sigue pidiendo: 'Hecha' sin elegirlo no guarda", async () => {
    const FLEX = BIBLIOTECA.find((e) => e.paso === "reps" && e.tipo === "fuerza") as Ejercicio;
    for (const f of [ficha(), { ...ficha(FLEX), modo: "reps" as const }]) {
      const sesion = await abrirSesion();
      const guardar = vi.fn<ServiciosSesion["guardar"]>();
      render(<Sesion datos={datos(sesion, [], { fichas: [f] })} servicios={await servicios({ guardar })} />);
      expect(grupoRir()).toBeInTheDocument();
      expect(screen.getByText("¿Qué es el RIR?")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      expect(await screen.findByRole("alert")).toHaveTextContent("Falta el RIR");
      expect(guardar).not.toHaveBeenCalled();
      cleanup();
    }
  });

  it("TST-F5-127 una serie vieja por segundos con RIR guardado lo sigue mostrando y no se toca", async () => {
    const sesion = await abrirSesion();
    const plancha = porSegundos();
    const vieja = serieDePlancha(1, { diaLogico: sesion.diaLogico, rir: 2 });
    await db.series.put(vieja);
    render(<Sesion datos={datos(sesion, [vieja], { fichas: [plancha] })} servicios={await servicios()} />);
    expect(screen.getByText(/^Serie 1:/).textContent).toBe("Serie 1: 25 s · RIR 2 · dolor 0");
    // La serie 2 arranca en los segundos de la anterior y sin RIR que elegir.
    expect(screen.getByLabelText("Segundos")).toHaveValue("25");
    expect(screen.queryByRole("group", { name: /^RIR/ })).toBeNull();
    expect(await db.series.get(vieja.id)).toEqual(vieja);
  });
});

describe('"Hecha" sin esperar lo guardado (TASK-F5-22)', () => {
  /** Un `guardar` que no termina hasta que el test lo suelta: con lo guardado de verdad o con una falla. */
  function guardarDemorado(real: ServiciosSesion["guardar"]) {
    const pendientes: { ok: () => void; falla: (e: unknown) => void }[] = [];
    const guardar = vi.fn(
      (serie: Serie, sobreTope: boolean) =>
        new Promise<Awaited<ReturnType<ServiciosSesion["guardar"]>>>((ok, mal) => {
          pendientes.push({ ok: () => void real(serie, sobreTope).then(ok, mal), falla: mal });
        }),
    );
    return { guardar, pendientes };
  }
  const marcarDolor = (n: number) => {
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: `Dolor ${n}` }));
  };

  it("TST-F5-100 sin dolor la serie se ve hecha y el descanso arranca antes de que termine de guardarse", async () => {
    const sesion = await abrirSesion();
    const real = (await servicios()).guardar;
    const { guardar, pendientes } = guardarDemorado(real);
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
    escribir(/^Carga/, "60");
    elegirRir();
    marcarDolor(2);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    // Lo guardado todavía no volvió: la serie ya figura hecha, el descanso corre y la serie 2 está lista.
    expect(await screen.findByText(/^Serie 1: /)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Descanso" })).toBeInTheDocument();
    expect(screen.getByText("Serie 2 de 3")).toBeInTheDocument();
    expect(guardar).toHaveBeenCalledTimes(1);
    expect(await guardadas()).toHaveLength(0);
    pendientes[0]?.ok();
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ carga: 6000, dolor: 2, punzante: false });
    expect(screen.getAllByText(/^Serie 1: /)).toHaveLength(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F5-101 con dolor 5, punzante o sobre el tope, nada aparece hasta que la serie quedó guardada", async () => {
    const sesion = await abrirSesion();
    const real = (await servicios()).guardar;
    for (const caso of ["dolor", "punzante"] as const) {
      const { guardar, pendientes } = guardarDemorado(real);
      const { unmount } = render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
      escribir(/^Carga/, "60");
      elegirRir();
      if (caso === "dolor") marcarDolor(5);
      else {
        fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
        fireEvent.click(screen.getByRole("button", { name: "Punzante" }));
      }
      const hecha = screen.getByRole("button", { name: "Hecha" });
      fireEvent.click(hecha);
      await waitFor(() => expect(hecha).toHaveAttribute("aria-busy", "true"));
      expect(screen.queryByText(/^Serie 1: /)).toBeNull();
      expect(screen.queryByRole("heading", { name: "Descanso" })).toBeNull();
      expect(screen.queryByText(/dónde te duele/i)).toBeNull();
      pendientes[0]?.ok();
      expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
      expect(screen.getByText(/^Serie 1: /)).toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: "Descanso" })).toBeNull();
      unmount();
      await db.series.clear();
      await db.bloqueos.clear();
    }
  });

  it("TST-F5-101 sobre el tope semanal, confirmar espera lo guardado antes de mostrar la serie y el descanso", async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico });
    await db.series.put(previa);
    const real = (await servicios()).guardar;
    const { guardar, pendientes } = guardarDemorado(real);
    const f = ficha();
    render(
      <Sesion
        datos={datos(sesion, [previa], { fichas: [{ ...f, sugerencia: { ...f.sugerencia, topeSemana: 6000 } }] })}
        servicios={await servicios({ guardar })}
      />,
    );
    escribir(/^Carga/, "115");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    fireEvent.click(await screen.findByRole("button", { name: "Confirmar y guardar" }));
    await waitFor(() => expect(guardar).toHaveBeenCalledWith(expect.objectContaining({ carga: 11500 }), true));
    expect(screen.queryByText(/^Serie 2: /)).toBeNull();
    expect(screen.queryByRole("heading", { name: "Descanso" })).toBeNull();
    pendientes[0]?.ok();
    expect(await screen.findByText(/^Serie 2: /)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Descanso" })).toBeInTheDocument();
  });

  it("TST-F5-102 si la escritura falla, la serie vuelve a figurar sin guardar con sus valores, se avisa, se corta el descanso y el reintento guarda una vez", async () => {
    const sesion = await abrirSesion();
    const real = (await servicios()).guardar;
    const { guardar, pendientes } = guardarDemorado(real);
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
    escribir(/^Carga/, "62,5");
    escribir(/^Repeticiones/, "7");
    elegirRir(1);
    marcarDolor(3);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/^Serie 1: /)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Descanso" })).toBeInTheDocument();
    pendientes[0]?.falla(new Error("ARGFIT-D2-SIN-ESPACIO"));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(screen.queryByText(/^Serie 1: /)).toBeNull();
    expect(screen.queryByRole("heading", { name: "Descanso" })).toBeNull();
    expect(screen.getByText("Serie 1 de 3")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Carga/)).toHaveValue("62,5");
    expect(screen.getByLabelText(/^Repeticiones/)).toHaveValue("7");
    expect(screen.getByRole("button", { name: "RIR 1" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^Marcar dolor, ahora 3/ })).toBeInTheDocument();
    expect(await guardadas()).toHaveLength(0);
    // Reintento: la misma serie, la misma fila.
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/^Serie 1: /)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    pendientes[1]?.ok();
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ carga: 6250, reps: 7, rir: 1, dolor: 3 });
  });

  it("TST-F5-102 si la otra pestaña tomó la sesión, la serie vuelve atrás con el aviso de otra pestaña", async () => {
    const sesion = await abrirSesion();
    const guardar = vi.fn(async () => {
      throw new ErrorCandado();
    });
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
    escribir(/^Carga/, "60");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_OTRA_PESTANA);
    expect(screen.queryByText(/^Serie 1: /)).toBeNull();
    expect(screen.getByText("Serie 1 de 3")).toBeInTheDocument();
  });

  /** El aviso de sin espacio dice qué no se guardó, por qué y qué hacer (REQ-F5-13, TASK-D2-09). */
  const esAvisoSinEspacio = (aviso: HTMLElement, queNo: RegExp, reintentar: RegExp) => {
    expect(aviso).toHaveTextContent(queNo);
    expect(aviso).toHaveTextContent(/este dispositivo se quedó sin espacio/);
    expect(aviso).toHaveTextContent(/Liberá espacio/);
    expect(aviso).toHaveTextContent(reintentar);
    expect(aviso).toHaveTextContent(/exportá un respaldo desde Mis datos/);
    expect(aviso).not.toHaveTextContent(MENSAJE_ERROR_GUARDAR);
  };
  /** Una falla de espacio como la deja Dexie: la `QuotaExceededError` adentro de un `AbortError`. */
  const cuotaEnvuelta = () =>
    Object.assign(new Error("AbortError"), {
      name: "AbortError",
      inner: new DOMException("lleno", "QuotaExceededError"),
    });

  it("TST-F5-136 sin espacio, la serie que ya se veía hecha vuelve sin guardar con el aviso en palabras (también envuelto)", async () => {
    for (const falla of [new ErrorGuardado("ARGFIT-D2-SIN-ESPACIO"), cuotaEnvuelta()]) {
      const sesion = await abrirSesion();
      const real = (await servicios()).guardar;
      const { guardar, pendientes } = guardarDemorado(real);
      const { unmount } = render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
      escribir(/^Carga/, "62,5");
      elegirRir(1);
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      expect(await screen.findByText(/^Serie 1: /)).toBeInTheDocument();
      pendientes[0]?.falla(falla);
      const aviso = await screen.findByRole("alert");
      expect(aviso).toHaveTextContent(MENSAJE_SERIE_SIN_ESPACIO);
      esAvisoSinEspacio(aviso, /^Esta serie no se guardó/, /tocá "Hecha" de nuevo/);
      expect(screen.queryByText(/^Serie 1: /)).toBeNull();
      expect(screen.getByLabelText(/^Carga/)).toHaveValue("62,5");
      expect(await guardadas()).toHaveLength(0);
      unmount();
    }
  });

  it("TST-F5-136 sin espacio, una serie con dolor 5 (que espera lo guardado) avisa igual y no figura hecha", async () => {
    const sesion = await abrirSesion();
    const guardar = vi.fn(async () => {
      throw new ErrorGuardado("ARGFIT-D2-SIN-ESPACIO");
    });
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
    escribir(/^Carga/, "60");
    elegirRir();
    marcarDolor(5);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    const aviso = await screen.findByRole("alert");
    esAvisoSinEspacio(aviso, /^Esta serie no se guardó/, /tocá "Hecha" de nuevo/);
    expect(screen.queryByText(/^Serie 1: /)).toBeNull();
    expect(screen.getByRole("button", { name: /^Marcar dolor, ahora 5/ })).toBeInTheDocument();
  });

  it("TST-F5-137 con la base cerrada el aviso es el general, sin hablar de espacio", async () => {
    const sesion = await abrirSesion();
    const guardar = vi.fn(async () => {
      throw new ErrorGuardado("ARGFIT-D2-BASE-CERRADA");
    });
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar })} />);
    escribir(/^Carga/, "60");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(aviso).not.toHaveTextContent(/espacio/);
    expect(screen.queryByText(/^Serie 1: /)).toBeNull();
  });

  it("TST-F5-138 sin espacio, tildar el calentamiento o terminar la sesión de fuerza avisa en palabras y la sesión sigue", async () => {
    const sesion = await abrirSesion();
    const sinEspacio = new ErrorGuardado("ARGFIT-D2-SIN-ESPACIO");
    const marcar = vi.fn(async () => {
      throw sinEspacio;
    });
    const terminar = vi.fn(async () => {
      throw sinEspacio;
    });
    const paso = { clave: "Calentamiento-0", ejercicioId: PRESS.id, nombre: "Paso uno", segundos: 30 };
    render(
      <Sesion
        datos={datos(sesion, [], {
          bloques: [{ titulo: "Calentamiento", pasos: [paso, { ...paso, clave: "Calentamiento-1" }] }],
        })}
        servicios={await servicios({ marcar, terminar })}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Listo: Paso uno" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent(MENSAJE_SIN_ESPACIO);
    esAvisoSinEspacio(aviso, /^No se guardó/, /probá de nuevo/);
    fireEvent.click(screen.getByRole("button", { name: "Saltear el calentamiento" }));
    fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí, terminar" }));
    await waitFor(() => expect(terminar).toHaveBeenCalledTimes(1));
    esAvisoSinEspacio(await screen.findByRole("alert"), /^No se guardó/, /probá de nuevo/);
    expect(screen.getByRole("button", { name: "Hecha" })).toBeInTheDocument();
  });

  it("TST-F5-103 cinco toques de 'Hecha' en 300 ms guardan 1 serie y la serie 2 sigue lista, sin guardar", async () => {
    const sesion = await abrirSesion();
    const s = await servicios();
    const guardar = vi.fn(s.guardar);
    render(<Sesion datos={datos(sesion)} servicios={{ ...s, guardar }} />);
    escribir(/^Carga/, "60");
    elegirRir();
    // El reloj de los toques va fijo (de a 60 ms, 240 ms del primero al quinto): con la máquina cargada el test no cambia.
    const inicio = Date.now();
    const reloj = vi.spyOn(Date, "now");
    for (let i = 0; i < 5; i++) {
      reloj.mockReturnValue(inicio + 60 * i);
      // Cada toque cae donde está "Hecha" en ese momento: sin espera, ya es el formulario de la serie siguiente.
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      await new Promise((ok) => setTimeout(ok, 50));
    }
    reloj.mockRestore();
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    await new Promise((ok) => setTimeout(ok, 100));
    expect(await guardadas()).toHaveLength(1);
    expect(guardar).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText(/^Serie \d: /)).toHaveLength(1);
    expect(screen.getByText("Serie 2 de 3")).toBeInTheDocument();
  });

  it("TST-F5-103 pasado el segundo, el toque siguiente sí registra la serie 2", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    escribir(/^Carga/, "60");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    const ahora = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(ahora + 1_500);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    vi.restoreAllMocks();
  });

  it("TST-F5-103 si se cambió un valor del formulario nuevo, el toque siguiente registra la serie 2 aunque no pase el segundo", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    escribir(/^Carga/, "60");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    escribir(/^Carga/, "65");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    expect((await guardadas()).map((x) => x.carga).sort()).toEqual([6000, 6500]);
  });

  it("TST-F5-103 la alternativa del corte va en el mismo puesto: su primera serie se registra aunque no pase el segundo", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    elegirRir();
    marcarDolor(5);
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    fireEvent.click(await screen.findByRole("button", { name: "hombro" }));
    fireEvent.click(await screen.findByRole("button", { name: /Hacer esta alternativa/ }));
    // La primera serie de la alternativa arranca sin RIR (TASK-F5-23).
    fireEvent.click(await screen.findByRole("button", { name: "RIR 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    const alternativa = (await guardadas()).find((x) => x.ejercicioId !== PRESS.id);
    expect(alternativa).toMatchObject({ dolor: 0 });
  });

  it("terminar espera la serie que se está guardando y, si falló, no cierra la sesión", async () => {
    const sesion = await abrirSesion();
    const real = (await servicios()).guardar;
    const { guardar, pendientes } = guardarDemorado(real);
    const terminar = vi.fn().mockResolvedValue({ sesion: null, series: [], proximas: [] });
    render(<Sesion datos={datos(sesion)} servicios={await servicios({ guardar, terminar })} />);
    escribir(/^Carga/, "60");
    elegirRir();
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await screen.findByText(/^Serie 1: /);
    fireEvent.click(screen.getByRole("button", { name: "Terminar sesión" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí, terminar" }));
    await new Promise((ok) => setTimeout(ok, 20));
    expect(terminar).not.toHaveBeenCalled();
    pendientes[0]?.falla(new Error("ARGFIT-D2-SIN-ESPACIO"));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    await new Promise((ok) => setTimeout(ok, 20));
    expect(terminar).not.toHaveBeenCalled();
  });
});

describe("ejercicios a un lado: 'por lado' y reps de cada lado (REQ-F5-27, D140)", () => {
  const de = (id: string) => BIBLIOTECA.find((e) => e.id === id) as Ejercicio;
  /** La ficha de un ejercicio como la arma la app: modo de carga, "por mancuerna" y "a un lado" de la biblioteca. */
  const fichaDe = (e: Ejercicio): FichaSesion => ({
    ...ficha(e),
    modo: ejercicioCarga(e).modo,
    porMancuerna: dosMancuernas(e),
    unilateral: unilateral(e),
  });
  const abrir = async (e: Ejercicio, series: Serie[] = []) => {
    const sesion = await abrirSesion();
    return render(<Sesion datos={datos(sesion, series, { fichas: [fichaDe(e)] })} servicios={await servicios()} />);
  };
  const hecha = () => tocar(screen.getByRole("button", { name: "Hecha" }));
  const anotarLados = () => screen.getByRole("button", { name: "Anotar cada lado" });

  it("TST-F5-112 búlgara: 'por lado' a la vista junto a la carga y las reps, como descripción de los dos campos", async () => {
    const { container } = await abrir(de("EJ-007"));
    const carga = screen.getByLabelText("Carga (kg)");
    const reps = screen.getByLabelText("Repeticiones");
    expect(carga).toHaveAccessibleDescription(/por mancuerna.*por lado/i);
    expect(reps).toHaveAccessibleDescription(/^por lado$/);
    const pildoras = container.querySelectorAll(".serie-por-lado");
    expect(pildoras).toHaveLength(2);
    for (const x of pildoras) expect(x).toBeVisible();
    // Debajo del número de la carga, fuera de la fila − número +: la fila no se ensancha (360 px).
    const fila = carga.parentElement as HTMLElement;
    expect([...fila.children].map((x) => x.getAttribute("aria-label") ?? x.tagName)).toEqual([
      "Menos carga",
      "INPUT",
      "SPAN",
      "Más carga",
    ]);
    expect(fila.contains(pildoras[0] ?? null)).toBe(false);
    // El detalle por lado arranca cerrado: no suma pasos a quien no lo usa.
    expect(anotarLados()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText(/Izquierda/)).toBeNull();
  });

  it("TST-F5-112 puente a una pierna, sin carga: 'por lado' junto a las reps, que son el valor principal", async () => {
    const puente = de("EJ-021");
    expect(ejercicioCarga(puente).modo).toBe("reps");
    const { container } = await abrir(puente);
    expect(screen.queryByLabelText("Carga (kg)")).toBeNull();
    expect(screen.getByLabelText("Repeticiones")).toHaveAccessibleDescription(/^por lado$/);
    expect(container.querySelectorAll(".serie-por-lado")).toHaveLength(1);
    expect(anotarLados()).toBeVisible();
  });

  it("TST-F5-114 press banca y curl con mancuernas (los dos brazos a la vez) no llevan 'por lado' ni el detalle", async () => {
    for (const id of ["EJ-025", "EJ-053"]) {
      expect(unilateral(de(id)), id).toBe(false);
      const { container } = await abrir(de(id));
      expect(container, id).not.toHaveTextContent(/por lado/);
      expect(screen.queryByRole("button", { name: "Anotar cada lado" }), id).toBeNull();
      expect(screen.getByLabelText("Repeticiones"), id).not.toHaveAccessibleDescription(/por lado/);
      cleanup();
    }
  });

  it("TST-F5-116 sin anotar los lados: mismos toques que cualquier serie y se guarda como siempre", async () => {
    await abrir(de("EJ-041"));
    toques = 0;
    tocar(screen.getByRole("button", { name: "RIR 2" }));
    hecha();
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect(toques).toBe(2);
    const [g] = await guardadas();
    expect(g?.reps).toBe(10);
    expect(g !== undefined && "porLado" in g).toBe(false);
    // En la lista del ejercicio, las reps dicen que son por lado.
    expect(await screen.findByText(/Serie 1:.*× 10 por lado · RIR 2/)).toBeVisible();
  });

  it("TST-F5-113 con 10 del lado izquierdo y 8 del derecho guarda los dos y la serie cuenta 8 (el lado peor)", async () => {
    await abrir(de("EJ-007"));
    tocar(anotarLados());
    const boton = screen.getByRole("button", { name: "Mismas reps en los dos lados" });
    expect(boton).toHaveAttribute("aria-expanded", "true");
    // Los dos lados arrancan con las reps que había; la cifra única ya no está.
    const izq = screen.getByLabelText("Izquierda (repeticiones)");
    const der = screen.getByLabelText("Derecha (repeticiones)");
    expect(izq).toHaveValue("10");
    expect(der).toHaveValue("10");
    expect(screen.queryByLabelText("Repeticiones")).toBeNull();
    tocar(screen.getByRole("button", { name: "Menos repeticiones del lado derecho" }));
    tocar(screen.getByRole("button", { name: "Menos repeticiones del lado derecho" }));
    expect(der).toHaveValue("8");
    elegirRir(1);
    hecha();
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    const [g] = await guardadas();
    expect(g).toMatchObject({ reps: 8, porLado: { izq: 10, der: 8 }, rir: 1 });
    expect(await screen.findByText(/Serie 1:.*× izq\. 10 · der\. 8 · RIR 1/)).toBeVisible();
  });

  it("TST-F5-115 un lado fuera de rango no guarda: el error va en ese lado y el foco también", async () => {
    await abrir(de("EJ-007"));
    tocar(anotarLados());
    const izq = screen.getByLabelText("Izquierda (repeticiones)");
    fireEvent.change(izq, { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText("Derecha (repeticiones)"), { target: { value: "101" } });
    elegirRir(2);
    hecha();
    expect(izq).toHaveAttribute("aria-invalid", "true");
    expect(izq).toHaveAccessibleDescription(/Las repeticiones van de 1 a 100/);
    expect(screen.getByLabelText("Derecha (repeticiones)")).toHaveAttribute("aria-invalid", "true");
    expect(izq).toHaveFocus();
    await new Promise((ok) => setTimeout(ok, 20));
    expect(await guardadas()).toHaveLength(0);
  });

  it("TST-F5-121 la serie siguiente arranca con los lados de la anterior; volver a una cifra deja la del lado peor", async () => {
    await abrir(de("EJ-007"));
    tocar(anotarLados());
    fireEvent.change(screen.getByLabelText("Izquierda (repeticiones)"), { target: { value: "9" } });
    fireEvent.change(screen.getByLabelText("Derecha (repeticiones)"), { target: { value: "11" } });
    elegirRir(2);
    hecha();
    await waitFor(() => expect(screen.getByRole("form", { name: "Serie 2 de 3" })).toBeVisible());
    expect(screen.getByLabelText("Izquierda (repeticiones)")).toHaveValue("9");
    expect(screen.getByLabelText("Derecha (repeticiones)")).toHaveValue("11");
    tocar(screen.getByRole("button", { name: "Mismas reps en los dos lados" }));
    expect(screen.getByLabelText("Repeticiones")).toHaveValue("9");
    expect(anotarLados()).toHaveAttribute("aria-expanded", "false");
    hecha();
    await waitFor(async () => expect(await guardadas()).toHaveLength(2));
    const segunda = (await guardadas()).find((x) => x.id.endsWith(":2"));
    expect(segunda?.reps).toBe(9);
    expect(segunda !== undefined && "porLado" in segunda).toBe(false);
  });

  it("TST-F5-114 una serie con lados en un ejercicio que no es unilateral se lista con sus reps, sin los lados", async () => {
    const sesion = await abrirSesion();
    const previa = serieGuardada(1, { diaLogico: sesion.diaLogico, reps: 8, porLado: { izq: 9, der: 8 } });
    await db.series.put(previa);
    const { container } = render(
      <Sesion datos={datos(sesion, [previa], { fichas: [fichaDe(PRESS)] })} servicios={await servicios()} />,
    );
    expect(await screen.findByText(/Serie 1:.*× 8 · RIR 2/)).toBeVisible();
    expect(container).not.toHaveTextContent(/izq\./);
    expect(container).not.toHaveTextContent(/por lado/);
    // Tampoco arranca la serie siguiente con los lados abiertos.
    expect(screen.queryByLabelText(/Izquierda/)).toBeNull();
  });

  it("TST-F5-121 cerrar los lados con uno vacío deja las reps del lado anotado, nunca las de antes", async () => {
    await abrir(de("EJ-007"));
    tocar(anotarLados());
    fireEvent.change(screen.getByLabelText("Izquierda (repeticiones)"), { target: { value: "6" } });
    fireEvent.change(screen.getByLabelText("Derecha (repeticiones)"), { target: { value: "" } });
    tocar(screen.getByRole("button", { name: "Mismas reps en los dos lados" }));
    expect(screen.getByLabelText("Repeticiones")).toHaveValue("6");
  });

  it("TST-F5-121 cerrar los lados con uno fuera de rango cuenta solo el válido, aunque el inválido sea menor", async () => {
    await abrir(de("EJ-007"));
    tocar(anotarLados());
    fireEvent.change(screen.getByLabelText("Izquierda (repeticiones)"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Derecha (repeticiones)"), { target: { value: "0" } });
    tocar(screen.getByRole("button", { name: "Mismas reps en los dos lados" }));
    expect(screen.getByLabelText("Repeticiones")).toHaveValue("7");
  });

  it("TST-F5-121 cerrar los lados sin ninguno válido deja las reps vacías y 'Hecha' no guarda hasta completarlas", async () => {
    await abrir(de("EJ-007"));
    tocar(anotarLados());
    fireEvent.change(screen.getByLabelText("Izquierda (repeticiones)"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Derecha (repeticiones)"), { target: { value: "abc" } });
    tocar(screen.getByRole("button", { name: "Mismas reps en los dos lados" }));
    const reps = screen.getByLabelText("Repeticiones");
    expect(reps).toHaveValue("");
    elegirRir(2);
    hecha();
    expect(reps).toHaveAttribute("aria-invalid", "true");
    await new Promise((ok) => setTimeout(ok, 20));
    expect(await guardadas()).toHaveLength(0);
  });

  it("TST-F5-113 validarValores: con los lados abiertos, las reps son las del lado peor; sin ellos, como siempre", () => {
    const base = { carga: "20", reps: "10", rir: "2" };
    const con = validarValores({ ...base, izq: "12", der: "7" }, "kg", "kg");
    expect(con.ok && con.valor).toMatchObject({ reps: 7, porLado: { izq: 12, der: 7 } });
    const sin = validarValores(base, "kg", "kg");
    expect(sin.ok && "porLado" in sin.valor).toBe(false);
    // En segundos no hay lados: se ignoran y vale la cifra única.
    const seg = validarValores({ ...base, reps: "30", izq: "12", der: "7" }, "segundos", "kg");
    expect(seg.ok && seg.valor).toMatchObject({ segundos: 30, reps: null });
    expect(seg.ok && "porLado" in seg.valor).toBe(false);
  });
});
