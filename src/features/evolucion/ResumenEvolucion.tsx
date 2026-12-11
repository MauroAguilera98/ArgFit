// REQ-F10-07 · TST-F10-013 · TASK-D4-51 · TASK-D4-53 · DES-D4-36 · TASK-D4-61
// REQ-F10-08 · REQ-F10-10 · TST-F10-015 · TST-F10-016 · TST-F10-019 · TST-F10-020 · TASK-F10-09 · DES-F10-03
// REQ-F10-14 · TST-F10-030 · TST-F10-031 · TASK-F10-08 · DES-F10-07 · TASK-D4-48
// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// REQ-F10-09 · TST-F10-021 · TST-F10-022 · TST-F10-023 · TASK-F10-04
// REQ-F10-07 · REQ-F10-08 · REQ-F10-09 · REQ-F10-10 · TST-F10-013 · TST-F10-014 · TST-F10-015 · TST-F10-016 · TST-F10-017 · TST-F10-018 · TST-F10-019 · TST-F10-020 · TASK-F10-03
// Arriba de Evolución (DES-F10-03): período, mapa de constancia de ese período, resumen y series por grupo muscular. Las
// sesiones se ven tocando su día en el mapa (REQ-F10-10, pedido de Mauro: sin gráfico de sesiones por semana ni lista de
// últimas sesiones aparte). Solo lee: las cuentas salen de `domain/evolucion.ts`. El período se recuerda por pestaña.
import { type ReactNode, useCallback, useMemo, useState } from "react";
import {
  constancia,
  PERIODO_INICIAL,
  PERIODOS,
  type PeriodoId,
  periodo,
  resumenPeriodo,
  SEMANAS_DEL_PERIODO,
  seriesPorGrupo,
  seriesPorZonaEspalda,
  sesionesDelDia,
  textoSeries,
} from "../../domain/evolucion";
import type { EjercicioPropio, Pausa, Plan, Serie, Sesion, Unidad, VersionRutina } from "../../domain/tipos";
import { BarraVacia } from "../../ui/BarraVacia";
import { lista } from "../estilos";
import { ConstanciaAncha } from "./Constancia";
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

/** `semana`: la tarjeta "Tu semana" ya dibujada (DES-D4-36); va debajo de la constancia y antes de las series por grupo. */
export function ResumenEvolucion({ datos, semana = null }: { datos: DatosResumen; semana?: ReactNode }) {
  const [id, setId] = useState<PeriodoId>(leerPeriodo);
  const [tabla, setTabla] = useState(false);
  const { sesiones, series, planes, pausas, versiones, unidad, ahoraEf } = datos;
  const p = useMemo(() => periodo(ahoraEf, id), [ahoraEf, id]);
  const calculo = useMemo(
    () => ({
      resumen: resumenPeriodo({ sesiones, series, planes, pausas }, p),
      grupos: seriesPorGrupo(series, p),
      espalda: seriesPorZonaEspalda(series, p),
    }),
    [sesiones, series, planes, pausas, p],
  );
  // El mapa de constancia ocupa todo el ancho y se mueve en el tiempo; el total y la raya de abajo son del período (REQ-F10-08).
  const calcular = useCallback(
    (semanas: number, atras: number) => constancia(sesiones, ahoraEf, semanas, pausas, atras),
    [sesiones, ahoraEf, pausas],
  );
  const diasDelPeriodo = useMemo(
    () => constancia(sesiones, ahoraEf, SEMANAS_DEL_PERIODO[id], pausas).diasEntrenados,
    [sesiones, ahoraEf, id, pausas],
  );
  const elegir = (nuevo: PeriodoId) => {
    setId(nuevo);
    guardarPeriodo(nuevo);
  };
  const { resumen, grupos, espalda } = calculo;
  const nombrePeriodo = PERIODOS.find((x) => x.id === id)?.nombre ?? "";
  const maximo = Math.max(1, ...grupos.map((g) => g.series));
  // La constancia y las cifras del período van en una misma tarjeta (TASK-D4-61).
  const constanciaEl = sesiones.some((x) => x.estado === "completa") ? (
    <ConstanciaAncha
      key={id}
      calcular={calcular}
      total={{ dias: diasDelPeriodo, semanas: SEMANAS_DEL_PERIODO[id] }}
      desdePeriodo={p.desde}
      sesionesDelDia={(dia) => sesionesDelDia(sesiones, series, dia, versiones, unidad)}
      propios={datos.propios}
    />
  ) : null;

  return (
    <section className="evolucion-resumen" aria-label="Resumen de tu entrenamiento">
      <fieldset className="evolucion-periodos">
        <legend className="evolucion-selector-rotulo">Resumen y constancia</legend>
        {PERIODOS.map((x) => (
          <button key={x.id} type="button" aria-pressed={id === x.id} onClick={() => elegir(x.id)}>
            {x.nombre}
          </button>
        ))}
      </fieldset>
      {sesiones.length === 0 ? (
        <>
          {constanciaEl}
          <div>
            <p>
              <strong>Todavía no entrenaste.</strong>
            </p>
            <BarraVacia />
            {semana}
          </div>
        </>
      ) : (
        <>
          <div className="tarjeta evolucion-tarjeta">
            {constanciaEl}
            <div aria-live="polite">
              {resumen.sesiones === 0 && <p>No hay sesiones en este período. Cuando entrenes, aparecen acá.</p>}
              <dl className="datos-grandes evolucion-cifras">
                {resumen.sesiones > 0 && (
                  <div>
                    <dt>Sesiones de fuerza</dt>
                    <dd>{resumen.sesiones}</dd>
                  </div>
                )}
                {resumen.semanas !== null && (
                  <div>
                    <dt>Semanas cumplidas</dt>
                    <dd>
                      {resumen.semanas.cumplidas} <span className="datos-grandes-de">de {resumen.semanas.total}</span>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {semana}

          <section aria-label="Series por grupo muscular">
            <h2>Series por grupo</h2>
            {grupos.length === 0 ? (
              <p>Todavía no hay series en este período.</p>
            ) : (
              <>
                <p>El secundario cuenta media serie.</p>
                <MapaCuerpo grupos={grupos} espalda={espalda} />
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
                  <button
                    type="button"
                    className="alternar-vista"
                    aria-pressed={tabla}
                    onClick={() => setTabla((t) => !t)}
                  >
                    {tabla ? "Ver barras" : "Ver como tabla"}
                  </button>
                </p>
              </>
            )}
          </section>
        </>
      )}
    </section>
  );
}
