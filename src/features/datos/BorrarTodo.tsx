// REQ-F9-03 · TST-F9-007 · TST-F9-008 · TASK-D2-05 · DES-D4-44 · TASK-D4-62 · REQ-F1-15 · TST-F1-041 · TASK-D4-74
// Borrar todo (DES-D2-04): primero ofrece exportar; después un aviso y escribir la palabra "BORRAR". Dos pasos: con otra
// palabra o cancelando no se borra nada. El borrado en sí lo hace `data/borrar.ts`. Los dos pasos van dentro de la tarjeta
// roja de la zona de peligro (DES-D4-44): solo cambia dónde se dibujan, no los pasos ni lo que piden. Cada paso es una
// pantalla con su `h1` dentro de `main` (DES-D4-50): al pasar al paso 2 el foco va a su título (REQ-F1-15).
import { useEffect, useRef, useState } from "react";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, pantalla } from "../estilos";

export const PALABRA_BORRAR = "BORRAR";

/** Al lado de "Borrar todo" mientras la palabra no está completa (DES-D4-50, PV-16). [SUPUESTO] texto. */
export const MOTIVO_BORRAR_APAGADO = "Escribí la palabra para habilitar el botón.";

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
  const titulo2 = useRef<HTMLHeadingElement>(null);
  const habilitado = palabra === PALABRA_BORRAR;

  // Al pasar al paso 2 el foco va a su título, así el lector anuncia la pantalla nueva (no cambia la ruta).
  useEffect(() => {
    if (paso === 2) titulo2.current?.focus();
  }, [paso]);

  async function borrar() {
    // Sin la palabra completa no se hace nada, aunque el clic llegue.
    if (!habilitado || ocupado.current) return;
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
      <main style={pantalla}>
        <section className="tarjeta mis-datos-tarjeta mis-datos-peligro borrar-todo" aria-labelledby="borrar-titulo">
          <h1 id="borrar-titulo">Borrar todos mis datos</h1>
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
      </main>
    );
  }
  return (
    <main style={pantalla}>
      <section className="tarjeta mis-datos-tarjeta mis-datos-peligro borrar-todo" aria-labelledby="borrar-titulo">
        <h1 id="borrar-titulo" ref={titulo2} tabIndex={-1}>
          Escribí {PALABRA_BORRAR} para confirmar
        </h1>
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
              aria-invalid={fallo !== null || undefined}
              aria-describedby={fallo !== null ? "borrar-error" : undefined}
              onChange={(e) => setPalabra(e.target.value)}
            />
          </label>
        </p>
        {fallo === "generico" && (
          <p role="alert" id="borrar-error">
            {MENSAJE_ERROR_GUARDAR}
          </p>
        )}
        {fallo === "bloqueado" && (
          <p role="alert" id="borrar-error">
            Hay otra pestaña de ArgFit abierta que no se cierra. Cerrala y probá de nuevo.
          </p>
        )}
        <div className="fila-botones">
          {/* PV-16 (DES-D4-50): apagado a la vista, con el motivo al lado. Sigue con `disabled` (TST-F9-008 en
              data/borrar.test.ts lo fija) y además `borrar` ignora el clic sin la palabra completa. */}
          <button
            className="peligro boton-apagado"
            type="button"
            style={boton}
            disabled={!habilitado}
            aria-disabled={habilitado ? undefined : "true"}
            aria-describedby={habilitado ? undefined : "motivo-borrar"}
            onClick={() => void borrar()}
          >
            Borrar todo
          </button>
          <button type="button" style={boton} onClick={alCancelar}>
            Cancelar
          </button>
        </div>
        {!habilitado && (
          <p id="motivo-borrar" className="descarga-motivo">
            {MOTIVO_BORRAR_APAGADO}
          </p>
        )}
      </section>
    </main>
  );
}
