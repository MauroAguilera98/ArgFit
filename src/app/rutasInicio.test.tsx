// REQ-F5-04 · TST-F5-147 · TST-F5-148 · TASK-F5-30
// REQ-F1-01 · REQ-F1-06 · TST-F1-036 · TASK-D1-05 · REQ-F1-03 · TST-F1-104 · TASK-F1-15
// REQ-F1-24 · TST-F1-117 · TST-F1-118 · TST-F1-119 · TASK-F1-18
// @vitest-environment jsdom
// La app completa sobre una base real (fake-indexeddb): quien ya terminó el inicio no baja el chunk de `Inicio` (PAR-62).
// Se observa la carga con un `vi.mock` del módulo que cuenta cuántas veces se evaluó.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const evaluado = vi.hoisted(() => ({ veces: 0 }));
vi.mock("../features/inicio/Inicio", async (importarOriginal) => {
  evaluado.veces++;
  return importarOriginal<typeof import("../features/inicio/Inicio")>();
});

import { AVISO_VERSION } from "../catalogo/aviso";
import { crearDb, leerGeneracion, NOMBRE_BASE } from "../data/db";
import { aceptarAviso, guardarAptitud, guardarMayorDeEdad, leerEstadoInicio, responderPerfil } from "../data/inicio";
import { empezarSesion } from "../data/sesiones";
import { ultimaAptitud } from "../domain/aptitud";
import { ZONA_NINGUNA } from "../domain/puedeEntrenar";
import { Rutas } from "./rutas";

// Cada test monta la app completa y vuelve a cargar los módulos de sus rutas: en la CI eso ya tardaba 0,9 s y, con la máquina
// cargada, pasaba el segundo que Testing Library espera por omisión. Se espera más; lo que se comprueba es lo mismo.
configure({ asyncUtilTimeout: 5_000 });

beforeEach(() => {
  evaluado.veces = 0;
  vi.resetModules();
});
afterEach(async () => {
  cleanup();
  indexedDB.deleteDatabase(NOMBRE_BASE);
});

async function sembrar(completo: boolean, comoHombre = false, aptitudEn = Date.now()) {
  const db = crearDb(NOMBRE_BASE);
  await db.open();
  const g = await leerGeneracion(db);
  if (completo) {
    await aceptarAviso(db, g, AVISO_VERSION, 1);
    await guardarMayorDeEdad(db, g, 30, 1);
    // TASK-F1-18: por omisión, una respuesta de hoy (reloj fijo); la del instante 1 (1970) ya venció.
    await guardarAptitud(db, g, [false, false, false, false, false, false, false], aptitudEn, "a", comoHombre);
    const r = [
      { campo: "objetivo", valor: "fuerza" },
      { campo: "experiencia", valor: "intermedio" },
      { campo: "lugar", valor: "gimnasio" },
      { campo: "dias", valor: 3 },
      { campo: "horario", valor: "" },
      { campo: "minutos", valor: 45 },
      { campo: "sentado", valor: false },
      { campo: "zonas", valor: [ZONA_NINGUNA] },
      { campo: "condiciones", valor: [ZONA_NINGUNA] },
      { campo: "sexo", valor: comoHombre ? "hombre" : "" },
      { campo: "unidades", valor: "kg" },
    ] as const;
    for (const x of r) await responderPerfil(db, g, x as never);
  }
  db.close();
}

describe("el inicio en la app completa (PAR-62)", () => {
  it("TST-F1-036 con el inicio completo se ve el plan y nunca se evalúa el módulo de Inicio", async () => {
    await sembrar(true);
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(evaluado.veces).toBe(0);
  });

  it("TST-F1-036 con el inicio incompleto se ve el aviso", async () => {
    await sembrar(false);
    render(<Rutas />);
    expect(await screen.findByRole("button", { name: /acepto/i })).toBeInTheDocument();
  });
});

describe("una sesión olvidada se cierra al abrir la app (REQ-F5-04)", () => {
  async function conSesionDeHace(horas: number) {
    await sembrar(true);
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    const generacion = await leerGeneracion(db);
    await empezarSesion(
      { db, generacion, candado: { esDueno: () => true } },
      {
        id: "olvidada",
        tipo: "fuerza",
        ahora: Date.now() - horas * 3_600_000,
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12 }],
        chequeoZonas: [],
      },
    );
    db.close();
  }
  const estadoGuardado = async () => {
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    const s = await db.sesiones.get("olvidada");
    db.close();
    return s?.estado;
  };

  it("TST-F5-147 con 13 h sin series, abrir la app en cualquier pantalla la cierra como incompleta y lo avisa", async () => {
    await conSesionDeHace(13);
    window.history.pushState({}, "", "/perfil");
    render(<Rutas />);
    expect(await screen.findByText(/quedó 12 horas sin tocar/)).toBeInTheDocument();
    expect(await estadoGuardado()).toBe("incompleta");
  });

  it("TST-F5-148 una sesión de hace una hora sigue en curso, sin aviso (negativo)", async () => {
    await conSesionDeHace(1);
    window.history.pushState({}, "", "/perfil");
    render(<Rutas />);
    expect(await screen.findByRole("button", { name: "Cambiar sexo" })).toBeInTheDocument();
    expect(screen.queryByText(/quedó 12 horas sin tocar/)).toBeNull();
    expect(await estadoGuardado()).toBe("en curso");
  });
});

describe("cambiar el sexo en Mi perfil con la app completa (TASK-F1-15, escenario C)", () => {
  const MAX_AHORA = Date.now() + 86_400_000;
  async function sembrarHombre() {
    await sembrar(true, true);
    // Un hecho registrado con el reloj adelantado: la fila nueva de aptitud tiene que usar la hora efectiva.
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    await db.meta.put({ clave: "maxAhora", valor: MAX_AHORA });
    db.close();
  }
  const leer = async () => {
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    const e = await leerEstadoInicio(db);
    db.close();
    return e;
  };

  it("TST-F1-104 de 'Hombre' a 'Mujer' en Mi perfil: el inicio toma la pantalla con el cuestionario de 7, sigue tras recargar y al responder vuelve a Mi perfil sin aviso", async () => {
    await sembrarHombre();
    window.history.pushState({}, "", "/perfil");
    const { unmount } = render(<Rutas />);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar sexo" }));
    fireEvent.click(screen.getByRole("radio", { name: "Mujer" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    // El cerrojo de Protegida monta Inicio: el cuestionario normal, con la pregunta de embarazo (Mi perfil no se ve).
    expect(await screen.findByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cambiar sexo" })).toBeNull();
    expect(screen.getAllByRole("group")).toHaveLength(7);
    expect(screen.getByText(/embarazada/)).toBeInTheDocument();
    // Recargar: sale de lo guardado, así que vuelve a pedirlo (Mi perfil no lo abriría solo: es el inicio).
    unmount();
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.getAllByRole("group")).toHaveLength(7);
    for (const g of screen.getAllByRole("group")) fireEvent.click(g.querySelectorAll("input")[1] as Element);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    // Vuelve a donde estaba (Mi perfil), sin el aviso de la pregunta pendiente.
    expect(await screen.findByRole("button", { name: "Cambiar sexo" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Responder el cuestionario de aptitud" })).toBeNull();
    const e = await leer();
    expect(e.aptitudes).toHaveLength(2);
    const ultima = ultimaAptitud(e.aptitudes);
    expect(ultima?.id).not.toBe("a");
    expect(ultima).not.toHaveProperty("sinEmbarazo");
    // Guardada con la hora efectiva (no antes del hecho registrado).
    expect(ultima?.fecha).toBeGreaterThanOrEqual(MAX_AHORA);
  });

  it("TST-F1-104 de 'Mujer' a 'Hombre' en Mi perfil no pide nada", async () => {
    await sembrar(true);
    window.history.pushState({}, "", "/perfil");
    render(<Rutas />);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar sexo" }));
    fireEvent.click(screen.getByRole("radio", { name: "Hombre" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(async () => expect((await leer()).perfil?.sexo).toBe("hombre"));
    expect(await screen.findByText(/Listo: guardado/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
  });
});

describe("la aptitud vencida en la app completa (REQ-F1-24, TASK-F1-18)", () => {
  const DIA = 86_400_000;
  const leer = async () => {
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    const e = await leerEstadoInicio(db);
    db.close();
    return e;
  };
  /** Contesta "No" a las 7 preguntas y toca "Seguir". */
  function responderTodoNo() {
    for (const g of screen.getAllByRole("group")) fireEvent.click(g.querySelectorAll("input")[1] as Element);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
  }

  it("TST-F1-118 con la respuesta de hace más de un año la app pide el cuestionario, también por un enlace directo a la sesión y al recargar", async () => {
    await sembrar(true, false, Date.now() - 400 * DIA);
    window.history.pushState({}, "", "/sesion");
    const { unmount } = render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Sesión de fuerza" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
    unmount();
    window.history.pushState({}, "", "/");
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tu plan" })).toBeNull();
  });

  it("TST-F1-117 al responder de nuevo se guarda otra fila con su fecha, la anterior sigue y vuelve el plan", async () => {
    const vieja = Date.now() - 400 * DIA;
    await sembrar(true, false, vieja);
    window.history.pushState({}, "", "/");
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.getAllByRole("group")).toHaveLength(7);
    responderTodoNo();
    expect(await screen.findByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
    const e = await leer();
    expect(e.aptitudes).toHaveLength(2);
    expect(e.aptitudes[0]).toMatchObject({ id: "a", fecha: vieja });
    expect(ultimaAptitud(e.aptitudes)?.fecha).toBeGreaterThanOrEqual(Date.now() - 60_000);
  });

  it("TST-F1-119 con una sesión de fuerza en curso no se pide: la sesión sigue a la vista", async () => {
    await sembrar(true, false, Date.now() - 400 * DIA);
    const db = crearDb(NOMBRE_BASE);
    await db.open();
    await empezarSesion(
      { db, generacion: await leerGeneracion(db), candado: { esDueno: () => true } },
      {
        id: "ses-en-curso",
        tipo: "fuerza",
        ahora: Date.now() - 60_000,
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12 }],
        chequeoZonas: [],
      },
    );
    db.close();
    window.history.pushState({}, "", "/sesion");
    render(<Rutas />);
    expect(await screen.findByRole("heading", { name: "Sesión de fuerza" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
    window.history.pushState({}, "", "/");
  });
});
