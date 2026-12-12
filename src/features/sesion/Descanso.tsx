// REQ-F5-12 · REQ-F5-16 · REQ-F5-19 · DES-D4-10 · TST-F5-025 · TST-F5-026 · TST-F5-040 · TST-F5-041 · TST-F5-065 · TST-F5-094 · TST-F5-095 · TASK-F5-02 · TASK-F5-16 · TASK-D4-19 · TASK-F5-14 · DES-D4-44 · TASK-D4-62 · TASK-F5-21
// Temporizador de descanso (DES-F5-02): cuenta regresiva con el descanso del ejercicio, "pausar", "saltear" y "+15 s", y un aviso
// opcional al terminar. Solo con la app abierta. No bloquea nada ni cambia la XP. Los segundos son enteros.
// TASK-F5-21: es una barra fija abajo, no una ventana. No tapa la serie siguiente ni se lleva el foco, y al llegar a cero
// avisa y se va sola a los `CIERRE_TRAS_CERO_MS`: seguir con la serie no pide un toque de más.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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

/** Cuánto queda a la vista "Terminó el descanso" antes de que la barra se vaya sola (REQ-F5-12, TST-F5-095). */
export const CIERRE_TRAS_CERO_MS = 4000;

type Props = {
  segundos: number;
  /** Aviso opcional al terminar. Por defecto, vibración; sin vibración, dos pitidos (respeta el modo silencio). */
  avisar?: () => void;
  alTerminar?: () => void;
};

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Radio y largo del aro del disco que se descarga (DES-D4-10), en unidades del `viewBox` de 120. */
const RADIO_ARO = 52;
const LARGO_ARO = 2 * Math.PI * RADIO_ARO;

/**
 * El descanso como un disco que se descarga (DES-D4-10, idea original que eligió Mauro): el aro amarillo alrededor de la
 * cuenta se vacía a medida que pasan los segundos. Sumar 15 s lo vuelve a llenar hasta lo que queda.
 */
function AroDescanso({ restan, total }: { restan: number; total: number }) {
  const queda = total > 0 ? Math.min(1, Math.max(0, restan / total)) : 0;
  return (
    <svg className="descanso-aro" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle className="descanso-aro-fondo" cx="60" cy="60" r={RADIO_ARO} />
      <circle
        className="descanso-aro-carga"
        cx="60"
        cy="60"
        r={RADIO_ARO}
        strokeDasharray={LARGO_ARO}
        strokeDashoffset={LARGO_ARO * (1 - queda)}
        transform="rotate(-90 60 60)"
      />
    </svg>
  );
}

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
  // TST-F5-095: en cero, la barra avisa y se va sola; "+15 s" en ese rato la vuelve a poner en marcha y cancela el cierre.
  const [cerrada, setCerrada] = useState(false);
  useEffect(() => {
    if (!terminado || pausadoCon !== null) return;
    const id = setTimeout(() => setCerrada(true), CIERRE_TRAS_CERO_MS);
    return () => clearTimeout(id);
  }, [terminado, pausadoCon]);
  const visible = !saltado && !cerrada;
  // Mientras la barra está a la vista, la página suma su alto abajo (tema.css, por `data-descanso` en el `html`): el
  // final de la sesión se puede llevar por encima de la barra. El atributo vive lo que vive este efecto.
  useLayoutEffect(() => {
    if (!visible) return;
    const raiz = document.documentElement;
    raiz.dataset.descanso = "curso";
    return () => {
      delete raiz.dataset.descanso;
    };
  }, [visible]);
  const ultimos = !enCero && restan <= 3 && pausadoCon === null;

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

  if (!visible) return null;
  return (
    <section className="descanso-barra" aria-labelledby="titulo-descanso">
      <h2 id="titulo-descanso" className="solo-lector">
        Descanso
      </h2>
      <div className="descanso-disco">
        <AroDescanso restan={restan} total={Math.max(segundos, restan)} />
        <p className="descanso-tiempo">
          {/* En los últimos 3 segundos el número late (solo sin movimiento reducido). */}
          <output aria-live="off" className={ultimos ? "descanso-ultimos" : undefined}>
            {mmss(restan)}
          </output>
        </p>
      </div>
      {pausadoCon !== null && (
        <p role="status" className="descanso-estado">
          Descanso en pausa.
        </p>
      )}
      {terminado && (
        <p role="status" className="descanso-estado">
          Terminó el descanso.
        </p>
      )}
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
    </section>
  );
}
