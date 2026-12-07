// REQ-F5-11 · REQ-F5-16 · TST-F5-023 · TST-F5-024 · TST-F5-049 · TST-F5-050 · TASK-F5-02 · TASK-F5-09
// Movilidad, postura, calentamiento y cierre (DES-F5-02): un ejercicio por vez con "Listo" y "Pasar" (D86), y la lista
// completa con una marca de hecho por ejercicio (1 toque), guardada en la sesión. Queda completa si se marcan todos.
import { useRef, useState } from "react";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { Sesion } from "../../domain/tipos";
import { boton, lista, pantalla } from "../estilos";
import { PasoAPaso } from "./PasoAPaso";
import type { DatosResumen } from "./Resumen";
import { Resumen } from "./Resumen";

export type PasoLista = { clave: string; ejercicioId: string; nombre: string; segundos: number };

/** Hechos sobre el total; completa solo si se marcaron todos (REQ-F5-11). */
export function resumirMarcas(pasos: readonly Pick<PasoLista, "clave">[], marcas: readonly string[]) {
  const hechas = pasos.filter((p) => marcas.includes(p.clave)).length;
  return { hechas, planificadas: pasos.length, completa: pasos.length > 0 && hechas === pasos.length };
}

type PropsLista = {
  titulo: string;
  pasos: readonly PasoLista[];
  marcas: readonly string[];
  soloLectura: boolean;
  alMarcar: (clave: string) => void;
};

/** La lista con una marca por ejercicio. También la usan el calentamiento y el cierre de la sesión de fuerza. */
export function ListaMarcable({ titulo, pasos, marcas, soloLectura, alMarcar }: PropsLista) {
  return (
    <section aria-label={titulo}>
      <h2>{titulo}</h2>
      <ul style={lista}>
        {pasos.map((p) => {
          const hecho = marcas.includes(p.clave);
          return (
            <li key={p.clave} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                style={boton}
                aria-pressed={hecho}
                aria-label={`${hecho ? "Desmarcar" : "Marcar como hecho"}: ${p.nombre}`}
                disabled={soloLectura}
                onClick={() => alMarcar(p.clave)}
              >
                {hecho ? "✓" : "○"}
              </button>
              <span>
                {p.nombre} · {p.segundos} s
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export type ServiciosMovilidad = {
  marcar: (marcas: string[]) => Promise<void>;
  terminar: () => Promise<DatosResumen>;
};

type Props = {
  sesion: Sesion;
  titulo: string;
  pasos: readonly PasoLista[];
  duena: boolean;
  servicios: ServiciosMovilidad;
};

export function Movilidad({ sesion, titulo, pasos, duena, servicios }: Props) {
  const [marcas, setMarcas] = useState<string[]>(sesion.marcasHecho);
  const [resumen, setResumen] = useState<DatosResumen | null>(null);
  const [fallo, setFallo] = useState(false);
  const { hechas, planificadas } = resumirMarcas(pasos, marcas);

  // La lista vigente va en una referencia: dos toques seguidos parten de lo último tocado, no de lo último dibujado.
  const vigentes = useRef<string[]>(sesion.marcasHecho);
  async function alternar(clave: string) {
    const antes = vigentes.current;
    const nuevas = antes.includes(clave) ? antes.filter((m) => m !== clave) : [...antes, clave];
    vigentes.current = nuevas;
    setMarcas(nuevas);
    setFallo(false);
    try {
      await servicios.marcar(nuevas);
    } catch {
      vigentes.current = antes;
      setMarcas(antes);
      setFallo(true);
    }
  }

  async function terminar() {
    setFallo(false);
    try {
      setResumen(await servicios.terminar());
    } catch {
      setFallo(true);
    }
  }

  if (resumen !== null) return <Resumen datos={resumen} />;
  return (
    <main style={pantalla}>
      <h1>{titulo}</h1>
      <p role="status">
        Hechos: {hechas} de {planificadas}
      </p>
      <PasoAPaso
        titulo="Ejercicios"
        pasos={pasos}
        marcas={marcas}
        soloLectura={!duena}
        alMarcar={(c) => void alternar(c)}
      />
      {fallo && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
      <p>
        <button
          className="primario"
          type="button"
          style={{ ...boton, width: "100%" }}
          disabled={!duena}
          onClick={() => void terminar()}
        >
          Terminar
        </button>
      </p>
    </main>
  );
}
