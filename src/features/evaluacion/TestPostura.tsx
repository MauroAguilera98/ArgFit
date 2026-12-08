// REQ-F3-02 · REQ-F3-05 · REQ-F3-07 · TST-F3-004 · TST-F3-005 · TST-F3-013 · TASK-F3-01 · TASK-D4-10 · TASK-F3-06
// Chequeo de postura (PAR-27): 3 pantallas (sin pelvis, D119) con imagen guía y puntajes de 0 a 3, con el mismo recorrido del test de movilidad.
import { PRUEBAS_POSTURA } from "../../data/tests";
import { type PropsRecorrido, Recorrido } from "./TestMovilidad";

type Props = Omit<PropsRecorrido, "titulo" | "tipo" | "pruebas">;

export function TestPostura(props: Props) {
  return <Recorrido {...props} titulo="Chequeo de postura" tipo="postura" pruebas={PRUEBAS_POSTURA} />;
}
