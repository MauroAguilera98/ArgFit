// REQ-F5-01 · REQ-F5-02 · REQ-F5-10 · REQ-F6-03 · REQ-F6-10 · REQ-F5-16 · TST-F5-001 · TST-F5-002 · TST-F5-003 · TST-F5-004 · TST-F5-021 · TST-F5-022 · TST-F5-034 · TST-F6-008 · TST-F6-028 · TST-F6-029 · TST-F6-030 · TST-F6-031 · TASK-F5-01 · TASK-F5-04
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { ejercicioCarga } from "../../data/ajustes";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../../data/baseDePrueba";
import { asignarZonaDolor, guardarSerie, idDeSerie } from "../../data/series";
import { empezarSesion } from "../../data/sesiones";
import { adaptarDia } from "../../domain/adaptarDia";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import type { Ejercicio, Serie, Sesion as SesionGuardada } from "../../domain/tipos";
import { ChequeoZonas } from "./ChequeoZonas";
import { type DatosSesion, type FichaSesion, type ServiciosSesion, Sesion } from "./Sesion";

afterEach(cleanup);

const PRESS = BIBLIOTECA.find((e) => e.id === "EJ-025") as Ejercicio; // press banca con barra, paso 1,25 kg
let base: BaseDePrueba;
let db: BaseDePrueba["db"];
let sesionId: string;
let toques = 0;
const tocar = (el: Element) => {
  toques++;
  fireEvent.click(el);
};

const ficha = (ejercicio: Ejercicio = PRESS, posicion = 0, series = 3): FichaSesion => ({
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
  rirPrevio: 2,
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
    escribir(/^RIR/, "3");
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    await waitFor(async () => expect(await guardadas()).toHaveLength(1));
    expect((await guardadas())[0]).toMatchObject({ carga: 8225, cargaIngresada: 82.25, reps: 6, rir: 3, unidad: "kg" });
  });

  it("TST-F5-004 cada valor fuera de rango se rechaza con su rango válido y no se guarda nada", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    const casos: [RegExp, string, RegExp][] = [
      [/^Carga/, "999", /0 a 500 kg/],
      [/^Carga/, "82,3", /de a 0,25/],
      [/^Carga/, "", /0 a 500 kg/],
      [/^Repeticiones/, "0", /1 a 100/],
      [/^RIR/, "-1", /0 a 5/],
    ];
    for (const [campo, valor, rango] of casos) {
      escribir(/^Carga/, "60");
      escribir(/^Repeticiones/, "8");
      escribir(/^RIR/, "2");
      escribir(campo, valor);
      fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
      const alerta = await screen.findByRole("alert");
      expect(alerta.textContent).toMatch(rango);
      expect(screen.getByLabelText(campo)).toHaveAttribute("aria-invalid", "true");
      expect(await guardadas()).toHaveLength(0);
    }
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
      sugerencia: { ...f.sugerencia, datos: { ...f.sugerencia.datos, referencia: 10000, estricto: false } },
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

describe("dolor sin frenar (REQ-F5-10)", () => {
  it("TST-F5-021 marcar dolor 5 en 2 toques y confirmar corta el ejercicio y pregunta la zona; no hay botón para seguir", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    toques = 0;
    tocar(screen.getByRole("button", { name: /^Marcar dolor/ }));
    tocar(screen.getByRole("button", { name: "Dolor 5" }));
    expect(toques).toBe(2);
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
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    fireEvent.click(await screen.findByRole("button", { name: "hombro" }));
    await waitFor(async () => expect((await guardadas())[0]?.zonaDolor).toBe("hombro"));
    expect(await screen.findByRole("button", { name: /Hacer esta alternativa/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hecha" })).toBeNull();
  });

  it("TST-F5-021 con dolor punzante y la escala en 0 también corta (1 toque más)", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Punzante" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/dónde te duele/i)).toBeInTheDocument();
    expect((await guardadas())[0]).toMatchObject({ dolor: 0, punzante: true });
  });

  it("TST-F5-021 con dolor 7 o más la pantalla sugiere consultar a un profesional y nunca ofrece seguir con el ejercicio", async () => {
    const sesion = await abrirSesion();
    render(<Sesion datos={datos(sesion)} servicios={await servicios()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Marcar dolor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dolor 8" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(await screen.findByText(/profesional/i)).toBeInTheDocument();
    expect(await db.bloqueos.count()).toBe(1);
    expect(screen.queryByRole("button", { name: /seguir con este ejercicio|una serie más/i })).toBeNull();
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
    expect(seguir).toBeDisabled();
    const lumbar = screen.getByRole("group", { name: /lumbar/i });
    fireEvent.click(within(lumbar).getByRole("button", { name: "0" }));
    expect(seguir).toBeDisabled();
    const rodilla = screen.getByRole("group", { name: /rodilla/i });
    fireEvent.click(within(rodilla).getByRole("button", { name: "1" }));
    expect(seguir).toBeEnabled();
    fireEvent.click(seguir);
    await waitFor(() => expect(p.alEmpezar).toHaveBeenCalled());
  });

  it("TST-F6-031 sin zonas declaradas no se pregunta el dolor: se sigue directo", async () => {
    const p = props([]);
    render(<ChequeoZonas {...p} />);
    await waitFor(() => expect(p.alEmpezar).toHaveBeenCalledWith({}, expect.anything()));
    expect(screen.queryByRole("button", { name: "5" })).toBeNull();
  });

  it("TST-F6-028 los botones de la escala miden 44 px o más", () => {
    render(<ChequeoZonas {...props(["lumbar"])} />);
    for (const b of screen.getAllByRole("button")) {
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
      expect(Number.parseInt(b.style.minWidth, 10)).toBeGreaterThanOrEqual(44);
    }
  });
});
