// REQ-F9-03 · TST-F9-007 · TST-F9-008 · TASK-D2-05 · DES-D4-44 · TASK-D4-62
// Borrar todo (DES-D2-04): primero ofrece exportar; después un aviso y escribir la palabra "BORRAR". Dos pasos: con otra
// palabra o cancelando no se borra nada. El borrado en sí lo hace `data/borrar.ts`. Los dos pasos van dentro de la tarjeta
// roja de la zona de peligro (DES-D4-44): solo cambia dónde se dibujan, no los pasos ni lo que piden.
import { useRef, useState } from "react";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, pantalla } from "../estilos";

export const PALABRA_BORRAR = "BORRAR";

type Props = {
  /** Ofrece exportar antes de borrar (REQ-F9-03). */
  alExportar?: (() => void) | undefined;
  alBorrar: () => Promise<void>;
  alCancelar: () => void;
};

export function BorrarTodo({ alExportar, alBorrar, alCancelar }: Props) {
  const [paso, setPaso] = useState<1 | 2>(1);
  const [palabra, setPalabra] = useState("");
  const [fallo, setFallo] = useState<"generico" | "bloqueado" | null>(null);
  const ocupado = useRef(false);

  async function borrar() {
    if (palabra !== PALABRA_BORRAR || ocupado.current) return;
    ocupado.current = true;
    setFallo(null);
    try {
      await alBorrar();
    } catch (e) {
      // Sin detalle del error (DES-D1-05): solo el aviso genérico, o que hay que cerrar la otra pestaña.
      setFallo((e as { codigo?: unknown }).codigo === "ARGFIT-D2-BLOQUEADA" ? "bloqueado" : "generico");
    } finally {
      ocupado.current = false;
    }
  }

  if (paso === 1) {
    return (
      <div style={pantalla}>
        <section className="tarjeta mis-datos-tarjeta mis-datos-peligro borrar-todo" aria-labelledby="borrar-titulo">
          <h2 id="borrar-titulo">Borrar todos mis datos</h2>
          <p>
            Se borran de este dispositivo tu perfil, tus sesiones, tus series y todo lo que guardaste. No se puede
            deshacer.
          </p>
          {alExportar !== undefined && (
            <p>
              <button type="button" style={boton} onClick={alExportar}>
                Exportar antes de borrar
              </button>
            </p>
          )}
          {/* El que avanza hacia el borrado va con el estilo destructivo; "Cancelar", secundario. Mismo orden. */}
          <div className="fila-botones">
            <button className="peligro" type="button" style={boton} onClick={() => setPaso(2)}>
              Seguir
            </button>
            <button type="button" style={boton} onClick={alCancelar}>
              Cancelar
            </button>
          </div>
        </section>
      </div>
    );
  }
  return (
    <div style={pantalla}>
      <section className="tarjeta mis-datos-tarjeta mis-datos-peligro borrar-todo" aria-labelledby="borrar-titulo">
        <h2 id="borrar-titulo">Escribí {PALABRA_BORRAR} para confirmar</h2>
        <p>
          <label>
            Palabra de confirmación
            <br />
            {/* Ocupa el ancho de los botones de abajo (DES-D4-44). */}
            <input
              type="text"
              className="borrar-palabra"
              value={palabra}
              autoComplete="off"
              autoCapitalize="characters"
              onChange={(e) => setPalabra(e.target.value)}
            />
          </label>
        </p>
        {fallo === "generico" && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
        {fallo === "bloqueado" && (
          <p role="alert">Hay otra pestaña de ArgFit abierta que no se cierra. Cerrala y probá de nuevo.</p>
        )}
        <div className="fila-botones">
          <button
            className="peligro"
            type="button"
            style={boton}
            disabled={palabra !== PALABRA_BORRAR}
            onClick={() => void borrar()}
          >
            Borrar todo
          </button>
          <button type="button" style={boton} onClick={alCancelar}>
            Cancelar
          </button>
        </div>
      </section>
    </div>
  );
}
