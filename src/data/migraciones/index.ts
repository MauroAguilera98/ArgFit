// REQ-F9-06 · TST-F9-013 · TST-F9-014 · TST-F9-015 · TASK-D2-06 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-059 · TST-F1-060 · TST-F1-066 · TASK-F1-08
// REQ-F9-15 · TST-F9-070 · TST-F9-071 · TASK-D2-10
// Migraciones del esquema (DES-D2-05). Cada versión nueva suma su `migrarAeN` pura y su fixture `fixtures/e<N>.json`.
import Dexie, { type Transaction } from "dexie";

/** Esquema vigente. Subirlo exige: su `migrarAeN` en `MIGRACIONES`, su `db.version(N)` en `db.ts` y su fixture. */
export const ESQUEMA_ACTUAL = 3;

/**
 * Datos de un archivo exportado: una lista de filas por tabla, con la forma de **esa** versión del esquema.
 * [SUPUESTO] Se tipa suelto porque cada `migrarAeN` recibe la forma de la versión N−1, que ya no es la del tipo actual.
 */
export type DatosPorTabla = Record<string, unknown[]>;

/** El archivo exportado (DES-D2-04). `calculado` se ignora al migrar y al importar. */
export type ArchivoDatos = {
  formato: "argfit";
  esquema: number;
  exportadoEn: string;
  versionApp: string;
  datos: DatosPorTabla;
};

/** `migrarAeN`: datos de la versión N−1 → datos de la versión N. Pura: sin Dexie, sin reloj, sin tocar la entrada. */
export type Migracion = (datos: DatosPorTabla) => DatosPorTabla;

// ---------------------------------------------------------------------------------------------------------------
// Migración 2 (DES-D2-08): codo y muñeca separadas (D113) y los campos nuevos del perfil (D114, D115).
// ---------------------------------------------------------------------------------------------------------------

/** La zona combinada del esquema 1. Mismo valor que `ZONA_CODO_MUNECA_ANTERIOR` (DES-F1-06); acá se escribe sin importar del dominio. */
const CODO_Y_MUNECA = "codo y muñeca";
const CODO_Y_MUNECA_SEPARADAS = ["codo", "muñeca"] as const;

const esRegistro = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Una lista de zonas con "codo y muñeca" en su lugar: "codo" y "muñeca" en esa misma posición, sin repetir (si alguna ya
 * estaba, queda la primera). Sin la zona combinada devuelve la misma lista: no cambia nada más.
 */
function separarZonas(lista: unknown): unknown {
  if (!Array.isArray(lista) || !lista.includes(CODO_Y_MUNECA)) return lista;
  const salida: unknown[] = [];
  for (const z of lista) {
    for (const parte of z === CODO_Y_MUNECA ? CODO_Y_MUNECA_SEPARADAS : [z]) {
      if (!salida.includes(parte)) salida.push(parte);
    }
  }
  return salida;
}

/**
 * Un chequeo de zonas `{ zona: dolor }` con la combinada reemplazada por las dos, en el mismo orden y con su mismo dolor.
 * Si una de las dos ya estaba, queda el dolor mayor (por prudencia, como `chequeoDeSesiones`). Sin la combinada, el mismo objeto.
 */
function separarChequeoMapa(chequeo: unknown): unknown {
  if (!esRegistro(chequeo) || !Object.hasOwn(chequeo, CODO_Y_MUNECA)) return chequeo;
  const salida: Record<string, unknown> = {};
  const poner = (zona: string, valor: unknown) => {
    const previo = salida[zona];
    salida[zona] =
      typeof previo === "number" && typeof valor === "number" ? Math.max(previo, valor) : (previo ?? valor);
  };
  for (const [zona, valor] of Object.entries(chequeo)) {
    if (zona === CODO_Y_MUNECA) for (const parte of CODO_Y_MUNECA_SEPARADAS) poner(parte, valor);
    else poner(zona, valor);
  }
  return salida;
}

/**
 * El chequeo de una sesión: `zona:dolor` por cada zona (`chequeoComoTexto`). La combinada pasa a `codo:dolor` y
 * `muñeca:dolor` en su lugar; si una ya estaba, queda una sola con el dolor mayor. Sin la combinada, la misma lista.
 */
function separarChequeoTexto(chequeo: unknown): unknown {
  if (!Array.isArray(chequeo) || !chequeo.some((t) => typeof t === "string" && t.split(":")[0] === CODO_Y_MUNECA)) {
    return chequeo;
  }
  const salida: unknown[] = [];
  const posicion = new Map<string, number>();
  const poner = (zona: string, dolor: string) => {
    const i = posicion.get(zona);
    if (i === undefined) {
      posicion.set(zona, salida.length);
      salida.push(`${zona}:${dolor}`);
      return;
    }
    const previo = Number(String(salida[i]).split(":")[1]);
    if (Number(dolor) > previo) salida[i] = `${zona}:${dolor}`;
  };
  for (const t of chequeo) {
    const partes = typeof t === "string" ? t.split(":") : [];
    const [zona, dolor] = partes;
    if (partes.length !== 2 || zona === undefined || dolor === undefined) {
      salida.push(t); // otro texto: se deja como estaba (la importación lo rechaza con su validador)
      continue;
    }
    if (zona === CODO_Y_MUNECA) for (const parte of CODO_Y_MUNECA_SEPARADAS) poner(parte, dolor);
    else poner(zona, dolor);
  }
  return salida;
}

/** Aplica `f` a cada fila objeto de la tabla; si ninguna cambia, devuelve la misma lista (el upgrade no la reescribe). */
function mapearFilas(filas: unknown[], f: (fila: Record<string, unknown>) => Record<string, unknown>): unknown[] {
  let cambio = false;
  const salida = filas.map((fila) => {
    if (!esRegistro(fila)) return fila;
    const nueva = f(fila);
    if (nueva !== fila) cambio = true;
    return nueva;
  });
  return cambio ? salida : filas;
}

/** Copia la fila con `campo` cambiado solo si el valor es otro; si no, la misma fila. */
const conCampo = (fila: Record<string, unknown>, campo: string, valor: unknown): Record<string, unknown> =>
  fila[campo] === valor ? fila : { ...fila, [campo]: valor };

/**
 * `migrarAe2` (DES-D2-08), pura: datos del esquema 1 → esquema 2. Separa "codo y muñeca" en el perfil, los ejercicios
 * propios, el chequeo de cada sesión y el del día de descanso; deja `series.zonaDolor` y `confirmaciones.zona` como están
 * (las lee `zonasDe`); suma al perfil `condiciones: []` y `horaEntrenamiento: ""` si faltan, sin perder ningún otro campo;
 * marca "horario" como respondida si ya estaba "dias" y pone `meta.esquema` en 2. No toca la entrada ni cambia la
 * cantidad de filas, y aplicada otra vez no cambia nada.
 */
export const migrarAe2: Migracion = (datos) => {
  const salida: DatosPorTabla = { ...datos };
  const { perfil, ejerciciosPropios, sesiones, meta } = datos;
  if (perfil !== undefined) {
    salida.perfil = mapearFilas(perfil, (p) => {
      let nuevo = conCampo(p, "zonasSensibles", separarZonas(p.zonasSensibles));
      if (!Object.hasOwn(nuevo, "condiciones")) nuevo = { ...nuevo, condiciones: [] };
      if (!Object.hasOwn(nuevo, "horaEntrenamiento")) nuevo = { ...nuevo, horaEntrenamiento: "" };
      return nuevo;
    });
  }
  if (ejerciciosPropios !== undefined) {
    salida.ejerciciosPropios = mapearFilas(ejerciciosPropios, (e) =>
      conCampo(e, "zonasCargaAlta", separarZonas(e.zonasCargaAlta)),
    );
  }
  if (sesiones !== undefined) {
    salida.sesiones = mapearFilas(sesiones, (s) => conCampo(s, "chequeoZonas", separarChequeoTexto(s.chequeoZonas)));
  }
  if (meta !== undefined) {
    const nueva = mapearFilas(meta, (f) => {
      if (f.clave === "esquema") return conCampo(f, "valor", 2);
      if (f.clave === "chequeoDescanso" && esRegistro(f.valor)) {
        const chequeo = separarChequeoMapa(f.valor.chequeo);
        return chequeo === f.valor.chequeo ? f : { ...f, valor: { ...f.valor, chequeo } };
      }
      if (f.clave === "inicio" && esRegistro(f.valor) && Array.isArray(f.valor.respondidas)) {
        const r: unknown[] = f.valor.respondidas;
        return r.includes("dias") && !r.includes("horario")
          ? { ...f, valor: { ...f.valor, respondidas: [...r, "horario"] } }
          : f;
      }
      return f;
    });
    const conEsquema = nueva.some((f) => esRegistro(f) && f.clave === "esquema");
    salida.meta = conEsquema ? nueva : [...nueva, { clave: "esquema", valor: 2 }];
  }
  return salida;
};

// ---------------------------------------------------------------------------------------------------------------
// Migración 3 (DES-D2-11, D146): datos mínimos. Sin la edad exacta del perfil ni el motivo de pausa como texto libre.
// ---------------------------------------------------------------------------------------------------------------

/** El rango de PAR-48 (18) y el tope de tipeo de F1 (100). Mismos valores que `EDAD_MIN` y `EDAD_MAX` del dominio. */
const EDAD_MIN = 18;
const EDAD_MAX = 100;
/** Los códigos de motivo de una pausa (`MOTIVOS_PAUSA` de `domain/tipos.ts`), escritos acá sin importar del dominio. */
const MOTIVOS = ["", "viaje", "lesion", "enfermedad", "otro"];
const OTRO = "otro";

/**
 * El perfil sin `edad`: con una edad entera de 18 a 100 lleva `mayorDeEdad: true`; con otra (una fila dañada) queda sin la
 * marca y la app vuelve a pedir la edad. Sin `edad`, la misma fila.
 */
function perfilSinEdad(p: Record<string, unknown>): Record<string, unknown> {
  if (!Object.hasOwn(p, "edad")) return p;
  const { edad, ...resto } = p;
  const valida = Number.isInteger(edad) && (edad as number) >= EDAD_MIN && (edad as number) <= EDAD_MAX;
  return valida ? { ...resto, mayorDeEdad: true } : resto;
}

/**
 * El motivo de una pausa como código: vacío queda vacío ("Sin motivo") y un código queda igual; cualquier otro texto pasa a
 * "otro", sin conservarlo `[SUPUESTO D146]`. Sin texto (una fila dañada), "Sin motivo".
 */
const motivoComoCodigo = (motivo: unknown): string =>
  typeof motivo !== "string" ? "" : MOTIVOS.includes(motivo) ? motivo : OTRO;

/**
 * `migrarAe3` (DES-D2-11, D146), pura: datos del esquema 2 → esquema 3. El perfil cambia `edad` por `mayorDeEdad: true`
 * (sin guardar el número) y cada pausa guarda su motivo como código; pone `meta.esquema` en 3. No toca nada más, no toca la
 * entrada ni cambia la cantidad de filas, y aplicada otra vez no cambia nada.
 */
export const migrarAe3: Migracion = (datos) => {
  const salida: DatosPorTabla = { ...datos };
  const { perfil, pausas, meta } = datos;
  if (perfil !== undefined) salida.perfil = mapearFilas(perfil, perfilSinEdad);
  if (pausas !== undefined) {
    salida.pausas = mapearFilas(pausas, (p) => conCampo(p, "motivo", motivoComoCodigo(p.motivo)));
  }
  if (meta !== undefined) {
    const nueva = mapearFilas(meta, (f) => (f.clave === "esquema" ? conCampo(f, "valor", 3) : f));
    const conEsquema = nueva.some((f) => esRegistro(f) && f.clave === "esquema");
    salida.meta = conEsquema ? nueva : [...nueva, { clave: "esquema", valor: 3 }];
  }
  return salida;
};

/** `MIGRACIONES[N]` lleva de N−1 a N. La versión 1 es el punto de partida: no tiene migración. */
export const MIGRACIONES: Readonly<Record<number, Migracion>> = { 2: migrarAe2, 3: migrarAe3 };

/** Encadena las migraciones de `desde` a `hasta` (la importación y el upgrade usan esta misma cadena). */
export function migrarHasta(
  datos: DatosPorTabla,
  desde: number,
  hasta: number = ESQUEMA_ACTUAL,
  migraciones: Readonly<Record<number, Migracion>> = MIGRACIONES,
): DatosPorTabla {
  if (desde > hasta) throw new Error("ARGFIT-D2-ESQUEMA-NUEVO");
  let actual = datos;
  for (let n = desde + 1; n <= hasta; n++) {
    const paso = migraciones[n];
    if (paso === undefined) throw new Error("ARGFIT-D2-FALTA-MIGRACION");
    actual = paso(actual);
  }
  return actual;
}

/**
 * Lee y revisa la forma de un archivo exportado (no valida cada fila: eso es de la importación, DES-D2-04).
 * Si algo está mal lanza solo `ARGFIT-D2-ARCHIVO`: ni el mensaje del parser ni el texto del archivo (datos de salud, DES-D1-05).
 */
export function leerArchivo(texto: string): ArchivoDatos {
  let crudo: unknown;
  try {
    crudo = JSON.parse(texto);
  } catch {
    throw new Error("ARGFIT-D2-ARCHIVO"); // sin `cause`: el error original puede citar un pedazo del archivo
  }
  if (typeof crudo !== "object" || crudo === null || Array.isArray(crudo)) throw new Error("ARGFIT-D2-ARCHIVO");
  const a = crudo as Record<string, unknown>;
  const datos = a.datos;
  if (
    a.formato !== "argfit" ||
    typeof a.esquema !== "number" ||
    typeof datos !== "object" ||
    datos === null ||
    Array.isArray(datos)
  ) {
    throw new Error("ARGFIT-D2-ARCHIVO");
  }
  for (const filas of Object.values(datos)) if (!Array.isArray(filas)) throw new Error("ARGFIT-D2-ARCHIVO");
  return {
    formato: "argfit",
    esquema: a.esquema,
    exportadoEn: typeof a.exportadoEn === "string" ? a.exportadoEn : "",
    versionApp: typeof a.versionApp === "string" ? a.versionApp : "",
    datos: datos as DatosPorTabla,
  };
}

/**
 * Para usar dentro de `db.version(N).stores(…).upgrade((tx) => migrarDentroDelUpgrade(tx, MIGRACIONES[N]))`.
 * Lee todas las tablas, aplica la migración y reescribe las que cambiaron. Corre dentro de la transacción
 * `versionchange`: si algo falla, IndexedDB la aborta entera y la base queda en la versión anterior (REQ-F9-06).
 */
export async function migrarDentroDelUpgrade(tx: Transaction, migracion: Migracion): Promise<void> {
  const antes: DatosPorTabla = {};
  for (const nombre of tx.storeNames) antes[nombre] = await tx.table(nombre).toArray();
  const despues = migracion(antes);
  for (const nombre of Object.keys(despues)) {
    if (!tx.storeNames.includes(nombre)) throw new Error("ARGFIT-D2-TABLA-DESCONOCIDA");
  }
  for (const nombre of tx.storeNames) {
    const filas = despues[nombre];
    if (filas === undefined || filas === antes[nombre]) continue; // sin cambios: no se reescribe
    const tabla = tx.table(nombre);
    await tabla.clear();
    await tabla.bulkAdd(filas);
  }
}

/**
 * Modo dinámico: abre la base que ya existe **sin declarar versiones**, con el esquema que tenga en disco.
 * Sirve para leer y exportar los datos tal como estaban si una migración falla (REQ-F9-06). No crea la base.
 */
export async function abrirDinamico(nombre: string): Promise<Dexie> {
  const db = new Dexie(nombre);
  await db.open();
  return db;
}

/** Lectura de todas las tablas en una sola transacción de solo lectura (foto consistente). */
export async function leerTodoDinamico(db: Dexie): Promise<DatosPorTabla> {
  return db.transaction("r", db.tables, async () => {
    const datos: DatosPorTabla = {};
    for (const tabla of db.tables) datos[tabla.name] = await tabla.toArray();
    return datos;
  });
}

export type AperturaDeBase<T extends Dexie> =
  | { estado: "ok"; db: T }
  /** Otra pestaña con la versión vieja no soltó la base: la UI pide cerrar las otras pestañas. */
  | { estado: "bloqueada"; codigo: "ARGFIT-D2-BLOQUEADA" }
  /** La base en disco es de una versión más nueva que la app (`VersionError`): hay que actualizar, no es una migración rota. */
  | { estado: "version-mas-nueva"; codigo: "ARGFIT-D2-VERSION-NUEVA" }
  | { estado: "migracion-fallida"; codigo: "ARGFIT-D2-MIGRACION"; respaldo: Dexie }
  | { estado: "ilegible"; codigo: "ARGFIT-D2-ILEGIBLE" };

const esVersionError = (e: unknown): boolean =>
  typeof e === "object" && e !== null && (e as { name?: unknown }).name === "VersionError";

/**
 * Abre la base de la app. `abrir` recibe `alBloquear`, que tiene que enganchar a `db.on("blocked", …)`: si otra pestaña
 * vieja no suelta la base, Dexie espera sin fallar, y acá se devuelve `bloqueada` en vez de quedar colgados.
 * Si la apertura falla por la migración, los datos quedaron como estaban: se abre la misma base en modo dinámico para
 * ofrecer exportarlos. Si falla por `VersionError`, es una base más nueva que la app. Solo códigos, nunca valores.
 */
export async function abrirConRespaldo<T extends Dexie>(
  abrir: (alBloquear: () => void) => Promise<T>,
  nombre: string,
): Promise<AperturaDeBase<T>> {
  let avisarBloqueo: () => void = () => undefined;
  const bloqueo = new Promise<"bloqueada">((ok) => {
    avisarBloqueo = () => ok("bloqueada");
  });
  const intento = abrir(() => avisarBloqueo());
  const primero = await Promise.race([
    intento.then(
      (db) => ({ db }) as const,
      (error: unknown) => ({ error }) as const,
    ),
    bloqueo,
  ]);
  if (primero === "bloqueada") {
    // Cuando la otra pestaña suelte la base, la apertura pendiente termina: esa conexión sobrante se cierra.
    intento.then(
      (db) => db.close(),
      () => undefined,
    );
    return { estado: "bloqueada", codigo: "ARGFIT-D2-BLOQUEADA" };
  }
  if ("db" in primero) return { estado: "ok", db: primero.db };
  if (esVersionError(primero.error)) return { estado: "version-mas-nueva", codigo: "ARGFIT-D2-VERSION-NUEVA" };
  try {
    return { estado: "migracion-fallida", codigo: "ARGFIT-D2-MIGRACION", respaldo: await abrirDinamico(nombre) };
  } catch {
    return { estado: "ilegible", codigo: "ARGFIT-D2-ILEGIBLE" };
  }
}
