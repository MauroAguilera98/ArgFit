// REQ-F6-05 · TST-F6-154 · TASK-D3-22
// REQ-F5-09 · TST-F5-057 · TST-F5-058 · TASK-F5-11 · DES-F5-02 · DES-D4-21 · REQ-F7-16 · TST-F7-046 · TST-F7-047 · TASK-F8-04 · TASK-D4-60 · TASK-D4-61 · TASK-D4-75 · DES-D4-51 · TST-F5-090
// REQ-F6-01 · REQ-F6-15 · TST-F6-091 · TST-F6-099 · TASK-D3-17
// REQ-F5-09 · TST-F5-018 · TST-F5-019 · TST-F5-020 · TST-F5-046 · TST-F5-047 · TST-F5-048 · TASK-F5-02 · TASK-F5-07 · TASK-F5-08
// Terminar la sesión (DES-F5-02): resumen con series hechas sobre planificadas, ejercicios cortados por dolor y la próxima
// carga de cada ejercicio con su explicación. Completa si se hicieron todas las series planificadas (PAR-02).
import { useEffect } from "react";
import { Link } from "wouter";
import { hayCorteDolor } from "../../domain/progresion/bajadas";
import { type EjercicioPlanificado, posicionYNumero, type Serie } from "../../domain/tipos";
import type { XpDeCierre } from "../../domain/xp";
import { DibujoBarra, discosCargados, lineaDiscoNuevo } from "../../ui/BarraSemana";
import { marcarBarraVista } from "../../ui/barraVista";
import { IconoTilde } from "../../ui/Iconos";
import { useCuenta } from "../../ui/useCuenta";
import { Ventana } from "../../ui/Ventana";

export type ResumenSesion = {
  hechas: number;
  planificadas: number;
  completa: boolean;
  /** Ids de los ejercicios en los que hubo un dolor que cortó (4 o más, o punzante). */
  cortados: string[];
};

/**
 * Series de trabajo hechas sobre las planificadas de la foto del plan. Las series de una posición cuentan hasta lo planificado
 * en ella, también las de una alternativa por dolor, que ocupa la misma posición (DES-F5-01). Completa solo si están todas.
 */
export function resumirSesion(
  fotoPlan: readonly EjercicioPlanificado[],
  series: readonly Serie[],
  /**
   * D145, "También hoy" (REQ-F6-05): puestos que salieron de la sesión en curso porque cargan la zona del dolor repetido y
   * no tenían alternativa: no cuentan entre las planificadas, como al empezar. Un puesto con alguna serie de trabajo
   * cuenta siempre.
   */
  fuera: readonly number[] = [],
): ResumenSesion {
  const trabajo = series.filter((s) => !s.calentamiento);
  let hechas = 0;
  let planificadas = 0;
  fotoPlan.forEach((e, posicion) => {
    const propias = trabajo.filter((s) => posicionYNumero(s).posicion === posicion).length;
    if (propias === 0 && fuera.includes(posicion)) return;
    planificadas += e.series;
    hechas += Math.min(e.series, propias);
  });
  const cortados = [...new Set(trabajo.filter(hayCorteDolor).map((s) => s.ejercicioId))];
  return { hechas, planificadas, completa: planificadas > 0 && hechas === planificadas, cortados };
}

/** TASK-D4-61: el peso va una sola vez; si la explicación ya empieza con él, no se antepone. */
function textoProxima(p: ProximaCarga): string {
  return p.explicacion.startsWith(p.carga) ? p.explicacion : `${p.carga}. ${p.explicacion}`;
}

/** `topSet`: la explicación de la sugerencia propia del top set (D141, REQ-F6-15), si la hay. */
export type ProximaCarga = { ejercicioId: string; nombre: string; carga: string; explicacion: string; topSet?: string };

export type DatosResumen = ResumenSesion & {
  /** Qué se contó: series de fuerza o ejercicios de una sesión de movilidad. */
  cuenta: "series" | "ejercicios";
  nombres: Readonly<Record<string, string>>;
  proximas: readonly ProximaCarga[];
  /** XP que sumó terminar la sesión, con el nivel (REQ-F7-16). Sin ella (falló el cálculo) el resumen se muestra igual. */
  xp?: XpDeCierre;
  /**
   * DES-D4-21: solo si esta sesión de fuerza cargó un disco en la barra de la semana (DES-D4-07): la semana (su lunes) y las
   * sesiones hechas y planificadas, ya contando esta.
   */
  semana?: { semana: string; hechas: number; planificadas: number };
  /** Ejercicios con una marca nueva de 1RM estimado en esta sesión (DES-D4-21). Sin el campo, ninguno. */
  marcas?: readonly string[];
};

/** Por qué la sesión sumó 0 o menos de lo bruto (PAR-06, PAR-07): una frase sin culpa ni urgencia (P4). */
export const MOTIVO_XP: Readonly<Record<NonNullable<XpDeCierre["motivo"]>, string>> = {
  "otra-fuerza": "Esta no suma XP porque la de fuerza de hoy ya contó. El entrenamiento queda guardado igual.",
  "tope-diario": "Por hoy ya no suma más XP. Lo que hiciste queda guardado.",
};

/**
 * XP de la sesión, nivel y lo que falta para el siguiente (DES-F8-03). En el nivel máximo no hay barra. DES-D4-21: el
 * "+N XP" cuenta hacia arriba al aparecer y la barra muestra en amarillo el tramo que sumó esta sesión, que se llena desde
 * donde estaba. Lo que se lee es el valor final: la cuenta y el dibujo van con `aria-hidden`.
 */
function XpDeLaSesion({ xp }: { xp: XpDeCierre }) {
  const siguiente = xp.nivel + 1;
  const mostrada = useCuenta(xp.ganada);
  const total = xp.xpEnNivel + xp.xpParaSiguiente;
  // Si la sesión hizo subir de nivel, el tramo empieza en 0: lo de antes era del nivel anterior.
  const previo = total > 0 ? Math.max(0, xp.xpEnNivel - xp.ganada) / total : 0;
  const ahora = total > 0 ? Math.min(1, xp.xpEnNivel / total) : 0;
  return (
    <section className="tarjeta resumen-cierre-estado" aria-labelledby="titulo-xp-sesion">
      <h2 id="titulo-xp-sesion" className="resumen-cierre-texto resumen-xp">
        <span aria-hidden="true">+{mostrada} XP</span>
        <span className="solo-lector">+{xp.ganada} XP</span>
      </h2>
      {xp.motivo !== undefined && <p>{MOTIVO_XP[xp.motivo]}</p>}
      <p className="resumen-cierre-texto">Nivel {xp.nivel}</p>
      {xp.xpParaSiguiente > 0 ? (
        <>
          <progress
            className="barra-nivel solo-lector"
            max={total}
            value={xp.xpEnNivel}
            aria-label={`Progreso al nivel ${siguiente}`}
          />
          <div className="barra-xp" aria-hidden="true">
            <span className="barra-xp-previo" style={{ width: `${previo * 100}%` }} />
            {ahora > previo && (
              <span
                className="barra-xp-ganado"
                style={{ left: `${previo * 100}%`, width: `${(ahora - previo) * 100}%` }}
              />
            )}
          </div>
          <p>
            Te faltan {xp.xpParaSiguiente} XP para el nivel {siguiente}.
          </p>
        </>
      ) : (
        <p>Llegaste al nivel máximo.</p>
      )}
    </section>
  );
}

/**
 * DES-D4-21: la barra de la semana con el disco que acaba de cargar esta sesión, que entra deslizándose. Al mostrarla queda
 * anotado que la persona ya lo vio, así al volver al Plan ese disco no entra de nuevo.
 */
function DiscoNuevo({ semana }: { semana: NonNullable<DatosResumen["semana"]> }) {
  const { hechas, planificadas } = semana;
  const cargados = discosCargados(hechas, planificadas);
  const completa = planificadas > 0 && hechas >= planificadas;
  const linea = lineaDiscoNuevo(hechas, planificadas);
  useEffect(() => marcarBarraVista(semana.semana, cargados), [semana.semana, cargados]);
  if (linea === null) return null;
  return (
    <section className="tarjeta resumen-disco" aria-label="Tu semana">
      <p className="resumen-disco-texto">{linea}</p>
      <DibujoBarra
        planificadas={planificadas}
        cargados={cargados}
        completa={completa}
        animarDesde={hechas > planificadas ? cargados : cargados - 1}
      />
    </section>
  );
}

export function Resumen({ datos }: { datos: DatosResumen }) {
  const unidad = datos.cuenta === "series" ? "series" : "ejercicios";
  return (
    <Ventana idTitulo="titulo-resumen">
      <div className="resumen-cierre">
        <h1 id="titulo-resumen">Sesión terminada</h1>
        <section className="tarjeta resumen-cierre-estado" aria-label="Estado de la sesión">
          {/* TASK-D4-75: la cuenta se dice una sola vez; el estado de abajo no repite los números (TST-F5-090). */}
          <p className="resumen-cierre-cuenta">
            <span className="resumen-cierre-numero">{datos.hechas}</span>{" "}
            <span className="resumen-cierre-total">
              de {datos.planificadas} {unidad}
            </span>
          </p>
          <p role="status" className={`resumen-cierre-etiqueta${datos.completa ? " completa" : ""}`}>
            {datos.completa && <IconoTilde />}
            {datos.completa ? "Sesión completa" : "Sesión incompleta"}
          </p>
          <div
            className="barra-pregunta"
            role="progressbar"
            aria-label="Avance de la sesión"
            aria-valuemin={0}
            aria-valuenow={datos.hechas}
            aria-valuemax={datos.planificadas}
          >
            <span
              className="barra-pregunta-relleno"
              style={{
                width: `${datos.planificadas > 0 ? Math.min(100, (datos.hechas / datos.planificadas) * 100) : 0}%`,
              }}
            />
          </div>
        </section>
        {datos.semana !== undefined && <DiscoNuevo semana={datos.semana} />}
        {datos.xp !== undefined && <XpDeLaSesion xp={datos.xp} />}
        {datos.marcas !== undefined && datos.marcas.length > 0 && (
          <section className="tarjeta resumen-marcas" aria-labelledby="titulo-marcas">
            <h2 id="titulo-marcas">Marcas nuevas de hoy</h2>
            <ul className="resumen-cierre-lista">
              {datos.marcas.map((id) => (
                <li key={id}>{datos.nombres[id] ?? "Un ejercicio"}</li>
              ))}
            </ul>
          </section>
        )}
        {datos.cortados.length > 0 && (
          <section className="tarjeta" aria-labelledby="titulo-cortados">
            <h2 id="titulo-cortados">Ejercicios cortados por dolor</h2>
            <ul className="resumen-cierre-lista">
              {datos.cortados.map((id) => (
                <li key={id}>{datos.nombres[id] ?? "Un ejercicio"}</li>
              ))}
            </ul>
            <p>Si el dolor sigue o vuelve, consultá a un profesional de la salud.</p>
          </section>
        )}
        {datos.proximas.length > 0 && (
          <section aria-labelledby="titulo-proximas">
            <h2 id="titulo-proximas">Próximas cargas</h2>
            <ul className="resumen-cierre-lista">
              {datos.proximas.map((p) => (
                <li key={p.ejercicioId} className="tarjeta">
                  <strong>{p.nombre}</strong>: {textoProxima(p)}
                  {p.topSet !== undefined && ` ${p.topSet}`}
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="resumen-cierre-salidas ventana-acciones-derecha">
          <Link href="/evolucion" className="boton-enlace">
            Ver mi evolución
          </Link>
          <Link href="/" className="boton-enlace primario">
            Volver al plan
          </Link>
        </p>
      </div>
    </Ventana>
  );
}
