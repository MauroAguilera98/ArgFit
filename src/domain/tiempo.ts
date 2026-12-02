// REQ-F8-08 · TST-F8-019 · TST-F8-020 · TASK-D2-01
// Día lógico y semana (PAR-55, DES-D2-07). Funciones puras: la hora entra como argumento, nunca se lee el reloj.

/** Fecha del día lógico, `AAAA-MM-DD`. */
export type DiaLogico = string;
/** Instante en milisegundos desde 1970 (UTC). */
export type Instante = number;

/** PAR-55: el día arranca a las 04:00 hora local. */
export const HORA_DE_CORTE = 4;

const MS_POR_DIA = 86_400_000;
const FORMATO_DIA = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Años que la app acepta: el formato `AAAA` de cuatro cifras y un `Date` sin sorpresas con los años de dos cifras. */
const ANIO_MIN = 1000;
const ANIO_MAX = 9999;

const dos = (n: number) => String(n).padStart(2, "0");
function formatear(anio: number, mes: number, dia: number): DiaLogico {
  // `!(a && b)` y no `a || b`: un NaN (fecha inválida) también se rechaza.
  if (!(anio >= ANIO_MIN && anio <= ANIO_MAX)) throw new RangeError("ARGFIT-T03: fecha fuera de rango");
  return `${anio}-${dos(mes)}-${dos(dia)}`;
}

/** Milisegundos UTC de la medianoche de un día; valida el formato y que la fecha exista. */
function utcDeDia(dia: DiaLogico): number {
  const m = FORMATO_DIA.exec(dia);
  if (m === null) throw new RangeError(`ARGFIT-T01: fecha inválida`);
  const [anio, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = Date.UTC(anio, mes - 1, d);
  const f = new Date(ms);
  if (f.getUTCFullYear() !== anio || f.getUTCMonth() !== mes - 1 || f.getUTCDate() !== d) {
    throw new RangeError(`ARGFIT-T01: fecha inválida`);
  }
  return ms;
}

/**
 * Día lógico de un instante con la hora **local** del dispositivo: antes de las 04:00 es el día anterior.
 * Usa los componentes locales de la fecha, así un cambio de horario de verano no corre el día.
 */
export function diaLogico(instante: Instante): DiaLogico {
  if (!Number.isFinite(instante)) throw new RangeError("ARGFIT-T02: instante inválido");
  const f = new Date(instante);
  const base = f.getHours() < HORA_DE_CORTE ? new Date(f.getFullYear(), f.getMonth(), f.getDate() - 1) : f;
  return formatear(base.getFullYear(), base.getMonth() + 1, base.getDate());
}

/** Suma (o resta) días enteros a un día lógico, sin depender de la zona horaria. */
export function sumarDias(dia: DiaLogico, n: number): DiaLogico {
  if (!Number.isInteger(n)) throw new RangeError("ARGFIT-T04: la cantidad de días tiene que ser entera");
  const f = new Date(utcDeDia(dia) + n * MS_POR_DIA);
  return formatear(f.getUTCFullYear(), f.getUTCMonth() + 1, f.getUTCDate());
}

/** Días entre dos días lógicos (`hasta − desde`, con signo). */
export function diasEntre(desde: DiaLogico, hasta: DiaLogico): number {
  return Math.round((utcDeDia(hasta) - utcDeDia(desde)) / MS_POR_DIA);
}

/** Semana de un instante: el día lógico del lunes que la abre (lunes 04:00, PAR-55). */
export function semanaDe(instante: Instante): DiaLogico {
  const dia = diaLogico(instante);
  const diaDeLaSemana = new Date(utcDeDia(dia)).getUTCDay(); // 0 = domingo
  return sumarDias(dia, -((diaDeLaSemana + 6) % 7));
}

/**
 * Hora efectiva: `máx(ahora, meta.maxAhora)`. Atrasar el reloj no baja el día lógico con el que se
 * cuentan las misiones, la XP ni la racha (DES-D2-07, DES-D3-01).
 */
export function horaEfectiva(ahora: Instante, maxAhora: Instante): Instante {
  return Math.max(ahora, maxAhora);
}
