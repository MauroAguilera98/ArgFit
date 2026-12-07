// REQ-F2-11 · REQ-F2-10 · REQ-F2-13 · REQ-F2-14 · TST-F2-024 · TST-F2-025 · TST-F2-032 · TST-F2-035 · TASK-D4-21 · TASK-D4-25 · TASK-D4-27 · DES-D4-11 · DES-D4-26 · DES-D4-27
// La imagen de una tarjeta de la biblioteca, en su propio chunk como la de la ficha (PAR-62): la ilustración de fuente abierta
// si el ejercicio la tiene (D98, una posición quieta; incluida o descargada aparte, D100), si no la propia, o un espacio limpio con la inicial del tipo. Es decorativa: el nombre ya
// está en la tarjeta.
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { IlustracionEjercicio } from "../../ui/figura/Figura";
import { useIlustracionAparte } from "./descargaIlustraciones";
import { Dibujo } from "./IlustracionAbierta";

export default function IlustracionTarjeta({ id, nombre, tipo }: { id: string; nombre: string; tipo: string }) {
  const incluida = ilustracionAbiertaDe(id);
  const aparte = useIlustracionAparte(incluida === undefined ? id : undefined);
  const abierta = incluida ?? aparte;
  const ilustracion = ilustracionDe(id);
  return (
    <div className="tarjeta-imagen" aria-hidden="true">
      {abierta !== undefined ? (
        <Dibujo url={abierta.inicio} clase="abierta-tarjeta" />
      ) : ilustracion === undefined ? (
        <span className="imagen-vacia">{tipo.charAt(0).toUpperCase()}</span>
      ) : (
        <IlustracionEjercicio nombre={nombre} ilustracion={ilustracion} />
      )}
    </div>
  );
}
