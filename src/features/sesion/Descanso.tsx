// REQ-F5-12 · REQ-F5-16 · TST-F5-025 · TST-F5-026 · TASK-F5-02
// Temporizador de descanso (DES-F5-02): cuenta regresiva con el descanso del ejercicio, "saltear" y "+15 s", y un aviso
// opcional al terminar. Solo con la app abierta. No bloquea nada ni cambia la XP. Los segundos son enteros.
import { useEffect, useRef, useState } from "react";
import { boton } from "../estilos";

/** Lo que suma el botón "+15 s" (REQ-F5-12). */
export const SEGUNDOS_EXTRA = 15;

type Props = {
  segundos: number;
  /** Aviso opcional al terminar. Por defecto, vibración si el dispositivo la tiene (respeta el modo silencio). */
  avisar?: () => void;
  alTerminar?: () => void;
};

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const vibrar = () => {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(200);
};

export function Descanso({ segundos, avisar = vibrar, alTerminar }: Props) {
  const fin = useRef(Date.now() + segundos * 1000);
  const [restan, setRestan] = useState(segundos);
  const [conAviso, setConAviso] = useState(false);
  const [saltado, setSaltado] = useState(false);
  const avisoRef = useRef({ conAviso, avisar, alTerminar });
  avisoRef.current = { conAviso, avisar, alTerminar };
  const enCero = restan <= 0;
  const terminado = enCero && !saltado;

  useEffect(() => {
    if (saltado || enCero) return;
    const id = setInterval(() => {
      const r = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000));
      setRestan(r);
      if (r === 0) {
        if (avisoRef.current.conAviso) avisoRef.current.avisar();
        avisoRef.current.alTerminar?.();
      }
    }, 1000);
    return () => clearInterval(id);
    // Se vuelve a armar al sumar tiempo con la cuenta ya en cero: `restan` cambia de 0 a más.
  }, [saltado, enCero]);

  if (saltado) return null;
  return (
    <section aria-label="Descanso" style={{ margin: "8px 0" }}>
      <p style={{ margin: 0 }}>
        Descanso: <output aria-live="off">{mmss(restan)}</output>
      </p>
      {terminado && <p role="status">Terminó el descanso. Seguí cuando quieras.</p>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          style={boton}
          onClick={() => {
            // Con la cuenta ya terminada, los 15 s corren desde ahora.
            fin.current = Math.max(fin.current, Date.now()) + SEGUNDOS_EXTRA * 1000;
            setRestan(Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)));
          }}
        >
          +15 s
        </button>
        <button type="button" style={boton} onClick={() => setSaltado(true)}>
          Saltear descanso
        </button>
      </div>
      <label style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
        <input type="checkbox" checked={conAviso} onChange={(e) => setConAviso(e.target.checked)} /> Avisarme con
        vibración al terminar
      </label>
    </section>
  );
}
