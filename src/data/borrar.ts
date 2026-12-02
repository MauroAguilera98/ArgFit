// REQ-F9-03 · TST-F9-007 · TASK-D2-05
// Borrar todo (DES-D2-04): avisa a las otras pestañas, borra la base entera, vuelve a abrirla vacía con una generación
// nueva (así una pestaña congelada que vuelve no puede escribir) y limpia `localStorage` y `sessionStorage`.
// El service worker no tiene datos personales (solo el precache): no se toca.
import { avisarCierre, type EntornoCandado } from "./candado";
import { type ArgFitDb, leerGeneracion } from "./db";
import { escribir } from "./escribir";

export type EntornoBorrado = Pick<EntornoCandado, "canal"> & {
  /** `localStorage` y `sessionStorage`. */
  almacenes: readonly { clear: () => void }[];
};

/** `bloqueado`: otra pestaña no soltó la base; la app lo dice y pide cerrarla. No se sigue a medias. */
export type ResultadoBorrado = { estado: "borrado" } | { estado: "bloqueado" };

export async function borrarTodo(db: ArgFitDb, generacion: number, entorno: EntornoBorrado): Promise<ResultadoBorrado> {
  const anterior = Math.max(generacion, await leerGeneracion(db));
  avisarCierre(entorno);
  let avisarBloqueo: () => void = () => undefined;
  const bloqueo = new Promise<"bloqueado">((ok) => {
    avisarBloqueo = () => ok("bloqueado");
  });
  db.on("blocked", avisarBloqueo);
  try {
    const primero = await Promise.race([db.delete().then(() => "borrada" as const), bloqueo]);
    // [SUPUESTO] Si quedó bloqueado, el pedido de borrado sigue pendiente en el navegador y se completa cuando la otra
    // pestaña suelte la base; IndexedDB no permite cancelarlo.
    if (primero === "bloqueado") return { estado: "bloqueado" };
  } finally {
    db.on("blocked").unsubscribe(avisarBloqueo);
  }
  // La base nueva arranca en generación 0: se sube por encima de la anterior, así ninguna pestaña vieja la reconoce.
  await db.open();
  await escribir(db, [], { generacion: await leerGeneracion(db), reemplazaMeta: true }, async () => {
    await db.meta.put({ clave: "generacion", valor: anterior + 1 });
  });
  for (const almacen of entorno.almacenes) almacen.clear();
  return { estado: "borrado" };
}
