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

export async function borrarTodo(db: ArgFitDb, generacion: number, entorno: EntornoBorrado): Promise<ResultadoBorrado> {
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
    const primero = await Promise.race([borrado, bloqueo]);
    if (primero === "bloqueado") {
      // El aviso salta apenas hay otra conexión abierta, aunque esté por cerrarse (recibe nuestro aviso un instante
      // después): se le da un margen antes de rendirse.
      let timer: ReturnType<typeof setTimeout> | undefined;
      const vencido = new Promise<"bloqueado">((ok) => {
        timer = setTimeout(() => ok("bloqueado"), entorno.esperaBloqueoMs ?? 2000);
      });
      const segundo = await Promise.race([borrado, vencido]);
      clearTimeout(timer);
      // [SUPUESTO] Si sigue bloqueado, el pedido de borrado queda pendiente en el navegador y se completa cuando la otra
      // pestaña suelte la base; IndexedDB no permite cancelarlo.
      if (segundo === "bloqueado") return { estado: "bloqueado" };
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
