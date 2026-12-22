// REQ-F5-10 · REQ-F6-04 · REQ-F6-05 · REQ-F5-16 · REQ-F2-03 · TST-F5-021 · TST-F5-022 · TST-F2-028 · TST-F2-029 · TASK-F5-01 · TASK-F2-05 · TST-F5-068 · TASK-F5-14 · TASK-D1-06 · DES-D4-44 · TASK-D4-62 · TASK-D4-64 · TASK-D4-74 · TST-F6-135 · TASK-D3-20
// El dolor en la serie (DES-F5-01): 1 toque abre la escala de 0 a 10, 1 toque elige, "punzante" es 1 más. Con 4 o más o
// punzante el ejercicio se corta: la pantalla pregunta la zona y ofrece la alternativa, pero nunca un botón para seguir.
// El valor elegido de la escala usa los colores del tema por `aria-pressed` (`--acento` y `--sobre-acento`, con contraste
// AA en claro y en oscuro, DES-D4-50); el aviso de corte usa el token `--peligro` (tema.css, DES-D4-44).
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
  TEXTO_ALARMA_PECHO,
  TEXTO_DESCANSO_CORTO,
  TEXTO_DESCANSO_POR_DOLOR,
  TEXTO_PECHO_DESPUES,
} from "../../catalogo/alarma";
import { ZONAS_CARGA } from "../../catalogo/biblioteca";
import { ZONA_OTRA, ZONA_PECHO } from "../../domain/progresion/zonas";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { EjercicioBase } from "../../domain/tipos";
import { RANGOS } from "../../domain/validacion";
import { MarcaNivel } from "../../ui/MarcaNivel";
import { boton } from "../estilos";

/** Dolor desde el que se corta el ejercicio (PAR-34): solo para el texto; la regla vive en `domain/progresion`. */
const DOLOR_AVISO = 4;

type PropsEscala = {
  valor: number;
  punzante: boolean;
  alCambiar: (valor: number, punzante: boolean) => void;
  deshabilitado?: boolean;
  /** En la fila de "Hecha" (TST-F5-068): el botón va al lado y la escala abierta y el aviso, debajo de los dos. */
  enFila?: boolean;
  /**
   * Con `enFila`, lo que va al lado del botón del dolor (el botón "Hecha"). Así el DOM y el foco siguen al orden en
   * pantalla: "Dolor", "Hecha" y después los números, que se abren debajo sin mover la fila (TASK-D4-64).
   */
  junto?: ReactNode;
};

/** Escala de 0 a 10 y "punzante" para una serie. El valor de partida es 0 sin tocar nada (TST-F5-022). */
export function EscalaDolor({ valor, punzante, alCambiar, deshabilitado = false, enFila = false, junto }: PropsEscala) {
  const [abierta, setAbierta] = useState(false);
  const resumen = useRef<HTMLButtonElement>(null);
  const corta = valor >= DOLOR_AVISO || punzante;
  const valores = Array.from({ length: RANGOS.dolorMax - RANGOS.dolorMin + 1 }, (_v, i) => i + RANGOS.dolorMin);
  const botonDolor = (
    <button
      ref={resumen}
      className="escala-dolor-boton"
      type="button"
      style={{ ...boton, ...(corta ? { border: "4px solid", fontWeight: 700 } : {}) }}
      aria-expanded={abierta}
      aria-label={`Marcar dolor, ahora ${valor} de 10${punzante ? ", punzante" : ""}`}
      disabled={deshabilitado}
      onClick={() => setAbierta(!abierta)}
    >
      Dolor: {valor} de 10{punzante ? " · punzante" : ""}
    </button>
  );
  return (
    <div className={enFila ? "escala-dolor-fila" : undefined}>
      {enFila ? (
        // La fila no cambia al abrir la escala: lo que se abre va debajo, a todo el ancho (TST-F5-068).
        <div className="escala-dolor-fila-botones">
          {botonDolor}
          {junto}
        </div>
      ) : (
        botonDolor
      )}
      {abierta && (
        // DES-D4-44: grilla pareja (mismo ancho por botón y la misma cantidad por fila salvo la última), en tema.css.
        <fieldset className="escala-dolor-opciones">
          <legend style={{ position: "absolute", left: -9999 }}>Escala de dolor</legend>
          {valores.map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Dolor ${n}`}
              aria-pressed={valor === n}
              style={{ ...boton, padding: "8px 0" }}
              onClick={() => {
                alCambiar(n, punzante);
                setAbierta(false);
                // El número elegido desaparece al plegarse: el foco vuelve al botón que dice el dolor marcado.
                resumen.current?.focus();
              }}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            className="escala-dolor-punzante"
            aria-pressed={punzante}
            style={boton}
            onClick={() => alCambiar(valor, !punzante)}
          >
            Punzante
          </button>
        </fieldset>
      )}
      {corta && (
        <p role="status" className="escala-dolor-aviso" style={{ fontWeight: 700, margin: "8px 0 0" }}>
          Con dolor de {DOLOR_AVISO} o más, o punzante, la app corta el ejercicio.
        </p>
      )}
    </div>
  );
}

export const CONSULTAR_PROFESIONAL =
  "Si el dolor sigue o vuelve, consultá a un profesional de la salud antes de volver a este ejercicio.";

/** "¿Dónde te duele?" en un toque: en el corte de la sesión y al corregir una serie de otro día. */
export function PreguntaZona(p: { soloLectura: boolean; alElegir: (zona: string) => void }) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend>¿Dónde te duele?</legend>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {[...ZONAS_CARGA, ZONA_PECHO, ZONA_OTRA].map((z) => (
          <button key={z} type="button" style={boton} disabled={p.soloLectura} onClick={() => p.alElegir(z)}>
            {z === ZONA_OTRA ? "Otra zona" : z}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export type ResultadoZona = {
  /** Alternativa filtrada también por la zona que se acaba de elegir, o `null` si no hay. */
  alternativa: EjercicioBase | null;
  /** La zona no estaba declarada en el perfil: se ofrece declararla (D38). */
  zonaNoDeclarada: boolean;
  /**
   * D145: con la zona elegida el ejercicio quedó bloqueado (la sesión anterior tuvo dolor de 4 o más en la misma zona):
   * se sugiere consultar a un profesional con el mismo texto de siempre. Ausente = no.
   */
  sugerirProfesional?: boolean;
};

type PropsCorte = {
  /** La zona ya elegida, o `null` si todavía se pregunta. */
  zona: string | null;
  sugerirProfesional: boolean;
  /** Lo que se hace cuando se elige la zona: guarda y devuelve la alternativa. */
  alElegirZona: (zona: string) => Promise<ResultadoZona>;
  /** Para una sesión retomada: busca la alternativa de una zona ya guardada. */
  alBuscarAlternativa: () => Promise<EjercicioBase | null>;
  alUsarAlternativa: (e: EjercicioBase) => Promise<void>;
  alDeclarar: (zona: string) => Promise<void>;
  soloLectura: boolean;
  /** Con un dolor de 7 o más: terminar la sesión acá. La alternativa queda detrás de "Seguir con otro ejercicio" (REQ-F6-04). */
  alDescansar?: (() => void) | undefined;
  /** Nivel que eligió la persona: con él la alternativa de un nivel más alto lleva su marca (D76). Sin él, sin marca. */
  experiencia?: string | undefined;
};

/** El ejercicio se cortó por dolor: zona (1 toque), alternativa o seguir con el próximo. Nunca un "seguir con este". */
export function CorteDolor(p: PropsCorte) {
  const idTitulo = useId();
  const [zona, setZona] = useState<string | null>(p.zona);
  const [alternativa, setAlternativa] = useState<EjercicioBase | null | undefined>(undefined);
  const [noDeclarada, setNoDeclarada] = useState(false);
  const [declarada, setDeclarada] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [profesionalPorZona, setProfesionalPorZona] = useState(false);
  const [sigue, setSigue] = useState(false);
  const descanso = p.alDescansar !== undefined;
  const conProfesional = p.sugerirProfesional || profesionalPorZona;
  const ocupado = useRef(false);
  // Solo al abrir (sesión retomada con la zona ya guardada): la función de la pantalla cambia en cada dibujo.
  const buscar = useRef(p.alBuscarAlternativa);
  buscar.current = p.alBuscarAlternativa;
  const zonaAlAbrir = useRef(p.zona);
  useEffect(() => {
    if (zonaAlAbrir.current === null) return;
    let vivo = true;
    buscar.current().then(
      (a) => vivo && setAlternativa(a),
      () => vivo && setFallo(true),
    );
    return () => {
      vivo = false;
    };
  }, []);

  async function elegir(z: string) {
    if (ocupado.current) return;
    ocupado.current = true;
    setFallo(false);
    try {
      const r = await p.alElegirZona(z);
      setZona(z);
      setAlternativa(r.alternativa);
      setNoDeclarada(r.zonaNoDeclarada && z !== ZONA_OTRA);
      setProfesionalPorZona(r.sugerirProfesional === true);
    } catch {
      setFallo(true); // sin detalle: ni la zona ni el dolor van a un mensaje de error
    } finally {
      ocupado.current = false;
    }
  }

  return (
    // DES-D4-44: tarjeta de aviso del tema con borde y franja del color de alerta; sigue a la vista entera, sin plegables.
    <section
      aria-label="Ejercicio cortado por dolor"
      aria-describedby={idTitulo}
      className="aviso aviso-dolor"
      data-foco-serie=""
      tabIndex={-1}
    >
      <p id={idTitulo} className="aviso-dolor-titulo">
        Cortamos este ejercicio por el dolor.
      </p>
      {conProfesional && <p role="status">{CONSULTAR_PROFESIONAL}</p>}
      {zona === null ? (
        <PreguntaZona soloLectura={p.soloLectura} alElegir={(z) => void elegir(z)} />
      ) : (
        <>
          {noDeclarada && !declarada && (
            <p>
              Esa zona no está en tu perfil.{" "}
              <button
                type="button"
                style={boton}
                disabled={p.soloLectura}
                onClick={() =>
                  void p.alDeclarar(zona).then(
                    () => setDeclarada(true),
                    () => setFallo(true),
                  )
                }
              >
                Declarar esta zona
              </button>
            </p>
          )}
          {declarada && <p role="status">Listo: la zona quedó en tu perfil y se cuida en lo que sigue.</p>}
          {descanso && (
            <>
              {/* Arriba ya se lee "consultá a un profesional": acá alcanza con el descanso. */}
              <p role="status">{conProfesional ? TEXTO_DESCANSO_CORTO : TEXTO_DESCANSO_POR_DOLOR}</p>
              <div className="fila-botones">
                <button type="button" style={boton} disabled={p.soloLectura} onClick={() => p.alDescansar?.()}>
                  Terminar por hoy
                </button>
                {!sigue && (
                  <button type="button" style={boton} disabled={p.soloLectura} onClick={() => setSigue(true)}>
                    Seguir con otro ejercicio
                  </button>
                )}
              </div>
            </>
          )}
          {descanso && !sigue ? null : alternativa === undefined ? (
            <p>Buscando una alternativa…</p>
          ) : alternativa === null ? (
            <p>No hay una alternativa disponible para vos. Seguí con el próximo ejercicio.</p>
          ) : (
            <p>
              Alternativa: {alternativa.nombre}.{" "}
              {p.experiencia !== undefined && (
                <>
                  <MarcaNivel experiencia={p.experiencia} nivel={alternativa.nivel} />{" "}
                </>
              )}
              <button
                type="button"
                style={boton}
                disabled={p.soloLectura}
                onClick={() => void p.alUsarAlternativa(alternativa).catch(() => setFallo(true))}
              >
                Hacer esta alternativa
              </button>
            </p>
          )}
        </>
      )}
      {fallo && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
    </section>
  );
}

/**
 * Dolor en el pecho (REQ-F6-18): en lugar de la sesión queda solo esto. Ni alternativa, ni series, ni "seguir": lo que toca
 * es parar. "Lo marqué por error" vuelve a preguntar la zona.
 */
export function AlarmaPecho(p: { soloLectura: boolean; alCorregir: () => Promise<void> }) {
  const marco = useRef<HTMLElement>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(() => marco.current?.focus(), []);
  return (
    <section ref={marco} tabIndex={-1} role="alert" aria-label="Señal de alarma" className="aviso aviso-dolor">
      <p className="aviso-dolor-titulo">{TEXTO_ALARMA_PECHO}</p>
      <p>{TEXTO_PECHO_DESPUES}</p>
      <button
        type="button"
        className="corregir-boton"
        disabled={p.soloLectura}
        onClick={() => void p.alCorregir().catch(() => setFallo(true))}
      >
        Lo marqué por error
      </button>
      {fallo && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
    </section>
  );
}
