// REQ-F6-17 · TST-F6-061 · TST-F6-063 · TST-F6-065 · TASK-D3-13 · TASK-D3-14 · TST-F6-066 · TST-F6-067 · TASK-D4-71 · DES-D4-48
// @vitest-environment jsdom
// La tarjeta de la semana de descarga cableada con una base aislada: la oferta, empezar y cancelar escriben de verdad.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useLiveQuery } from "dexie-react-hooks";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import { leerDescargas, leerHechos } from "../data/progreso";
import { TEXTO_PARA_QUE_SIRVE } from "../domain/descarga";
import { sumarDias } from "../domain/tiempo";
import type { Serie, Sesion } from "../domain/tipos";
import { type DatosPlan, Plan, type ServiciosPlan } from "../features/plan/Plan";
import { DescargaConectada } from "./rutasDescarga";

// Miércoles 2 de diciembre de 2026 al mediodía: la semana actual abrió el lunes 30 de noviembre.
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();
const SEMANA_ACTUAL = "2026-11-30";

let db: ArgFitDb;
let generacion: number;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  generacion = await leerGeneracion(db);
});
afterEach(async () => {
  cleanup();
  vi.useRealTimers();
  db.close();
  await db.delete();
});

/** Una sesión de fuerza terminada, con una serie de trabajo, el miércoles de cada una de las `n` semanas anteriores. */
async function semanasConFuerza(n: number): Promise<void> {
  for (let k = 1; k <= n; k++) {
    const dia = sumarDias(sumarDias(SEMANA_ACTUAL, -7 * k), 2);
    const [a, m, d] = dia.split("-").map(Number) as [number, number, number];
    const inicio = new Date(a, m - 1, d, 18).getTime();
    const sesion: Sesion = {
      id: `s-${dia}`,
      tipo: "fuerza",
      diaLogico: dia,
      inicio,
      fin: inicio + 3_600_000,
      creadaEn: inicio,
      estado: "completa",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 6, repsMax: 10 }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    };
    const serie: Serie = {
      id: `${sesion.id}:0:EJ-001:1`,
      sesionId: sesion.id,
      ejercicioId: "EJ-001",
      diaLogico: dia,
      carga: 8000,
      cargaIngresada: 80,
      unidad: "kg",
      reps: 8,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + 60_000,
    };
    await db.sesiones.put(sesion);
    await db.series.put(serie);
  }
}

function Envoltorio({ lugar }: { lugar: "plan" | "semana" }) {
  const hechos = useLiveQuery(() => leerHechos(db), []);
  if (hechos === undefined) return <p>cargando</p>;
  return <DescargaConectada base={{ db, generacion }} hechos={hechos} lugar={lugar} />;
}

/** El plan y "Pausas y descarga" a la vez, cada uno en su `main`, con la misma base (DES-D4-48). */
function Ambos() {
  const hechos = useLiveQuery(() => leerHechos(db), []);
  if (hechos === undefined) return <p>cargando</p>;
  return (
    <>
      <main aria-label="Plan">
        <DescargaConectada base={{ db, generacion }} hechos={hechos} lugar="plan" />
      </main>
      <main aria-label="Pausas y descarga">
        <DescargaConectada base={{ db, generacion }} hechos={hechos} lugar="semana" />
      </main>
    </>
  );
}
const enPlan = () => within(screen.getByRole("main", { name: "Plan" }));
const enPausas = () => within(screen.getByRole("main", { name: "Pausas y descarga" }));
/** Espera a que se lean los hechos y estén los dos lugares. */
const listos = () => screen.findByRole("main", { name: "Plan" });
const LINEA = "La descarga de esta semana se ve en tu plan.";

describe("tarjeta de la semana de descarga (REQ-F6-17)", () => {
  it("TST-F6-061 con 6 semanas seguidas con fuerza, el plan la propone con su explicación y se puede empezar y cancelar", async () => {
    await semanasConFuerza(6);
    render(<Envoltorio lugar="plan" />);
    const tarjeta = await screen.findByRole("region", { name: "Semana de descarga" });
    expect(tarjeta).toHaveTextContent(TEXTO_PARA_QUE_SIRVE);
    // La explicación va plegada a un toque (DES-D4-48): arranca cerrada y se abre con su resumen.
    const resumen = within(tarjeta).getByText("¿Qué es la semana de descarga?");
    expect(within(tarjeta).getByText(TEXTO_PARA_QUE_SIRVE)).not.toBeVisible();
    fireEvent.click(resumen);
    expect(within(tarjeta).getByText(TEXTO_PARA_QUE_SIRVE)).toBeVisible();
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Empezar la semana de descarga" }));
    const enCurso = await screen.findByRole("region", { name: "Estás en semana de descarga" });
    expect(await leerDescargas(db)).toEqual([SEMANA_ACTUAL]);
    fireEvent.click(within(enCurso).getByRole("button", { name: "Cancelar la descarga" }));
    // Cancelada, la oferta vuelve a aparecer (las condiciones siguen) y no queda descarga guardada.
    await screen.findByRole("region", { name: "Semana de descarga" });
    expect(await leerDescargas(db)).toEqual([]);
  });

  it("TST-F6-063 con 5 semanas el plan no la propone, pero en Semana y pausas se puede empezar a mano", async () => {
    await semanasConFuerza(5);
    const { unmount } = render(<Envoltorio lugar="plan" />);
    await waitFor(() => expect(screen.queryByText("cargando")).toBeNull());
    expect(screen.queryByRole("region", { name: /descarga/i })).toBeNull();
    unmount();
    render(<Ambos />);
    await listos();
    const tarjeta = await enPausas().findByRole("region", { name: "Semana de descarga" });
    expect(tarjeta).toHaveTextContent(TEXTO_PARA_QUE_SIRVE);
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Empezar la semana de descarga" }));
    // Empezada, la tarjeta en curso está en el plan y en "Pausas y descarga" queda la línea (DES-D4-48).
    await enPlan().findByRole("region", { name: "Estás en semana de descarga" });
    expect(await enPausas().findByText(/La descarga de esta semana se ve en/)).toHaveTextContent(LINEA);
    expect(await leerDescargas(db)).toEqual([SEMANA_ACTUAL]);
  });

  it("TST-F6-065 con una sesión de fuerza ya hecha esta semana, empezarla pide confirmar y después no se puede cancelar", async () => {
    await semanasConFuerza(1);
    await db.sesiones.put({
      id: "lunes",
      tipo: "fuerza",
      diaLogico: SEMANA_ACTUAL,
      inicio: AHORA - 2 * 86_400_000,
      fin: AHORA - 2 * 86_400_000 + 3_600_000,
      creadaEn: AHORA - 2 * 86_400_000,
      estado: "completa",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 6, repsMax: 10 }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    render(<Ambos />);
    await listos();
    const tarjeta = await enPausas().findByRole("region", { name: "Semana de descarga" });
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Empezar la semana de descarga" }));
    const aviso = within(tarjeta).getByRole("alertdialog");
    expect(aviso).toHaveTextContent(/esta semana ya no se va a poder cancelar/);
    expect(await leerDescargas(db)).toEqual([]);
    fireEvent.click(within(aviso).getByRole("button", { name: "Empezar igual" }));
    // En curso, la tarjeta está en el plan (DES-D4-48).
    const enCurso = await enPlan().findByRole("region", { name: "Estás en semana de descarga" });
    expect(await leerDescargas(db)).toEqual([SEMANA_ACTUAL]);
    // "Cancelar la descarga" queda a la vista pero apagado (DES-D4-34): tocarlo no la cancela.
    const cancelar = within(enCurso).getByRole("button", { name: "Cancelar la descarga" });
    expect(cancelar).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(cancelar);
    expect(await leerDescargas(db)).toEqual([SEMANA_ACTUAL]);
  });

  it("TST-F6-063 con una sesión de fuerza ya hecha en la descarga no se ofrece cancelar", async () => {
    await semanasConFuerza(1);
    await db.meta.put({ clave: "descargas", valor: [SEMANA_ACTUAL] });
    await db.sesiones.put({
      id: "hoy",
      tipo: "fuerza",
      diaLogico: "2026-12-02",
      inicio: AHORA - 3_600_000,
      fin: null,
      creadaEn: AHORA - 3_600_000,
      estado: "en curso",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId: "EJ-001", series: 2, repsMin: 6, repsMax: 10 }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    render(<Envoltorio lugar="plan" />);
    const tarjeta = await screen.findByRole("region", { name: "Estás en semana de descarga" });
    // Se ve apagado, con el motivo; tocarlo no cancela nada (DES-D4-34, la regla de D121 no cambia).
    const cancelar = within(tarjeta).getByRole("button", { name: "Cancelar la descarga" });
    expect(cancelar).toHaveAttribute("aria-disabled", "true");
    expect(cancelar).toHaveAccessibleDescription(/termina|sigue hasta que cierre/);
    fireEvent.click(cancelar);
    expect(await leerDescargas(db)).toEqual([SEMANA_ACTUAL]);
    expect(within(tarjeta).getAllByRole("button")).toHaveLength(1);
  });
});

describe("descarga en un solo lugar (REQ-F6-17, DES-D4-48)", () => {
  it("TST-F6-066 en curso, el plan tiene la tarjeta con la explicación plegada y 'Pausas y descarga' solo la línea", async () => {
    await semanasConFuerza(1);
    await db.meta.put({ clave: "descargas", valor: [SEMANA_ACTUAL] });
    render(<Ambos />);
    await listos();
    const tarjeta = await enPlan().findByRole("region", { name: "Estás en semana de descarga" });
    expect(within(tarjeta).getByRole("button", { name: "Cancelar la descarga" })).toBeVisible();
    const plegable = within(tarjeta).getByText("¿Qué es la semana de descarga?").closest("details");
    expect(plegable).not.toBeNull();
    expect(plegable).not.toHaveAttribute("open");
    const seccion = enPausas().getByRole("region", { name: "Semana de descarga" });
    expect(seccion).toHaveTextContent(LINEA);
    expect(within(seccion).getByRole("status")).toHaveTextContent(LINEA);
    expect(seccion).toHaveTextContent(/^Semana de descargaLa descarga de esta semana se ve en tu plan\.$/);
    expect(within(seccion).queryAllByRole("link")).toHaveLength(0);
    expect(enPausas().queryAllByRole("button")).toHaveLength(0);
    expect(enPausas().queryByText("Estás en semana de descarga")).toBeNull();
  });

  it("TST-F6-067 sin propuesta, la tarjeta para empezarla está solo en 'Pausas y descarga'; propuesta, solo en el plan", async () => {
    await semanasConFuerza(5);
    const { unmount } = render(<Ambos />);
    await listos();
    await listos();
    const tarjeta = await enPausas().findByRole("region", { name: "Semana de descarga" });
    expect(within(tarjeta).getByRole("button", { name: "Empezar la semana de descarga" })).toBeVisible();
    expect(within(tarjeta).getByText("¿Qué es la semana de descarga?").closest("details")).not.toHaveAttribute("open");
    expect(enPlan().queryByRole("region")).toBeNull();
    unmount();
    // Con 6 semanas se propone: el botón está una sola vez, en el plan.
    await semanasConFuerza(6);
    render(<Ambos />);
    await listos();
    await enPlan().findByRole("region", { name: "Semana de descarga" });
    expect(screen.getAllByRole("button", { name: "Empezar la semana de descarga" })).toHaveLength(1);
    expect(enPlan().getByRole("button", { name: "Empezar la semana de descarga" })).toBeVisible();
    expect(enPausas().getByRole("region", { name: "Semana de descarga" })).toHaveTextContent(LINEA);
  });
});

/** El Plan real sin plan elegido, con la tarjeta cableada a la base como la arma la ruta del plan. */
function PlanSinPlan() {
  const hechos = useLiveQuery(() => leerHechos(db), []);
  if (hechos === undefined) return <p>cargando</p>;
  const datos: DatosPlan = {
    perfil: {
      lugar: "gimnasio",
      equipo: [],
      experiencia: "intermedio",
      minutosPorSesion: 60,
      zonasSensibles: ["ninguna"],
      diasPorSemana: 3,
      trabajoSentado: false,
    },
    vigente: null,
    tests: [],
    bloqueados: [],
    confirmaciones: [],
    ahora: AHORA,
  };
  const servicios: ServiciosPlan = {
    elegirPlantilla: vi.fn().mockResolvedValue(undefined),
    aceptar: vi.fn().mockResolvedValue(undefined),
    rechazar: vi.fn().mockResolvedValue(undefined),
    guardarDias: vi.fn().mockResolvedValue(undefined),
    guardarMovilidad: vi.fn().mockResolvedValue(undefined),
  };
  return (
    <Plan
      datos={datos}
      servicios={servicios}
      descarga={<DescargaConectada base={{ db, generacion }} hechos={hechos} lugar="plan" />}
      alAceptarNueva={(rutina) => rutina}
    />
  );
}

describe("descarga sin plan vigente (REQ-F6-17, DES-D4-48)", () => {
  it("TST-F6-066 sin plan elegido y con la descarga en curso, 'Cancelar la descarga' está en el Plan y la cancela", async () => {
    await semanasConFuerza(1);
    await db.meta.put({ clave: "descargas", valor: [SEMANA_ACTUAL] });
    render(<PlanSinPlan />);
    const tarjeta = await screen.findByRole("region", { name: "Estás en semana de descarga" });
    const eleccion = screen.getByRole("group", { name: "Días por semana" });
    expect(tarjeta.compareDocumentPosition(eleccion) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Cancelar la descarga" }));
    await waitFor(async () => expect(await leerDescargas(db)).toEqual([]));
  });

  it("TST-F6-067 sin plan elegido y con la descarga propuesta, se empieza desde el Plan", async () => {
    await semanasConFuerza(6);
    render(<PlanSinPlan />);
    const tarjeta = await screen.findByRole("region", { name: "Semana de descarga" });
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Empezar la semana de descarga" }));
    await waitFor(async () => expect(await leerDescargas(db)).toEqual([SEMANA_ACTUAL]));
  });
});
