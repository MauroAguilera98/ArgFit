// REQ-F6-05 · TST-F6-150 · TASK-D3-21
// REQ-F6-05 · TST-F6-137 · TST-F6-140 · TST-F6-141 · TST-F6-142 · TASK-D3-21
// REQ-F6-05 · TST-F6-135 · TST-F6-137 · TST-F6-138 · TST-F6-139 · TASK-D3-20
// D145: la zona del dolor se anota después de confirmar la serie, así que el cruce por zona se vuelve a mirar al anotarla
// (el bloqueo queda escrito en esa misma escritura y se sugiere consultar a un profesional), y la sesión siguiente lee las
// zonas con dolor repetido aunque la primera de las dos sesiones sea de hace más de 16 días. Las zonas rigen hasta
// desbloquear lo que bloqueó la seguidilla (Mauro, 2026-12-16: "Hasta desbloquear", TASK-D3-21).
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { leerRecordatoriosDolorZona, marcarRecordatorioDolorZonaVisto } from "../data/dolorZona";
import type { EstadoInicio } from "../data/inicio";
import { desbloquearEjercicio, guardarRutina, leerBloqueados } from "../data/rutinas";
import { asignarZonaDolor, type Contexto, guardarSerie, idDeSerie } from "../data/series";
import { CONFIRMACION_RECORDATORIO_DOLOR_ZONA } from "../domain/progresion/dolor";
import { ZONA_OTRA } from "../domain/progresion/zonas";
import { diaLogico, HORA_DE_CORTE } from "../domain/tiempo";
import type { Perfil, Serie, Sesion } from "../domain/tipos";
import { CorteDolor } from "../features/sesion/Dolor";
import { PlanRuta } from "./rutasPlan";
import { SesionRuta } from "./rutasSesion";
import { leerEntorno } from "./sesion/cargarSesion";

const DIA = 86_400_000;
const SENTADILLA = "EJ-001";
const ESTOCADA = "EJ-008";
const RUMANO = "EJ-015";
const PROFESIONAL = /consultá a un profesional de la salud/;

const perfil = (): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: Date.now() - 400 * DIA },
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

const sesion = (id: string, inicio: number, estado: Sesion["estado"] = "completa"): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: diaLogico(inicio),
  inicio,
  fin: estado === "en curso" ? null : inicio + 3_600_000,
  creadaEn: inicio,
  estado,
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: SENTADILLA, series: 1, repsMin: 6, repsMax: 10 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});
const serie = (s: Sesion, ejercicioId: string, dolor: number, zonaDolor: string | null, posicion = 0): Serie => ({
  id: idDeSerie(s.id, posicion, ejercicioId, 1),
  sesionId: s.id,
  ejercicioId,
  diaLogico: s.diaLogico,
  carga: 4000,
  cargaIngresada: 40,
  unidad: "kg",
  reps: 8,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor,
  punzante: false,
  zonaDolor,
  confirmadaEn: s.inicio + 60_000,
});

let base: BaseDePrueba;
let ctx: Contexto;
beforeEach(async () => {
  base = await abrirBaseDePrueba();
  await base.db.perfil.put(perfil());
  ctx = { db: base.db, generacion: base.generacion, candado: { esDueno: () => true } };
});
afterEach(async () => {
  cleanup();
  await cerrarBaseDePrueba(base);
});

describe("la zona que se anota después de confirmar dispara el cruce (TST-F6-135, D145)", () => {
  /** Ayer rodilla 5 en la sentadilla; hoy, en curso, dolor 5 en la estocada confirmado sin zona. */
  async function escenario(): Promise<Serie> {
    const ahora = Date.now();
    const antes = sesion("antes", ahora - 3 * DIA);
    await base.db.sesiones.put(antes);
    await base.db.series.put(serie(antes, SENTADILLA, 5, "rodilla"));
    const hoy = sesion("hoy", ahora - 10 * 60_000, "en curso");
    await base.db.sesiones.put(hoy);
    const s = serie(hoy, ESTOCADA, 5, null);
    const r = await guardarSerie(ctx, { serie: s, modo: "kg", ejercicios: BIBLIOTECA, ahora });
    // Al confirmar no se sabe la zona: corta y la pide, pero todavía no bloquea.
    expect(r.reaccion).toMatchObject({ cortar: true, bloquear: false, pedirZona: true });
    expect(await base.db.bloqueos.count()).toBe(0);
    return s;
  }

  it("TST-F6-135 al anotar rodilla queda el bloqueo de la estocada, con el id de la serie y la hora de esa escritura", async () => {
    const s = await escenario();
    const ahora = Date.now();
    expect(await asignarZonaDolor(ctx, s.id, "rodilla", ahora)).toEqual({ bloqueado: true });
    expect(await base.db.bloqueos.toArray()).toEqual([{ id: s.id, ejercicioId: ESTOCADA, fecha: ahora }]);
    expect((await base.db.series.get(s.id))?.zonaDolor).toBe("rodilla");
    // Volver a anotarla no reescribe el bloqueo (la fecha es la de la primera escritura).
    expect(await asignarZonaDolor(ctx, s.id, "rodilla", ahora + 5_000)).toEqual({ bloqueado: true });
    expect((await base.db.bloqueos.get(s.id))?.fecha).toBe(ahora);
  });

  it("TST-F6-135 al anotar otra zona, 'otra zona' o si la sesión de ayer no tuvo dolor en la rodilla, no hay bloqueo", async () => {
    const s = await escenario();
    for (const zona of ["lumbar", ZONA_OTRA]) {
      expect(await asignarZonaDolor(ctx, s.id, zona)).toEqual({ bloqueado: false });
    }
    expect(await base.db.bloqueos.count()).toBe(0);
  });

  it("TST-F6-135 con la zona elegida, la tarjeta del corte muestra el aviso de consultar a un profesional de siempre", async () => {
    const elegir = async () => ({ alternativa: null, zonaNoDeclarada: false, sugerirProfesional: true });
    render(
      <CorteDolor
        zona={null}
        sugerirProfesional={false}
        alElegirZona={elegir}
        alBuscarAlternativa={async () => null}
        alUsarAlternativa={async () => undefined}
        alDeclarar={async () => undefined}
        soloLectura={false}
      />,
    );
    expect(screen.queryByText(PROFESIONAL)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "rodilla" }));
    expect(await screen.findByText(PROFESIONAL)).toBeTruthy();
  });

  it("TST-F6-135 sin dolor repetido en la zona, la tarjeta no muestra el aviso", async () => {
    const elegir = async () => ({ alternativa: null, zonaNoDeclarada: false, sugerirProfesional: false });
    render(
      <CorteDolor
        zona={null}
        sugerirProfesional={false}
        alElegirZona={elegir}
        alBuscarAlternativa={async () => null}
        alUsarAlternativa={async () => undefined}
        alDeclarar={async () => undefined}
        soloLectura={false}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "rodilla" }));
    expect(await screen.findByText(/No hay una alternativa disponible/)).toBeTruthy();
    expect(screen.queryByText(PROFESIONAL)).toBeNull();
  });
});

describe("un desbloqueo con el reloj adelantado no anula un bloqueo nuevo (TST-F6-139)", () => {
  it("TST-F6-139 la estocada desbloqueada con fecha de mañana queda bloqueada otra vez al anotar rodilla hoy", async () => {
    const ahora = Date.now();
    await base.db.confirmaciones.put({
      id: "desbloqueo:" + ESTOCADA,
      tipo: "desbloqueo",
      ejercicioId: ESTOCADA,
      zona: null,
      fecha: ahora + DIA,
    });
    const antes = sesion("antes", ahora - 3 * DIA);
    await base.db.sesiones.put(antes);
    await base.db.series.put(serie(antes, SENTADILLA, 5, "rodilla"));
    const hoy = sesion("hoy", ahora - 10 * 60_000, "en curso");
    await base.db.sesiones.put(hoy);
    const s = serie(hoy, ESTOCADA, 5, null);
    await guardarSerie(ctx, { serie: s, modo: "kg", ejercicios: BIBLIOTECA, ahora });
    expect(await asignarZonaDolor(ctx, s.id, "rodilla", ahora)).toEqual({ bloqueado: true });
    expect((await base.db.bloqueos.get(s.id))?.fecha).toBe(ahora + DIA + 1);
    expect(await leerBloqueados(base.db)).toEqual([ESTOCADA]);
  });

  it("TST-F6-139 con un desbloqueo anterior, el bloqueo nuevo lleva la hora de la escritura", async () => {
    const ahora = Date.now();
    await base.db.confirmaciones.put({
      id: "desbloqueo:" + ESTOCADA,
      tipo: "desbloqueo",
      ejercicioId: ESTOCADA,
      zona: null,
      fecha: ahora - DIA,
    });
    const antes = sesion("antes", ahora - 3 * DIA);
    await base.db.sesiones.put(antes);
    await base.db.series.put(serie(antes, SENTADILLA, 5, "rodilla"));
    const hoy = sesion("hoy", ahora - 10 * 60_000, "en curso");
    await base.db.sesiones.put(hoy);
    const s = serie(hoy, ESTOCADA, 5, null);
    await guardarSerie(ctx, { serie: s, modo: "kg", ejercicios: BIBLIOTECA, ahora });
    await asignarZonaDolor(ctx, s.id, "rodilla", ahora);
    expect((await base.db.bloqueos.get(s.id))?.fecha).toBe(ahora);
    expect(await leerBloqueados(base.db)).toEqual([ESTOCADA]);
  });
});

describe("la sesión siguiente lee las zonas con dolor repetido (TST-F6-138, D145)", () => {
  async function poner(id: string, haceDias: number, ejercicioId: string, dolor: number, zona: string | null) {
    const s = sesion(id, Date.now() - haceDias * DIA);
    await base.db.sesiones.put(s);
    await base.db.series.put(serie(s, ejercicioId, dolor, zona));
    return s;
  }

  it("TST-F6-138 la primera sesión de hace 20 días (fuera de los días que se leen) y la segunda de hace 5, las dos con rodilla 5: la rodilla queda a evitar", async () => {
    await poner("a", 20, SENTADILLA, 5, "rodilla");
    await poner("b", 5, ESTOCADA, 5, "rodilla");
    // TASK-D3-21: `repetidas` son las zonas ya decididas (antes, la zona con la fecha de su última serie); sin bloqueo
    // escrito rige 14 días desde la última serie, como antes.
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual(["rodilla"]);
  });

  it("TST-F6-138 con una sesión sin dolor en la rodilla entre las dos, o con zonas distintas, no queda ninguna", async () => {
    await poner("a", 20, SENTADILLA, 5, "rodilla");
    await poner("m", 10, RUMANO, 0, null);
    await poner("b", 5, ESTOCADA, 5, "rodilla");
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual([]);
    await base.db.sesiones.clear();
    await base.db.series.clear();
    await poner("a", 20, SENTADILLA, 5, "lumbar");
    await poner("b", 5, ESTOCADA, 5, "rodilla");
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual([]);
  });

  it("TST-F6-138 una sesión de antes sin series no cuenta como la anterior: se busca la última con series", async () => {
    await poner("a", 30, SENTADILLA, 6, "rodilla");
    await base.db.sesiones.put(sesion("vacia", Date.now() - 25 * DIA));
    await poner("b", 3, ESTOCADA, 6, "rodilla");
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual(["rodilla"]);
  });
});

const ej = (ejercicioId: string) => ({ ejercicioId, series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 });
/** Pantalla de la sesión (TST-F6-137 y TASK-D3-21). Rutina de 2 días con el día A hoy: sentadilla trasera (carga alta rodilla) y prensa (ninguna). */
async function rutinaDeHoy() {
  const referencia = new Date(Date.now() - HORA_DE_CORTE * 60 * 60_000);
  const hoy = referencia.getDay() === 0 ? 7 : referencia.getDay();
  const a = { nombre: "Día A", ejercicios: [ej(SENTADILLA), ej("EJ-006")] };
  const b = { nombre: "Día B", ejercicios: [ej(RUMANO)] };
  await guardarRutina(base.db, base.generacion, {
    rutina: { id: "r1", nombre: "Mi rutina", origen: "propia" },
    versionId: "v1",
    planId: "p1",
    ...(hoy === 7 ? { dias: [b, a], diasSemana: [1, 7] } : { dias: [a, b], diasSemana: [hoy, hoy + 1] }),
    ahora: Date.now() - 10 * DIA,
  });
}
const estado = (): EstadoInicio => ({
  aviso: null,
  perfil: { ...perfil(), zonasSensibles: ["rodilla"] },
  aptitudes: [{ id: "apt-1", fecha: Date.now(), respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
  respondidas: [],
  recomendacionVista: null,
});
async function marcarRodillaEnCero() {
  render(<SesionRuta base={base} estado={estado()} />);
  fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
  const fila = await screen.findByRole("group", { name: "Zona: rodilla" });
  fireEvent.click(within(fila).getByRole("button", { name: "0" }));
}
async function pasada(id: string, haceDias: number, ejercicioId: string, zona: string) {
  const s = sesion(id, Date.now() - haceDias * DIA);
  await base.db.sesiones.put(s);
  await base.db.series.put(serie(s, ejercicioId, 5, zona));
}

describe("la sesión del día deja afuera los ejercicios que cargan la zona (TST-F6-137, D145)", () => {
  it("TST-F6-137 con rodilla 5 en las dos últimas sesiones (sentadilla y estocada) y la rodilla en 0 hoy, la sentadilla sale", async () => {
    await base.db.aptitud.put({
      id: "apt-1",
      fecha: Date.now(),
      respuestas: Array(7).fill(false),
      vistoBuenoMedico: false,
    });
    await rutinaDeHoy();
    await pasada("a", 3, SENTADILLA, "rodilla");
    await pasada("b", 1, ESTOCADA, "rodilla");
    await marcarRodillaEnCero();
    expect(await screen.findByRole("heading", { name: "Qué cambia hoy" })).toBeTruthy();
    expect(screen.getByText(/^Sale Sentadilla trasera con barra/)).toBeTruthy();
  });

  it("TST-F6-137 con el dolor en zonas distintas, la rodilla en 0 deja la sesión como estaba", async () => {
    await base.db.aptitud.put({
      id: "apt-1",
      fecha: Date.now(),
      respuestas: Array(7).fill(false),
      vistoBuenoMedico: false,
    });
    await rutinaDeHoy();
    await pasada("a", 3, SENTADILLA, "hombro");
    await pasada("b", 1, ESTOCADA, "rodilla");
    await marcarRodillaEnCero();
    // El hombro no declarado se cuida igual (D38) y la pantalla lo explica, pero no sale ningún ejercicio.
    expect(await screen.findByRole("heading", { name: /^(Tu sesión de hoy|Sesión de fuerza)$/ })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Qué cambia hoy" })).toBeNull();
    expect(screen.queryByText(/^Sale /)).toBeNull();
  });
});

describe('la zona del dolor repetido se evita hasta desbloquear (TST-F6-140 a 142, D145: "Hasta desbloquear")', () => {
  async function aptitudAlDia() {
    await base.db.aptitud.put({
      id: "apt-1",
      fecha: Date.now(),
      respuestas: Array(7).fill(false),
      vistoBuenoMedico: false,
    });
  }
  /** Una sesión terminada con una serie, escrita directo (sin bloqueo). */
  async function terminadaCon(id: string, haceDias: number, ejercicioId: string, dolor: number, zona: string | null) {
    const s = sesion(id, Date.now() - haceDias * DIA);
    await base.db.sesiones.put(s);
    await base.db.series.put(serie(s, ejercicioId, dolor, zona));
    return s;
  }
  /**
   * Una sesión con el camino de la app: se confirma la serie con dolor, se anota la zona (ahí se escribe el bloqueo si
   * corresponde) y después la sesión termina.
   */
  async function conLaApp(id: string, haceDias: number, ejercicioId: string, dolor: number, zona: string) {
    const ahora = Date.now() - haceDias * DIA;
    const s = sesion(id, ahora, "en curso");
    await base.db.sesiones.put(s);
    const t = serie(s, ejercicioId, dolor, null);
    await guardarSerie(ctx, { serie: t, modo: "kg", ejercicios: BIBLIOTECA, ahora: t.confirmadaEn });
    const { bloqueado } = await asignarZonaDolor(ctx, t.id, zona, t.confirmadaEn);
    await base.db.sesiones.put({ ...s, estado: "completa", fin: ahora + 3_600_000 });
    return { serie: t, bloqueado };
  }

  it("TST-F6-140 la seguidilla de hace 25 y 20 días con la estocada bloqueada sigue a evitar: la sentadilla sale de la sesión", async () => {
    await aptitudAlDia();
    await rutinaDeHoy();
    await terminadaCon("a", 25, SENTADILLA, 5, "rodilla");
    const { serie: t, bloqueado } = await conLaApp("b", 20, ESTOCADA, 5, "rodilla");
    expect(bloqueado).toBe(true);
    expect((await base.db.bloqueos.get(t.id))?.ejercicioId).toBe(ESTOCADA);
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual(["rodilla"]);
    await marcarRodillaEnCero();
    expect(await screen.findByRole("heading", { name: "Qué cambia hoy" })).toBeTruthy();
    expect(screen.getByText(/^Sale Sentadilla trasera con barra/)).toBeTruthy();
  });

  it("TST-F6-140 sin ningún bloqueo escrito, esa misma seguidilla de hace 20 días ya no rige (14 días, como antes)", async () => {
    await terminadaCon("a", 25, SENTADILLA, 5, "rodilla");
    await terminadaCon("b", 20, ESTOCADA, 5, "rodilla");
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual([]);
  });

  it("TST-F6-141 al desbloquear la estocada la rodilla deja de evitarse: con la rodilla en 0 la sesión queda como estaba", async () => {
    await aptitudAlDia();
    await rutinaDeHoy();
    await terminadaCon("a", 5, SENTADILLA, 5, "rodilla");
    expect((await conLaApp("b", 3, ESTOCADA, 5, "rodilla")).bloqueado).toBe(true);
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual(["rodilla"]);
    await desbloquearEjercicio(base.db, base.generacion, ESTOCADA, Date.now());
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual([]);
    await marcarRodillaEnCero();
    expect(await screen.findByRole("heading", { name: /^(Tu sesión de hoy|Sesión de fuerza)$/ })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Qué cambia hoy" })).toBeNull();
    expect(screen.queryByText(/^Sale /)).toBeNull();
  });

  it("TST-F6-142 después del desbloqueo, una seguidilla nueva en la rodilla bloquea la búlgara y la vuelve a evitar", async () => {
    await terminadaCon("a", 30, SENTADILLA, 5, "rodilla");
    expect((await conLaApp("b", 27, ESTOCADA, 5, "rodilla")).bloqueado).toBe(true);
    await desbloquearEjercicio(base.db, base.generacion, ESTOCADA, Date.now() - 25 * DIA);
    await terminadaCon("c", 10, RUMANO, 0, null);
    await terminadaCon("d", 6, "EJ-006", 5, "rodilla");
    // La seguidilla vieja ya se desbloqueó y la prensa sola no es una seguidilla: no se evita.
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual([]);
    // La búlgara con rodilla 6 en la sesión siguiente a la de la prensa: seguidilla nueva, bloqueo y rige hasta desbloquearla.
    expect((await conLaApp("e", 3, "EJ-007", 6, "rodilla")).bloqueado).toBe(true);
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual(["rodilla"]);
    expect((await leerEntorno(base.db, Date.now() + 20 * DIA)).repetidas).toEqual(["rodilla"]);
    await desbloquearEjercicio(base.db, base.generacion, "EJ-007", Date.now());
    expect((await leerEntorno(base.db, Date.now())).repetidas).toEqual([]);
  });
});

describe("recordatorio cada 7 días en el inicio (D145: 'Pero que cada 7 dias avise', TST-F6-150)", () => {
  const RECORDATORIO = /Recordatorio: dolor repetido en la rodilla/;
  const estadoPlan = (): EstadoInicio => ({
    aviso: { version: "1", fecha: 1 },
    perfil: perfil(),
    aptitudes: [],
    respondidas: [],
    recomendacionVista: null,
  });
  /** Rodilla 5 en la sentadilla y, en la sesión siguiente, en la estocada: la estocada queda bloqueada con la app. */
  async function seguidillaDeHace(primera: number, segunda: number) {
    const a = sesion("a", Date.now() - primera * DIA);
    await base.db.sesiones.put(a);
    await base.db.series.put(serie(a, SENTADILLA, 5, "rodilla"));
    const inicio = Date.now() - segunda * DIA;
    const b = sesion("b", inicio, "en curso");
    await base.db.sesiones.put(b);
    const t = serie(b, ESTOCADA, 5, null);
    await guardarSerie(ctx, { serie: t, modo: "kg", ejercicios: BIBLIOTECA, ahora: t.confirmadaEn });
    expect(await asignarZonaDolor(ctx, t.id, "rodilla", t.confirmadaEn)).toEqual({ bloqueado: true });
    await base.db.sesiones.put({ ...b, estado: "completa", fin: inicio + 3_600_000 });
    return t;
  }

  it("TST-F6-150 a los 8 días el inicio muestra el recordatorio con la estocada, Mis rutinas y el profesional; 'Entendido' lo guarda visto", async () => {
    await seguidillaDeHace(10, 8);
    render(<PlanRuta base={base} estado={estadoPlan()} avisos={null} />);
    const aviso = await screen.findByRole("status", { name: RECORDATORIO }, { timeout: 4000 });
    const nombre = BIBLIOTECA.find((e) => e.id === ESTOCADA)?.nombre ?? "";
    expect(aviso.textContent).toContain(`podés desbloquear ${nombre} desde Mis rutinas`);
    expect(aviso.textContent).toMatch(/sigue sin proponerte ejercicios de carga alta para esa zona/);
    expect(aviso.textContent).toMatch(PROFESIONAL);
    expect(within(aviso).getByRole("link", { name: "Ir a Mis rutinas" }).getAttribute("href")).toBe("/plan/rutinas");
    fireEvent.click(within(aviso).getByRole("button", { name: "Entendido" }));
    await waitFor(() => expect(screen.queryByRole("status", { name: RECORDATORIO })).toBeNull());
    const vistos = (await base.db.confirmaciones.toArray()).filter(
      (c) => c.tipo === CONFIRMACION_RECORDATORIO_DOLOR_ZONA,
    );
    expect(vistos).toHaveLength(1);
    expect(vistos[0]).toMatchObject({ zona: "rodilla", ejercicioId: "" });
  });

  it("TST-F6-150 antes del día 7 no hay recordatorio; con la seguidilla de hace más de 16 días cuenta desde su bloqueo", async () => {
    await seguidillaDeHace(8, 5);
    expect(await leerRecordatoriosDolorZona(base.db)).toEqual([]);
    expect(await leerRecordatoriosDolorZona(base.db, Date.now() + 2 * DIA)).toMatchObject([
      { zona: "rodilla", ejercicios: [ESTOCADA], marca: 1 },
    ]);
    // 23 días después del bloqueo (fuera de los 16 días que se leen por fecha): tercera marca.
    expect(await leerRecordatoriosDolorZona(base.db, Date.now() + 18 * DIA)).toMatchObject([{ marca: 3 }]);
  });

  it("TST-F6-150 visto el día 14, con el reloj atrasado (también tras bajar la hora máxima) no vuelve; desbloqueada, no hay", async () => {
    const t = await seguidillaDeHace(16, 14);
    const [r] = await leerRecordatoriosDolorZona(base.db);
    if (r === undefined) throw new Error("sin recordatorio el día 14");
    expect(r.marca).toBe(2);
    await marcarRecordatorioDolorZonaVisto(base.db, base.generacion, r, Date.now());
    const fecha = (await base.db.confirmaciones.get(r.id))?.fecha;
    // Marcarlo otra vez con el reloj atrasado no baja la hora guardada.
    await marcarRecordatorioDolorZonaVisto(base.db, base.generacion, r, Date.now() - 5 * DIA);
    expect((await base.db.confirmaciones.get(r.id))?.fecha).toBe(fecha);
    expect(await leerRecordatoriosDolorZona(base.db, Date.now() - 5 * DIA)).toEqual([]);
    // "Mi reloj estaba mal" puede bajar la hora máxima: lo visto sigue sin volver hasta la marca siguiente.
    await base.db.meta.put({ clave: "maxAhora", valor: 0 });
    expect(await leerRecordatoriosDolorZona(base.db, Date.now() - 5 * DIA)).toEqual([]);
    expect(await leerRecordatoriosDolorZona(base.db, Date.now() + 7 * DIA)).toMatchObject([{ marca: 3 }]);
    await desbloquearEjercicio(base.db, base.generacion, ESTOCADA, Date.now() + DIA);
    expect(t.ejercicioId).toBe(ESTOCADA);
    expect(await leerRecordatoriosDolorZona(base.db, Date.now() + 7 * DIA)).toEqual([]);
  });
});
