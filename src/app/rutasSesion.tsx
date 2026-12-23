// REQ-F6-05 · TST-F6-155 · TASK-D3-22 · REQ-F4-18 · TST-F4-166 · TASK-D4-87
// REQ-F6-05 · TST-F6-137 · TASK-D3-20
// REQ-F5-01 · REQ-F5-04 · TST-F5-001 · TST-F5-007 · TST-F5-008 · TST-F9-016 · TASK-F5-24 · DES-D1-02
// REQ-F6-02 · TST-F6-110 · TST-F6-113 · TST-F5-133 · TASK-D3-18
// REQ-F5-01 · TST-F5-106 · TST-F5-108 · TST-F5-110 · TASK-F5-23
// REQ-F5-03 · REQ-F5-09 · REQ-F5-13 · TST-F5-100 · TST-F5-102 · TST-F5-104 · TASK-F5-22
// REQ-F5-13 · REQ-F9-04 · TST-F5-138 · TST-F9-064 · TASK-D2-09
// REQ-F1-24 · TST-F1-118 · TST-F1-119 · TASK-F1-18
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-140 · TASK-F4-30 · TASK-F5-19 · DES-D4-28 · REQ-F6-14 · TST-F6-074 · TASK-D3-15
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20 · REQ-F7-06 · TASK-F7-05 · TST-F5-092 · DES-D4-53
// REQ-F8-02 · REQ-F5-01 · REQ-F5-04 · TST-F5-008 · TST-F5-018 · TST-F6-030 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F5-11 · REQ-F6-10 · TST-F5-001 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F5-023 · TST-F6-029 · REQ-F5-16 · TST-F5-044 · TASK-F5-01 · TASK-F5-02 · TASK-F5-04 · TASK-F5-06 · REQ-F2-03 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09 · REQ-F5-23 · TST-F5-061 · TASK-F5-13 · REQ-F6-17 · TST-F6-061 · TST-F6-062 · TASK-D3-13 · REQ-F5-24 · TST-F5-069 · TASK-F5-15 · REQ-F5-25 · TST-F5-074 · TASK-F5-16 · REQ-F8-11 · REQ-F7-16 · TST-F8-033 · TST-F7-046 · TST-F7-047 · TST-F5-058 · TASK-F8-04 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TST-F5-077 · TASK-F5-17 · DES-F5-07 · TASK-D1-06 · REQ-F4-04 · TST-F4-008 · TST-F4-009 · TST-F4-132 · TST-F4-134 · TST-F5-080 · TASK-F4-29
// Rutas de la sesión: composición de las pantallas de `features/sesion` con la carga (`sesion/cargarSesion.ts`) y los
// servicios (`sesion/servicios.ts`), que viven en `app/` porque leen la base (DES-D1-02): las pantallas no importan la
// base y `rutas.tsx` no debe crecer con la lógica de cada feature.
// Toda escritura pasa por `data/series.ts` y `data/sesiones.ts`; las reglas son funciones de `domain/`.

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { nombreDe, zonasDeclaradas } from "../catalogo/biblioteca";
import { notasDeCondiciones } from "../catalogo/condiciones";
import { rangoComoTexto } from "../catalogo/medida";
import { type Candado, crearCandado, entornoDelNavegador } from "../data/candado";
import type { ArgFitDb } from "../data/db";
import { leerMovilidadExcluida } from "../data/dolorZona";
import { type EstadoInicio, leerAptitudVencida, responderPerfil } from "../data/inicio";
import { pedirPersistenciaAlTerminar } from "../data/persistencia";
import { guardarChequeoDescanso } from "../data/progreso";
import { leerBloqueados } from "../data/rutinas";
import {
  ErrorSesion,
  editarSesion,
  empezarSesion,
  leerSesionEnCurso,
  revisarAbandonada,
  terminarSesion,
} from "../data/sesiones";
import { ahoraEfectiva, leerTests } from "../data/tests";
import { versionDeDatos } from "../data/versionDatos";
import { adaptarDia, type ChequeoZonas as ChequeoDeZonas } from "../domain/adaptarDia";
import { proponeAproximacion } from "../domain/aproximacion";
import { bloqueadaPorSintomas } from "../domain/aptitud";
import { armarSesionMovilidad } from "../domain/calentamiento";
import { sesionDeHoy } from "../domain/dias";
import { barraYDiscos } from "../domain/discos";
import { modoPrudenteActivo } from "../domain/progresion/zonas";
import { MENSAJE_ERROR_GUARDAR, puedeEntrenar } from "../domain/puedeEntrenar";
import { diaLogico } from "../domain/tiempo";
import type { EjercicioBase, EjercicioPlanificado, Serie, Sesion } from "../domain/tipos";
import { mensajeDeGuardar, mensajeSinEspacio } from "../features/errorGuardar";
import { boton, lista, pantalla } from "../features/estilos";
import { FuerzaEnPausa } from "../features/inicio/Aptitud";
import type { AvisoZonaHoy } from "../features/sesion/CambiosPorZona";
import { ChequeoZonas } from "../features/sesion/ChequeoZonas";
import { Movilidad, resumirMarcas } from "../features/sesion/Movilidad";
import {
  type BloqueSesion,
  type DatosSesion,
  type FichaSesion,
  Sesion as PantallaSesion,
  type ServiciosSesion,
} from "../features/sesion/Sesion";
import { TituloSesionHoy } from "../ui/TituloSesionHoy";
import { AVISO_CERRADA_SOLA } from "./cerradaSola";
import { EVENTO_REVISAR_APTITUD, EVENTO_SESION_TERMINADA } from "./eventos";
import {
  avisoDeCambios,
  bloquesDe,
  conHistoria,
  diasDeLaSesion,
  type Entorno,
  type EntornoLeido,
  fichasDeSesion,
  fotoDelPlan,
  itemsDelDia,
  leerEntorno,
  nombreCorto,
  type Perfil,
  type PlanDeEjercicio,
  refuerzoDeLaSesion,
  zonasDolorDe,
} from "./sesion/cargarSesion";
import {
  abandonoDe,
  type Base,
  contextoDe,
  crearServiciosSesion,
  hechosDespues,
  leerAntes,
  xpDespues,
} from "./sesion/servicios";

// Un solo candado por pestaña: lo toma quien registra la sesión y lo suelta al terminarla (DES-D2-03).
let candadoUnico: Candado | null = null;
const candadoDeLaPestana = (): Candado => {
  candadoUnico ??= crearCandado(entornoDelNavegador());
  return candadoUnico;
};

/** `zona:valor` por cada zona del chequeo, como se guarda en la sesión (D2). */
const chequeoComoTexto = (chequeo: Readonly<Record<string, number>>): string[] =>
  Object.entries(chequeo).map(([zona, dolor]) => `${zona}:${dolor}`);

/** No se pudo leer lo que hace falta para abrir la sesión: aviso sin detalles y reintento (el mismo de Evolución). */
const NO_SE_LEYO = "No pudimos leer tus datos.";
/** Empezar no se pudo guardar porque el dispositivo se quedó sin espacio (REQ-F5-13, TASK-D2-09). */
const EMPEZAR_SIN_ESPACIO = mensajeSinEspacio("No se pudo empezar la sesión", 'tocá "Reintentar"');

function ErrorAlAbrir({ alReintentar, mensaje = NO_SE_LEYO }: { alReintentar: () => void; mensaje?: string }) {
  return (
    <main style={pantalla}>
      <p role="alert">{mensaje}</p>
      <button type="button" style={{ ...boton, width: "100%" }} onClick={alReintentar}>
        Reintentar
      </button>
    </main>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Sesión de fuerza
// ---------------------------------------------------------------------------------------------------------------

/** La previa se rearmó porque la semana de descarga cambió entre abrirla y tocar "Empezar" (REQ-F6-17). */
export const AVISO_DESCARGA_CAMBIO = "Cambió tu semana de descarga: revisá las series de hoy y volvé a empezar.";

/** La línea de la semana de descarga (REQ-F6-17): en la previa y, si se entró directo desde el plan, en el chequeo. */
export const LINEA_DESCARGA = "Semana de descarga: la mitad de las series, con el mismo peso.";

type Vista =
  | { t: "cargando" }
  | { t: "sinPlan" }
  // REQ-F1-25: la fuerza en pausa por dolor en el pecho, mareos o desmayos.
  | { t: "enPausaMedica" }
  | { t: "error" }
  | {
      t: "previa";
      entorno: EntornoLeido;
      nombre: string;
      items: PlanDeEjercicio[];
      indice: number;
      cerradaSola: boolean;
      /** D142: con algún ejercicio por segundos, la foto con la que se empezaría (el rango que muestra la tarjeta). */
      foto?: EjercicioPlanificado[];
    }
  | { t: "dia"; entorno: EntornoLeido; opciones: { indice: number; nombre: string; items: PlanDeEjercicio[] }[] }
  // `directo`: se llegó con el toque del plan sin pasar por la previa (REQ-F5-26).
  | { t: "chequeo"; entorno: EntornoLeido; items: PlanDeEjercicio[]; indice: number; directo?: true }
  | {
      t: "sesion";
      sesion: Sesion;
      series: Serie[];
      fichas: FichaSesion[];
      bloques: BloqueSesion[];
      plan: PlanDeEjercicio[];
      ejercicios: readonly EjercicioBase[];
      /** D145, "También hoy": puestos sin empezar que salieron por la zona del dolor repetido, y el aviso. */
      fuera?: readonly number[];
      avisoZona?: AvisoZonaHoy | null;
    };

/**
 * La sesión que se retoma, ya armada: volver a la pantalla sin haber escrito nada no vuelve a leer el historial (REQ-F5-15).
 * Vale mientras no cambie ningún dato (`versionDeDatos`, también por escrituras de otras pestañas), no cambie el día lógico y
 * no pasen 5 minutos: las cargas sugeridas y el cierre de una sesión abandonada dependen de la hora. `[SUPUESTO]` 5 minutos.
 */
const VIGENCIA_RETOMAR_MS = 5 * 60_000;
type Retomada = { version: number; dia: string; hasta: number; vista: Extract<Vista, { t: "sesion" }> };
const retomadas = new WeakMap<ArgFitDb, Retomada>();
const retomadaVigente = (db: ArgFitDb, ahora: number): Retomada | null => {
  const r = retomadas.get(db);
  return r !== undefined && r.version === versionDeDatos() && r.dia === diaLogico(ahora) && ahora < r.hasta ? r : null;
};

/**
 * REQ-F5-26: cuánto vale el permiso de empezar desde el toque del plan (10 s). La pantalla de la sesión se carga aparte y
 * detrás de la compuerta de inicio: hasta que monta, la entrada del historial conserva el permiso. Con vencimiento, una
 * recarga, un atrás y adelante o una segunda entrada (doble toque) que la alcance más tarde ya no abre una sesión sin un
 * toque nuevo; 10 s alcanzan de sobra para la carga normal.
 */
const VIGENCIA_PERMISO_DE_EMPEZAR_MS = 10_000;

/**
 * REQ-F5-26: el permiso de un solo uso que deja "Empezar sesión" del plan en el estado del historial (DES-F5-07): la hora
 * del toque. Solo vale `{ empezar: <número> }` con esa hora entre ahora y hace `VIGENCIA_PERMISO_DE_EMPEZAR_MS`; cualquier
 * otra cosa (otro tipo, una hora vieja o del futuro) se ignora. Si la entrada trae la clave, se la quita en el acto (la
 * misma dirección, sin esa clave): recargar o volver con atrás ya no la encuentran. Devuelve si el permiso valía.
 */
function consumirPermisoDeEmpezar(): boolean {
  const actual: unknown = window.history.state;
  if (typeof actual !== "object" || actual === null || !("empezar" in actual)) return false;
  const { empezar, ...resto } = actual as { empezar: unknown } & Record<string, unknown>;
  window.history.replaceState(Object.keys(resto).length === 0 ? null : resto, "", window.location.href);
  if (typeof empezar !== "number" || !Number.isFinite(empezar)) return false;
  const edad = Date.now() - empezar;
  return edad >= 0 && edad <= VIGENCIA_PERMISO_DE_EMPEZAR_MS;
}

export function SesionRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const [vista, setVista] = useState<Vista>({ t: "cargando" });
  const [duena, setDuena] = useState(false);
  const empezando = useRef(false);
  // El ref frena el doble toque en el mismo instante; el estado anuncia el botón ocupado (REQ-F5-16).
  const [ocupado, setOcupado] = useState(false);
  // Cuenta las fallas al empezar: el aviso se vuelve a montar en cada una, así el lector de pantalla lo anuncia de nuevo.
  const [fallas, setFallas] = useState(0);
  const [falloAlEmpezar, setFalloAlEmpezar] = useState<{
    e: EntornoLeido;
    indice: number;
    chequeo: Readonly<Record<string, number>>;
    adaptados: PlanDeEjercicio[];
    /** El aviso: sin espacio, en palabras (TASK-D2-09); si no, el general. */
    mensaje: string;
  } | null>(null);
  const idNueva = useRef(`ses-${crypto.randomUUID()}`);
  const historia = useRef<{ ids: string[]; lectura: Promise<EntornoLeido> } | null>(null);
  // Una sesión que esta pestaña cerró por abandono sin recargar: la próxima carga la avisa igual que al abrir (REQ-F5-04).
  const cerradaAntes = useRef<Sesion | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [falloDescanso, setFalloDescanso] = useState(false);
  // REQ-F6-17: la previa se volvió a armar porque cambió la semana de descarga al tocar "Empezar".
  const [rearmada, setRearmada] = useState(false);
  // REQ-F5-26: se llegó con el toque de "Empezar sesión" del plan. Se usa a lo sumo una vez: la primera vista que se arma
  // (la que sea) lo apaga, haya pasado directo al chequeo o no.
  const permisoDeEmpezar = useRef(false);
  const candado = candadoDeLaPestana();
  const perfil = estado.perfil;
  // TASK-F1-18: con la aptitud vencida no se entra (las rutas la marcan solo sin una sesión en curso, que no se corta).
  const puede = puedeEntrenar(estado.perfil, estado.aptitudes, undefined, estado.aptitudVencida === true);

  // Al montar, antes que la carga (los efectos corren en orden): se lee y se quita del historial. En el modo estricto el
  // efecto corre dos veces; la segunda ya no encuentra el permiso y no apaga el ref (la carga todavía no lo usó).
  useEffect(() => {
    if (consumirPermisoDeEmpezar()) permisoDeEmpezar.current = true;
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `recarga` vuelve a armar la pantalla tras un cierre por abandono
  useEffect(() => {
    if (perfil === null || !puede) return;
    let vivo = true;
    const baja = candado.alCambiar((c) => vivo && setDuena(c === "dueno"));
    (async () => {
      const ctx = contextoDe(base, candado);
      const rapida = retomadaVigente(base.db, Date.now());
      if (rapida !== null) {
        const mia = await candado.tomar();
        if (!vivo) return;
        permisoDeEmpezar.current = false;
        setDuena(mia);
        return setVista(rapida.vista);
      }
      const versionAlLeer = versionDeDatos();
      // Solo si hay una sesión en curso puede haber una abandonada que cerrar (REQ-F5-04): sin ella no se escribe nada.
      const hayEnCurso = (await base.db.sesiones.where("estado").equals("en curso").count()) > 0;
      const cerrada = (hayEnCurso ? await revisarAbandonada(ctx, Date.now()) : null) ?? cerradaAntes.current;
      // La hora, lo liviano y la sesión en curso no dependen entre sí: se leen a la vez.
      const hora = ahoraEfectiva(base.db);
      const [ahora, liviano, abierta] = await Promise.all([
        hora,
        hora.then((h) => leerEntorno(base.db, h)),
        leerSesionEnCurso(base.db),
      ]);
      if (!vivo) return;
      // Se olvida recién con lo leído: si la lectura falla, el reintento la vuelve a avisar.
      cerradaAntes.current = null;
      // REQ-F5-26: el permiso se apaga acá, con lo leído, pase lo que pase después (sesión en curso, sin plan, otro día).
      const directo = permisoDeEmpezar.current;
      permisoDeEmpezar.current = false;
      if (abierta !== null && abierta.sesion.tipo === "movilidad") return irA("/sesion/movilidad");
      if (abierta !== null) {
        const mia = await candado.tomar();
        const [e, refuerzo, dias] = await Promise.all([
          conHistoria(base.db, liviano, [
            ...abierta.sesion.fotoPlan.map((f) => f.ejercicioId),
            ...abierta.series.map((x) => x.ejercicioId),
          ]),
          refuerzoDeLaSesion(base.db, abierta.sesion),
          // D142: la alternativa por dolor ya empezada arranca del tope de la rutina de la sesión, no del subido de la foto.
          diasDeLaSesion(base.db, liviano, abierta.sesion),
        ]);
        // D145, "También hoy": los puestos sin empezar que cargan una zona que empezó a evitarse en esta sesión ya
        // vienen cambiados (o afuera), derivados de lo guardado.
        const { items, fichas, cambios, fuera } = fichasDeSesion(
          e,
          { perfil, aptitudes: estado.aptitudes },
          abierta.sesion,
          abierta.series,
          ahora,
          dias,
        );
        if (!vivo) return;
        const vistaAbierta: Extract<Vista, { t: "sesion" }> = {
          t: "sesion",
          sesion: abierta.sesion,
          series: abierta.series,
          fichas,
          bloques: bloquesDe(e, perfil, abierta.sesion, refuerzo),
          plan: items,
          ejercicios: e.fichas,
          fuera,
          avisoZona: avisoDeCambios(e, cambios),
        };
        // Si algo se escribió mientras se leía, lo leído puede estar viejo: no se guarda para la próxima.
        if (versionDeDatos() === versionAlLeer && cerrada === null) {
          retomadas.set(base.db, {
            version: versionAlLeer,
            dia: diaLogico(Date.now()),
            hasta: Date.now() + VIGENCIA_RETOMAR_MS,
            vista: vistaAbierta,
          });
        }
        setDuena(mia);
        setVista(vistaAbierta);
        return;
      }
      // REQ-F1-25: después de lo que ya estaba empezado, que no se corta.
      if (bloqueadaPorSintomas(estado.aptitudes)) return setVista({ t: "enPausaMedica" });
      const e = liviano;
      if (e.vigente === null) return setVista({ t: "sinPlan" });
      const hoy = sesionDeHoy(ahora, e.vigente.plan);
      if (hoy === null) {
        // Hoy no hay sesión en el plan: se puede entrenar igual con cualquier día de la rutina `[SUPUESTO]`.
        const opciones = e.vigente.version.dias.map((d, indice) => ({
          indice,
          nombre: d.nombre,
          items: itemsDelDia(e, perfil, indice),
        }));
        return setVista({ t: "dia", entorno: e, opciones });
      }
      const dia = e.vigente.version.dias[hoy.indice];
      const delDia = itemsDelDia(e, perfil, hoy.indice);
      // El historial se lee mientras la persona mira la sesión: al tocar "Empezar" ya está.
      historia.current = {
        ids: delDia.map((i) => i.ejercicioId),
        lectura: conHistoria(
          base.db,
          e,
          delDia.map((i) => i.ejercicioId),
        ),
      };
      historia.current.lectura.catch(() => undefined);
      // REQ-F5-26: desde el plan, sin nada que avisar y con algo que hacer, se pasa directo al chequeo (lo mismo que hace
      // "Empezar" en la previa). Con un aviso (sesión cerrada sola, descarga que cambió) o sin ejercicios, la previa.
      if (directo && delDia.length > 0 && cerrada === null && !rearmada) {
        return setVista({ t: "chequeo", entorno: e, items: delDia, indice: hoy.indice, directo: true });
      }
      // D142 `[SUPUESTO D142]`: con un ejercicio por segundos la previa muestra el rango de la foto que guardaría
      // "Empezar" (el tope vigente), el mismo que la tarjeta, no el de la rutina; para eso espera el historial.
      const porSegundos = delDia.some((i) => e.fichas.find((f) => f.id === i.ejercicioId)?.paso === "segundos");
      const foto = porSegundos
        ? fotoDelPlan(await historia.current.lectura, { perfil, aptitudes: estado.aptitudes }, delDia, ahora)
        : undefined;
      if (!vivo) return;
      setVista({
        t: "previa",
        entorno: e,
        nombre: dia?.nombre ?? "Sesión",
        items: delDia,
        indice: hoy.indice,
        cerradaSola: cerrada !== null,
        ...(foto === undefined ? {} : { foto }),
      });
      // "Sin plan" es solo cuando no hay rutina vigente (arriba); una falla de lectura se avisa con reintento.
    })().catch(() => {
      if (!vivo) return;
      // Una falla de lectura tampoco deja el permiso para el reintento: "Reintentar" lleva a la previa.
      permisoDeEmpezar.current = false;
      setVista({ t: "error" });
    });
    return () => {
      vivo = false;
      baja();
    };
  }, [base, candado, perfil, puede, estado.aptitudes, irA, recarga]);

  const alAbandonada = useCallback(
    (cerrada: Sesion) => {
      cerradaAntes.current = cerrada;
      // La próxima sesión es otra: con el mismo id, "Empezar" devolvería la que se acaba de cerrar.
      idNueva.current = `ses-${crypto.randomUUID()}`;
      retomadas.delete(base.db);
      candado.soltar();
      setVista({ t: "cargando" });
      setRecarga((n) => n + 1);
    },
    [base, candado],
  );

  /** "Descartar sesión" (REQ-F5-08): ya se borró; se suelta el candado y se vuelve al inicio, como al descansar. */
  const alDescartada = useCallback(() => {
    retomadas.delete(base.db);
    candado.soltar();
    irA("/");
  }, [base, candado, irA]);

  /** Se sacó el dolor que había cambiado o sacado otros puestos (D145): la sesión se vuelve a armar con lo guardado. */
  const alRearmar = useCallback(() => {
    retomadas.delete(base.db);
    setVista({ t: "cargando" });
    setRecarga((n) => n + 1);
  }, [base]);

  if (!puede || perfil === null) return <Redirect to="/inicio" />;
  const entorno = { perfil, aptitudes: estado.aptitudes };

  async function empezar(
    e: EntornoLeido,
    indice: number,
    chequeo: Readonly<Record<string, number>>,
    adaptados: PlanDeEjercicio[],
  ) {
    if (empezando.current) return; // un doble toque no abre dos sesiones
    empezando.current = true;
    setOcupado(true);
    try {
      // TASK-F1-18: la aptitud pudo vencer con la app abierta desde que se miró (8 semanas sin entrenar o un año). Sin
      // sesión todavía, se mira de nuevo con la hora efectiva; si venció, no se empieza y el inicio pide el cuestionario.
      if (await leerAptitudVencida(base.db)) {
        window.dispatchEvent(new Event(EVENTO_REVISAR_APTITUD));
        return;
      }
      const ahora = Date.now();
      const efectiva = await ahoraEfectiva(base.db);
      const mia = await candado.tomar();
      // El historial leído al abrir sigue valiendo: la sesión nueva todavía no existe. Si el plan adaptado trae un
      // ejercicio de otro patrón que los del día, se vuelve a leer con ese también.
      const ids = adaptados.map((a) => a.ejercicioId);
      const previa = historia.current;
      const leido =
        previa !== null && ids.every((id) => previa.ids.includes(id))
          ? await previa.lectura
          : await conHistoria(base.db, e, [...(previa?.ids ?? []), ...ids]);
      // D142 `[SUPUESTO D142]`: la foto guarda, en los ejercicios por segundos, el tope vigente que sugiere el historial.
      const fotoPlan = fotoDelPlan(leido, entorno, adaptados, efectiva);
      const r = await empezarSesion(contextoDe(base, candado), {
        id: idNueva.current,
        tipo: "fuerza",
        ahora,
        versionRutinaId: e.vigente?.version.id ?? null,
        diaDeRutina: indice,
        fotoPlan,
        chequeoZonas: chequeoComoTexto(chequeo),
        // REQ-F6-17: con qué semana se armó la foto. Si al empezar ya no coincide, no se empieza (abajo se rearma).
        descarga: e.enDescarga,
      });
      // Un reintento 13 h después cierra por abandono la sesión que el primer intento creó: no se abre una sesión cerrada.
      if (r.sesion.estado !== "en curso") {
        setFalloAlEmpezar(null);
        alAbandonada(r.sesion);
        return;
      }
      const nuevo = { ...leido, sesiones: [...leido.sesiones, r.sesion] };
      // La versión que quedó en la sesión (la vigente al empezar): de ahí sale su refuerzo de postura (REQ-F4-36).
      const refuerzo = await refuerzoDeLaSesion(base.db, r.sesion);
      const { items: plan, fichas } = fichasDeSesion(nuevo, entorno, r.sesion, [], efectiva);
      setDuena(mia);
      // El aviso de falla se quita recién al abrir la sesión: mientras se reintenta, "Reintentar" queda a la vista y ocupado.
      setFalloAlEmpezar(null);
      setRearmada(false);
      setVista({
        t: "sesion",
        sesion: r.sesion,
        series: [],
        fichas,
        bloques: bloquesDe(nuevo, perfil as Perfil, r.sesion, refuerzo),
        plan,
        ejercicios: e.fichas,
      });
    } catch (error) {
      if (error instanceof ErrorSesion && error.codigo === "ARGFIT-D2-SESION-DESCARGA") {
        // La semana de descarga empezó, terminó o se canceló desde que se armó la previa: no se creó nada. Se vuelve a
        // armar con las series que tocan ahora (como con la semana vista de las pausas).
        setFalloAlEmpezar(null);
        setRearmada(true);
        setVista({ t: "cargando" });
        setRecarga((n) => n + 1);
        return;
      }
      // Sin detalle: ni la zona ni el dolor del chequeo van a un mensaje de error.
      setFalloAlEmpezar({
        e,
        indice,
        chequeo,
        adaptados,
        mensaje: mensajeDeGuardar(error, EMPEZAR_SIN_ESPACIO, `No se pudo empezar la sesión. ${MENSAJE_ERROR_GUARDAR}`),
      });
      setFallas((n) => n + 1);
    } finally {
      empezando.current = false;
      setOcupado(false);
    }
  }

  if (vista.t === "cargando") return null;
  if (vista.t === "error") {
    return (
      <ErrorAlAbrir
        alReintentar={() => {
          setVista({ t: "cargando" });
          setRecarga((n) => n + 1);
        }}
      />
    );
  }
  if (vista.t === "enPausaMedica") return <FuerzaEnPausa alVolver={() => irA("/")} />;
  if (vista.t === "sinPlan") {
    return (
      <main style={pantalla}>
        <p>Para entrenar, primero elegí tu plan.</p>
      </main>
    );
  }
  if (vista.t === "dia") {
    return (
      <main style={pantalla}>
        <h1>Hoy no tenés sesión en tu plan</h1>
        <p>Si querés entrenar igual, elegí una sesión de tu rutina.</p>
        <ul style={lista}>
          {vista.opciones.map((o) => (
            <li key={o.indice}>
              <button
                type="button"
                style={{ ...boton, width: "100%" }}
                onClick={() => setVista({ t: "chequeo", entorno: vista.entorno, items: o.items, indice: o.indice })}
              >
                {o.nombre}
              </button>
            </li>
          ))}
        </ul>
      </main>
    );
  }
  if (vista.t === "previa") {
    const v = vista;
    return (
      <main style={pantalla}>
        <TituloSesionHoy como="h1" nombre={v.nombre} />
        {v.cerradaSola && <p role="status">{AVISO_CERRADA_SOLA}</p>}
        {rearmada && <p role="status">{AVISO_DESCARGA_CAMBIO}</p>}
        {v.entorno.enDescarga && <p>{LINEA_DESCARGA}</p>}
        {v.items.length > 0 && (
          // Como en la tarjeta de hoy del plan (REQ-F4-16): los ejercicios plegados, cada uno con su número a la izquierda y
          // "series × repeticiones" en una ficha a la derecha (pedido de Mauro, 2026-12-17).
          <details>
            <summary className="desplegable sin-subrayado">Ver la sesión</summary>
            <ol className="lista-ejercicios">
              {v.items.map((i, posicion) => {
                // D142: el rango de la foto (en segundos, con el tope vigente), el mismo que el título de la tarjeta.
                const r = v.foto?.[posicion] ?? i;
                return (
                  <li key={i.ejercicioId} className="fila-ejercicio">
                    <span className="fila-ejercicio-numero" data-fuerte="si" aria-hidden="true">
                      {posicion + 1}
                    </span>
                    <span className="fila-ejercicio-cuerpo">
                      <span className="fila-ejercicio-nombre">{nombreCorto(v.entorno, i.ejercicioId)}</span>
                    </span>
                    <span className="fila-ejercicio-ficha">
                      <span className="solo-lector"> · </span>
                      {rangoComoTexto(i.ejercicioId, i.series, r)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </details>
        )}
        {v.items.length === 0 ? (
          <p>
            Hoy no hay ejercicios de esta sesión para vos. Podés hacer{" "}
            <Link href="/sesion/movilidad" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
              movilidad suave
            </Link>{" "}
            o descansar.
          </p>
        ) : (
          <p>
            <button
              className="primario"
              type="button"
              style={{ ...boton, width: "100%" }}
              onClick={() => setVista({ t: "chequeo", entorno: v.entorno, items: v.items, indice: v.indice })}
            >
              Empezar
            </button>
          </p>
        )}
      </main>
    );
  }
  if (vista.t === "chequeo") {
    const v = vista;
    const zonas = zonasDeclaradas(perfil.zonasSensibles);
    if (falloAlEmpezar !== null) {
      const f = falloAlEmpezar;
      return (
        <main style={pantalla}>
          <p key={fallas} role="alert">
            {f.mensaje}
          </p>
          <button
            type="button"
            style={{ ...boton, width: "100%" }}
            aria-disabled={ocupado ? "true" : undefined}
            aria-busy={ocupado ? "true" : undefined}
            onClick={() => void empezar(f.e, f.indice, f.chequeo, f.adaptados)}
          >
            Reintentar
          </button>
        </main>
      );
    }
    // El chequeo queda guardado sin crear una sesión de fuerza: lo leen las misiones del día (D41) y la movilidad, que no
    // propone nada que mueva la zona que duele (REQ-F6-10). Si no se pudo guardar, no se sale: se avisa y se puede volver a
    // tocar.
    const guardarChequeoEIr = (chequeo: ChequeoDeZonas, ruta: string) => {
      setFalloDescanso(false);
      void guardarChequeoDescanso(base.db, base.generacion, chequeo, Date.now()).then(
        () => irA(ruta),
        () => {
          setFalloDescanso(true);
          setFallas((n) => n + 1);
        },
      );
    };
    const adaptar = (chequeo: ChequeoDeZonas) =>
      adaptarDia(chequeo, v.items, {
        perfil,
        tests: v.entorno.tests,
        bloqueados: v.entorno.bloqueados,
        biblioteca: v.entorno.fichas,
        zonasDolor: zonasDolorDe(v.entorno, zonas),
        zonasDolorRepetido: v.entorno.repetidas,
        ahora: v.entorno.ahora,
      });
    // REQ-F5-26: entrando directo no se vio la previa, así que la línea de la descarga va acá, pero solo si el chequeo se
    // dibuja: con zonas declaradas o, sin zonas, si hay algo que explicar (el mismo criterio con el que `ChequeoZonas`
    // empieza sin preguntar). Si no, la sesión se abre sola y la línea no se ve suelta mientras tanto.
    const sinZonas = zonas.length === 0 ? adaptar({}) : null;
    const chequeoVisible =
      sinZonas === null ||
      sinZonas.zonasAEvitar.length > 0 ||
      sinZonas.proponerDescanso ||
      sinZonas.ejercicios.length === 0;
    return (
      <>
        {falloDescanso && (
          <p key={fallas} role="alert">
            {MENSAJE_ERROR_GUARDAR}
          </p>
        )}
        {v.directo && v.entorno.enDescarga && chequeoVisible && <p>{LINEA_DESCARGA}</p>}
        <ChequeoZonas
          zonas={zonas}
          ocupado={ocupado}
          nombres={(id) => nombreCorto(v.entorno, id)}
          adaptar={adaptar}
          alEmpezar={(chequeo, adaptada) => void empezar(v.entorno, v.indice, chequeo, adaptada.ejercicios)}
          alDescansar={(chequeo) => guardarChequeoEIr(chequeo, "/")}
          alMovilidad={(chequeo) => guardarChequeoEIr(chequeo, "/sesion/movilidad")}
        />
      </>
    );
  }
  return (
    <SesionEnCurso
      key={vista.sesion.id}
      base={base}
      entorno={entorno}
      vista={vista}
      duena={duena}
      candado={candado}
      alAbandonada={alAbandonada}
      alDescartada={alDescartada}
      alRearmar={alRearmar}
      alDeclarar={(zona) =>
        responderPerfil(base.db, base.generacion, {
          campo: "zonas",
          valor: [...zonasDeclaradas(perfil.zonasSensibles), zona],
        })
      }
    />
  );
}

function SesionEnCurso({
  base,
  entorno,
  vista,
  duena,
  candado,
  alAbandonada,
  alDescartada,
  alRearmar,
  alDeclarar,
}: {
  base: Base;
  entorno: Entorno;
  vista: Extract<Vista, { t: "sesion" }>;
  duena: boolean;
  candado: Candado;
  alAbandonada: (cerrada: Sesion) => void;
  alDescartada: () => void;
  alRearmar: () => void;
  alDeclarar: (zona: string) => Promise<void>;
}) {
  const { sesion, plan } = vista;
  const { perfil } = entorno;
  // Al volver a la pestaña, la misma revisión de abandono que al abrir (REQ-F5-04): pudo pasar la noche con la app abierta.
  useEffect(() => {
    let vivo = true;
    const alVolver = () => {
      if (document.visibilityState === "hidden") return;
      abandonoDe(base, candado, sesion.id).then(
        (cerrada) => vivo && cerrada !== null && alAbandonada(cerrada),
        () => undefined,
      );
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [base, candado, sesion.id, alAbandonada]);
  // Cuando la dueña es otra pestaña, lo que se ve es lo que ella va guardando.
  const vivas = useLiveQuery(() => base.db.series.where("sesionId").equals(sesion.id).toArray(), [base.db, sesion.id]);
  const datos: DatosSesion = useMemo(
    () => ({
      sesion,
      series: vivas ?? vista.series,
      fichas: vista.fichas,
      unidad: perfil.unidades,
      duena,
      bloques: vista.bloques,
      modoPrudente: modoPrudenteActivo(entorno.aptitudes),
      experiencia: perfil.experiencia,
      seriesAproximacion: proponeAproximacion({ sinAproximacion: perfil.sinAproximacion }),
      barraDiscos: barraYDiscos({ unidades: perfil.unidades, barraDiscos: perfil.barraDiscos }),
      fuera: vista.fuera ?? [],
      avisoZona: vista.avisoZona ?? null,
    }),
    [
      sesion,
      vivas,
      vista.series,
      vista.fichas,
      vista.fuera,
      vista.avisoZona,
      vista.bloques,
      perfil.unidades,
      perfil.experiencia,
      perfil.sinAproximacion,
      perfil.barraDiscos,
      duena,
      entorno.aptitudes,
    ],
  );
  const servicios: ServiciosSesion = useMemo(
    () =>
      crearServiciosSesion({
        base,
        candado,
        entorno,
        sesion,
        plan,
        ejercicios: vista.ejercicios,
        bloques: vista.bloques,
        alDeclarar,
        alAbandonada,
        alDescartada,
        alRearmar,
      }),
    [
      base,
      candado,
      entorno,
      sesion,
      plan,
      alDeclarar,
      alAbandonada,
      alDescartada,
      alRearmar,
      vista.ejercicios,
      vista.bloques,
    ],
  );
  return <PantallaSesion datos={datos} servicios={servicios} />;
}

// ---------------------------------------------------------------------------------------------------------------
// Sesión de movilidad y postura
// ---------------------------------------------------------------------------------------------------------------

export function MovilidadRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const variante = new URLSearchParams(useSearch()).get("v") === "1" ? 1 : 0;
  const candado = candadoDeLaPestana();
  const idNueva = useRef(`mov-${crypto.randomUUID()}`);
  const [listo, setListo] = useState<{
    sesion: Sesion;
    duena: boolean;
    nombres: Record<string, string>;
    cerradaSola: boolean;
  } | null>(null);
  // Si falla la revisión o el alta, se avisa con reintento en vez de dejar la pantalla en blanco: sin espacio, en palabras
  // (TASK-D2-09); si no, que no se pudieron leer los datos.
  const [fallo, setFallo] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  // La movilidad que esta pestaña cerró por abandono sin recargar: se avisa como al abrir (REQ-F5-04).
  const cerradaAntes = useRef<Sesion | null>(null);
  // Tras un cierre por abandono con la pantalla abierta, la movilidad nueva se crea recién cuando la persona la pide.
  const crearAlAbrir = useRef(true);
  const [esperando, setEsperando] = useState(false);
  const perfil = estado.perfil;
  const puede = puedeEntrenar(estado.perfil, estado.aptitudes);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `intento` vuelve a abrir la sesión tras una falla
  useEffect(() => {
    if (perfil === null || !puede) return;
    let vivo = true;
    (async () => {
      const ctx = contextoDe(base, candado);
      const recien = await revisarAbandonada(ctx, Date.now());
      const cerrada = recien ?? cerradaAntes.current;
      const abierta = await leerSesionEnCurso(base.db);
      if (abierta !== null && abierta.sesion.tipo === "fuerza") return irA("/sesion");
      // Abrir (o recargar) la pantalla con una movilidad vieja que se cierra por abandono no crea otra sola: se pide.
      if (recien !== null && recien.tipo === "movilidad" && abierta === null) {
        cerradaAntes.current = recien;
        crearAlAbrir.current = false;
      }
      await candado.tomar();
      let sesion = abierta?.sesion;
      if (sesion === undefined && !crearAlAbrir.current) {
        candado.soltar();
        if (vivo) setEsperando(true);
        return;
      }
      if (sesion === undefined) {
        const ahora = await ahoraEfectiva(base.db);
        const [tests, bloqueados] = [await leerTests(base.db), await leerBloqueados(base.db)];
        // REQ-F6-10: nada que mueva una zona que duele hoy o que dolió hace poco.
        const evitar = [...bloqueados, ...(await leerMovilidadExcluida(base.db, ahora))];
        const pasos = armarSesionMovilidad(variante, perfil, tests, evitar).ejercicios;
        // [SUPUESTO] En la foto del plan, una sesión de movilidad guarda el tiempo de cada ejercicio en `repsMin` y `repsMax`.
        const fotoPlan = pasos.map((p) => ({
          ejercicioId: p.ejercicioId,
          series: 1,
          repsMin: p.segundos,
          repsMax: p.segundos,
        }));
        sesion = (
          await empezarSesion(ctx, {
            id: idNueva.current,
            tipo: "movilidad",
            ahora: Date.now(),
            versionRutinaId: null,
            diaDeRutina: null,
            fotoPlan,
            chequeoZonas: [],
          })
        ).sesion;
      }
      if (!vivo) return;
      cerradaAntes.current = null;
      setListo({ sesion, duena: candado.esDueno(), nombres: {}, cerradaSola: cerrada !== null });
    })().catch((e: unknown) => vivo && setFallo(mensajeDeGuardar(e, EMPEZAR_SIN_ESPACIO, NO_SE_LEYO)));
    return () => {
      vivo = false;
    };
  }, [base, candado, perfil, puede, variante, irA, intento]);

  /** La movilidad pasó 12 h sin actividad y se cerró sola: se vuelve a abrir la pantalla, con el aviso. */
  const alAbandonada = useCallback(
    (cerrada: Sesion) => {
      cerradaAntes.current = cerrada;
      idNueva.current = `mov-${crypto.randomUUID()}`;
      crearAlAbrir.current = false;
      candado.soltar();
      setListo(null);
      setIntento((n) => n + 1);
    },
    [candado],
  );
  // "Seguir acá" en otra pestaña: esta pasa a solo lectura en el momento, como la de fuerza (REQ-F5-07). Al terminar, la
  // propia pestaña suelta la sesión: ahí no hay nada que avisar.
  const terminada = useRef(false);
  useEffect(
    () =>
      candado.alCambiar((c) => {
        if (!terminada.current) setListo((l) => (l === null ? l : { ...l, duena: c === "dueno" }));
      }),
    [candado],
  );
  const abiertaId = listo?.sesion.id;
  // Al volver a la pestaña, la misma revisión de abandono que al abrir (REQ-F5-04), como en la de fuerza.
  useEffect(() => {
    if (abiertaId === undefined) return;
    let vivo = true;
    const alVolver = () => {
      if (document.visibilityState === "hidden") return;
      abandonoDe(base, candado, abiertaId).then(
        (cerrada) => vivo && cerrada !== null && alAbandonada(cerrada),
        () => undefined,
      );
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [base, candado, abiertaId, alAbandonada]);

  if (!puede || perfil === null) return <Redirect to="/inicio" />;
  if (fallo !== null) {
    return (
      <ErrorAlAbrir
        mensaje={fallo}
        alReintentar={() => {
          setFallo(null);
          setIntento((n) => n + 1);
        }}
      />
    );
  }
  if (esperando) {
    return (
      <main style={pantalla}>
        <h1>Movilidad y postura</h1>
        <p role="status">{AVISO_CERRADA_SOLA}</p>
        <button
          className="primario"
          type="button"
          style={{ ...boton, width: "100%" }}
          onClick={() => {
            if (crearAlAbrir.current) return; // un doble toque no abre dos sesiones
            crearAlAbrir.current = true;
            setEsperando(false);
            setIntento((n) => n + 1);
          }}
        >
          Empezar movilidad
        </button>
      </main>
    );
  }
  if (listo === null) return null;
  const { sesion } = listo;
  const pasos = sesion.fotoPlan.map((f, i) => ({
    clave: `${i}:${f.ejercicioId}`,
    ejercicioId: f.ejercicioId,
    nombre: nombreDe(f.ejercicioId) ?? "Ejercicio",
    segundos: f.repsMin,
  }));
  const ctx = contextoDe(base, candado);
  /** Antes de escribir, la misma revisión de abandono que al abrir: `true` si la sesión quedó cerrada. */
  const seCerroSola = async (): Promise<boolean> => {
    const cerrada = await abandonoDe(base, candado, sesion.id);
    if (cerrada === null) return false;
    alAbandonada(cerrada);
    return true;
  };
  return (
    <>
      {listo.cerradaSola && <p role="status">{AVISO_CERRADA_SOLA}</p>}
      {/* REQ-F1-18: arriba de la sesión, la nota de movilidad de las condiciones declaradas; informativa, no alerta. */}
      {notasDeCondiciones(perfil.condiciones, "movilidad").map((nota) => (
        <p key={nota} className="nota-condiciones" style={{ padding: "0 16px" }}>
          {nota}
        </p>
      ))}
      <Movilidad
        key={sesion.id}
        sesion={sesion}
        titulo="Movilidad y postura"
        pasos={pasos}
        duena={listo.duena}
        alSeguirAqui={async () => {
          const ok = await candado.seguirAqui();
          if (ok) setListo((l) => (l === null ? l : { ...l, duena: true }));
          return ok;
        }}
        servicios={{
          marcar: async (marcas) => {
            if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
            await editarSesion(ctx, sesion.id, { marcasHecho: marcas }, Date.now());
          },
          terminar: async () => {
            if (await seCerroSola()) throw new ErrorSesion("ARGFIT-D2-SESION-CERRADA");
            const actual = (await base.db.sesiones.get(sesion.id)) ?? sesion;
            const r = resumirMarcas(pasos, actual.marcasHecho);
            const antes = await leerAntes(base.db);
            const cerrada = await terminarSesion(ctx, sesion.id, Date.now(), r.completa ? "completa" : "incompleta");
            terminada.current = true;
            window.dispatchEvent(new Event(EVENTO_SESION_TERMINADA));
            // Si el navegador no garantizó que no borra los datos, se le vuelve a pedir (REQ-F9-04), sin esperar.
            pedirPersistenciaAlTerminar(base.db, base.generacion);
            try {
              const xp = xpDespues(antes, await hechosDespues(base.db, antes, cerrada));
              return { ...r, cortados: [], cuenta: "ejercicios", nombres: {}, proximas: [], ...xp };
            } finally {
              candado.soltar();
            }
          },
        }}
      />
    </>
  );
}
