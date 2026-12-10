// REQ-F11-04 · REQ-F8-06 · TST-F11-007 · TASK-D4-51 · REQ-F10-03 · TST-F10-005 · TASK-D4-73
// Fechas escritas para la persona en vez de "2026-12-08" (pedido de Mauro: menos texto plano).
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;

/** "2026-05" da "may 2026"; un texto que no es un mes vuelve igual. */
export function mesLegible(mes: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(mes);
  if (m === null) return mes;
  const nombre = MESES[Number(m[2]) - 1];
  return nombre === undefined ? mes : `${nombre} ${m[1]}`;
}

/** "2026-W20" da "semana 20 de 2026"; un texto que no es una semana ISO vuelve igual. */
function semanaLegible(semana: string): string | null {
  const m = /^(\d{4})-W(\d{2})$/.exec(semana);
  return m === null ? null : `semana ${Number(m[2])} de ${m[1]}`;
}

/** "2026-12-08" da "8 dic 2026", un mes "2026-05" da "may 2026"; un texto que no es una fecha vuelve igual. */
export function fechaLegible(dia: string): string {
  const otro = semanaLegible(dia);
  if (otro !== null) return otro;
  if (/^\d{4}-\d{2}$/.test(dia)) return mesLegible(dia);
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dia);
  if (m === null) return dia;
  const mes = MESES[Number(m[2]) - 1];
  return mes === undefined ? dia : `${Number(m[3])} ${mes} ${m[1]}`;
}

/** "2026-06-06" da "6 jun" (sin año, para las etiquetas de un eje); un texto que no es una fecha vuelve igual. */
export function fechaCorta(dia: string): string {
  const otro = semanaLegible(dia);
  if (otro !== null) return otro;
  if (/^\d{4}-\d{2}$/.test(dia)) return mesLegible(dia);
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dia);
  if (m === null) return dia;
  const mes = MESES[Number(m[2]) - 1];
  return mes === undefined ? dia : `${Number(m[3])} ${mes}`;
}

/** Lunes "2026-11-23" da "23 al 29 nov" (o "30 nov al 6 dic", con el año si cambia: "28 dic 2026 al 3 ene 2027"). */
export function rangoSemana(lunes: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(lunes);
  if (m === null) return lunes;
  const inicio = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  const fin = new Date(inicio.getTime() + 6 * 86_400_000);
  const dia = (d: Date) => d.getUTCDate();
  const mes = (d: Date) => MESES[d.getUTCMonth()] ?? "";
  if (inicio.getUTCFullYear() !== fin.getUTCFullYear())
    return `${dia(inicio)} ${mes(inicio)} ${inicio.getUTCFullYear()} al ${dia(fin)} ${mes(fin)} ${fin.getUTCFullYear()}`;
  if (inicio.getUTCMonth() !== fin.getUTCMonth()) return `${dia(inicio)} ${mes(inicio)} al ${dia(fin)} ${mes(fin)}`;
  return `${dia(inicio)} al ${dia(fin)} ${mes(fin)}`;
}
