// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// REQ-F10-09 · TST-F10-021 · TST-F10-022 · TST-F10-023 · TASK-F10-04
// REQ-F10-07 · REQ-F10-08 · REQ-F10-09 · REQ-F10-10 · TST-F10-013 · TST-F10-014 · TST-F10-015 · TST-F10-016 · TST-F10-017 · TST-F10-018 · TST-F10-019 · TST-F10-020 · TASK-F10-03
// Arriba de Evolución (DES-F10-03): período, resumen, sesiones por semana, series por grupo muscular e historial
// reciente. Solo lee: las cuentas salen de las funciones de `domain/evolucion.ts`. El período se recuerda por pestaña.
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { nombreDe } from "../../catalogo/biblioteca";
import {
  constancia,
  historialReciente,
  PERIODO_INICIAL,
  PERIODOS,
  type PeriodoId,
  periodo,
  resumenPeriodo,
  seriesPorGrupo,
  sesionesPorSemana,
  textoSeries,
} from "../../domain/evolucion";
import type { EjercicioPropio, Pausa, Plan, Serie, Sesion, Unidad, VersionRutina } from "../../domain/tipos";
import { Grafico } from "../../ui/Grafico";
import { lista } from "../estilos";
import { Constancia } from "./Constancia";
import { MapaCuerpo } from "./MapaCuerpo";

export type DatosResumen = {
  sesiones: readonly Sesion[];
  series: readonly Serie[];
  planes: readonly Plan[];
  pausas: readonly Pausa[];
  versiones: readonly VersionRutina[];
  propios: readonly Pick<EjercicioPropio, "id" | "nombre">[];
  unidad: Unidad;
  ahoraEf: number;
};

const CLAVE_PERIODO = "argfit:evolucion-periodo";

/** El período de esta pestaña; sin almacenamiento o con un valor raro, el de entrada (Mes). */
export function leerPeriodo(): PeriodoId {
  try {
    const guardado = sessionStorage.getItem(CLAVE_PERIODO);
    return PERIODOS.find((p) => p.id === guardado)?.id ?? PERIODO_INICIAL;
  } catch {
    return PERIODO_INICIAL;
  }
}
function guardarPeriodo(id: PeriodoId): void {
  try {
    sessionStorage.setItem(CLAVE_PERIODO, id);
  } catch {
    // Sin almacenamiento de la pestaña: el período vale hasta cerrar la pantalla.
  }
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fecha = (dia: string): string => {
  const [, m, d] = dia.split("-").map(Number);
  return `${d} ${MESES[(m ?? 1) - 1]}`;
};
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
const TIPO_TEXTO = { fuerza: "Fuerza", movilidad: "Movilidad", postura: "Postura" } as const;

export function ResumenEvolucion({ datos }: { datos: DatosResumen }) {
  const [id, setId] = useState<PeriodoId>(leerPeriodo);
  const [tabla, setTabla] = useState(false);
  const [abierta, setAbierta] = useState<string | null>(null);
  const { sesiones, series, planes, pausas, versiones, unidad, ahoraEf } = datos;
  const p = useMemo(() => periodo(ahoraEf, id), [ahoraEf, id]);
  const calculo = useMemo(
    () => ({
      resumen: resumenPeriodo({ sesiones, series, planes, pausas }, p),
      puntos: sesionesPorSemana(sesiones, pausas, p),
      grupos: seriesPorGrupo(series, p),
      historial: historialReciente(sesiones, series, p, versiones, unidad),
    }),
    [sesiones, series, planes, pausas, versiones, unidad, p],
  );
  // El mapa de constancia no depende del período elegido (REQ-F10-11).
  const mapa = useMemo(() => constancia(sesiones, ahoraEf), [sesiones, ahoraEf]);
  const elegir = (nuevo: PeriodoId) => {
    setId(nuevo);
    setAbierta(null);
    guardarPeriodo(nuevo);
  };
  const { resumen, puntos, grupos, historial } = calculo;
  const nombrePeriodo = PERIODOS.find((x) => x.id === id)?.nombre ?? "";
  const maximo = Math.max(1, ...grupos.map((g) => g.series));

  return (
    <section className="evolucion-resumen" aria-label="Resumen de tu entrenamiento">
      {sesiones.some((x) => x.estado === "completa") && <Constancia datos={mapa} />}
      <fieldset className="evolucion-periodos">
        <legend className="solo-lector">Período del resumen</legend>
        {PERIODOS.map((x) => (
          <button key={x.id} type="button" aria-pressed={id === x.id} onClick={() => elegir(x.id)}>
            {x.nombre}
          </button>
        ))}
      </fieldset>

      {sesiones.length === 0 ? (
        <div>
          <p>
            <strong>Todavía no entrenaste.</strong> Cuando termines tu primera sesión, acá ves cómo venís.
          </p>
          <Link href="/" className="evolucion-enlace">
            Ir al plan
          </Link>
        </div>
      ) : (
        <>
          <p className="evolucion-cifras" aria-live="polite">
            {resumen.sesiones === 0 ? (
              <span>No hay sesiones en este período. Cuando entrenes, aparecen acá.</span>
            ) : (
              <span>
                <strong>{plural(resumen.sesiones, "sesión", "sesiones")}</strong>
              </span>
            )}
            {resumen.semanas !== null && (
              <span>
                {" "}
                · {resumen.semanas.cumplidas} de {resumen.semanas.total} semanas cumplidas
              </span>
            )}
          </p>

          {resumen.sesiones > 0 && (
            <Grafico
              titulo={id === "semana" ? "Sesiones por día" : "Sesiones por semana"}
              tipo="barras"
              puntos={puntos.map((x) => ({ fecha: x.fecha, valor: x.valor, etiqueta: x.etiqueta, marca: x.marca }))}
              resumen={`${nombrePeriodo}: ${plural(resumen.sesiones, "sesión", "sesiones")} de fuerza completas.`}
              columnaValor="Sesiones"
            />
          )}

          <section aria-label="Series por grupo muscular">
            <h2>Series por grupo</h2>
            {grupos.length === 0 ? (
              <p>Todavía no hay series en este período.</p>
            ) : (
              <>
                <p>El secundario cuenta media serie.</p>
                <MapaCuerpo grupos={grupos} />
                {!tabla && (
                  <ul style={lista} className="evolucion-grupos">
                    {grupos.map((g) => (
                      <li key={g.grupo}>
                        <span className="evolucion-grupo-nombre">{g.grupo}</span>
                        <span className="evolucion-barra" aria-hidden="true">
                          <span
                            className="evolucion-barra-relleno"
                            style={{ width: `${Math.max(2, Math.round((g.series * 100) / maximo))}%` }}
                          />
                        </span>
                        <span className="evolucion-grupo-valor">
                          <strong>{textoSeries(g.series)}</strong> series
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {tabla && (
                  <table className="evolucion-tabla">
                    <caption>Series por grupo muscular, {nombrePeriodo.toLowerCase()}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Grupo</th>
                        <th scope="col">Series</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grupos.map((g) => (
                        <tr key={g.grupo}>
                          <th scope="row">{g.grupo}</th>
                          <td>{textoSeries(g.series)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                <p>
                  <button type="button" aria-pressed={tabla} onClick={() => setTabla((t) => !t)}>
                    {tabla ? "Ver barras" : "Ver como tabla"}
                  </button>
                </p>
              </>
            )}
          </section>

          <section aria-label="Historial reciente">
            <h2>Últimas sesiones</h2>
            {historial.length === 0 ? (
              <p>No hay sesiones para mostrar en este período.</p>
            ) : (
              <ul style={lista}>
                {historial.map((s) => {
                  const abre = abierta === s.id;
                  return (
                    <li key={s.id} className="evolucion-sesion">
                      <button
                        type="button"
                        className="evolucion-sesion-fila"
                        aria-expanded={abre}
                        aria-controls={`detalle-${s.id}`}
                        onClick={() => setAbierta(abre ? null : s.id)}
                      >
                        <span>
                          <strong>{fecha(s.fecha)}</strong> · {s.nombreDia ?? TIPO_TEXTO[s.tipo]}
                        </span>
                        <span>
                          {s.cerradaSola ? "se cerró sola" : s.minutos === null ? "sin duración" : `${s.minutos} min`} ·{" "}
                          {plural(s.ejercicios, "ejercicio", "ejercicios")}
                        </span>
                      </button>
                      {abre && (
                        <div id={`detalle-${s.id}`}>
                          {s.detalle.length === 0 ? (
                            <p>Esta sesión no tiene series de trabajo.</p>
                          ) : (
                            <ul className="evolucion-detalle">
                              {s.detalle.map((d) => (
                                <li key={d.ejercicioId}>
                                  <strong>{nombreDe(d.ejercicioId, datos.propios) ?? "Un ejercicio tuyo"}</strong>
                                  <span className="evolucion-detalle-series">{d.series.join(" · ")}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}
