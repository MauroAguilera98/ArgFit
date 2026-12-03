// REQ-F1-13 · TST-F1-033 · TST-F1-034 · TASK-D4-04 · DES-D4-04
// Preferencia de tema (Automático, Claro u Oscuro). Vive en `localStorage` y no en la base: no es un dato personal, no
// cambia el esquema de D2 y no viaja en la exportación. Borrar todo la limpia con el resto de `localStorage` (DES-D2-04).
// Cualquier valor raro o un error al leer da "auto": nunca rompe la apertura (TST-F1-034).

export type Tema = "auto" | "claro" | "oscuro";

export const CLAVE_TEMA = "argfit.tema";
export const TEMAS: readonly Tema[] = ["auto", "claro", "oscuro"];

/** Color de la barra del navegador por tema: el `--fondo` de tema.css. */
const COLOR_BARRA = { claro: "#edeff2", oscuro: "#0f1b2d" } as const;

type Almacen = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const esTema = (v: unknown): v is Tema => typeof v === "string" && (TEMAS as readonly string[]).includes(v);

/** `localStorage` puede no existir o tirar error (modo privado, permisos): en ese caso no hay almacén. */
function almacenPorDefecto(): Almacen | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function leerTema(almacen: Almacen | null = almacenPorDefecto()): Tema {
  try {
    const v = almacen?.getItem(CLAVE_TEMA);
    return esTema(v) ? v : "auto";
  } catch {
    return "auto";
  }
}

/** Guarda la elección; "auto" no se guarda (se borra la clave). Si el almacén falla, el tema se aplica igual en esta visita. */
export function guardarTema(tema: Tema, almacen: Almacen | null = almacenPorDefecto()): void {
  if (!esTema(tema)) return;
  try {
    if (tema === "auto") almacen?.removeItem(CLAVE_TEMA);
    else almacen?.setItem(CLAVE_TEMA, tema);
  } catch {
    // Sin almacén no se recuerda, pero la app sigue: la elección vale hasta cerrar.
  }
}

/** Pone o saca `data-tema` en `<html>` y ajusta el color de la barra del navegador. */
export function aplicarTema(tema: Tema, doc: Document | undefined = globalThis.document): void {
  if (doc === undefined) return;
  const raiz = doc.documentElement;
  if (tema === "auto") raiz.removeAttribute("data-tema");
  else raiz.setAttribute("data-tema", tema);
  const metas = doc.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  for (const meta of metas) {
    if (tema === "auto") {
      // Vuelve al color de su esquema (cada meta tiene su `media` en index.html).
      const oscura = (meta.getAttribute("media") ?? "").includes("dark");
      meta.content = oscura ? COLOR_BARRA.oscuro : COLOR_BARRA.claro;
    } else {
      meta.content = COLOR_BARRA[tema];
    }
  }
}
