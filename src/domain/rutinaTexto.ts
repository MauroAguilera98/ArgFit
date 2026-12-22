// REQ-F2-20 · TST-F2-075 · TASK-D3-19
// REQ-F4-30 · REQ-F4-31 · TST-F4-102 · TST-F4-104 · TST-F4-105 · TST-F4-107 · TASK-F4-22 · TASK-F4-23 · DES-F4-11
// Rutinas como texto, formato v1 (DES-F4-11). Puro: `rutinaATexto` escribe el texto que se comparte y `leerRutinaTexto`
// lo lee de vuelta, tolerante con lo que suman los chats (espacios, `\r\n`, mayúsculas, viñetas y asteriscos de negrita).
// El texto lleva solo la rutina: ni perfil, ni zonas, ni cargas, ni dolor, ni sesiones (REQ-F4-30).
import { BIBLIOTECA, nombreDe } from "../catalogo/biblioteca";
import { seriesPropias } from "../catalogo/medida";
import { MAX_NOMBRE_DIA } from "./creadorRutina";
import { type DiaRutina, modoDe, NOMBRE_RUTINA_MAX, validarEjercicioDeRutina } from "./rutinaPropia";
import type { EjercicioPropio, ModoEjercicio } from "./tipos";
import { PASARON_A_SEGUNDOS, rangoAlPasar } from "./unidadesCatalogo";

export const ENCABEZADO_V1 = "ArgFit · rutina v1";
export const PIE_TEXTO = "Importalo en ArgFit: Mis rutinas > Importar rutina.";
export const MARCA_PROPIO = "propio";
/** Límites de la lectura (DES-F4-11). */
export const MAX_CARACTERES = 20_000;
export const MAX_DIAS_TEXTO = 6;
export const MAX_EJERCICIOS_DIA = 30;

const ID_DE_BIBLIOTECA = new Set(BIBLIOTECA.map((e) => e.id));

/**
 * El texto v1 de una rutina: encabezado, nombre, y por día `Día N · <nombre>` con una línea por ejercicio
 * `- <nombre> · <series> × <min>-<max>[ s] · <descanso> s [EJ-###]`. Un ejercicio propio lleva `[propio]`, porque en otro
 * dispositivo no existe. Termina con una línea en blanco y el pie que dice cómo importarlo.
 */
export function rutinaATexto(
  rutina: { nombre: string; dias: readonly DiaRutina[] },
  propios: readonly Pick<EjercicioPropio, "id" | "nombre" | "modo">[] = [],
): string {
  const lineas = [ENCABEZADO_V1, rutina.nombre.trim()];
  rutina.dias.forEach((d, i) => {
    lineas.push(`Día ${i + 1} · ${d.nombre.trim()}`);
    for (const e of d.ejercicios) {
      const nombre = nombreDe(e.ejercicioId, propios) ?? e.ejercicioId;
      const segundos = modoDe(e.ejercicioId, propios) === "segundos" ? " s" : "";
      const esPropio = !ID_DE_BIBLIOTECA.has(e.ejercicioId) && propios.some((p) => p.id === e.ejercicioId);
      const codigo = esPropio ? MARCA_PROPIO : e.ejercicioId;
      lineas.push(`- ${nombre} · ${e.series} × ${e.repsMin}-${e.repsMax}${segundos} · ${e.descansoSeg} s [${codigo}]`);
    }
  });
  lineas.push("", PIE_TEXTO);
  return lineas.join("\n");
}

/** Un ejercicio leído: `codigo` null es un ejercicio propio (no se puede importar). `linea` cuenta desde 1. */
export type EjercicioLeido = {
  nombre: string;
  codigo: string | null;
  series: number;
  repsMin: number;
  repsMax: number;
  descansoSeg: number;
  linea: number;
};
export type RutinaLeida = { nombre: string; dias: { nombre: string; ejercicios: EjercicioLeido[] }[] };
export type Lectura = { ok: true; rutina: RutinaLeida } | { ok: false; motivo: string };

const NO_ES = 'Este texto no es una rutina de ArgFit. Pegá el texto que sale de "Exportar" en Mis rutinas.';

/** Saca lo que suman los chats: viñetas `•`, `*` o `-` (queda `- `), negrita y cursiva, espacios de más. */
function limpiar(linea: string): string {
  let l = linea.replace(/\s+/g, " ").trim();
  const vineta = /^[•*\-–]\s+/.test(l);
  l = l.replace(/^[•*\-–]\s+/, "");
  // WhatsApp pone `*negrita*` y `_cursiva_`: los asteriscos salen siempre; los guiones bajos, solo si envuelven la línea.
  l = l.replace(/\*/g, "").trim();
  const cursiva = /^_(.+)_$/.exec(l);
  if (cursiva?.[1] !== undefined) l = cursiva[1].trim();
  return vineta ? `- ${l}` : l;
}

const RE_ENCABEZADO = /^argfit ?· ?rutina v(\d+)$/i;
const RE_DIA = /^d[ií]a (\d+)(?: ?· ?(.*))?$/i;
const RE_EJERCICIO = /^- (.+?) ?· ?(\d+) ?[×xX] ?(\d+) ?- ?(\d+)( ?s)? ?· ?(\d+) ?s ?\[([^\]]+)\]$/;

/**
 * Lee el texto v1. Manda el código entre corchetes: el nombre se guarda solo para nombrarlo si queda afuera. Rechaza más de
 * 20.000 caracteres, más de 6 días o de 30 ejercicios por día, valores fuera de los rangos de REQ-F4-03, un nombre de
 * rutina de más de 60 letras o de día de más de 30 y un mismo código dos veces en un día, diciendo la línea. No mira la
 * biblioteca más que para saber si un código va por segundos.
 */
export function leerRutinaTexto(texto: string): Lectura {
  if (texto.length > MAX_CARACTERES)
    return {
      ok: false,
      motivo: `El texto es demasiado largo: el máximo es ${MAX_CARACTERES.toLocaleString("es-AR")} caracteres.`,
    };
  const lineas = texto.split(/\r\n|\r|\n/).map((l, i) => ({ texto: limpiar(l), numero: i + 1 }));
  const conTexto = lineas.filter((l) => l.texto !== "");
  const [primera, segunda, ...resto] = conTexto;
  const version = primera === undefined ? null : RE_ENCABEZADO.exec(primera.texto);
  if (version === null || version === undefined) return { ok: false, motivo: NO_ES };
  if (Number(version[1]) !== 1)
    return { ok: false, motivo: "La rutina es de una versión más nueva de ArgFit. Actualizá la app y probá de nuevo." };
  if (segunda === undefined || RE_DIA.test(segunda.texto) || segunda.texto.startsWith("- "))
    return { ok: false, motivo: "Falta el nombre de la rutina en la segunda línea." };
  if (segunda.texto.length > NOMBRE_RUTINA_MAX)
    return {
      ok: false,
      motivo: `Línea ${segunda.numero}: el nombre de la rutina va hasta ${NOMBRE_RUTINA_MAX} letras.`,
    };
  const rutina: RutinaLeida = { nombre: segunda.texto, dias: [] };
  for (const l of resto) {
    if (l.texto.toLowerCase().startsWith("importalo en argfit")) continue;
    const dia = RE_DIA.exec(l.texto);
    if (dia !== null) {
      if (rutina.dias.length >= MAX_DIAS_TEXTO)
        return { ok: false, motivo: `Línea ${l.numero}: la rutina tiene más de ${MAX_DIAS_TEXTO} días.` };
      const nombre = (dia[2] ?? "").trim();
      if (nombre.length > MAX_NOMBRE_DIA)
        return { ok: false, motivo: `Línea ${l.numero}: el nombre del día va hasta ${MAX_NOMBRE_DIA} letras.` };
      rutina.dias.push({ nombre: nombre === "" ? `Día ${rutina.dias.length + 1}` : nombre, ejercicios: [] });
      continue;
    }
    const ej = RE_EJERCICIO.exec(l.texto);
    if (ej === null)
      return { ok: false, motivo: `Línea ${l.numero}: no se entiende. Revisá que esté como la exportó ArgFit.` };
    const actual = rutina.dias[rutina.dias.length - 1];
    if (actual === undefined) return { ok: false, motivo: `Línea ${l.numero}: hay un ejercicio antes del primer día.` };
    if (actual.ejercicios.length >= MAX_EJERCICIOS_DIA)
      return { ok: false, motivo: `Línea ${l.numero}: un día admite hasta ${MAX_EJERCICIOS_DIA} ejercicios.` };
    const crudo = (ej[7] ?? "").trim();
    const codigo = crudo.toLowerCase() === MARCA_PROPIO ? null : crudo.toUpperCase();
    // El creador no deja un ejercicio dos veces en un día; los propios no tienen código y no cuentan.
    if (codigo !== null && actual.ejercicios.some((x) => x.codigo === codigo))
      return { ok: false, motivo: `Línea ${l.numero}: ese ejercicio ya está en este día.` };
    const leido: EjercicioLeido = {
      nombre: (ej[1] ?? "").trim(),
      codigo,
      series: Number(ej[2]),
      repsMin: Number(ej[3]),
      repsMax: Number(ej[4]),
      descansoSeg: Number(ej[6]),
      linea: l.numero,
    };
    // El modo sale de la ficha si el código existe; si no, de la marca " s" del texto.
    const modo: ModoEjercicio =
      codigo !== null && ID_DE_BIBLIOTECA.has(codigo) ? modoDe(codigo) : ej[5] !== undefined ? "segundos" : "reps";
    // D143 (REQ-F2-20): una plancha sin la marca " s" viene de un texto de antes, cuando iba por repeticiones: sus reps no
    // se leen como segundos y toma el rango por defecto en segundos, con sus series y su descanso. Igual la bicicleta (D154).
    if (codigo !== null && PASARON_A_SEGUNDOS.has(codigo) && ej[5] === undefined)
      Object.assign(leido, rangoAlPasar(codigo), { series: seriesPropias(codigo, leido.series) });
    const v = validarEjercicioDeRutina({ ejercicioId: codigo ?? "", ...leido }, modo);
    if (!v.ok) return { ok: false, motivo: `Línea ${l.numero}: ${v.motivo}` };
    actual.ejercicios.push(leido);
  }
  if (rutina.dias.length === 0) return { ok: false, motivo: "Al texto le faltan los días: puede que se haya cortado." };
  return { ok: true, rutina };
}
