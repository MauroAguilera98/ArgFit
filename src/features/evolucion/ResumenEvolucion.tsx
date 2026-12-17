// REQ-F10-07 · TST-F10-013 · TASK-D4-51 · TASK-D4-53 · DES-D4-36 · TASK-D4-61 · TASK-D4-79 · DES-D4-54
// REQ-F10-08 · REQ-F10-10 · TST-F10-015 · TST-F10-016 · TST-F10-019 · TST-F10-020 · TASK-F10-09 · DES-F10-03
// REQ-F10-14 · TST-F10-030 · TST-F10-031 · TASK-F10-08 · DES-F10-07 · TASK-D4-48
// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · DES-F10-05
// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// REQ-F10-15 · TST-F10-034 · TASK-F10-12 · DES-F10-08
// REQ-F10-16 · TST-F10-036 · TST-F10-037 · TASK-F10-13 · DES-F10-09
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
  seriesPorMusculo,
  seriesPorZona,
  sesionesDelDia,
  todosLosMusculos,
} from "../../domain/evolucion";
import type { ZonaCuerpo } from "../../domain/gruposMusculares";
import type { EjercicioPropio, Pausa, Plan, Serie, Sesion, Unidad, VersionRutina } from "../../domain/tipos";
import { BarraVacia } from "../../ui/BarraVacia";
import { ConstanciaAncha } from "./Constancia";
import { ListaMusculos } from "./ListaMusculos";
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

/** `semana`: la tarjeta "Tu semana" ya dibujada (DES-D4-36); va debajo de la constancia y antes de las series por músculo. */
export function ResumenEvolucion({ datos, semana = null }: { datos: DatosResumen; semana?: ReactNode }) {
  const [id, setId] = useState<PeriodoId>(leerPeriodo);
  // El músculo elegido en la figura o en la lista (REQ-F10-16): solo de la pantalla, se suelta al cambiar de período.
  const [elegida, setElegida] = useState<ZonaCuerpo | null>(null);
  const { sesiones, series, planes, pausas, versiones, unidad, ahoraEf } = datos;
  const p = useMemo(() => periodo(ahoraEf, id), [ahoraEf, id]);
  const calculo = useMemo(
    () => ({
      resumen: resumenPeriodo({ sesiones, series, planes, pausas }, p),
      grupos: seriesPorGrupo(series, p),
      zonas: seriesPorZona(series, p),
      musculos: todosLosMusculos(seriesPorMusculo(series, p)),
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
    setElegida(null);
    guardarPeriodo(nuevo);
  };
  const { resumen, grupos, zonas, musculos } = calculo;
  // La constancia y las cifras del período van en una misma tarjeta (TASK-D4-61).
  // La figura y la lista van siempre, también sin series (pedido de Mauro, 2026-12-12): todos los músculos, en gris
  // los que no tienen, para ver su nombre y ubicarlos.
  const musculosEl = (
    <section aria-label="Series por músculo">
      <h2>Series por músculo</h2>
      {grupos.length === 0 && <p>Todavía no hay series en este período.</p>}
      <MapaCuerpo grupos={grupos} zonas={zonas} elegida={elegida} onElegir={setElegida} />
      <ListaMusculos key={id} filas={musculos} elegida={elegida} onElegir={setElegida} />
    </section>
  );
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
        {/* DES-D4-54: sin rótulo a la vista; "Tu constancia" ya dice qué cambia. El nombre queda para el lector de pantalla. */}
        <legend className="solo-lector">Período del resumen</legend>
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
          {musculosEl}
        </>
      ) : (
        <>
          <div className="tarjeta evolucion-tarjeta">
            {constanciaEl}
            <div aria-live="polite">
              {resumen.sesiones === 0 && <p>No hay sesiones en este período. Cuando entrenes, aparecen acá.</p>}
              <dl className="datos-grandes evolucion-cifras">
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

          {musculosEl}
        </>
      )}
    </section>
  );
}
