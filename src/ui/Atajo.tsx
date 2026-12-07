// REQ-F4-24 · TST-F4-076 · TST-F4-088 · TASK-F4-14 · DES-D4-14
// Tarjeta-botón de atajo (D71): ícono, título y una línea que explica adónde lleva; enlace de 44 px o más.
import { type ReactNode, useId } from "react";
import { Link } from "wouter";
import { IconoFlechaDerecha } from "./Iconos";

export function Atajo({
  href,
  icono,
  titulo,
  texto,
}: {
  href: string;
  icono: ReactNode;
  titulo: string;
  texto: string;
}) {
  const idTexto = useId();
  const idTitulo = useId();
  return (
    <Link href={href} className="atajo" aria-labelledby={idTitulo} aria-describedby={idTexto}>
      <span className="atajo-icono">{icono}</span>
      <span className="atajo-texto">
        <strong id={idTitulo}>{titulo}</strong>
        <small id={idTexto}>{texto}</small>
      </span>
      <span className="atajo-flecha">
        <IconoFlechaDerecha />
      </span>
    </Link>
  );
}
