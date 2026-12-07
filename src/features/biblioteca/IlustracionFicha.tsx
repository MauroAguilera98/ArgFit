// REQ-F2-10 · REQ-F2-13 · REQ-F2-14 · TST-F2-021 · TST-F2-032 · TST-F2-035 · TST-F2-036 · TASK-D4-06 · TASK-D4-25 · TASK-D4-27 · DES-D4-06 · DES-D4-26 · DES-D4-27
// La ilustración de la ficha en su propio chunk (PAR-72): ni las poses ni el motor cuentan para el JS inicial (PAR-62).
// El service worker lo guarda con el resto, así que se ve sin conexión (REQ-F2-08). Si el ejercicio tiene una ilustración de
// fuente abierta (D98) se muestra esa; si no, la descargada aparte si la persona ya la bajó (D100); si no, la propia.
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { IlustracionEjercicio } from "../../ui/figura/Figura";
import { useIlustracionAparte } from "./descargaIlustraciones";
import { IlustracionAbierta } from "./IlustracionAbierta";

export default function IlustracionFicha({ id, nombre }: { id: string; nombre: string }) {
  const incluida = ilustracionAbiertaDe(id);
  const aparte = useIlustracionAparte(incluida === undefined ? id : undefined);
  const abierta = incluida ?? aparte;
  if (abierta !== undefined) return <IlustracionAbierta nombre={nombre} abierta={abierta} />;
  const ilustracion = ilustracionDe(id);
  return ilustracion === undefined ? null : <IlustracionEjercicio nombre={nombre} ilustracion={ilustracion} />;
}
