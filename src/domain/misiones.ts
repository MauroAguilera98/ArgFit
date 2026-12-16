// REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · TST-F8-001 · TST-F8-002 · TST-F8-003 · TST-F8-004 · TST-F8-005 · TST-F8-006 · TST-F8-017 · TST-F8-018 · TASK-F8-01 · REQ-F8-11 · TST-F8-033 · TST-F8-034 · TST-F8-035 · TASK-F8-04 · TASK-D1-07
// Misiones del día (DES-F8-01, DES-F8-02, D41). Funciones puras: los mismos hechos dan las mismas 3 misiones y ninguna
// pide carga, series de más, una segunda sesión ni un ejercicio bloqueado. La lista de cada día se guarda al abrir la app
// (`misionesDia`) y no se recalcula; la única excepción es el chequeo de zonas con 7 o más.
import { ZONAS_MOVILIDAD } from "./atributos";
import { correspondeCierre } from "./cierrePostura";
import { diasDeMovilidadDelPlan, type PlanDias, sesionesDeSemana, vistaSemana } from "./dias";
import { completos, zonasDeMovilidad } from "./retest";
import { enPausa, inicioDeDia, sesionHecha } from "./semana";
import { diaLogico as diaDeInstante, diasEntre, semanaDe } from "./tiempo";
import type { DiaLogico, Pausa, Perfil, Serie, Sesion, TestFisico } from "./tipos";
import { BLOQUES, type IdBloque } from "./xp";

export { BLOQUES, type IdBloque };

/**
 * Misiones escondidas (D124, DES-F8-03): con `false` no se muestra el panel de misiones, no se genera la lista del día y
 * no se aceptan las de 1 toque; la XP sale de los bloques completos (PAR-80). Las funciones de DES-F8-01 y 02 quedan
 * como están para volver a prenderlas con `true`.
 */
export const MISIONES_VISIBLES = false;

export type IdMision = "M01" | "M02" | "M03" | "M04" | "M10" | "M11" | "M12" | "M13" | "M14" | "M15" | "M16" | "M20";
export type CumpleMision = "sola" | "toque";

/** Texto de cada misión (DES-F8-01). Sin urgencia ni culpa (P4). `{zona}` se reemplaza por la zona elegida. */
export const CATALOGO_MISIONES: Readonly<Record<IdMision, { texto: string; cumple: CumpleMision }>> = {
  M01: { texto: "Completá la sesión de hoy", cumple: "sola" },
  M02: { texto: "Hacé el calentamiento con movilidad de {zona}", cumple: "sola" },
  M03: { texto: "Terminá con el refuerzo de postura", cumple: "sola" },
  M04: { texto: "Anotá el RIR de todas tus series", cumple: "sola" },
  M10: { texto: "Caminá 20 minutos", cumple: "toque" },
  M11: { texto: "Hacé tu sesión de movilidad de hoy", cumple: "sola" },
  M12: { texto: "Revisá tu postura contra la pared, 2 minutos", cumple: "toque" },
  M13: { texto: "Respirá lento con el abdomen, 3 minutos", cumple: "toque" },
  M14: { texto: "Estirá suave {zona}, 5 minutos", cumple: "toque" },
  M15: { texto: "Parate y movete 5 minutos por cada 2 horas sentado", cumple: "toque" },
  M16: { texto: "Descansá hoy", cumple: "toque" },
  M20: { texto: "Hacé el re-test sugerido", cumple: "sola" },
};

const SIN_ZONA = "movilidad suave de hoy";
const NOMBRE_ZONA: Readonly<Record<string, string>> = {
  hombros: "tus hombros",
  toracica: "tu columna torácica",
  cadera: "tu cadera",
  isquiotibiales: "tus isquiotibiales",
  tobillos: "tus tobillos",
};
/** Con 7 o más en el chequeo de zonas (REQ-F6-10, D41): respirar, postura y descansar; no se camina. */
export const MISIONES_DE_DESCANSO: readonly IdMision[] = ["M13", "M12", "M16"];
const DOLOR_DESCANSO = 7;

export const esIdBloque = (id: string): id is IdBloque => BLOQUES.some((b) => b.id === id);

/** Lo que se puede guardar como misión cumplida (DES-F8-03): las del catálogo y los bloques completos (al importar, D27). */
export const esIdMision = (id: string): id is IdMision | IdBloque =>
  Object.hasOwn(CATALOGO_MISIONES, id) || esIdBloque(id);

/** Texto de una misión; M02 y M14 nombran la zona (D41) o, sin zona, dicen "movilidad suave de hoy". */
export function textoDeMision(id: string, zona: string | null = null): string {
  if (esIdBloque(id)) return BLOQUES.find((b) => b.id === id)?.nombre ?? "Misión";
  if (!esIdMision(id) || esIdBloque(id)) return "Misión";
  const base = CATALOGO_MISIONES[id].texto;
  if (!base.includes("{zona}")) return base;
  if (zona === null)
    return id === "M02" ? "Hacé el calentamiento con movilidad suave de hoy" : `Hacé ${SIN_ZONA}, 5 minutos`;
  const nombre = NOMBRE_ZONA[zona] ?? zona;
  return base.replace("{zona}", nombre);
}

/** Compara una zona del test con una declarada: sin tildes, sin mayúsculas y sin plural. */
const normal = (z: string) => z.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim().replace(/s$/, "");

/**
 * Zona de M02 y M14 (D41): la más baja del último test de movilidad completo que no esté declarada ni haya dolido hoy
 * (chequeo con algún dolor) ni en los últimos 14 días (D38); null si no queda ninguna o no hay test.
 * [SUPUESTO] el nombre de la zona del test se compara con el de las zonas declaradas sin tildes ni plural (hombros = hombro).
 */
export function zonaDeMision(
  tests: readonly TestFisico[],
  declaradas: readonly string[],
  chequeo: Readonly<Record<string, number>>,
  zonasDolor: readonly string[] = [],
  /** Hubo un dolor reciente sin zona ("otra" o sin dato): por prudencia veta todas las zonas (fail-closed). */
  dolorSinZona = false,
): string | null {
  if (dolorSinZona) return null;
  const todos = completos(tests, "movilidad");
  const ultimo = todos[todos.length - 1];
  if (ultimo === undefined) return null;
  const vedadas = new Set(
    [
      ...declaradas,
      ...zonasDolor,
      ...Object.entries(chequeo)
        .filter(([, v]) => v > 0)
        .map(([z]) => z),
    ].map(normal),
  );
  return (
    zonasDeMovilidad(ultimo.valores)
      .map((z, i) => ({ ...z, i }))
      .sort(
        (a, b) =>
          a.puntaje - b.puntaje || ZONAS_MOVILIDAD.indexOf(a.zona as never) - ZONAS_MOVILIDAD.indexOf(b.zona as never),
      )
      .find((z) => !vedadas.has(normal(z.zona)))?.zona ?? null
  );
}

export type EntradaMisiones = {
  diaLogico: DiaLogico;
  plan: PlanDias;
  perfil: Pick<Perfil, "trabajoSentado" | "zonasSensibles">;
  tests: readonly TestFisico[];
  pausas: readonly Pausa[];
  /** Chequeo de zonas de hoy: zona → dolor de 0 a 10 (vacío si no hubo). */
  chequeo: Readonly<Record<string, number>>;
  /** `sugerirRetest` al empezar el día (DES-F3-03). */
  retest: boolean;
};

export const maxChequeo = (chequeo: Readonly<Record<string, number>>): number =>
  Math.max(0, ...Object.values(chequeo).filter((v) => Number.isFinite(v)));

/** Número de día lógico: días desde el 1 de enero de 1970 (DES-F8-02). */
export const numeroDeDia = (dia: DiaLogico): number => diasEntre("1970-01-01", dia);

/** Las 3 misiones del día (DES-F8-02). Solo con hechos anteriores al día más el chequeo de hoy. */
export function misionesDelDia(e: EntradaMisiones): IdMision[] {
  if (maxChequeo(e.chequeo) >= DOLOR_DESCANSO) return [...MISIONES_DE_DESCANSO];
  const semana = semanaDe(inicioDeDia(e.diaLogico));
  const pausa = enPausa(semana, e.pausas);
  const entrena = !pausa && sesionesDeSemana(semana, e.plan).some((s) => s.diaLogico === e.diaLogico);
  let lista: IdMision[];
  if (entrena) {
    lista = ["M01", "M02", correspondeCierre(e.perfil, e.tests) ? "M03" : "M04"];
  } else {
    const propuesta =
      !pausa &&
      vistaSemana(semana, e.plan, diasDeMovilidadDelPlan(e.plan)).find((d) => d.diaLogico === e.diaLogico)
        ?.movilidad === true;
    const rueda: IdMision[] = ["M10", "M12", "M13", "M14", ...(e.perfil.trabajoSentado ? (["M15"] as const) : [])];
    lista = propuesta ? ["M11"] : [];
    const inicio = ((numeroDeDia(e.diaLogico) % rueda.length) + rueda.length) % rueda.length;
    for (let i = 0; lista.length < 3 && i < rueda.length; i++)
      lista.push(rueda[(inicio + i) % rueda.length] as IdMision);
  }
  if (e.retest && !pausa) lista[2] = "M20";
  return lista;
}

/**
 * Chequeo de 7 o más con la lista ya guardada (DES-F8-02, paso 5): reemplaza las que todavía no se cumplieron por las de
 * descanso; las ya cumplidas se conservan con su XP. Sin 7 o más, la lista no cambia.
 */
export function reemplazarPorDescanso(guardadas: readonly string[], cumplidas: readonly string[]): string[] {
  const quedan = guardadas.filter((m) => cumplidas.includes(m));
  const libres = Math.max(0, 3 - quedan.length);
  // Las pendientes se reemplazan por M13, M12 y M16 en ese orden; M16 ("Descansá hoy") siempre queda disponible.
  const candidatas = MISIONES_DE_DESCANSO.filter((m) => !quedan.includes(m));
  const nuevas = libres === 0 ? [] : candidatas.slice(Math.max(0, candidatas.length - libres));
  const lista = [...quedan, ...nuevas];
  return lista.includes("M16") ? lista : [...lista, "M16"];
}

/** Misiones que dependen de una sesión terminada: si se borra, se restan con ella (D32). */
export const misionesDeSesion = (tipo: Sesion["tipo"]): IdMision[] =>
  tipo === "fuerza" ? ["M01", "M02", "M03", "M04"] : tipo === "movilidad" ? ["M11"] : [];

export type HechosDelDia = {
  sesiones: readonly Sesion[];
  series: readonly Serie[];
  tests: readonly TestFisico[];
  /** Claves de las marcas del calentamiento y del cierre del día (`cal:EJ-…`, `cierre:EJ-…`), para M02 y M03. */
  claves?: ClavesBloques;
  /** Claves de los bloques de cada sesión, por id de sesión (DES-F8-03): solo con esto se evalúan los bloques. */
  clavesPorSesion?: Readonly<Record<string, ClavesBloques>>;
};

export type ClavesBloques = { cal: readonly string[]; cierre: readonly string[]; calma?: readonly string[] };

/** Qué claves de marca forman cada bloque (DES-F8-03). */
const CLAVE_DE_BLOQUE: Readonly<Record<IdBloque, keyof ClavesBloques>> = {
  "B-CAL": "cal",
  "B-CIERRE": "cierre",
  "B-CALMA": "calma",
};

/** Alguna sesión de fuerza hecha tiene marcadas todas las claves; sin claves no se cumple (M02, M03 y los bloques). */
const conTodasLasMarcas = (fuerza: readonly Sesion[], claves: readonly string[] | undefined): boolean =>
  claves !== undefined && claves.length > 0 && fuerza.some((s) => claves.every((c) => s.marcasHecho.includes(c)));

const fuerzaHechaDelDia = (dia: DiaLogico, h: HechosDelDia): Sesion[] =>
  h.sesiones.filter((s) => s.diaLogico === dia && sesionHecha(s, h.series));

/**
 * Bloques completos del día (PAR-80, DES-F8-03): alguna sesión de fuerza hecha ese día con todas SUS claves del bloque
 * marcadas (las de `clavesPorSesion`, no las del día). Sin claves de esa sesión, o con claves vacías, no se cumple: una
 * fila de antes de D124 no da bloques. Cada bloque una vez por día (el id es `día:B-…`).
 */
export function bloquesCumplidos(dia: DiaLogico, h: HechosDelDia): IdBloque[] {
  const porSesion = h.clavesPorSesion ?? {};
  const fuerza = fuerzaHechaDelDia(dia, h);
  return BLOQUES.map((b) => b.id).filter((id) =>
    fuerza.some((s) => {
      const propias = Object.hasOwn(porSesion, s.id) ? porSesion[s.id] : undefined;
      return conTodasLasMarcas([s], propias?.[CLAVE_DE_BLOQUE[id]]);
    }),
  );
}

/** Cuáles de las misiones "solas" del día ya se cumplieron con lo registrado (REQ-F8-02). Las de 1 toque no entran. */
export function cumplidasSolas(ids: readonly string[], dia: DiaLogico, h: HechosDelDia): IdMision[] {
  const delDia = h.sesiones.filter((s) => s.diaLogico === dia);
  // El chequeo de dolor que adaptó la sesión no impide cumplirla (TST-F8-006): se cuenta la sesión hecha, adaptada o no.
  const fuerza = fuerzaHechaDelDia(dia, h);
  const conMarcas = (clavesDe: readonly string[] | undefined) => conTodasLasMarcas(fuerza, clavesDe);
  // M04: alguna sesión hecha del día con todas sus series de trabajo con RIR. D142 (TST-F8-036): las series por segundos
  // no piden RIR y no cuentan (ni para cumplirla ni para impedirla); con solo series por segundos no hay RIR que anotar.
  const conRir = fuerza.some((f) => {
    const propias = h.series.filter(
      (x) => x.sesionId === f.id && !x.calentamiento && !(x.reps === null && x.segundos !== null),
    );
    return propias.length > 0 && propias.every((x) => x.rir !== null);
  });
  const salida: IdMision[] = [];
  for (const id of ids) {
    // Los bloques no son misiones de la lista: se evalúan aparte (`bloquesCumplidos`).
    if (!esIdMision(id) || esIdBloque(id) || CATALOGO_MISIONES[id].cumple !== "sola") continue;
    const ok =
      id === "M01"
        ? fuerza.length > 0
        : id === "M02"
          ? conMarcas(h.claves?.cal)
          : id === "M03"
            ? conMarcas(h.claves?.cierre)
            : id === "M04"
              ? conRir
              : id === "M11"
                ? delDia.some((s) => s.tipo === "movilidad" && (s.estado === "completa" || s.estado === "incompleta"))
                : id === "M20"
                  ? h.tests.some((t) => t.completo && diaDeInstante(t.fecha) === dia)
                  : false;
    if (ok) salida.push(id);
  }
  return salida;
}
