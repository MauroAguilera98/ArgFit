// REQ-F3-03 · REQ-F3-05 · REQ-F3-07 · TST-F3-006 · TST-F3-007 · TST-F3-008 · TST-F3-009 · TASK-F3-02 · REQ-F1-17 · TST-F1-058 · TASK-F1-08 · TST-F3-040 · TASK-F3-08 · TASK-D4-61 · TASK-D4-74
// Prueba de resistencia (DES-F3-02): flexiones con aviso de zona (hombro, codo o muñeca, D113) y plancha con cronómetro en
// pantalla, botón "Paré" en la mitad inferior (arriba de la barra de pestañas, DES-D4-50) y corte por dolor lumbar. El
// cronómetro usa `performance.now()` (no el reloj de pared): el inicio queda guardado, así el tiempo corrido cuenta aunque
// la app pase a segundo plano.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MAX_FLEXIONES, MAX_PLANCHA, MENSAJE_RANGO_FLEXIONES, MENSAJE_RANGO_PLANCHA } from "../../data/tests";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, campo, pantalla } from "../estilos";
import { Referencia } from "../sesion/Referencia";

export const ZONAS_QUE_CARGAN_FLEXIONES = ["hombro", "codo", "muñeca"] as const;
export const AVISO_FLEXIONES =
  "La prueba de flexiones carga el hombro, el codo o la muñeca. Podés hacerla igual o saltearla.";
export const RECORDATORIO_LUMBAR =
  "Cortaste por dolor lumbar. Si el dolor sigue, consultá a un profesional de la salud.";

type Props = {
  zonasSensibles: readonly string[];
  /** Las flexiones ya medidas (retomar): se pasa directo a la plancha. */
  flexionesGuardadas?: number | null;
  alMedir: (clave: "flexiones" | "plancha", valor: number, salteadaPorZona?: boolean) => void | Promise<void>;
  alTerminar: () => void;
  alPosponer: () => void;
  /** Reloj monótono en milisegundos (por defecto `performance.now`); inyectable para las pruebas. */
  reloj?: () => number;
};

type Fase = "flexiones" | "plancha" | "listo";

/** El error a la vista (uno solo por vez), para atarlo a su campo con `aria-describedby`. */
const ID_ERROR = "resistencia-error";

export function Resistencia({
  zonasSensibles,
  flexionesGuardadas = null,
  alMedir,
  alTerminar,
  alPosponer,
  reloj,
}: Props) {
  const ahora = reloj ?? (() => performance.now());
  const avisar = ZONAS_QUE_CARGAN_FLEXIONES.some((z) => zonasSensibles.includes(z));
  const [fase, setFase] = useState<Fase>(flexionesGuardadas === null ? "flexiones" : "plancha");
  const [confirmoAviso, setConfirmoAviso] = useState(!avisar);
  const [saltearFlexiones, setSaltearFlexiones] = useState(false);
  const [flexiones, setFlexiones] = useState(flexionesGuardadas ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [corriendo, setCorriendo] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [manual, setManual] = useState("");
  const [corteLumbar, setCorteLumbar] = useState(false);
  const inicio = useRef(0);
  const enCurso = useRef<HTMLDivElement>(null);
  const principal = useRef<HTMLElement>(null);
  const guardando = useRef(false);

  // PV-18 (DES-D4-50): el error de rango queda atado a su campo; el de guardar no es de ningún campo.
  const errorFlexiones = error === MENSAJE_RANGO_FLEXIONES;
  const errorManual = error === MENSAJE_RANGO_PLANCHA;
  const segundosCorridos = () => Math.min(MAX_PLANCHA, Math.floor((ahora() - inicio.current) / 1000));

  async function guardar(clave: "flexiones" | "plancha", valor: number, salteada = false): Promise<boolean> {
    if (guardando.current) return false;
    guardando.current = true;
    try {
      await alMedir(clave, valor, salteada);
      return true;
    } catch {
      // Sin datos de salud en el aviso (DES-D1-05).
      setError(MENSAJE_ERROR_GUARDAR);
      return false;
    } finally {
      guardando.current = false;
    }
  }

  async function confirmarFlexiones() {
    setError(null);
    if (!Number.isInteger(flexiones) || flexiones < 0 || flexiones > MAX_FLEXIONES)
      return setError(MENSAJE_RANGO_FLEXIONES);
    if (await guardar("flexiones", flexiones)) setFase("plancha");
  }

  async function cerrarPlancha(valor: number, porDolor: boolean) {
    setCorriendo(false);
    setSegundos(valor);
    if (porDolor) setCorteLumbar(true);
    if (await guardar("plancha", valor, saltearFlexiones)) setFase("listo");
  }

  // El cronómetro se actualiza con el reloj monótono; al llegar al tope de 600 s para solo.
  // `cerrarPlancha` y `segundosCorridos` solo leen refs y estado estable de esta fase.
  // biome-ignore lint/correctness/useExhaustiveDependencies: el intervalo se rearma solo al arrancar o parar
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => {
      const s = segundosCorridos();
      setSegundos(s);
      if (s >= MAX_PLANCHA) void cerrarPlancha(MAX_PLANCHA, false);
    }, 200);
    return () => clearInterval(id);
  }, [corriendo]);

  // DES-D4-50: al arrancar, la persona ya está en posición y no puede scrollear. El tiempo y "Me duele la zona lumbar" se
  // llevan al principio de la zona visible (debajo del encabezado, por `scroll-padding-top`), arriba de "Paré". El foco va
  // al bloque (no a un botón: un Enter no corta la plancha); "Empezar" se desmonta y sin esto caería al `body` (PV-10).
  // El alto del bloque queda en `--alto-plancha-curso`: con él, tema.css limita "Paré" para que no lo tape en una pantalla
  // baja (apaisado). Si la ventana cambia de tamaño o se gira con la plancha en curso, se vuelve a medir y a llevar el
  // bloque arriba, sin mover el foco. Sin animación y antes de pintar: "instant" (no "auto", que toma el
  // `scroll-behavior: smooth` del `html`).
  useLayoutEffect(() => {
    if (!corriendo) return;
    const bloque = enCurso.current;
    const main = principal.current;
    if (bloque === null || main === null) return;
    const acomodar = () => {
      main.style.setProperty("--alto-plancha-curso", `${Math.ceil(bloque.getBoundingClientRect().height)}px`);
      // `?.`: jsdom (los tests) no lo trae; todos los navegadores sí.
      bloque.scrollIntoView?.({ block: "start", behavior: "instant" });
    };
    bloque.focus({ preventScroll: true });
    acomodar();
    const vista = window.visualViewport;
    window.addEventListener("resize", acomodar);
    vista?.addEventListener("resize", acomodar);
    return () => {
      window.removeEventListener("resize", acomodar);
      vista?.removeEventListener("resize", acomodar);
      main.style.removeProperty("--alto-plancha-curso");
    };
  }, [corriendo]);

  async function confirmarManual() {
    setError(null);
    const t = manual.trim();
    const n = /^\d+$/.test(t) ? Number(t) : Number.NaN;
    if (!Number.isInteger(n) || n < 0 || n > MAX_PLANCHA) return setError(MENSAJE_RANGO_PLANCHA);
    await cerrarPlancha(n, false);
  }

  if (fase === "listo") {
    return (
      <main style={pantalla}>
        <h1>Prueba de resistencia</h1>
        {corteLumbar && <p role="alert">{RECORDATORIO_LUMBAR}</p>}
        <p role="status">
          Listo: plancha de {segundos} s{saltearFlexiones ? " (flexiones salteadas)" : `, ${flexiones} flexiones`}.
        </p>
        <button type="button" style={boton} onClick={alTerminar}>
          Ver resultado
        </button>
      </main>
    );
  }

  if (fase === "flexiones") {
    if (avisar && !confirmoAviso) {
      return (
        <main style={pantalla}>
          <h1>Flexiones</h1>
          <p role="note">{AVISO_FLEXIONES}</p>
          <button type="button" style={boton} onClick={() => setConfirmoAviso(true)}>
            Hacerla igual
          </button>{" "}
          <button
            type="button"
            style={boton}
            onClick={() => {
              setSaltearFlexiones(true);
              setFase("plancha");
            }}
          >
            Saltear
          </button>
        </main>
      );
    }
    return (
      <main style={pantalla}>
        <h1>Flexiones</h1>
        <p>Hacé todas las flexiones seguidas que puedas con buena técnica y cargá la cantidad. Si duele, pará.</p>
        <Referencia id="EJ-029" nombre="Flexiones de brazos" pararALaVista />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            type="button"
            style={boton}
            aria-label="Una menos"
            onClick={() => setFlexiones((n) => Math.max(0, n - 1))}
          >
            −
          </button>
          <input
            aria-label="Cantidad de flexiones"
            aria-invalid={errorFlexiones || undefined}
            aria-describedby={errorFlexiones ? ID_ERROR : undefined}
            inputMode="numeric"
            style={{ ...campo, width: 90, textAlign: "center" }}
            value={Number.isNaN(flexiones) ? "" : flexiones}
            onChange={(ev) => setFlexiones(ev.target.value.trim() === "" ? Number.NaN : Number(ev.target.value))}
          />
          <button
            type="button"
            style={boton}
            aria-label="Una más"
            onClick={() => setFlexiones((n) => (Number.isNaN(n) ? 1 : n + 1))}
          >
            +
          </button>
        </div>
        {error !== null && (
          <p role="alert" id={ID_ERROR}>
            <strong>{error}</strong>
          </p>
        )}
        <div className="fila-botones">
          <button className="primario" type="button" style={boton} onClick={() => void confirmarFlexiones()}>
            Seguir
          </button>
        </div>
        <button type="button" className="acceso-ancho" style={boton} onClick={alPosponer}>
          Terminar después
        </button>
      </main>
    );
  }

  return (
    <main ref={principal} style={pantalla}>
      <h1>Plancha</h1>
      <p>Sostené la plancha frontal con buena técnica. Si duele la zona lumbar, cortá.</p>
      <Referencia id="EJ-058" nombre="Plancha frontal" pararALaVista />
      {/* El bloque de la plancha en curso: el tiempo y "Me duele la zona lumbar", juntos y en ese orden. */}
      <div ref={enCurso} tabIndex={-1} className="plancha-curso">
        <p role="timer" aria-live="off" className="plancha-tiempo">
          {segundos} s
        </p>
        {corriendo && (
          <button type="button" style={boton} onClick={() => void cerrarPlancha(segundosCorridos(), true)}>
            Me duele la zona lumbar
          </button>
        )}
      </div>
      {!corriendo && (
        <>
          <div className="fila-botones">
            <button
              className="primario"
              type="button"
              style={boton}
              onClick={() => {
                inicio.current = ahora();
                setSegundos(0);
                setCorriendo(true);
              }}
            >
              Empezar
            </button>
          </div>
          <label className="plancha-manual">
            O cargá los segundos a mano
            <input
              aria-label="Segundos de plancha"
              aria-invalid={errorManual || undefined}
              aria-describedby={errorManual ? ID_ERROR : undefined}
              inputMode="numeric"
              style={campo}
              value={manual}
              onChange={(ev) => setManual(ev.target.value)}
            />
          </label>
          <div className="fila-botones">
            <button type="button" style={boton} onClick={() => void confirmarManual()}>
              Confirmar plancha
            </button>
          </div>
        </>
      )}
      {corriendo && (
        <>
          {/* DES-D4-50: el botón grande de abajo termina arriba de la barra de pestañas y del borde seguro (tema.css). */}
          <button
            type="button"
            className="plancha-pare"
            onClick={() => void cerrarPlancha(segundosCorridos(), false)}
            style={{ minHeight: boton.minHeight, minWidth: boton.minWidth }}
          >
            Paré
          </button>
        </>
      )}
      {error !== null && (
        <p role="alert" id={ID_ERROR}>
          <strong>{error}</strong>
        </p>
      )}
      {!corriendo && (
        <p>
          <button type="button" style={boton} onClick={alPosponer}>
            Terminar después
          </button>
        </p>
      )}
      {/* Con "Paré" a la vista, el final del contenido queda arriba de su borde: el tiempo y "Me duele la zona lumbar"
          se pueden llevar a la vista sin que el botón los tape. */}
      {corriendo && <div className="plancha-espacio" aria-hidden="true" />}
    </main>
  );
}
