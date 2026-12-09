// REQ-F4-34 · TST-F4-121 · TST-F4-122 · TST-F4-123 · TST-F4-124 · TASK-F4-27
// El nombre de un ejercicio del creador como botón que despliega solo su ilustración (DES-F4-14), para reconocerlo sin salir
// del creador. Lo usan el panel para añadir y cada ejercicio del día. Cerrado no deja nada en el DOM: la ilustración va en
// su propio chunk (PAR-62) y no se baja hasta abrir. Un ejercicio propio no tiene ilustración: su nombre queda como texto.
import { lazy, type ReactNode, Suspense, useId } from "react";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { IconoChevronAbajo } from "../../ui/Iconos";

// El mismo chunk que la ficha de la biblioteca y la referencia de la sesión.
const IlustracionFicha = lazy(() => import("../biblioteca/IlustracionFicha"));

type Props = {
  id: string;
  nombre: string;
  abierta: boolean;
  alAlternar: () => void;
  /** A la derecha del nombre, arriba (el grupo muscular en el día, "Añadir" en el panel). */
  lateral?: ReactNode;
  /** Debajo del nombre, a la izquierda (grupo y avisos del resultado del panel). */
  children?: ReactNode;
};

export function ImagenEjercicio({ id, nombre, abierta, alAlternar, lateral, children }: Props) {
  const idRegion = useId();
  const conImagen = ejercicioPorId(id) !== undefined;
  return (
    <div className="imagen-ejercicio">
      {conImagen ? (
        <button
          type="button"
          className="imagen-ejercicio-nombre"
          aria-expanded={abierta}
          aria-controls={abierta ? idRegion : undefined}
          onClick={alAlternar}
        >
          <span>{nombre}</span>
          <IconoChevronAbajo />
        </button>
      ) : (
        <strong className="imagen-ejercicio-texto">{nombre}</strong>
      )}
      {lateral !== undefined && <div className="imagen-ejercicio-lateral">{lateral}</div>}
      {children !== undefined && <div className="imagen-ejercicio-detalle">{children}</div>}
      {conImagen && abierta && (
        <section id={idRegion} aria-label={`Ilustración de ${nombre}`} className="imagen-ejercicio-region">
          <Suspense fallback={null}>
            <IlustracionFicha id={id} nombre={nombre} />
          </Suspense>
        </section>
      )}
    </div>
  );
}
