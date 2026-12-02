// REQ-F5-07 · REQ-F9-02 · REQ-F9-03 · TST-F5-014 · TST-F5-015 · TST-F9-006 · TASK-D2-02 · TASK-D2-04
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  alCerrarPorOtraPestana,
  avisarCierre,
  type CanalLike,
  crearCandado,
  type EntornoCandado,
  type LocksLike,
} from "./candado";

afterEach(() => {
  vi.useRealTimers();
});

/** Un "navegador" con sus pestañas: comparten los locks y los canales por nombre, como en el navegador real. */
function crearNavegador(conLocks: boolean) {
  const tomados = new Set<string>();
  const canales: { nombre: string; recibir: ((m: unknown) => void) | null }[] = [];
  const locks: LocksLike = {
    request: async (nombre, opciones, callback) => {
      if (tomados.has(nombre)) {
        if (opciones.ifAvailable === true) return callback(null);
        throw new Error("el fake solo admite ifAvailable");
      }
      tomados.add(nombre);
      try {
        return await callback({ name: nombre });
      } finally {
        tomados.delete(nombre);
      }
    },
  };
  let contador = 0;
  const pestana = (): EntornoCandado => ({
    idPestana: `pestana-${++contador}`,
    locks: conLocks ? locks : undefined,
    esperaMs: 50,
    sueltaMs: 500,
    canal: (nombre): CanalLike => {
      const yo = { nombre, recibir: null as ((m: unknown) => void) | null };
      canales.push(yo);
      return {
        enviar: (m) => {
          for (const otro of canales) {
            if (otro !== yo && otro.nombre === nombre) queueMicrotask(() => otro.recibir?.(m));
          }
        },
        alRecibir: (aviso) => {
          yo.recibir = aviso;
        },
        cerrar: () => {
          yo.recibir = null;
        },
      };
    },
  });
  return { pestana };
}

describe("candado de la sesión (DES-D2-03)", () => {
  it("TST-F5-014 la segunda pestaña no consigue el candado y queda en solo lectura", async () => {
    const nav = crearNavegador(true);
    const a = crearCandado(nav.pestana());
    const b = crearCandado(nav.pestana());
    expect(await a.tomar()).toBe(true);
    expect(await b.tomar()).toBe(false);
    expect([a.estado(), b.estado()]).toEqual(["dueno", "otra-pestana"]);
    expect([a.esDueno(), b.esDueno()]).toEqual([true, false]);
  });

  it("TST-F5-015 'Seguir en esta pestaña': la dueña suelta, la nueva toma y hay una sola dueña", async () => {
    const nav = crearNavegador(true);
    const a = crearCandado(nav.pestana());
    const b = crearCandado(nav.pestana());
    await a.tomar();
    await b.tomar();
    expect(await b.seguirAqui()).toBe(true);
    expect(a.esDueno()).toBe(false);
    expect(b.esDueno()).toBe(true);
    // A vuelve a intentar: ahora la dueña es B.
    expect(await a.tomar()).toBe(false);
    expect([a.esDueno(), b.esDueno()].filter(Boolean)).toHaveLength(1);
  });

  it("TST-F5-014 sin Web Locks, el latido decide quién es la dueña y 'seguir' le pasa la sesión a la otra", async () => {
    vi.useFakeTimers();
    const nav = crearNavegador(false);
    const a = crearCandado(nav.pestana());
    const b = crearCandado(nav.pestana());
    const ta = a.tomar();
    await vi.advanceTimersByTimeAsync(60);
    expect(await ta).toBe(true);
    const tb = b.tomar();
    await vi.advanceTimersByTimeAsync(60);
    expect(await tb).toBe(false);
    const sb = b.seguirAqui();
    await vi.advanceTimersByTimeAsync(200);
    expect(await sb).toBe(true);
    expect([a.esDueno(), b.esDueno()]).toEqual([false, true]);
    b.cerrar();
    a.cerrar();
  });

  it("TST-F5-015 soltar avisa a las demás pestañas y cambia su estado", async () => {
    const nav = crearNavegador(true);
    const a = crearCandado(nav.pestana());
    const b = crearCandado(nav.pestana());
    await a.tomar();
    await b.tomar();
    const visto: string[] = [];
    b.alCambiar((e) => visto.push(e));
    a.soltar();
    await Promise.resolve();
    await Promise.resolve();
    expect(visto).toEqual(["libre"]);
  });
});

describe("cerrar las otras pestañas al importar o borrar (DES-D2-04)", () => {
  it("TST-F9-006 las otras pestañas cierran su conexión con autoOpen apagado y avisan", async () => {
    const nav = crearNavegador(true);
    const cerrada = vi.fn();
    const aviso = vi.fn();
    const baja = alCerrarPorOtraPestana({ close: cerrada }, aviso, nav.pestana());
    avisarCierre(nav.pestana());
    await Promise.resolve();
    await Promise.resolve();
    expect(cerrada).toHaveBeenCalledWith({ disableAutoOpen: true });
    expect(aviso).toHaveBeenCalledTimes(1);
    baja();
  });

  it("TST-F9-006 una pestaña no se cierra a sí misma con el aviso que ella mandó", async () => {
    const nav = crearNavegador(true);
    const cerrada = vi.fn();
    const yo = nav.pestana();
    alCerrarPorOtraPestana({ close: cerrada }, vi.fn(), yo);
    avisarCierre(yo); // el canal entrega también a los canales de la propia pestaña
    avisarCierre(nav.pestana());
    await Promise.resolve();
    await Promise.resolve();
    expect(cerrada).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-006 un mensaje ajeno en el canal no cierra nada", async () => {
    const nav = crearNavegador(true);
    const cerrada = vi.fn();
    alCerrarPorOtraPestana({ close: cerrada }, vi.fn(), nav.pestana());
    const otra = nav.pestana().canal("argfit-datos");
    otra.enviar({ t: "otra-cosa" });
    otra.enviar("texto");
    await Promise.resolve();
    expect(cerrada).not.toHaveBeenCalled();
  });
});
