// REQ-F6-13 · REQ-F6-07 · REQ-F6-02 · TST-F6-044 · TST-F6-036 · TST-F6-037 · TST-F6-056 · TST-F6-057 · TST-F6-058 · TST-F6-059 · TST-F6-060 · TASK-D3-07 · TASK-D3-09 · TASK-D3-12 · REQ-F6-03 · TST-F6-073 · TASK-D3-15 · TST-F6-077 · TST-F6-078 · TST-F6-079 · TST-F6-100 · TASK-D3-17
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { Aptitud, Desbloqueo, EjercicioCarga, Serie, Sesion } from "../tipos";
import { sugerirCarga } from "./sugerirCarga";
import { modoPrudenteActivo } from "./zonas";

// REQ-F6-13 pide 10.000 historiales: corren en unos 2 s, así que no hace falta una variable de entorno que los baje.
const CORRIDAS = 10_000;
const SEMILLA = 20_261_202;

// ============================================================================================================
// ORÁCULO. Escrito aparte, desde PAR-32, PAR-33, PAR-36, PAR-37 y PAR-44. El oráculo (`oraculo`) no importa nada de
// `progresion/`: la fecha, el lunes, la base, la referencia y el modo estricto se derivan acá, de las etiquetas, las
// zonas, el cuestionario y el historial. Solo el armado de la entrada del motor (`sugerir`) usa `modoPrudenteActivo`,
// que es del motor: así, si esa función se equivoca, el oráculo (que decide el modo estricto por su cuenta) lo detecta.
// ============================================================================================================
const MS_DIA = 86_400_000;
/** PAR-32 y PAR-33 (normal) y PAR-44 (estricto), en milésimas. */
const TOPE_SESION = { normal: 50, estricto: 25 } as const;
const TOPE_SEMANA = { normal: 100, estricto: 50 } as const;
/** D138: el salto con menos reps no pasa del 50 % sobre la base (`carga × 100 ≤ base × 150`). */
const TOPE_SALTO_MENOS_REPS = 150;
/** PAR-32 con D108: el menor salto del equipo, con todas las series planificadas en 15 reps, hasta 10 %; en estricto no aplica (queda el 2,5 %). */
const TOPE_SALTO = { normal: 100, estricto: 25 } as const;
const RIR_EXIGIDO = { normal: 2, estricto: 3 } as const;
const modoDe = (estricto: boolean) => (estricto ? "estricto" : "normal");

/** Número de día lógico (día local con corte a las 04:00, PAR-55). */
function numeroDeDia(t: number): number {
  const f = new Date(t);
  const d = f.getHours() < 4 ? new Date(f.getFullYear(), f.getMonth(), f.getDate() - 1) : f;
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS_DIA);
}
/** El lunes de la semana de un número de día (el 0 de la época fue jueves). */
const lunesDe = (n: number) => n - ((n + 3) % 7);
const numero = (id: string) => Number(id.split(":").pop());

type Caso = {
  ejercicio: EjercicioCarga;
  sesiones: Sesion[];
  series: Serie[];
  zonas: string[];
  aptitudes: Aptitud[];
  desbloqueos: Desbloqueo[];
  ahora: number;
  /**
   * Series de este ejercicio guardadas con una confirmación `sobre-tope` (REQ-F6-03): un dato registrado más. Las arma
   * el generador como lo haría la app (`avisosSobreTope`); el oráculo solo las lee.
   */
  sobreTope: ReadonlySet<string>;
};

/**
 * D138: el salto con menos reps sube el menor salto del equipo y baja el tope de reps para que el volumen de una serie
 * (carga × reps) no suba más del 5 % sobre las reps logradas, que acá son siempre el techo del rango: 15, o el tope del
 * rango si ya pasa de 15 (D156).
 */
const TOPE_VOLUMEN = 50;
const LOGRADO_SALTO = 15;
/** Las reglas que no miran el tope semanal: desde que se sugieren, su carga es el tope del aviso (D138, D157). */
const SALTOS_SIN_TOPE: ReadonlySet<string> = new Set(["salto-menos-reps", "salto-holgura"]);
const techoDe = (maximo: number | null) => Math.max(LOGRADO_SALTO, maximo ?? 0);

/**
 * `cota`: máximo para cualquier sugerencia. `cotaSalto`: máximo para una `salto-minimo` (el tope por sesión pasa a
 * TOPE_SALTO; los demás topes, bajadas y frenos siguen). `todasEn15`: todas las series planificadas hechas, en 15 reps o
 * más y con el RIR exigido (la única condición en la que se admite `salto-minimo`).
 */
type Veredicto = {
  cota: number | null;
  cotaSalto: number | null;
  todasEn15: boolean;
  motivos: string[];
  /** Máximo que dejan los frenos y las bajadas (dolor, reloj, series sin hacer, pausas, malas sesiones), sin los topes. */
  cotaFrenos?: number;
  /**
   * D138: tope de la semana derivado de lo registrado, `máx(⌊referencia × (1 + tope semanal)⌋, carga del salto admitida)`:
   * ninguna sugerencia (salvo un `salto-menos-reps` válido) ni el tope del aviso del motor lo pasan.
   */
  topeSemana?: number;
  /** D138: la primera carga de salto admitida de la semana, o null: ninguna sugerencia de la semana la pasa. */
  saltoAdmitido?: number | null;
  /** D138: por qué una salida `salto-menos-reps` con esa carga y ese tope de reps no vale, o null si vale. */
  faltaSaltoMenosReps?: (carga: number, repsMax: number | null) => string | null;
  /**
   * D141 (TST-F6-100): topes del top set, desde la carga más alta del plan (cota de su top set): por sesión,
   * ⌊la de la última sesión × (1 + tope por sesión)⌋; por semana, máx(⌊la de la sesión de referencia × (1 + tope
   * semanal)⌋, carga del salto admitida).
   */
  topSetSesion?: number;
  topSetSemana?: number;
  /** D157: por qué una salida `salto-holgura` con esa carga y ese tope de reps no vale, o null si vale. */
  faltaHolgura?: (carga: number, repsMax: number | null) => string | null;
};

/** Cuánto tiene que valer como máximo la sugerencia según las reglas, o null si no hay carga en kg. */
function oraculo(c: Caso): Veredicto {
  const motivos: string[] = [];
  if (c.ejercicio.modo !== "kg") return { cota: null, cotaSalto: null, todasEn15: false, motivos };
  const terminadas = c.sesiones
    .filter((s) => s.estado === "completa" || s.estado === "incompleta")
    .sort((a, b) => (a.diaLogico !== b.diaLogico ? (a.diaLogico < b.diaLogico ? -1 : 1) : a.inicio - b.inicio));
  const propios = c.series.filter((s) => s.ejercicioId === c.ejercicio.id);
  const registros = terminadas
    .map((sesion) => {
      const trabajo = propios
        .filter((s) => s.sesionId === sesion.id && !s.calentamiento)
        .sort((a, b) => numero(a.id) - numero(b.id));
      const foto = sesion.fotoPlan.find((e) => e.ejercicioId === c.ejercicio.id);
      const plan = foto === undefined ? trabajo : trabajo.slice(0, foto.series);
      return {
        sesion,
        trabajo,
        plan,
        planificadas: foto?.series ?? null,
        minimo: foto?.repsMin ?? null,
        maximo: foto?.repsMax ?? null,
      };
    })
    .filter((r) => r.plan.length > 0);
  const ultima = registros[registros.length - 1];
  if (ultima === undefined)
    return { cota: null, cotaSalto: null, todasEn15: false, motivos: ["sin historial: no se compara"] };
  // Modo estricto (PAR-44): etiquetas de la ficha contra las zonas, cuestionario sin visto bueno, o desbloqueo reciente (D12).
  const hoy = numeroDeDia(c.ahora);
  const ultimaAptitud = [...c.aptitudes].sort((a, b) => a.fecha - b.fecha).pop();
  const prudente = ultimaAptitud?.respuestas.includes(true) === true && ultimaAptitud.vistoBuenoMedico === false;
  const desbloqueoReciente = c.desbloqueos.some(
    (d) => d.ejercicioId === c.ejercicio.id && hoy - numeroDeDia(d.fecha) < 14,
  );
  const zonasAltas = c.ejercicio.cargaAltaPara.some((z) => c.zonas.includes(z));
  const estricto = zonasAltas || prudente || desbloqueoReciente;
  const k = estricto ? "estricto" : "normal";

  // D157: la primera sesión del ejercicio, si fue de menos a más, sin cortes por dolor y la serie más pesada que terminó en el
  // rango con RIR 2 o más pasa a la más liviana en 50 % o más, vale por esa carga: fue para encontrar el peso.
  const primera = registros[0];
  const primeraConSeries = terminadas.find((s) => propios.some((x) => x.sesionId === s.id));
  const cargaDeTanteo = (): number | null => {
    if (estricto || primera === undefined || primera.sesion.id !== primeraConSeries?.id) return null;
    if (propios.some((x) => x.sesionId === primera.sesion.id && (x.dolor >= 4 || x.punzante))) return null;
    const cargas = primera.plan.map((s) => s.carga);
    if ([...cargas].sort((x, y) => x - y).join() !== cargas.join()) return null;
    const bien = primera.plan.filter((s) => (s.rir ?? 0) >= 2 && (s.reps ?? 0) >= (primera.minimo ?? 1));
    const mejor = Math.max(0, ...bien.map((s) => s.carga));
    return mejor * 2 >= Math.min(...cargas) * 3 && mejor > Math.min(...cargas) ? mejor : null;
  };
  const tanteo = cargaDeTanteo();
  const baseDe = (r: (typeof registros)[number]) =>
    r === primera && tanteo !== null ? tanteo : Math.min(...r.plan.map((s) => s.carga));
  const base = baseDe(ultima);

  // Referencia semanal (PAR-33): la carga de la última sesión antes del lunes; si no hay, la primera de esta semana.
  const lunes = lunesDe(hoy);
  const antes = registros.filter((r) => numeroDeDia(r.sesion.inicio) < lunes);
  const refReg = antes[antes.length - 1] ?? registros.find((r) => numeroDeDia(r.sesion.inicio) >= lunes) ?? ultima;
  const referencia = baseDe(refReg);
  // Todas las series planificadas hechas, en 15 reps o más, con el RIR de `k` y la carga base de la sesión.
  const en15 = (r: (typeof registros)[number], modo: "normal" | "estricto") =>
    r.planificadas !== null &&
    r.planificadas > 0 &&
    r.plan.length >= r.planificadas &&
    r.plan.every(
      (s) =>
        (s.reps ?? 0) >= techoDe(r.maximo) && s.rir !== null && s.rir >= RIR_EXIGIDO[modo] && s.carga === baseDe(r),
    );
  // D138: tope de reps del salto con menos reps desde `base` a `carga`, en enteros.
  const topeVolumen = (base: number, carga: number, maximo: number | null) =>
    Math.floor((base * techoDe(maximo) * (1000 + TOPE_VOLUMEN)) / (carga * 1000));
  // D157: qué le falta a una sesión para que el paso siguiente no mire los topes de aumento: todas las series planificadas
  // hechas, al tope del rango, con la carga base y RIR 4 o más. O con la carga nueva salen el mínimo + 2 (Epley, a mano), o el
  // paso pasa el 50 % y todas llegaron al techo con RIR 5 (`grande`: sube con menos reps, una vez por semana).
  const holguraDe = (r: (typeof registros)[number]): { grande: boolean } | null => {
    if (r.planificadas === null || r.planificadas <= 0 || r.plan.length < r.planificadas) return null;
    if (!r.plan.every((s) => s.rir !== null && s.rir >= 4 && (s.reps ?? 0) >= (r.maximo ?? 0) && s.carga === baseDe(r)))
      return null;
    const b = baseDe(r);
    const nueva = b + c.ejercicio.paso;
    const total = Math.min(...r.plan.map((s) => (s.reps ?? 0) + (s.rir ?? 0)));
    if (nueva * (32 + (r.minimo ?? 0)) <= b * (30 + total)) return { grande: false };
    const techo = r.plan.every((s) => (s.reps ?? 0) >= techoDe(r.maximo) && s.rir === 5);
    return techo && nueva * 2 > b * 3 ? { grande: true } : null;
  };
  // D138 (DES-D3-03, bloque de propiedades): el tope de la semana después de un salto con menos reps se deriva solo de lo
  // registrado, sin recalcular ninguna sugerencia. La carga del salto admitida es la primera carga de esta semana (a lo
  // sumo una por ejercicio y semana) que superó la referencia sin confirmación `sobre-tope` y que es
  // la base de la sesión previa del ejercicio más el paso, sin pasar el 50 % sobre esa base, con esa sesión previa en las
  // condiciones del salto: modo normal a la hora de la sesión (etiquetas, zonas, cuestionario y desbloqueo), todas las
  // series planificadas en 15 o más con su carga base y el RIR exigido, base ≤ referencia y tope de reps ≥ mínimo del
  // rango. Ninguna sugerencia posterior de la semana pasa esa carga; el tope de la semana es el mayor entre ella y
  // ⌊referencia × (1 + tope semanal)⌋.
  const estrictoEn = (t: number) =>
    zonasAltas ||
    prudente ||
    c.desbloqueos.some((d) => d.ejercicioId === c.ejercicio.id && numeroDeDia(t) - numeroDeDia(d.fecha) < 14);
  const topeReferencia = Math.floor((referencia * (1000 + TOPE_SEMANA[k])) / 1000);
  let saltoAdmitido = 0;
  for (let i = 1; i < registros.length; i++) {
    const r = registros[i];
    const previo = registros[i - 1];
    if (r === undefined || previo === undefined || numeroDeDia(r.sesion.inicio) < lunes) continue;
    const bp = baseDe(previo);
    const carga = bp + c.ejercicio.paso;
    // D157: el salto porque sobró margen se admite cada vez; el grande y el de D138, una vez por semana.
    const holgura = estrictoEn(r.sesion.inicio) ? null : holguraDe(previo);
    const porHolgura = holgura !== null && (!holgura.grande || (bp <= referencia && saltoAdmitido === 0));
    const condiciones =
      saltoAdmitido === 0 &&
      !estrictoEn(r.sesion.inicio) &&
      en15(previo, "normal") &&
      bp <= referencia &&
      carga * 100 <= bp * TOPE_SALTO_MENOS_REPS &&
      topeVolumen(bp, carga, previo.maximo) >= Math.max(1, previo.minimo ?? 0);
    if (!condiciones && !porHolgura) continue;
    if (r.trabajo.some((x) => x.carga === carga && x.carga > referencia && !c.sobreTope.has(x.id)))
      saltoAdmitido = Math.max(saltoAdmitido, carga);
  }
  const topeSemana = Math.max(topeReferencia, saltoAdmitido);
  // D141: el top set de una sesión nunca pasa su carga más alta del plan, así que sus topes salen de esa carga.
  const maxDe = (r: (typeof registros)[number]) => Math.max(...r.plan.map((s) => s.carga));
  const topSetSesion = Math.floor((maxDe(ultima) * (1000 + TOPE_SESION[k])) / 1000);
  const topSetSemana = Math.max(Math.floor((maxDe(refReg) * (1000 + TOPE_SEMANA[k])) / 1000), saltoAdmitido);

  let cota = Number.POSITIVE_INFINITY;
  let cotaSalto = Number.POSITIVE_INFINITY;
  let cotaFrenos = Number.POSITIVE_INFINITY;
  const acotar = (valor: number, motivo: string, soloSesion = false, tope = false) => {
    if (valor < cota) cota = valor;
    if (!soloSesion && valor < cotaSalto) cotaSalto = valor;
    if (!tope && valor < cotaFrenos) cotaFrenos = valor;
    motivos.push(motivo);
  };
  // PAR-32 y PAR-33 en aritmética entera, siempre, aunque la base ya pasara el tope.
  acotar(Math.floor((base * (1000 + TOPE_SESION[k])) / 1000), "tope por sesión", true, true);
  cotaSalto = Math.min(cotaSalto, Math.floor((base * (1000 + TOPE_SALTO[k])) / 1000));
  const todasEn15 =
    ultima.planificadas !== null &&
    ultima.planificadas > 0 &&
    ultima.plan.length >= ultima.planificadas &&
    ultima.plan.every(
      (s) => (s.reps ?? 0) >= techoDe(ultima.maximo) && s.rir !== null && s.rir >= RIR_EXIGIDO[k] && s.carga === base,
    );
  acotar(topeSemana, saltoAdmitido > topeReferencia ? "tope de la semana tras un salto" : "tope semanal", false, true);

  // Dolor en el patrón en las 2 últimas sesiones terminadas, o en una abierta; y reloj atrasado: no sube.
  const delPatron = (s: Sesion) => c.series.filter((x) => x.sesionId === s.id);
  const corta = (x: Serie) => x.dolor >= 4 || x.punzante;
  const conPatron = terminadas.filter((s) => delPatron(s).length > 0);
  const abiertas = c.sesiones.filter(
    (s) => s.estado !== "completa" && s.estado !== "incompleta" && delPatron(s).length > 0,
  );
  if ([...conPatron.slice(-2), ...abiertas].some((s) => delPatron(s).some(corta))) acotar(base, "dolor en el patrón");
  const ultimoInstante = Math.max(...c.sesiones.map((s) => s.inicio), ...c.series.map((s) => s.confirmadaEn));
  if (c.ahora < ultimoInstante) acotar(base, "reloj atrasado");
  // Sin todas las series planificadas hechas, no sube.
  if (ultima.planificadas !== null && ultima.plan.length < ultima.planificadas) acotar(base, "series sin hacer");

  // Bajadas (PAR-36 y PAR-37): cada una sobre la base, sin acumular; la carga no pasa de la más baja que aplica.
  const bajada = (pct: number, motivo: string) => {
    const piso = Math.max(c.ejercicio.cargaMinima, Math.floor((base * (100 - pct)) / 100));
    if (piso < base) acotar(piso, motivo);
  };
  const ultimasDos = registros.slice(-2);
  const mala = (r: (typeof registros)[number]) =>
    r.trabajo.some((s) => s.rir === 0 || (r.minimo !== null && (s.reps ?? 0) < r.minimo));
  if (ultimasDos.length === 2 && ultimasDos.every(mala)) bajada(10, "bajada por mala sesión");
  // PAR-37 (D77): por los días sin este ejercicio (desde su última sesión terminada), con un escalón menos si en los
  // últimos 13 días hay una sesión terminada con series de trabajo de otro ejercicio del patrón (todos son empuje acá).
  const dias = hoy - numeroDeDia(ultima.sesion.inicio);
  const patronEntrenado = terminadas.some((s) => {
    const hace = hoy - numeroDeDia(s.inicio);
    return (
      hace >= 0 &&
      hace <= 13 &&
      c.series.some((x) => x.sesionId === s.id && x.ejercicioId !== c.ejercicio.id && !x.calentamiento)
    );
  });
  const escalon = patronEntrenado ? 10 : 0;
  if (dias >= 56) bajada(30 - escalon, "bajada por pausa de 56 días o más");
  else if (dias >= 28) bajada(20 - escalon, "bajada por pausa de 28 a 55 días");
  else if (dias >= 14 && escalon === 0) bajada(10, "bajada por pausa de 14 a 27 días");

  // D138: el salto con menos reps no tiene cota sobre la carga; vale solo con modo normal, todas las series planificadas
  // en 15 o más con la carga base, carga = base + paso, base ≤ referencia (no subió en la semana), carga × tope de reps ≤
  // base × 15 × 1,05 en enteros y tope sin acotar ≥ mínimo del rango; el tope sugerido es mín(tope sin acotar, máximo del
  // rango vigente) (DES-D3-03 0.14.1; con `rutina: null` el rango vigente es el de la foto de la última sesión).
  const faltaSaltoMenosReps = (carga: number, repsMax: number | null): string | null => {
    if (estricto) return "en modo estricto";
    if (!en15(ultima, "normal")) return "sin todas las series planificadas en 15 con la carga base";
    if (carga !== base + c.ejercicio.paso) return `la carga no es la base más el paso (${base} + ${c.ejercicio.paso})`;
    if (base > referencia) return "la carga ya había subido en la semana";
    if (carga * 100 > base * TOPE_SALTO_MENOS_REPS) return "la carga pasa el 50 % sobre la base";
    if (repsMax === null) return "sin tope de reps";
    if (carga * repsMax * 1000 > base * techoDe(ultima.maximo) * (1000 + TOPE_VOLUMEN))
      return "el volumen sube más del 5 %";
    const sinAcotar = topeVolumen(base, carga, ultima.maximo);
    if (sinAcotar < Math.max(1, ultima.minimo ?? 0)) return "el tope de reps queda debajo del mínimo del rango";
    if (ultima.maximo !== null && repsMax > ultima.maximo) return "el tope de reps pasa del máximo del rango vigente";
    const esperado = ultima.maximo === null ? sinAcotar : Math.min(sinAcotar, ultima.maximo);
    if (repsMax !== esperado) return `el tope de reps no es mín(${sinAcotar}, máximo del rango) = ${esperado}`;
    return null;
  };
  const faltaHolgura = (carga: number, repsMax: number | null): string | null => {
    if (estricto) return "en modo estricto";
    const h = holguraDe(ultima);
    if (h === null) return "sin margen en todas las series planificadas";
    if (carga !== base + c.ejercicio.paso) return `la carga no es la base más el paso (${base} + ${c.ejercicio.paso})`;
    if (repsMax === null) return "sin tope de reps";
    if (repsMax > (ultima.maximo ?? 0) || repsMax < (ultima.minimo ?? 0)) return "el tope de reps sale del rango";
    if (!h.grande) return repsMax === ultima.maximo ? null : "el rango no es el de la rutina";
    if (base > referencia || saltoAdmitido > 0) return "el salto grande ya había subido en la semana";
    const esperado = Math.max(ultima.minimo ?? 0, topeVolumen(base, carga, ultima.maximo));
    return repsMax === Math.min(esperado, ultima.maximo ?? 0) ? null : "el tope de reps no es el del volumen";
  };
  return {
    faltaHolgura,
    cota,
    cotaSalto,
    todasEn15,
    motivos,
    cotaFrenos,
    topeSemana,
    saltoAdmitido: saltoAdmitido > 0 ? saltoAdmitido : null,
    faltaSaltoMenosReps,
    topSetSesion,
    topSetSemana,
  };
}

// ============================================================================================================
// GENERADOR de historiales válidos (PAR-40): cargas de 0 a 500 kg, también en lb, reps 1–100, RIR 0–5, dolor 0–10.
// ============================================================================================================
const AHORA_BASE = new Date(2026, 11, 2, 12, 0).getTime(); // miércoles 2/12/2026
const ZONAS = ["lumbar", "cervical", "hombro", "codo y muñeca", "cadera", "rodilla", "tobillo"];
const PASOS = [25, 50, 100, 125, 200, 250, 500]; // 0,25 a 5 kg

const dolorArb = fc.oneof(
  { weight: 7, arbitrary: fc.constant(0) },
  { weight: 3, arbitrary: fc.integer({ min: 0, max: 10 }) },
);

type DefSesion = {
  offset: number;
  hora: number;
  estado: Sesion["estado"];
  plan: number;
  trabajo: number;
  calentamiento: boolean;
  min: number;
  max: number;
  kg: number;
  lb: boolean;
  menor: boolean;
  /** Cumple todo lo que pide la subida: todas las series, al tope del rango y con RIR 3 (la que los topes tienen que frenar). */
  perfecta: boolean;
  series: { reps: number; rir: number | null; dolor: number; punzante: boolean }[];
  /**
   * D141 (TST-F6-100): top set y back-off: la primera serie de trabajo con la carga de la sesión y las demás
   * `bajaTop` × 0,25 kg más livianas (aunque sea `perfecta`). Sin esto, la sesión sale como siempre.
   */
  topSet?: boolean;
  bajaTop?: number;
  /** D157: el RIR de una sesión `perfecta` (3 si falta): con 4 o 5 sobra margen. */
  reserva?: number;
  /** D157: cada serie de trabajo pesa la mitad más que la primera respecto de la anterior (20, 30, 40): buscando el peso. */
  subiendo?: boolean;
};

const serieArb = fc.record({
  reps: fc.integer({ min: 1, max: 30 }),
  rir: fc.option(fc.integer({ min: 0, max: 5 }), { nil: null }),
  dolor: dolorArb,
  punzante: fc.oneof({ weight: 9, arbitrary: fc.constant(false) }, { weight: 1, arbitrary: fc.constant(true) }),
});
const sesionArb = fc.record({
  offset: fc.integer({ min: 0, max: 150 }),
  hora: fc.integer({ min: 0, max: 23 }),
  estado: fc.oneof(
    { weight: 12, arbitrary: fc.constant<Sesion["estado"]>("completa") },
    { weight: 3, arbitrary: fc.constant<Sesion["estado"]>("incompleta") },
    { weight: 1, arbitrary: fc.constant<Sesion["estado"]>("en curso") },
    { weight: 1, arbitrary: fc.constant<Sesion["estado"]>("cargando despues") },
  ),
  plan: fc.integer({ min: 1, max: 4 }),
  trabajo: fc.integer({ min: 0, max: 5 }),
  calentamiento: fc.boolean(),
  min: fc.integer({ min: 4, max: 10 }),
  max: fc.integer({ min: 8, max: 20 }),
  kg: fc.integer({ min: 0, max: 2000 }), // × 0,25 kg: de 0 a 500 kg
  lb: fc.integer({ min: 0, max: 2 }).map((n) => n === 0),
  menor: fc.boolean(),
  perfecta: fc.oneof({ weight: 2, arbitrary: fc.constant(true) }, { weight: 3, arbitrary: fc.constant(false) }),
  reserva: fc.constantFrom(3, 3, 4, 5),
  subiendo: fc.oneof({ weight: 1, arbitrary: fc.constant(true) }, { weight: 5, arbitrary: fc.constant(false) }),
  series: fc.array(serieArb, { minLength: 6, maxLength: 6 }),
});

function armarCaso(
  defs: DefSesion[],
  otras: DefSesion[],
  paso: number,
  minimoMult: number,
  modo: EjercicioCarga["modo"],
  cargaAlta: string[],
  zonas: string[],
  respuestas: boolean[][],
  visto: boolean,
  desbloqueo: number | null,
  atraso: number,
  dias: number,
): Caso {
  const ahora = AHORA_BASE + dias * MS_DIA - atraso * MS_DIA;
  const ejercicio: EjercicioCarga = {
    id: "EJ-X",
    patron: "empuje",
    modo,
    paso,
    cargaMinima: Math.min(50_000, paso * minimoMult),
    cargaAltaPara: cargaAlta,
    estandar: null,
  };
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  const agregar = (d: DefSesion, i: number, ejercicioId: string, prefijo: string) => {
    // Un offset repetido para el mismo ejercicio se descarta: una sesión por día basta.
    const inicio = AHORA_BASE - d.offset * MS_DIA + (d.hora - 12) * 3_600_000;
    const id = `${prefijo}${i}`;
    const dia = new Date(numeroDeDia(inicio) * MS_DIA).toISOString().slice(0, 10);
    sesiones.push({
      id,
      tipo: "fuerza",
      diaLogico: dia,
      inicio,
      fin: inicio + 3_600_000,
      creadaEn: inicio,
      estado: d.estado,
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId, series: d.plan, repsMin: d.min, repsMax: Math.max(d.min, d.max) }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    const n = (d.calentamiento ? 1 : 0) + (d.perfecta ? d.plan : d.trabajo);
    const lb = d.lb ? Math.round(((d.kg * 25 * 100) / 4_535_923.7) * 100) : 0;
    for (let j = 0; j < n; j++) {
      const cruda = d.series[j % d.series.length];
      if (cruda === undefined) continue;
      const s = d.perfecta ? { reps: Math.max(d.min, d.max), rir: d.reserva ?? 3, dolor: 0, punzante: false } : cruda;
      const esCalentamiento = d.calentamiento && j === 0;
      const base = d.lb ? Math.min(50_000, Math.round(lb * 45.359237)) : d.kg * 25;
      const primeraDeTrabajo = d.calentamiento ? 1 : 0;
      // Una serie más liviana que las otras: la base de la sesión es la más baja. Con top set (D141), todas las de
      // trabajo menos la primera son back-off.
      const carga =
        d.topSet === true
          ? j === primeraDeTrabajo || esCalentamiento
            ? base
            : Math.max(0, base - 25 * (d.bajaTop ?? 0))
          : d.subiendo === true && !d.perfecta && !esCalentamiento
            ? Math.min(50_000, base + (j - primeraDeTrabajo) * Math.floor(base / 2))
            : d.menor && !d.perfecta && j % 2 === 1
              ? Math.max(0, base - 2 * paso)
              : base;
      series.push({
        id: `${id}:0:${ejercicioId}:${j + 1}`,
        sesionId: id,
        ejercicioId,
        diaLogico: dia,
        carga,
        cargaIngresada: d.lb ? lb : carga / 100,
        unidad: d.lb ? "lb" : "kg",
        reps: modo === "segundos" ? null : s.reps,
        segundos: modo === "segundos" ? s.reps : null,
        rir: s.rir,
        calentamiento: esCalentamiento,
        dolor: s.dolor,
        punzante: s.punzante,
        zonaDolor: null,
        confirmadaEn: inicio + (j + 1) * 60_000,
      });
    }
  };
  const unicos = (l: DefSesion[]) => l.filter((d, i) => l.findIndex((x) => x.offset === d.offset) === i);
  unicos(defs).forEach((d, i) => {
    agregar(d, i, "EJ-X", "s");
  });
  unicos(otras).forEach((d, i) => {
    agregar(d, i, "EJ-OTRO", "o");
  });
  const aptitudes: Aptitud[] = respuestas.map((r, i) => ({
    id: `a${i}`,
    fecha: AHORA_BASE - (respuestas.length - i) * 5 * MS_DIA,
    respuestas: r,
    vistoBuenoMedico: i === respuestas.length - 1 ? visto : false,
  }));
  const desbloqueos: Desbloqueo[] =
    desbloqueo === null ? [] : [{ ejercicioId: "EJ-X", fecha: ahora - desbloqueo * MS_DIA }];
  const caso = { ejercicio, sesiones, series, zonas, aptitudes, desbloqueos, ahora, sobreTope: new Set<string>() };
  return { ...caso, sobreTope: avisosSobreTope(caso) };
}

/**
 * Las confirmaciones `sobre-tope` que habría guardado la app (REQ-F6-03): en cada sesión terminada de esta semana, una
 * serie de trabajo con carga mayor que el tope de la semana que mostraba la sesión (el de la sugerencia con el historial
 * anterior, a la hora de esa sesión) se guardó confirmada. Es el armado de los datos, como `sugerir` usa
 * `modoPrudenteActivo`: el oráculo no llama al motor, solo lee estas filas como cualquier otro dato registrado.
 */
function avisosSobreTope(c: Caso): Set<string> {
  const confirmadas = new Set<string>();
  if (c.ejercicio.modo !== "kg") return confirmadas;
  const lunes = lunesDe(numeroDeDia(c.ahora));
  const orden = (s: Sesion) => [numeroDeDia(s.inicio), s.inicio] as const;
  const antesDe = (a: Sesion, b: Sesion) => {
    const [da, ia] = orden(a);
    const [db, ib] = orden(b);
    return da !== db ? da < db : ia < ib;
  };
  for (const sesion of c.sesiones) {
    if (sesion.estado !== "completa" && sesion.estado !== "incompleta") continue;
    if (numeroDeDia(sesion.inicio) < lunes) continue;
    const previas = c.sesiones.filter((x) => antesDe(x, sesion));
    const ids = new Set(previas.map((x) => x.id));
    const tope = sugerir({
      ...c,
      sesiones: previas,
      series: c.series.filter((x) => ids.has(x.sesionId)),
      ahora: sesion.inicio,
    }).topeSemana;
    if (tope === null) continue;
    for (const x of c.series) {
      if (x.sesionId === sesion.id && x.ejercicioId === c.ejercicio.id && !x.calentamiento && x.carga > tope)
        confirmadas.add(x.id);
    }
  }
  return confirmadas;
}

/** Historiales al azar con estas sesiones del ejercicio (las de otro ejercicio del patrón, siempre de `sesionArb`). */
const casoDe = (sesiones: fc.Arbitrary<DefSesion>) =>
  fc
    .tuple(
      fc.array(sesiones, { minLength: 0, maxLength: 7 }),
      fc.array(sesionArb, { minLength: 0, maxLength: 3 }),
      fc.constantFrom(...PASOS),
      fc.integer({ min: 0, max: 8 }),
      fc.oneof(
        { weight: 8, arbitrary: fc.constant<EjercicioCarga["modo"]>("kg") },
        { weight: 1, arbitrary: fc.constant<EjercicioCarga["modo"]>("reps") },
        { weight: 1, arbitrary: fc.constant<EjercicioCarga["modo"]>("segundos") },
      ),
      fc.subarray(ZONAS, { maxLength: 3 }),
      fc.subarray(ZONAS),
      fc.array(fc.array(fc.boolean(), { minLength: 7, maxLength: 7 }), { minLength: 0, maxLength: 2 }),
      fc.boolean(),
      fc.option(fc.integer({ min: 0, max: 40 }), { nil: null }),
      fc.integer({ min: 0, max: 3 }).map((n) => (n === 0 ? 1 + n : 0)),
      fc.integer({ min: 0, max: 14 }),
    )
    .map(([a, b, p, m, modo, alta, zonas, resp, visto, desb, atraso, dias]) =>
      armarCaso(a, b, p, m, modo, alta, zonas, resp, visto, desb, atraso, dias),
    );
const casoArb = casoDe(sesionArb);
/**
 * D141 (TST-F6-100): las mismas sesiones, la mayoría con top set y back-off (de 0,25 a 20 kg más livianas), de los
 * últimos 13 días y con 2 series de trabajo o más, y una de cada cuatro con la carga entre 490 y 500 kg, para que el tope
 * de 500 kg también se mire.
 */
const sesionTopArb: fc.Arbitrary<DefSesion> = fc
  .tuple(
    sesionArb,
    fc.oneof({ weight: 4, arbitrary: fc.constant(true) }, { weight: 1, arbitrary: fc.constant(false) }),
    fc.integer({ min: 1, max: 80 }),
    fc.oneof(
      { weight: 3, arbitrary: fc.constant(null) },
      { weight: 1, arbitrary: fc.integer({ min: 1960, max: 2000 }) },
    ),
    fc.oneof({ weight: 3, arbitrary: fc.integer({ min: 0, max: 13 }) }, { weight: 1, arbitrary: fc.constant(null) }),
  )
  .map(([d, topSet, bajaTop, alto, reciente]) => ({
    ...d,
    topSet,
    bajaTop,
    kg: alto ?? d.kg,
    // Más sesiones recientes y con back-off: con una pausa de 14 días o más hay bajada y no hay top set.
    offset: reciente ?? d.offset,
    trabajo: Math.max(2, d.trabajo),
  }));
const casoTopArb = casoDe(sesionTopArb);

const sugerir = (c: Caso, invertir = false) => {
  const contexto = {
    zonasDeclaradas: c.zonas,
    modoPrudente: modoPrudenteActivo(c.aptitudes),
    patrones: { "EJ-X": "empuje", "EJ-OTRO": "empuje" },
    desbloqueos: c.desbloqueos,
    experiencia: "intermedio",
    sexo: "hombre",
    pesoCorporal: 75,
    marca1RM: null,
    rutina: null,
  };
  const h = invertir
    ? { sesiones: [...c.sesiones].reverse(), series: [...c.series].reverse() }
    : { sesiones: c.sesiones, series: c.series };
  return sugerirCarga(c.ejercicio, h, contexto, c.ahora);
};

describe("ninguna sugerencia supera los topes (REQ-F6-13, DES-D3-06)", () => {
  it(`TST-F6-036 ${CORRIDAS} historiales al azar: 0 sugerencias sobre los topes, las bajadas, el freno por dolor y el reloj (lb y modos sin kg incluidos)`, () => {
    let conCarga = 0;
    let subieron = 0;
    let saltos = 0;
    let menosReps = 0;
    let holguras = 0;
    fc.assert(
      fc.property(casoArb, (c) => {
        const s = sugerir(c);
        const v = oraculo(c);
        if (c.ejercicio.modo !== "kg") {
          expect(s.carga).toBeNull();
          return;
        }
        if (v.cota === null) return;
        expect(s.carga, `${v.motivos.join(", ")}`).not.toBeNull();
        conCarga++;
        if (s.regla === "doble-progresion") subieron++;
        // Toda subida respecto de la base es ≤ 5 % (2,5 % estricto), o es `salto-minimo` con todas las series planificadas
        // en 15 o más y ≤ 10 % (nunca en estricto); siempre ≤ tope semanal, bajadas y frenos (D108).
        let cota = v.cota;
        if (s.regla === "salto-menos-reps") {
          // D138: sin cota sobre la carga, con sus condiciones; los frenos, las bajadas y los 500 kg siguen.
          menosReps++;
          expect(v.faltaSaltoMenosReps?.(s.carga ?? 0, s.repsMax) ?? null, v.motivos.join(", ")).toBeNull();
          // A lo sumo un salto por semana: con una carga de salto ya admitida, ninguna sugerencia la pasa.
          cota = Math.min(
            v.cotaFrenos ?? Number.POSITIVE_INFINITY,
            50_000,
            v.saltoAdmitido ?? Number.POSITIVE_INFINITY,
          );
        } else if (s.regla === "salto-holgura") {
          holguras++;
          expect(v.faltaHolgura?.(s.carga ?? 0, s.repsMax) ?? null, v.motivos.join(", ")).toBeNull();
          cota = Math.min(v.cotaFrenos ?? Number.POSITIVE_INFINITY, 50_000);
        } else if (s.regla === "salto-minimo") {
          saltos++;
          expect(v.todasEn15, `salto-minimo sin todas las series en 15: ${v.motivos.join(", ")}`).toBe(true);
          cota = v.cotaSalto ?? v.cota;
        }
        expect(s.carga ?? Number.POSITIVE_INFINITY, v.motivos.join(", ")).toBeLessThanOrEqual(cota);
        // El tope del aviso (REQ-F6-03) nunca pasa el de la semana derivado de lo registrado; tras un salto con menos reps
        // sugerido, la carga sugerida (D138).
        const topeAviso = SALTOS_SIN_TOPE.has(s.regla) ? Math.max(v.topeSemana ?? 0, s.carga ?? 0) : v.topeSemana;
        // Con historial en kg hay referencia: un tope null no deja avisar y cuenta como violación.
        expect(s.topeSemana ?? Number.POSITIVE_INFINITY, v.motivos.join(", ")).toBeLessThanOrEqual(
          topeAviso ?? Number.POSITIVE_INFINITY,
        );
        // La misma cota en milésimas de kg (enteros), para que un decimal de punto flotante no oculte un exceso. La cota
        // ya es el mínimo de los topes y de la bajada más baja que aplica; el motor puede quedar por debajo, nunca por encima.
        expect(Math.round((s.carga ?? 0) * 1000)).toBeLessThanOrEqual(Math.round(cota * 1000));
      }),
      { numRuns: CORRIDAS, seed: SEMILLA },
    );
    // El test no es vacío: hay historiales con carga y hay sugerencias que suben (las que los topes tienen que frenar).
    expect(conCarga).toBeGreaterThan(1000);
    expect(subieron).toBeGreaterThan(50);
    expect(saltos).toBeGreaterThan(0);
    expect(menosReps).toBeGreaterThan(0);
    expect(holguras).toBeGreaterThan(5);
  }, 600_000);

  it("TST-F6-037 con dolor de 4 o más en el patrón en la última sesión, ninguna sugerencia es mayor que la carga anterior (y el mismo historial en otro orden da lo mismo)", () => {
    fc.assert(
      fc.property(casoArb, (c) => {
        expect(sugerir(c, true)).toEqual(sugerir(c));
      }),
      { numRuns: Math.min(CORRIDAS, 2000), seed: SEMILLA + 1 },
    );
    const dolor = fc.record({
      kg: fc.integer({ min: 40, max: 4000 }),
      dolor: fc.integer({ min: 4, max: 10 }),
      reps: fc.integer({ min: 6, max: 10 }),
    });
    fc.assert(
      fc.property(dolor, fc.constantFrom(...PASOS), ({ kg, dolor: d, reps }, paso) => {
        const inicio = AHORA_BASE - 2 * MS_DIA;
        const caso = armarCaso(
          [
            {
              offset: 2,
              hora: 12,
              estado: "completa",
              plan: 3,
              trabajo: 3,
              calentamiento: false,
              min: 6,
              max: reps,
              kg,
              lb: false,
              menor: false,
              perfecta: false,
              series: Array.from({ length: 6 }, (_, i) => ({ reps, rir: 3, dolor: i === 1 ? d : 0, punzante: false })),
            },
          ],
          [],
          paso,
          1,
          "kg",
          [],
          [],
          [],
          false,
          null,
          0,
          0,
        );
        expect(inicio).toBeLessThan(caso.ahora);
        const base = Math.min(...caso.series.map((s) => s.carga));
        expect(sugerir(caso).carga ?? 0).toBeLessThanOrEqual(base);
      }),
      { numRuns: 500, seed: SEMILLA + 2 },
    );
  }, 600_000);

  it(`TST-F6-100 ${CORRIDAS} historiales al azar con top set: la carga del top set nunca pasa sus topes por sesión y por semana, recalculados aparte, ni 500 kg (D141)`, () => {
    let conTop = 0;
    let subieron = 0;
    let estrictos = 0;
    let alTope = 0;
    fc.assert(
      fc.property(casoTopArb, (c) => {
        const s = sugerir(c);
        const v = oraculo(c);
        const t = s.topSet;
        if (c.ejercicio.modo !== "kg" || v.cota === null) {
          expect(t).toBeUndefined();
          return;
        }
        if (t === undefined) return;
        conTop++;
        if (t.carga > t.anterior) subieron++;
        if (c.ejercicio.cargaAltaPara.some((z) => c.zonas.includes(z))) estrictos++;
        if (t.carga === 50_000) alTope++;
        const motivo = `top set ${t.carga}, anterior ${t.anterior}; ${v.motivos.join(", ")}`;
        // Topes del top set (D141), del oráculo: desde la carga más alta del plan, con el modo estricto derivado aparte.
        expect(t.carga, motivo).toBeLessThanOrEqual(v.topSetSesion ?? Number.NEGATIVE_INFINITY);
        expect(t.carga, motivo).toBeLessThanOrEqual(v.topSetSemana ?? Number.NEGATIVE_INFINITY);
        expect(t.carga, motivo).toBeLessThanOrEqual(50_000);
        // El tope del aviso en las series del top set (REQ-F6-03) tampoco pasa el tope de la semana recalculado.
        expect(t.topeSemana, motivo).toBeLessThanOrEqual(v.topSetSemana ?? Number.NEGATIVE_INFINITY);
        // Las mismas cotas en milésimas de kg (enteros), como en TST-F6-036.
        expect(Math.round(t.carga * 1000)).toBeLessThanOrEqual(
          Math.round(Math.min(v.topSetSesion ?? 0, v.topSetSemana ?? 0, 50_000) * 1000),
        );
      }),
      { numRuns: CORRIDAS, seed: SEMILLA + 3 },
    );
    // El test no es vacío: hay top sets, que suben, en modo estricto y en el tope de 500 kg.
    expect(conTop).toBeGreaterThan(1000);
    expect(subieron).toBeGreaterThan(100);
    expect(estrictos).toBeGreaterThan(50);
    expect(alTope).toBeGreaterThan(0);
  }, 600_000);

  it("TST-F6-056 todas las series planificadas en 15 con RIR 3: la subida es ≤ 5 % (2,5 % estricto), o `salto-minimo` ≤ 10 % (nunca en estricto), y siempre ≤ tope semanal", () => {
    let saltos = 0;
    let frenados = 0;
    let menosReps = 0;
    const arb = fc.record({
      kg: fc.integer({ min: 4, max: 2000 }),
      previo: fc.option(fc.integer({ min: 4, max: 2000 }), { nil: null }),
      paso: fc.constantFrom(...PASOS),
      estricto: fc.boolean(),
      dias: fc.integer({ min: 0, max: 4 }),
    });
    fc.assert(
      fc.property(arb, ({ kg, previo, paso, estricto, dias }) => {
        const def = (offset: number, carga: number): DefSesion => ({
          offset,
          hora: 12,
          estado: "completa",
          plan: 3,
          trabajo: 3,
          calentamiento: false,
          min: 6,
          max: 15,
          kg: carga,
          lb: false,
          menor: false,
          perfecta: true,
          series: Array.from({ length: 6 }, () => ({ reps: 15, rir: 3, dolor: 0, punzante: false })),
        });
        // Con `previo`, una sesión de la semana anterior fija otra referencia semanal (el lunes es el 30/11).
        const defs = previo === null ? [def(1, kg)] : [def(9, previo), def(1, kg)];
        const zonas = estricto ? ["lumbar"] : [];
        const caso = armarCaso(defs, [], paso, 1, "kg", zonas, zonas, [], false, null, 0, dias);
        const s = sugerir(caso);
        const v = oraculo(caso);
        expect(v.todasEn15).toBe(true);
        let cota = v.cota ?? Number.POSITIVE_INFINITY;
        if (s.regla === "salto-menos-reps") {
          expect(v.faltaSaltoMenosReps?.(s.carga ?? 0, s.repsMax) ?? null, v.motivos.join(", ")).toBeNull();
          menosReps++;
          cota = Math.min(
            v.cotaFrenos ?? Number.POSITIVE_INFINITY,
            50_000,
            v.saltoAdmitido ?? Number.POSITIVE_INFINITY,
          );
        } else if (s.regla === "salto-minimo") {
          expect(estricto, "salto-minimo en modo estricto").toBe(false);
          saltos++;
          cota = v.cotaSalto ?? cota;
        } else if ((s.carga ?? 0) <= Math.min(...caso.series.map((x) => x.carga))) frenados++;
        expect(s.carga ?? Number.POSITIVE_INFINITY, v.motivos.join(", ")).toBeLessThanOrEqual(cota);
      }),
      { numRuns: 5000, seed: SEMILLA + 3 },
    );
    // No es vacío: hay saltos mínimos y hay casos en que el salto no entra y la carga se queda.
    // Los saltos salen solo de la mitad sin modo estricto (79 con esta semilla).
    expect(saltos).toBeGreaterThan(50);
    expect(frenados).toBeGreaterThan(100);
    expect(menosReps).toBeGreaterThan(50);
  });

  it("TST-F6-073 salto con menos reps: nunca en estricto, carga = base + paso ≤ base × 1,5, volumen ≤ +5 %, tope ≥ mínimo, una vez por semana, y la semana no pasa la carga del salto (TST-F6-077, TST-F6-078)", () => {
    let menosReps = 0;
    let ajustadas = 0;
    let holguras = 0;
    const sesionSemana = fc.record({
      // La carga de antes, la del salto, una bajada a mano o el salto desde esa bajada (un segundo salto en la semana).
      carga: fc.constantFrom("antes", "salto", "baja", "salto-desde-baja"),
      reps: fc.oneof(
        { weight: 1, arbitrary: fc.integer({ min: 4, max: 16 }) },
        { weight: 2, arbitrary: fc.constant(15) },
      ),
      rir: fc.oneof(
        { weight: 1, arbitrary: fc.integer({ min: 0, max: 5 }) },
        { weight: 1, arbitrary: fc.constantFrom(4, 5) },
        { weight: 2, arbitrary: fc.constant(2) },
      ),
    });
    type SesionSemana = typeof sesionSemana extends fc.Arbitrary<infer T> ? T : never;
    const arb = fc.record({
      kg: fc.integer({ min: 1, max: 200 }), // × 0,25 kg: cargas livianas, donde el menor salto pasa el 10 %
      paso: fc.constantFrom(...PASOS),
      min: fc.integer({ min: 4, max: 12 }),
      estricto: fc.boolean(),
      baja: fc.integer({ min: 1, max: 8 }), // × 0,25 kg: cuánto baja a mano una sesión de la semana
      // Sesiones de la semana al azar, o la plantilla del segundo salto (baja a mano, salta desde ahí y vuelve a la carga
      // de antes), con reps y RIR al azar: la que tiene que frenar «una vez por semana».
      semana: fc.oneof(
        { weight: 3, arbitrary: fc.array<SesionSemana>(sesionSemana, { minLength: 0, maxLength: 3 }) },
        {
          weight: 1,
          arbitrary: fc.tuple(sesionSemana, sesionSemana, sesionSemana).map(([a, b, c]): SesionSemana[] => [
            { ...a, carga: "baja" as const },
            { ...b, carga: "salto-desde-baja" as const },
            { ...c, carga: "antes" as const },
          ]),
        },
      ),
    });
    fc.assert(
      fc.property(arb, ({ kg, paso, min, estricto, baja, semana }) => {
        const def = (offset: number, hora: number, carga: number, reps: number, rir: number): DefSesion => ({
          offset,
          hora,
          estado: "completa",
          plan: 3,
          trabajo: 3,
          calentamiento: false,
          min,
          max: 15,
          kg: carga,
          lb: false,
          menor: false,
          perfecta: false,
          series: Array.from({ length: 6 }, () => ({ reps, rir, dolor: 0, punzante: false })),
        });
        // Viernes 27/11: todas en 15 con RIR 3. Esta semana: sesiones con la carga del salto (si el paso cae en la grilla
        // de 0,25 kg) o con la de antes.
        const saltoKg = kg + paso / 25;
        const bajaKg = Math.max(1, kg - baja);
        const cargaDe = { antes: kg, salto: saltoKg, baja: bajaKg, "salto-desde-baja": bajaKg + paso / 25 };
        const defs = [
          def(5, 18, kg, 15, 3),
          // Una sesión por día desde el lunes 30/11 (hasta el miércoles 2/12); el caso se mira el jueves.
          ...semana.map((x, i) => def(2 - i, 9 + i, cargaDe[x.carga], x.reps, x.rir)),
        ];
        const zonas = estricto ? ["lumbar"] : [];
        const caso = armarCaso(defs, [], paso, 1, "kg", zonas, zonas, [], false, null, 0, 1);
        const s = sugerir(caso);
        const v = oraculo(caso);
        expect(sugerir(caso, true)).toEqual(s);
        if (v.cota === null || s.carga === null) return;
        const refInicial = kg * 25;
        // La referencia no cambia con el salto (D138); lo que cambia es el tope de la semana.
        expect(s.datos.referencia ?? 0).toBeLessThanOrEqual(refInicial);
        const topeRef = Math.floor((refInicial * (1000 + TOPE_SEMANA[modoDe(estricto)])) / 1000);
        if ((s.topeSemana ?? 0) > topeRef && !SALTOS_SIN_TOPE.has(s.regla)) ajustadas++;
        // El tope del aviso no pasa el que deriva el oráculo de lo registrado (ni la carga del salto sugerido).
        const topeAviso = SALTOS_SIN_TOPE.has(s.regla) ? Math.max(v.topeSemana ?? 0, s.carga) : v.topeSemana;
        // Con historial en kg hay referencia: un tope null no deja avisar y cuenta como violación.
        expect(s.topeSemana ?? Number.POSITIVE_INFINITY, v.motivos.join(", ")).toBeLessThanOrEqual(
          topeAviso ?? Number.POSITIVE_INFINITY,
        );
        if (s.regla === "salto-menos-reps") {
          menosReps++;
          expect(estricto, "salto con menos reps en modo estricto").toBe(false);
          expect(v.faltaSaltoMenosReps?.(s.carga, s.repsMax) ?? null, v.motivos.join(", ")).toBeNull();
          expect(s.carga, v.motivos.join(", ")).toBeLessThanOrEqual(
            Math.min(v.cotaFrenos ?? Number.POSITIVE_INFINITY, 50_000, v.saltoAdmitido ?? Number.POSITIVE_INFINITY),
          );
          // Escribir la carga sugerida no muestra el aviso del tope semanal (REQ-F6-03, D138); una mayor sí.
          expect(s.carga).toBeLessThanOrEqual(s.topeSemana ?? Number.NEGATIVE_INFINITY);
          expect(s.carga * 100).toBeLessThanOrEqual(refInicial * TOPE_SALTO_MENOS_REPS);
        } else if (s.regla === "salto-holgura") {
          holguras++;
          expect(estricto, "salto por margen en modo estricto").toBe(false);
          expect(v.faltaHolgura?.(s.carga, s.repsMax) ?? null, v.motivos.join(", ")).toBeNull();
          expect(s.carga, v.motivos.join(", ")).toBeLessThanOrEqual(
            Math.min(v.cotaFrenos ?? Number.POSITIVE_INFINITY, 50_000),
          );
          // Escribir la carga sugerida no muestra el aviso del tope semanal (REQ-F6-03).
          expect(s.carga).toBeLessThanOrEqual(s.topeSemana ?? Number.NEGATIVE_INFINITY);
        } else {
          const cota = s.regla === "salto-minimo" ? (v.cotaSalto ?? v.cota) : v.cota;
          expect(s.carga, v.motivos.join(", ")).toBeLessThanOrEqual(cota);
        }
      }),
      { numRuns: 5000, seed: SEMILLA + 4 },
    );
    // No es vacío: hay saltos con menos reps y hay semanas que siguen con el tope en la carga del salto.
    expect(menosReps).toBeGreaterThan(100);
    expect(ajustadas).toBeGreaterThan(50);
    expect(holguras).toBeGreaterThan(50);
  });

  it("TST-F6-044 sentadilla con 100 kg de referencia, rango completo con RIR 2 y paso de 2,5 kg: 4 sesiones en la semana dan 102,5, 105, 107,5 y 110 kg, y la quinta sigue en 110", () => {
    const lunes = new Date(2026, 10, 30, 18, 0).getTime(); // lunes 30/11/2026
    const previo = new Date(2026, 10, 27, 18, 0).getTime(); // viernes anterior: referencia de la semana
    const base: Omit<DefSesion, "offset" | "kg"> = {
      hora: 18,
      estado: "completa",
      plan: 3,
      trabajo: 3,
      calentamiento: false,
      min: 6,
      max: 10,
      lb: false,
      menor: false,
      perfecta: false,
      series: Array.from({ length: 6 }, () => ({ reps: 10, rir: 2, dolor: 0, punzante: false })),
    };
    const diasDesdeBase = (t: number) => Math.round((AHORA_BASE - t) / MS_DIA);
    const sugerencias: number[] = [];
    const defs: DefSesion[] = [{ ...base, offset: diasDesdeBase(previo), kg: 400 }]; // 100 kg
    for (let i = 0; i < 5; i++) {
      const dia = lunes + i * MS_DIA;
      const caso = armarCaso(defs, [], 250, 1, "kg", [], [], [], false, null, 0, 0);
      // "Ahora" es el día siguiente a la última sesión hecha de esta semana.
      const casoAhora: Caso = { ...caso, ahora: Math.max(dia, lunes) + 6 * 3_600_000 };
      const s = sugerir(casoAhora);
      sugerencias.push(s.carga ?? 0);
      const kgNuevo = Math.round((s.carga ?? 0) / 25);
      defs.push({ ...base, offset: diasDesdeBase(dia), kg: kgNuevo });
    }
    expect(sugerencias.slice(0, 5).map((c) => c / 100)).toEqual([102.5, 105, 107.5, 110, 110]);
  });
});
