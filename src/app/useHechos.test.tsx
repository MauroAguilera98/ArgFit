// REQ-F10-06 · TST-F10-044 · TST-F10-045 · TST-F10-046 · TASK-D2-07
// @vitest-environment jsdom
// Las pantallas leen los hechos con `useHechos` (DES-D1-07): con el Plan y Evolución abiertos y 1 año de datos, guardar
// 10 series lee el historial a lo sumo una vez por serie, y lo que reciben es igual a leer todo de nuevo.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, renderHook, screen, waitFor } from "@testing-library/react";
import { Component, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import { leerHechos } from "../data/progreso";
import { type Contexto, guardarSerie, idDeSerie } from "../data/series";
import type { Perfil, Serie, Sesion } from "../domain/tipos";
import { useHechos, useHechosONulo } from "./useHechos";

vi.mock("../data/progreso", async (importOriginal) => {
  const m = await importOriginal<typeof import("../data/progreso")>();
  return { ...m, leerHechos: vi.fn(m.leerHechos) };
});
const { leerHechos: leerOriginal } = await vi.importActual<typeof import("../data/progreso")>("../data/progreso");
const lecturas = vi.mocked(leerHechos);

const DIA = 86_400_000;
const HOY = new Date(2026, 11, 2, 10, 0, 0).getTime();
const DIA_HOY = "2026-12-02";
const EJERCICIOS = ["press-banca", "sentadilla", "remo", "peso-muerto"] as const;

const perfil = (): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: HOY - 400 * DIA },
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

const sesionDe = (id: string, dia: string, inicio: number, estado: Sesion["estado"]): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio,
  fin: estado === "en curso" ? null : inicio + 3_600_000,
  creadaEn: inicio,
  estado,
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: EJERCICIOS.map((ejercicioId) => ({ ejercicioId, series: 5, repsMin: 6, repsMax: 10 })),
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});

const serieDe = (sesion: Sesion, posicion: number, numero: number, confirmadaEn: number): Serie => {
  const ejercicioId = EJERCICIOS[posicion % EJERCICIOS.length] ?? "press-banca";
  return {
    id: idDeSerie(sesion.id, posicion, ejercicioId, numero),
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

/** 1 año de datos inventados: 200 sesiones de 20 series (4 ejercicios × 5), una cada 1,8 días hacia atrás. */
function unAnio(): { sesiones: Sesion[]; series: Serie[] } {
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  for (let n = 0; n < 200; n++) {
    const dias = 1 + Math.floor(n * 1.8);
    const inicio = HOY - dias * DIA + 8 * 3_600_000;
    const fecha = new Date(inicio);
    const dia = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
    const s = sesionDe(`ses-${n}`, dia, inicio, "completa");
    sesiones.push(s);
    for (let i = 0; i < 20; i++) series.push(serieDe(s, Math.floor(i / 5), (i % 5) + 1, inicio + i * 90_000));
  }
  return { sesiones, series };
}

/** Atrapa el error que sube una pantalla y lo muestra, como el borde de errores de la app. */
class Atajo extends Component<{ children: ReactNode }, { error: unknown }> {
  override state = { error: null as unknown };
  static getDerivedStateFromError(error: unknown) {
    return { error };
  }
  override render() {
    return this.state.error === null ? this.props.children : <p role="alert">{String(this.state.error)}</p>;
  }
}

/** Una pantalla que solo lee los hechos. */
function Lee({ base }: { base: { db: ArgFitDb; generacion: number } }) {
  useHechos(base);
  return <p>leído</p>;
}

let db: ArgFitDb;
let base: { db: ArgFitDb; generacion: number };

beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  base = { db, generacion: await leerGeneracion(db) };
  lecturas.mockClear();
});
afterEach(async () => {
  cleanup();
  db.close();
  await db.delete();
});

describe("useHechos (DES-D1-07)", () => {
  it("TST-F10-044 con 1 año de datos, el Plan y Evolución abiertos y 10 series guardadas, se lee a lo sumo una vez por serie", async () => {
    const { sesiones, series } = unAnio();
    const hoy = sesionDe("hoy", DIA_HOY, HOY, "en curso");
    await db.perfil.put(perfil());
    await db.sesiones.bulkPut([...sesiones, hoy]);
    await db.series.bulkPut(series);
    lecturas.mockClear();
    // Plan (`useHechosONulo`) y Evolución (`useHechosONulo` con reintento) montados a la vez.
    const plan = renderHook(() => useHechosONulo(base));
    const evolucion = renderHook(() => useHechosONulo(base, 0));
    await waitFor(() => expect(plan.result.current?.series).toHaveLength(4000));
    await waitFor(() => expect(evolucion.result.current?.series).toHaveLength(4000));
    expect(lecturas).toHaveBeenCalledTimes(1);
    const ctx: Contexto = { db, generacion: base.generacion, candado: { esDueno: () => true } };
    for (let n = 1; n <= 10; n++) {
      const serie = serieDe(hoy, 0, n, HOY + n * 60_000);
      await act(() => guardarSerie(ctx, { serie, modo: "kg", ejercicios: BIBLIOTECA, ahora: serie.confirmadaEn }));
    }
    await waitFor(() => expect(plan.result.current?.series).toHaveLength(4010));
    await waitFor(() => expect(evolucion.result.current?.series).toHaveLength(4010));
    // Una lectura al abrir y a lo sumo una por serie guardada, para las dos pantallas juntas.
    expect(lecturas.mock.calls.length).toBeLessThanOrEqual(11);
    const fresco = await leerOriginal(db);
    expect(plan.result.current).toStrictEqual(fresco);
    expect(evolucion.result.current).toBe(plan.result.current);
  }, 60_000);

  it("TST-F10-044 una pantalla que se abre después usa lo ya leído, sin esperar ni volver a leer", async () => {
    const primera = renderHook(() => useHechos(base));
    await waitFor(() => expect(primera.result.current).toBeDefined());
    const segunda = renderHook(() => useHechos(base));
    expect(segunda.result.current).toBe(primera.result.current);
    expect(lecturas).toHaveBeenCalledTimes(1);
  });

  it("TST-F10-045 sin activar no lee ni escucha; al activarse lee", async () => {
    const { result, rerender } = renderHook(({ activo }) => useHechos(base, { activo }), {
      initialProps: { activo: false },
    });
    await db.sesiones.put(sesionDe("s1", DIA_HOY, HOY, "completa"));
    expect(result.current).toBeUndefined();
    expect(lecturas).not.toHaveBeenCalled();
    rerender({ activo: true });
    await waitFor(() => expect(result.current?.sesiones).toHaveLength(1));
  });

  it("TST-F10-046 si la lectura falla, `useHechosONulo` da null y un reintento vuelve a leer", async () => {
    lecturas.mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    const { result, rerender } = renderHook(({ intento }) => useHechosONulo(base, intento), {
      initialProps: { intento: 0 },
    });
    await waitFor(() => expect(result.current).toBeNull());
    rerender({ intento: 1 });
    await waitFor(() => expect(result.current).toStrictEqual(expect.objectContaining({ sesiones: [] })));
  });

  it("TST-F10-046 si la lectura falla, `useHechos` sube el error, como la lectura viva de antes", async () => {
    lecturas.mockRejectedValueOnce(new Error("ARGFIT-PRUEBA"));
    const silencio = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <Atajo>
        <Lee base={base} />
      </Atajo>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("ARGFIT-PRUEBA");
    silencio.mockRestore();
  });
});
