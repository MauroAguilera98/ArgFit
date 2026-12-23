// REQ-F6-05 · TST-F6-158 · TASK-D3-22
// REQ-F6-05 · TST-F6-152 · TST-F6-154 · TST-F6-156 · TST-F6-157 · TASK-D3-22
// REQ-F6-02 · TST-F6-120 · TASK-D3-18
// REQ-F5-27 · TST-F5-112 · TST-F5-113 · TST-F5-114 · TST-F5-121 · TASK-F5-26
// REQ-F5-03 · REQ-F5-05 · REQ-F5-13 · TST-F5-100 · TST-F5-101 · TST-F5-102 · TST-F5-103 · TASK-F5-22
// REQ-F5-13 · TST-F5-136 · TST-F5-138 · TASK-D2-09
// REQ-F1-08 · REQ-F5-07 · TST-F5-015 · REQ-F5-18 · TST-F5-037 · TST-F5-038 · TST-F5-039 · TASK-D4-18 · REQ-F5-01 · REQ-F5-02 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F5-11 · REQ-F5-12 · REQ-F5-16 · TST-F5-001 · TST-F5-014 · TST-F5-021 · TST-F5-025 · TST-F5-026 · TASK-F5-01 · REQ-F2-03 · TASK-F2-05 · REQ-F5-23 · TST-F5-061 · TST-F5-062 · TST-F5-064 · TASK-F5-13 · DES-F5-05 · TST-F5-065 · TST-F5-067 · TST-F5-068 · TASK-F5-14 · REQ-F5-24 · TST-F5-070 · TASK-F5-15 · REQ-F5-25 · TST-F5-074 · TASK-F5-16 · TASK-D4-52 · TASK-D1-06 · TST-F5-078 · TST-F5-079 · TASK-F5-18 · REQ-F5-21 · TASK-F5-19 · DES-D4-28 · TST-F5-081 · TST-F5-082 · DES-D4-44 · TASK-D4-62
// REQ-F5-01 · TST-F5-106 · TST-F5-108 · TST-F5-109 · TST-F5-110 · TST-F5-111 · TASK-F5-23
// REQ-F5-01 · REQ-F5-02 · TST-F5-128 · TST-F5-129 · TST-F5-130 · TST-F5-131 · TASK-D3-18
// REQ-F5-01 · TST-F5-125 · TST-F5-127 · TASK-D3-18
// REQ-F6-02 · TST-F6-110 · TST-F5-132 · TASK-D3-18
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20 · TASK-D4-74 · TST-F5-092 · TST-F5-093 · TASK-D3-15 · DES-D4-53 · REQ-F6-03 · TST-F6-071 · TST-F6-078
// TST-F5-094 · TST-F5-097 · TST-F5-098 · TST-F5-099 · DES-F5-02 · TASK-F5-21
// REQ-F6-01 · REQ-F6-03 · TST-F6-092 · TST-F6-098 · TASK-D3-17
// La pantalla de la sesión de fuerza (DES-F5-01, DES-F5-02): los ejercicios del día con sus series precargadas, el dolor, la
// alternativa por dolor, el descanso y terminar. Muestra y pide; guardar, bloquear y calcular cargas lo hacen los servicios.

import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { medidaDe, rangoComoTexto, tiempoDe } from "../../catalogo/medida";
import { DOLOR_DESCANSO } from "../../domain/adaptarDia";
import { ejerciciosConAproximacion, seriesDeAproximacion } from "../../domain/aproximacion";
import { barraYDiscos, discosDelEjercicio } from "../../domain/discos";
import { seriesConMarca } from "../../domain/marcaNueva";
import { hayCorteDolor } from "../../domain/progresion/bajadas";
import type { ReaccionDolor } from "../../domain/progresion/dolor";
import { cargaDeSerie, esSerieTop, topeSemanaDeSerie } from "../../domain/progresion/topSet";
import { ZONA_PECHO } from "../../domain/progresion/zonas";
import {
  type BarraDiscos,
  type Centesimas,
  type EjercicioBase,
  type ModoCarga,
  posicionYNumero,
  type Serie,
  type Sesion as SesionGuardada,
  type Sugerencia,
  type Unidad,
} from "../../domain/tipos";
import { mostrarCarga } from "../../domain/unidades";
import { tipoPesoDe } from "../../ui/EtiquetaPeso";
import { IconoTilde } from "../../ui/Iconos";
import { mensajeDeGuardar } from "../errorGuardar";
import { boton, lista, pantalla } from "../estilos";
import { Aproximacion } from "./Aproximacion";
import { leerAvisoDescanso, prepararSonido } from "./avisoDescanso";
import { AvisoCambiosPorZona, type AvisoZonaHoy, unirAvisos } from "./CambiosPorZona";
import { CorregirSerie, modoDeSerie } from "./CorregirSerie";
import { Descanso } from "./Descanso";
import { AlarmaPecho, CorteDolor, type ResultadoZona } from "./Dolor";
import { borrarDescanso, type DescansoGuardado, retomarDescanso } from "./descansoGuardado";
import { Malestar } from "./Malestar";
import { AvisoOtraPestana, type PasoLista } from "./Movilidad";
import { conArticulo, PasoAPaso } from "./PasoAPaso";
import { usePantallaEncendida } from "./pantallaEncendida";
import { Referencia } from "./Referencia";
import { type DatosResumen, Resumen } from "./Resumen";
import { cargaSugeridaComoTexto, mensajeDeFallo, SerieForm, type SerieValida, type ValoresSerie } from "./Serie";
import { borrarAMedias, claveDeSerie, guardarAMedias, leerAMedias } from "./serieAMedias";

/** Un ejercicio de la sesión en su posición, con lo que hace falta para precargar y validar sus series. */
export type FichaSesion = {
  posicion: number;
  ejercicio: EjercicioBase;
  series: number;
  repsMin: number;
  repsMax: number;
  descansoSeg: number;
  modo: ModoCarga;
  paso: Centesimas;
  /** Carga mínima del equipo con el ajuste de la persona (centésimas de kg); sin ella, la de la ficha del ejercicio. */
  cargaMinima?: Centesimas;
  sugerencia: Sugerencia;
  /**
   * Mejor 1RM estimado de este ejercicio antes de la sesión (centésimas de kg, DES-D4-10): la vara de la marca nueva. Sin
   * historial que cuente, `null` o ausente: la primera vez no hay marca que superar.
   */
  mejor1RM?: number | null;
  /** Se hace con dos mancuernas (`dosMancuernas`, D133): la carga dice "por mancuerna". Solo un rótulo. */
  porMancuerna?: boolean;
  /** `false` en un ejercicio propio: no lleva la etiqueta de qué peso se anota (DES-D4-53). Sin el campo, de la biblioteca. */
  deBiblioteca?: boolean;
  /** Se hace de a un lado (`unilateral`, REQ-F5-27): "por lado" y el detalle opcional de las reps de cada lado. */
  unilateral?: boolean;
};

/** Un bloque de la sesión (calentamiento, estiramientos o refuerzo de postura): una lista con marca por ejercicio, guardada en la sesión (DES-F5-02). `id` dice cuál es cada bloque de después de la fuerza sin mirar el título (D130): "calma" son los estiramientos, "cierre" el refuerzo de postura. */
export type BloqueSesion = { titulo: string; pasos: readonly PasoLista[]; id?: "calma" | "cierre" };

export type DatosSesion = {
  sesion: SesionGuardada;
  series: readonly Serie[];
  fichas: readonly FichaSesion[];
  unidad: Unidad;
  /** Esta pestaña es la que registra (DES-D2-03). */
  duena: boolean;
  bloques?: readonly BloqueSesion[];
  /** El modo prudente está activo: se avisa en cada sesión y cómo apagarlo (REQ-F6-11). */
  modoPrudente?: boolean;
  /** Nivel que eligió la persona, para la marca de nivel de la alternativa cuando se corta por dolor (D76). */
  experiencia?: string;
  /** La preferencia de series de aproximación del perfil (REQ-F1-16). */
  seriesAproximacion?: boolean;
  /** Barra y discos de la persona (REQ-F1-20) para "¿Qué discos pongo?"; sin ellos, los valores por defecto de la unidad. */
  barraDiscos?: BarraDiscos;
  /**
   * D145, "También hoy": al retomar, los puestos sin empezar que salieron de la sesión por la zona del dolor repetido (su
   * posición en la foto; ya no están en `fichas`) y el aviso de lo que cambió.
   */
  fuera?: readonly number[];
  avisoZona?: AvisoZonaHoy | null;
};

/** D145, "También hoy": lo que cambia en los puestos sin empezar cuando una zona empieza a evitarse en la sesión. */
export type CambiosPorZona = {
  /** La ficha de la alternativa de cada puesto que cambia, armada como la del corte por dolor. */
  fichas: readonly FichaSesion[];
  /** Los puestos que salen de la sesión (sin alternativa válida). */
  fuera: readonly number[];
  aviso: AvisoZonaHoy;
};

/**
 * Un toque de "Hecha" en la serie que sigue, a menos de esto del anterior, del mismo ejercicio y sin haber cambiado nada en
 * el formulario nuevo, no hace nada (REQ-F5-05, TST-F5-103): sin esperar lo guardado, el formulario de la serie siguiente aparece bajo el dedo, y un
 * doble toque no cambia ningún valor. `[SUPUESTO: 1 s; nadie termina una serie en menos]`
 */
const ANTIREBOTE_MS = 1000;

/** Equipo con el que se ofrece la calculadora de discos (REQ-F5-24). La barra de dominadas es otro equipo. */
const EQUIPO_BARRA = "barra";

export type ServiciosSesion = {
  guardar: (serie: Serie, sobreTope: boolean) => Promise<{ serie: Serie; yaExistia: boolean; reaccion: ReaccionDolor }>;
  asignarZona: (serie: Serie, zona: string) => Promise<ResultadoZona>;
  alternativa: (serie: Serie) => Promise<EjercicioBase | null>;
  /** Si lo guardado pide consultar a un profesional (el ejercicio quedó bloqueado): sobrevive a recargar. */
  sugerirProfesional: (serie: Serie) => Promise<boolean>;
  fichaDe: (posicion: number, ejercicio: EjercicioBase) => Promise<FichaSesion>;
  declararZona: (zona: string) => Promise<void>;
  /**
   * D145, "También hoy": con la zona del corte anotada, qué puestos sin empezar cambian porque cargan una zona que ahora
   * se evita por dolor repetido. `usados`: los ejercicios de los puestos ya empezados que muestra la pantalla (ninguna
   * alternativa los repite). Sin el servicio, nada cambia.
   */
  cambiosPorZona?: (usados: readonly string[]) => Promise<CambiosPorZona>;
  /**
   * D145, "También hoy": al pasar a registrar, las fichas de los puestos empezados cuyo ejercicio guardado (el de la
   * última serie de trabajo del puesto) no es el que esta pestaña muestra (`mostradas`): la otra pestaña lo cambió por una
   * alternativa y la empezó. Solo las que cambian. Sin el servicio, nada cambia.
   */
  alinearEmpezados?: (mostradas: readonly { posicion: number; ejercicioId: string }[]) => Promise<FichaSesion[]>;
  marcar: (marcas: string[]) => Promise<void>;
  /** Corregir una serie ya guardada de esta sesión (REQ-F5-08). Como `guardar`, devuelve la reacción al dolor. */
  editar?: (serie: Serie, sobreTope: boolean) => Promise<{ serie: Serie; reaccion: ReaccionDolor }>;
  /** Borrar una serie de esta sesión (REQ-F5-08); la confirmación es de la pantalla. */
  borrar?: (serie: Serie) => Promise<void>;
  /** Descartar la sesión en curso: se borra con sus series, como si no se hubiera empezado (REQ-F5-08). */
  descartar?: () => Promise<void>;
  /** Vuelve a armar la sesión con lo guardado: se sacó el dolor que había cambiado o sacado otros puestos (D145). */
  rearmar?: () => void;
  /** `fuera`: los puestos que salieron de la sesión por la zona del dolor repetido (no cuentan entre las planificadas). */
  terminar: (fuera?: readonly number[]) => Promise<DatosResumen>;
  seguirAqui: () => Promise<boolean>;
};

type Props = { datos: DatosSesion; servicios: ServiciosSesion };

/**
 * Las fichas con la alternativa por dolor `nueva` en el puesto `posicion`. D142 `[SUPUESTO D142]` (REQ-F6-02): un solo
 * objetivo por segundos por ejercicio en la sesión; si el de la alternativa quedó más bajo que el que ya mostraba otro
 * puesto con ese ejercicio (otra alternativa o el puesto del plan), ese puesto pasa a mostrar el mismo, el menor.
 */
export function conAlternativa(fichas: readonly FichaSesion[], posicion: number, nueva: FichaSesion): FichaSesion[] {
  return fichas.map((x) => {
    if (x.posicion === posicion) return nueva;
    if (nueva.modo !== "segundos" || x.ejercicio.id !== nueva.ejercicio.id || x.repsMax <= nueva.repsMax) return x;
    return {
      ...x,
      repsMin: Math.min(x.repsMin, nueva.repsMax),
      repsMax: nueva.repsMax,
      sugerencia: { ...x.sugerencia, segMax: nueva.repsMax },
    };
  });
}

const porNumero = (a: Serie, b: Serie) => posicionYNumero(a).numero - posicionYNumero(b).numero;

/**
 * Lo que trae precargado la serie siguiente de un ejercicio. `ultima` es la última serie de trabajo de ese ejercicio en esta
 * sesión y en este puesto, o la que volvió sin guardar (una alternativa por dolor tiene otro ejercicio, así que arranca sin
 * ella). El RIR solo se repite si la persona lo eligió en esa serie: la primera serie de cada ejercicio arranca sin RIR, ni
 * por defecto ni el de otra sesión, porque con "Hecha" sin mirar subía la carga con un dato que nadie dio (REQ-F5-01,
 * TASK-F5-23). Por segundos no hay RIR (D142) y lo que decide la subida son los segundos: la primera serie los trae vacíos
 * y las siguientes, los de la serie anterior, nunca el tope del rango (Mauro, 2026-12-13: "Primera serie vacía").
 */
function valoresIniciales(f: FichaSesion, ultima: Serie | undefined, unidad: Unidad, numero: number): ValoresSerie {
  const rir = ultima?.rir === null || ultima?.rir === undefined ? "" : String(ultima.rir);
  const s = f.sugerencia;
  // D141: al pasar de una serie del top set a una liviana (o al revés), la carga es la sugerida para esta serie; entre
  // series del mismo tipo se repite la anterior, como siempre.
  const sugerida = cargaDeSerie(s, numero);
  if (ultima !== undefined) {
    const cambiaDeTipo =
      s.topSet !== undefined && esSerieTop(s, numero) !== esSerieTop(s, posicionYNumero(ultima).numero);
    // REQ-F5-27: si la serie anterior anotó cada lado, la siguiente arranca con el detalle abierto y esos valores.
    const lados =
      f.unilateral === true && ultima.porLado !== undefined
        ? { izq: String(ultima.porLado.izq), der: String(ultima.porLado.der) }
        : {};
    return {
      carga:
        f.modo !== "kg"
          ? ""
          : cambiaDeTipo && sugerida !== null
            ? cargaSugeridaComoTexto(sugerida, unidad)
            : mostrarCarga(ultima, unidad),
      reps: String(ultima.reps ?? ultima.segundos ?? ""),
      rir,
      ...lados,
    };
  }
  // Por segundos la primera serie arranca vacía (Mauro, 2026-12-13): ni el tope ni lo sugerido.
  return {
    carga: f.modo === "kg" && sugerida !== null ? cargaSugeridaComoTexto(sugerida, unidad) : "",
    reps: f.modo === "segundos" ? "" : String(s.repsMax ?? f.repsMax),
    rir,
  };
}

/**
 * Las reps de una serie hecha en la lista del ejercicio (REQ-F5-27): en un ejercicio a un lado con cada lado anotado,
 * "izq. 10 · der. 8", y sin el detalle, las reps con "por lado"; si no, las reps o los segundos. Unos lados en un ejercicio
 * que no es unilateral no se muestran: cuentan sus reps, como en cualquier serie.
 */
function repsHechas(s: Serie, aUnLado: boolean): string {
  if (aUnLado && s.porLado !== undefined) return `izq. ${s.porLado.izq} · der. ${s.porLado.der}`;
  if (s.reps === null) return tiempoDe(s.ejercicioId, s.segundos ?? 0);
  if (medidaDe(s.ejercicioId) === "pasos") return `${s.reps} pasos`;
  return aUnLado ? `${s.reps} por lado` : String(s.reps);
}

type Etapa = "calentamiento" | "ejercicios" | "calma" | "cierre";

type EstadoEjercicio = "hecho" | "en curso" | "pendiente" | "cortado por dolor";

/** Estado de un ejercicio según las series de su puesto (REQ-F5-18); un corte por dolor manda sobre lo demás. */
function estadoDe(f: FichaSesion, series: readonly Serie[]): { estado: EstadoEjercicio; hechas: number } {
  const propias = series.filter(
    (s) => !s.calentamiento && posicionYNumero(s).posicion === f.posicion && s.ejercicioId === f.ejercicio.id,
  );
  const hechas = Math.min(f.series, propias.length);
  if (propias.some(hayCorteDolor)) return { estado: "cortado por dolor", hechas };
  if (hechas >= f.series) return { estado: "hecho", hechas };
  return { estado: hechas > 0 ? "en curso" : "pendiente", hechas };
}

/** El primer ejercicio no hecho (retomar); un corte por dolor cuenta como no hecho, así se ve al volver. Si todos están hechos, el último. */
function primeroQueFalta(fichas: readonly FichaSesion[], series: readonly Serie[]): number {
  const i = fichas.findIndex((f) => estadoDe(f, series).estado !== "hecho");
  return i === -1 ? Math.max(0, fichas.length - 1) : i;
}

/** La pregunta antes de terminar con series sin hacer (REQ-F5-09) o de descartar la sesión (REQ-F5-08). */
function PreguntaCierre(p: {
  que: "terminar" | "descartar";
  faltan: number;
  alSeguir: () => void;
  alConfirmar: () => void;
}) {
  const seguir = useRef<HTMLButtonElement>(null);
  useEffect(() => seguir.current?.focus(), []);
  const texto =
    p.que === "descartar"
      ? "¿Descartar esta sesión? Se borran las series que cargaste y no se puede deshacer."
      : p.faltan === 1
        ? "Te queda 1 serie sin hacer. ¿Terminás igual?"
        : `Te quedan ${p.faltan} series sin hacer. ¿Terminás igual?`;
  return (
    <section role="alertdialog" aria-label={texto} className="aviso corregir-confirmar">
      <p>{texto}</p>
      <div className="corregir-acciones">
        <button ref={seguir} type="button" style={boton} onClick={p.alSeguir}>
          Seguir entrenando
        </button>
        <button
          type="button"
          className={p.que === "descartar" ? "peligro" : undefined}
          style={boton}
          onClick={p.alConfirmar}
        >
          {p.que === "descartar" ? "Sí, descartar" : "Sí, terminar"}
        </button>
      </div>
    </section>
  );
}

export function Sesion({ datos, servicios }: Props) {
  const { sesion, unidad } = datos;
  const [series, setSeries] = useState<Serie[]>([...datos.series]);
  const [fichas, setFichas] = useState<FichaSesion[]>([...datos.fichas]);
  const [duena, setDuena] = useState(datos.duena);
  // REQ-F5-30: lo que había en pantalla antes de una recarga. El ref es la única copia en memoria; lo que cambia se guarda.
  const aMedias = useRef(leerAMedias(datos.sesion.id));
  const [elegido, setElegido] = useState(() => {
    const i = datos.fichas.findIndex((f) => f.posicion === aMedias.current?.posicion);
    const f = datos.fichas[i];
    return f !== undefined && estadoDe(f, datos.series).estado !== "hecho"
      ? i
      : primeroQueFalta(datos.fichas, datos.series);
  });
  // La pestaña pierde o recupera la sesión por fuera (otra pestaña tomó "Seguir acá"); sin ser la dueña, lo que se ve
  // es lo que la dueña va guardando.
  // Mientras esta pestaña cierra la sesión, una suelta propia del candado no es "otra pestaña": se ignora hasta el resumen.
  const cerrando = useRef(false);
  const duenaDeAfuera = useRef(datos.duena);
  duenaDeAfuera.current = datos.duena;
  useEffect(() => {
    if (!cerrando.current) setDuena(datos.duena);
  }, [datos.duena]);
  useEffect(() => {
    if (!duena) setSeries([...datos.series]);
  }, [duena, datos.series]);
  const posicionALaVista = fichas[Math.min(elegido, Math.max(0, fichas.length - 1))]?.posicion;
  useEffect(() => {
    if (posicionALaVista === undefined || cerrando.current) return;
    aMedias.current = { ...aMedias.current, sesionId: sesion.id, posicion: posicionALaVista };
    guardarAMedias(aMedias.current);
  }, [posicionALaVista, sesion.id]);
  // D145, "También hoy": los puestos que salieron hoy por la zona del dolor repetido y el aviso de lo que cambió.
  const [fuera, setFuera] = useState<number[]>(() => [...(datos.fuera ?? [])]);
  const [avisoZona, setAvisoZona] = useState<AvisoZonaHoy | null>(datos.avisoZona ?? null);
  const [marcas, setMarcas] = useState<string[]>(sesion.marcasHecho);
  const [reacciones, setReacciones] = useState<Record<string, ReaccionDolor>>({});
  // Un descanso en curso guardado en la pestaña se retoma al volver a abrir la sesión (recarga del sistema, TST-F5-098).
  const [descanso, setDescanso] = useState<{ n: number; seg: number; retomar?: DescansoGuardado } | null>(() => {
    const guardado = retomarDescanso(sesion.id, Date.now());
    return guardado === null ? null : { n: 0, seg: guardado.total, retomar: guardado };
  });
  const [resumen, setResumen] = useState<DatosResumen | null>(null);
  // El aviso de una escritura de la sesión que falló (tildar o terminar): sin espacio, en palabras (TASK-D2-09).
  const [fallo, setFallo] = useState<string | null>(null);
  const terminando = useRef(false);
  // REQ-F5-08: la serie que se está corrigiendo, y el botón que la abrió para devolverle el foco.
  const [corrigiendo, setCorrigiendo] = useState<string | null>(null);
  const focoCorregir = useRef<string | null>(null);
  // REQ-F5-09: con series sin hacer, "Terminar sesión" pregunta antes; "Descartar sesión", siempre.
  const [preguntando, setPreguntando] = useState<"terminar" | "descartar" | null>(null);
  // REQ-F5-28: "Hoy me siento mal", antes de la primera serie.
  const [malestar, setMalestar] = useState(false);
  // Qué cortes piden consultar a un profesional, según lo guardado: así el aviso no depende de la reacción de esta carga.
  const [profesional, setProfesional] = useState<Record<string, boolean>>({});
  const consultados = useRef(new Set<string>());
  const conteoDescanso = useRef(0);
  // La sesión de fuerza muestra una etapa por vez (TST-F5-078): el calentamiento, los ejercicios y lo de después. Arranca en
  // el calentamiento solo si hay fuerza, un primer bloque con algún ejercicio sin marcar y ninguna serie de fuerza guardada.
  const [etapa, setEtapa] = useState<Etapa>(() => {
    const cal = datos.bloques?.[0];
    const pendiente = cal?.pasos.some((p) => !sesion.marcasHecho.includes(p.clave)) ?? false;
    const conSeries = datos.series.some((s) => !s.calentamiento);
    // Con una serie a medio cargar ya estaba en los ejercicios (REQ-F5-30).
    const enSerie = aMedias.current?.serie !== undefined;
    return datos.fichas.length > 0 && pendiente && !conSeries && !enSerie ? "calentamiento" : "ejercicios";
  });
  // Al cambiar de etapa el botón tocado desaparece: el foco pasa al título de la etapa nueva (REQ-F5-16).
  const cierreRef = useRef<HTMLDivElement>(null);
  const calmaRef = useRef<HTMLDivElement>(null);
  const calentamientoRef = useRef<HTMLDivElement>(null);
  const principalRef = useRef<HTMLElement>(null);
  const focoTras = useRef(false);
  const cambiarEtapa = (nueva: Etapa) => {
    focoTras.current = true;
    borrarDescanso();
    setDescanso(null);
    setEtapa(nueva);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: corre justo después de cambiar de etapa, a propósito.
  useEffect(() => {
    if (!focoTras.current) return;
    focoTras.current = false;
    const contenedor =
      etapa === "cierre"
        ? cierreRef.current
        : etapa === "calma"
          ? calmaRef.current
          : etapa === "calentamiento"
            ? calentamientoRef.current
            : principalRef.current?.querySelector("section.tarjeta[aria-labelledby]:not([hidden])");
    const titulo = contenedor?.querySelector("h2");
    if (titulo instanceof HTMLElement) {
      titulo.tabIndex = -1;
      titulo.focus();
    }
    window.scrollTo({ top: 0 });
  }, [etapa]);

  const nombres = (e: EjercicioBase) => e.nombre;
  const poner = (s: Serie) => setSeries((prev) => [...prev.filter((x) => x.id !== s.id), s]);
  // "Hecha" cambia el formulario por el de la serie siguiente, el corte por dolor o "Ejercicio hecho": el botón que tenía el
  // foco desaparece y el foco quedaba en ningún lado. Pasa a lo que lo reemplaza, y el lector de pantalla lo lee (REQ-F5-16).
  const focoTrasHecha = useRef<string | null>(null);
  useEffect(() => {
    if (!series.some((s) => s.id === focoTrasHecha.current)) return;
    focoTrasHecha.current = null;
    if (document.activeElement !== null && document.activeElement !== document.body) return;
    const nuevo = principalRef.current?.querySelector<HTMLElement>(
      "section.tarjeta[aria-labelledby]:not([hidden]) [data-foco-serie]",
    );
    // El corte es lo que hay que leer: se trae a la vista. La serie siguiente no mueve la pantalla.
    nuevo?.focus({ preventScroll: !nuevo.classList.contains("aviso-dolor") });
  }, [series]);

  // D145, "También hoy": lo último que se ve, para aplicar los cambios por zona sin tocar un puesto que ya empezó mientras
  // se leían.
  const seriesVivas = useRef(series);
  seriesVivas.current = series;
  const fichasVivas = useRef(fichas);
  fichasVivas.current = fichas;
  const elegidoVivo = useRef(elegido);
  elegidoVivo.current = elegido;
  const empezado = (posicion: number) =>
    seriesVivas.current.some((s) => !s.calentamiento && posicionYNumero(s).posicion === posicion);
  /**
   * D145, "También hoy": con la zona del corte anotada, los puestos sin empezar que cargan una zona que ahora se evita
   * pasan a su alternativa o salen, y se avisa. Los empezados (con alguna serie de trabajo) quedan como están. El ejercicio
   * que se está mirando sigue siendo el mismo.
   */
  async function aplicarCambiosPorZona() {
    if (servicios.cambiosPorZona === undefined) return;
    const usados = fichasVivas.current.filter((f) => empezado(f.posicion)).map((f) => f.ejercicio.id);
    let r: CambiosPorZona;
    try {
      r = await servicios.cambiosPorZona(usados);
    } catch {
      // No se pudo leer: la sesión sigue como estaba; al retomarla, los cambios se arman con lo guardado.
      return;
    }
    const antes = fichasVivas.current;
    const nuevas = r.fichas.filter(
      (n) => !empezado(n.posicion) && antes.some((f) => f.posicion === n.posicion && f.ejercicio.id !== n.ejercicio.id),
    );
    const salen = r.fuera.filter((p) => !empezado(p) && antes.some((f) => f.posicion === p));
    if (nuevas.length === 0 && salen.length === 0) return;
    const mirando = antes[Math.min(elegidoVivo.current, Math.max(0, antes.length - 1))]?.posicion;
    let despues = antes.filter((f) => !salen.includes(f.posicion));
    for (const n of nuevas) despues = conAlternativa(despues, n.posicion, n);
    const indice = despues.findIndex((f) => f.posicion === mirando);
    // Si el que se miraba salió, el que le sigue en la foto (o el último).
    const siguiente = despues.findIndex((f) => mirando !== undefined && f.posicion > mirando);
    fichasVivas.current = despues;
    setFichas(despues);
    setElegido(indice >= 0 ? indice : siguiente >= 0 ? siguiente : Math.max(0, despues.length - 1));
    setFuera((x) => [...new Set([...x, ...salen])].sort((a, b) => a - b));
    const aplicados = new Set([...nuevas.map((n) => n.posicion), ...salen]);
    setAvisoZona((x) =>
      unirAvisos(x, { zonas: r.aviso.zonas, cambios: r.aviso.cambios.filter((c) => aplicados.has(c.posicion)) }),
    );
  }
  /**
   * D145, "También hoy": los puestos empezados que esta pestaña muestra con el ejercicio de la foto mientras la otra los
   * cambió por una alternativa y la empezó pasan a mostrar esa alternativa, como al retomar (`fichasDeSesion`). Solo
   * cambian las fichas: las series y lo que se escribe en otro puesto quedan como estaban.
   */
  async function alinearEmpezados() {
    if (servicios.alinearEmpezados === undefined) return;
    const mostradas = fichasVivas.current
      .filter((f) => empezado(f.posicion))
      .map((f) => ({ posicion: f.posicion, ejercicioId: f.ejercicio.id }));
    if (mostradas.length === 0) return;
    let nuevas: FichaSesion[];
    try {
      nuevas = await servicios.alinearEmpezados(mostradas);
    } catch {
      // No se pudo leer: ese puesto no ofrece la serie siguiente (`desalineada`); al retomar, sale de lo guardado.
      return;
    }
    let despues = fichasVivas.current;
    for (const n of nuevas) {
      if (despues.some((f) => f.posicion === n.posicion && f.ejercicio.id !== n.ejercicio.id))
        despues = conAlternativa(despues, n.posicion, n);
    }
    if (despues === fichasVivas.current) return;
    fichasVivas.current = despues;
    setFichas(despues);
  }
  // Una pestaña que pasa a registrar (otra soltó la sesión o "Seguir acá") se pone al día con lo que hizo la otra: primero
  // los puestos empezados con otro ejercicio y después los cambios por zona (la que registraba pudo anotar la zona).
  const eraDuena = useRef(duena);
  // biome-ignore lint/correctness/useExhaustiveDependencies: solo al pasar a registrar, a propósito.
  useEffect(() => {
    if (duena && !eraDuena.current) void alinearEmpezados().then(aplicarCambiosPorZona);
    eraDuena.current = duena;
  }, [duena]);
  // "Hecha" sin esperar (TASK-F5-22): la escritura de la última serie mostrada antes de guardarse. Nunca rechaza: si falla,
  // la pantalla ya volvió atrás. Un toque nuevo y "Terminar" la esperan; si falló (`vueltas` cambió), no hacen nada.
  const escritura = useRef<Promise<void> | null>(null);
  const vueltas = useRef(0);
  const ultimoToque = useRef<{ posicion: number; ejercicioId: string; numero: number; en: number } | null>(null);
  // La serie que volvió sin guardar en cada puesto, con su aviso: su formulario arranca con esos valores (REQ-F5-13).
  const [sinGuardar, setSinGuardar] = useState<Record<number, { serie: Serie; aviso: string }>>({});
  const quitarSinGuardar = (posicion: number) =>
    setSinGuardar((x) => Object.fromEntries(Object.entries(x).filter(([k]) => Number(k) !== posicion)));
  const arrancarDescanso = (seg: number) => {
    // Cada serie confirmada reinicia la cuenta: la `key` cambia y el temporizador vuelve a empezar (REQ-F5-12).
    conteoDescanso.current += 1;
    setDescanso({ n: conteoDescanso.current, seg });
  };
  const aplicarGuardada = (r: { serie: Serie; reaccion: ReaccionDolor }) => {
    poner(r.serie);
    setReacciones((x) => ({ ...x, [r.serie.id]: r.reaccion }));
    if (r.reaccion.cortar) {
      borrarDescanso();
      setDescanso(null);
    }
  };

  async function confirmar(
    f: FichaSesion,
    numero: number,
    v: SerieValida,
    extra: { dolor: number; punzante: boolean; sobreTope: boolean; tocada: boolean },
  ) {
    // Dentro del toque de "Hecha": deja el sonido del aviso listo para cuando termine el descanso (Safari lo exige).
    if (leerAvisoDescanso()) prepararSonido();
    const tocadaEn = Date.now();
    const serie: Serie = {
      id: `${sesion.id}:${f.posicion}:${f.ejercicio.id}:${numero}`,
      sesionId: sesion.id,
      ejercicioId: f.ejercicio.id,
      diaLogico: sesion.diaLogico,
      carga: v.carga,
      cargaIngresada: v.cargaIngresada,
      unidad,
      reps: v.reps,
      segundos: v.segundos,
      rir: v.rir,
      calentamiento: false,
      dolor: extra.dolor,
      punzante: extra.punzante,
      zonaDolor: null,
      confirmadaEn: tocadaEn,
      ...(v.porLado === undefined ? {} : { porLado: v.porLado }),
    };
    // Una sola escritura de serie por vez: si la anterior falló, este formulario ya no está y el toque no vale.
    if (escritura.current !== null) {
      const vuelta = vueltas.current;
      await escritura.current;
      if (vueltas.current !== vuelta) return;
    }
    // Solo frena la serie que sigue a la recién tocada, del mismo ejercicio en el mismo puesto: la primera serie de la
    // alternativa del corte va en el mismo puesto y es otro ejercicio.
    const previo = ultimoToque.current;
    const esLaQueSigue =
      previo !== null &&
      previo.posicion === f.posicion &&
      previo.ejercicioId === f.ejercicio.id &&
      previo.numero !== numero;
    if (!extra.tocada && esLaQueSigue && tocadaEn - previo.en < ANTIREBOTE_MS) return;
    ultimoToque.current = { posicion: f.posicion, ejercicioId: f.ejercicio.id, numero, en: tocadaEn };
    // Ya no está a medio cargar; si la escritura falla, vuelve con sus valores por `vueltas` (REQ-F5-13).
    aMedias.current = { sesionId: sesion.id, posicion: f.posicion };
    guardarAMedias(aMedias.current);
    if (hayCorteDolor(serie) || extra.sobreTope) {
      // Con dolor de 4 o más, punzante o sobre el tope se espera lo guardado: de ahí salen el corte, el bloqueo, la zona y
      // la alternativa (DES-F5-01). Si falla, el formulario avisa y conserva los valores.
      let r: Awaited<ReturnType<ServiciosSesion["guardar"]>>;
      try {
        r = await servicios.guardar(serie, extra.sobreTope);
      } catch (e) {
        ultimoToque.current = null;
        throw e;
      }
      quitarSinGuardar(f.posicion);
      focoTrasHecha.current = serie.id;
      aplicarGuardada(r);
      if (!r.reaccion.cortar) arrancarDescanso(f.descansoSeg);
      return;
    }
    // Sin dolor ni tope la reacción es la nula: la serie se ve hecha y el descanso arranca ya, y se guarda detrás.
    quitarSinGuardar(f.posicion);
    focoTrasHecha.current = serie.id;
    poner(serie);
    arrancarDescanso(f.descansoSeg);
    const enCurso: Promise<void> = servicios.guardar(serie, false).then(aplicarGuardada, (e: unknown) => {
      // No se pudo guardar (REQ-F5-13): la serie vuelve a figurar sin guardar, con sus valores y el aviso, y el descanso
      // se corta. Reintentar escribe la misma fila (id determinista).
      vueltas.current += 1;
      ultimoToque.current = null;
      setSeries((prev) => prev.filter((x) => x.id !== serie.id));
      setCorrigiendo((id) => (id === serie.id ? null : id));
      borrarDescanso();
      setDescanso(null);
      setSinGuardar((x) => ({ ...x, [f.posicion]: { serie, aviso: mensajeDeFallo(e) } }));
    });
    escritura.current = enCurso;
    void enCurso.finally(() => {
      if (escritura.current === enCurso) escritura.current = null;
    });
  }

  /** Cierra la corrección y devuelve el foco al botón "Corregir" de esa serie (si sigue). */
  const cerrarCorreccion = (id: string) => {
    focoCorregir.current = id;
    setCorrigiendo(null);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: solo al cerrar una corrección, a propósito.
  useEffect(() => {
    const id = focoCorregir.current;
    if (corrigiendo !== null || id === null) return;
    focoCorregir.current = null;
    const botonDe = principalRef.current?.querySelector<HTMLElement>(`[data-corregir="${CSS.escape(id)}"]`);
    const titulo = principalRef.current?.querySelector<HTMLElement>(
      "section.tarjeta[aria-labelledby]:not([hidden]) h2",
    );
    if (titulo != null) titulo.tabIndex = -1;
    (botonDe ?? titulo)?.focus();
  }, [corrigiendo]);
  /** Sin el dolor que los cambió, los puestos que cambiaron o salieron por la zona se vuelven a armar (D145). */
  function rearmarSiCambio(antes: Serie, ahora: Serie | null) {
    const seFue = hayCorteDolor(antes) && antes.zonaDolor !== null && (ahora === null || !hayCorteDolor(ahora));
    if (seFue && (avisoZona !== null || fuera.length > 0)) servicios.rearmar?.();
  }
  async function corregir(antes: Serie, serie: Serie, sobreTope: boolean) {
    if (servicios.editar === undefined) return;
    await escritura.current;
    const r = await servicios.editar(serie, sobreTope);
    aplicarGuardada(r);
    // El aviso de consultar a un profesional se vuelve a mirar con el dolor corregido.
    consultados.current.delete(r.serie.id);
    cerrarCorreccion(r.serie.id);
    rearmarSiCambio(antes, r.serie);
  }
  async function borrarSerie(serie: Serie) {
    if (servicios.borrar === undefined) return;
    await escritura.current;
    await servicios.borrar(serie);
    setSeries((prev) => prev.filter((x) => x.id !== serie.id));
    consultados.current.delete(serie.id);
    ultimoToque.current = null;
    cerrarCorreccion(serie.id);
    rearmarSiCambio(serie, null);
  }

  // La lista vigente va en una referencia: dos toques seguidos parten de lo último tocado, no de lo último dibujado.
  const marcasVigentes = useRef<string[]>(sesion.marcasHecho);
  async function alternarMarca(clave: string) {
    const antes = marcasVigentes.current;
    const nuevas = antes.includes(clave) ? antes.filter((m) => m !== clave) : [...antes, clave];
    marcasVigentes.current = nuevas;
    setMarcas(nuevas);
    try {
      await servicios.marcar(nuevas);
    } catch (e) {
      marcasVigentes.current = antes;
      setMarcas(antes);
      setFallo(mensajeDeGuardar(e));
    }
  }

  // Los cortes por dolor que hay en pantalla (también los de una sesión retomada): se consulta una vez por serie.
  useEffect(() => {
    for (const s of series) {
      if (s.calentamiento || !hayCorteDolor(s) || consultados.current.has(s.id)) continue;
      consultados.current.add(s.id);
      servicios.sugerirProfesional(s).then(
        (si) => setProfesional((x) => ({ ...x, [s.id]: si })),
        () => consultados.current.delete(s.id),
      );
    }
  }, [series, servicios]);

  async function terminar() {
    if (terminando.current) return; // un doble toque no cierra dos veces
    terminando.current = true;
    cerrando.current = true;
    setFallo(null);
    try {
      // Primero, la serie que se está guardando detrás (TASK-F5-22). Si falló, no se cierra: la serie volvió sin guardar y
      // su aviso ya está a la vista (REQ-F5-13); la sesión sigue como estaba.
      if (escritura.current !== null) {
        const vuelta = vueltas.current;
        await escritura.current;
        if (vueltas.current !== vuelta) {
          cerrando.current = false;
          setDuena(duenaDeAfuera.current);
          return;
        }
      }
      const datosResumen = await servicios.terminar(fuera);
      borrarDescanso();
      borrarAMedias();
      setResumen(datosResumen);
    } catch (e) {
      // La sesión no se cerró: vuelve a valer lo que diga el candado.
      cerrando.current = false;
      setDuena(duenaDeAfuera.current);
      setFallo(mensajeDeGuardar(e));
    } finally {
      terminando.current = false;
    }
  }

  async function descartar() {
    if (servicios.descartar === undefined || terminando.current) return;
    terminando.current = true;
    cerrando.current = true;
    setFallo(null);
    try {
      await escritura.current;
      await servicios.descartar();
      borrarDescanso();
      borrarAMedias();
    } catch (e) {
      cerrando.current = false;
      setDuena(duenaDeAfuera.current);
      setFallo(mensajeDeGuardar(e));
    } finally {
      terminando.current = false;
    }
  }

  // TST-F5-097: con la sesión abierta (hasta el resumen) y la pestaña a la vista, la pantalla no se apaga.
  usePantallaEncendida(resumen === null);

  if (resumen !== null) return <Resumen datos={resumen} />;

  const actual = Math.min(elegido, Math.max(0, fichas.length - 1));
  // Lo de después de la fuerza (D130): los estiramientos (REQ-F5-25) y, si corresponde, el refuerzo de postura, cada uno en su
  // etapa. Se distinguen por el campo `id` del bloque, no por el título.
  const calma = datos.bloques?.find((b) => b.id === "calma");
  const cierre = datos.bloques?.find((b) => b.id === "cierre");
  const siguienteTrasFuerza = calma ?? cierre;
  const sinFuerza = fichas.length === 0;
  // Sin ejercicios de fuerza se ven los bloques juntos, como siempre; con ellos, una etapa por vez.
  const verCalentamiento = sinFuerza || etapa === "calentamiento";
  const verFuerza = !sinFuerza && etapa === "ejercicios";
  const viendoCalma = calma !== undefined && (sinFuerza || etapa === "calma");
  const viendoCierre = cierre !== undefined && (sinFuerza || etapa === "cierre");
  const viendoDespues = viendoCalma || viendoCierre;
  const calentamiento = datos.bloques?.[0];
  const calmaResuelta = calma?.pasos.every((p) => marcas.includes(p.clave)) ?? true;
  const calentamientoResuelto = calentamiento?.pasos.every((p) => marcas.includes(p.clave)) ?? true;
  const etapas: { clave: Etapa; titulo: string }[] = [
    ...(calentamiento !== undefined ? [{ clave: "calentamiento" as const, titulo: calentamiento.titulo }] : []),
    ...(!sinFuerza ? [{ clave: "ejercicios" as const, titulo: "Ejercicios" }] : []),
    ...(calma !== undefined && !sinFuerza ? [{ clave: "calma" as const, titulo: calma.titulo }] : []),
    ...(cierre !== undefined && !sinFuerza ? [{ clave: "cierre" as const, titulo: cierre.titulo }] : []),
  ];
  const posicionEtapa = etapas.findIndex((e) => e.clave === etapa);
  const ultimo = actual >= fichas.length - 1;
  const irAlCierre = siguienteTrasFuerza !== undefined && ultimo && fichas.length > 0;
  const estados = fichas.map((f) => estadoDe(f, series));
  // Igual que "Siguiente ejercicio": se resalta solo con el ejercicio hecho. Con un corte por dolor no, para no empujar a
  // dejar sin responder la zona o la alternativa.
  const ejercicioHecho = estados[actual]?.estado === "hecho";
  const seriesTotal = fichas.reduce((a, f) => a + f.series, 0);
  const seriesHechas = estados.reduce((a, e) => a + e.hechas, 0);
  // Lo que falta de verdad: un ejercicio cortado por dolor no debe series (REQ-F6-04).
  const faltanSeries = fichas.reduce(
    (a, f, i) => a + (estados[i]?.estado === "cortado por dolor" ? 0 : f.series - (estados[i]?.hechas ?? 0)),
    0,
  );
  // Si las series se completan con la pregunta abierta, ya no hay nada que preguntar.
  const pregunta = preguntando === "terminar" && faltanSeries === 0 ? null : preguntando;
  // REQ-F6-18: con dolor en el pecho la sesión se corta entera. Solo queda qué hacer y cerrarla, sin preguntar por lo que
  // falta.
  const dePecho = series.find((s) => s.zonaDolor === ZONA_PECHO && hayCorteDolor(s));
  if (dePecho !== undefined) {
    return (
      <main ref={principalRef} style={pantalla}>
        <h1>Sesión de fuerza</h1>
        {!duena && <AvisoOtraPestana seguirAqui={servicios.seguirAqui} alSeguir={() => setDuena(true)} />}
        <AlarmaPecho
          soloLectura={!duena || servicios.editar === undefined}
          alCorregir={() => corregir(dePecho, { ...dePecho, zonaDolor: null }, false)}
        />
        {fallo !== null && <p role="alert">{fallo}</p>}
        <p>
          <button
            type="button"
            className="primario"
            style={{ ...boton, width: "100%" }}
            disabled={!duena}
            onClick={() => void terminar()}
          >
            Terminar sesión
          </button>
        </p>
      </main>
    );
  }
  // REQ-F5-23: con la preferencia en sí, el primer ejercicio con barra de cada patrón.
  // Después de un corte por dolor no se proponen más en la sesión: un reemplazo puede cambiar de patrón.
  const conAproximacion =
    datos.seriesAproximacion === true && !series.some(hayCorteDolor)
      ? ejerciciosConAproximacion(
          fichas.map((f) => ({
            posicion: f.posicion,
            patron: f.ejercicio.patron,
            modo: f.modo,
            equipo: f.ejercicio.equipo,
          })),
        )
      : new Set<number>();

  return (
    <main ref={principalRef} style={pantalla}>
      <h1>Sesión de fuerza</h1>
      {datos.modoPrudente === true && (
        <section role="status" aria-label="Modo prudente activo" className="aviso aviso-marcado">
          <p style={{ margin: 0 }}>
            Modo prudente activo: las cargas suben más despacio en todos los ejercicios. Para apagarlo, entrá a{" "}
            <Link href="/perfil">tu perfil</Link> y tocá “Tengo el visto bueno de un médico”.
          </p>
        </section>
      )}
      {!duena && <AvisoOtraPestana seguirAqui={servicios.seguirAqui} alSeguir={() => setDuena(true)} />}
      {etapas.length > 1 && (
        <ol className="etapas-sesion" aria-label="Etapas de la sesión">
          {etapas.map((e, i) => (
            <li
              key={e.clave}
              aria-current={i === posicionEtapa ? "step" : undefined}
              data-hecha={i < posicionEtapa ? "true" : undefined}
            >
              {i < posicionEtapa && <IconoTilde />}
              {i < posicionEtapa && <span className="solo-lector">Hecha: </span>}
              {e.titulo}
            </li>
          ))}
        </ol>
      )}
      {calentamiento !== undefined && (
        // Queda montado y oculto fuera de su etapa: así no se pierde lo que se pasó o salteó.
        <div ref={calentamientoRef} hidden={!verCalentamiento}>
          <PasoAPaso
            titulo={calentamiento.titulo}
            pasos={calentamiento.pasos}
            marcas={marcas}
            soloLectura={!duena}
            alMarcar={(c) => void alternarMarca(c)}
            opcional
            sinLista
            alResolver={() => {
              if (etapa === "calentamiento") cambiarEtapa("ejercicios");
            }}
          />
          {/* Con el bloque resuelto, o en una pestaña que solo mira (no puede pasar ni saltear), se sigue con un toque. */}
          {!sinFuerza && etapa === "calentamiento" && (calentamientoResuelto || !duena) && (
            <div className="pasos-ejercicio">
              <button
                type="button"
                className={calentamientoResuelto ? "primario" : undefined}
                style={boton}
                onClick={() => cambiarEtapa("ejercicios")}
              >
                Seguir con los ejercicios
              </button>
            </div>
          )}
        </div>
      )}
      {verFuerza && avisoZona !== null && <AvisoCambiosPorZona aviso={avisoZona} />}
      {verFuerza && (
        <section className="tarjeta" aria-label="Progreso de la sesión" style={{ margin: "16px 0" }}>
          <p style={{ margin: 0 }}>
            <strong>
              Ejercicio {actual + 1} de {fichas.length}
            </strong>{" "}
            · {seriesHechas} de {seriesTotal} series
          </p>
          <progress max={seriesTotal} value={seriesHechas} aria-label="Series hechas de la sesión" />
          <details>
            <summary className="desplegable">Ver todos los ejercicios</summary>
            <ol className="indice-ejercicios">
              {fichas.map((f, i) => (
                <li key={f.posicion}>
                  <button
                    type="button"
                    style={boton}
                    aria-current={i === actual ? "step" : undefined}
                    onClick={() => setElegido(i)}
                  >
                    {i + 1}. {nombres(f.ejercicio)} · {estados[i]?.estado}
                  </button>
                </li>
              ))}
            </ol>
          </details>
        </section>
      )}
      {fichas.map((f, indice) => {
        const delPuesto = series
          .filter((s) => !s.calentamiento && posicionYNumero(s).posicion === f.posicion)
          .sort(porNumero);
        const propias = delPuesto.filter((s) => s.ejercicioId === f.ejercicio.id);
        const corte = propias.find(hayCorteDolor);
        // D145, "También hoy": la ficha todavía es la del ejercicio de la foto, pero el puesto ya tiene series de otro (la
        // otra pestaña lo cambió por una alternativa y la empezó): hasta ponerse al día (`alinearEmpezados`) no se
        // propone una serie del ejercicio de la foto en ese puesto.
        const desalineada =
          f.ejercicio.id === sesion.fotoPlan[f.posicion]?.ejercicioId &&
          delPuesto.some((s) => s.ejercicioId !== f.ejercicio.id);
        // Marca nueva (DES-D4-10): las series que superan el mejor 1RM que el ejercicio tenía antes de la sesión.
        const conMarca = seriesConMarca(propias, f.mejor1RM ?? null);
        // El primer número libre: si se borró una serie del medio, se vuelve a hacer esa (REQ-F5-08).
        const numeros = new Set(propias.map((s) => posicionYNumero(s).numero));
        let siguiente = 1;
        while (numeros.has(siguiente)) siguiente += 1;
        // La serie de este puesto que volvió sin guardar, si es la que toca ahora (REQ-F5-13).
        const enEspera = sinGuardar[f.posicion];
        const vuelta =
          enEspera !== undefined &&
          enEspera.serie.ejercicioId === f.ejercicio.id &&
          posicionYNumero(enEspera.serie).numero === siguiente
            ? enEspera
            : undefined;
        const idTitulo = `ejercicio-${f.posicion}`;
        return (
          // Las demás tarjetas quedan montadas y ocultas: así no se pierde nada de su estado (zona por declarar, alternativa).
          <section
            key={f.posicion}
            hidden={indice !== actual || !verFuerza}
            className="tarjeta"
            aria-labelledby={idTitulo}
            style={{ margin: "16px 0" }}
          >
            {/* DES-D4-44: el nombre en un renglón y "series × repeticiones" en el suyo. El "·" queda solo para el lector:
                el nombre accesible del título es el mismo de siempre. */}
            <h2 id={idTitulo} className="ejercicio-titulo">
              {nombres(f.ejercicio)} <span className="solo-lector">·</span>{" "}
              <span className="ejercicio-titulo-series">{rangoComoTexto(f.ejercicio.id, f.series, f)}</span>
            </h2>
            {/* D142 `[SUPUESTO D142]`: por segundos, el objetivo de hoy es el tope vigente de la foto del plan. Se muestra, pero
                no se precarga: la primera serie arranca con los segundos vacíos. */}
            {f.modo === "segundos" && (
              <p className="objetivo-segundos">
                Objetivo de hoy: llegar a {tiempoDe(f.ejercicio.id, f.repsMax)}
                {f.series === 1 ? "" : " en cada serie"}, sin dolor.
              </p>
            )}
            {indice === actual && verFuerza && <Referencia id={f.ejercicio.id} nombre={nombres(f.ejercicio)} />}
            {delPuesto.length > 0 && (
              <ul style={lista}>
                {delPuesto.map((s) =>
                  corrigiendo === s.id ? (
                    <li key={s.id}>
                      <CorregirSerie
                        serie={s}
                        etiqueta={`Corregir la serie ${posicionYNumero(s).numero}`}
                        modo={modoDeSerie(s, f.modo)}
                        paso={f.paso}
                        unilateral={f.unilateral === true}
                        topeSemana={topeSemanaDeSerie(f.sugerencia, posicionYNumero(s).numero)}
                        alGuardar={(nueva, sobreTope) => corregir(s, nueva, sobreTope)}
                        alBorrar={borrarSerie}
                        alCancelar={() => cerrarCorreccion(s.id)}
                      />
                    </li>
                  ) : (
                    <li key={s.id} className="serie-hecha-fila">
                      <span>
                        {s.ejercicioId !== f.ejercicio.id ? "(cortado) " : ""}
                        Serie {posicionYNumero(s).numero}:{" "}
                        {f.modo === "kg" ? `${mostrarCarga(s, unidad)} ${unidad} × ` : ""}
                        {repsHechas(s, f.unilateral === true && s.ejercicioId === f.ejercicio.id)}
                        {/* D142: una serie por segundos sin RIR no lo nombra; una vieja que lo tiene lo sigue mostrando. */}
                        {s.rir === null && s.segundos !== null && s.reps === null ? "" : ` · RIR ${s.rir ?? "-"}`} ·
                        dolor {s.dolor}
                        {s.punzante ? " punzante" : ""}
                        {conMarca.has(s.id) && <span className="sello-marca">Marca nueva</span>}
                      </span>
                      {/* Solo las del ejercicio que se muestra: la cortada que quedó atrás se corrige en Evolución. */}
                      {duena && servicios.editar !== undefined && s.ejercicioId === f.ejercicio.id && (
                        <button
                          type="button"
                          className="corregir-boton"
                          data-corregir={s.id}
                          aria-label={`Corregir la serie ${posicionYNumero(s).numero}`}
                          onClick={() => setCorrigiendo(s.id)}
                        >
                          Corregir
                        </button>
                      )}
                    </li>
                  ),
                )}
              </ul>
            )}
            {corte !== undefined ? (
              <CorteDolor
                key={corte.id}
                zona={corte.zonaDolor}
                sugerirProfesional={
                  (reacciones[corte.id]?.sugerirProfesional ?? false) || profesional[corte.id] === true
                }
                soloLectura={!duena}
                experiencia={datos.experiencia}
                alDescansar={corte.dolor >= DOLOR_DESCANSO ? () => void terminar() : undefined}
                alElegirZona={async (zona) => {
                  const r = await servicios.asignarZona(corte, zona);
                  poner({ ...corte, zonaDolor: zona });
                  if (zona === ZONA_PECHO) return r;
                  // D145, "También hoy": si con esta zona empieza a evitarse, cambian los puestos que faltan.
                  void aplicarCambiosPorZona();
                  return r;
                }}
                alBuscarAlternativa={() => servicios.alternativa(corte)}
                alDeclarar={servicios.declararZona}
                alUsarAlternativa={async (alt) => {
                  const nueva = await servicios.fichaDe(f.posicion, alt);
                  setFichas((prev) => conAlternativa(prev, f.posicion, nueva));
                }}
              />
            ) : siguiente <= f.series ? (
              duena &&
              !desalineada && (
                <>
                  {/* Solo texto, antes de la primera serie de trabajo de ese puesto: no se registra (DES-F5-05). Con una serie de
                      trabajo en el puesto, aunque sea de un ejercicio reemplazado por dolor, ya no se propone. */}
                  {/* D141: las aproximaciones llevan a la primera serie, así que salen de la carga sugerida para ella
                      (la del top set si la serie 1 es del top set). */}
                  {conAproximacion.has(f.posicion) &&
                    delPuesto.length === 0 &&
                    cargaDeSerie(f.sugerencia, 1) !== null && (
                      <Aproximacion
                        series={seriesDeAproximacion(
                          cargaDeSerie(f.sugerencia, 1) ?? 0,
                          f.cargaMinima ?? f.ejercicio.cargaMinima,
                          f.paso,
                        )}
                        unidad={unidad}
                      />
                    )}
                  <SerieForm
                    key={`${f.ejercicio.id}-${siguiente}`}
                    aMedias={
                      vuelta === undefined &&
                      aMedias.current?.serie?.clave === claveDeSerie(f.posicion, f.ejercicio.id, siguiente)
                        ? aMedias.current.serie
                        : undefined
                    }
                    alTocar={(x) => {
                      const clave = claveDeSerie(f.posicion, f.ejercicio.id, siguiente);
                      aMedias.current = { sesionId: sesion.id, posicion: f.posicion, serie: { ...x, clave } };
                      guardarAMedias(aMedias.current);
                    }}
                    etiqueta={`Serie ${siguiente} de ${f.series}`}
                    modo={f.modo}
                    medida={medidaDe(f.ejercicio.id)}
                    unidad={unidad}
                    paso={f.paso}
                    inicial={valoresIniciales(f, vuelta?.serie ?? propias[propias.length - 1], unidad, siguiente)}
                    {...(vuelta === undefined
                      ? {}
                      : {
                          sinGuardar: {
                            dolor: vuelta.serie.dolor,
                            punzante: vuelta.serie.punzante,
                            aviso: vuelta.aviso,
                          },
                        })}
                    topeSemana={topeSemanaDeSerie(f.sugerencia, siguiente)}
                    soloLectura={!duena}
                    alConfirmar={(v, extra) => confirmar(f, siguiente, v, extra)}
                    porMancuerna={f.porMancuerna === true}
                    unilateral={f.unilateral === true}
                    pesoAnotado={tipoPesoDe({
                      equipo: f.ejercicio.equipo,
                      modo: f.modo,
                      porMancuerna: f.porMancuerna === true,
                      deBiblioteca: f.deBiblioteca !== false,
                    })}
                    {...(f.ejercicio.equipo === EQUIPO_BARRA
                      ? {
                          discos: discosDelEjercicio(
                            f.deBiblioteca === false ? undefined : f.cargaMinima,
                            datos.barraDiscos ?? barraYDiscos({ unidades: unidad }),
                          ),
                        }
                      : {})}
                  />
                </>
              )
            ) : (
              <p data-foco-serie="" tabIndex={-1}>
                Ejercicio hecho.
              </p>
            )}
          </section>
        );
      })}
      {verFuerza && (fichas.length > 1 || irAlCierre) && (
        <div className="pasos-ejercicio">
          {fichas.length > 1 && (
            <button type="button" style={boton} disabled={actual === 0} onClick={() => setElegido(actual - 1)}>
              Ejercicio anterior
            </button>
          )}
          {irAlCierre ? (
            <button
              type="button"
              className={ejercicioHecho ? "primario" : undefined}
              style={boton}
              onClick={() => cambiarEtapa(calma !== undefined ? "calma" : "cierre")}
            >
              Seguir con {siguienteTrasFuerza !== undefined ? conArticulo(siguienteTrasFuerza.titulo) : ""}
            </button>
          ) : (
            <button
              type="button"
              className={estados[actual]?.estado === "hecho" ? "primario" : undefined}
              style={boton}
              disabled={ultimo}
              onClick={() => setElegido(actual + 1)}
            >
              Siguiente ejercicio
            </button>
          )}
        </div>
      )}
      {descanso !== null && verFuerza && (
        <Descanso
          key={descanso.n}
          segundos={descanso.seg}
          sesionId={sesion.id}
          {...(descanso.retomar !== undefined ? { retomar: descanso.retomar } : {})}
        />
      )}
      {calma !== undefined && (
        // Montado y oculto fuera de su etapa: al ir y volver no se pierde lo que se pasó o salteó.
        <div ref={calmaRef} hidden={!viendoCalma}>
          <PasoAPaso
            titulo={calma.titulo}
            pasos={calma.pasos}
            marcas={marcas}
            soloLectura={!duena}
            alMarcar={(c) => void alternarMarca(c)}
            opcional
            sinLista
            alResolver={() => {
              if (etapa === "calma" && cierre !== undefined) cambiarEtapa("cierre");
            }}
          />
          {/* Con los estiramientos resueltos, o en una pestaña que solo mira, se sigue con un toque (como el calentamiento). */}
          {!sinFuerza && etapa === "calma" && cierre !== undefined && (calmaResuelta || !duena) && (
            <div className="pasos-ejercicio">
              <button
                type="button"
                className={calmaResuelta ? "primario" : undefined}
                style={boton}
                onClick={() => cambiarEtapa("cierre")}
              >
                Seguir con {conArticulo(cierre.titulo)}
              </button>
            </div>
          )}
          {fichas.length > 0 && (
            <div className="pasos-ejercicio">
              <button type="button" style={boton} onClick={() => cambiarEtapa("ejercicios")}>
                Volver a los ejercicios
              </button>
            </div>
          )}
        </div>
      )}
      {cierre !== undefined && (
        <div ref={cierreRef} hidden={!viendoCierre}>
          <PasoAPaso
            titulo={cierre.titulo}
            pasos={cierre.pasos}
            marcas={marcas}
            soloLectura={!duena}
            alMarcar={(c) => void alternarMarca(c)}
            opcional
            sinLista
          />
          {fichas.length > 0 && (
            <div className="pasos-ejercicio">
              <button type="button" style={boton} onClick={() => cambiarEtapa("ejercicios")}>
                Volver a los ejercicios
              </button>
            </div>
          )}
        </div>
      )}
      {fallo !== null && <p role="alert">{fallo}</p>}
      <p>
        {/* DES-D4-35: mientras quedan series, "Terminar sesión" va con borde para no competir con "Hecha"; con todo hecho
            o en la etapa del cierre pasa a ser la acción principal. */}
        <button
          className={seriesHechas >= seriesTotal || viendoDespues ? "primario" : undefined}
          type="button"
          style={{ ...boton, width: "100%" }}
          disabled={!duena}
          onClick={() => {
            if (terminando.current) return;
            if (faltanSeries > 0) setPreguntando("terminar");
            else void terminar();
          }}
        >
          Terminar sesión
        </button>
      </p>
      {pregunta !== null && (
        <PreguntaCierre
          que={pregunta}
          faltan={faltanSeries}
          alSeguir={() => setPreguntando(null)}
          alConfirmar={() => {
            setPreguntando(null);
            void (pregunta === "terminar" ? terminar() : descartar());
          }}
        />
      )}
      {duena && servicios.descartar !== undefined && pregunta === null && malestar && (
        <Malestar alDescansar={() => void descartar()} alSeguir={() => setMalestar(false)} />
      )}
      {duena && servicios.descartar !== undefined && pregunta === null && (
        <p className="descartar-sesion">
          {/* REQ-F5-28: solo antes de la primera serie; después está "Terminar sesión". */}
          {series.length === 0 && !malestar && (
            <button type="button" className="corregir-boton" onClick={() => setMalestar(true)}>
              Hoy me siento mal
            </button>
          )}
          <button type="button" className="corregir-boton" onClick={() => setPreguntando("descartar")}>
            Descartar sesión
          </button>
        </p>
      )}
    </main>
  );
}
