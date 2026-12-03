// REQ-F9-03 · TST-F9-007 · TST-F9-008 · TASK-D2-05
// Borrar todo (DES-D2-04): primero ofrece exportar; después un aviso y escribir la palabra "BORRAR". Dos pasos: con otra
// palabra o cancelando no se borra nada. El borrado en sí lo hace `data/borrar.ts`.
import { useRef, useState } from "react";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, campo, pantalla } from "../estilos";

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
      <section style={pantalla} aria-labelledby="borrar-titulo">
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
        <p>
          <button type="button" style={boton} onClick={() => setPaso(2)}>
            Seguir
          </button>{" "}
          <button type="button" style={boton} onClick={alCancelar}>
            Cancelar
          </button>
        </p>
      </section>
    );
  }
  return (
    <section style={pantalla} aria-labelledby="borrar-titulo">
      <h2 id="borrar-titulo">Escribí {PALABRA_BORRAR} para confirmar</h2>
      <p>
        <label>
          Palabra de confirmación
          <br />
          <input
            type="text"
            style={campo}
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
      <p>
        <button
          className="peligro"
          type="button"
          style={boton}
          disabled={palabra !== PALABRA_BORRAR}
          onClick={() => void borrar()}
        >
          Borrar todo
        </button>{" "}
        <button type="button" style={boton} onClick={alCancelar}>
          Cancelar
        </button>
      </p>
    </section>
  );
}
