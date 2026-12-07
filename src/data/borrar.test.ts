// REQ-F9-03 · REQ-F9-04 · REQ-F9-05 · TST-F9-007 · TST-F9-008 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TST-F9-012 · TASK-D2-05
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "fake-indexeddb/auto";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Sesion } from "../domain/tipos";
import { BorrarTodo } from "../features/datos/BorrarTodo";
import { AvisoPersistencia, MisDatos, RecordatorioExportar } from "../features/datos/MisDatos";
import { borrarTodo } from "./borrar";
import type { CanalLike } from "./candado";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { ErrorGeneracion, escribir } from "./escribir";
import { importarDatos, prepararImportacion } from "./importar";
import { ESQUEMA_ACTUAL } from "./migraciones";
import {
  DIAS_PARA_RECORDAR,
  DIAS_SIN_VOLVER,
  debeAvisarPersistencia,
  debeRecordarExportar,
  descartarRecordatorio,
  leerPersistencia,
  leerRecordatorio,
  marcarAvisoPersistenciaVisto,
  pedirPersistencia,
} from "./persistencia";

const crudos = import.meta.glob("./migraciones/fixtures/e1.json", { query: "?raw", import: "default", eager: true });
const FIXTURE = Object.values(crudos)[0] as string;
const DIA = 86_400_000;
const AHORA = new Date(2026, 11, 2, 15, 30).getTime();

let nombre: string;
let db: ArgFitDb;
let enviados: { canal: string; mensaje: unknown }[];
const abiertas: ArgFitDb[] = [];

const entorno = () => ({
  esperaBloqueoMs: 100,
  almacenes: [{ clear: vi.fn() }, { clear: vi.fn() }],
  canal: (canal: string): CanalLike => ({
    enviar: (mensaje) => {
      enviados.push({ canal, mensaje });
    },
    alRecibir: () => undefined,
    cerrar: () => undefined,
  }),
});
const abrir = async (n = nombre): Promise<ArgFitDb> => {
  const base = crearDb(n);
  await base.open();
  abiertas.push(base);
  return base;
};
async function cargarFixture(base: ArgFitDb): Promise<void> {
  await importarDatos(base, await leerGeneracion(base), prepararImportacion(FIXTURE), AHORA, entorno());
  enviados = [];
}

beforeEach(async () => {
  enviados = [];
  nombre = `argfit-test-${crypto.randomUUID()}`;
  db = await abrir();
});
afterEach(async () => {
  cleanup();
  vi.restoreAllMocks();
  for (const b of abiertas.splice(0)) b.close();
  await crearDb(nombre).delete();
});

describe("borrar todo (DES-D2-04)", () => {
  it("TST-F9-007 con un año de datos, borrar deja 0 registros suyos en todas las tablas y limpia localStorage y sessionStorage", async () => {
    await cargarFixture(db);
    expect(await db.series.count()).toBeGreaterThan(1000);
    const e = entorno();
    const r = await borrarTodo(db, await leerGeneracion(db), e);
    expect(r.estado).toBe("borrado");
    const nueva = await abrir();
    for (const tabla of nueva.tables.filter((t) => t.name !== "meta")) expect(await tabla.count(), tabla.name).toBe(0);
    // `meta` solo tiene lo del dispositivo: el esquema y la generación, sin nada de la persona.
    expect((await nueva.meta.toArray()).map((f) => f.clave).sort()).toEqual(["esquema", "generacion"]);
    for (const almacen of e.almacenes) expect(almacen.clear).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-007 avisa a las otras pestañas antes de borrar", async () => {
    await borrarTodo(db, await leerGeneracion(db), entorno());
    expect(enviados).toMatchObject([{ canal: "argfit-datos", mensaje: { t: "cerrar" } }]);
  });

  it("TST-F9-007 aun con otra pestaña que tenía una sesión en curso, queda todo en 0 y esa pestaña no puede escribir", async () => {
    await cargarFixture(db);
    const otra = await abrir();
    const generacionVieja = await leerGeneracion(otra);
    const enCurso: Sesion = {
      id: "en-curso",
      tipo: "fuerza",
      diaLogico: "2026-12-02",
      inicio: AHORA,
      fin: null,
      creadaEn: AHORA,
      estado: "en curso",
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    };
    await otra.sesiones.put(enCurso);
    await borrarTodo(db, await leerGeneracion(db), entorno());
    const nueva = await abrir();
    expect(await nueva.sesiones.count()).toBe(0);
    // La pestaña congelada que vuelve: su conexión quedó cerrada, y si se reabriera, la generación ya no es la suya.
    const generacionNueva = await leerGeneracion(nueva);
    expect(generacionNueva).toBeGreaterThan(generacionVieja);
    await expect(
      escribir(nueva, [nueva.sesiones], { generacion: generacionVieja }, async () => undefined),
    ).rejects.toBeInstanceOf(ErrorGeneracion);
  });

  it("TST-F9-007 si otra pestaña no suelta la base, no se queda colgado: avisa que está bloqueado", async () => {
    await cargarFixture(db);
    // Una conexión que ignora `versionchange` (una pestaña vieja o colgada).
    const colgada = await new Promise<IDBDatabase>((ok, mal) => {
      const req = indexedDB.open(nombre);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => mal(req.error);
    });
    const r = await Promise.race([
      borrarTodo(db, await leerGeneracion(db), entorno()),
      new Promise<"colgado">((ok) => setTimeout(() => ok("colgado"), 3000)),
    ]);
    colgada.close();
    expect(r).toEqual({ estado: "bloqueado" });
  });
});

describe("borrar todo: orden y pestañas congeladas (DES-D2-04)", () => {
  it("TST-F9-007 limpia localStorage y sessionStorage ANTES de borrar la base", async () => {
    const orden: string[] = [];
    const e = entorno();
    for (const a of e.almacenes) a.clear.mockImplementation(() => void orden.push("limpiar"));
    const borrar = db.delete.bind(db);
    vi.spyOn(db, "delete").mockImplementation((() => {
      orden.push("borrar");
      return borrar();
    }) as never);
    await borrarTodo(db, await leerGeneracion(db), e);
    expect(orden).toEqual(["limpiar", "limpiar", "borrar"]);
  });

  it("TST-F9-007 si la otra pestaña suelta la base poco después del aviso de bloqueo, el borrado se completa", async () => {
    await cargarFixture(db);
    const colgada = await new Promise<IDBDatabase>((ok, mal) => {
      const req = indexedDB.open(nombre);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => mal(req.error);
    });
    // Cierra después de que salte "blocked" (como una pestaña que recibe el aviso por BroadcastChannel un instante tarde).
    setTimeout(() => colgada.close(), 30);
    const r = await borrarTodo(db, await leerGeneracion(db), { ...entorno(), esperaBloqueoMs: 1000 });
    expect(r).toEqual({ estado: "borrado" });
    expect(await db.sesiones.count()).toBe(0);
  });

  it("TST-F9-007 también los limpia cuando el borrado queda bloqueado por otra pestaña", async () => {
    await cargarFixture(db);
    const colgada = await new Promise<IDBDatabase>((ok, mal) => {
      const req = indexedDB.open(nombre);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => mal(req.error);
    });
    const e = entorno();
    const r = await borrarTodo(db, await leerGeneracion(db), e);
    colgada.close();
    expect(r).toEqual({ estado: "bloqueado" });
    for (const a of e.almacenes) expect(a.clear).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-007 tras 'bloqueado', cuando la otra pestaña suelta la base, reintentar borra y deja la base vacía", async () => {
    await cargarFixture(db);
    const generacion = await leerGeneracion(db);
    const colgada = await new Promise<IDBDatabase>((ok, mal) => {
      const req = indexedDB.open(nombre);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => mal(req.error);
    });
    const e = entorno();
    expect(await borrarTodo(db, generacion, e)).toEqual({ estado: "bloqueado" });
    // Sigue bloqueado: el reintento tampoco se cuelga, vuelve a decir "bloqueado".
    expect(await borrarTodo(db, generacion, e)).toEqual({ estado: "bloqueado" });
    colgada.close();
    // Misma generación que tenía la pantalla al empezar: es lo que reenvía el botón al reintentar.
    expect(await borrarTodo(db, generacion, e)).toEqual({ estado: "borrado" });
    const nueva = await abrir();
    for (const tabla of nueva.tables.filter((t) => t.name !== "meta")) expect(await tabla.count(), tabla.name).toBe(0);
    expect((await nueva.meta.toArray()).map((f) => f.clave).sort()).toEqual(["esquema", "generacion"]);
    expect(await leerGeneracion(nueva)).toBeGreaterThan(generacion);
    // La conexión de esta pestaña queda usable. El almacenamiento del navegador se limpió una vez, en el primer intento: los
    // reintentos no lo tocan, porque para entonces otra pestaña ya pudo haber guardado ahí datos de una base nueva.
    expect(await db.sesiones.count()).toBe(0);
    for (const a of e.almacenes) expect(a.clear).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-007 un reintento viejo no borra la base que otra pestaña creó y usó después del borrado bloqueado", async () => {
    await cargarFixture(db);
    const generacion = await leerGeneracion(db);
    const colgada = await new Promise<IDBDatabase>((ok, mal) => {
      const req = indexedDB.open(nombre);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => mal(req.error);
    });
    const e = entorno();
    expect(await borrarTodo(db, generacion, e)).toEqual({ estado: "bloqueado" });
    // La otra pestaña se despierta y suelta la base: el borrado pendiente se completa solo. Al recargar crea una base nueva
    // y la usa (importa datos).
    colgada.close();
    const otra = await abrir();
    await cargarFixture(otra);
    const sesiones = await otra.sesiones.count();
    const generacionOtra = await leerGeneracion(otra);
    expect(sesiones).toBeGreaterThan(0);
    // Esta pestaña sigue mostrando "cerrala y probá de nuevo" y reintenta con la generación de antes: no borra nada.
    await expect(borrarTodo(db, generacion, e)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await otra.sesiones.count()).toBe(sesiones);
    expect(await leerGeneracion(otra)).toBe(generacionOtra);
    expect(enviados).toEqual([]);
    for (const a of e.almacenes) expect(a.clear).toHaveBeenCalledTimes(1);
    // Y tocar de nuevo tampoco: sigue rechazando sin borrar.
    await expect(borrarTodo(db, generacion, e)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await otra.sesiones.count()).toBe(sesiones);
  });

  it("TST-F9-007 también los limpia cuando el borrado falla después, y el error sigue arriba", async () => {
    vi.spyOn(db, "delete").mockRejectedValue(new Error("falla del navegador"));
    const e = entorno();
    await expect(borrarTodo(db, await leerGeneracion(db), e)).rejects.toThrow();
    for (const a of e.almacenes) expect(a.clear).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-007 una pestaña congelada con la generación vieja no borra nada, ni limpia el almacenamiento, ni avisa", async () => {
    await cargarFixture(db);
    const vieja = (await leerGeneracion(db)) - 1;
    const e = entorno();
    const antes = await db.series.count();
    await expect(borrarTodo(db, vieja, e)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect(await db.series.count()).toBe(antes);
    for (const a of e.almacenes) expect(a.clear).not.toHaveBeenCalled();
    expect(enviados).toHaveLength(0);
  });

  it("TST-F9-007 la base recién borrada nace con la generación siguiente a la que borró y con el esquema actual", async () => {
    await cargarFixture(db);
    const anterior = await leerGeneracion(db);
    await borrarTodo(db, anterior, entorno());
    const nueva = await abrir();
    expect(await leerGeneracion(nueva)).toBe(anterior + 1);
    expect((await nueva.meta.get("esquema"))?.valor).toBe(ESQUEMA_ACTUAL);
    // Ninguna pestaña que recuerde una generación anterior (0 a `anterior`) puede escribir en la base nueva.
    for (const vieja of [0, 1, anterior]) {
      await expect(
        escribir(nueva, [nueva.perfil], { generacion: vieja }, async () => undefined),
      ).rejects.toBeInstanceOf(ErrorGeneracion);
    }
  });

  it("TST-F9-007 si otra pestaña creó la base vacía antes de que se reabra, igual queda por encima de la vieja", async () => {
    await cargarFixture(db);
    const anterior = await leerGeneracion(db);
    vi.spyOn(db, "open").mockImplementation((async () => {
      // Una pestaña ajena crea la base con la generación 0 (la de una instalación nueva) antes que esta.
      const intrusa = crearDb(nombre);
      await intrusa.open();
      intrusa.close();
      return Object.getPrototypeOf(db).open.call(db);
    }) as never);
    await borrarTodo(db, anterior, entorno());
    vi.restoreAllMocks();
    const nueva = await abrir();
    expect(await leerGeneracion(nueva)).toBeGreaterThan(anterior);
  });
});

describe("pantalla de borrar todo (REQ-F9-03)", () => {
  const montar = (alBorrar = vi.fn().mockResolvedValue(undefined), alExportar?: () => void) => {
    const alCancelar = vi.fn();
    render(createElement(BorrarTodo, { alBorrar, alCancelar, alExportar }));
    return { alBorrar, alCancelar };
  };
  const seguir = () => fireEvent.click(screen.getByRole("button", { name: "Seguir" }));

  it("TST-F9-008 con otra palabra ('borra') el botón no se habilita y no se borra nada", () => {
    const { alBorrar } = montar();
    seguir();
    const campo = screen.getByLabelText("Palabra de confirmación");
    for (const palabra of ["borra", "BORRA", "borrar", "BORRAR ", ""]) {
      fireEvent.change(campo, { target: { value: palabra } });
      expect(screen.getByRole("button", { name: "Borrar todo" })).toBeDisabled();
    }
    fireEvent.click(screen.getByRole("button", { name: "Borrar todo" }));
    expect(alBorrar).not.toHaveBeenCalled();
  });

  it("TST-F9-008 cancelar en cualquiera de los dos pasos no borra nada", () => {
    const { alBorrar, alCancelar } = montar();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    seguir();
    fireEvent.change(screen.getByLabelText("Palabra de confirmación"), { target: { value: "BORRAR" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(alCancelar).toHaveBeenCalledTimes(2);
    expect(alBorrar).not.toHaveBeenCalled();
  });

  it("TST-F9-007 escribiendo BORRAR se borra una sola vez aunque se toque varias veces, y antes se ofrece exportar", async () => {
    const alExportar = vi.fn();
    const { alBorrar } = montar(vi.fn().mockResolvedValue(undefined), alExportar);
    fireEvent.click(screen.getByRole("button", { name: "Exportar antes de borrar" }));
    expect(alExportar).toHaveBeenCalledTimes(1);
    seguir();
    fireEvent.change(screen.getByLabelText("Palabra de confirmación"), { target: { value: "BORRAR" } });
    const boton = screen.getByRole("button", { name: "Borrar todo" });
    expect(boton).toBeEnabled();
    for (let i = 0; i < 3; i++) fireEvent.click(boton);
    await vi.waitFor(() => expect(alBorrar).toHaveBeenCalledTimes(1));
  });

  it("TST-F9-007 si el borrado falla lo dice sin detalles", async () => {
    montar(vi.fn().mockRejectedValue(new Error("detalle interno")));
    seguir();
    fireEvent.change(screen.getByLabelText("Palabra de confirmación"), { target: { value: "BORRAR" } });
    fireEvent.click(screen.getByRole("button", { name: "Borrar todo" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso.textContent).not.toContain("detalle interno");
  });
});

describe("almacenamiento persistente (DES-D2-06)", () => {
  const almacen = (concede: boolean) => ({ persist: vi.fn().mockResolvedValue(concede) });

  it("TST-F9-009 si el navegador lo garantiza se guarda concedida y no hay aviso", async () => {
    const a = almacen(true);
    const r = await pedirPersistencia(db, 0, a);
    expect(r).toEqual({ concedida: true, avisoVisto: false });
    expect(await leerPersistencia(db)).toEqual(r);
    expect(debeAvisarPersistencia(r)).toBe(false);
  });

  it("TST-F9-010 si no lo garantiza (o no existe la API) se avisa una sola vez, y después no", async () => {
    for (const a of [almacen(false), undefined, { persist: vi.fn().mockRejectedValue(new Error("no")) }]) {
      const base = await abrir(`argfit-test-${crypto.randomUUID()}`);
      const r = await pedirPersistencia(base, 0, a);
      expect(r.concedida).toBe(false);
      expect(debeAvisarPersistencia(await leerPersistencia(base))).toBe(true);
      await marcarAvisoPersistenciaVisto(base, 0);
      expect(debeAvisarPersistencia(await leerPersistencia(base))).toBe(false);
      expect((await leerPersistencia(base))?.concedida).toBe(false);
    }
  });

  it("TST-F9-009 no vuelve a pedirlo si ya hay un resultado guardado", async () => {
    const a = almacen(true);
    await pedirPersistencia(db, 0, a);
    await pedirPersistencia(db, 0, a);
    expect(a.persist).toHaveBeenCalledTimes(1);
  });

  const servicios = () => ({
    exportar: vi.fn().mockResolvedValue("hecha" as const),
    preparar: prepararImportacion,
    importar: vi.fn().mockResolvedValue(undefined),
    borrar: vi.fn().mockResolvedValue(undefined),
  });

  it("TST-F9-009 'Mis datos' dice que los datos están protegidos cuando el navegador lo garantiza", () => {
    render(createElement(MisDatos, { persistencia: true, servicios: servicios(), alTerminar: vi.fn() }));
    expect(screen.getByText("Tus datos están protegidos en este dispositivo.")).toBeInTheDocument();
  });

  it("TST-F9-010 'Mis datos' lo sigue mostrando, con acceso a exportar, cuando no lo garantiza", () => {
    render(createElement(MisDatos, { persistencia: false, servicios: servicios(), alTerminar: vi.fn() }));
    expect(screen.getByRole("status")).toHaveTextContent(/puede borrar los datos/);
    expect(screen.queryByText(/protegidos en este dispositivo/)).toBeNull();
    expect(screen.getByRole("button", { name: "Exportar mis datos" })).toBeInTheDocument();
  });

  it("TST-F9-010 el aviso del inicio trae el acceso a exportar y se cierra con 'Entendido'", () => {
    const alExportar = vi.fn();
    const alEntendido = vi.fn();
    render(createElement(AvisoPersistencia, { alExportar, alEntendido }));
    fireEvent.click(screen.getByRole("button", { name: "Exportar mis datos" }));
    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
    expect([alExportar, alEntendido].map((f) => f.mock.calls.length)).toEqual([1, 1]);
  });
});

describe("recordatorio de exportar (REQ-F9-05)", () => {
  const base = { ultimaExportacion: null, primeraSesion: null, recordatorioHasta: null };

  it("TST-F9-011 con la última exportación hace 31 días se muestra; con 29 días, no; 30 días justos, sí", () => {
    expect(debeRecordarExportar({ ...base, ultimaExportacion: AHORA - 31 * DIA }, AHORA)).toBe(true);
    expect(debeRecordarExportar({ ...base, ultimaExportacion: AHORA - DIAS_PARA_RECORDAR * DIA }, AHORA)).toBe(true);
    expect(debeRecordarExportar({ ...base, ultimaExportacion: AHORA - 29 * DIA }, AHORA)).toBe(false);
  });

  it("TST-F9-011 si nunca exportó cuenta desde la primera sesión; sin sesiones ni exportaciones no hay nada que recordar", () => {
    expect(debeRecordarExportar({ ...base, primeraSesion: AHORA - 40 * DIA }, AHORA)).toBe(true);
    expect(debeRecordarExportar({ ...base, primeraSesion: AHORA - 5 * DIA }, AHORA)).toBe(false);
    expect(debeRecordarExportar(base, AHORA)).toBe(false);
    // Una exportación reciente gana sobre una primera sesión vieja.
    expect(
      debeRecordarExportar({ ...base, ultimaExportacion: AHORA - DIA, primeraSesion: AHORA - 90 * DIA }, AHORA),
    ).toBe(false);
  });

  it("TST-F9-012 un recordatorio descartado hace 3 días no se muestra; vuelve a los 7 días", () => {
    const vieja = AHORA - 60 * DIA;
    const descartadoHace3 = {
      ultimaExportacion: vieja,
      primeraSesion: null,
      recordatorioHasta: AHORA - 3 * DIA + DIAS_SIN_VOLVER * DIA,
    };
    expect(debeRecordarExportar(descartadoHace3, AHORA)).toBe(false);
    expect(debeRecordarExportar(descartadoHace3, AHORA + 4 * DIA)).toBe(true);
  });

  it("TST-F9-012 descartar con 1 toque guarda 7 días de silencio y no toca la fecha de exportación", async () => {
    await db.meta.put({ clave: "ultimaExportacion", valor: AHORA - 40 * DIA });
    expect(await leerRecordatorio(db, AHORA)).toBe(true);
    await descartarRecordatorio(db, 0, AHORA);
    expect((await db.meta.get("recordatorioExportarHasta"))?.valor).toBe(AHORA + 7 * DIA);
    expect((await db.meta.get("ultimaExportacion"))?.valor).toBe(AHORA - 40 * DIA);
    expect(await leerRecordatorio(db, AHORA + 3 * DIA)).toBe(false);
    expect(await leerRecordatorio(db, AHORA + 8 * DIA)).toBe(true);
  });

  it("TST-F9-011 la primera sesión sale de la tabla de sesiones", async () => {
    await cargarFixture(db);
    await db.meta.delete("ultimaExportacion");
    await db.meta.delete("recordatorioExportarHasta");
    expect(await leerRecordatorio(db, AHORA + 400 * DIA)).toBe(true);
  });

  it("TST-F9-011 el recordatorio se descarta con 1 toque y ofrece exportar ahora", () => {
    const alExportar = vi.fn();
    const alDescartar = vi.fn();
    render(createElement(RecordatorioExportar, { alExportar, alDescartar }));
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(alDescartar).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Exportar ahora" }));
    expect(alExportar).toHaveBeenCalledTimes(1);
  });
});
