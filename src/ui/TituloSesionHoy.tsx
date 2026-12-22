// REQ-F4-18 · TST-F4-166 · TASK-D4-87 · DES-D4-30
// Título de la sesión de hoy, en la tarjeta del Plan y en la vista previa de la sesión: "Sesión de hoy" a la izquierda y el
// nombre de la rutina en la punta derecha, en el mismo renglón. Los dos puntos quedan solo para el lector de pantalla.

type Props = { como: "h1" | "h2"; nombre: string; id?: string };

export function TituloSesionHoy({ como: Titulo, nombre, id }: Props) {
  return (
    <Titulo id={id} className="titulo-sesion-hoy">
      <span className="titulo-sesion-rotulo">
        Sesión de hoy<span className="solo-lector">:</span>
      </span>{" "}
      <span className="titulo-sesion-nombre">{nombre}</span>
    </Titulo>
  );
}
