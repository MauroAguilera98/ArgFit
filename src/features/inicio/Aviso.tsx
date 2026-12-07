// REQ-F1-01 · REQ-F1-12 · TST-F1-001 · TST-F1-002 · TST-F1-003 · TST-F1-031 · TASK-F1-01 · TST-F1-043 · TST-F1-044 · TASK-F1-05 · DES-D4-16
// Pantalla del aviso de salud (DES-F1-01, DES-D4-16): un solo botón "Acepto", sin "más tarde", el enlace a los términos
// y el enlace a Mis datos, que se abre sin aceptar el aviso (D39): exportar y borrar viven ahí, no en el aviso.
import { useState } from "react";
import { Link } from "wouter";
import { AVISO } from "../../catalogo/aviso";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, pantalla } from "../estilos";

type Props = {
  alAceptar: () => void | Promise<void>;
};

/** Pone en negrita la primera oración de un punto ("Si algo te duele, pará."). */
function conNegrita(texto: string) {
  const i = texto.indexOf(".");
  if (!texto.startsWith("Si algo te duele") || i < 0) return texto;
  return (
    <>
      <strong>{texto.slice(0, i + 1)}</strong>
      {texto.slice(i + 1)}
    </>
  );
}

export function Aviso({ alAceptar }: Props) {
  const [guardando, setGuardando] = useState(false);
  const [fallo, setFallo] = useState(false);
  async function aceptar() {
    if (guardando) return;
    setGuardando(true);
    setFallo(false);
    try {
      await alAceptar();
    } catch {
      // Sin datos ni detalle del error (DES-D1-05): solo el aviso genérico y el botón sigue disponible.
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }
  return (
    <main style={pantalla}>
      <h1>{AVISO.titulo}</h1>
      <p>{AVISO.intro}</p>
      <ul>
        {AVISO.puntos.map((p) => (
          <li key={p}>{conNegrita(p)}</li>
        ))}
      </ul>
      <p>
        <strong>{AVISO.cierre}</strong>
      </p>
      <p>
        <Link href="/terminos" className="aviso-enlace">
          Términos y privacidad
        </Link>
      </p>
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <button className="primario ancho-completo" type="button" style={boton} onClick={() => void aceptar()}>
        {AVISO.boton}
      </button>
      <p className="aviso-mis-datos">
        Podés gestionar tus datos desde{" "}
        <Link href="/mis-datos" className="aviso-enlace">
          Mis datos
        </Link>
      </p>
    </main>
  );
}
