// REQ-F1-20 · REQ-F5-24 · TST-F1-072 · TST-F1-073 · TST-F1-074 · TST-F5-069 · TST-F5-070 · TST-F5-071 · TASK-F1-11 · TASK-F5-15 · DES-F1-07 · DES-F5-06 · REQ-F6-14 · TASK-D3-15
// Barra y discos de la persona (DES-F1-07) y la calculadora de qué discos poner de cada lado (DES-F5-06). Puro, en
// centésimas de la unidad (20 kg = 2000; 45 lb = 4500). El peso de la barra es la carga mínima
// predeterminada de los ejercicios de la biblioteca con barra (D138, `cargaMinimaDe` en `data/ajustes.ts`); ninguna regla de
// salto ni de tope lee los discos.
import type { BarraDiscos, Centesimas, Unidad } from "./tipos";
import { centesimasALb, lbACentesimas, PASO_VISTA } from "./unidades";

export type { BarraDiscos };

/** Los discos que se pueden marcar en cada unidad (REQ-F1-20); los valores por defecto son todos. */
export const DISCOS_POSIBLES: Readonly<Record<Unidad, readonly number[]>> = {
  kg: [2500, 2000, 1500, 1000, 500, 250, 125],
  lb: [4500, 3500, 2500, 1000, 500, 250],
};
export const BARRA_POR_DEFECTO: Readonly<Record<Unidad, number>> = { kg: 2000, lb: 4500 };
/**
 * Los ejercicios con una barra que no es la de Preferencias (D162): la Z, de 7 a 12 kg, y la hexagonal, de 20 a 30 (`BARRAS`, en
 * `catalogo/maquinas.ts`). `[SUPUESTO D162]` el peso de cada una; la persona lo cambia en "Peso más liviano" de la ficha.
 */
const BARRA_Z: Readonly<Record<Unidad, number>> = { kg: 1000, lb: 2500 };
export const BARRA_PROPIA: Readonly<Record<string, Readonly<Record<Unidad, number>>>> = {
  "EJ-064": BARRA_POR_DEFECTO,
  "EJ-224": BARRA_Z,
  "EJ-225": BARRA_Z,
  "EJ-234": BARRA_POR_DEFECTO,
  "EJ-245": BARRA_Z,
};
/** De 1 a 50 kg o de 2 a 110 lb (REQ-F1-20). */
export const RANGO_BARRA: Readonly<Record<Unidad, { min: number; max: number }>> = {
  kg: { min: 100, max: 5000 },
  lb: { min: 200, max: 11000 },
};

export const MENSAJE_BARRA: Readonly<Record<Unidad, string>> = {
  kg: "La barra va de 1 a 50 kg, de a 0,25.",
  lb: "La barra va de 2 a 110 lb, de a 0,5.",
};
export const MENSAJE_SIN_DISCOS = "Marcá al menos un disco.";
const MENSAJE_FORMA = "La barra y los discos no son válidos.";

/** "2,5", "20", "1,25": centésimas con coma decimal y sin ceros de más. */
export function numeroTexto(centesimas: number): string {
  const entero = Math.trunc(centesimas / 100);
  const resto = Math.abs(centesimas % 100);
  if (resto === 0) return String(entero);
  return `${entero},${String(resto).padStart(2, "0").replace(/0$/, "")}`;
}

/** "25, 25, 10 y 2,5". */
export function listaDeDiscos(discos: readonly number[]): string {
  const textos = discos.map(numeroTexto);
  if (textos.length <= 1) return textos.join("");
  return `${textos.slice(0, -1).join(", ")} y ${textos[textos.length - 1]}`;
}

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Mensaje de lo que está mal, o `null` si el valor es uno que la app puede escribir: barra entera, en la grilla de la
 * unidad (0,25 kg o 0,5 lb) y en rango; al menos un disco, todos de la lista de la unidad, sin repetir y de mayor a menor.
 */
export function validarBarraDiscos(valor: unknown): string | null {
  if (!esObjeto(valor)) return MENSAJE_FORMA;
  const claves = Object.keys(valor).sort();
  if (claves.join(",") !== "barra,discos,unidad") return MENSAJE_FORMA;
  const { unidad, barra, discos } = valor;
  if (unidad !== "kg" && unidad !== "lb") return MENSAJE_FORMA;
  const rango = RANGO_BARRA[unidad];
  if (
    typeof barra !== "number" ||
    !Number.isSafeInteger(barra) ||
    barra < rango.min ||
    barra > rango.max ||
    barra % PASO_VISTA[unidad] !== 0
  )
    return MENSAJE_BARRA[unidad];
  if (!Array.isArray(discos)) return MENSAJE_FORMA;
  if (discos.length === 0) return MENSAJE_SIN_DISCOS;
  const posibles = DISCOS_POSIBLES[unidad];
  const enOrden = discos.every((d, i) => i === 0 || (discos[i - 1] as number) > (d as number));
  if (!discos.every((d) => typeof d === "number" && posibles.includes(d)) || !enOrden) return MENSAJE_FORMA;
  return null;
}

/** Lo que usa la calculadora: lo elegido si es de la unidad actual; si no, los valores por defecto de esa unidad. */
export function barraYDiscos(perfil: { unidades: Unidad; barraDiscos?: BarraDiscos | undefined }): BarraDiscos {
  const elegido = perfil.barraDiscos;
  if (elegido !== undefined && elegido.unidad === perfil.unidades && validarBarraDiscos(elegido) === null) {
    return { unidad: elegido.unidad, barra: elegido.barra, discos: [...elegido.discos] };
  }
  const unidad = perfil.unidades;
  return { unidad, barra: BARRA_POR_DEFECTO[unidad], discos: [...DISCOS_POSIBLES[unidad]] };
}

/**
 * La barra y los discos con que "¿Qué discos pongo?" arma la carga (REQ-F5-24, D162): la barra es la de ese ejercicio, que es su
 * peso más liviano, y no siempre la de Preferencias.
 */
export function discosDelEjercicio(cargaMinima: Centesimas | undefined, preferencias: BarraDiscos): BarraDiscos {
  const enLb = preferencias.unidad === "lb";
  const enKg = enLb ? lbACentesimas(preferencias.barra) : preferencias.barra;
  if (cargaMinima === undefined || cargaMinima === enKg) return preferencias;
  const barra = enLb ? Math.round(centesimasALb(cargaMinima) / PASO_VISTA.lb) * PASO_VISTA.lb : cargaMinima;
  const propia = { ...preferencias, barra };
  return validarBarraDiscos(propia) === null ? propia : preferencias;
}

export type ArmadoBarra =
  | { tipo: "menor" }
  | { tipo: "barra sola" }
  /** `porLado` de mayor a menor; `total` es la barra más los dos lados, nunca más que la carga. */
  | { tipo: "discos"; porLado: number[]; total: number; exacto: boolean };

/**
 * Qué discos van de cada lado (DES-F5-06) para una carga total con la barra incluida `[SUPUESTO de REQ-F5-24]`: la suma
 * por lado más grande que no pasa `(carga − barra) / 2`, con discos de sobra de cada peso, y a igual suma la de menos
 * discos. Programación dinámica sobre las sumas posibles.
 */
export function discosPorLado(carga: number, barra: number, discos: readonly number[]): ArmadoBarra {
  if (carga < barra) return { tipo: "menor" };
  if (carga === barra) return { tipo: "barra sola" };
  const objetivo = Math.floor((carga - barra) / 2);
  const validos = [...new Set(discos.filter((d) => Number.isSafeInteger(d) && d > 0))].sort((a, b) => b - a);
  // cuantos[s]: menos discos para sumar justo s; ultimo[s]: el disco que se agregó para llegar.
  const cuantos = new Array<number>(objetivo + 1).fill(Number.POSITIVE_INFINITY);
  const ultimo = new Array<number>(objetivo + 1).fill(0);
  cuantos[0] = 0;
  for (let s = 1; s <= objetivo; s++) {
    for (const d of validos) {
      if (d > s) continue;
      const previo = (cuantos[s - d] as number) + 1;
      // Con `<` estricto y los discos de mayor a menor, a igual cantidad queda el disco más pesado.
      if (previo < (cuantos[s] as number)) {
        cuantos[s] = previo;
        ultimo[s] = d;
      }
    }
  }
  let suma = objetivo;
  while (suma > 0 && !Number.isFinite(cuantos[suma] as number)) suma--;
  const porLado: number[] = [];
  for (let s = suma; s > 0; s -= ultimo[s] as number) porLado.push(ultimo[s] as number);
  porLado.sort((a, b) => b - a);
  const total = barra + 2 * suma;
  return { tipo: "discos", porLado, total, exacto: total === carga };
}
