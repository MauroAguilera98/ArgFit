// REQ-F4-38 · TST-F4-154 · TST-F4-155 · TST-F4-156 · TST-F4-157 · DES-F4-07 · TASK-F4-34
// Las preguntas del creador de a una por tarjeta (REQ-F4-38, pedido de Mauro): avance arriba, flechas a los costados y
// deslizar con el dedo. Solo muestra y navega: qué pregunta cada tarjeta y cuándo tiene respuesta lo dice el creador.
import { type ReactNode, type TouchEvent, useEffect, useRef, useState } from "react";
import { IconoFlechaDerecha, IconoFlechaIzquierda } from "../../../ui/Iconos";

export type Tarjeta = {
  id: string;
  /** La pregunta: es la leyenda del grupo, lo que el lector oye al llegar a la tarjeta. */
  pregunta: string;
  /** Sin respuesta no se pasa a la siguiente (ni con la flecha ni deslizando). */
  respondida: boolean;
  className?: string;
  contenido: ReactNode;
};

/** Lo mínimo que tiene que correrse el dedo de costado para cambiar de tarjeta `[SUPUESTO, lo mira Mauro]`. */
export const DESLIZAR_PX = 48;

type Props = {
  tarjetas: readonly Tarjeta[];
  actual: number;
  alIr: (indice: number) => void;
};

export function Preguntas({ tarjetas, actual, alIr }: Props) {
  const tarjeta = tarjetas[actual];
  const hayAnterior = actual > 0;
  const haySiguiente = actual < tarjetas.length - 1 && tarjeta?.respondida === true;
  const inicio = useRef<{ x: number; y: number } | null>(null);
  const grupo = useRef<HTMLFieldSetElement>(null);
  // De qué lado entra la tarjeta nueva: se calcula al cambiar, sin un render de más.
  const [vista, setVista] = useState(actual);
  const [entrada, setEntrada] = useState<
    "" | " preguntas-tarjeta--desde-derecha" | " preguntas-tarjeta--desde-izquierda"
  >("");
  if (vista !== actual) {
    setVista(actual);
    setEntrada(actual > vista ? " preguntas-tarjeta--desde-derecha" : " preguntas-tarjeta--desde-izquierda");
  }
  // Al cambiar de tarjeta (no al abrir el creador), el foco va al grupo nuevo: el lector oye la pregunta.
  const primera = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: el foco se mueve solo cuando cambia la tarjeta a la vista
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    grupo.current?.focus();
  }, [actual]);

  if (tarjeta === undefined) return null;

  const alEmpezar = (ev: TouchEvent) => {
    const t = ev.touches[0];
    inicio.current = ev.touches.length === 1 && t !== undefined ? { x: t.clientX, y: t.clientY } : null;
  };
  const alTerminar = (ev: TouchEvent) => {
    const desde = inicio.current;
    inicio.current = null;
    const t = ev.changedTouches[0];
    if (desde === null || t === undefined) return;
    const dx = t.clientX - desde.x;
    const dy = t.clientY - desde.y;
    // Solo un gesto de costado: el de arriba a abajo es para mover la pantalla.
    if (Math.abs(dx) < DESLIZAR_PX || Math.abs(dx) <= Math.abs(dy)) return;
    if (dx > 0 && hayAnterior) alIr(actual - 1);
    if (dx < 0 && haySiguiente) alIr(actual + 1);
  };

  return (
    <div className="preguntas">
      <div className="preguntas-avance" aria-hidden="true">
        {tarjetas.map((t, i) => (
          <span
            key={t.id}
            className="preguntas-avance-paso"
            data-estado={i < actual ? "hecho" : i === actual ? "actual" : "pendiente"}
          />
        ))}
      </div>
      <div className="preguntas-fila">
        {hayAnterior ? (
          <button type="button" className="preguntas-flecha" aria-label="Anterior" onClick={() => alIr(actual - 1)}>
            <IconoFlechaIzquierda />
          </button>
        ) : (
          <span className="preguntas-flecha-hueco" />
        )}
        <fieldset
          key={tarjeta.id}
          ref={grupo}
          tabIndex={-1}
          className={`preguntas-tarjeta${entrada}${tarjeta.className === undefined ? "" : ` ${tarjeta.className}`}`}
          aria-describedby="preguntas-paso"
          onTouchStart={alEmpezar}
          onTouchEnd={alTerminar}
          onTouchCancel={() => {
            inicio.current = null;
          }}
        >
          <legend className="preguntas-pregunta">{tarjeta.pregunta}</legend>
          {tarjeta.contenido}
        </fieldset>
        {haySiguiente ? (
          <button type="button" className="preguntas-flecha" aria-label="Siguiente" onClick={() => alIr(actual + 1)}>
            <IconoFlechaDerecha />
          </button>
        ) : (
          <span className="preguntas-flecha-hueco" />
        )}
      </div>
      <p id="preguntas-paso" className="solo-lector">
        {actual + 1} de {tarjetas.length}
      </p>
    </div>
  );
}
