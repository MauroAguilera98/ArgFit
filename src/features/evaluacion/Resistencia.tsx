// REQ-F3-03 · REQ-F3-05 · REQ-F3-07 · TST-F3-006 · TST-F3-007 · TST-F3-008 · TST-F3-009 · TASK-F3-02 · REQ-F1-17 · TST-F1-058 · TASK-F1-08 · TST-F3-040 · TASK-F3-08 · TASK-D4-61 · TASK-D4-74
// REQ-F3-03 · TST-F3-053 · TST-F3-054 · TST-F3-055 · TST-F3-056 · TASK-F3-11
// REQ-F3-09 · TST-F3-043 · TST-F3-044 · TASK-F3-09 · DES-F3-03
// Prueba de resistencia (DES-F3-02): flexiones con aviso de zona (hombro, codo o muñeca, D113) y plancha con cronómetro en
// pantalla, botón "Paré" en la mitad inferior (con la barra de pestañas oculta mientras corre, DES-D4-50) y corte por dolor lumbar. El
// cronómetro usa `performance.now()` (no el reloj de pared): el inicio queda guardado, así el tiempo corrido cuenta aunque
// la app pase a segundo plano. Al guardar la plancha sigue solo al resultado (REQ-F3-09), salvo con el corte por dolor
// lumbar: ahí queda la pantalla con el recordatorio a la vista y "Ver resultado". Debajo del tiempo, un tramo se enciende
// cada 10 s (`PlanchaTramos`).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { MAX_FLEXIONES, MAX_PLANCHA, MENSAJE_RANGO_FLEXIONES, MENSAJE_RANGO_PLANCHA } from "../../data/tests";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, campo, pantalla } from "../estilos";
import { leerAvisoDescanso, prepararSonido } from "../sesion/avisoDescanso";
import { avisarInicio, corridos, tiempoComoTexto } from "../sesion/Cronometro";
import { usePantallaEncendida } from "../sesion/pantallaEncendida";
import { Referencia } from "../sesion/Referencia";
import { PlanchaTramos } from "./PlanchaTramos";

const EJERCICIO_FLEXIONES = "EJ-029";
const EJERCICIO_PLANCHA = "EJ-058";
export const ZONAS_QUE_CARGAN_FLEXIONES = ["hombro", "codo", "muñeca"] as const;
export const AVISO_FLEXIONES =
  "La prueba de flexiones carga el hombro, el codo o la muñeca. Podés hacerla igual o saltearla.";
export const RECORDATORIO_LUMBAR =
  "Cortaste por dolor lumbar. Si el dolor sigue, consultá a un profesional de la salud.";

export const AVISO_PLANCHA = "La plancha carga la zona lumbar. Podés hacerla igual o dejarla para después.";
export const TEXTO_POSTERGADA =
  "Esta prueba pide un esfuerzo largo. Con el modo prudente activo queda para cuando tengas el visto bueno de un médico.";
/** Un toque en "Paré" antes de este tiempo es sin querer: la plancha sigue (REQ-F3-03). "Me duele" vale siempre. */
const MINIMO_PLANCHA_S = 1;

/** Con el modo prudente activo la prueba no se hace (REQ-F3-03): ni flexiones cerca del límite ni una plancha larga. */
export function ResistenciaPostergada({ alPosponer }: { alPosponer: () => void }) {
  return (
    <main style={pantalla}>
      <h1>Prueba de resistencia</h1>
      <p role="note">{TEXTO_POSTERGADA}</p>
      <p>
        Cuando lo tengas, marcalo en <Link href="/perfil">tu perfil</Link>.
      </p>
      <button type="button" className="primario" style={boton} onClick={alPosponer}>
        Volver al inicio
      </button>
    </main>
  );
}

type Props = {
  /** Las zonas que cuidar: las declaradas y las que duelen hoy. */
  zonasSensibles: readonly string[];
  /** Los ejercicios en pausa por dolor. */
  pausados?: readonly string[];
  /** Las flexiones ya medidas (retomar): se pasa directo a la plancha. */
  flexionesGuardadas?: number | null;
  alMedir: (clave: "flexiones" | "plancha", valor: number, salteadaPorZona?: boolean) => void | Promise<void>;
  /** Guardó la plancha: sigue al resultado (sin corte lumbar, solo; con corte, al tocar "Ver resultado"). */
  alTerminar: () => void;
  alPosponer: () => void;
  /** Segundos para acomodarse entre "Empezar" y el cronómetro (REQ-F3-03); la app usa `PREPARACION_S`. */
  preparacion?: number;
  /** Reloj monótono en milisegundos (por defecto `performance.now`); inyectable para las pruebas. */
  reloj?: () => number;
};

/** "listo" queda solo para el corte por dolor lumbar; sin corte, "saliendo" mientras se pasa directo al resultado. */
type Fase = "flexiones" | "plancha" | "listo" | "saliendo";

/** El error a la vista (uno solo por vez), para atarlo a su campo con `aria-describedby`. */
const ID_ERROR = "resistencia-error";

/** Lo que ocupa una caja en la ventana, de arriba a abajo (en px). */
export type Franja = { top: number; bottom: number };

/** DES-D4-50 (0.62.3): "Paré" va fijo abajo solo si el lugar que le deja el bloque (`libre`: el `max-height` que resuelve
 * tema.css, o el alto que toma si es menor) llega a su mínimo táctil (`minimo`, su `min-height`) y al alto que pide su
 * palabra para entrar entera (`etiqueta`, PV-11). Si no, va en la página. Sin medidas (jsdom, sin CSS) queda fijo. */
export function pareFijo(libre: number, minimo: number, etiqueta = 0): boolean {
  const necesario = Math.max(minimo, Number.isFinite(etiqueta) ? etiqueta : 0);
  return !(libre < necesario);
}

/** Lo que se lee de `getComputedStyle` para saber cuánto pide la palabra de un botón. */
export type EstiloEtiqueta = Pick<
  CSSStyleDeclaration,
  "fontSize" | "lineHeight" | "paddingTop" | "paddingBottom" | "borderTopWidth" | "borderBottomWidth"
>;

/** Interlineado que se supone si el navegador da `normal` (las fuentes del sistema rondan 1,2; se redondea para arriba). */
const INTERLINEADO_NORMAL = 1.3;

/** DES-D4-50: el alto (de borde a borde) que pide una línea de texto del botón para no cortarse: el interlineado, el relleno
 * y el borde de arriba y de abajo. No depende de si "Paré" va fijo o en la página (los dos modos solo cambian la posición
 * y el alto de la caja), así medir no cambia la medida y no hay ida y vuelta entre modos. */
export function altoEtiqueta(estilo: EstiloEtiqueta): number {
  const px = (v: string) => {
    const n = Number.parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  };
  const letra = Number.parseFloat(estilo.fontSize);
  const linea = estilo.lineHeight.trim() === "normal" ? letra * INTERLINEADO_NORMAL : px(estilo.lineHeight);
  return (
    linea + px(estilo.paddingTop) + px(estilo.paddingBottom) + px(estilo.borderTopWidth) + px(estilo.borderBottomWidth)
  );
}

/** DES-D4-50: el bloque (tiempo y "Me duele") está tapado si no queda completo entre el encabezado (`arriba`) y la barra
 * de pestañas (`abajo`), con medio píxel de redondeo (son márgenes de aire), o si "Paré" fijo (`pare`, null si va en la
 * página) lo pisa aunque sea una fracción de píxel: ahí no hay tolerancia, porque el último píxel de "Me duele" debajo de
 * "Paré" responde como "Paré". Se redondea a favor de "Me duele": su borde para arriba y el de "Paré" para abajo. */
export function bloqueTapado(bloque: Franja, vista: { arriba: number; abajo: number }, pare: Franja | null): boolean {
  const tolerancia = 0.5;
  return (
    bloque.top < vista.arriba - tolerancia ||
    bloque.bottom > vista.abajo + tolerancia ||
    (pare !== null && Math.ceil(bloque.bottom) > Math.floor(pare.top))
  );
}

/** DES-D4-50: la zona visible para el bloque, medida. Arriba, debajo del encabezado (`encabezado`, null si no está) y del
 * margen de `scroll-padding-top`; abajo, arriba del margen de `scroll-padding-bottom` y de la barra de pestañas si está
 * abajo y a la vista (`barra`; durante la plancha va oculta y su caja es vacía, y en escritorio va a la izquierda). */
export function zonaVisible(
  alto: number,
  margen: { arriba: number; abajo: number },
  encabezado: Franja | null,
  barra: Franja | null,
): { arriba: number; abajo: number } {
  const arriba = Math.max(margen.arriba, encabezado?.bottom ?? 0);
  let abajo = alto - margen.abajo;
  if (barra !== null && barra.bottom > barra.top && barra.top > alto / 2) abajo = Math.min(abajo, barra.top);
  return { arriba, abajo };
}

export function Resistencia({
  zonasSensibles,
  pausados = [],
  flexionesGuardadas = null,
  alMedir,
  alTerminar,
  alPosponer,
  preparacion = 0,
  reloj,
}: Props) {
  const ahora = reloj ?? (() => performance.now());
  const avisar =
    ZONAS_QUE_CARGAN_FLEXIONES.some((z) => zonasSensibles.includes(z)) || pausados.includes(EJERCICIO_FLEXIONES);
  const avisarPlancha = zonasSensibles.includes("lumbar") || pausados.includes(EJERCICIO_PLANCHA);
  const [confirmoPlancha, setConfirmoPlancha] = useState(!avisarPlancha);
  const [fase, setFase] = useState<Fase>(flexionesGuardadas === null ? "flexiones" : "plancha");
  const [confirmoAviso, setConfirmoAviso] = useState(!avisar);
  const [saltearFlexiones, setSaltearFlexiones] = useState(false);
  const [flexiones, setFlexiones] = useState(flexionesGuardadas ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [corriendo, setCorriendo] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [manual, setManual] = useState("");
  const [corteLumbar, setCorteLumbar] = useState(false);
  // Lo mismo que `corteLumbar`, pero leído sin esperar el render: decide si se muestra el recordatorio antes del resultado.
  const huboDolor = useRef(false);
  const inicio = useRef(0);
  const enCurso = useRef<HTMLDivElement>(null);
  const principal = useRef<HTMLElement>(null);
  const guardando = useRef(false);
  const botonPare = useRef<HTMLButtonElement>(null);

  // PV-18 (DES-D4-50): el error de rango queda atado a su campo; el de guardar no es de ningún campo.
  const errorFlexiones = error === MENSAJE_RANGO_FLEXIONES;
  const errorManual = error === MENSAJE_RANGO_PLANCHA;
  /** Negativos mientras la persona se acomoda. */
  const segundosCorridos = () => corridos(ahora(), inicio.current);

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
    if (porDolor) {
      huboDolor.current = true;
      setCorteLumbar(true);
    }
    if (!(await guardar("plancha", valor, saltearFlexiones))) return;
    // REQ-F3-09: si hubo corte por dolor lumbar en esta prueba (aunque el guardado que lo cortó haya fallado y se cierre
    // después a mano, o el tope de 600 s le gane por milisegundos), primero el recordatorio a la vista; si no, al resultado.
    if (huboDolor.current) return setFase("listo");
    setFase("saliendo");
    alTerminar();
  }

  // El cronómetro se actualiza con el reloj monótono; al llegar al tope de 600 s para solo.
  // `cerrarPlancha` y `segundosCorridos` solo leen refs y estado estable de esta fase.
  // biome-ignore lint/correctness/useExhaustiveDependencies: el intervalo se rearma solo al arrancar o parar
  useEffect(() => {
    if (!corriendo) return;
    let antes = -preparacion;
    const id = setInterval(() => {
      const s = segundosCorridos();
      if (antes < 0 && s >= 0) avisarInicio();
      antes = s;
      setSegundos(s);
      if (s >= MAX_PLANCHA) void cerrarPlancha(MAX_PLANCHA, false);
    }, 200);
    return () => clearInterval(id);
  }, [corriendo]);

  // La persona está en posición y no toca la pantalla: sin esto se apaga en medio de la prueba.
  usePantallaEncendida(corriendo);

  // DES-D4-50: mientras corre la plancha, la barra de pestañas de abajo se oculta (tema.css, por `data-plancha` en el
  // `html`) (decisión de Mauro, 2026-12-10): "Paré" y "Me duele" entran con la letra agrandada y un toque sin querer no
  // saca de la prueba sin guardar. Vuelve al terminar, cortar o desmontarse (también si un error desmonta la pantalla):
  // el atributo vive lo que vive este efecto. Va antes que el de abajo, que mide con la barra ya oculta.
  useLayoutEffect(() => {
    if (!corriendo) return;
    const raiz = document.documentElement;
    raiz.dataset.plancha = "curso";
    return () => {
      delete raiz.dataset.plancha;
      raiz.style.removeProperty("--alto-encabezado-medido");
    };
  }, [corriendo]);

  // DES-D4-50: al arrancar, la persona ya está en posición y no puede scrollear. El tiempo y "Me duele la zona lumbar" se
  // llevan al principio de la zona visible (debajo del encabezado, por `scroll-padding-top`), arriba de "Paré". El foco va
  // al bloque (no a un botón: un Enter no corta la plancha); "Empezar" se desmonta y sin esto caería al `body` (PV-10).
  // Se mide lo que ocupa de verdad: el alto del bloque queda en `--alto-plancha-curso` y el del encabezado (crece con la
  // letra grande) en `--alto-encabezado-medido`; con ellos, tema.css calcula cuánto lugar le queda a "Paré" fijo
  // (`max-height`). Si no llega a su mínimo (`min-height`) o al alto que pide su palabra, "Paré" va en la página, debajo de "Me duele" (`data-pare`):
  // nunca se pisan. Si la ventana cambia de tamaño, se gira o la página cambia de alto (por ejemplo, termina de cargar el
  // dibujo de arriba, sin evento de tamaño ni de scroll), se vuelve a medir y, solo si la persona no se fue del bloque y
  // quedó tapado o fuera de la ventana, se lo vuelve a llevar arriba; si la persona subió a leer, no se la mueve. Sin mover el
  // foco, sin animación y antes de pintar: "instant" (no "auto", que toma el `scroll-behavior: smooth` del `html`).
  useLayoutEffect(() => {
    if (!corriendo) return;
    const bloque = enCurso.current;
    const main = principal.current;
    const boton = botonPare.current;
    if (bloque === null || main === null || boton === null) return;
    const raiz = document.documentElement;
    const caja = (selector: string): Franja | null => document.querySelector(selector)?.getBoundingClientRect() ?? null;
    const medir = () => {
      const encabezado = caja("header.encabezado");
      if (encabezado !== null)
        raiz.style.setProperty("--alto-encabezado-medido", `${Math.ceil(Math.max(0, encabezado.bottom))}px`);
      main.style.setProperty("--alto-plancha-curso", `${Math.ceil(bloque.getBoundingClientRect().height)}px`);
      // El lugar de "Paré" fijo se lee en modo fijo: la misma cuenta de tema.css, ya resuelta por el navegador (el
      // `max-height` y, si es menor, el alto que toma). Se compara con su mínimo táctil y con lo que pide su palabra
      // (PV-11): con letra grande en una pantalla baja, 44 px no alcanzan y "Paré" iría cortado.
      delete main.dataset.pare;
      const estilo = getComputedStyle(boton);
      const medidas = [estilo.maxHeight, estilo.height].map(Number.parseFloat).filter(Number.isFinite);
      const libre = medidas.length > 0 ? Math.min(...medidas) : Number.NaN;
      if (!pareFijo(libre, Number.parseFloat(estilo.minHeight), altoEtiqueta(estilo))) main.dataset.pare = "flujo";
    };
    const tapado = () => {
      // La zona visible: debajo del encabezado y arriba de la barra de pestañas si se ve, con los márgenes de
      // `scroll-padding` del `html` (los que usa el navegador al llevar algo a la vista).
      const estiloRaiz = getComputedStyle(raiz);
      const vista = zonaVisible(
        window.innerHeight,
        {
          arriba: Number.parseFloat(estiloRaiz.scrollPaddingTop) || 0,
          abajo: Number.parseFloat(estiloRaiz.scrollPaddingBottom) || 0,
        },
        caja("header.encabezado"),
        caja(".nav-inferior"),
      );
      const fijo = getComputedStyle(boton).position === "fixed";
      return bloqueTapado(bloque.getBoundingClientRect(), vista, fijo ? boton.getBoundingClientRect() : null);
    };
    // Si la persona dejó el bloque donde lo puso la pantalla: solo lo cambia un scroll de la persona (lo apaga si deja el
    // bloque tapado o fuera de la ventana, subió a leer; lo prende si lo deja a la vista, volvió). Un cambio de tamaño no
    // lo toca en ningún sentido: si después de reacomodar el bloque sigue tapado, es la pantalla la que no llegó, no la
    // persona que se fue, y el próximo cambio lo vuelve a intentar (uno por cambio: llevarlo arriba no cambia tamaños ni
    // deja un scroll que cuente, así que no hay bucle); y si una ventana más alta deja a la vista el bloque de quien subió
    // a leer, no es que volvió, y al achicarse no se la mueve. Tampoco hay lapso de gracia después de un cambio: el scroll
    // que sigue (la inercia de quien sube mientras aparece la barra del navegador) es de la persona.
    let aLaVista = true;
    // El scroll que dejó la pantalla al llevar el bloque arriba: un evento de scroll con la misma posición no es de la
    // persona (llega un cuadro después y el dibujo pudo haber corrido el bloque en el medio).
    let scrollPropio = window.scrollY;
    // `?.`: jsdom (los tests) no lo trae; todos los navegadores sí.
    const llevarArriba = () => {
      bloque.scrollIntoView?.({ block: "start", behavior: "instant" });
      scrollPropio = window.scrollY;
    };
    // Todo scroll que no dejó la pantalla es de la persona: si deja el bloque tapado o fuera de la ventana, subió a leer.
    const alScrollear = () => {
      if (window.scrollY === scrollPropio) return;
      scrollPropio = window.scrollY;
      aLaVista = !tapado();
    };
    const alCambiarTamano = () => {
      medir();
      if (aLaVista && tapado()) llevarArriba();
    };
    bloque.focus({ preventScroll: true });
    medir();
    llevarArriba();
    const vista = window.visualViewport;
    window.addEventListener("resize", alCambiarTamano);
    vista?.addEventListener("resize", alCambiarTamano);
    window.addEventListener("scroll", alScrollear, { passive: true });
    // La página o el bloque cambian de alto sin cambiar la ventana. Al cuadro siguiente (no adentro del aviso: medir cambia
    // el alto de la página y el navegador lo daría por un bucle).
    let cuadro = 0;
    const observador =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            cancelAnimationFrame(cuadro);
            cuadro = requestAnimationFrame(alCambiarTamano);
          });
    observador?.observe(document.body);
    observador?.observe(bloque);
    return () => {
      observador?.disconnect();
      if (observador !== null) cancelAnimationFrame(cuadro);
      window.removeEventListener("resize", alCambiarTamano);
      vista?.removeEventListener("resize", alCambiarTamano);
      window.removeEventListener("scroll", alScrollear);
      main.style.removeProperty("--alto-plancha-curso");
      delete main.dataset.pare;
    };
  }, [corriendo]);

  async function confirmarManual() {
    setError(null);
    const t = manual.trim();
    const n = /^\d+$/.test(t) ? Number(t) : Number.NaN;
    if (!Number.isInteger(n) || n < 0 || n > MAX_PLANCHA) return setError(MENSAJE_RANGO_PLANCHA);
    await cerrarPlancha(n, false);
  }

  // Mientras se pasa al resultado queda solo el título: sin la plancha ni un botón que tocar.
  if (fase === "saliendo") {
    return (
      <main style={pantalla}>
        <h1>Prueba de resistencia</h1>
      </main>
    );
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
        <p>
          Hacé flexiones seguidas, con el cuerpo recto y el pecho cerca del piso. Pará cuando la técnica se rompe o te
          quedan 1 o 2: no hace falta llegar al límite. Si duele, pará.
        </p>
        <Referencia id={EJERCICIO_FLEXIONES} nombre="Flexiones de brazos" pararALaVista />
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

  if (!confirmoPlancha) {
    return (
      <main style={pantalla}>
        <h1>Plancha</h1>
        <p role="note">{AVISO_PLANCHA}</p>
        <button type="button" style={boton} onClick={() => setConfirmoPlancha(true)}>
          Hacerla igual
        </button>{" "}
        <button type="button" style={boton} onClick={alPosponer}>
          Dejarla para después
        </button>
      </main>
    );
  }

  return (
    <main ref={principal} style={pantalla}>
      <h1>Plancha</h1>
      <p>
        Sostené la plancha con el abdomen firme y el cuerpo recto, sin aguantar la respiración. Pará cuando se te cae la
        cadera. Si duele la zona lumbar, cortá.
      </p>
      <Referencia id={EJERCICIO_PLANCHA} nombre="Plancha frontal" pararALaVista />
      {/* El bloque de la plancha en curso: el tiempo y "Me duele la zona lumbar", juntos y en ese orden. */}
      <div ref={enCurso} tabIndex={-1} className="plancha-curso">
        <p role="timer" aria-live="off" className="plancha-tiempo">
          {tiempoComoTexto(segundos)}
          <PlanchaTramos segundos={segundos} />
        </p>
        {corriendo && preparacion > 0 && (
          <p role="status" className="solo-lector">
            {segundos < 0 ? `Acomodate: empieza en ${preparacion} segundos.` : "Empezó."}
          </p>
        )}
        {corriendo && (
          <button type="button" style={boton} onClick={() => void cerrarPlancha(Math.max(0, segundosCorridos()), true)}>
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
                if (leerAvisoDescanso()) prepararSonido();
                inicio.current = ahora() + preparacion * 1000;
                setSegundos(-preparacion);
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
          {/* DES-D4-50: el botón grande de abajo termina arriba del borde seguro (la barra de pestañas va oculta, tema.css). */}
          <button
            type="button"
            ref={botonPare}
            className="plancha-pare"
            onClick={() => {
              const s = segundosCorridos();
              if (s >= MINIMO_PLANCHA_S) void cerrarPlancha(s, false);
            }}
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
