// REQ-F5-29 · TST-F5-154 · TST-F5-155 · TASK-F5-32
// Cronómetro de una serie por segundos (DES-F5-12): 5 segundos para acomodarse, cuenta hacia arriba y "Paré" anota el tiempo
// en el campo. No guarda nada: la serie se confirma con "Hecha", como siempre, y los segundos se pueden corregir a mano.
import { useEffect, useRef, useState } from "react";
import { RANGOS } from "../../domain/validacion";
import { boton } from "../estilos";
import { avisarFinDescanso, leerAvisoDescanso, prepararSonido } from "./avisoDescanso";

/** Para llegar del teléfono a la posición. `[SUPUESTO D154]` */
export const PREPARACION_S = 5;

/** Segundos corridos (negativos mientras falta para empezar), nunca más que el tope de una serie por tiempo. */
export const corridos = (ahora: number, inicio: number): number =>
  Math.min(RANGOS.planchaMax, Math.floor((ahora - inicio) / 1000));

/** El tiempo en pantalla: "−4 s" mientras te acomodás y "12 s" mientras corre. */
export const tiempoComoTexto = (segundos: number): string => `${segundos < 0 ? `−${-segundos}` : segundos} s`;

/** Avisa que empezó, si la persona tiene prendido el aviso del descanso: en posición no se mira la pantalla. */
export function avisarInicio(): void {
  if (leerAvisoDescanso()) avisarFinDescanso();
}

type Props = {
  alAnotar: (segundos: number) => void;
  deshabilitado: boolean;
  /** Reloj monótono en milisegundos (por defecto `performance.now`); inyectable para las pruebas. */
  reloj?: () => number;
};

export function Cronometro({ alAnotar, deshabilitado, reloj }: Props) {
  const ahora = reloj ?? (() => performance.now());
  const [segundos, setSegundos] = useState<number | null>(null);
  const inicio = useRef(0);
  const lector = useRef(ahora);
  lector.current = ahora;
  const anotar = useRef(alAnotar);
  anotar.current = alAnotar;
  const pare = useRef<HTMLButtonElement>(null);
  const corriendo = segundos !== null;

  useEffect(() => {
    if (!corriendo) return;
    pare.current?.focus();
    let antes = -PREPARACION_S;
    const id = setInterval(() => {
      const s = corridos(lector.current(), inicio.current);
      if (antes < 0 && s >= 0) avisarInicio();
      antes = s;
      if (s >= RANGOS.planchaMax) {
        clearInterval(id);
        setSegundos(null);
        anotar.current(RANGOS.planchaMax);
      } else setSegundos(s);
    }, 200);
    return () => clearInterval(id);
  }, [corriendo]);

  if (!corriendo)
    return (
      <p className="cronometro">
        <button
          type="button"
          style={boton}
          disabled={deshabilitado}
          onClick={() => {
            if (leerAvisoDescanso()) prepararSonido();
            inicio.current = ahora() + PREPARACION_S * 1000;
            setSegundos(-PREPARACION_S);
          }}
        >
          Cronómetro
        </button>
      </p>
    );
  return (
    <div className="cronometro">
      <p role="timer" aria-live="off" className="plancha-tiempo">
        {tiempoComoTexto(segundos)}
      </p>
      <p role="status" className="solo-lector">
        {segundos < 0 ? `Acomodate: empieza en ${PREPARACION_S} segundos.` : "Empezó."}
      </p>
      <button
        ref={pare}
        type="button"
        style={boton}
        onClick={() => {
          const s = corridos(ahora(), inicio.current);
          setSegundos(null);
          // Antes del primer segundo no hay nada que anotar: se cancela.
          if (s >= 1) alAnotar(s);
        }}
      >
        {segundos < 1 ? "Cancelar" : "Paré"}
      </button>
    </div>
  );
}
