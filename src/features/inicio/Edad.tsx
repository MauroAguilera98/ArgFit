// REQ-F1-02 · TST-F1-004 · TST-F1-005 · TST-F1-006 · TASK-F1-01
// Pregunta de edad (DES-F1-01): entero de 18 a 100. Con menos de 18 explica que la app es para mayores y deja corregir;
// no se guarda nada.
import { useRef, useState } from "react";
import { MENSAJE_EDAD, MENSAJE_ERROR_GUARDAR, validarEdad } from "../../domain/puedeEntrenar";
import { boton, campo, pantalla } from "../estilos";

type Props = { alGuardar: (edad: number) => void | Promise<void> };

export function Edad({ alGuardar }: Props) {
  const [texto, setTexto] = useState("");
  const [error, setError] = useState(false);
  const [menor, setMenor] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function seguir() {
    if (guardando) return;
    const r = validarEdad(texto);
    setError(r.tipo === "invalida");
    setMenor(r.tipo === "menor");
    if (r.tipo === "invalida") return void ref.current?.focus();
    if (r.tipo !== "ok") return;
    setGuardando(true);
    setFallo(false);
    try {
      await alGuardar(r.edad);
    } catch {
      // Sin la edad ni el detalle del error (DES-D1-05): solo el aviso genérico.
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }

  if (menor) {
    return (
      <main style={pantalla}>
        <h1>ArgFit es solo para mayores de edad</h1>
        <p>
          La app es para personas de 18 años o más, así que no podemos seguir. Si escribiste mal la edad, corregila.
        </p>
        <button
          type="button"
          style={boton}
          onClick={() => {
            setMenor(false);
            setTexto("");
          }}
        >
          Corregir la edad
        </button>
      </main>
    );
  }
  return (
    <main style={pantalla}>
      <h1>¿Cuántos años tenés?</h1>
      <label style={{ display: "grid", gap: 4 }}>
        Tu edad
        <input
          ref={ref}
          style={campo}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={texto}
          aria-invalid={error}
          aria-describedby={error ? "error-edad" : undefined}
          onChange={(e) => setTexto(e.target.value)}
        />
      </label>
      {error && (
        <p id="error-edad" role="alert">
          <strong>{MENSAJE_EDAD}</strong>
        </p>
      )}
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <p>
        <button className="primario" type="button" style={boton} onClick={() => void seguir()}>
          Seguir
        </button>
      </p>
    </main>
  );
}
