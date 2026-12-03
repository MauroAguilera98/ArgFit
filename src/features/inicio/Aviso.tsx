// REQ-F1-01 · REQ-F1-12 · TST-F1-001 · TST-F1-002 · TST-F1-003 · TST-F1-031 · TASK-F1-01
// Pantalla del aviso de salud (DES-F1-01): un solo botón "Acepto", sin "más tarde", y el enlace a los términos.
import { useState } from "react";
import { Link } from "wouter";
import { AVISO } from "../../catalogo/aviso";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, lista, pantalla } from "../estilos";

type Props = {
  alAceptar: () => void | Promise<void>;
  /** D39: exportar y borrar los datos se pueden hacer sin aceptar el aviso. Se muestran solo si la app los provee. */
  alExportar?: (() => void) | undefined;
  alBorrar?: (() => void) | undefined;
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

export function Aviso({ alAceptar, alExportar, alBorrar }: Props) {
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
        <Link href="/terminos" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Términos y privacidad
        </Link>
      </p>
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <button className="primario" type="button" style={boton} onClick={() => void aceptar()}>
        {AVISO.boton}
      </button>
      {(alExportar !== undefined || alBorrar !== undefined) && (
        <ul style={{ ...lista, marginTop: 16 }}>
          {alExportar !== undefined && (
            <li>
              <button type="button" style={boton} onClick={alExportar}>
                Exportar mis datos
              </button>
            </li>
          )}
          {alBorrar !== undefined && (
            <li>
              <button className="peligro" type="button" style={boton} onClick={alBorrar}>
                Borrar todo
              </button>
            </li>
          )}
        </ul>
      )}
    </main>
  );
}
