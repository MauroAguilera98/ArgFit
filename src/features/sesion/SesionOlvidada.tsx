// REQ-F5-14 · TST-F5-029 · TST-F5-030 · TASK-D2-03
// Cargar una sesión de otro día (DES-F5-03): fecha de hasta 7 días atrás, nunca futura, y la duración si quiere.
// La regla del rango vive en `data/sesiones.ts`; acá solo se pide y se muestra.
import { useRef, useState } from "react";
import { validarFechaOlvidada } from "../../data/sesiones";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, campo, pantalla } from "../estilos";

export type DatosOlvidada = { fecha: string; duracionMin: number | null };

type Props = {
  /** Día lógico de hoy (`AAAA-MM-DD`); con él se calcula el rango válido. */
  hoy: string;
  alCargar: (datos: DatosOlvidada) => Promise<void>;
  alCancelar?: (() => void) | undefined;
};

/** Un instante de ese día lógico, para reusar la regla de `validarFechaOlvidada` sin duplicarla. */
const mediodiaDe = (dia: string): number => {
  const [a, m, d] = dia.split("-").map(Number) as [number, number, number];
  return new Date(a, m - 1, d, 12).getTime();
};

export function SesionOlvidada({ hoy, alCargar, alCancelar }: Props) {
  const [fecha, setFecha] = useState("");
  const [duracion, setDuracion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  const ocupado = useRef(false);

  async function cargar() {
    if (ocupado.current) return; // un doble toque no carga dos veces
    const valida = validarFechaOlvidada(fecha, mediodiaDe(hoy));
    if (!valida.ok) {
      setError(`Elegí una fecha entre el ${valida.desde} y el ${valida.hasta}.`);
      return;
    }
    const texto = duracion.trim();
    const minutos = texto === "" ? null : Number(texto);
    if (minutos !== null && (!/^\d+$/.test(texto) || minutos < 1 || minutos > 1440)) {
      setError("La duración va de 1 a 1440 minutos.");
      return;
    }
    setError(null);
    setFallo(false);
    ocupado.current = true;
    try {
      await alCargar({ fecha, duracionMin: minutos });
    } catch {
      // Sin detalle del error (DES-D1-05): solo el aviso genérico.
      setFallo(true);
    } finally {
      ocupado.current = false;
    }
  }

  return (
    <main style={pantalla}>
      <h1>Cargar una sesión de otro día</h1>
      <p>Podés cargar una sesión de hasta 7 días atrás. Cuenta como si la hubieras hecho ese día.</p>
      <p>
        <label>
          Fecha de la sesión
          <br />
          <input
            type="date"
            style={campo}
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            aria-invalid={error !== null}
          />
        </label>
      </p>
      <p>
        <label>
          Duración en minutos (opcional, 60 si la dejás vacía)
          <br />
          <input
            type="text"
            inputMode="numeric"
            style={campo}
            value={duracion}
            onChange={(e) => setDuracion(e.target.value)}
          />
        </label>
      </p>
      {error !== null && <p role="alert">{error}</p>}
      {fallo && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
      <p>
        <button type="button" style={boton} onClick={() => void cargar()}>
          Cargar sesión
        </button>{" "}
        {alCancelar !== undefined && (
          <button type="button" style={boton} onClick={alCancelar}>
            Cancelar
          </button>
        )}
      </p>
    </main>
  );
}
