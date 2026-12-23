// REQ-F1-23 · TST-F1-112 · TASK-F1-17 · DES-F1-11 · TST-F4-166 · TASK-D4-87
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TASK-F4-30 · TASK-F5-19 · DES-D4-28 · TASK-D4-61 · TASK-D4-71 · DES-D4-48 · TST-F6-066
// REQ-F5-01 · REQ-F4-01 · REQ-F4-04 · REQ-F4-05 · REQ-F4-08 · REQ-F4-10 · REQ-F4-11 · REQ-F4-12 · REQ-F4-13 · REQ-F3-05 · TST-F4-008 · TST-F4-009 · TST-F4-010 · TST-F4-023 · TST-F4-024 · TST-F4-026 · TST-F4-028 · TST-F4-029 · REQ-F4-14 · REQ-F4-15 · TST-F4-037 · TST-F4-038 · TST-F4-039 · TST-F4-040 · TST-F4-041 · TST-F4-042 · TST-F4-043 · REQ-F4-16 · TASK-F4-02 · TASK-F4-05 · TASK-F4-06 · TASK-F5-01 · REQ-F4-17 · TST-F4-045 · TASK-D4-13 · REQ-F4-18 · TST-F4-047 · TST-F4-048 · TASK-D4-15 · TST-F4-070 · TST-F4-071 · TST-F4-072 · TST-F4-073 · TST-F4-076 · TST-F4-077 · TASK-F4-12 · DES-D4-14 · TASK-D4-42 · DES-D4-30 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · REQ-F1-19 · TST-F1-067 · TST-F1-070 · TASK-F1-10 · REQ-F6-17 · TST-F6-061 · TST-F6-063 · TASK-D3-13 · REQ-F5-25 · TST-F5-074 · TASK-F5-16 · TASK-D4-51 · TASK-D4-53 · DES-D4-36 · REQ-F5-26 · TST-F5-075 · TST-F5-076 · TASK-F5-17 · DES-F5-07 · TST-F4-143 · TST-F4-144 · TST-F4-145 · TASK-D4-68 · DES-D4-45
// La pantalla "Tu plan" (DES-F4-03, DES-F4-04): elegir el tipo de rutina, la semana con sus días, la sesión de hoy con su
// calentamiento y cierre, la movilidad opcional y las propuestas. Muestra y pide; las reglas están en `domain/`.

import { type MouseEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { BIBLIOTECA, ejercicioPorId, nombreDe } from "../../catalogo/biblioteca";
import { rangoComoTexto } from "../../catalogo/medida";
import { DIAS, type IdTipo } from "../../catalogo/plantillas";
import { proponeAproximacion } from "../../domain/aproximacion";
import {
  armarCalentamiento,
  armarSesionMovilidad,
  calentamientoVigente,
  cierrePostura,
  patronesDeLaSesion,
  vueltaALaCalma,
  zonasDeLaSesion,
} from "../../domain/calentamiento";
import { seriesDeDescarga } from "../../domain/descarga";
import {
  diaDeRutinaDeSesion,
  diasDeMovilidadDelPlan,
  diasPropuestos,
  type EstadoDia,
  estadoDeDia,
  NOMBRES_DIA,
  type PlanDias,
  sesionDeHoy,
  vistaSemana,
} from "../../domain/dias";
import {
  avisoDias,
  avisoRecomendacion,
  DIAS_MAX,
  DIAS_MIN,
  diasRecomendados,
  diasValidos,
  duracionSeg,
  minutosDe,
  tiposPara,
} from "../../domain/plan";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import {
  type PerfilRecomendaciones,
  type Propuesta,
  type RutinaActual,
  recomendaciones,
  type VarianteDeRutina,
} from "../../domain/recomendaciones";
import { ejerciciosDeHoy } from "../../domain/rutinaPropia";
import { diaLogico, semanaDe } from "../../domain/tiempo";
import type {
  Confirmacion,
  DiaLogico,
  EjercicioPropio,
  Plan as PlanGuardado,
  TestFisico,
  VersionRutina,
} from "../../domain/tipos";
import { Atajo } from "../../ui/Atajo";
import { BarraSemana, discosCargados } from "../../ui/BarraSemana";
import { barraVista, marcarBarraVista } from "../../ui/barraVista";
import { IconoPersona, IconoPlanilla, IconoReloj, IconoTilde } from "../../ui/Iconos";
import { MarcaNivel } from "../../ui/MarcaNivel";
import { TituloSesionHoy } from "../../ui/TituloSesionHoy";
import { pantalla } from "../estilos";
import { Camino, type ParadaCamino } from "./Camino";
import { DiasRutina } from "./DiasRutina";
import { MovilidadPlan } from "./MovilidadPerfil";
import { Recomendaciones } from "./Recomendaciones";

/** Sin exclusiones: la misma referencia en cada dibujo. */
const NINGUNA: readonly string[] = [];

export type DatosPlan = {
  perfil: PerfilRecomendaciones & { trabajoSentado: boolean };
  /** El plan vigente con su rutina y su versión, o null si todavía no eligió. */
  vigente: {
    origen: "plantilla" | "propia";
    tipo: IdTipo | null;
    version: VersionRutina;
    plan: PlanGuardado & PlanDias;
  } | null;
  tests: readonly TestFisico[];
  bloqueados: readonly string[];
  /** Movilidad y postura que hoy no se proponen porque mueven una zona que duele (REQ-F6-10, DES-D3-10). */
  movilidadExcluida?: readonly string[];
  confirmaciones: readonly Confirmacion[];
  /** Ejercicios propios de la persona (nombres y zonas de carga alta). */
  propios?: readonly EjercicioPropio[];
  ahora: number;
  /** La sesión de fuerza de hoy: en curso, o terminada (completa o incompleta); null si no empezó (REQ-F4-16). */
  sesionDeHoy?: "en curso" | "terminada" | null;
  /** REQ-F4-17: sesiones de fuerza hechas y planificadas en la semana en curso (de `contarSemana`). */
  semanaActual?: { hechas: number; planificadas: number } | null;
  /** REQ-F4-18: los días lógicos de esta semana con una sesión de fuerza hecha (regla de F8, `sesionHecha`). */
  diasHechos?: readonly DiaLogico[];
  /** REQ-F4-18 (D71): los días lógicos de esta semana con una sesión de movilidad o postura terminada. */
  diasMovilidadHechos?: readonly DiaLogico[];
  /** DES-D4-45: hay una sesión de movilidad o postura empezada y sin terminar. */
  movilidadEnCurso?: boolean;
  /** DES-D4-45: hay una sesión de fuerza en curso de cualquier día (la movilidad no se puede empezar hasta cerrarla). */
  fuerzaEnCurso?: boolean;
  /** REQ-F1-19 (D115): el horario de entrenamiento, `"HH:MM"`; vacío o ausente, sin horario. */
  horario?: string;
  /** REQ-F6-17: la semana actual es de descarga; la sesión de hoy muestra la mitad de las series. */
  enDescarga?: boolean;
  /**
   * D142 `[SUPUESTO D142]` (REQ-F5-01): el tope vigente de cada ejercicio por segundos de hoy (ejercicioId → segundos), el
   * mismo que guardaría "Empezar" en la foto y muestran la previa y la tarjeta. Ausente mientras se lee el historial.
   */
  topesSegundos?: Readonly<Record<string, number>>;
  /** D156 (REQ-F4-08): lo que quedó grande o chico según el historial, con la variante que sigue. Ausente mientras se lee. */
  variantes?: readonly VarianteDeRutina[];
};

export type ServiciosPlan = {
  /** Guarda la plantilla elegida (rutina, versión y plan) con esos días de la semana. */
  elegirPlantilla: (tipo: IdTipo, diasSemana: number[]) => Promise<void>;
  aceptar: (p: Propuesta, nueva: RutinaActual, sugerencia?: string) => Promise<void>;
  rechazar: (p: Propuesta) => Promise<void>;
  /** REQ-F4-10 (D61, D152): el día de cada sesión de la rutina, por posición y en cualquier orden. */
  guardarDias: (diasSemana: number[]) => Promise<void>;
  /** REQ-F4-11 (D61): los días de movilidad y postura (pueden repetir los de fuerza). */
  guardarMovilidad: (dias: number[]) => Promise<void>;
};

type Props = {
  datos: DatosPlan;
  servicios: ServiciosPlan;
  avisos?: ReactNode;
  /** REQ-F6-17: la tarjeta de la semana de descarga (propuesta o en curso); la arma la ruta con los datos. */
  descarga?: ReactNode;
  alAceptarNueva: (n: RutinaActual, p: Propuesta, s?: string) => RutinaActual;
};

const nombre = (id: string, propios: readonly EjercicioPropio[] = []) => nombreDe(id, propios) ?? "un ejercicio tuyo";

/** D76: la marca de nivel de una alternativa de la biblioteca; un ejercicio propio no tiene nivel y va sin marca. */
function MarcaDeAlternativa({ id, experiencia }: { id: string; experiencia: string }) {
  const ficha = ejercicioPorId(id);
  if (ficha === undefined) return null;
  return (
    <>
      {" "}
      <MarcaNivel experiencia={experiencia} nivel={ficha.nivel} />
    </>
  );
}

/** Tarjeta-botón (DES-D4-14): enlace de 44 px o más con ícono, título, una línea que explica y flecha. */
function ElegirTipo({ datos, servicios }: Pick<Props, "datos" | "servicios">) {
  const { perfil } = datos;
  const [dias, setDias] = useState(diasValidos(perfil.diasPorSemana) ? perfil.diasPorSemana : 3);
  const tipos = tiposPara(dias, perfil.experiencia);
  const [tipo, setTipo] = useState<IdTipo | null>(null);
  const elegido = tipos.find((t) => t.id === tipo)?.id ?? tipos[0]?.id;
  const [fallo, setFallo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const rec = diasRecomendados(perfil.experiencia);
  const aviso = avisoDias(dias, perfil.experiencia);
  const recomendacion = avisoRecomendacion(dias, perfil.experiencia);
  // Al cambiar los días, la elección vuelve al tipo recomendado.
  const cambiarDias = (n: number) => {
    setDias(n);
    setTipo(null);
  };
  async function usar() {
    if (elegido === undefined || guardando) return;
    setGuardando(true);
    setFallo(false);
    try {
      await servicios.elegirPlantilla(elegido, diasPropuestos(dias, elegido === "T4b"));
    } catch {
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }
  return (
    <section aria-labelledby="titulo-tipos">
      <h2 id="titulo-tipos">Elegí tu tipo de rutina</h2>
      <fieldset className="contador-dias">
        <legend className="solo-lector">Días por semana</legend>
        <button
          type="button"
          className="contador-boton"
          aria-label="Menos días"
          disabled={dias <= DIAS_MIN}
          onClick={() => cambiarDias(dias - 1)}
        >
          −
        </button>
        <output aria-live="polite">{dias}</output>
        <span className="contador-unidad" aria-hidden="true">
          {dias === 1 ? "día por semana" : "días por semana"}
        </span>
        <button
          type="button"
          className="contador-boton"
          aria-label="Más días"
          disabled={dias >= DIAS_MAX}
          onClick={() => cambiarDias(dias + 1)}
        >
          +
        </button>
      </fieldset>
      {recomendacion === null ? (
        <p>Para tu nivel recomendamos {rec.min === rec.max ? rec.min : `${rec.min} a ${rec.max}`} días.</p>
      ) : (
        <div className="recomendacion">
          <p>{recomendacion.texto}.</p>
          <button type="button" onClick={() => cambiarDias(recomendacion.diasSugeridos)}>
            Usar {recomendacion.diasSugeridos} {recomendacion.diasSugeridos === 1 ? "día" : "días"}
          </button>
        </div>
      )}
      {aviso !== null && <p role="status">{aviso}</p>}
      <fieldset style={{ border: "none", padding: 0, margin: "12px 0" }}>
        <legend>
          Tipos de rutina para {dias} {dias === 1 ? "día" : "días"}
        </legend>
        <ul className="opciones-tipo">
          {tipos.map((t, i) => (
            <li key={t.id}>
              <label className="opcion" data-elegida={elegido === t.id}>
                <input type="radio" name="tipo" checked={elegido === t.id} onChange={() => setTipo(t.id)} />
                <span className="opcion-texto">
                  <strong>{t.nombre}</strong>
                  {i === 0 ? " (recomendado)" : ""}
                  <span className="opcion-dias">
                    {t.sesiones.map((s, k) => `Día ${k + 1}: ${nombreDia(s)}`).join(" · ")}
                  </span>
                </span>
                {elegido === t.id && (
                  <span className="opcion-tilde" aria-hidden="true">
                    <IconoTilde />
                  </span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <button className="primario ancho-completo" type="button" onClick={() => void usar()} disabled={guardando}>
        Usar este plan
      </button>
      <div className="atajos">
        <Atajo
          href="/plan/rutina"
          icono={<IconoPlanilla />}
          titulo="Armar mi propia rutina"
          texto="Elegí tus ejercicios y tus días."
        />
      </div>
    </section>
  );
}

const nombreDia = (id: string) => DIAS[id as keyof typeof DIAS]?.nombre ?? id;

/** Lo que se ve debajo de cada letra: solo "hecho" y "pasó"; el lector de pantalla oye el estado completo (D71). */
const ESTADO_CORTO: Partial<Record<EstadoDia, string>> = {
  hecha: "hecho",
  "ya pasó": "pasó",
};

const INICIAL_DIA = ["L", "M", "X", "J", "V", "S", "D"] as const;

/** REQ-F4-18: la semana como un camino de siete paradas, con el estado de cada una escrito (no solo de color). */
function SemanaCompacta({ datos }: Pick<Props, "datos">) {
  const { vigente, ahora, diasHechos = [], diasMovilidadHechos = [] } = datos;
  if (vigente === null) return null;
  const hoy = diaLogico(ahora);
  const vista = vistaSemana(semanaDe(ahora), vigente.plan, diasDeMovilidadDelPlan(vigente.plan));
  const paradas = vista.map((d): ParadaCamino => {
    const estado = estadoDeDia(d, hoy, diasHechos, diasMovilidadHechos);
    const tipo = d.fuerza !== null ? "fuerza" : d.movilidad ? "movilidad" : "libre";
    return {
      clave: d.diaLogico,
      letra: INICIAL_DIA[d.numero - 1] ?? "",
      dia: NOMBRES_DIA[d.numero - 1] ?? "",
      que:
        tipo === "fuerza"
          ? (vigente.version.dias[d.fuerza ?? 0]?.nombre ?? "Fuerza")
          : tipo === "movilidad"
            ? "Movilidad"
            : "Libre",
      tipo,
      estado,
      estadoCorto: ESTADO_CORTO[estado] ?? "",
      esHoy: d.diaLogico === hoy,
    };
  });
  return (
    <section aria-labelledby="titulo-semana-corta" className="tarjeta">
      <h2 id="titulo-semana-corta">Esta semana</h2>
      <Camino paradas={paradas} />
    </section>
  );
}

/**
 * REQ-F5-26: el permiso de un solo uso que lleva el toque de empezar la sesión en el estado del historial (DES-F5-07): la
 * hora del toque. La sesión lo consume al entrar, solo si es reciente, y pasa directo al chequeo de zonas; retomar no lo
 * lleva. La hora se toma en el clic (no al dibujar el enlace): un plan abierto hace rato no deja un permiso viejo.
 */
type PermisoDeEmpezar = { empezar: number };

/**
 * El toque de un enlace a `/sesion` que empieza la sesión: navega con el permiso de empezar con la hora de ese toque. El
 * enlace sigue siendo un enlace (`href="/sesion"`); wouter no llama a esto en los clics con teclas modificadoras (abrir en
 * otra pestaña), que no llevan el permiso.
 */
function useTocarEmpezar(): (evento: MouseEvent) => void {
  const [, navegar] = useLocation();
  return (evento) => {
    evento.preventDefault();
    const permiso: PermisoDeEmpezar = { empezar: Date.now() };
    navegar("/sesion", { state: permiso });
  };
}

/**
 * REQ-F4-15, REQ-F4-16: el aviso de una sesión ya terminada en un día sin sesión en el plan. Con sesión planificada hoy,
 * la tarjeta de hoy ya lo dice y no se repite. No hay ningún "Seguir" en esta pantalla (pedido de Mauro, 2026-12-08).
 */
function YaTerminaste({ datos }: Pick<Props, "datos">) {
  const { vigente, ahora, sesionDeHoy: estadoHoy = null } = datos;
  const hayHoy = vigente !== null && sesionDeHoy(ahora, vigente.plan) !== null;
  if (vigente === null || estadoHoy !== "terminada" || hayHoy) return null;
  // TASK-D4-61: en una tarjeta con el estilo de aviso de la app; sigue siendo role="status" con el mismo texto.
  return (
    <p role="status" className="aviso">
      Ya terminaste la sesión de hoy.
    </p>
  );
}

/**
 * REQ-F4-16 (TASK-D4-53): en un día sin sesión en el plan con una sesión en curso, la tarjeta de hoy se reemplaza por esta,
 * con el mismo estilo, para retomarla. No inventa datos de la sesión: solo dice que hay una en curso.
 */
function SesionEnCurso({ datos }: Pick<Props, "datos">) {
  const { vigente, ahora, sesionDeHoy: estadoHoy = null } = datos;
  if (vigente === null || estadoHoy !== "en curso" || sesionDeHoy(ahora, vigente.plan) !== null) return null;
  return (
    <section aria-labelledby="titulo-en-curso" className="tarjeta sesion-hoy">
      <h2>
        <span className="sesion-hoy-rotulo" aria-hidden="true">
          Sin terminar:
        </span>{" "}
        <span id="titulo-en-curso" className="sesion-hoy-nombre">
          Tenés una sesión en curso
        </span>
      </h2>
      <Link href="/sesion" className="primario">
        Retomar la sesión
      </Link>
    </section>
  );
}

/**
 * DES-D4-45: en un día de movilidad (la misma semana que "Esta semana"), la tarjeta para empezar la sesión de movilidad sin
 * abrir ningún panel. El botón es un enlace a `/sesion/movilidad`, que arma la sesión al entrar; se distingue del de fuerza
 * por el color y el ícono. Con una sesión de fuerza en curso no se ofrece (la ruta ya lleva a esa sesión).
 */
function MovilidadDeHoy({ datos }: Pick<Props, "datos">) {
  const {
    perfil,
    vigente,
    tests,
    bloqueados,
    movilidadExcluida = NINGUNA,
    ahora,
    sesionDeHoy: estadoHoy = null,
    diasMovilidadHechos = [],
    movilidadEnCurso = false,
    fuerzaEnCurso = false,
  } = datos;
  const hoy = diaLogico(ahora);
  const esDeMovilidad =
    vigente !== null &&
    vistaSemana(semanaDe(ahora), vigente.plan, diasDeMovilidadDelPlan(vigente.plan)).some(
      (d) => d.diaLogico === hoy && d.movilidad,
    );
  const sesion = useMemo(
    () => (esDeMovilidad ? armarSesionMovilidad(0, perfil, tests, [...bloqueados, ...movilidadExcluida]) : null),
    [esDeMovilidad, perfil, tests, bloqueados, movilidadExcluida],
  );
  if (!esDeMovilidad || sesion === null) return null;
  const hecha = diasMovilidadHechos.includes(hoy);
  return (
    <section aria-labelledby="titulo-movilidad-hoy" className="tarjeta sesion-hoy">
      <div className="titulo-con-dato">
        <h2 id="titulo-movilidad-hoy">Movilidad de hoy</h2>
        <span className="dato-titulo">
          <IconoReloj />
          {minutosDe(sesion.duracionSeg)} min
        </span>
      </div>
      {estadoHoy === "en curso" || fuerzaEnCurso ? (
        <>
          <p>Terminá o retomá tu sesión de fuerza para empezar la movilidad.</p>
          {/* La de hoy ya se retoma desde su tarjeta, arriba; la de otro día no tenía cómo (TASK-F5-30). */}
          {estadoHoy !== "en curso" && (
            <Link href="/sesion" className="boton-enlace">
              Retomar la sesión de fuerza
            </Link>
          )}
        </>
      ) : movilidadEnCurso ? (
        <Link href="/sesion/movilidad" className="boton-enlace boton-movilidad">
          <IconoPersona />
          Retomar la movilidad
        </Link>
      ) : hecha ? (
        <p role="status">Ya hiciste la movilidad de hoy.</p>
      ) : (
        <Link href="/sesion/movilidad" className="boton-enlace boton-movilidad">
          <IconoPersona />
          Empezar movilidad
        </Link>
      )}
    </section>
  );
}

/** D142: el ejercicio es por segundos (de la biblioteca o propio). */
const porSegundos = (id: string, propios: readonly EjercicioPropio[]): boolean =>
  (propios.find((p) => p.id === id)?.modo ?? ejercicioPorId(id)?.paso) === "segundos";

/**
 * "Series × mínimo a tope" de un ejercicio de hoy. D142 `[SUPUESTO D142]` (REQ-F5-01): por segundos el tope es el vigente,
 * el mismo de la previa y de la tarjeta (con el mínimo nunca arriba del tope); mientras se lee, sin rango. Reps y kg, el
 * rango de la rutina.
 */
function rangoDeHoy(
  e: { series: number; repsMin: number; repsMax: number; ejercicioId: string },
  segundos: boolean,
  topes: Readonly<Record<string, number>> | undefined,
): string {
  if (!segundos) return rangoComoTexto(e.ejercicioId, e.series, e);
  const tope = topes?.[e.ejercicioId];
  if (tope === undefined) return `${e.series} × …`;
  return rangoComoTexto(e.ejercicioId, e.series, { repsMin: Math.min(e.repsMin, tope), repsMax: tope });
}

function Hoy({ datos }: Pick<Props, "datos">) {
  const tocarEmpezar = useTocarEmpezar();
  const {
    perfil,
    vigente,
    tests,
    bloqueados,
    movilidadExcluida = NINGUNA,
    confirmaciones,
    ahora,
    propios = [],
    sesionDeHoy: estadoHoy = null,
    horario = "",
    enDescarga = false,
    topesSegundos,
  } = datos;
  const hoy = vigente === null ? null : sesionDeHoy(ahora, vigente.plan);
  const dia = vigente === null || hoy === null ? undefined : vigente.version.dias[hoy.indice];
  const deHoy = useMemo(
    () => ejerciciosDeHoy(dia ?? { nombre: "Sesión", ejercicios: [] }, perfil, bloqueados, confirmaciones, propios),
    [dia, perfil, bloqueados, confirmaciones, propios],
  );
  // D128: las zonas salen de los ejercicios de hoy, los mismos que van a la foto del plan de la sesión (`bloquesDe`).
  const vigentes = useMemo(() => calentamientoVigente(tests, confirmaciones), [tests, confirmaciones]);
  const zonasSesion = useMemo(
    () =>
      zonasDeLaSesion(
        patronesDeLaSesion(
          deHoy.ejercicios.map((x) => x.ejercicio.ejercicioId),
          [...BIBLIOTECA, ...propios],
        ),
        vigentes,
      ),
    [deHoy, propios, vigentes],
  );
  // Como en la sesión (`bloquesDe`): nada que mueva una zona que duele.
  const evitar = useMemo(() => [...bloqueados, ...movilidadExcluida], [bloqueados, movilidadExcluida]);
  const calentamiento = useMemo(
    () => armarCalentamiento(perfil, tests, evitar, vigentes, zonasSesion),
    [perfil, tests, evitar, vigentes, zonasSesion],
  );
  // REQ-F4-36: el refuerzo de postura sigue la elección de la versión vigente; sin elección, la regla anterior (REQ-F4-05).
  const eleccion = vigente?.version.refuerzoPostura;
  const cierre = useMemo(() => cierrePostura(perfil, tests, evitar, eleccion), [perfil, tests, evitar, eleccion]);
  // REQ-F5-25: los mismos estiramientos (antes "vuelta a la calma") que arma la sesión. Opcional y fuera de los minutos del armado [SUPUESTO].
  const calma = useMemo(
    () =>
      vueltaALaCalma(
        perfil,
        tests,
        evitar,
        [...calentamiento.ejercicios, ...(cierre?.ejercicios ?? [])].map((p) => p.ejercicioId),
        zonasSesion,
      ),
    [perfil, tests, evitar, calentamiento, cierre, zonasSesion],
  );
  if (vigente === null || hoy === null) return null;
  const minutos = (seg: number) => Math.max(1, minutosDe(seg));
  // En una semana de descarga, la mitad de las series (PAR-78); la rutina guardada no cambia.
  const sesion = {
    ...deHoy,
    ejercicios: enDescarga
      ? deHoy.ejercicios.map((x) => ({
          ...x,
          ejercicio: { ...x.ejercicio, series: seriesDeDescarga(x.ejercicio.series) },
        }))
      : deHoy.ejercicios,
  };
  const duracion = minutos(
    duracionSeg(
      sesion.ejercicios.map((x) => x.ejercicio),
      cierre !== null,
      proponeAproximacion(perfil),
    ),
  );
  const detalle = (
    <>
      <h3>Calentamiento · {minutos(calentamiento.duracionSeg)} min</h3>
      {calentamiento.aviso !== null && (
        <p role="status" className="aviso-suave">
          <span>{calentamiento.aviso}</span>
          <Link href="/evaluacion" className="boton-enlace">
            Hacer el test
          </Link>
        </p>
      )}
      <ListaDeBloque pasos={calentamiento.ejercicios} nombre={nombre} />
      <h3>Ejercicios</h3>
      {sesion.avisos.map((a) => (
        <p key={a} role="status">
          {a}
        </p>
      ))}
      <ol className="lista-ejercicios ejercicios-hoy">
        {sesion.ejercicios.map(({ ejercicio: e, marca }, i) => (
          <li key={e.ejercicioId} className="fila-ejercicio">
            <span className="fila-ejercicio-numero" data-fuerte="si" aria-hidden="true">
              {i + 1}
            </span>
            <span className="fila-ejercicio-cuerpo">
              <span className="fila-ejercicio-nombre">{nombre(e.ejercicioId, propios)}</span>
              {marca !== undefined && (
                <span className="fila-ejercicio-marca">
                  Carga alta para {marca.zonas.join(" y ")}.{" "}
                  {marca.alternativa === null ? (
                    "No hay una alternativa disponible."
                  ) : (
                    <>
                      {`Alternativa sugerida: ${nombre(marca.alternativa, propios)}.`}
                      <MarcaDeAlternativa id={marca.alternativa} experiencia={perfil.experiencia} />
                    </>
                  )}
                </span>
              )}
            </span>
            <span className="fila-ejercicio-ficha">
              <span className="solo-lector"> · </span>
              {rangoDeHoy(e, porSegundos(e.ejercicioId, propios), topesSegundos)}
            </span>
          </li>
        ))}
      </ol>
      {calma.length > 0 && (
        <>
          <h3>
            Estiramientos · {minutos(calma.reduce((a, p) => a + p.segundos, 0))} min{" "}
            <span className="chip chip-titulo">opcional</span>
          </h3>
          <ListaDeBloque pasos={calma} nombre={nombre} />
        </>
      )}
      {cierre !== null && (
        <>
          <h3>Refuerzo de postura · {minutos(cierre.duracionSeg)} min</h3>
          <ListaDeBloque pasos={cierre.ejercicios} nombre={nombre} />
        </>
      )}
    </>
  );
  return (
    <section aria-labelledby="titulo-hoy" className="tarjeta sesion-hoy">
      <TituloSesionHoy como="h2" id="titulo-hoy" nombre={dia?.nombre ?? "Sesión"} />
      <ul className="chips" aria-label="Incluye">
        <li className="chip">Fuerza</li>
        {calentamiento.ejercicios.length > 0 && <li className="chip">Movilidad</li>}
        {cierre !== null && <li className="chip">Postura</li>}
      </ul>
      <dl className="datos-grandes sesion-datos">
        <div>
          <dt>Duración</dt>
          <dd>{duracion} min</dd>
        </div>
        <div>
          <dt>Ejercicios</dt>
          <dd>{sesion.ejercicios.length}</dd>
        </div>
      </dl>
      {horario !== "" && <p className="sesion-horario">Tu horario: {horario}</p>}
      {estadoHoy === "terminada" ? (
        <p role="status">Ya terminaste la sesión de hoy.</p>
      ) : (
        <Link
          href="/sesion"
          className="primario"
          onClick={estadoHoy === "en curso" ? undefined : tocarEmpezar}
          data-recorrido="hoy"
        >
          {estadoHoy === "en curso" ? "Retomar la sesión de hoy" : "Empezar sesión"}
        </Link>
      )}
      {/* REQ-F4-16: la rutina de hoy queda plegada bajo una flecha hacia abajo en todos los estados y se abre con un toque
          (pedido de Mauro, 2026-12-17: "los ejercicios que haces en la sesión debían ser un desplegable"). */}
      <details className="sesion-rutina">
        <summary className="desplegable sin-subrayado">Ver la sesión</summary>
        {detalle}
      </details>
    </section>
  );
}

/**
 * DES-D4-07: la barra de la semana con solo el disco nuevo entrando. Los discos que la persona ya vio esta semana (al abrir
 * el Plan o en el resumen de cierre) quedan quietos; la marca se lee una vez al entrar y se actualiza después.
 */
function BarraDeLaSemana({ hechas, planificadas, semana }: { hechas: number; planificadas: number; semana: string }) {
  const [animarDesde] = useState(() => barraVista(semana));
  const cargados = discosCargados(hechas, planificadas);
  useEffect(() => marcarBarraVista(semana, cargados), [semana, cargados]);
  return <BarraSemana hechas={hechas} planificadas={planificadas} animarDesde={animarDesde} />;
}

export function Plan({ datos, servicios, avisos, descarga, alAceptarNueva }: Props) {
  const { perfil, vigente, tests, bloqueados, confirmaciones, variantes } = datos;
  const rutina = useMemo<RutinaActual | null>(
    () =>
      vigente === null
        ? null
        : {
            origen: vigente.origen,
            tipo: vigente.tipo,
            dias: vigente.version.dias,
            objetivo: vigente.version.objetivo,
            armadaCon: vigente.version.armadaCon,
          },
    [vigente],
  );
  const propuestas = useMemo(
    () => (rutina === null ? [] : recomendaciones(perfil, rutina, tests, bloqueados, confirmaciones, variantes)),
    [perfil, rutina, tests, bloqueados, confirmaciones, variantes],
  );
  return (
    <main style={vigente === null ? pantalla : { ...pantalla, maxWidth: 960 }}>
      {avisos}
      <h1>Tu plan</h1>
      {vigente === null ? (
        <>
          {/* DES-D4-48: sin plan vigente, la tarjeta de la descarga va arriba de la elección, para que empezar y cancelar tengan lugar. */}
          {descarga}
          <ElegirTipo datos={datos} servicios={servicios} />
        </>
      ) : (
        <>
          {/* Barra de la semana (lo primero que se ve, DES-D4-07), sesión de hoy y camino (DES-D4-30). */}
          <div className="plan-columnas">
            {/* REQ-F1-23: el recorrido de bienvenida señala la barra (solo si se dibuja) y "Empezar sesión". */}
            <div className="plan-medidor" data-recorrido={datos.semanaActual != null ? "semana" : undefined}>
              {datos.semanaActual != null && (
                <BarraDeLaSemana
                  hechas={datos.semanaActual.hechas}
                  planificadas={datos.semanaActual.planificadas}
                  semana={semanaDe(datos.ahora)}
                />
              )}
            </div>
            <div className="plan-sesion">
              <Hoy datos={datos} />
              <SesionEnCurso datos={datos} />
              <MovilidadDeHoy datos={datos} />
            </div>
            <div className="plan-camino">
              <SemanaCompacta datos={datos} />
            </div>
          </div>
          {descarga}
          <DiasRutina
            key={vigente.plan.id}
            version={vigente.version}
            plan={vigente.plan}
            nombreDeSesion={(i) =>
              vigente.version.dias[diaDeRutinaDeSesion(i, semanaDe(datos.ahora), vigente.plan)]?.nombre
            }
            guardarDias={servicios.guardarDias}
          />
          <MovilidadPlan datos={datos} guardarMovilidad={servicios.guardarMovilidad} />
          {rutina !== null && (
            <Recomendaciones
              propuestas={propuestas}
              alAceptar={(p, s) => servicios.aceptar(p, alAceptarNueva(rutina, p, s), s)}
              alRechazar={servicios.rechazar}
            />
          )}
          <YaTerminaste datos={datos} />
        </>
      )}
    </main>
  );
}

/** Calentamiento, estiramientos o refuerzo de postura: filas numeradas con los segundos en una ficha (pedido de Mauro). */
function ListaDeBloque({
  pasos,
  nombre,
}: {
  pasos: readonly { ejercicioId: string; segundos: number }[];
  nombre: (id: string) => string;
}) {
  return (
    <ul className="lista-ejercicios">
      {pasos.map((e, i) => (
        <li key={e.ejercicioId} className="fila-ejercicio">
          <span className="fila-ejercicio-numero" aria-hidden="true">
            {i + 1}
          </span>
          <span className="fila-ejercicio-cuerpo">
            <span className="fila-ejercicio-nombre">{nombre(e.ejercicioId)}</span>
          </span>
          <span className="fila-ejercicio-ficha">
            <span className="solo-lector"> · </span>
            {e.segundos} s
          </span>
        </li>
      ))}
    </ul>
  );
}
