// REQ-F6-17 · TST-F6-061 · TST-F6-063 · TASK-D3-13
// Cableado de la semana de descarga (DES-D3-09) con la base: el estado sale de los hechos leídos (`leerHechos`) con las
// reglas de `domain/descarga` y las escrituras van por `data/progreso`. Lo usan el Plan y "Semana y pausas".
import type { ArgFitDb } from "../data/db";
import { cancelarDescarga, empezarDescarga, type Hechos } from "../data/progreso";
import { ahoraEfectiva } from "../data/tests";
import { esSemanaDeDescarga, hayFuerzaEnSemana, ofrecerDescarga } from "../domain/descarga";
import { horaEfectiva, semanaDe } from "../domain/tiempo";
import { Descarga, type EstadoDescarga } from "../features/plan/Descarga";

type Base = { db: ArgFitDb; generacion: number };

/** El estado de la descarga en la semana de `ahora` (hora efectiva). */
export function estadoDescarga(h: Hechos, ahora: number): EstadoDescarga {
  const ahoraEf = horaEfectiva(ahora, h.maxAhora);
  const semana = semanaDe(ahoraEf);
  return {
    enCurso: esSemanaDeDescarga(semana, h.descargas),
    ofrecida: ofrecerDescarga(h.sesiones, h.series, h.pausas, h.descargas, ahoraEf),
    puedeCancelar: !hayFuerzaEnSemana(h.sesiones, semana),
  };
}

export function DescargaConectada({ base, hechos, lugar }: { base: Base; hechos: Hechos; lugar: "plan" | "semana" }) {
  const ahora = Date.now();
  const estado = estadoDescarga(hechos, ahora);
  const semanaVista = semanaDe(horaEfectiva(ahora, hechos.maxAhora));
  // La hora se toma al confirmar: si la semana cambió con la pantalla abierta, no se toca nada (como las pausas).
  return (
    <Descarga
      {...estado}
      lugar={lugar}
      alEmpezar={async () => empezarDescarga(base.db, base.generacion, await ahoraEfectiva(base.db), semanaVista)}
      alCancelar={async () => cancelarDescarga(base.db, base.generacion, await ahoraEfectiva(base.db), semanaVista)}
    />
  );
}
