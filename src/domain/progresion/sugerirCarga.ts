// REQ-F6-01 · REQ-F6-02 · REQ-F6-03 · REQ-F6-12 · REQ-F6-15 · TST-F6-001 · TST-F6-002 · TST-F6-003 · TST-F6-004 · TST-F6-005 · TST-F6-006 · TST-F6-052 · TST-F6-007 · TST-F6-008 · TST-F6-009 · TST-F6-051 · TST-F6-034 · TST-F6-035 · TST-F6-040 · TST-F6-041 · TST-F6-018 · TST-F6-053 · TST-F6-054 · TST-F6-055 · TST-F6-056 · TST-F6-057 · TST-F6-058 · TST-F6-059 · TST-F6-060 · TASK-D3-03 · TASK-D3-09 · TASK-D3-12 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TST-F6-063 · TASK-D3-13
// Sugerencia de carga (DES-D3-03). Función pura: la hora entra como argumento y el resultado no depende del orden de carga.
import { diasEntre, semanaDe } from "../tiempo";
import type {
  BajadaCarga,
  Centesimas,
  ContextoCarga,
  EjercicioCarga,
  Instante,
  ReglaCarga,
  Serie,
  Sesion,
  Sugerencia,
} from "../tipos";
import { compararSesiones, ordenarSeries, ordenarSesiones } from "../tipos";
import { motivosInvalidos, RANGOS, relojAtrasado, separarSeries } from "../validacion";
import {
  bajadaGanadora,
  bajadasDeCarga,
  diasSinEntrenar,
  esMalaSesion,
  frenoPorDolor,
  hayCorteDolor,
  PORCENTAJE_DESBLOQUEO,
  PORCENTAJE_MALA_SESION,
  porcentajePorPausa,
  rangoBajado,
} from "./bajadas";
import { cargaInicial, datosIniciales } from "./inicial";
import {
  acotarSemanal,
  kgTexto,
  maximoPorTope,
  SALTO_REPS,
  SALTO_SEGUNDOS,
  superaTope,
  TOPE_REPS,
  TOPE_SALTO_MINIMO,
  TOPE_SEGUNDOS,
  TOPES,
} from "./topes";
import { esModoEstricto } from "./zonas";

export type HistorialPatron = { sesiones: readonly Sesion[]; series: readonly Serie[] };

/** Una sesión terminada con las series de trabajo de este ejercicio, en el orden fijo. */
type RegistroEjercicio = {
  sesion: Sesion;
  trabajo: Serie[];
  /** Series planificadas válidas: las primeras N de la sesión en el orden fijo, sin reemplazar las inválidas por extras. */
  plan: Serie[];
  /** Alguna de las series planificadas está fuera de PAR-40: no se sube. */
  planInvalida: boolean;
  /** Series planificadas de la foto del plan, o null si el ejercicio no estaba en la foto. */
  planificadas: number | null;
  rango: { min: number; max: number } | null;
};

const terminada = (s: Sesion) => s.estado === "completa" || s.estado === "incompleta";

/** Las series de cada sesión, cada lista en el orden de entrada: una pasada en vez de una por sesión (REQ-F5-15). */
function agruparPorSesion(series: readonly Serie[]): Map<string, Serie[]> {
  const porSesion = new Map<string, Serie[]>();
  for (const s of series) {
    const lista = porSesion.get(s.sesionId);
    if (lista === undefined) porSesion.set(s.sesionId, [s]);
    else lista.push(s);
  }
  return porSesion;
}

function registros(ejercicio: EjercicioCarga, h: HistorialPatron): { regs: RegistroEjercicio[]; marcadas: string[] } {
  const sesiones = ordenarSesiones(h.sesiones.filter(terminada));
  const propias = ordenarSeries(h.series, h.sesiones).filter((s) => s.ejercicioId === ejercicio.id);
  // Paso 1: se ignoran las series fuera de PAR-40 y quedan marcadas para revisión (también las de calentamiento).
  const { validas, marcadas } = separarSeries(propias, ejercicio.modo);
  const validasIds = new Set(validas.map((s) => s.id));
  const regs: RegistroEjercicio[] = [];
  const propiasDeSesion = agruparPorSesion(propias);
  for (const sesion of sesiones) {
    const trabajoTodas = (propiasDeSesion.get(sesion.id) ?? []).filter((s) => !s.calentamiento);
    const foto = sesion.fotoPlan.find((e) => e.ejercicioId === ejercicio.id);
    const planificadas = foto === undefined ? null : foto.series;
    // Las planificadas son las primeras N tal como se cargaron; una inválida no se reemplaza por una extra.
    const planTodas = planificadas === null ? trabajoTodas : trabajoTodas.slice(0, planificadas);
    const plan = planTodas.filter((s) => validasIds.has(s.id));
    if (plan.length === 0) continue;
    regs.push({
      sesion,
      trabajo: trabajoTodas.filter((s) => validasIds.has(s.id)),
      plan,
      planInvalida: plan.length < planTodas.length,
      planificadas,
      rango: foto === undefined ? null : { min: foto.repsMin, max: foto.repsMax },
    });
  }
  return { regs, marcadas };
}

const baseDe = (r: RegistroEjercicio): Centesimas => Math.min(...r.plan.map((s) => s.carga));

function cumple(
  ejercicio: EjercicioCarga,
  r: RegistroEjercicio,
  base: Centesimas,
  max: number,
  rirExigido: number,
): boolean {
  if (r.planificadas === null || r.planificadas <= 0 || r.planInvalida || r.plan.length < r.planificadas) return false;
  return r.plan.every((s) => {
    if (s.rir === null || s.rir < rirExigido) return false;
    if (ejercicio.modo === "segundos") return s.segundos !== null && s.segundos >= max;
    if (ejercicio.modo === "kg" && s.carga !== base) return false;
    return s.reps !== null && s.reps >= max;
  });
}

function rangoVigente(r: RegistroEjercicio, contexto: ContextoCarga): { min: number; max: number } {
  if (contexto.rutina !== null && contexto.rutina.creadaEn > r.sesion.inicio) {
    return { min: contexto.rutina.repsMin, max: contexto.rutina.repsMax };
  }
  return (
    r.rango ??
    (contexto.rutina === null ? { min: 0, max: 0 } : { min: contexto.rutina.repsMin, max: contexto.rutina.repsMax })
  );
}

/**
 * DES-D3-09: el techo de la base cuando, después de la última sesión normal del ejercicio, hay sesiones de descarga de ese
 * ejercicio. La progresión ignora las marcadas, pero si en la descarga la carga bajó por una regla (pausa, mala sesión,
 * desbloqueo) o la persona la bajó (dolor), volver a la carga de la última normal saltearía esa bajada: los días sin
 * entrenar ya se cuentan desde la marcada. El techo es lo más alto entre la mayor carga de trabajo registrada en la última
 * sesión marcada y la que se sugería al empezarla (calculada con el historial anterior a ella, en descarga, sin subir; esa
 * a su vez ya mira las marcadas anteriores). Una descarga normal no cambia nada: la carga sugerida en la descarga es la de
 * antes. Sin sesiones marcadas después de la última normal, null.
 */
function topeDeVuelta(
  ejercicio: EjercicioCarga,
  historial: HistorialPatron,
  contexto: ContextoCarga,
  todos: readonly RegistroEjercicio[],
  ultima: RegistroEjercicio,
): Centesimas | null {
  const marcadas = todos.filter((r) => r.sesion.descarga === true && compararSesiones(r.sesion, ultima.sesion) > 0);
  const ultimaMarcada = marcadas[marcadas.length - 1];
  if (ultimaMarcada === undefined || ultimaMarcada.trabajo.length === 0) return null;
  const registrada = Math.max(...ultimaMarcada.trabajo.map((s) => s.carga));
  const sesiones = historial.sesiones.filter((s) => compararSesiones(s, ultimaMarcada.sesion) < 0);
  const ids = new Set(sesiones.map((s) => s.id));
  const sugerida = sugerirCarga(
    ejercicio,
    { sesiones, series: historial.series.filter((s) => ids.has(s.sesionId)) },
    { ...contexto, enDescarga: true },
    ultimaMarcada.sesion.inicio,
  ).carga;
  return sugerida === null ? registrada : Math.max(registrada, sugerida);
}

export function sugerirCarga(
  ejercicio: EjercicioCarga,
  historial: HistorialPatron,
  contexto: ContextoCarga,
  ahora: Instante,
): Sugerencia {
  if (!Number.isFinite(ahora)) {
    // La hora no sirve: no hay nada que calcular ni nada que subir.
    return {
      carga: null,
      repsMin: 0,
      repsMax: null,
      segMax: null,
      regla: "sin-sugerencia",
      explicacion: "Sin sugerencia: la fecha del dispositivo no es válida. Revisá el reloj.",
      datos: datosIniciales(TOPES.normal.rir),
      topeSesion: null,
      topeSemana: null,
    };
  }
  const estricto = esModoEstricto(ejercicio, contexto, ahora).estricto;
  const topes = estricto ? TOPES.estricto : TOPES.normal;
  const { regs: todos, marcadas } = registros(ejercicio, historial);
  // DES-D3-09 (PAR-78): las sesiones marcadas como de descarga (empezadas con la foto reducida) no cuentan para subir, para
  // la bajada por mala sesión ni para la base y la referencia del tope semanal. Se decide por la marca de cada sesión, no
  // por la semana: así una sesión normal de la misma semana (antes de empezar la descarga) sigue contando, y una empezada
  // con la foto reducida nunca cuenta como normal. Sí cuentan como días entrenados (pausa por ejercicio, PAR-37) y para el
  // dolor (paso 6, que lee todo el historial). Mientras se registra una sesión de descarga (la en curso) no se sube.
  const regs = todos.filter((r) => r.sesion.descarga !== true);
  // `contexto.enDescarga`: la semana actual es de descarga aunque no haya una sesión marcada en curso (la previa, o el
  // resumen al terminar una sesión de descarga): tampoco se sube.
  const enDescarga =
    contexto.enDescarga === true || historial.sesiones.some((s) => s.estado === "en curso" && s.descarga === true);
  // Reloj atrasado: `ahora` es anterior al instante de la última sesión (inicio o última serie confirmada).
  let ultimoInstante: number | null = null;
  const verInstante = (t: number) => {
    if (Number.isFinite(t) && (ultimoInstante === null || t > ultimoInstante)) ultimoInstante = t;
  };
  for (const x of historial.sesiones) verInstante(x.inicio);
  for (const x of historial.series) verInstante(x.confirmadaEn);
  const reloj = relojAtrasado(ahora, ultimoInstante);
  const ultima = regs[regs.length - 1];
  if (ultima === undefined) {
    // Paso 2: primera vez en este ejercicio (D20).
    const inicial = cargaInicial(ejercicio, contexto);
    return {
      ...inicial,
      datos: {
        ...inicial.datos,
        rirExigido: topes.rir,
        estricto,
        marcadasParaRevision: marcadas,
        relojAtrasado: reloj,
        diasSinEjercicio: null,
      },
    };
  }
  const rango = rangoVigente(ultima, contexto);
  const lunes = semanaDe(ahora);
  const antesDelLunes = regs.filter((r) => r.sesion.diaLogico < lunes);
  const refReg = antesDelLunes[antesDelLunes.length - 1] ?? regs.find((r) => r.sesion.diaLogico >= lunes) ?? ultima;
  const sinCarga = ejercicio.modo !== "kg";
  const topeVuelta = sinCarga ? null : topeDeVuelta(ejercicio, historial, contexto, todos, ultima);
  const baseUltima = sinCarga ? null : baseDe(ultima);
  const base = baseUltima === null ? null : Math.min(baseUltima, topeVuelta ?? baseUltima);
  // La vuelta de una descarga que vino más liviana por una bajada no retoma la carga vieja (ver `topeDeVuelta`).
  const vueltaLimitada = base !== null && baseUltima !== null && base < baseUltima;
  let referencia = sinCarga ? null : Math.min(baseDe(refReg), topeVuelta ?? baseDe(refReg));
  const rirExigido = topes.rir;
  const seriesPlan = ultima.plan;
  const cumpleSubida = cumple(ejercicio, ultima, base ?? 0, rango.max, rirExigido);

  // Paso 6: freno por dolor del patrón (se lee en todas las series, de cualquier sesión, también válidas o no).
  // [SUPUESTO] Un ejercicio con dolor que no está en `contexto.patrones` frena todos los patrones mientras dure la
  // ventana (fail-closed) y `datos.dolorSinPatron` lo indica.
  const patronDe = (id: string) => (id === ejercicio.id ? ejercicio.patron : contexto.patrones[id]);
  const seriesDeSesion = agruparPorSesion(historial.series);
  const porSesion = ordenarSesiones(historial.sesiones)
    .map((sesion) => {
      const propias = seriesDeSesion.get(sesion.id) ?? [];
      const delPatron = propias.filter((x) => patronDe(x.ejercicioId) === ejercicio.patron);
      const sinPatron = propias.filter((x) => patronDe(x.ejercicioId) === undefined && hayCorteDolor(x));
      return { sesion, delPatron, sinPatron, series: [...delPatron, ...sinPatron] };
    })
    .filter((x) => x.series.length > 0);
  const terminadasP = porSesion.filter((x) => terminada(x.sesion));
  const abiertasP = porSesion.filter((x) => !terminada(x.sesion));
  const frenado = frenoPorDolor(terminadasP, abiertasP);
  const dolorSinPatron = frenado && [...terminadasP.slice(-2), ...abiertasP].some((x) => x.sinPatron.length > 0);
  // Pausa por ejercicio (PAR-37, D77): los días se cuentan desde la última sesión terminada de este ejercicio (la que da
  // la base). Para el escalón, el patrón cuenta como entrenado con una sesión terminada con series de trabajo de otro
  // ejercicio del mismo patrón. [SUPUESTO] Ante la duda, sin escalón: no lo dan las sesiones abiertas, las de solo
  // calentamiento, las de series fuera de rango (PAR-40), ni un ejercicio que no está en `contexto.patrones`. Del otro
  // ejercicio no se conoce el modo: la serie vale si está en rango contada en repeticiones o en segundos.
  const serieEnRango = (serie: Serie) =>
    motivosInvalidos(serie, "kg").length === 0 || motivosInvalidos(serie, "segundos").length === 0;
  const otrasDelPatron = terminadasP.filter((x) =>
    x.delPatron.some((serie) => serie.ejercicioId !== ejercicio.id && !serie.calentamiento && serieEnRango(serie)),
  );
  const diasSinPatronHasta = (hasta: (dia: string) => number, antesDe?: Sesion): number | null => {
    const previas =
      antesDe === undefined ? otrasDelPatron : otrasDelPatron.filter((x) => compararSesiones(x.sesion, antesDe) < 0);
    const ultimaOtra = previas[previas.length - 1];
    return ultimaOtra === undefined ? null : hasta(ultimaOtra.sesion.diaLogico);
  };
  // Los días sin el ejercicio se cuentan desde su última sesión terminada, también si fue de descarga (se entrenó).
  const ultimaEntrenada = todos[todos.length - 1] ?? ultima;
  const diasSinEjercicio = diasSinEntrenar(ultimaEntrenada.sesion.diaLogico, ahora);
  const diasSinOtro = diasSinPatronHasta((dia) => diasSinEntrenar(dia, ahora));
  // La última sesión del propio ejercicio también es del patrón: diasSinPatron ≤ diasSinEjercicio.
  const diasSinPatron = diasSinOtro === null ? diasSinEjercicio : Math.min(diasSinOtro, diasSinEjercicio);

  // Paso 5: bajadas (cada una sobre la base; gana la más baja, sin acumular).
  const ultimasDos = regs.slice(-2);
  const dosMalas =
    ultimasDos.length === 2 && ultimasDos.every((r) => esMalaSesion(r.trabajo, r.rango?.min ?? null, ejercicio.modo));
  const desbloqueo = contexto.desbloqueos
    .filter((d) => d.ejercicioId === ejercicio.id)
    .reduce<number | null>((m, d) => (m === null || d.fecha > m ? d.fecha : m), null);
  const desbloqueoPendiente = desbloqueo !== null && desbloqueo > ultima.sesion.inicio;

  // D28: si la primera sesión de esta semana vino de una bajada (pausa, mala sesión o desbloqueo), la referencia semanal
  // es el mínimo entre la referencia y la carga bajada durante toda la semana, no solo en la sesión siguiente.
  const primeraSemana = regs.find((r) => r.sesion.diaLogico >= lunes);
  const previaAlLunes = antesDelLunes[antesDelLunes.length - 1];
  if (!sinCarga && referencia !== null && primeraSemana !== undefined && previaAlLunes !== undefined) {
    const baseP = baseDe(previaAlLunes);
    const diaVuelta = primeraSemana.sesion.diaLogico;
    // Una sesión de descarga entre medio también es un día entrenado: la vuelta de la descarga no es una pausa.
    const previasTodas = todos.filter((r) => compararSesiones(r.sesion, primeraSemana.sesion) < 0);
    const entrenadaAntes = previasTodas[previasTodas.length - 1] ?? previaAlLunes;
    const sinEjercicioAntes = diasEntre(entrenadaAntes.sesion.diaLogico, diaVuelta);
    const sinOtroAntes = diasSinPatronHasta((dia) => diasEntre(dia, diaVuelta), primeraSemana.sesion);
    const dosAntes = antesDelLunes.slice(-2);
    const desbloqueoAntes = contexto.desbloqueos.some(
      (d) =>
        d.ejercicioId === ejercicio.id &&
        d.fecha > previaAlLunes.sesion.inicio &&
        d.fecha <= primeraSemana.sesion.inicio,
    );
    const bajadaSemana = bajadaGanadora(
      bajadasDeCarga({
        base: baseP,
        paso: ejercicio.paso,
        cargaMinima: ejercicio.cargaMinima,
        diasSinEjercicio: sinEjercicioAntes,
        diasSinPatron: sinOtroAntes === null ? sinEjercicioAntes : Math.min(sinOtroAntes, sinEjercicioAntes),
        dosMalas:
          dosAntes.length === 2 && dosAntes.every((r) => esMalaSesion(r.trabajo, r.rango?.min ?? null, ejercicio.modo)),
        desbloqueoPendiente: desbloqueoAntes,
      }).filter((b) => b.carga < baseP),
    );
    if (bajadaSemana !== null) referencia = Math.min(referencia, bajadaSemana.carga);
  }

  let regla: ReglaCarga = ultima.planificadas === null ? "sin-plan" : "misma-carga";
  let carga: Centesimas | null = base;
  let subeRango = false;
  let bajadas: BajadaCarga[] = [];
  let bajaMax: { porcentaje: number; regla: ReglaCarga } | null = null;

  // Rango: sube +2 reps (o +5 s) hasta 15 reps (60 s) contando desde lo logrado; al llegar, propone una variante.
  // `logrado` = el mínimo de reps (o segundos) de las series planificadas, nunca menos que el tope del rango vigente y
  // acotado al techo; solo cuenta si se cumplió la subida (D108).
  const salto = ejercicio.modo === "segundos" ? SALTO_SEGUNDOS : SALTO_REPS;
  const techo = ejercicio.modo === "segundos" ? TOPE_SEGUNDOS : TOPE_REPS;
  const hechoDe = (x: Serie) => (ejercicio.modo === "segundos" ? x.segundos : x.reps) ?? rango.max;
  const logrado = cumpleSubida ? Math.min(techo, Math.max(rango.max, Math.min(...seriesPlan.map(hechoDe)))) : rango.max;
  const alTecho = logrado >= techo || rango.max >= techo;

  // Paso 7: progresión. Sube solo con todas las series planificadas hechas, con la carga base, al tope y con el RIR exigido.
  const subir = cumpleSubida && !frenado && !reloj && !enDescarga;
  if (cumpleSubida && !subir) regla = frenado ? "freno-dolor" : reloj ? "reloj-atrasado" : "descarga";
  else if (enDescarga && (regla === "misma-carga" || regla === "sin-plan")) regla = "descarga";
  if (subir) {
    if (base !== null && referencia !== null && ejercicio.paso > 0) {
      const propuesta = base + ejercicio.paso;
      if (superaTope(propuesta, base, topes.sesion) || superaTope(propuesta, referencia, topes.semana)) {
        // D108: con todas las series al techo, el menor salto del equipo sube si no pasa el 10 % sobre la base ni el
        // tope semanal; el rango vuelve al de la rutina. En modo estricto (PAR-44) el tope es el de la sesión: no aplica.
        const topeSalto = TOPE_SALTO_MINIMO[estricto ? "estricto" : "normal"];
        if (alTecho && !superaTope(propuesta, base, topeSalto) && !superaTope(propuesta, referencia, topes.semana)) {
          carga = propuesta;
          regla = "salto-minimo";
        } else {
          subeRango = true;
        }
      } else {
        carga = propuesta;
        regla = "doble-progresion";
      }
    } else {
      subeRango = true;
    }
  }

  if (base !== null) {
    bajadas = bajadasDeCarga({
      base,
      paso: ejercicio.paso,
      cargaMinima: ejercicio.cargaMinima,
      diasSinEjercicio,
      diasSinPatron,
      dosMalas,
      desbloqueoPendiente,
    }).filter((b) => b.carga < base);
    const ganadora = bajadaGanadora(bajadas);
    if (ganadora !== null && carga !== null && ganadora.carga < carga) {
      carga = ganadora.carga;
      regla = ganadora.regla;
      subeRango = false;
      referencia = Math.min(referencia ?? ganadora.carga, ganadora.carga);
    }
  } else {
    const porcentajes: { regla: ReglaCarga; porcentaje: number }[] = [];
    if (desbloqueoPendiente) porcentajes.push({ regla: "bajada-desbloqueo", porcentaje: PORCENTAJE_DESBLOQUEO });
    const pausa = porcentajePorPausa(diasSinEjercicio, diasSinPatron);
    if (pausa > 0) porcentajes.push({ regla: "bajada-pausa", porcentaje: pausa });
    if (dosMalas) porcentajes.push({ regla: "bajada-mala-sesion", porcentaje: PORCENTAJE_MALA_SESION });
    // Sin carga en kg no hay carga que bajar: la bajada acorta el tope del rango (D29). `carga` queda en 0.
    bajadas = porcentajes.map((b) => ({ ...b, carga: 0 }));
    bajaMax = porcentajes.reduce<{ porcentaje: number; regla: ReglaCarga } | null>(
      (m, b) => (m === null || b.porcentaje > m.porcentaje ? b : m),
      null,
    );
    if (bajaMax !== null) {
      regla = bajaMax.regla;
      subeRango = false;
    }
  }

  // Paso 8: acotar siempre al tope semanal.
  let acotada = false;
  if (carga !== null && referencia !== null) {
    const r = acotarSemanal(carga, referencia, topes.semana, ejercicio.paso);
    carga = r.carga;
    acotada = r.acotada;
  }
  if (carga !== null && carga > RANGOS.cargaMax) {
    // PAR-40: ninguna salida pasa de 500 kg.
    carga = RANGOS.cargaMax;
    if (regla === "doble-progresion" || regla === "salto-minimo") regla = "misma-carga";
  }
  const esBajada = regla.startsWith("bajada-");
  if (acotada && !esBajada) {
    regla = "tope-semanal";
    subeRango = false;
  } else if (subeRango) {
    regla = "sube-rango";
  }

  // Las bajadas acortan el rango (D29); un rango vigente sobre el techo no baja.
  const nuevoMax =
    bajaMax !== null
      ? rangoBajado(rango.max, rango.min, bajaMax.porcentaje, ejercicio.modo)
      : subeRango
        ? Math.max(rango.max, Math.min(techo, logrado + salto))
        : rango.max;
  const variante: Sugerencia["variante"] =
    subeRango && alTecho
      ? { patron: ejercicio.patron, criterio: sinCarga ? "mas-dificil" : "saltos-mas-chicos" }
      : undefined;
  const bajada = bajadas.find((b) => b.regla === regla);

  const sugerencia: Sugerencia = {
    carga,
    repsMin: rango.min,
    repsMax: ejercicio.modo === "segundos" ? null : nuevoMax,
    segMax: ejercicio.modo === "segundos" ? nuevoMax : null,
    regla,
    explicacion: explicar(ejercicio, regla, {
      carga,
      base,
      referencia,
      paso: ejercicio.paso,
      series: seriesPlan.length,
      max: rango.max,
      logrado,
      nuevoMax,
      rir: rirExigido,
      sesion: topes.sesion,
      semana: topes.semana,
      variante: variante !== undefined,
      porcentaje: bajada?.porcentaje ?? 0,
      dias: diasSinEjercicio,
      escalon: porcentajePorPausa(diasSinEjercicio, diasSinPatron) < porcentajePorPausa(diasSinEjercicio, null),
      minimo: rango.min,
      vuelta: vueltaLimitada,
    }),
    datos: {
      base,
      referencia,
      rirExigido,
      estricto,
      seriesPlanificadas: ultima.planificadas ?? ultima.plan.length,
      seriesUsadas: seriesPlan.length,
      marcadasParaRevision: marcadas,
      relojAtrasado: reloj,
      dolorSinPatron,
      diasSinPatron,
      diasSinEjercicio,
      bajadas,
    },
    topeSesion: base === null ? null : maximoPorTope(base, topes.sesion),
    topeSemana: referencia === null ? null : maximoPorTope(referencia, topes.semana),
  };
  return variante === undefined ? sugerencia : { ...sugerencia, variante };
}

type DatosTexto = {
  carga: Centesimas | null;
  base: Centesimas | null;
  referencia: Centesimas | null;
  paso: Centesimas;
  series: number;
  max: number;
  /** Reps (o segundos) logradas en todas las series planificadas. */
  logrado: number;
  nuevoMax: number;
  rir: number;
  sesion: number;
  semana: number;
  variante: boolean;
  porcentaje: number;
  dias: number;
  /** La pausa bajó un escalón menos porque el patrón se entrenó con otro ejercicio en los últimos 13 días. */
  escalon: boolean;
  minimo: number;
  /** La base quedó en la carga de la última sesión de descarga, más baja que la de la última normal (`topeDeVuelta`). */
  vuelta: boolean;
};

const pct = (milesimas: number) => String(milesimas / 10).replace(".", ",");

function explicar(ejercicio: EjercicioCarga, regla: ReglaCarga, d: DatosTexto): string {
  const unidad = ejercicio.modo === "segundos" ? "s" : "reps";
  const cargaTxt = d.carga === null ? "" : `${kgTexto(d.carga)} kg: `;
  switch (regla) {
    case "doble-progresion":
      return `${cargaTxt}+${kgTexto(d.paso)} kg porque hiciste las ${d.series} series de ${d.max} con RIR ${d.rir}.`;
    case "salto-minimo":
      return `${cargaTxt}+${kgTexto(d.paso)} kg, el menor salto de tu equipo, porque hiciste las ${d.series} series de ${d.logrado} o más con RIR ${d.rir}. El rango vuelve a ${d.minimo} a ${d.max}.`;
    case "sube-rango": {
      const motivo =
        d.carga === null
          ? `hiciste las ${d.series} series de ${d.max} ${unidad} con RIR ${d.rir}`
          : `subir ${kgTexto(d.paso)} kg pasaría el tope por sesión (${pct(d.sesion)} %) o el semanal (${pct(d.semana)} %)`;
      const fin = d.variante ? ` Ya estás en ${d.nuevoMax} ${unidad}: probá una variante del mismo patrón.` : "";
      return `${cargaTxt}el tope del rango sube a ${d.nuevoMax} ${unidad} porque ${motivo}.${fin}`;
    }
    case "tope-semanal":
      return `${cargaTxt}bajamos al tope semanal (${pct(d.semana)} % sobre ${kgTexto(d.referencia ?? 0)} kg).`;
    case "bajada-mala-sesion":
      return `${cargaTxt}−${d.porcentaje} % porque 2 sesiones seguidas no llegaron al mínimo del rango (${d.minimo} ${unidad}) o terminaron con RIR 0.`;
    case "bajada-pausa":
      return `${cargaTxt}−${d.porcentaje} % porque pasaron ${d.dias} días sin hacer este ejercicio${d.escalon ? " (un escalón menos porque entrenaste el mismo patrón en los últimos 13 días)" : ""}.`;
    case "bajada-desbloqueo":
      return `${cargaTxt}−${d.porcentaje} % al volver después de desbloquear el ejercicio, con topes más bajos por 14 días.`;
    case "freno-dolor":
      return `${cargaTxt}misma carga: hubo dolor en una de las últimas 2 sesiones de este patrón, así que por ahora no se sube.`;
    case "reloj-atrasado":
      return `${cargaTxt}misma carga: la fecha del dispositivo es anterior a tu última sesión; revisá el reloj antes de subir.`;
    case "descarga":
      return `${cargaTxt}misma carga: es tu semana de descarga, con la mitad de las series y el mismo peso.`;
    case "sin-plan":
      return `${cargaTxt}misma carga: la última sesión no tenía este ejercicio en el plan, así que no se sube.`;
    default:
      if (d.vuelta)
        return `${cargaTxt}misma carga que en tu semana de descarga: antes de ella la carga había bajado, así que se retoma desde acá.`;
      return `${cargaTxt}misma carga: todavía no hiciste las ${d.series} series al tope (${d.max} ${unidad}) con RIR ${d.rir} o más.`;
  }
}
