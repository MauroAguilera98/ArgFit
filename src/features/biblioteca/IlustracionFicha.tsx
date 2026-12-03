// REQ-F2-10 · TST-F2-021 · TASK-D4-06 · DES-D4-06
// La ilustración de la ficha en su propio chunk (PAR-72): ni las poses ni el motor cuentan para el JS inicial (PAR-62).
// El service worker lo guarda con el resto, así que se ve sin conexión (REQ-F2-08).
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { IlustracionEjercicio } from "../../ui/figura/Figura";

export default function IlustracionFicha({ id, nombre }: { id: string; nombre: string }) {
  const ilustracion = ilustracionDe(id);
  return ilustracion === undefined ? null : <IlustracionEjercicio nombre={nombre} ilustracion={ilustracion} />;
}
