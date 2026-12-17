// REQ-F7-11 · TST-F7-028 · TASK-D4-51 · TASK-D4-58 · TST-F1-099 · TST-F1-100 · TASK-D4-72 · DES-D4-49 · TASK-D4-79 · DES-D4-54
// REQ-F7-15 · TST-F7-044 · TST-F7-045 · TASK-D4-41 · DES-D4-29
// REQ-F7-10 · REQ-F4-24 · TST-F4-088 · TASK-F4-14 · TASK-D4-63
// REQ-F7-14 · TST-F7-035 · TST-F7-037 · TASK-F7-02
// REQ-F7-10 · TST-F7-039 · TST-F7-040 · TASK-F7-03 · DES-D4-15
// REQ-F7-11 · TST-F7-028 · TST-F7-029 · TASK-F7-01 · TASK-D4-22
// REQ-F7-07 · TST-F7-041 · TST-F7-042 · TASK-F7-04
// Pantalla de personaje (DES-D1-06): nivel, XP actual y la que falta, y los 5 atributos con puntaje y rango en texto (no solo
// en color). Cada número trae de dónde sale (la regla y los datos de la última medida). No calcula nada: muestra lo que
// devuelve `personajeDe`.

import { useEffect } from "react";
import type { ResistenciaProvisoria } from "../../domain/atributos";
import type { Personaje as DatosPersonaje } from "../../domain/personaje";
import { Atajo } from "../../ui/Atajo";
import { IconoPulso } from "../../ui/Iconos";
import { miles } from "../../ui/numeros";
import { Radar } from "../../ui/Radar";
import { Rango } from "../../ui/Rango";
import { lista, pantalla } from "../estilos";
import { marcarPersonajeVisto } from "./personajeVisto";

const TEXTO_PROVISORIO = {
  plancha: "Provisorio: medido solo con la plancha",
  flexiones: "Provisorio: medido solo con las flexiones",
} as const;
/** REQ-F7-10, TST-F7-027: dentro de la pista de los atributos, qué prueba faltó en el último test de Resistencia. */
const TEXTO_FALTA = {
  plancha: "Las flexiones no se midieron, así que se calculó con la otra prueba.",
  flexiones: "La plancha no se midió, así que se calculó con la otra prueba.",
} as const;

export function Personaje({
  personaje: p,
  resistenciaProvisoria = null,
}: {
  personaje: DatosPersonaje;
  /** Lo que devuelve `resistencia(tests).provisorio` (REQ-F7-07, D77): la prueba que sí se midió, o null. */
  resistenciaProvisoria?: ResistenciaProvisoria;
}) {
  // Ver esta pantalla basta para que "Seguir" del plan deje de ofrecerla (D85).
  useEffect(() => marcarPersonajeVisto(), []);
  const reglaComun = p.atributos.every((a) => a.regla === p.atributos[0]?.regla)
    ? (p.atributos[0]?.regla ?? null)
    : null;
  return (
    <main style={pantalla}>
      <h1>Tu personaje</h1>
      <section aria-labelledby="titulo-nivel" className="tarjeta cabecera-perfil">
        <span className="insignia-nivel" aria-hidden="true">
          {p.nivel}
        </span>
        <div className="cabecera-nivel-titulo">
          <h2 id="titulo-nivel">Nivel {p.nivel}</h2>
          <p className="texto-suave">{miles(p.xp)} XP en total</p>
        </div>
        <progress
          max={p.xpEnNivel + p.xpParaSiguiente || 1}
          value={p.xpEnNivel}
          aria-label={`Progreso al nivel ${p.nivel + 1}`}
          className="barra-nivel"
        />
        {/* DES-D4-54: el nivel ya está en el título de arriba; el pie solo dice cuánto falta. */}
        <p className="barra-nivel-pie">
          {p.xpParaSiguiente > 0 ? (
            <span>
              <span className="solo-lector">Te faltan </span>
              <strong>{miles(p.xpParaSiguiente)} XP</strong>
              <span className="texto-suave">
                {" "}
                para el<span className="solo-lector"> nivel</span> {p.nivel + 1}
              </span>
            </span>
          ) : (
            <span>Llegaste al nivel máximo.</span>
          )}
        </p>
        {p.explicacion.length > 0 && (
          <details>
            <summary className="desplegable pista ayuda">¿De dónde sale tu XP?</summary>
            <ul style={lista}>
              {p.explicacion.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </details>
        )}
      </section>
      <section aria-labelledby="titulo-atributos">
        <h2 id="titulo-atributos">Atributos</h2>
        <Radar ejes={p.atributos.map((a) => ({ nombre: a.nombre, puntaje: a.puntaje, rango: a.rango }))} />
        <ul style={lista}>
          {p.atributos.map((a) => (
            <li key={a.atributo}>
              <strong>{a.nombre}</strong>:{" "}
              {a.puntaje === null || a.rango === null ? (
                "sin medir"
              ) : (
                <>
                  {a.puntaje} de 100, <Rango rango={a.rango} enFrase />
                  {a.aRevalidar ? " (a revalidar con una medida nueva)" : ""}
                </>
              )}
              {a.atributo === "resistencia" && a.puntaje !== null && resistenciaProvisoria !== null && (
                <>
                  <br />
                  <small>{TEXTO_PROVISORIO[resistenciaProvisoria]}</small>
                </>
              )}
              {a.percentil !== null && (
                <>
                  <br />
                  <small>
                    Alrededor del {a.percentil} % de quienes registran sus levantamientos. Datos autoinformados de una
                    comunidad que entrena más que la población general; no es un diagnóstico.
                  </small>
                </>
              )}
              <progress
                className="barra-atributo"
                max={100}
                value={a.puntaje ?? 0}
                aria-label={`${a.nombre}: ${a.puntaje === null ? "sin medir" : `${a.puntaje} de 100`}`}
              />
            </li>
          ))}
        </ul>
        <details>
          <summary className="desplegable pista ayuda">¿De dónde salen tus atributos?</summary>
          {/* DES-D4-54: si la regla es la misma para todos, va una vez arriba y no repetida en cada atributo. */}
          {reglaComun !== null && <p>{reglaComun}</p>}
          {p.atributos.map((a) => (
            <div key={a.atributo}>
              <h3>{a.nombre}</h3>
              {reglaComun === null && <p>{a.regla}</p>}
              {a.atributo === "resistencia" && a.puntaje !== null && resistenciaProvisoria !== null && (
                <p>{TEXTO_FALTA[resistenciaProvisoria]}</p>
              )}
              {a.datos.length > 0 && (
                <ul style={lista}>
                  {a.datos.map(([k, v]) => (
                    <li key={k}>
                      {k}: {v}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </details>
      </section>
      <nav aria-label="Tests" className="atajos">
        <Atajo
          href="/evaluacion"
          icono={<IconoPulso />}
          titulo="Tus tests"
          texto="Medí tu movilidad, postura, resistencia y fuerza."
        />
      </nav>
    </main>
  );
}
