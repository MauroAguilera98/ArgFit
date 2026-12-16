// REQ-F6-05 · TST-F6-145 · TST-F6-146 · TST-F6-147 · TST-F6-148 · TST-F6-149 · TASK-D3-21
// REQ-F6-05 · TST-F6-137 · TST-F6-140 · TST-F6-141 · TST-F6-142 · TST-F6-143 · TST-F6-144 · TASK-D3-21
// REQ-F6-05 · TST-F6-131 · TST-F6-132 · TST-F6-133 · TST-F6-134 · TST-F6-136 · TST-F6-137 · TASK-D3-20
// REQ-F6-04 · REQ-F6-05 · TST-F6-010 · TST-F6-011 · TST-F6-012 · TST-F6-013 · TST-F6-014 · TST-F6-045 · TST-F6-046 · TST-F6-015 · TASK-D3-05 · TASK-D1-06
// Dolor, bloqueos y desbloqueos (DES-D3-04). Funciones puras. El freno por patrón (sin subidas en las 2 sesiones
// siguientes) vive en `bajadas.ts` / `sugerirCarga.ts` y se reutiliza: acá solo se decide qué pasa con el ejercicio.
import { alternativaPara, type PerfilDisponible } from "../disponible";
import { diaLogico, diasEntre } from "../tiempo";
import type { Bloqueo, Confirmacion, Desbloqueo, EjercicioBase, Serie, Sesion } from "../tipos";
import { ordenarSeries, ordenarSesiones } from "../tipos";
import { dolorValido } from "../validacion";
import { hayCorteDolor } from "./bajadas";
import { type DolorZona, ZONA_OTRA, zonasDe, zonasDolorVigentes } from "./zonas";

/** Tipo de la confirmación que desbloquea un ejercicio (PAR-35). [SUPUESTO] el nombre lo fija F6; acá se lee, no se crea. */
export const CONFIRMACION_DESBLOQUEO = "desbloqueo";

/** Dolor de 7 o más: bloquea de entrada (PAR-35). */
const DOLOR_BLOQUEO = 7;
/**
 * Dolor de 4 o más en 2 sesiones seguidas bloquea (PAR-35): en el mismo ejercicio, o en la misma zona aunque sea en
 * ejercicios distintos (D145).
 */
const DOLOR_REPETIDO = 4;

const dolorDesde = (s: Pick<Serie, "dolor">, minimo: number) => dolorValido(s.dolor) && s.dolor >= minimo;
/**
 * [SUPUESTO] Un dolor fuera de 0 a 10 (o no entero) no se puede leer: ante la duda corta y bloquea (fail-closed), igual
 * que un dolor de 7 o más. La spec no define el caso.
 */
const dolorIlegible = (s: Pick<Serie, "dolor">) => !dolorValido(s.dolor);
const terminada = (s: Pick<Sesion, "estado">) => s.estado === "completa" || s.estado === "incompleta";
/** Cuándo se escribió la serie: la hora de la serie, salvo en una sesión cargada después, que se escribió al crearla. */
const escritaEn = (s: Serie, sesiones: ReadonlyMap<string, Sesion>): number => {
  const sesion = sesiones.get(s.sesionId);
  return sesion?.cargadaDespues === true ? Math.max(s.confirmadaEn, sesion.creadaEn) : s.confirmadaEn;
};

export type HistorialDolor = { sesiones: readonly Sesion[]; series: readonly Serie[] };

export type EntornoDolor = {
  zonasDeclaradas: readonly string[];
  perfil: PerfilDisponible;
  /** Ids de ejercicios bloqueados. */
  bloqueados: readonly string[];
  /** Biblioteca más los ejercicios propios, ya como fichas. */
  ejercicios: readonly EjercicioBase[];
};

export type ReaccionDolor = {
  /** Se termina el ejercicio en esta sesión, sin más series. */
  cortar: boolean;
  /** Se bloquea el ejercicio y sale de la rutina (la escritura la hace la transacción de la serie). */
  bloquear: boolean;
  /** Falta saber la zona del dolor: se pregunta con 1 toque. */
  pedirZona: boolean;
  /** Alternativa que no carga las zonas declaradas ni la del dolor, disponible y no bloqueada. */
  alternativa: EjercicioBase | null;
  /** Se cortó pero no queda ninguna alternativa: se dice y la sesión sigue con el próximo ejercicio. */
  sinAlternativa: boolean;
  sugerirProfesional: boolean;
};

type SesionDelEjercicio = { sesion: Sesion; series: Serie[]; alto: boolean };

/** Las sesiones que incluyen el ejercicio, en el orden fijo, con la marca de si tuvieron dolor de 4 o más. */
function sesionesDelEjercicio(
  ejercicioId: string,
  sesiones: readonly Sesion[],
  series: readonly Serie[],
): SesionDelEjercicio[] {
  const propias = ordenarSeries(
    series.filter((s) => s.ejercicioId === ejercicioId),
    sesiones,
  );
  return ordenarSesiones(sesiones)
    .map((sesion) => {
      const delaSesion = propias.filter((s) => s.sesionId === sesion.id);
      return { sesion, series: delaSesion, alto: delaSesion.some((s) => dolorDesde(s, DOLOR_REPETIDO)) };
    })
    .filter((x) => x.series.length > 0);
}

/**
 * D145: las zonas en las que la serie tuvo dolor de 4 o más (PAR-35). Sin zona o con "otra zona" no se sabe dónde fue, así
 * que no cruza con otro ejercicio `[SUPUESTO D145]`; la zona anterior "codo y muñeca" cuenta para las dos (`zonasDe`).
 */
const zonasAltas = (s: Pick<Serie, "dolor" | "zonaDolor">): string[] =>
  s.zonaDolor === null || s.zonaDolor === ZONA_OTRA || !dolorDesde(s, DOLOR_REPETIDO) ? [] : zonasDe(s.zonaDolor);

type SesionConSeries = { sesion: Sesion; series: Serie[] };

/** D145: las sesiones con al menos una serie (de cualquier ejercicio), en el orden fijo, con sus series. */
function sesionesConSeries(sesiones: readonly Sesion[], series: readonly Serie[]): SesionConSeries[] {
  const ordenadas = ordenarSeries(series, sesiones);
  return ordenarSesiones(sesiones)
    .map((sesion) => ({ sesion, series: ordenadas.filter((s) => s.sesionId === sesion.id) }))
    .filter((x) => x.series.length > 0);
}

/** D145: alguna serie de la sesión tuvo dolor de 4 o más en alguna de esas zonas. */
const altaEnZona = (x: SesionConSeries | undefined, zonas: readonly string[]): boolean =>
  x?.series.some((s) => zonasAltas(s).some((z) => zonas.includes(z))) === true;

/**
 * D145 (Mauro: "Por zona"): la serie tuvo dolor de 4 o más en una zona conocida y la sesión terminada vecina (la regla de
 * vecina de siempre, pero entre todas las sesiones con series y no solo las del ejercicio) tuvo dolor de 4 o más en la
 * misma zona, en cualquier ejercicio. `[SUPUESTO D145]` una sesión sin ninguna serie no corta la seguidilla.
 */
function vecinaAltaEnZona(serie: Serie, sesiones: readonly Sesion[], series: readonly Serie[]): boolean {
  const zonas = zonasAltas(serie);
  if (zonas.length === 0) return false;
  const lista = sesionesConSeries(sesiones, series);
  const i = lista.findIndex((x) => x.sesion.id === serie.sesionId);
  const previas = lista.filter(
    (x, j) =>
      terminada(x.sesion) && (i >= 0 ? j < i : x.sesion.inicio < serie.confirmadaEn) && x.sesion.id !== serie.sesionId,
  );
  const siguiente = i >= 0 ? lista[i + 1] : undefined;
  return (
    altaEnZona(previas[previas.length - 1], zonas) ||
    (siguiente !== undefined && terminada(siguiente.sesion) && altaEnZona(siguiente, zonas))
  );
}

/**
 * D145: una seguidilla de dolor por zona: 2 sesiones terminadas seguidas (entre las que tienen series) con dolor de 4 o más
 * en la misma zona, aunque sea en ejercicios distintos.
 */
export type SeguidillaZona = {
  zona: string;
  /** Ids de las series de las 2 sesiones con dolor de 4 o más en esa zona: su bloqueo, si lo tienen, lleva el mismo id. */
  series: string[];
  /** La hora de la última de esas series. */
  fecha: number;
};

/**
 * D145: las seguidillas por zona, una por cada par de sesiones terminadas seguidas (entre las que tienen series) con dolor
 * de 4 o más en la misma zona. Sin zona o con "otra zona" no cuentan. Sale de lo ya guardado: no hay un dato nuevo que
 * guardar.
 */
export function seguidillasPorZona(sesiones: readonly Sesion[], series: readonly Serie[]): SeguidillaZona[] {
  const lista = sesionesConSeries(sesiones, series).filter((x) => terminada(x.sesion));
  const salida: SeguidillaZona[] = [];
  lista.forEach((x, j) => {
    const anterior = lista[j - 1];
    if (anterior === undefined) return;
    const deEsta = new Set(x.series.flatMap(zonasAltas));
    const comunes = [...new Set(anterior.series.flatMap(zonasAltas).filter((z) => deEsta.has(z)))].sort();
    for (const zona of comunes) {
      const delPar = [...anterior.series, ...x.series].filter((s) => zonasAltas(s).includes(zona));
      salida.push({
        zona,
        series: delPar.map((s) => s.id),
        fecha: Math.max(...delPar.map((s) => s.confirmadaEn)),
      });
    }
  });
  return salida;
}

/**
 * D145: las zonas con dolor de 4 o más en 2 sesiones terminadas seguidas (entre las que tienen series), aunque sea en
 * ejercicios distintos, con la fecha de la última de esas series. Cuánto se evitan lo decide `zonasDolorSinDesbloquear`.
 */
export function zonasDolorRepetido(sesiones: readonly Sesion[], series: readonly Serie[]): DolorZona[] {
  const ultimas = new Map<string, number>();
  for (const x of seguidillasPorZona(sesiones, series)) {
    ultimas.set(x.zona, Math.max(ultimas.get(x.zona) ?? x.fecha, x.fecha));
  }
  return [...ultimas].map(([zona, fecha]) => ({ zona, fecha })).sort((a, b) => (a.zona < b.zona ? -1 : 1));
}

/** El bloqueo lo levanta un desbloqueo de su ejercicio con fecha posterior (uno del mismo instante no alcanza). */
const levantado = (b: Pick<Bloqueo, "ejercicioId" | "fecha">, desbloqueos: readonly Desbloqueo[]): boolean =>
  desbloqueos.some((d) => d.ejercicioId === b.ejercicioId && d.fecha > b.fecha);

/**
 * D145, cuánto rige (Mauro, 2026-12-16: "Hasta desbloquear"): las zonas que la sesión del día evita por dolor repetido. Una
 * seguidilla evita su zona mientras alguno de sus bloqueos (las filas de `bloqueos` con el id de una de sus series: el que
 * escribió la seguidilla y, si hubo, el de un dolor de 7 o más de esas mismas series) no tenga un desbloqueo posterior de
 * su ejercicio, sin plazo: es la comparación de `estadoEjercicio`, bloqueo por bloqueo. `[SUPUESTO D145]` con varios
 * bloqueos, hasta desbloquearlos a todos; una seguidilla sin ningún bloqueo escrito (por ejemplo, de antes de D145) no
 * tiene qué desbloquear y rige 14 días lógicos desde su última serie (`zonasDolorVigentes`, el plazo de D38), como antes.
 * Una seguidilla nueva después de un desbloqueo escribe su propio bloqueo y vuelve a evitar la zona.
 */
export function zonasDolorSinDesbloquear(
  seguidillas: readonly SeguidillaZona[],
  bloqueos: readonly Pick<Bloqueo, "id" | "ejercicioId" | "fecha">[],
  desbloqueos: readonly Desbloqueo[],
  ahora: number,
): string[] {
  const zonas = new Set<string>();
  for (const x of seguidillas) if (rigeSeguidilla(x, bloqueos, desbloqueos, ahora)) zonas.add(x.zona);
  return [...zonas].sort();
}

/**
 * D145: los bloqueos de la seguidilla que cuentan para levantarla: los de sus series, menos los que ya se desbloquearon
 * antes de que la seguidilla terminara (por ejemplo, el de un dolor de 7 o más en su primera sesión, desbloqueado antes de
 * la segunda). Ese desbloqueo no puede levantar una seguidilla que todavía no existía; sin ninguno que cuente, rige el plazo
 * de 14 días de una seguidilla sin bloqueo (TST-F6-151).
 */
function bloqueosDeSeguidilla<B extends Pick<Bloqueo, "id" | "ejercicioId" | "fecha">>(
  x: SeguidillaZona,
  bloqueos: readonly B[],
  desbloqueos: readonly Desbloqueo[],
): B[] {
  return bloqueos.filter(
    (b) =>
      x.series.includes(b.id) &&
      !desbloqueos.some((d) => d.ejercicioId === b.ejercicioId && d.fecha > b.fecha && d.fecha <= x.fecha),
  );
}

/** D145: si la seguidilla sigue evitando su zona (la regla de `zonasDolorSinDesbloquear`, seguidilla por seguidilla). */
function rigeSeguidilla(
  x: SeguidillaZona,
  bloqueos: readonly Pick<Bloqueo, "id" | "ejercicioId" | "fecha">[],
  desbloqueos: readonly Desbloqueo[],
  ahora: number,
): boolean {
  const propios = bloqueosDeSeguidilla(x, bloqueos, desbloqueos);
  return propios.length === 0
    ? zonasDolorVigentes([{ zona: x.zona, fecha: x.fecha }], ahora).length > 0
    : propios.some((b) => !levantado(b, desbloqueos));
}

/** D145, "Pero que cada 7 dias avise" (Mauro, 2026-12-16): cada cuántos días lógicos se recuerda la zona evitada. */
export const DIAS_RECORDATORIO_DOLOR_ZONA = 7;
/** Tipo de la confirmación que marca visto el recordatorio de una zona evitada por dolor repetido (sin esquema nuevo). */
export const CONFIRMACION_RECORDATORIO_DOLOR_ZONA = "recordatorio-dolor-zona";

/** D145: el recordatorio de una zona que la sesión del día evita por dolor repetido. */
export type RecordatorioDolorZona = {
  /** Id determinista de su fila en `confirmaciones` (tipo `recordatorio-dolor-zona`): zona y desde cuándo se evita. */
  id: string;
  zona: string;
  /** Desde cuándo se evita: el bloqueo más nuevo de la seguidilla (sin bloqueo, su última serie). */
  desde: number;
  /** Los ejercicios que bloqueó y siguen sin desbloquear, del bloqueo más viejo al más nuevo. Vacía: vence sola. */
  ejercicios: string[];
  /** La marca de 7 días que toca: 1 desde el día 7, 2 desde el día 14… */
  marca: number;
};

/** El id de la fila que marca visto el recordatorio de esa zona evitada desde `desde`. */
export const idRecordatorioDolorZona = (zona: string, desde: number): string =>
  `${CONFIRMACION_RECORDATORIO_DOLOR_ZONA}:${zona}:${desde}`;

/** Cuántas marcas de 7 días lógicos pasaron desde `desde` (0 antes del día 7; con el reloj antes de `desde`, 0). */
export function marcaRecordatorio(desde: number, ahora: number): number {
  return Math.max(0, Math.floor(diasEntre(diaLogico(desde), diaLogico(ahora)) / DIAS_RECORDATORIO_DOLOR_ZONA));
}

/**
 * D145, "Pero que cada 7 dias avise" (Mauro, 2026-12-16): mientras una zona se evita por dolor repetido
 * (`zonasDolorSinDesbloquear`), se recuerda a los 7 días lógicos de empezar a evitarla y después cada 7 (día 7, 14, 21…;
 * el día del bloqueo ya lo dice la tarjeta del corte). Uno marcado visto (su fila en `confirmaciones`, con la hora
 * efectiva de "Entendido") no vuelve hasta la marca siguiente a la que tenía al marcarlo: con el reloj atrasado la marca
 * de ahora no pasa la vista y no reaparece. Con varias seguidillas que evitan la misma zona, cuenta desde la más vieja de
 * las que rigen. Una zona que ya no se evita (todo desbloqueado, o pasados los 14 días de una seguidilla sin bloqueo) no
 * tiene recordatorio.
 */
export function recordatoriosDolorZona(
  seguidillas: readonly SeguidillaZona[],
  bloqueos: readonly Pick<Bloqueo, "id" | "ejercicioId" | "fecha">[],
  desbloqueos: readonly Desbloqueo[],
  vistos: readonly Pick<Confirmacion, "id" | "tipo" | "fecha">[],
  ahora: number,
): RecordatorioDolorZona[] {
  const porZona = new Map<string, { desde: number; bloqueos: Pick<Bloqueo, "ejercicioId" | "fecha">[] }>();
  for (const x of seguidillas) {
    if (!rigeSeguidilla(x, bloqueos, desbloqueos, ahora)) continue;
    const propios = bloqueosDeSeguidilla(x, bloqueos, desbloqueos);
    const desde = Math.max(x.fecha, ...propios.map((b) => b.fecha));
    const previo = porZona.get(x.zona);
    const pendientes = propios.filter((b) => !levantado(b, desbloqueos));
    porZona.set(x.zona, {
      desde: Math.min(previo?.desde ?? desde, desde),
      bloqueos: [...(previo?.bloqueos ?? []), ...pendientes],
    });
  }
  const salida: RecordatorioDolorZona[] = [];
  for (const [zona, { desde, bloqueos: pendientes }] of [...porZona].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const marca = marcaRecordatorio(desde, ahora);
    if (marca < 1) continue;
    const id = idRecordatorioDolorZona(zona, desde);
    const visto = vistos.find((c) => c.id === id && c.tipo === CONFIRMACION_RECORDATORIO_DOLOR_ZONA);
    if (visto !== undefined && marcaRecordatorio(desde, visto.fecha) >= marca) continue;
    const ejercicios = [...new Set([...pendientes].sort((a, b) => a.fecha - b.fecha).map((b) => b.ejercicioId))];
    salida.push({ id, zona, desde, ejercicios, marca });
  }
  return salida;
}

/** La serie recién confirmada: qué pasa con el ejercicio (PAR-34 y PAR-35). */
export function reaccionDolor(serie: Serie, historial: HistorialDolor, entorno: EntornoDolor): ReaccionDolor {
  const cortar = hayCorteDolor(serie);
  const series = [...historial.series.filter((s) => s.id !== serie.id), serie];
  const lista = sesionesDelEjercicio(serie.ejercicioId, historial.sesiones, series);
  // La sesión de la serie siempre es la actual, esté o no en `historial.sesiones` (puede estar cargándose todavía): si
  // no está, la vecina es la última terminada anterior a la serie.
  const i = lista.findIndex((x) => x.sesion.id === serie.sesionId);
  const previas = lista.filter(
    (x, j) =>
      terminada(x.sesion) && (i >= 0 ? j < i : x.sesion.inicio < serie.confirmadaEn) && x.sesion.id !== serie.sesionId,
  );
  const siguiente = i >= 0 ? lista[i + 1] : undefined;
  const vecinaAlta =
    previas[previas.length - 1]?.alto === true ||
    (siguiente !== undefined && terminada(siguiente.sesion) && siguiente.alto);
  // D145: también la misma zona en la sesión vecina, aunque sea otro ejercicio. Con la zona todavía sin anotar (se pregunta
  // después de confirmar), no cruza acá: lo vuelve a mirar `asignarZonaDolor` con la zona elegida.
  const bloquear =
    dolorIlegible(serie) ||
    dolorDesde(serie, DOLOR_BLOQUEO) ||
    (dolorDesde(serie, DOLOR_REPETIDO) && (vecinaAlta || vecinaAltaEnZona(serie, historial.sesiones, series)));
  if (!cortar && !bloquear) {
    return {
      cortar: false,
      bloquear: false,
      pedirZona: false,
      alternativa: null,
      sinAlternativa: false,
      sugerirProfesional: false,
    };
  }
  const ejercicio = entorno.ejercicios.find((e) => e.id === serie.ejercicioId);
  const alternativa =
    ejercicio === undefined
      ? null
      : alternativaPara(
          ejercicio,
          entorno.zonasDeclaradas,
          entorno.perfil,
          entorno.bloqueados,
          serie.zonaDolor,
          entorno.ejercicios,
        );
  return {
    cortar: true,
    bloquear,
    pedirZona: serie.zonaDolor === null,
    alternativa,
    sinAlternativa: alternativa === null,
    sugerirProfesional: bloquear,
  };
}

/** Los desbloqueos de las filas de `confirmaciones` de tipo desbloqueo. */
export function desbloqueosDe(
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId" | "fecha">[],
): Desbloqueo[] {
  return confirmaciones
    .filter((c) => c.tipo === CONFIRMACION_DESBLOQUEO)
    .map((c) => ({ ejercicioId: c.ejercicioId, fecha: c.fecha }));
}

/** Libre o bloqueado: un bloqueo solo lo levanta un desbloqueo posterior al último bloqueo (uno del mismo instante no alcanza). */
export function estadoEjercicio(
  ejercicioId: string,
  bloqueos: readonly Pick<Bloqueo, "ejercicioId" | "fecha">[],
  desbloqueos: readonly Desbloqueo[],
): "libre" | "bloqueado" {
  const propios = bloqueos.filter((b) => b.ejercicioId === ejercicioId);
  if (propios.length === 0) return "libre";
  const ultimo = Math.max(...propios.map((b) => b.fecha));
  return desbloqueos.some((d) => d.ejercicioId === ejercicioId && d.fecha > ultimo) ? "libre" : "bloqueado";
}

/**
 * Al abrir: los bloqueos que faltan (dolor de 7 o más, o de 4 o más en 2 sesiones seguidas del mismo ejercicio), con la
 * misma regla que al confirmar la serie: id = id de la serie que lo causó y fecha = `ahora` (la de esta primera
 * escritura). Nunca reescribe uno existente. No agrega si hay un desbloqueo posterior a esa serie, ni uno que ya esté
 * cubierto por una serie anterior sin desbloqueo en el medio. [SUPUESTO] Estas dos salvedades evitan volver a bloquear
 * algo que la persona ya desbloqueó; la spec no las nombra.
 */
export function reconciliarBloqueos(
  sesiones: readonly Sesion[],
  series: readonly Serie[],
  bloqueos: readonly Pick<Bloqueo, "id">[],
  desbloqueos: readonly Desbloqueo[],
  ahora: number,
): Bloqueo[] {
  const existentes = new Set(bloqueos.map((b) => b.id));
  const porId = new Map(sesiones.map((x) => [x.id, x]));
  const nuevos: Bloqueo[] = [];
  const ejercicios = [...new Set(series.map((s) => s.ejercicioId))].sort();
  for (const ejercicioId of ejercicios) {
    const lista = sesionesDelEjercicio(ejercicioId, sesiones, series);
    const disparan = new Map<string, Serie>();
    for (const x of lista)
      for (const s of x.series) if (dolorIlegible(s) || dolorDesde(s, DOLOR_BLOQUEO)) disparan.set(s.id, s);
    lista.forEach((x, i) => {
      const anterior = lista[i - 1];
      if (!x.alto || anterior === undefined || !anterior.alto) return;
      const primera = x.series.find((s) => dolorDesde(s, DOLOR_REPETIDO));
      if (primera !== undefined) disparan.set(primera.id, primera);
    });
    const ordenados = ordenarSeries([...disparan.values()], sesiones);
    const propios = desbloqueos.filter((d) => d.ejercicioId === ejercicioId);
    let cubierta: Serie | null = null;
    for (const t of ordenados) {
      // Se compara con el instante en que se escribió la serie, no con su hora de origen: una sesión cargada después
      // pudo escribirse con posterioridad a un desbloqueo.
      const escrita = escritaEn(t, porId);
      const levantado = propios.some((d) => d.fecha > escrita);
      const yaCubierta =
        cubierta !== null && !propios.some((d) => d.fecha > escritaEn(cubierta as Serie, porId) && d.fecha <= escrita);
      if (existentes.has(t.id)) {
        cubierta = t;
      } else if (!levantado && !yaCubierta) {
        nuevos.push({ id: t.id, ejercicioId, fecha: ahora });
        cubierta = t;
      }
    }
  }
  return nuevos;
}
