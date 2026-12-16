// REQ-F8-06 · REQ-F8-10 · TST-F8-015 · TST-F8-016 · TST-F8-025 · TST-F8-028 · TST-F8-029 · TST-F8-030 · TST-F8-031 · TASK-F8-02 · TASK-F8-03 · TASK-D3-11 · DES-D4-14 · TASK-D4-47 · DES-D4-34 · TASK-D4-48
// REQ-F9-15 · TST-F9-069 · TASK-D2-10
// Pausas (DES-D3-07, DES-D4-14): se declaran por semanas completas (de 1 a 4), desde la semana actual o una futura, sin
// superponerse. Opciones táctiles de 44 px, sin listas desplegables. La validación es la de `validarPausa`; esta pantalla
// solo pide y muestra.
import { useEffect, useId, useRef, useState } from "react";
import { type ResultadoPausa, TEXTO_MOTIVO_PAUSA } from "../../domain/semana";
import { sumarDias } from "../../domain/tiempo";
import { type DiaLogico, MOTIVOS_PAUSA, type MotivoPausa, type Pausa } from "../../domain/tipos";
import { boton, lista } from "../estilos";

const SEMANAS_MIN = 1;
const SEMANAS_MAX = 4;
const INICIOS = ["Esta semana", "La que viene", "En 2 semanas"] as const;

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;
/** "30 nov" a partir de un día lógico (AAAA-MM-DD). */
const fechaCorta = (dia: DiaLogico): string => {
  const [, m, d] = dia.split("-").map(Number);
  return `${d} ${MESES[(m ?? 1) - 1]}`;
};

type EstadoPausa = "en-curso" | "por-empezar";
const TEXTO_ESTADO_PAUSA: Record<EstadoPausa, string> = {
  "en-curso": "En curso",
  "por-empezar": "Por empezar",
};
/** Solo para las pausas vigentes: las que ya pasaron no se listan. */
const estadoDePausa = (p: Pausa, semanaActual: DiaLogico): EstadoPausa =>
  p.semanaDesde > semanaActual ? "por-empezar" : "en-curso";

type Props = {
  pausas: readonly Pausa[];
  /** Lunes de la semana actual. */
  semanaActual: DiaLogico;
  validar: (p: Pick<Pausa, "id" | "semanaDesde" | "semanaHasta">) => ResultadoPausa;
  alDeclarar: (p: Pick<Pausa, "id" | "semanaDesde" | "semanaHasta" | "motivo">) => Promise<void>;
  alTerminarAntes: (id: string) => Promise<void>;
};

export function Pausas({ pausas, semanaActual, validar, alDeclarar, alTerminarAntes }: Props) {
  const [desde, setDesde] = useState(0);
  const [semanas, setSemanas] = useState(1);
  // D146: una de las opciones fijas, nunca texto libre; "" es "Sin motivo".
  const [motivo, setMotivo] = useState<MotivoPausa>("");
  const [error, setError] = useState<string | null>(null);
  // Lo que se acaba de guardar, dicho con texto: sin esto, declarar dos veces lo mismo parecía no hacer nada.
  const [hecho, setHecho] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  // Con una pausa en curso o por empezar no se ofrece otra: debajo de la pausa no va nada más (DES-D4-34, pedido de Mauro).
  // Las que ya pasaron no se listan: quedan marcadas en la constancia de Evolución (pedido de Mauro).
  const vigentes = pausas.filter((p) => p.semanaHasta >= semanaActual && p.terminoAntes !== true);
  const hayVigente = vigentes.length > 0;
  // Terminar una pausa que ya corre devuelve la semana actual a la racha: se confirma con un aviso antes (D97).
  const [porTerminar, setPorTerminar] = useState<string | null>(null);
  const [terminando, setTerminando] = useState(false);
  const frenoTerminar = useRef(false);
  const confirmar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (porTerminar !== null) confirmar.current?.focus();
  }, [porTerminar]);
  const titulo = useRef<HTMLHeadingElement>(null);
  const volverA = useRef<string | null>(null);
  // Al cerrar el aviso el foco vuelve a "Terminar pausa"; si la pausa ya no está (se terminó), al título de la tarjeta.
  useEffect(() => {
    if (porTerminar !== null || volverA.current === null) return;
    const id = volverA.current;
    volverA.current = null;
    const botonDeLaFila = Array.from(document.querySelectorAll<HTMLElement>("[data-terminar]")).find(
      (b) => b.dataset.terminar === id,
    );
    (botonDeLaFila ?? titulo.current)?.focus();
  });
  function cerrarAviso(id: string) {
    volverA.current = id;
    setErrorTerminar(false);
    setPorTerminar(null);
  }
  const siOcupado = terminando ? ({ "aria-disabled": "true", "aria-busy": "true" } as const) : {};
  async function terminar(id: string) {
    if (frenoTerminar.current) return; // un doble toque no la termina dos veces
    frenoTerminar.current = true;
    setTerminando(true);
    setErrorTerminar(false);
    try {
      await alTerminarAntes(id);
      setPorTerminar(null);
      // La fila cambia o desaparece: el foco va al título de la tarjeta, no al botón que se va.
      titulo.current?.focus();
    } catch {
      // También si la semana cambió con la pantalla abierta: el aviso se cierra y la pantalla muestra lo que vale ahora.
      setPorTerminar(null);
      titulo.current?.focus();
      setErrorTerminar(true);
    } finally {
      frenoTerminar.current = false;
      setTerminando(false);
    }
  }
  const [errorTerminar, setErrorTerminar] = useState(false);
  /** Cambiar la duración borra el mensaje anterior: hablaba de otras semanas. */
  function cambiarSemanas(delta: number) {
    setSemanas((n) => Math.min(SEMANAS_MAX, Math.max(SEMANAS_MIN, n + delta)));
    setError(null);
    setHecho(null);
  }
  const nombreInicio = useId();
  const nombreMotivo = useId();
  const idAviso = useId();
  const inicio = sumarDias(semanaActual, 7 * desde);
  const fin = sumarDias(inicio, 7 * (semanas - 1));
  return (
    <section aria-labelledby="titulo-pausas" className="tarjeta pausas-tarjeta">
      <h2 id="titulo-pausas" ref={titulo} tabIndex={-1}>
        Pausas
      </h2>
      {vigentes.length === 0 ? (
        <p>No tenés pausas en curso ni por empezar.</p>
      ) : (
        <ul style={lista} className="pausas-filas">
          {vigentes.map((p) => (
            <li key={p.id} className={`pausa-fila pausa-${estadoDePausa(p, semanaActual)}`}>
              <span className="pausa-datos">
                <strong className="pausa-fechas">
                  Del {fechaCorta(p.semanaDesde)} al {fechaCorta(sumarDias(p.semanaHasta, 6))}
                </strong>
                {p.motivo !== "" && <span className="pausa-motivo-fila">{TEXTO_MOTIVO_PAUSA[p.motivo] ?? ""}</span>}
              </span>
              <span className="chip pausa-chip">{TEXTO_ESTADO_PAUSA[estadoDePausa(p, semanaActual)]}</span>
              {p.semanaDesde > semanaActual ? (
                // Todavía no empezó: sacarla no cambia la semana actual, así que no hace falta el aviso.
                <button type="button" style={boton} {...siOcupado} onClick={() => void terminar(p.id)}>
                  Cancelar pausa
                </button>
              ) : porTerminar === p.id ? (
                <div className="pausa-confirmar">
                  <p id={idAviso} style={{ margin: "0 0 8px" }}>
                    Si la terminás, esta semana vuelve a contar: si no llegás a tus días, la racha se corta.
                  </p>
                  <button
                    ref={confirmar}
                    type="button"
                    aria-describedby={idAviso}
                    className="primario"
                    style={boton}
                    {...siOcupado}
                    onClick={() => void terminar(p.id)}
                  >
                    Terminar la pausa
                  </button>{" "}
                  <button
                    type="button"
                    style={boton}
                    aria-disabled={terminando ? "true" : undefined}
                    onClick={() => {
                      // Con el guardado en curso ya no se puede seguir en pausa: no se cierra el aviso.
                      if (!frenoTerminar.current) cerrarAviso(p.id);
                    }}
                  >
                    Seguir en pausa
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  style={boton}
                  data-terminar={p.id}
                  onClick={() => {
                    setErrorTerminar(false);
                    setPorTerminar(p.id);
                  }}
                >
                  Terminar pausa
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {errorTerminar && <p role="alert">No se pudo cambiar la pausa. Revisala y probá de nuevo.</p>}
      {!hayVigente && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const p = { id: `pausa-${inicio}`, semanaDesde: inicio, semanaHasta: fin, motivo };
            setHecho(null);
            const r = validar(p);
            if (!r.ok) return setError(r.motivo);
            const cambia = pausas.some((o) => o.id === p.id);
            setError(null);
            setOcupado(true);
            try {
              await alDeclarar(p);
              setHecho(`${cambia ? "Pausa cambiada" : "Pausa declarada"}: del ${inicio} al ${fin}.`);
              setMotivo("");
              // Con la pausa guardada el formulario se va: el foco pasa al título de la tarjeta para no perderse.
              titulo.current?.focus();
            } catch (e) {
              // La regla se vuelve a revisar al guardar (p. ej. cambió la semana con la pantalla abierta): se dice por qué.
              const motivo = (e as { motivo?: unknown } | null)?.motivo;
              setError(typeof motivo === "string" ? motivo : "No se pudo declarar la pausa. Probá de nuevo.");
            } finally {
              setOcupado(false);
            }
          }}
        >
          <fieldset className="chips-tipo pausa-grupo">
            <legend className="pausa-leyenda">Empieza</legend>
            {INICIOS.map((texto, i) => (
              <label key={texto} className="chip-opcion">
                <input
                  type="radio"
                  name={nombreInicio}
                  checked={desde === i}
                  onChange={() => {
                    setDesde(i);
                    setError(null);
                    setHecho(null);
                  }}
                />
                <span>{texto}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className="contador-dias pausa-grupo">
            <legend className="pausa-leyenda">Semanas</legend>
            <button
              type="button"
              className="contador-boton"
              aria-label="Menos semanas"
              disabled={semanas <= SEMANAS_MIN}
              onClick={() => cambiarSemanas(-1)}
            >
              −
            </button>
            <output aria-live="polite">{semanas}</output>
            <span className="contador-unidad" aria-hidden="true">
              {semanas === 1 ? "semana" : "semanas"}
            </span>
            <button
              type="button"
              className="contador-boton"
              aria-label="Más semanas"
              disabled={semanas >= SEMANAS_MAX}
              onClick={() => cambiarSemanas(1)}
            >
              +
            </button>
          </fieldset>
          {error !== null && (
            <p role="alert" className="pausa-error">
              {error}
            </p>
          )}
          <fieldset className="chips-tipo pausa-grupo">
            <legend className="pausa-leyenda">Motivo (opcional)</legend>
            {MOTIVOS_PAUSA.map((m) => (
              <label key={m === "" ? "sin-motivo" : m} className="chip-opcion">
                <input type="radio" name={nombreMotivo} checked={motivo === m} onChange={() => setMotivo(m)} />
                <span>{TEXTO_MOTIVO_PAUSA[m]}</span>
              </label>
            ))}
          </fieldset>
          <button type="submit" className="primario ancho-completo" disabled={ocupado}>
            Declarar pausa
          </button>
        </form>
      )}
      {hecho !== null && <p role="status">{hecho}</p>}
    </section>
  );
}
