// REQ-F4-08 · REQ-F4-19 · REQ-F4-21 · TST-F4-054 · TST-F4-055 · TASK-F4-10
// Mis rutinas (DES-F4-07): cada rutina propia guardada con su nombre, sus días y hasta 3 grupos principales; la activa va
// marcada y no ofrece "Empezar". La UI muestra y pide: los grupos salen de `domain/creadorRutina.ts`.
import { useState } from "react";
import { Link } from "wouter";
import { gruposDeRutina } from "../../domain/creadorRutina";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { DiaRutina } from "../../domain/rutinaPropia";
import { pantalla } from "../estilos";

export type RutinaDeLaLista = { id: string; nombre: string; dias: readonly DiaRutina[]; activa: boolean };

/** Lo que hay que decirle a la persona cuando "Empezar" no se puede (en sus palabras, sin el código del error). */
export class ErrorEmpezar extends Error {
  readonly texto: string;
  constructor(texto: string) {
    super("ARGFIT-F4-EMPEZAR");
    this.name = "ErrorEmpezar";
    this.texto = texto;
  }
}

export const TEXTO_SESION_HOY = "Podés empezarla mañana: hoy ya entrenaste con tu plan actual.";

type Props = {
  /** Ids bloqueados por dolor (REQ-F6-05): la tarjeta avisa cuántos de la rutina quedan pausados. */
  bloqueados?: readonly string[];
  rutinas: readonly RutinaDeLaLista[];
  /** "Empezar": la rutina pasa a ser el plan activo desde la próxima sesión (el id de escritura lo fija quien llama). */
  alEmpezar: (rutinaId: string) => void | Promise<void>;
};

export const MAX_GRUPOS_TARJETA = 3;
export const rutaEditar = (id: string) => `/plan/rutina?id=${encodeURIComponent(id)}`;

export function MisRutinas({ rutinas, alEmpezar, bloqueados = [] }: Props) {
  const [empezando, setEmpezando] = useState<string | null>(null);
  const [listo, setListo] = useState<string | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);

  async function empezar(r: RutinaDeLaLista) {
    if (empezando !== null) return;
    setEmpezando(r.id);
    setFallo(null);
    setListo(null);
    try {
      await alEmpezar(r.id);
      setListo(r.nombre);
    } catch (error) {
      setFallo(error instanceof ErrorEmpezar ? error.texto : MENSAJE_ERROR_GUARDAR);
    } finally {
      setEmpezando(null);
    }
  }

  return (
    <main style={pantalla} className="mis-rutinas">
      <h1>Mis rutinas</h1>
      {rutinas.length === 0 ? (
        <section aria-label="Sin rutinas">
          <p>Todavía no armaste ninguna rutina propia. Armala a tu medida, desde una división o en blanco.</p>
          <Link href="/plan/rutina" className="boton-enlace primario">
            Crear mi primera rutina
          </Link>
        </section>
      ) : (
        <>
          <ul className="mis-rutinas-lista">
            {rutinas.map((r) => {
              const grupos = gruposDeRutina(r.dias).slice(0, MAX_GRUPOS_TARJETA);
              const pausados = new Set(
                r.dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId)).filter((id) => bloqueados.includes(id)),
              ).size;
              return (
                <li key={r.id} className="tarjeta-rutina" aria-current={r.activa ? "true" : undefined}>
                  <h2>{r.nombre}</h2>
                  <p>
                    {r.dias.length} {r.dias.length === 1 ? "día" : "días"} por semana
                    {grupos.length > 0 && <> · {grupos.join(", ")}</>}
                  </p>
                  {r.activa && <p className="etiqueta-activa">Plan activo</p>}
                  {pausados > 0 && (
                    <p className="tarjeta-rutina-aviso" role="note">
                      {pausados} {pausados === 1 ? "ejercicio pausado" : "ejercicios pausados"} por dolor: en la sesión
                      se {pausados === 1 ? "cambia" : "cambian"} por una alternativa.
                    </p>
                  )}
                  <div className="tarjeta-rutina-acciones">
                    <Link href={rutaEditar(r.id)} className="boton-enlace" aria-label={`Editar ${r.nombre}`}>
                      Editar
                    </Link>
                    {!r.activa && (
                      <button
                        type="button"
                        className="primario"
                        aria-label={`Empezar ${r.nombre}`}
                        disabled={empezando !== null}
                        onClick={() => void empezar(r)}
                      >
                        Empezar
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <p>
            <Link href="/plan/rutina" className="boton-enlace">
              Crear otra rutina
            </Link>
          </p>
        </>
      )}
      {listo !== null && (
        <p role="status">
          Listo: {listo} es tu plan activo desde la próxima sesión. Tus sesiones anteriores no cambian.
        </p>
      )}
      {fallo !== null && (
        <p role="alert">
          <strong>{fallo}</strong>
        </p>
      )}
    </main>
  );
}
