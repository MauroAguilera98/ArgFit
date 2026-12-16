// REQ-F9-04 · TST-F9-064 · TST-F9-065 · TST-F9-066 · TASK-D2-09 · DES-D2-06
// Volver a pedir que el navegador no borre los datos (auditoría A5): al abrir la app cada 24 h como mucho y al terminar
// una sesión si no se concedió, y al abrir si se perdió lo concedido, sin repetir el aviso ya visto.
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "./baseDePrueba";
import {
  type AlmacenamientoNavegador,
  debeAvisarPersistencia,
  type EstadoPersistencia,
  HORAS_ENTRE_PEDIDOS,
  leerPersistencia,
  marcarAvisoPersistenciaVisto,
  pedirPersistencia,
  pedirPersistenciaAlTerminar,
} from "./persistencia";

const HORA = 3_600_000;
const AHORA = new Date(2026, 11, 16, 10, 0).getTime();

let base: BaseDePrueba;
beforeEach(async () => {
  base = await abrirBaseDePrueba();
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await cerrarBaseDePrueba(base);
});

/** Un navegador que responde `persist()` con `concede` (en orden si es una lista) y `persisted()` con `sigue`. */
function navegador(concede: boolean | boolean[], sigue?: boolean) {
  const respuestas = Array.isArray(concede) ? [...concede] : null;
  const persist = vi.fn(async () => (respuestas === null ? (concede as boolean) : (respuestas.shift() ?? false)));
  const persisted = vi.fn(async () => sigue === true);
  const a: AlmacenamientoNavegador = sigue === undefined ? { persist } : { persist, persisted };
  return { a, persist, persisted };
}
const guardar = (valor: EstadoPersistencia) => base.db.meta.put({ clave: "persistencia", valor });
const pedir = (a: AlmacenamientoNavegador | undefined, ahora: number, momento: "abrir" | "sesion" = "abrir") =>
  pedirPersistencia(base.db, base.generacion, a, ahora, momento);

describe("volver a pedir el almacenamiento persistente (REQ-F9-04, TASK-D2-09)", () => {
  it("TST-F9-064 negado hace más de 24 h y con el aviso visto: al abrir se vuelve a pedir; si se concede, protegido y sin aviso", async () => {
    await guardar({ concedida: false, avisoVisto: true, pedidoEn: AHORA - 25 * HORA });
    const { a, persist } = navegador(true);
    const r = await pedir(a, AHORA);
    expect(persist).toHaveBeenCalledTimes(1);
    expect(r).toEqual({ concedida: true, avisoVisto: true, pedidoEn: AHORA });
    expect(await leerPersistencia(base.db)).toEqual(r);
    // "Mis datos" lee `concedida` (protegido) y el aviso del inicio no vuelve.
    expect(debeAvisarPersistencia(await leerPersistencia(base.db))).toBe(false);
    // Ya concedido (sin `persisted()` para dudar), no se vuelve a pedir.
    await pedir(a, AHORA + 48 * HORA);
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-064 lo guardado antes de TASK-D2-09 (sin hora del pedido) y negado: la próxima apertura lo vuelve a pedir", async () => {
    await guardar({ concedida: false, avisoVisto: true });
    const { a, persist } = navegador(false);
    const r = await pedir(a, AHORA);
    expect(persist).toHaveBeenCalledTimes(1);
    expect(r).toEqual({ concedida: false, avisoVisto: true, pedidoEn: AHORA });
    expect(debeAvisarPersistencia(r)).toBe(false);
  });

  it("TST-F9-064 al terminar una sesión se vuelve a pedir aunque el último pedido sea de hace 1 hora", async () => {
    await guardar({ concedida: false, avisoVisto: true, pedidoEn: AHORA - HORA });
    const { a, persist } = navegador(true);
    const r = await pedir(a, AHORA, "sesion");
    expect(persist).toHaveBeenCalledTimes(1);
    expect(r.concedida).toBe(true);
    expect(await leerPersistencia(base.db)).toEqual({ concedida: true, avisoVisto: true, pedidoEn: AHORA });
  });

  it("TST-F9-064 el pedido al terminar usa el almacenamiento del navegador y no falla sin él", async () => {
    await guardar({ concedida: false, avisoVisto: true, pedidoEn: AHORA - HORA });
    const { a, persist } = navegador(true);
    vi.stubGlobal("navigator", { ...navigator, storage: a });
    pedirPersistenciaAlTerminar(base.db, base.generacion);
    await vi.waitFor(async () => expect((await leerPersistencia(base.db))?.concedida).toBe(true));
    expect(persist).toHaveBeenCalledTimes(1);
    // Con la generación vieja (otra pestaña importó) no se guarda nada y no tira.
    vi.stubGlobal("navigator", { ...navigator, storage: undefined });
    expect(() => pedirPersistenciaAlTerminar(base.db, base.generacion + 1)).not.toThrow();
  });

  it("TST-F9-065 negado hace menos de 24 h: al abrir no se vuelve a pedir y el aviso visto no vuelve", async () => {
    await guardar({ concedida: false, avisoVisto: true, pedidoEn: AHORA - 25 * HORA });
    const { a, persist } = navegador([false, false, false]);
    // Se pide a las 25 h y el navegador lo sigue negando.
    expect((await pedir(a, AHORA)).concedida).toBe(false);
    expect(persist).toHaveBeenCalledTimes(1);
    // Una hora después, y hasta 1 ms antes de las 24 h, no se pide de nuevo.
    for (const despues of [HORA, HORAS_ENTRE_PEDIDOS * HORA - 1]) {
      const r = await pedir(a, AHORA + despues);
      expect(r).toEqual({ concedida: false, avisoVisto: true, pedidoEn: AHORA });
      expect(debeAvisarPersistencia(r)).toBe(false);
    }
    expect(persist).toHaveBeenCalledTimes(1);
    // A las 24 h justas, sí; el aviso sigue visto.
    const r = await pedir(a, AHORA + HORAS_ENTRE_PEDIDOS * HORA);
    expect(persist).toHaveBeenCalledTimes(2);
    expect(r).toEqual({ concedida: false, avisoVisto: true, pedidoEn: AHORA + HORAS_ENTRE_PEDIDOS * HORA });
    expect(debeAvisarPersistencia(r)).toBe(false);
  });

  it("TST-F9-065 sin la API no se vuelve a escribir nada, y un reloj atrasado no deja el pedido trabado", async () => {
    const previo = { concedida: false, avisoVisto: true, pedidoEn: AHORA };
    await guardar(previo);
    expect(await pedir(undefined, AHORA + 48 * HORA)).toEqual(previo);
    expect(await leerPersistencia(base.db)).toEqual(previo);
    // El reloj quedó un día antes del último pedido: se vuelve a pedir (si no, no se pediría por 2 días).
    const { a, persist } = navegador(false);
    await pedir(a, AHORA - 24 * HORA);
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-066 concedido y perdido: al abrir se vuelve a pedir sin esperar 24 h; si se niega, el aviso sale 1 vez", async () => {
    await guardar({ concedida: true, avisoVisto: false, pedidoEn: AHORA - HORA });
    const { a, persist, persisted } = navegador(false, false);
    const r = await pedir(a, AHORA);
    expect(persisted).toHaveBeenCalled();
    expect(persist).toHaveBeenCalledTimes(1);
    expect(r).toEqual({ concedida: false, avisoVisto: false, pedidoEn: AHORA });
    // "Mis datos" lo muestra (no concedida) y el inicio lo avisa una vez.
    expect(debeAvisarPersistencia(r)).toBe(true);
    await marcarAvisoPersistenciaVisto(base.db, base.generacion);
    expect(await leerPersistencia(base.db)).toEqual({ concedida: false, avisoVisto: true, pedidoEn: AHORA });
    expect(debeAvisarPersistencia(await pedir(a, AHORA + HORA))).toBe(false);
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-066 concedido y el navegador lo sigue garantizando (o no se puede saber): no se pide", async () => {
    const previo = { concedida: true, avisoVisto: false, pedidoEn: AHORA - HORA };
    await guardar(previo);
    const sigue = navegador(true, true);
    expect(await pedir(sigue.a, AHORA)).toEqual(previo);
    expect(sigue.persist).not.toHaveBeenCalled();
    const falla = { persist: vi.fn(async () => true), persisted: vi.fn(async () => Promise.reject(new Error("x"))) };
    expect(await pedir(falla, AHORA)).toEqual(previo);
    expect(falla.persist).not.toHaveBeenCalled();
    expect(await leerPersistencia(base.db)).toEqual(previo);
  });
});
