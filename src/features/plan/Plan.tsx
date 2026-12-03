// REQ-F5-01 · REQ-F4-01 · REQ-F4-04 · REQ-F4-05 · REQ-F4-08 · REQ-F4-10 · REQ-F4-11 · REQ-F4-12 · REQ-F4-13 · REQ-F3-05 · TST-F4-008 · TST-F4-009 · TST-F4-010 · TST-F4-023 · TST-F4-024 · TST-F4-026 · TST-F4-028 · TST-F4-029 · REQ-F4-14 · REQ-F4-15 · TST-F4-037 · TST-F4-038 · TST-F4-039 · TST-F4-040 · TST-F4-041 · TST-F4-042 · TST-F4-043 · REQ-F4-16 · TASK-F4-02 · TASK-F4-05 · TASK-F4-06 · TASK-F5-01 · REQ-F4-17 · TST-F4-045 · TASK-D4-13 · REQ-F4-18 · TST-F4-047 · TST-F4-048 · TASK-D4-15
// La pantalla "Tu plan" (DES-F4-03, DES-F4-04): elegir el tipo de rutina, la semana con sus días, la sesión de hoy con su
// calentamiento y cierre, la movilidad opcional y las propuestas. Muestra y pide; las reglas están en `domain/`.
import { type ReactNode, useMemo, useState } from "react";
import { Link } from "wouter";
import { nombreDe } from "../../catalogo/biblioteca";
import { DIAS, type IdTipo } from "../../catalogo/plantillas";
import {
  armarBloqueMovilidad,
  armarCalentamiento,
  armarSesionMovilidad,
  calentamientoVigente,
  cierrePostura,
  indiceMasCorta,
} from "../../domain/calentamiento";
import {
  diasDeMovilidadDelPlan,
  diasPropuestos,
  type EstadoDia,
  estadoDeDia,
  moverSesion,
  NOMBRES_DIA,
  sesionDeHoy,
  vistaSemana,
} from "../../domain/dias";
import {
  avisoDias,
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
import { diaLogico, semanaDe, sumarDias } from "../../domain/tiempo";
import type {
  Confirmacion,
  DiaLogico,
  EjercicioPropio,
  Plan as PlanGuardado,
  TestFisico,
  VersionRutina,
} from "../../domain/tipos";
import { Goniometro } from "../../ui/Goniometro";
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
};

export type ServiciosPlan = {
  /** Guarda la plantilla elegida (rutina, versión y plan) con esos días de la semana. */
  elegirPlantilla: (tipo: IdTipo, diasSemana: number[]) => Promise<void>;
  aceptar: (p: Propuesta, nueva: RutinaActual, sugerencia?: string) => Promise<void>;
  rechazar: (p: Propuesta) => Promise<void>;
  mover: (movimientos: PlanGuardado["movimientos"]) => Promise<void>;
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
const enlace = { display: "inline-block", minHeight: 44, lineHeight: "44px" } as const;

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
      <p>
        Para tu nivel te recomendamos {rec.min === rec.max ? rec.min : `${rec.min} a ${rec.max}`} días por semana. Podés
        elegir otra cantidad.
      </p>
      <label>
        Días por semana{" "}
        <select
          style={{ minHeight: 44, fontSize: 16 }}
          value={dias}
          onChange={(ev) => {
            setDias(Number(ev.target.value));
            setTipo(null);
          }}
        >
          {Array.from({ length: DIAS_MAX - DIAS_MIN + 1 }, (_v, i) => i + DIAS_MIN).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
      {aviso !== null && <p role="status">{aviso}</p>}
      <fieldset style={{ border: "none", padding: 0, margin: "12px 0" }}>
        <legend>
          Tipos de rutina para {dias} {dias === 1 ? "día" : "días"}
        </legend>
        <ul style={lista}>
          {tipos.map((t, i) => (
            <li key={t.id}>
              <label style={{ display: "flex", gap: 8, minHeight: 44, alignItems: "flex-start" }}>
                <input
                  type="radio"
                  name="tipo"
                  checked={elegido === t.id}
                  onChange={() => setTipo(t.id)}
                  style={{ width: 24, height: 24 }}
                />
                <span>
                  <strong>{t.nombre}</strong>
                  {i === 0 ? " (recomendado)" : ""}
                  <br />
                  {t.sesiones.map((s, k) => `Día ${k + 1}: ${nombreDia(s)}`).join(" · ")}
                </span>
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
      <button className="primario" type="button" style={boton} onClick={() => void usar()} disabled={guardando}>
        Usar este plan
      </button>{" "}
      <Link href="/plan/rutina" style={enlace}>
        Armar mi propia rutina
      </Link>
    </section>
  );
}

const nombreDia = (id: string) => DIAS[id as keyof typeof DIAS]?.nombre ?? id;

function Semana({ datos, servicios }: Pick<Props, "datos" | "servicios">) {
  const { vigente, ahora, perfil } = datos;
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  if (vigente === null) return null;
  const semana = semanaDe(ahora);
  const movilidad = diasDeMovilidadDelPlan(vigente.plan);
  const vista = vistaSemana(semana, vigente.plan, movilidad);
  // El día de hoy se marca aunque sea de descanso; los anteriores ya pasaron (REQ-F4-14).
  const hoy = diaLogico(ahora);
  const seis = vigente.plan.diasSemana.length === 6;
  const duraciones = vigente.version.dias.map((d) =>
    d.ejercicios.reduce((a, e) => a + e.series * (45 + e.descansoSeg), 0),
  );
  const corta = seis ? indiceMasCorta(duraciones) : -1;
  async function mover(de: string, a: string) {
    setError(null);
    setFallo(false);
    const r = moverSesion(vigente?.plan ?? { diasSemana: [], movimientos: [] }, de, a);
    if (!r.ok) return setError(r.motivo);
    try {
      await servicios.mover(r.movimientos);
    } catch {
      setFallo(true);
    }
  }
  return (
    <section aria-labelledby="titulo-semana">
      <h2 id="titulo-semana">Tu semana</h2>
      {error !== null && (
        <p role="alert">
          <strong>{error}</strong>
        </p>
      )}
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <ul style={lista}>
        {vista.map((d) => {
          const nombreSesion = d.fuerza === null ? null : (vigente.version.dias[d.fuerza]?.nombre ?? "Sesión");
          const pasado = d.diaLogico < hoy;
          const nombreDelDia = NOMBRES_DIA[d.numero - 1];
          const libres = vista.filter((x) => x.fuerza === null && x.diaLogico !== d.diaLogico && x.diaLogico >= hoy);
          return (
            <li
              key={d.diaLogico}
              aria-current={d.diaLogico === hoy ? "date" : undefined}
              style={{
                border: d.diaLogico === hoy ? "2px solid var(--acento)" : "1px solid var(--borde)",
                borderRadius: 8,
                padding: 12,
              }}
            >
              <strong>{NOMBRES_DIA[d.numero - 1]}</strong>
              {d.diaLogico === hoy ? " (hoy)" : ""}:{" "}
              {nombreSesion ?? (d.movilidad ? "Movilidad y postura (opcional)" : "Descanso")}
              {d.fuerza !== null && d.movilidad && <span> · más movilidad y postura (opcional)</span>}
              {d.fuerza !== null && pasado && <span> · ya pasó: sigue el {nombreDelDia} de la semana que viene</span>}
              {d.fuerza !== null && corta === d.fuerza && (
                <span> · con bloque de movilidad de 8 minutos al final (opcional)</span>
              )}
              {d.fuerza !== null && !pasado && (
                <label style={{ display: "block", marginTop: 8 }}>
                  Mover esta sesión a{" "}
                  <select
                    aria-label={`Mover la sesión del ${nombreDelDia}`}
                    style={{ minHeight: 44, fontSize: 16 }}
                    value={d.diaLogico}
                    onChange={(ev) => {
                      if (ev.target.value !== d.diaLogico) void mover(d.diaLogico, ev.target.value);
                    }}
                  >
                    <option value={d.diaLogico}>{nombreDelDia}</option>
                    {libres.map((l) => (
                      <option key={l.diaLogico} value={l.diaLogico}>
                        {NOMBRES_DIA[l.numero - 1]}
                      </option>
                    ))}
                    <option value={sumarDias(semana, 7)}>El lunes de la semana que viene</option>
                  </select>
                </label>
              )}
            </li>
          );
        })}
      </ul>
      <p>Perfil de {perfil.minutosPorSesion} minutos por sesión.</p>
    </section>
  );
}

/** Lo que se ve debajo de cada letra (entra en 44 px); el lector de pantalla oye el estado completo. */
const ESTADO_CORTO: Record<EstadoDia, string> = {
  hecha: "hecha",
  hoy: "hoy",
  pendiente: "falta",
  "ya pasó": "pasó",
  descanso: "libre",
  "movilidad opcional": "mov.",
};

const INICIAL_DIA = ["L", "M", "X", "J", "V", "S", "D"] as const;

/** REQ-F4-18: la semana en una fila de siete días, con el estado de cada uno escrito (no solo de color). */
function SemanaCompacta({ datos }: Pick<Props, "datos">) {
  const { vigente, ahora, diasHechos = [] } = datos;
  if (vigente === null) return null;
  const hoy = diaLogico(ahora);
  const vista = vistaSemana(semanaDe(ahora), vigente.plan, diasDeMovilidadDelPlan(vigente.plan));
  return (
    <section aria-labelledby="titulo-semana-corta" className="tarjeta">
      <h2 id="titulo-semana-corta">Esta semana</h2>
      <ol className="semana-corta">
        {vista.map((d) => {
          const estado = estadoDeDia(d, hoy, diasHechos);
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
                {ESTADO_CORTO[estado]}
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
  const paso = pasoSiguiente(
    vigente !== null,
    vigente !== null && sesionDeHoy(ahora, vigente.plan) !== null,
    tests.length > 0,
    estadoHoy,
  );
  if (paso === null) return null;
  return (
    <>
      {estadoHoy === "terminada" && <p role="status">Ya terminaste la sesión de hoy.</p>}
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
        <p role="status">Ya terminaste esta sesión hoy.</p>
      ) : (
        <Link href="/sesion" className="primario">
          {estadoHoy === "en curso" ? "Retomar la sesión de hoy" : "Empezar sesión"}
        </Link>
      )}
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
                {marca.alternativa === null
                  ? "No hay una alternativa disponible."
                  : `Alternativa sugerida: ${nombre(marca.alternativa, propios)}.`}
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
      <p>
        <Link href="/sesion/movilidad" style={enlace}>
          Hacer una sesión de movilidad
        </Link>
      </p>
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
          <Semana datos={datos} servicios={servicios} />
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
      <nav style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Link href="/plan/rutina" style={enlace}>
          Mi rutina propia
        </Link>
        <Link href="/evaluacion" style={enlace}>
          Test de movilidad y postura
        </Link>
        <Link href="/biblioteca" style={enlace}>
          Biblioteca de ejercicios
        </Link>
        <Link href="/perfil" style={enlace}>
          Mi perfil
        </Link>
      </nav>
    </main>
  );
}
