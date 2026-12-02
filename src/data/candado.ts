// REQ-F5-07 · REQ-F9-02 · REQ-F9-03 · TST-F5-014 · TST-F5-015 · TST-F9-006 · TASK-D2-02 · TASK-D2-04
// Dos pestañas (DES-D2-03): el candado `argfit-sesion` con Web Locks, "Seguir en esta pestaña" por BroadcastChannel,
// el latido cuando no hay Web Locks, y el aviso de cierre a las otras pestañas al importar o borrar todo (DES-D2-04).
// Todo el entorno del navegador entra como argumento: así se prueba sin navegador y sin reloj real.

export const NOMBRE_CANDADO = "argfit-sesion";
/**
 * Lock corto que serializa las escrituras de series entre pestañas. Es OTRO nombre que el de propiedad: ese lo tiene la
 * dueña todo el tiempo que dura la sesión, y pedirlo para escribir sería un deadlock `[SUPUESTO]`.
 */
export const NOMBRE_LOCK_ESCRITURA = "argfit-escritura";
export const CANAL_SESION = "argfit-sesion";
export const CANAL_DATOS = "argfit-datos";

/** Lo mínimo que se usa de un `BroadcastChannel`. */
export type CanalLike = {
  enviar: (mensaje: unknown) => void;
  alRecibir: (aviso: (mensaje: unknown) => void) => void;
  cerrar: () => void;
};

/** Lo mínimo que se usa de `navigator.locks`. */
export type LocksLike = {
  request: (
    nombre: string,
    opciones: { mode?: "exclusive"; ifAvailable?: boolean },
    callback: (lock: unknown) => Promise<unknown> | unknown,
  ) => Promise<unknown>;
};

export type EntornoCandado = {
  /** Sin Web Locks (navegadores viejos) se usa el latido. */
  locks?: LocksLike | undefined;
  canal: (nombre: string) => CanalLike;
  /** Latido de la dueña sin Web Locks: cada 2 s `[SUPUESTO]` (DES-D2-03). */
  latidoMs?: number;
  /** Cuánto espera una pestaña a que alguien conteste "quién tiene la sesión" antes de tomarla `[SUPUESTO]`. */
  esperaMs?: number;
  /** Cuánto espera "Seguir en esta pestaña" a que la dueña suelte `[SUPUESTO]`. */
  sueltaMs?: number;
  /**
   * Identifica a esta pestaña en el aviso de cierre: un `BroadcastChannel` entrega el mensaje a todos los canales del mismo
   * nombre del origen, también a los de la propia pestaña, que no debe cerrarse a sí misma.
   */
  idPestana?: string;
};

/** Cada cuánto reintenta "Seguir en esta pestaña" mientras espera que la dueña suelte `[SUPUESTO]`. */
const PASO_REINTENTO_MS = 50;

const ID_PESTANA = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function entornoDelNavegador(): EntornoCandado {
  const tiene = typeof navigator !== "undefined" && "locks" in navigator && navigator.locks !== undefined;
  return {
    idPestana: ID_PESTANA,
    locks: tiene ? (navigator.locks as unknown as LocksLike) : undefined,
    canal: (nombre) => {
      const c = new BroadcastChannel(nombre);
      return {
        enviar: (m) => c.postMessage(m),
        alRecibir: (aviso) => {
          c.onmessage = (e: MessageEvent) => aviso(e.data);
        },
        cerrar: () => c.close(),
      };
    },
  };
}

export type EstadoCandado = "libre" | "dueno" | "otra-pestana";

/** La pestaña intentó registrar sin ser la dueña de la sesión: no se guardó nada (REQ-F5-07). */
export class ErrorCandado extends Error {
  readonly codigo = "ARGFIT-D2-OTRA-PESTANA" as const;
  constructor() {
    super("ARGFIT-D2-OTRA-PESTANA");
    this.name = "ErrorCandado";
  }
}

export type Candado = {
  /** Intenta ser la pestaña que registra. `true` si lo es. */
  tomar: () => Promise<boolean>;
  /** "Seguir en esta pestaña": pide a la dueña que suelte y toma el candado. */
  seguirAqui: () => Promise<boolean>;
  soltar: () => void;
  esDueno: () => boolean;
  estado: () => EstadoCandado;
  alCambiar: (aviso: (estado: EstadoCandado) => void) => () => void;
  cerrar: () => void;
};

/** `de` es el id de la pestaña que lo manda: con él se desempata un "quién" simultáneo sin Web Locks. */
type Mensaje = { t: "seguir" | "soltado" | "quien" | "latido"; de?: string };
const esMensaje = (m: unknown): m is Mensaje =>
  typeof m === "object" &&
  m !== null &&
  ["seguir", "soltado", "quien", "latido"].includes(String((m as { t?: unknown }).t));

export function crearCandado(entorno: EntornoCandado): Candado {
  const { locks } = entorno;
  const latidoMs = entorno.latidoMs ?? 2000;
  const esperaMs = entorno.esperaMs ?? 200;
  const sueltaMs = entorno.sueltaMs ?? 2000;
  const canal = entorno.canal(CANAL_SESION);
  const miId = entorno.idPestana ?? ID_PESTANA;
  let actual: EstadoCandado = "libre";
  let dueno = false;
  /** El `tomar()` que está en vuelo: los que llegan mientras tanto comparten su resultado. */
  let enVuelo: Promise<boolean> | null = null;
  let preguntando = false;
  let liberarLock: (() => void) | null = null;
  let latido: ReturnType<typeof setInterval> | null = null;
  let alguienVivo = false;
  const oyentes = new Set<(e: EstadoCandado) => void>();
  const esperas = new Set<{ tipo: Mensaje["t"]; resolver: () => void }>();

  const cambiar = (e: EstadoCandado) => {
    if (e === actual) return;
    actual = e;
    for (const o of oyentes) o(e);
  };

  const soltar = () => {
    if (!dueno) return;
    dueno = false;
    liberarLock?.();
    liberarLock = null;
    if (latido !== null) clearInterval(latido);
    latido = null;
    cambiar("libre");
    canal.enviar({ t: "soltado", de: miId } satisfies Mensaje);
  };

  canal.alRecibir((m) => {
    if (!esMensaje(m)) return;
    if (m.t === "seguir") soltar();
    else if (m.t === "quien" && dueno) canal.enviar({ t: "latido", de: miId } satisfies Mensaje);
    else if (m.t === "quien" && preguntando && typeof m.de === "string" && m.de < miId)
      alguienVivo = true; // empate: gana el id menor
    else if (m.t === "latido") alguienVivo = true;
    else if (m.t === "soltado" && actual === "otra-pestana") cambiar("libre");
    for (const e of [...esperas]) {
      if (e.tipo === m.t) {
        esperas.delete(e);
        e.resolver();
      }
    }
  });

  const esperar = (tipo: Mensaje["t"], ms: number): Promise<boolean> =>
    new Promise((resolver) => {
      const espera = {
        tipo,
        resolver: () => {
          clearTimeout(timer);
          resolver(true);
        },
      };
      const timer = setTimeout(() => {
        esperas.delete(espera);
        resolver(false);
      }, ms);
      esperas.add(espera);
    });

  const tomarConLocks = (l: LocksLike): Promise<boolean> =>
    new Promise<boolean>((resolver) => {
      l.request(NOMBRE_CANDADO, { mode: "exclusive", ifAvailable: true }, (lock) => {
        if (lock === null || lock === undefined) {
          resolver(false);
          return undefined;
        }
        resolver(true);
        return new Promise<void>((libre) => {
          liberarLock = libre;
        });
      }).catch(() => resolver(false));
    });

  const tomarPorLatido = async (): Promise<boolean> => {
    alguienVivo = false;
    preguntando = true;
    canal.enviar({ t: "quien", de: miId } satisfies Mensaje);
    try {
      await esperar("latido", esperaMs);
    } finally {
      preguntando = false;
    }
    if (alguienVivo) return false;
    latido = setInterval(() => canal.enviar({ t: "latido", de: miId } satisfies Mensaje), latidoMs);
    return true;
  };

  const intentar = async (): Promise<boolean> => {
    const ok = locks !== undefined ? await tomarConLocks(locks) : await tomarPorLatido();
    // Un "no" que llega tarde no le quita el candado a quien ya lo tiene; un "sí" siempre cuenta.
    if (ok) dueno = true;
    cambiar(dueno ? "dueno" : "otra-pestana");
    return dueno;
  };

  const tomar = (): Promise<boolean> => {
    if (dueno) return Promise.resolve(true);
    enVuelo ??= intentar().finally(() => {
      enVuelo = null;
    });
    return enVuelo;
  };

  return {
    tomar,
    async seguirAqui() {
      if (await tomar()) return true;
      const limite = Date.now() + sueltaMs;
      canal.enviar({ t: "seguir", de: miId } satisfies Mensaje);
      // La dueña avisa "soltado" y el navegador libera el lock un instante después: se reintenta hasta `sueltaMs` (2 s).
      while (Date.now() < limite) {
        await esperar("soltado", Math.min(PASO_REINTENTO_MS, Math.max(1, limite - Date.now())));
        if (await tomar()) return true;
      }
      return false;
    },
    soltar,
    esDueno: () => dueno,
    estado: () => actual,
    alCambiar(aviso) {
      oyentes.add(aviso);
      return () => oyentes.delete(aviso);
    },
    cerrar() {
      soltar();
      canal.cerrar();
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Importar o borrar todo (DES-D2-04): las otras pestañas cierran su conexión y piden recargar.
// ---------------------------------------------------------------------------------------------------------------

export type ConexionCerrable = { close: (opciones?: { disableAutoOpen: boolean }) => void };

/** Antes de tocar la base, la pestaña que importa o borra avisa a las demás. */
export function avisarCierre(entorno: Pick<EntornoCandado, "canal" | "idPestana">): void {
  const canal = entorno.canal(CANAL_DATOS);
  canal.enviar({ t: "cerrar", de: entorno.idPestana ?? ID_PESTANA });
  canal.cerrar();
}

/**
 * Esta pestaña escucha el aviso: cierra su conexión con `autoOpen` apagado (así una escritura tardía no puede recrear la
 * base) y avisa a la UI para que pida recargar. Devuelve la función que deja de escuchar.
 */
export function alCerrarPorOtraPestana(
  db: ConexionCerrable,
  aviso: () => void,
  entorno: Pick<EntornoCandado, "canal" | "idPestana">,
): () => void {
  const canal = entorno.canal(CANAL_DATOS);
  const mio = entorno.idPestana ?? ID_PESTANA;
  canal.alRecibir((m) => {
    if (typeof m !== "object" || m === null || (m as { t?: unknown }).t !== "cerrar") return;
    if ((m as { de?: unknown }).de === mio) return; // el aviso que mandó esta misma pestaña
    db.close({ disableAutoOpen: true });
    aviso();
  });
  return () => canal.cerrar();
}
