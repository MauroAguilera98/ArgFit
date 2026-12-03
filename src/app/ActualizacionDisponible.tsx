// REQ-F5-06 · TST-F5-012 · TASK-D1-02 · TASK-D4-23

type Props = {
  /** Hay una versión nueva esperando (la avisa el service worker). */
  hayVersionNueva: boolean;
  /** Hay una sesión en curso: una actualización no puede cortar una serie a medio guardar (P3). */
  sesionEnCurso: boolean;
  /** Activa la versión nueva y recarga. */
  aplicar: () => void;
};

// DES-D1-04: "Hay una versión nueva" se aplica al tocar, salvo con una sesión en curso: ahí espera a que termine.
export function ActualizacionDisponible({ hayVersionNueva, sesionEnCurso, aplicar }: Props) {
  if (!hayVersionNueva) return null;
  if (sesionEnCurso) {
    return (
      <div role="status" className="aviso-version">
        <p>Hay una versión nueva. Se podrá aplicar cuando termines la sesión.</p>
      </div>
    );
  }
  return (
    <div role="status" className="aviso-version">
      <p>Hay una versión nueva.</p>
      <button type="button" className="primario" onClick={aplicar}>
        Actualizar
      </button>
    </div>
  );
}
