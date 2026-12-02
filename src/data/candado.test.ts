// REQ-F5-07 · REQ-F9-02 · REQ-F9-03 · TST-F5-014 · TST-F5-015 · TST-F9-006 · TASK-D2-02 · TASK-D2-04
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  alCerrarPorOtraPestana,
  avisarCierre,
  type CanalLike,
  crearCandado,
  type EntornoCandado,
  type LocksLike,
  NOMBRE_CANDADO,
} from "./candado";

afterEach(() => {
  vi.useRealTimers();
});

/** Un "navegador" con sus pestañas: comparten los locks y los canales por nombre, como en el navegador real. */
function crearNavegador(conLocks: boolean, opciones: { liberaTardeMs?: number; contestaTardeMs?: number } = {}) {
  const tomados = new Set<string>();
  const pedidos: string[] = [];
  const canales: { nombre: string; recibir: ((m: unknown) => void) | null }[] = [];
  const locks: LocksLike = {
    request: async (nombre, pedido, callback) => {
      pedidos.push(nombre);
      if (tomados.has(nombre)) {
        // El "no" puede llegar tarde, cuando la situación ya cambió.
        if (opciones.contestaTardeMs !== undefined) await new Promise((r) => setTimeout(r, opciones.contestaTardeMs));
        if (pedido.ifAvailable === true) return callback(null);
        throw new Error("el fake solo admite ifAvailable");
      }
      tomados.add(nombre);
      try {
        return await callback({ name: nombre });
      } finally {
        // Un navegador real puede tardar en liberar el lock aunque el callback ya terminó.
        if (opciones.liberaTardeMs !== undefined) await new Promise((r) => setTimeout(r, opciones.liberaTardeMs));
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
  return { pestana, pedidos, locks };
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

describe("candado: carreras y reintentos (DES-D2-03)", () => {
  it("TST-F5-014 dos tomar() a la vez comparten un solo pedido de lock y dan lo mismo", async () => {
    const nav = crearNavegador(true);
    const a = crearCandado(nav.pestana());
    const [uno, dos] = await Promise.all([a.tomar(), a.tomar()]);
    expect([uno, dos]).toEqual([true, true]);
    expect(nav.pedidos).toHaveLength(1);
    expect(a.esDueno()).toBe(true);
  });

  it("TST-F5-014 un 'no' tardío de un tomar() en vuelo no deja a la pestaña sin candado aunque el lock sea suyo", async () => {
    const nav = crearNavegador(true, { contestaTardeMs: 30 });
    const a = crearCandado(nav.pestana());
    const b = crearCandado(nav.pestana());
    await a.tomar();
    const primero = b.tomar(); // el lock está tomado: contesta "no" a los 30 ms
    a.soltar();
    await new Promise((r) => setTimeout(r, 5)); // el navegador libera el lock
    const segundo = await b.tomar(); // el lock ya está libre
    await primero;
    await new Promise((r) => setTimeout(r, 60));
    // Coherencia: si B dice que es la dueña, el lock es suyo (A no lo consigue); si no, el lock está libre.
    const aConsigue = await a.tomar();
    expect(b.esDueno()).toBe(!aConsigue);
    expect(b.esDueno()).toBe(segundo || b.esDueno());
  });

  it("TST-F5-015 'Seguir en esta pestaña' reintenta hasta 2 s si el lock se libera después del aviso de soltado", async () => {
    const nav = crearNavegador(true, { liberaTardeMs: 150 });
    const a = crearCandado(nav.pestana());
    const b = crearCandado({ ...nav.pestana(), sueltaMs: 2000 });
    await a.tomar();
    expect(await b.tomar()).toBe(false);
    expect(await b.seguirAqui()).toBe(true); // con un solo intento tras el aviso daría false
    expect([a.esDueno(), b.esDueno()]).toEqual([false, true]);
  });

  it("TST-F5-015 'Seguir en esta pestaña' se rinde pasados 2 s si el lock sigue tomado por una pestaña colgada", async () => {
    vi.useFakeTimers();
    const nav = crearNavegador(true);
    const b = crearCandado({ ...nav.pestana(), sueltaMs: 2000 });
    // Una pestaña colgada: tiene el lock y no escucha el canal.
    void nav.locks.request(NOMBRE_CANDADO, { ifAvailable: true }, () => new Promise(() => undefined));
    await vi.advanceTimersByTimeAsync(0);
    let resultado: boolean | null = null;
    void b.seguirAqui().then((r) => {
      resultado = r;
    });
    await vi.advanceTimersByTimeAsync(1900);
    expect(resultado).toBeNull(); // sigue reintentando
    await vi.advanceTimersByTimeAsync(300);
    expect(resultado).toBe(false);
    expect(b.esDueno()).toBe(false);
  });

  it("TST-F5-014 sin Web Locks, si dos pestañas preguntan 'quién' a la vez gana la de id menor y la otra queda sin sesión", async () => {
    vi.useFakeTimers();
    const nav = crearNavegador(false);
    const chica = crearCandado({ ...nav.pestana(), idPestana: "a-1" });
    const grande = crearCandado({ ...nav.pestana(), idPestana: "b-2" });
    const t1 = grande.tomar();
    const t2 = chica.tomar();
    await vi.advanceTimersByTimeAsync(120);
    expect([await t1, await t2]).toEqual([false, true]);
    expect([chica.esDueno(), grande.esDueno()]).toEqual([true, false]);
    chica.cerrar();
    grande.cerrar();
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
