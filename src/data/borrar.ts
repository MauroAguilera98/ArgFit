// REQ-F9-03 · TST-F9-007 · TASK-D2-05
// Borrar todo (DES-D2-04): verifica la generación, limpia `localStorage` y `sessionStorage`, avisa a las otras pestañas,
// vacía todo en una transacción con la generación siguiente, borra la base y la vuelve a abrir con esa generación (así una
// pestaña congelada que vuelve no puede escribir). El service worker no tiene datos personales: no se toca.
import { avisarCierre, type EntornoCandado } from "./candado";
import { type ArgFitDb, leerGeneracion } from "./db";
import { ErrorGeneracion, vaciarTodo } from "./escribir";

export type EntornoBorrado = Pick<EntornoCandado, "canal" | "idPestana"> & {
  /** `localStorage` y `sessionStorage`. */
  almacenes: readonly { clear: () => void }[];
  /** Cuánto se espera, después del aviso "bloqueado", a que la otra pestaña suelte la base `[SUPUESTO]`: 2 s. */
  esperaBloqueoMs?: number;
};

/**
 * `bloqueado`: otra pestaña no soltó la base y `db.delete()` queda pendiente; la app lo dice y pide cerrarla. Los datos ya
 * se vaciaron en la transacción anterior, así que no queda nada de la persona aunque el borrado final espere.
 */
export type ResultadoBorrado = { estado: "borrado" } | { estado: "bloqueado" };

/**
 * Un borrado que quedó "bloqueado": los datos ya se vaciaron, `db.delete()` dejó cerrada la conexión de esta pestaña y su
 * pedido sigue en el navegador. Se guarda ese pedido: el reintento (con la generación que la pantalla recuerda, la de antes)
 * no vuelve a vaciar, ni a limpiar, ni a pedir otro borrado; espera el pendiente.
 */
type Bloqueado = {
  anterior: number;
  siguiente: number;
  borrado: Promise<"borrada">;
  estado: "pendiente" | "listo" | "fallo";
};
const bloqueados = new WeakMap<ArgFitDb, Bloqueado>();

/** Espera `promesa` hasta `ms`; si no terminó, devuelve "bloqueado". */
async function esperar<T>(promesa: Promise<T>, ms: number): Promise<T | "bloqueado"> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const vencido = new Promise<"bloqueado">((ok) => {
    timer = setTimeout(() => ok("bloqueado"), ms);
  });
  try {
    return await Promise.race([promesa, vencido]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Reintento de un borrado bloqueado. Si el pedido sigue pendiente, se vuelve a avisar a las otras pestañas (todavía no
 * pudieron crear otra base: IndexedDB encola su apertura detrás del borrado) y se espera otro margen. Si ya se completó, no
 * se borra ni se limpia nada más, porque otra pestaña pudo haber creado y usado una base nueva: solo cuenta como borrado si
 * la base la crea esta misma apertura (nace vacía con la generación siguiente). Si ya existía, ante la duda se falla con
 * `ErrorGeneracion` sin tocarla.
 */
async function reintentar(db: ArgFitDb, previo: Bloqueado, entorno: EntornoBorrado): Promise<ResultadoBorrado> {
  if (previo.estado === "pendiente") {
    avisarCierre(entorno);
    const fin = previo.borrado.then(
      () => "listo" as const,
      () => "fallo" as const,
    );
    if ((await esperar(fin, entorno.esperaBloqueoMs ?? 2000)) === "bloqueado") return { estado: "bloqueado" };
  }
  // El pedido falló y no se sabe en qué quedó la base: se devuelve ese error (la app pide recargar) sin tocar nada.
  if (previo.estado === "fallo") await previo.borrado;
  let creadaAca = false;
  const alCrear = () => {
    creadaAca = true;
  };
  db.on("populate", alCrear);
  try {
    await db.open();
  } finally {
    db.on("populate").unsubscribe(alCrear);
  }
  // La base no es la que dejó este borrado: se falla y se sigue recordando el bloqueo, así otro toque con la misma
  // generación vieja tampoco la borra aunque la de la base nueva llegue a coincidir. La salida es recargar.
  if (!creadaAca || (await leerGeneracion(db)) !== previo.siguiente) throw new ErrorGeneracion();
  bloqueados.delete(db);
  return { estado: "borrado" };
}

export async function borrarTodo(db: ArgFitDb, generacion: number, entorno: EntornoBorrado): Promise<ResultadoBorrado> {
  const previo = bloqueados.get(db);
  if (previo !== undefined && previo.anterior === generacion) return reintentar(db, previo, entorno);
  // Una pestaña congelada (generación vieja) no borra nada: falla antes de tocar cualquier cosa.
  if ((await leerGeneracion(db)) !== generacion) throw new ErrorGeneracion();
  // El almacenamiento del navegador se limpia primero: ya sea que el borrado se bloquee o falle, no queda nada nuestro ahí.
  for (const almacen of entorno.almacenes) almacen.clear();
  avisarCierre(entorno);
  const siguiente = await vaciarTodo(db, generacion);
  // La base nueva nace con la generación siguiente: la que una pestaña vieja recuerda no puede volver a coincidir.
  db.generacionAlCrear = siguiente;
  let avisarBloqueo: () => void = () => undefined;
  const bloqueo = new Promise<"bloqueado">((ok) => {
    avisarBloqueo = () => ok("bloqueado");
  });
  db.on("blocked", avisarBloqueo);
  try {
    const borrado = db.delete().then(() => "borrada" as const);
    // Si queda pendiente y falla más tarde, no es un error sin atender: el reintento lo ve.
    borrado.catch(() => undefined);
    if ((await Promise.race([borrado, bloqueo])) === "bloqueado") {
      // El aviso salta apenas hay otra conexión abierta, aunque esté por cerrarse (recibe nuestro aviso un instante
      // después): se le da un margen antes de rendirse.
      // [SUPUESTO] Si sigue bloqueado, el pedido de borrado queda pendiente en el navegador y se completa cuando la otra
      // pestaña suelte la base; IndexedDB no permite cancelarlo.
      if ((await esperar(borrado, entorno.esperaBloqueoMs ?? 2000)) === "bloqueado") {
        const pendiente: Bloqueado = { anterior: generacion, siguiente, borrado, estado: "pendiente" };
        borrado.then(
          () => {
            pendiente.estado = "listo";
          },
          () => {
            pendiente.estado = "fallo";
          },
        );
        bloqueados.set(db, pendiente);
        return { estado: "bloqueado" };
      }
    }
  } finally {
    db.on("blocked").unsubscribe(avisarBloqueo);
  }
  await db.open();
  // Si otra pestaña creó la base vacía antes (con la generación de una instalación nueva), se la sube por encima.
  const creada = await leerGeneracion(db);
  if (creada < siguiente) await vaciarTodo(db, creada, siguiente);
  return { estado: "borrado" };
}
