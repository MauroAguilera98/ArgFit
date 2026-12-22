// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-111 · TST-F1-114 · TASK-F1-17 · TASK-F1-19 · DES-F1-11 · REQ-F2-21 · TST-F2-086 · TASK-F2-23
// Recorrido de bienvenida (ADR 0009, DES-F1-11): los pasos, cuándo se muestra solo y la marca de que ya se vio.
// La marca es de pantalla, como la del personaje (D85): vive en el almacenamiento local, no en la base ni en el respaldo,
// y "Borrar todo" la borra con el resto. El pedido de volver a verlo desde Ajustes vive solo en memoria.

const CLAVE_VISTO = "argfit.recorridoVisto";

/**
 * Adónde lleva "Ver Primeros pasos" del último paso (REQ-F2-21, DES-F2-10). Va escrita acá y no se toma de
 * `catalogo/guiaPrincipiantes.ts` para no sumar los textos de la guía al chunk del Plan; un test controla que sea la misma.
 */
export const RUTA_PRIMEROS_PASOS = "/biblioteca/guia/primeros-pasos";

/**
 * A qué apunta cada paso: valores de `data-recorrido` en la pantalla. Sin objetivo, el paso va al centro.
 * `ruta`: la pantalla donde está el elemento; el recorrido la abre al llegar al paso (TASK-F1-19). Sin `ruta`, el elemento
 * se ve en cualquier pantalla (las pestañas). `lista`: pasos numerados debajo del texto.
 */
export type Paso = {
  readonly id: string;
  readonly titulo: string;
  readonly texto: string;
  readonly lista?: readonly string[];
  readonly objetivo: readonly string[] | null;
  readonly ruta?: string;
};

/** La pantalla donde arranca el recorrido y adonde vuelve al cerrarse. */
export const RUTA_PLAN = "/";

export const PASOS: readonly Paso[] = [
  {
    id: "bienvenida",
    titulo: "Te muestro lo básico",
    texto:
      "ArgFit arma tu plan y lo sube de a poco según lo que anotás en cada sesión. Son pasos cortos y los podés saltear cuando quieras.",
    objetivo: null,
    ruta: RUTA_PLAN,
  },
  {
    id: "semana",
    titulo: "Tu semana",
    texto: "Cada disco es una sesión de esta semana. Se carga cuando la terminás.",
    objetivo: ["semana"],
    ruta: RUTA_PLAN,
  },
  {
    id: "hoy",
    titulo: "La sesión de hoy",
    texto:
      "Con este botón empezás a entrenar. En cada serie anotás el peso, las repeticiones y cuántas te quedaron en reserva. Si algo te duele, anotalo y la app no te sube la carga.",
    objetivo: ["hoy"],
    ruta: RUTA_PLAN,
  },
  {
    id: "rutinas",
    titulo: "Mis rutinas",
    texto: "Acá guardás tus rutinas y elegís cuál usar. Te muestro cómo armar una.",
    objetivo: ["rutinas"],
    ruta: RUTA_PLAN,
  },
  {
    id: "crear",
    titulo: "Armá tu rutina",
    texto: "Con este botón creás una nueva:",
    lista: [
      "Elegí dónde entrenás: gimnasio o casa.",
      "Elegí una división, como “Torso y pierna”, o “Personalizado”.",
      "Los días llegan con ejercicios: cambiá, sumá o sacá los que quieras.",
      "Tocá “Guardar rutina”: queda como tu rutina actual.",
    ],
    objetivo: ["crear-rutina"],
    ruta: "/plan/rutinas",
  },
  {
    id: "libro",
    titulo: "La guía de la Biblioteca",
    texto:
      "En Biblioteca buscás cada ejercicio y ves cómo se hace. Este libro abre la guía para empezar: las máquinas, las palabras de la app y tus primeros pasos en el gimnasio.",
    objetivo: ["libro"],
    ruta: "/biblioteca",
  },
  {
    id: "progreso",
    titulo: "Evolución y Mi perfil",
    texto: "En Evolución seguís tu progreso. En Mi perfil ves tu nivel, tus atributos y tus tests.",
    objetivo: ["/evolucion", "/personaje"],
    // Las pestañas están en todas las pantallas: los dos últimos pasos vuelven a Tu plan, donde termina el recorrido.
    ruta: RUTA_PLAN,
  },
  {
    id: "ajustes",
    titulo: "Ajustes y tus datos",
    texto: "Tus datos quedan solo en este dispositivo. Desde Ajustes exportás una copia y volvés a ver este recorrido.",
    objetivo: ["/mis-datos"],
    ruta: RUTA_PLAN,
  },
];

/** `true` si ya se vio, `false` si no, `null` si el almacenamiento no está disponible (entonces no se muestra solo). */
export function recorridoVisto(): boolean | null {
  try {
    const almacen = globalThis.localStorage;
    if (almacen === undefined) return null;
    return almacen.getItem(CLAVE_VISTO) === "1";
  } catch {
    return null;
  }
}

export function marcarRecorridoVisto(): void {
  try {
    globalThis.localStorage?.setItem(CLAVE_VISTO, "1");
  } catch {
    // Sin almacenamiento: la marca no se guarda y el recorrido tampoco se vuelve a mostrar solo (recorridoVisto da null).
  }
}

let pedido = false;

/** "Ver el recorrido" en Ajustes: el Plan lo abre la próxima vez que se muestra con un plan vigente. */
export function pedirRecorrido(): void {
  pedido = true;
}

export function recorridoPedido(): boolean {
  return pedido;
}

export function olvidarPedidoDeRecorrido(): void {
  pedido = false;
}

/**
 * Regla pura (REQ-F1-23): con un plan vigente, se muestra si se pidió desde Ajustes, o si nunca se vio y todavía no hay
 * ninguna sesión (una persona que importó su historial o ya entrenaba no lo recibe). Con `sesiones` todavía sin leer, no.
 */
export function debeMostrarRecorrido(e: {
  hayPlan: boolean;
  sesiones: number | null;
  visto: boolean | null;
  pedido: boolean;
}): boolean {
  if (!e.hayPlan) return false;
  if (e.pedido) return true;
  return e.visto === false && e.sesiones === 0;
}

type Rect = { top: number; left: number; width: number; height: number };

/** El rectángulo que junta todos los objetivos a la vista, o `null` si falta alguno o alguno no ocupa lugar. */
export function rectDeObjetivo(objetivo: readonly string[], raiz: ParentNode = document): Rect | null {
  let top = Number.POSITIVE_INFINITY;
  let left = Number.POSITIVE_INFINITY;
  let derecha = Number.NEGATIVE_INFINITY;
  let abajo = Number.NEGATIVE_INFINITY;
  for (const valor of objetivo) {
    const el = raiz.querySelector(`[data-recorrido="${valor}"]`);
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    top = Math.min(top, r.top);
    left = Math.min(left, r.left);
    derecha = Math.max(derecha, r.right);
    abajo = Math.max(abajo, r.bottom);
  }
  if (!Number.isFinite(top)) return null;
  return { top, left, width: derecha - left, height: abajo - top };
}

/**
 * Los pasos que se pueden mostrar, mirados desde la pantalla `ruta`: la bienvenida siempre; los de esta pantalla o de
 * cualquiera, solo si su objetivo está y ocupa lugar; los de otra pantalla, siempre (se buscan al llegar).
 */
export function pasosVisibles(ruta: string = RUTA_PLAN, raiz: ParentNode = document): Paso[] {
  return PASOS.filter(
    (p) =>
      p.objetivo === null || (p.ruta !== undefined && p.ruta !== ruta) || rectDeObjetivo(p.objetivo, raiz) !== null,
  );
}
