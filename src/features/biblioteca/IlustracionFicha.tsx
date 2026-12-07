// REQ-F2-10 · REQ-F2-13 · TST-F2-021 · TST-F2-032 · TASK-D4-06 · TASK-D4-25 · DES-D4-06 · DES-D4-26
// La ilustración de la ficha en su propio chunk (PAR-72): ni las poses ni el motor cuentan para el JS inicial (PAR-62).
// El service worker lo guarda con el resto, así que se ve sin conexión (REQ-F2-08). Si el ejercicio tiene una ilustración de
// fuente abierta (D97) se muestra esa; si no, la propia.
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { IlustracionEjercicio } from "../../ui/figura/Figura";
import { IlustracionAbierta } from "./IlustracionAbierta";

export default function IlustracionFicha({ id, nombre }: { id: string; nombre: string }) {
  const abierta = ilustracionAbiertaDe(id);
  if (abierta !== undefined) return <IlustracionAbierta nombre={nombre} abierta={abierta} />;
  const ilustracion = ilustracionDe(id);
  return ilustracion === undefined ? null : <IlustracionEjercicio nombre={nombre} ilustracion={ilustracion} />;
}
