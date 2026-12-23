// REQ-F2-14 · REQ-F2-18 · TST-F2-035 · TST-F2-036 · TST-F2-037 · TST-F2-052 · TST-F2-054 · TST-F2-058 · TST-F2-059 · TASK-D4-27 · TASK-D4-59 · TASK-D4-65 · TASK-D4-80 · DES-D4-27 · DES-D4-42
// Las ilustraciones nuevas que se descargan aparte (D135) viven en una caché propia del navegador. Se bajan solo cuando la persona
// lo pide, todas juntas (la operación entra completa o no entra), y la ficha y las tarjetas las leen de esa caché, nunca de la red.
// No se guarda ninguna marca: "descargadas" es que todas las direcciones del catálogo estén en la caché.
import { useEffect, useState } from "react";
import { esAparte, RUTAS_APARTE, rutaAparte } from "../../catalogo/ilustracionesAparte";

export const CACHE_ILUSTRACIONES = "argfit-ilustraciones";

const almacen = (): CacheStorage | undefined => (typeof caches === "undefined" ? undefined : caches);

/** Direcciones del catálogo que todavía no están en el dispositivo; `undefined` si el navegador no tiene caché. */
export async function rutasFaltantes(): Promise<readonly string[] | undefined> {
  const cs = almacen();
  if (cs === undefined) return undefined;
  const cache = await cs.open(CACHE_ILUSTRACIONES);
  const guardadas = new Set((await cache.keys()).map((pedido) => new URL(pedido.url).pathname));
  return RUTAS_APARTE.filter((ruta) => !guardadas.has(ruta));
}

// Las ilustraciones ya leídas, como direcciones locales (`blob:`). Solo se recuerdan las que están completas.
const leidas = new Map<string, string>();
const oyentes = new Set<() => void>();

/** Baja las que faltan. Si una sola falla, no queda ninguna de esta tanda y la promesa se rechaza. */
export async function descargarIlustraciones(): Promise<void> {
  const cs = almacen();
  const faltan = await rutasFaltantes();
  if (cs === undefined || faltan === undefined) throw new Error("ARGFIT-D4-SIN-CACHE");
  const cache = await cs.open(CACHE_ILUSTRACIONES);
  if (faltan.length > 0) await cache.addAll([...faltan]);
  // Ya entró todo: se borran las direcciones que el catálogo ya no tiene (el paquete anterior, por ejemplo).
  // Si el borrado falla no se avisa como error: lo nuevo ya está guardado y lo viejo solo ocupa lugar.
  const vigentes = new Set(RUTAS_APARTE);
  try {
    for (const pedido of await cache.keys())
      if (!vigentes.has(new URL(pedido.url).pathname)) await cache.delete(pedido);
  } catch {
    // sin limpieza esta vez
  }
  // Ya se sabe que hay descarga: las tarjetas no vuelven a mirar la caché para enterarse.
  hayDescarga = true;
  comprobacion = Promise.resolve(true);
  for (const avisar of oyentes) avisar();
}

/** La ilustración descargada de un ejercicio, leída de la caché como dirección local (`blob:`). Si no es una imagen, nada. */
export function ilustracionAparteDe(id: string): Promise<string | undefined> {
  // Una sola lectura por ejercicio aunque la pidan la ficha y la tarjeta a la vez: así no se crean direcciones de más.
  const enCurso = leyendo.get(id);
  if (enCurso !== undefined) return enCurso;
  const lectura = leer(id).finally(() => leyendo.delete(id));
  leyendo.set(id, lectura);
  return lectura;
}

const leyendo = new Map<string, Promise<string | undefined>>();
// Solo se acepta una imagen WebP: si el servidor contestó otra cosa (una página, por ejemplo), no se muestra (TST-F2-054).
const esImagenWebp = (archivo: Blob) => (archivo.type.split(";")[0] ?? "").trim().toLowerCase() === "image/webp";

async function leer(id: string): Promise<string | undefined> {
  const cs = almacen();
  if (cs === undefined || !esAparte(id)) return undefined;
  const lista = leidas.get(id);
  if (lista !== undefined) return lista;
  const cache = await cs.open(CACHE_ILUSTRACIONES);
  const guardada = await cache.match(rutaAparte(id));
  if (guardada === undefined) return undefined;
  const archivo = await guardada.blob();
  if (!esImagenWebp(archivo)) return undefined;
  const url = URL.createObjectURL(archivo);
  leidas.set(id, url);
  return url;
}

type Lectura = { url: string | undefined; leyendo: boolean };

// Sin caché en el navegador no hay nada que esperar.
const lecturaInicial = (id: string | undefined): Lectura =>
  id === undefined || !esAparte(id) || almacen() === undefined
    ? { url: undefined, leyendo: false }
    : { url: leidas.get(id), leyendo: !leidas.has(id) };

/**
 * La ilustración descargada de `id` (`url`, o `undefined` mientras no esté) y si todavía se está leyendo la caché: así la ficha
 * no muestra un instante el dibujo de antes y lo cambia por la nueva. Se actualiza sola cuando termina una descarga.
 */
export function useIlustracionAparte(id: string | undefined): Lectura {
  const [lectura, setLectura] = useState<Lectura>(() => lecturaInicial(id));
  useEffect(() => {
    // Al cambiar de ejercicio no queda a la vista la imagen del anterior.
    setLectura(lecturaInicial(id));
    if (id === undefined || !esAparte(id)) return;
    let vigente = true;
    const leer = () => {
      ilustracionAparteDe(id).then(
        (url) => {
          if (vigente) setLectura({ url, leyendo: false });
        },
        () => {
          // sin caché disponible: queda sin ilustración descargada
          if (vigente) setLectura({ url: undefined, leyendo: false });
        },
      );
    };
    leer();
    oyentes.add(leer);
    return () => {
      vigente = false;
      oyentes.delete(leer);
    };
  }, [id]);
  return lectura;
}

/** El peso para el recuadro: en KB hasta 999 y en MB con un decimal y coma desde 1.000 KB (1 MB = 1.024 KB). */
export function pesoLegible(kb: number): string {
  return kb < 1000 ? `${kb} KB` : `${(kb / 1024).toFixed(1).replace(".", ",")} MB`;
}

// ¿Hay ilustraciones descargadas? Se mira una sola vez para todas las tarjetas de la Biblioteca (sin abrir los 243 archivos) y
// se vuelve a mirar cuando la Biblioteca se abre de nuevo. No se guarda ninguna marca: sale de `rutasFaltantes`. Alcanza con
// que haya alguna: si faltan unas pocas (una rehecha o un ejercicio nuevo), las demás se siguen viendo (TASK-D4-85).
let hayDescarga: boolean | undefined;
let comprobacion: Promise<boolean> | undefined;
let tarjetasVivas = 0;

function comprobarDescarga(): Promise<boolean> {
  if (comprobacion !== undefined) return comprobacion;
  const propia: Promise<boolean> = rutasFaltantes()
    .then(
      (faltan) => faltan !== undefined && faltan.length < RUTAS_APARTE.length,
      () => false,
    )
    .then((hay) => {
      // Si mientras tanto terminó una descarga, vale lo que ella ya dejó dicho.
      if (comprobacion === propia) hayDescarga = hay;
      return hay;
    });
  comprobacion = propia;
  return propia;
}

export type EstadoTarjeta = "comprobando" | "leyendo" | "listo";
type LecturaTarjeta = { url: string | undefined; estado: EstadoTarjeta };

/**
 * La ilustración descargada para la tarjeta de `id`. Solo lee su archivo de la caché cuando `visible` (la tarjeta está por
 * entrar en pantalla) y hay algo descargado. Estados: `comprobando` (todavía no se sabe si hay descarga), `leyendo` (hay
 * descarga y se está leyendo: la tarjeta deja el recuadro claro, sin el dibujo de antes) y `listo` (con `url`, o sin ella si
 * no hay descarga o el archivo no sirve: queda el dibujo de siempre).
 */
export function useIlustracionTarjeta(id: string, visible: boolean): LecturaTarjeta {
  const aplica = esAparte(id) && almacen() !== undefined;
  const [hay, setHay] = useState<boolean | undefined>(() => (aplica ? hayDescarga : false));
  const [leida, setLeida] = useState<{ id: string; url: string | undefined } | undefined>(undefined);
  // Cuenta las descargas terminadas con la tarjeta a la vista: una que faltaba se vuelve a leer (TASK-D4-85).
  const [descargas, setDescargas] = useState(0);
  useEffect(() => {
    if (!aplica) return;
    let vigente = true;
    tarjetasVivas += 1;
    const alComprobar = () => {
      if (vigente) setHay(hayDescarga);
    };
    const alTerminarDescarga = () => {
      alComprobar();
      if (vigente) setDescargas((n) => n + 1);
    };
    oyentes.add(alTerminarDescarga);
    comprobarDescarga().then(alComprobar);
    return () => {
      vigente = false;
      oyentes.delete(alTerminarDescarga);
      tarjetasVivas -= 1;
      if (tarjetasVivas === 0) comprobacion = undefined;
    };
  }, [aplica]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `descargas` vuelve a leer al terminar una descarga, a propósito
  useEffect(() => {
    if (!aplica || hay !== true || !visible) return;
    let vigente = true;
    ilustracionAparteDe(id).then(
      (url) => {
        if (vigente) setLeida({ id, url });
      },
      () => {
        // sin caché disponible: queda el dibujo de siempre
        if (vigente) setLeida({ id, url: undefined });
      },
    );
    return () => {
      vigente = false;
    };
  }, [aplica, hay, visible, id, descargas]);
  if (!aplica) return { url: undefined, estado: "listo" };
  if (hay === undefined) return { url: undefined, estado: "comprobando" };
  if (!hay) return { url: undefined, estado: "listo" };
  const url = leida?.id === id ? leida.url : leidas.get(id);
  return { url, estado: leida?.id === id || url !== undefined ? "listo" : "leyendo" };
}

/** Solo para los tests: olvida lo leído. */
export function olvidarIlustracionesLeidas() {
  leidas.clear();
  leyendo.clear();
  hayDescarga = undefined;
  comprobacion = undefined;
  tarjetasVivas = 0;
}
