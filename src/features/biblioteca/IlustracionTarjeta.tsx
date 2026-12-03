// REQ-F2-11 · REQ-F2-10 · TST-F2-024 · TST-F2-025 · TASK-D4-21 · DES-D4-11
// La imagen de una tarjeta de la biblioteca, en su propio chunk como la de la ficha (PAR-62): la ilustración propia si el
// ejercicio la tiene, o un espacio limpio con la inicial del tipo. Es decorativa: el nombre ya está en la tarjeta.
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { IlustracionEjercicio } from "../../ui/figura/Figura";

export default function IlustracionTarjeta({ id, nombre, tipo }: { id: string; nombre: string; tipo: string }) {
  const ilustracion = ilustracionDe(id);
  return (
    <div className="tarjeta-imagen" aria-hidden="true">
      {ilustracion === undefined ? (
        <span className="imagen-vacia">{tipo.charAt(0).toUpperCase()}</span>
      ) : (
        <IlustracionEjercicio nombre={nombre} ilustracion={ilustracion} />
      )}
    </div>
  );
}
