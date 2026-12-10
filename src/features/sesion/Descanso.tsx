// REQ-F5-12 · REQ-F5-16 · REQ-F5-19 · TST-F5-025 · TST-F5-026 · TST-F5-040 · TST-F5-041 · TST-F5-065 · TASK-F5-02 · TASK-F5-16 · TASK-D4-19 · TASK-F5-14 · DES-D4-44 · TASK-D4-62
// Temporizador de descanso (DES-F5-02): cuenta regresiva con el descanso del ejercicio, "pausar", "saltear" y "+15 s", y un aviso
// opcional al terminar. Solo con la app abierta. No bloquea nada ni cambia la XP. Los segundos son enteros.
import { useEffect, useRef, useState } from "react";
import { Ventana } from "../../ui/Ventana";
import { boton } from "../estilos";
import {
  avisarFinDescanso,
  guardarAvisoDescanso,
  leerAvisoDescanso,
  prepararSonido,
  puedeVibrar,
} from "./avisoDescanso";

/** Lo que suma el botón "+15 s" (REQ-F5-12). */
export const SEGUNDOS_EXTRA = 15;

type Props = {
  segundos: number;
  /** Aviso opcional al terminar. Por defecto, vibración; sin vibración, dos pitidos (respeta el modo silencio). */
  avisar?: () => void;
  alTerminar?: () => void;
};

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Descanso({ segundos, avisar = avisarFinDescanso, alTerminar }: Props) {
  const fin = useRef(Date.now() + segundos * 1000);
  const [restan, setRestan] = useState(segundos);
  // La elección se recuerda entre descansos y sesiones (TST-F5-065): antes se borraba en cada serie.
  const [conAviso, setConAviso] = useState(leerAvisoDescanso);
  const [saltado, setSaltado] = useState(false);
  // REQ-F5-19: con la cuenta en pausa guarda los segundos que quedaban; `null` = corriendo.
  const [pausadoCon, setPausadoCon] = useState<number | null>(null);
  const avisoRef = useRef({ conAviso, avisar, alTerminar });
  avisoRef.current = { conAviso, avisar, alTerminar };
  const enCero = restan <= 0;
  const terminado = enCero && !saltado;

  useEffect(() => {
    if (saltado || enCero || pausadoCon !== null) return;
    const id = setInterval(() => {
      const r = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000));
      setRestan(r);
      if (r === 0) {
        // Un solo aviso por cuenta, aunque otro tic llegue antes de que la pantalla se actualice.
        clearInterval(id);
        if (avisoRef.current.conAviso) avisoRef.current.avisar();
        avisoRef.current.alTerminar?.();
      }
    }, 1000);
    return () => clearInterval(id);
    // Se vuelve a armar al sumar tiempo con la cuenta ya en cero: `restan` cambia de 0 a más.
  }, [saltado, enCero, pausadoCon]);

  if (saltado) return null;
  return (
    <Ventana idTitulo="titulo-descanso">
      <h2 id="titulo-descanso" style={{ margin: 0 }}>
        Descanso
      </h2>
      <p className="descanso-tiempo" style={{ margin: "8px 0" }}>
        <output aria-live="off">{mmss(restan)}</output>
      </p>
      {pausadoCon !== null && <p role="status">Descanso en pausa.</p>}
      {terminado && <p role="status">Terminó el descanso. Seguí cuando quieras.</p>}
      {/* DES-D4-44: los tres botones parejos (en una fila donde entran; si no, en una columna pareja). */}
      <div className="descanso-botones">
        {!enCero &&
          (pausadoCon === null ? (
            <button
              type="button"
              style={boton}
              onClick={() => {
                const r = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000));
                setRestan(r);
                // Con la cuenta ya vencida no hay nada que pausar: queda terminada.
                if (r > 0) setPausadoCon(r);
              }}
            >
              Pausar
            </button>
          ) : (
            <button
              type="button"
              style={boton}
              onClick={() => {
                fin.current = Date.now() + pausadoCon * 1000;
                setPausadoCon(null);
              }}
            >
              Seguir
            </button>
          ))}
        <button
          type="button"
          style={boton}
          onClick={() => {
            if (pausadoCon !== null) {
              setPausadoCon(pausadoCon + SEGUNDOS_EXTRA);
              setRestan(pausadoCon + SEGUNDOS_EXTRA);
              return;
            }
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
      {/* La casilla con la tarjeta de opción de la app: 44 px o más de zona tocable y borde cuando está marcada. */}
      <label className="opcion descanso-casilla" data-elegida={conAviso}>
        <input
          type="checkbox"
          checked={conAviso}
          onChange={(e) => {
            const si = e.target.checked;
            // El toque habilita el sonido (Safari no deja sonar audio que la persona no habilitó con un gesto).
            if (si) prepararSonido();
            guardarAvisoDescanso(si);
            setConAviso(si);
          }}
        />
        <span className="opcion-texto">
          Avisarme al terminar {puedeVibrar() ? "(vibración)" : "(sonido, este dispositivo no vibra desde la app)"}
        </span>
      </label>
    </Ventana>
  );
}
