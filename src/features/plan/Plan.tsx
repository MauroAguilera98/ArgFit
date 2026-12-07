// REQ-F5-01 · REQ-F4-01 · REQ-F4-04 · REQ-F4-05 · REQ-F4-08 · REQ-F4-10 · REQ-F4-11 · REQ-F4-12 · REQ-F4-13 · REQ-F3-05 · TST-F4-008 · TST-F4-009 · TST-F4-010 · TST-F4-023 · TST-F4-024 · TST-F4-026 · TST-F4-028 · TST-F4-029 · REQ-F4-14 · REQ-F4-15 · TST-F4-037 · TST-F4-038 · TST-F4-039 · TST-F4-040 · TST-F4-041 · TST-F4-042 · TST-F4-043 · REQ-F4-16 · TASK-F4-02 · TASK-F4-05 · TASK-F4-06 · TASK-F5-01 · REQ-F4-17 · TST-F4-045 · TASK-D4-13 · REQ-F4-18 · TST-F4-047 · TST-F4-048 · TASK-D4-15 · TST-F4-070 · TST-F4-071 · TST-F4-072 · TST-F4-073 · TST-F4-076 · TST-F4-077 · TASK-F4-12 · DES-D4-14 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05
// La pantalla "Tu plan" (DES-F4-03, DES-F4-04): elegir el tipo de rutina, la semana con sus días, la sesión de hoy con su
// calentamiento y cierre, la movilidad opcional y las propuestas. Muestra y pide; las reglas están en `domain/`.
import { type ReactNode, useId, useMemo, useState } from "react";
import { Link } from "wouter";
import { ejercicioPorId, nombreDe } from "../../catalogo/biblioteca";
import { DIAS, type IdTipo } from "../../catalogo/plantillas";
import {
  armarBloqueMovilidad,
  armarCalentamiento,
  armarSesionMovilidad,
  calentamientoVigente,
  cierrePostura,
} from "../../domain/calentamiento";
import {
  diasDeMovilidadDelPlan,
  diasPropuestos,
  type EstadoDia,
  estadoDeDia,
  NOMBRES_DIA,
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
import { Goniometro } from "../../ui/Goniometro";
import { IconoFlechaDerecha, IconoPersona, IconoPlanilla, IconoPulso, IconoTilde } from "../../ui/Iconos";
import { MarcaNivel } from "../../ui/MarcaNivel";
import { boton, lista, pantalla } from "../estilos";
import { DiasRutina } from "./DiasRutina";
import { Recomendaciones } from "./Recomendaciones";

export type DatosPlan = {
  perfil: PerfilRecomendaciones & { trabajoSentado: boolean };
  /** El plan vigente con su rutina y su versión, o null si todavía no eligió. */
  vigente: { origen: "plantilla" | "propia"; tipo: IdTipo | null; version: VersionRutina; plan: PlanGuardado } | null;
  tests: readonly TestFisico[];
  bloqueados: readonly string[];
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
};

export type ServiciosPlan = {
  /** Guarda la plantilla elegida (rutina, versión y plan) con esos días de la semana. */
  elegirPlantilla: (tipo: IdTipo, diasSemana: number[]) => Promise<void>;
  aceptar: (p: Propuesta, nueva: RutinaActual, sugerencia?: string) => Promise<void>;
  rechazar: (p: Propuesta) => Promise<void>;
  /** REQ-F4-10 (D61): el día de cada sesión de la rutina, en orden. */
  guardarDias: (diasSemana: number[]) => Promise<void>;
  /** REQ-F4-11 (D61): los días de movilidad y postura (pueden repetir los de fuerza). */
  guardarMovilidad: (dias: number[]) => Promise<void>;
};

type Props = {
  datos: DatosPlan;
  servicios: ServiciosPlan;
  avisos?: ReactNode;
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
const enlace = { display: "inline-block", minHeight: 44, lineHeight: "44px" } as const;

/** Tarjeta-botón (DES-D4-14): enlace de 44 px o más con ícono, título, una línea que explica y flecha. */
function Atajo({ href, icono, titulo, texto }: { href: string; icono: ReactNode; titulo: string; texto: string }) {
  const idTexto = useId();
  const idTitulo = useId();
  return (
    <Link href={href} className="atajo" aria-labelledby={idTitulo} aria-describedby={idTexto}>
      <span className="atajo-icono">{icono}</span>
      <span className="atajo-texto">
        <strong id={idTitulo}>{titulo}</strong>
        <small id={idTexto}>{texto}</small>
      </span>
      <span className="atajo-flecha">
        <IconoFlechaDerecha />
      </span>
    </Link>
  );
}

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
      await servicios.elegirPlantilla(elegido, diasPropuestos(dias));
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

/** REQ-F4-18: la semana en una fila de siete días, con el estado de cada uno escrito (no solo de color). */
function SemanaCompacta({ datos }: Pick<Props, "datos">) {
  const { vigente, ahora, diasHechos = [], diasMovilidadHechos = [] } = datos;
  if (vigente === null) return null;
  const hoy = diaLogico(ahora);
  const vista = vistaSemana(semanaDe(ahora), vigente.plan, diasDeMovilidadDelPlan(vigente.plan));
  return (
    <section aria-labelledby="titulo-semana-corta" className="tarjeta">
      <h2 id="titulo-semana-corta">Esta semana</h2>
      <ol className="semana-corta">
        {vista.map((d) => {
          const estado = estadoDeDia(d, hoy, diasHechos, diasMovilidadHechos);
          return (
            <li
              key={d.diaLogico}
              data-estado={estado}
              aria-current={d.diaLogico === hoy ? "date" : undefined}
              aria-label={`${NOMBRES_DIA[d.numero - 1]}: ${estado}${d.diaLogico === hoy && estado !== "hoy" ? " (hoy)" : ""}`}
            >
              <span className="semana-letra" aria-hidden="true">
                {INICIAL_DIA[d.numero - 1]}
              </span>
              <span className="semana-estado" aria-hidden="true">
                {ESTADO_CORTO[estado] ?? ""}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** El siguiente paso con un plan elegido (REQ-F4-15, REQ-F4-16): retomar, entrenar, el test o el personaje. */
export function pasoSiguiente(
  hayPlan: boolean,
  hayHoy: boolean,
  hayTests: boolean,
  sesionHoy: "en curso" | "terminada" | null = null,
): { href: string; texto: string } | null {
  if (!hayPlan) return null;
  if (sesionHoy === "en curso") return { href: "/sesion", texto: "Seguir: retomar la sesión de hoy" };
  if (hayHoy && sesionHoy === null) return { href: "/sesion", texto: "Seguir: empezar a entrenar" };
  if (!hayTests) return { href: "/evaluacion", texto: "Seguir: hacer el test de movilidad y postura" };
  return { href: "/personaje", texto: "Seguir: ver mi personaje" };
}

function Seguir({ datos }: Pick<Props, "datos">) {
  const { vigente, ahora, tests, sesionDeHoy: estadoHoy = null } = datos;
  const hayHoy = vigente !== null && sesionDeHoy(ahora, vigente.plan) !== null;
  const paso = pasoSiguiente(vigente !== null, hayHoy, tests.length > 0, estadoHoy);
  if (paso === null) return null;
  return (
    <>
      {/* Con sesión planificada hoy, la tarjeta de hoy ya dice que terminó: no se repite (REQ-F4-16). */}
      {estadoHoy === "terminada" && !hayHoy && <p role="status">Ya terminaste la sesión de hoy.</p>}
      <p>
        <Link
          href={paso.href}
          style={{ ...boton, display: "inline-flex", alignItems: "center", boxSizing: "border-box" }}
        >
          {paso.texto}
        </Link>
      </p>
    </>
  );
}

function Hoy({ datos }: Pick<Props, "datos">) {
  const {
    perfil,
    vigente,
    tests,
    bloqueados,
    confirmaciones,
    ahora,
    propios = [],
    sesionDeHoy: estadoHoy = null,
  } = datos;
  const hoy = vigente === null ? null : sesionDeHoy(ahora, vigente.plan);
  const calentamiento = useMemo(
    () => armarCalentamiento(perfil, tests, bloqueados, calentamientoVigente(tests, confirmaciones)),
    [perfil, tests, bloqueados, confirmaciones],
  );
  const cierre = useMemo(() => cierrePostura(perfil, tests, bloqueados), [perfil, tests, bloqueados]);
  if (vigente === null || hoy === null) return null;
  const dia = vigente.version.dias[hoy.indice];
  const minutos = (seg: number) => Math.max(1, minutosDe(seg));
  const sesion = ejerciciosDeHoy(
    dia ?? { nombre: "Sesión", ejercicios: [] },
    perfil,
    bloqueados,
    confirmaciones,
    propios,
  );
  const duracion = minutos(
    duracionSeg(
      sesion.ejercicios.map((x) => x.ejercicio),
      cierre !== null,
    ),
  );
  const detalle = (
    <>
      <h3>Calentamiento ({minutos(calentamiento.duracionSeg)} min)</h3>
      {calentamiento.aviso !== null && (
        <p role="status">
          {calentamiento.aviso}{" "}
          <Link href="/evaluacion" style={enlace}>
            Hacer el test
          </Link>
        </p>
      )}
      <ul>
        {calentamiento.ejercicios.map((e) => (
          <li key={e.ejercicioId}>
            {nombre(e.ejercicioId)} · {e.segundos} s
          </li>
        ))}
      </ul>
      <h3>Ejercicios</h3>
      {sesion.avisos.map((a) => (
        <p key={a} role="status">
          {a}
        </p>
      ))}
      <ol className="ejercicios-hoy">
        {sesion.ejercicios.map(({ ejercicio: e, marca }) => (
          <li key={e.ejercicioId}>
            {nombre(e.ejercicioId, propios)} · {e.series} × {e.repsMin} a {e.repsMax}
            {marca !== undefined && (
              <span>
                {" "}
                · Carga alta para {marca.zonas.join(" y ")}.{" "}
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
          </li>
        ))}
      </ol>
      {cierre !== null && (
        <>
          <h3>Cierre de postura ({minutos(cierre.duracionSeg)} min)</h3>
          <ul>
            {cierre.ejercicios.map((e) => (
              <li key={e.ejercicioId}>
                {nombre(e.ejercicioId)} · {e.segundos} s
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
  return (
    <section aria-labelledby="titulo-hoy" className="tarjeta sesion-hoy">
      <h2 id="titulo-hoy">Sesión de hoy: {dia?.nombre ?? "Sesión"}</h2>
      <ul className="chips" aria-label="Incluye">
        <li className="chip">Fuerza</li>
        {calentamiento.ejercicios.length > 0 && <li className="chip">Movilidad</li>}
        {cierre !== null && <li className="chip">Postura</li>}
      </ul>
      <p className="sesion-datos">
        <strong>{duracion} min</strong> · {sesion.ejercicios.length}{" "}
        {sesion.ejercicios.length === 1 ? "ejercicio" : "ejercicios"}
      </p>
      {estadoHoy === "terminada" ? (
        <p role="status">Ya terminaste la sesión de hoy.</p>
      ) : (
        <Link href="/sesion" className="primario">
          {estadoHoy === "en curso" ? "Retomar la sesión de hoy" : "Empezar sesión"}
        </Link>
      )}
      {estadoHoy === "terminada" ? (
        // Terminada: la rutina queda plegada bajo una flecha hacia abajo y se abre con un toque (REQ-F4-16).
        <details className="sesion-terminada">
          <summary className="desplegable sin-subrayado">Ver la sesión</summary>
          {detalle}
        </details>
      ) : (
        detalle
      )}
    </section>
  );
}

function Movilidad({ datos }: Pick<Props, "datos">) {
  const { perfil, vigente, tests, bloqueados } = datos;
  if (vigente === null) return null;
  const opcionales = diasDeMovilidadDelPlan(vigente.plan);
  const sesiones = opcionales.map((_d, i) => armarSesionMovilidad(i === 0 ? 0 : 1, perfil, tests, bloqueados));
  const seis = vigente.plan.diasSemana.length === 6;
  const bloque =
    seis && vigente.plan.diasMovilidad === undefined ? armarBloqueMovilidad(perfil, tests, bloqueados) : null;
  return (
    <section aria-labelledby="titulo-movilidad">
      <h2 id="titulo-movilidad">Movilidad y postura (opcional)</h2>
      <ul style={lista}>
        {sesiones.map((s, i) => (
          <li key={`${opcionales[i]}`}>
            {NOMBRES_DIA[(opcionales[i] ?? 1) - 1]}: {minutosDe(s.duracionSeg)} min, {s.ejercicios.length} ejercicios
          </li>
        ))}
        {bloque !== null && (
          <li>Bloque de {minutosDe(bloque.duracionSeg)} min al final de la sesión de fuerza más corta</li>
        )}
      </ul>
      <div className="atajos">
        <Atajo
          href="/sesion/movilidad"
          icono={<IconoPersona />}
          titulo="Hacer una sesión de movilidad"
          texto="Una sesión corta de movilidad y postura, cuando quieras."
        />
      </div>
      <p>Si no las hacés, tu semana igual cuenta como cumplida con tus sesiones de fuerza.</p>
    </section>
  );
}

export function Plan({ datos, servicios, avisos, alAceptarNueva }: Props) {
  const { perfil, vigente, tests, bloqueados, confirmaciones } = datos;
  const rutina = useMemo<RutinaActual | null>(
    () => (vigente === null ? null : { origen: vigente.origen, tipo: vigente.tipo, dias: vigente.version.dias }),
    [vigente],
  );
  const propuestas = useMemo(
    () => (rutina === null ? [] : recomendaciones(perfil, rutina, tests, bloqueados, confirmaciones)),
    [perfil, rutina, tests, bloqueados, confirmaciones],
  );
  return (
    <main style={vigente === null ? pantalla : { ...pantalla, maxWidth: 960 }}>
      {avisos}
      <h1>Tu plan</h1>
      {vigente === null ? (
        <ElegirTipo datos={datos} servicios={servicios} />
      ) : (
        <>
          <div className="plan-columnas">
            <div className="plan-lateral">
              {datos.semanaActual != null && (
                <Goniometro hechas={datos.semanaActual.hechas} planificadas={datos.semanaActual.planificadas} />
              )}
              <SemanaCompacta datos={datos} />
            </div>
            <div className="plan-sesion">
              <Hoy datos={datos} />
            </div>
          </div>
          <DiasRutina
            key={vigente.plan.id}
            version={vigente.version}
            plan={vigente.plan}
            guardarDias={servicios.guardarDias}
            guardarMovilidad={servicios.guardarMovilidad}
          />
          <Movilidad datos={datos} />
          {rutina !== null && (
            <Recomendaciones
              propuestas={propuestas}
              alAceptar={(p, s) => servicios.aceptar(p, alAceptarNueva(rutina, p, s), s)}
              alRechazar={servicios.rechazar}
            />
          )}
          <Seguir datos={datos} />
        </>
      )}
      <nav aria-label="Atajos" className="atajos">
        {vigente !== null && (
          <Atajo
            href={vigente.origen === "propia" ? "/plan/rutinas" : "/plan/rutina"}
            icono={<IconoPlanilla />}
            titulo="Mi rutina propia"
            texto="Mirá, creá o editá tus rutinas."
          />
        )}
        <Atajo
          href="/evaluacion"
          icono={<IconoPulso />}
          titulo="Test de movilidad y postura"
          texto="Medí cómo estás para armar tu calentamiento."
        />
      </nav>
    </main>
  );
}
