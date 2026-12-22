// REQ-F5-27 · TST-F5-112 · TST-F5-113 · TST-F5-115 · TST-F5-116 · TST-F5-121 · TASK-F5-26
// REQ-F5-13 · TST-F5-102 · TASK-F5-22 · TST-F5-136 · TST-F5-137 · TASK-D2-09
// REQ-F5-22 · TST-F5-059 · TST-F5-060 · TST-F5-068 · TASK-F5-12 · TASK-F5-14 · DES-F5-01 · REQ-F5-24 · TST-F5-069 · TST-F5-070 · TST-F5-071 · TASK-F5-15 · DES-F5-06 · TASK-D4-52 · DES-D4-44 · TASK-D4-62 · TASK-D4-64 · TST-F1-099 · TST-F1-100 · TASK-D4-72 · DES-D4-49
// REQ-F5-22 · TST-F5-083 · TST-F5-084 · TASK-F5-20 · TST-F5-092 · TST-F5-093 · TASK-D3-15 · DES-D4-53 · REQ-F6-03 · TST-F6-071 · TST-F6-078
// REQ-F5-01 · REQ-F5-02 · REQ-F5-22 · TST-F5-106 · TST-F5-107 · TST-F5-108 · TST-F5-109 · TST-F5-110 · TST-F5-111 · TASK-F5-23
// REQ-F5-01 · REQ-F5-17 · TST-F5-111 · TST-F5-125 · TST-F5-126 · TST-F5-128 · TASK-D3-18
// REQ-F1-08 · REQ-F5-01 · REQ-F5-02 · REQ-F5-10 · REQ-F5-16 · REQ-F5-17 · TST-F5-035 · TASK-F5-05 · TST-F5-042 · TST-F5-043 · TASK-F5-06 · REQ-F6-03 · TST-F5-001 · TST-F5-002 · TST-F5-003 · TST-F5-004 · TST-F5-022 · TST-F5-034 · TST-F6-008 · TASK-F5-01 · TST-F5-044
// Una serie (DES-F5-01): valores precargados, botones − y + de 44 × 44 px o más, teclado decimal ("82,5" y "82.5"), el RIR
// con 1 toque entre 0 y 5 (vacío en la primera serie de cada ejercicio, TASK-F5-23; en los ejercicios por segundos no se
// pide, D142, y son los segundos los que arrancan vacíos en la primera serie), validación con los rangos de PAR-40 y el dolor. Muestra y pide; las reglas (rangos, tope semanal) vienen de
// `domain/`.

import { type CSSProperties, type RefObject, useEffect, useId, useRef, useState } from "react";
import type { Medida } from "../../catalogo/medida";
import { ErrorCandado } from "../../data/candado";
import { barraYDiscos } from "../../domain/discos";
import { kgTexto, superaTopeDeSemana } from "../../domain/progresion/topes";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { BarraDiscos, Centesimas, ModoCarga, RepsPorLado, Unidad } from "../../domain/tipos";
import { cargaEscrita, centesimasALb, PASO_VISTA, parsearCentesimas } from "../../domain/unidades";
import { ladoPeor, RANGOS, validarCargaEscrita } from "../../domain/validacion";
import { EtiquetaPeso, type TipoPeso } from "../../ui/EtiquetaPeso";
import { useFocoAtrapado } from "../../ui/foco";
import { MENSAJE_SERIE_SIN_ESPACIO, mensajeDeGuardar } from "../errorGuardar";
import { boton, botonPaso } from "../estilos";
import { Cronometro } from "./Cronometro";
import { VentanaDiscos } from "./Discos";
import { EscalaDolor } from "./Dolor";
import type { EnPantalla } from "./serieAMedias";

/** Qué es el RIR, en una frase simple (REQ-F5-17). Explica; no aconseja cuánta carga usar. */
export const TEXTO_RIR =
  "RIR son las repeticiones que te quedaban en reserva al terminar la serie: cuántas más habrías podido hacer con buena técnica. 0 es que no podías hacer ninguna más; 2, que te quedaban 2. Respondé con sinceridad: la app usa este número para decidir si te conviene subir la carga.";

/**
 * Lo escrito en la serie. `izq` y `der` están solo con el detalle por lado abierto (REQ-F5-27): entonces mandan sobre
 * `reps`, que no se muestra.
 */
export type ValoresSerie = { carga: string; reps: string; rir: string; izq?: string; der?: string };
export type SerieValida = {
  carga: Centesimas;
  cargaIngresada: number;
  /** Con reps por lado, la del lado peor (REQ-F5-27). */
  reps: number | null;
  segundos: number | null;
  /** null en los ejercicios por segundos: no se pide (D142). */
  rir: number | null;
  /** Las reps de cada lado, solo si la persona las anotó (REQ-F5-27). */
  porLado?: RepsPorLado;
};
type CampoSerie = "carga" | "reps" | "rir" | "izq" | "der";
export type ErroresSerie = Partial<Record<CampoSerie, string>>;

/** Kg máximos de PAR-40 en lb, para el tope de los botones: 500 kg = 1.102,3 lb. */
const MAX_LB_CENTESIMAS = 110_230;
const MENSAJE_LB = "La carga va de 0 a 1.102,3 lb.";
const MENSAJE_KG = "La carga va de 0 a 500 kg, de a 0,25.";
export const MENSAJE_OTRA_PESTANA =
  'Esta sesión la tiene abierta otra pestaña. Seguí en esa o tocá "Seguir en esta pestaña".';

/**
 * El aviso cuando una serie no se pudo guardar (REQ-F5-13): el de otra pestaña, el de sin espacio en palabras (qué hacer,
 * TASK-D2-09) o el general, sin detalle del error.
 */
export const mensajeDeFallo = (e: unknown): string =>
  e instanceof ErrorCandado
    ? MENSAJE_OTRA_PESTANA
    : mensajeDeGuardar(e, MENSAJE_SERIE_SIN_ESPACIO, MENSAJE_ERROR_GUARDAR);

const entero = (t: string): number | null => (/^-?\d+$/.test(t.trim()) ? Number(t.trim()) : null);

/** De cuánto a cuánto se puede escribir en el campo de reps, segundos o minutos (1 a 10: los mismos 600 s de tope). */
const limitesDe = (modo: ModoCarga, enMinutos: boolean): [number, number] =>
  enMinutos
    ? [1, RANGOS.planchaMax / 60]
    : modo === "segundos"
      ? [0, RANGOS.planchaMax]
      : [RANGOS.repsMin, RANGOS.repsMax];

/** Valida lo escrito contra PAR-40. En lb el rango se muestra convertido. */
export function validarValores(
  v: ValoresSerie,
  modo: ModoCarga,
  unidad: Unidad,
  medida: Medida | null = null,
): { ok: true; valor: SerieValida } | { ok: false; errores: ErroresSerie } {
  const errores: ErroresSerie = {};
  let carga = 0;
  let ingresada = 0;
  if (modo === "kg") {
    const c = cargaEscrita(v.carga, unidad);
    if (c === null) errores.carga = unidad === "kg" ? `Falta la carga. ${MENSAJE_KG}` : `Falta la carga. ${MENSAJE_LB}`;
    else if (unidad === "kg" ? !validarCargaEscrita(c.ingresada).ok : c.centesimas > RANGOS.cargaMax) {
      errores.carga = unidad === "kg" ? MENSAJE_KG : MENSAJE_LB;
    } else {
      carga = c.centesimas;
      ingresada = c.ingresada;
    }
  }
  const enMinutos = medida === "minutos" && modo === "segundos";
  const [min, max] = limitesDe(modo, enMinutos);
  const fueraDeRango = (x: number | null): x is null => x === null || x < min || x > max;
  // REQ-F5-27: con el detalle por lado abierto se validan los dos lados y la serie cuenta el lado peor.
  const conLados = modo !== "segundos" && v.izq !== undefined && v.der !== undefined;
  const izq = conLados ? entero(v.izq ?? "") : null;
  const der = conLados ? entero(v.der ?? "") : null;
  if (conLados) {
    if (fueraDeRango(izq)) errores.izq = `Las repeticiones van de ${min} a ${max}.`;
    if (fueraDeRango(der)) errores.der = `Las repeticiones van de ${min} a ${max}.`;
  }
  const lados = conLados && izq !== null && der !== null ? { izq, der } : null;
  const n = lados !== null ? ladoPeor(lados) : conLados ? null : entero(v.reps);
  if (!conLados && fueraDeRango(n)) {
    // La primera serie por segundos arranca vacía (Mauro, 2026-12-13): sin escribirlos no se guarda, como el RIR.
    if (modo === "segundos") {
      const que = enMinutos ? "los minutos" : "los segundos";
      errores.reps =
        v.reps.trim() === ""
          ? `Faltan ${que}: escribí de ${min} a ${max}.`
          : `L${que.slice(1)} van de ${min} a ${max}.`;
    } else errores.reps = `${medida === "pasos" ? "Los pasos" : "Las repeticiones"} van de ${min} a ${max}.`;
  }
  // D142: en los ejercicios por segundos no se pide el RIR ni se guarda; lo que haya escrito no cuenta.
  const conRir = modo !== "segundos";
  const rir = conRir ? entero(v.rir) : null;
  if (conRir) {
    // La primera serie de cada ejercicio arranca sin RIR (TASK-F5-23): sin elegirlo no se guarda.
    if (v.rir.trim() === "") errores.rir = `Falta el RIR: elegí de ${RANGOS.rirMin} a ${RANGOS.rirMax}.`;
    else if (rir === null || rir < RANGOS.rirMin || rir > RANGOS.rirMax) {
      errores.rir = `El RIR va de ${RANGOS.rirMin} a ${RANGOS.rirMax}.`;
    }
  }
  if (Object.keys(errores).length > 0 || n === null || (conRir && rir === null)) return { ok: false, errores };
  return {
    ok: true,
    valor: {
      carga,
      cargaIngresada: ingresada,
      reps: modo === "segundos" ? null : n,
      segundos: modo === "segundos" ? (enMinutos ? n * 60 : n) : null,
      rir,
      ...(lados === null ? {} : { porLado: lados }),
    },
  };
}

/** Texto de una carga en kg (centésimas) en la unidad de la persona, para precargar el campo. */
export const cargaComoTexto = (centesimasKg: Centesimas, unidad: Unidad): string =>
  kgTexto(unidad === "kg" ? centesimasKg : centesimasALb(centesimasKg));

/** Baja un valor (centésimas de la unidad) a la grilla de la unidad: 0,25 kg o 0,5 lb. Nunca sube. */
const aLaGrilla = (centesimas: number, unidad: Unidad): number =>
  Math.floor(centesimas / PASO_VISTA[unidad]) * PASO_VISTA[unidad];

/**
 * La carga sugerida para precargar el campo, en la grilla de la unidad actual: una sugerencia que viene de un historial en
 * la otra unidad (100 lb = 45,36 kg) no se podría confirmar tal cual. Se redondea hacia abajo, nunca por encima de la
 * sugerencia `[SUPUESTO]`.
 */
export const cargaSugeridaComoTexto = (centesimasKg: Centesimas, unidad: Unidad): string =>
  kgTexto(aLaGrilla(unidad === "kg" ? centesimasKg : centesimasALb(centesimasKg), unidad));

type PropsCampo = {
  id: string;
  etiqueta: string;
  /** Nombre corto para los botones: "Más carga", "Menos RIR". */
  nombre: string;
  valor: string;
  error: string | undefined;
  decimal?: boolean;
  soloLectura: boolean;
  alCambiar: (v: string) => void;
  alRestar: () => void;
  alSumar: () => void;
  /**
   * El valor principal de la serie (REQ-F5-22): se dibuja en grande, con su unidad al lado. Solo cambia la presentación.
   * `detalle` (DES-D4-53) es la etiqueta de qué peso se anota: va centrada justo debajo del número y su unidad, y es la
   * descripción accesible del campo.
   */
  principal?: { unidad: string; detalle?: TipoPeso };
  /** Parte de la etiqueta que solo oye el lector de pantalla (TST-F5-068): la etiqueta visible queda corta. */
  etiquetaOculta?: string;
  /** La etiqueta entera solo para el lector de pantalla: la unidad al lado del número ya dice qué es (TST-F5-068). */
  sinEtiquetaVisible?: boolean;
  /**
   * Ejercicio a un lado (REQ-F5-27): píldora "por lado" al lado de la etiqueta o, si la etiqueta es solo para el lector
   * (la carga), debajo del número junto a la de qué peso se anota. Es descripción accesible del campo, como "por
   * mancuerna": el nombre del campo no cambia.
   */
  porLado?: boolean;
};

/** El rótulo "por lado" de un ejercicio a un lado (REQ-F5-27): píldora chica, a la vista. */
function PorLado({ id }: { id: string }) {
  return (
    <span id={id} className="serie-por-lado">
      por lado
    </span>
  );
}

const estiloCampo: CSSProperties = {
  flex: 1,
  minWidth: 0,
  minHeight: 44,
  fontSize: 16,
  padding: "8px 12px",
  boxSizing: "border-box",
  textAlign: "center",
};

/** El número del valor principal (REQ-F5-22). Va en línea porque los campos de la app ya fijan su tamaño con `style`. */
const estiloCampoPrincipal: CSSProperties = {
  ...estiloCampo,
  // Lugar para unas 6 cifras; si no entra junto a los botones (zoom alto), la fila se parte y el número no se corta.
  minWidth: "3.2em",
  minHeight: 72,
  padding: "0 2px",
  border: "none",
  borderBottom: "2px solid var(--borde)",
  borderRadius: 0,
  background: "transparent",
  color: "var(--texto)",
  fontFamily: "var(--fuente-titulos)",
  // Tamaño fluido, definido en tema.css: se achica en pantallas angostas y con zoom, así el número no se corta.
  fontSize: "var(--serie-numero)",
  fontWeight: 700,
  lineHeight: 1,
};
const botonPrincipal: CSSProperties = {
  ...boton,
  flex: "none",
  padding: 0,
  minWidth: "var(--serie-paso)",
  minHeight: "var(--serie-paso)",
  fontSize: 28,
  fontWeight: 700,
  lineHeight: 1,
};

function Campo(p: PropsCampo) {
  // DES-D4-35: el "−" y el "+" de los campos chicos usan `botonPaso` (mismo tamaño que en la ficha); el de la carga, el suyo.
  const estiloBoton = p.principal !== undefined ? botonPrincipal : botonPaso;
  const idError = `${p.id}-error`;
  const idDetalle = `${p.id}-detalle`;
  const detalle = p.principal?.detalle;
  const idLado = `${p.id}-lado`;
  const porLado = p.porLado === true;
  // Con la etiqueta solo para el lector (la carga), "por lado" va debajo del número; si no, al lado de la etiqueta.
  const porLadoAbajo = porLado && p.sinEtiquetaVisible === true;
  const describe = [
    detalle !== undefined ? idDetalle : null,
    porLado ? idLado : null,
    p.error !== undefined ? idError : null,
  ]
    .filter((x) => x !== null)
    .join(" ");
  const etiqueta = (
    <label
      htmlFor={p.id}
      style={{ display: porLado && !porLadoAbajo ? "inline" : "block" }}
      className={
        p.sinEtiquetaVisible === true
          ? "solo-lector"
          : p.principal !== undefined
            ? "serie-principal-etiqueta"
            : undefined
      }
    >
      {p.etiqueta}
      {p.etiquetaOculta !== undefined && <span className="solo-lector">{p.etiquetaOculta}</span>}
    </label>
  );
  return (
    <div style={{ margin: "8px 0" }} className={p.principal !== undefined ? "serie-principal" : undefined}>
      {porLado && !porLadoAbajo ? (
        <div
          className={
            p.principal !== undefined ? "serie-etiqueta-lado serie-etiqueta-lado-centro" : "serie-etiqueta-lado"
          }
        >
          {etiqueta}
          <PorLado id={idLado} />
        </div>
      ) : (
        etiqueta
      )}
      <div
        style={{
          display: "flex",
          gap: 4,
          alignItems: "center",
          ...(p.principal !== undefined ? { flexWrap: "wrap", justifyContent: "center" } : {}),
        }}
      >
        <button
          type="button"
          style={estiloBoton}
          aria-label={`Menos ${p.nombre}`}
          disabled={p.soloLectura}
          onClick={p.alRestar}
        >
          −
        </button>
        <input
          id={p.id}
          style={p.principal !== undefined ? estiloCampoPrincipal : estiloCampo}
          type="text"
          inputMode={p.decimal === true ? "decimal" : "numeric"}
          autoComplete="off"
          value={p.valor}
          readOnly={p.soloLectura}
          aria-invalid={p.error !== undefined}
          aria-describedby={describe === "" ? undefined : describe}
          onChange={(e) => p.alCambiar(e.target.value)}
        />
        {/* La unidad repite lo que ya dice la etiqueta del campo: es decorativa para el lector de pantalla. */}
        {p.principal !== undefined && (
          <span className="serie-principal-unidad" aria-hidden="true">
            {p.principal.unidad}
          </span>
        )}
        <button
          type="button"
          style={estiloBoton}
          aria-label={`Más ${p.nombre}`}
          disabled={p.soloLectura}
          onClick={p.alSumar}
        >
          +
        </button>
      </div>
      {/* Debajo del número y su unidad, fuera de la fila: así la fila no crece y no se parte a 360 px (D133). */}
      {porLadoAbajo ? (
        <div className="serie-principal-detalles">
          {detalle !== undefined && <EtiquetaPeso id={idDetalle} tipo={detalle} />}
          <PorLado id={idLado} />
        </div>
      ) : (
        detalle !== undefined && (
          <EtiquetaPeso id={idDetalle} tipo={detalle} centrada className="serie-principal-detalle" />
        )
      )}
      {p.error !== undefined && (
        <p id={idError} role="alert" style={{ margin: "4px 0 0", fontWeight: 700 }}>
          {p.error}
        </p>
      )}
    </div>
  );
}

const VALORES_RIR = Array.from({ length: RANGOS.rirMax - RANGOS.rirMin + 1 }, (_v, i) => i + RANGOS.rirMin);

type PropsRir = {
  id: string;
  /** El RIR elegido como texto, o `""` sin elegir (primera serie de cada ejercicio, TASK-F5-23). */
  valor: string;
  error: string | undefined;
  soloLectura: boolean;
  grupo: RefObject<HTMLFieldSetElement | null>;
  alElegir: (n: number) => void;
};

/**
 * El RIR como seis números de 0 a 5 (DES-F5-01, TASK-F5-23): 1 toque elige, como la escala de dolor. Sin elegir no hay
 * ninguno marcado. Con error, los números llevan el borde de error y el texto queda ligado al grupo y a cada número.
 */
function CampoRir(p: PropsRir) {
  const idError = `${p.id}-error`;
  const describe = p.error !== undefined ? idError : undefined;
  return (
    <fieldset
      ref={p.grupo}
      className="serie-rir"
      aria-describedby={describe}
      data-error={p.error !== undefined ? "true" : undefined}
    >
      <legend className="serie-rir-leyenda">
        RIR <span className="solo-lector">(repeticiones que te quedaban)</span>
      </legend>
      <div className="serie-rir-opciones">
        {VALORES_RIR.map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`RIR ${n}`}
            aria-pressed={p.valor === String(n)}
            aria-describedby={describe}
            disabled={p.soloLectura}
            style={{ ...boton, padding: "8px 0" }}
            onClick={() => p.alElegir(n)}
          >
            {n}
          </button>
        ))}
      </div>
      {p.error !== undefined && (
        <p id={idError} role="alert" className="error-campo">
          {p.error}
        </p>
      )}
    </fieldset>
  );
}

/** `tocada`: la persona cambió algo en este formulario desde que apareció (un doble toque no cambia nada, REQ-F5-05). */
type Extra = { dolor: number; punzante: boolean; sobreTope: boolean; tocada: boolean };
type Props = {
  etiqueta: string;
  modo: ModoCarga;
  unidad: Unidad;
  /** Paso del equipo en centésimas de kg (solo con carga en kg). */
  paso: Centesimas;
  inicial: ValoresSerie;
  /**
   * Tope de la semana que da el motor (`Sugerencia.topeSemana`, DES-D3-03 paso 8), para avisar de una carga sobre el tope
   * semanal (REQ-F6-03). Tras un salto con menos reps es la carga del salto (D138). Sin tope, no avisa.
   */
  topeSemana: Centesimas | null;
  soloLectura: boolean;
  alConfirmar: (valor: SerieValida, extra: Extra) => Promise<void>;
  /**
   * Solo en un ejercicio con barra (REQ-F5-24): la barra y los discos de la persona, para "¿Qué discos pongo?". Si su
   * unidad no es la del campo, valen los valores por defecto de la unidad del campo.
   */
  discos?: BarraDiscos;
  /** Un ejercicio con dos mancuernas (D133): "por mancuerna" junto a la unidad de la carga. Solo un rótulo. */
  porMancuerna?: boolean;
  /** Qué peso se anota (DES-D4-53): si viene, manda sobre `porMancuerna`. Solo una etiqueta. */
  pesoAnotado?: TipoPeso | null;
  /**
   * Ejercicio a un lado (REQ-F5-27): "por lado" junto a la carga y las reps, y "Anotar cada lado" para escribir las reps de
   * cada lado (opcional, detrás de un toque). Sin el detalle, la serie se guarda como siempre.
   */
  unilateral?: boolean;
  /**
   * La serie vuelve sin guardar (REQ-F5-13, TASK-F5-22): se había mostrado hecha y su escritura falló. Trae el dolor que
   * tenía y el aviso, para reintentar con lo mismo que había en pantalla.
   */
  sinGuardar?: { dolor: number; punzante: boolean; aviso: string };
  /** En qué se cuenta si no es en repeticiones ni en segundos (D154): los pasos se guardan como reps, y los minutos en segundos. */
  medida?: Medida | null;
  /** Lo que había en pantalla antes de una recarga (REQ-F5-30): manda sobre `inicial`. */
  aMedias?: EnPantalla | undefined;
  /** Cada cambio que hace la persona, para poder retomarlo. */
  alTocar?: (e: EnPantalla) => void;
  /** Se corrige una serie ya guardada (REQ-F5-08): parte del dolor que tenía y el botón dice "Guardar cambios". */
  correccion?: { dolor: number; punzante: boolean };
};

/** Suma `delta` centésimas (de la unidad) a lo escrito, sin salirse de 0 ni del máximo, y cae en la grilla de la unidad. */
function mover(texto: string, delta: number, unidad: Unidad): string {
  const c = cargaEscrita(texto, unidad);
  const actual = c === null ? 0 : Math.round(c.ingresada * 100);
  const tope = unidad === "kg" ? RANGOS.cargaMax : MAX_LB_CENTESIMAS;
  // El resultado cae siempre en la grilla de la unidad, aunque lo escrito no esté en ella; "+" siempre sube algo.
  let nuevo = aLaGrilla(Math.min(tope, Math.max(0, actual + delta)), unidad);
  if (delta > 0 && nuevo <= actual) nuevo = aLaGrilla(Math.min(tope, actual + PASO_VISTA[unidad]), unidad);
  return kgTexto(nuevo);
}

export function SerieForm(p: Props) {
  const base = useId();
  const detallePeso: TipoPeso | null =
    p.pesoAnotado !== undefined ? p.pesoAnotado : p.porMancuerna === true ? "por-mancuerna" : null;
  // Un tiempo que no es de minutos enteros (un respaldo, por ejemplo) se muestra y se corrige en segundos.
  const [medida] = useState(() =>
    p.medida === "minutos" && Number(p.inicial.reps) % 60 !== 0 ? null : (p.medida ?? null),
  );
  const enMinutos = medida === "minutos" && p.modo === "segundos";
  const [v, setV] = useState<ValoresSerie>(() =>
    p.aMedias !== undefined
      ? p.aMedias.valores
      : enMinutos && p.inicial.reps !== ""
        ? { ...p.inicial, reps: String(Number(p.inicial.reps) / 60) }
        : p.inicial,
  );
  const [errores, setErrores] = useState<ErroresSerie>({});
  const [dolor, setDolor] = useState(p.sinGuardar?.dolor ?? p.correccion?.dolor ?? p.aMedias?.dolor ?? 0);
  const [punzante, setPunzante] = useState(
    p.sinGuardar?.punzante ?? p.correccion?.punzante ?? p.aMedias?.punzante ?? false,
  );
  const [pendiente, setPendiente] = useState(false);
  const [verDiscos, setVerDiscos] = useState(false);
  const dialogo = useRef<HTMLDivElement>(null);
  const hecha = useRef<HTMLButtonElement>(null);
  const estabaPendiente = useRef(false);
  // Antes del efecto que enfoca el diálogo: así recuerda dónde estaba el foco al abrirse (REQ-F5-16).
  useFocoAtrapado(dialogo, pendiente);
  // El diálogo es modal: al abrirse el foco pasa a él (la carga, las reps y el RIR quedan fijos hasta decidir). Al cerrarse
  // vuelve a "Hecha", que ya está habilitado otra vez (los efectos corren después de actualizar la pantalla).
  useEffect(() => {
    if (pendiente) dialogo.current?.focus();
    else if (estabaPendiente.current) hecha.current?.focus();
    estabaPendiente.current = pendiente;
  }, [pendiente]);
  const [fallo, setFallo] = useState<string | null>(p.sinGuardar?.aviso ?? null);
  const ocupado = useRef(false);
  // El ref frena el doble toque en el mismo instante; el estado anuncia el botón ocupado (REQ-F5-16, TST-F5-044).
  const [guardando, setGuardando] = useState(false);
  const pasoCarga = p.unidad === "kg" ? Math.max(1, p.paso) : PASO_VISTA.lb;
  const tocada = useRef(false);
  const alTocar = useRef(p.alTocar);
  alTocar.current = p.alTocar;
  useEffect(() => {
    if (tocada.current) alTocar.current?.({ valores: v, dolor, punzante });
  }, [v, dolor, punzante]);
  const cambiarDolor = (d: number, z: boolean) => {
    tocada.current = true;
    setDolor(d);
    setPunzante(z);
  };
  const cambiar = (campo: CampoSerie, valor: string) => {
    tocada.current = true;
    setV((x) => ({ ...x, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };
  const sumarEntero = (campo: "reps" | "izq" | "der", delta: number, min: number, max: number) => {
    const actual = entero(v[campo] ?? "") ?? min;
    cambiar(campo, String(Math.min(max, Math.max(min, actual + delta))));
  };
  const pasoReps = p.modo === "segundos" && !enMinutos ? 5 : 1;
  const [minReps, maxReps] = limitesDe(p.modo, enMinutos);
  // Etiqueta, nombre y unidad del campo.
  const [etiquetaReps, nombreReps, unidadReps] = enMinutos
    ? ["Minutos", "minutos", "min"]
    : p.modo === "segundos"
      ? ["Segundos", "segundos", "seg"]
      : medida === "pasos"
        ? ["Pasos", "pasos", "pasos"]
        : ["Repeticiones", "repeticiones", "reps"];
  // REQ-F5-27: el detalle por lado, solo en un ejercicio a un lado y por repeticiones. Abierto = `izq` y `der` presentes.
  const conDetalleLado = p.unilateral === true && p.modo !== "segundos";
  const ladosAbiertos = conDetalleLado && v.izq !== undefined && v.der !== undefined;
  /**
   * Abrir copia las reps a los dos lados; cerrar vuelve a una sola cifra: la del lado peor entre los lados válidos (de 1 a
   * 100). Si ninguno es válido, las reps quedan vacías para que la persona las complete: nunca más que un lado anotado.
   */
  const alternarLados = () => {
    tocada.current = true;
    setErrores(({ reps: _r, izq: _i, der: _d, ...resto }) => resto);
    setV((x) => {
      if (x.izq === undefined || x.der === undefined) return { ...x, izq: x.reps, der: x.reps };
      const validos = [entero(x.izq), entero(x.der)].filter(
        (n): n is number => n !== null && n >= minReps && n <= maxReps,
      );
      const reps = validos.length > 0 ? String(Math.min(...validos)) : "";
      return { carga: x.carga, reps, rir: x.rir };
    });
  };

  async function guardar(valor: SerieValida, extra: Extra) {
    if (ocupado.current) return; // un doble toque no guarda dos veces
    ocupado.current = true;
    setGuardando(true);
    setFallo(null);
    try {
      await p.alConfirmar(valor, extra);
    } catch (e) {
      setFallo(mensajeDeFallo(e));
    } finally {
      ocupado.current = false;
      setGuardando(false);
    }
  }

  /** Lo que se guardaría con lo que hay en pantalla ahora: el dolor puede haber cambiado con el diálogo abierto. */
  function armar() {
    const r = validarValores(v, p.modo, p.unidad, medida);
    if (!r.ok) return { errores: r.errores };
    const sobreTope = p.modo === "kg" && superaTopeDeSemana(r.valor.carga, p.topeSemana);
    return { valor: r.valor, extra: { dolor, punzante, sobreTope, tocada: tocada.current } };
  }

  // El foco va al primer campo con error, en el orden de la pantalla (TASK-F5-23): carga, reps y RIR. En el RIR, al número
  // elegido o, sin elegir, al primero.
  const grupoRir = useRef<HTMLFieldSetElement>(null);
  function enfocarError(e: ErroresSerie) {
    if (e.carga !== undefined && p.modo === "kg") return void document.getElementById(`${base}-carga`)?.focus();
    if (e.reps !== undefined) return void document.getElementById(`${base}-reps`)?.focus();
    if (e.izq !== undefined) return void document.getElementById(`${base}-izq`)?.focus();
    if (e.der !== undefined) return void document.getElementById(`${base}-der`)?.focus();
    if (e.rir === undefined) return;
    const botones = grupoRir.current?.querySelectorAll<HTMLButtonElement>("button");
    const elegido = grupoRir.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
    (elegido ?? botones?.[0])?.focus();
  }

  function confirmar() {
    const a = armar();
    if (a.valor === undefined) {
      setErrores(a.errores ?? {});
      enfocarError(a.errores ?? {});
      return;
    }
    if (a.extra.sobreTope) setPendiente(true);
    else void guardar(a.valor, a.extra);
  }

  // "Confirmar y guardar" vuelve a leer la pantalla: guarda el dolor de ahora, no el de cuando se abrió el diálogo.
  function confirmarSobreTope() {
    const a = armar();
    setPendiente(false);
    if (a.valor === undefined) {
      setErrores(a.errores ?? {});
      return;
    }
    void guardar(a.valor, a.extra);
  }

  // La carga escrita en este momento, en centésimas de la unidad del campo (con la barra incluida). Solo se lee.
  const cargaLeida = p.modo === "kg" ? parsearCentesimas(v.carga) : null;
  const barraDiscos = p.discos === undefined ? null : barraYDiscos({ unidades: p.unidad, barraDiscos: p.discos });
  // Tope de PAR-40 (500 kg o su equivalente en lb): por encima no se ofrece, así el cálculo queda acotado.
  const cargaMaxCampo = p.unidad === "kg" ? RANGOS.cargaMax : Math.floor(RANGOS.cargaMax / 0.45359237);
  const conDiscos = barraDiscos !== null && cargaLeida !== null && cargaLeida > 0 && cargaLeida <= cargaMaxCampo;

  const escalaDolor = (
    <EscalaDolor valor={dolor} punzante={punzante} deshabilitado={p.soloLectura} alCambiar={cambiarDolor} />
  );
  const botonHecha = (
    <button
      ref={hecha}
      className="primario serie-hecha"
      type="submit"
      style={boton}
      disabled={p.soloLectura || pendiente}
      aria-disabled={guardando ? "true" : undefined}
      aria-busy={guardando ? "true" : undefined}
    >
      {p.correccion === undefined ? "Hecha" : "Guardar cambios"}
    </button>
  );
  return (
    <form
      aria-label={p.etiqueta}
      onSubmit={(e) => {
        e.preventDefault();
        confirmar();
      }}
    >
      <p data-foco-serie="" tabIndex={-1} style={{ margin: "8px 0 0", fontWeight: 700 }}>
        {p.etiqueta}
      </p>
      {p.modo === "kg" && (
        <Campo
          id={`${base}-carga`}
          etiqueta={`Carga (${p.unidad})`}
          nombre="carga"
          valor={v.carga}
          error={errores.carga}
          principal={detallePeso === null ? { unidad: p.unidad } : { unidad: p.unidad, detalle: detallePeso }}
          sinEtiquetaVisible
          porLado={p.unilateral === true}
          decimal
          soloLectura={p.soloLectura || pendiente}
          alCambiar={(x) => cambiar("carga", x)}
          alRestar={() => cambiar("carga", mover(v.carga, -pasoCarga, p.unidad))}
          alSumar={() => cambiar("carga", mover(v.carga, pasoCarga, p.unidad))}
        />
      )}
      {conDiscos && (
        <p className="serie-discos">
          <button type="button" style={boton} onClick={() => setVerDiscos(true)}>
            ¿Qué discos pongo?
          </button>
        </p>
      )}
      {verDiscos && conDiscos && (
        <VentanaDiscos
          carga={cargaLeida}
          unidad={p.unidad}
          barra={barraDiscos.barra}
          discos={barraDiscos.discos}
          alCerrar={() => setVerDiscos(false)}
        />
      )}
      {/* Sin carga, el valor principal son las repeticiones o los segundos (REQ-F5-22). Con carga, las reps van debajo, a
          todo el ancho, y el RIR debajo de ellas como fila de seis números (TASK-F5-23). */}
      {ladosAbiertos ? (
        // REQ-F5-27: las reps de cada lado en dos columnas, en lugar de la cifra única. Cuenta el lado peor.
        <fieldset id={`${base}-lados`} className="serie-lados">
          <legend className="serie-lados-leyenda">Repeticiones de cada lado</legend>
          {(["izq", "der"] as const).map((lado) => (
            <Campo
              key={lado}
              id={`${base}-${lado}`}
              etiqueta={lado === "izq" ? "Izquierda" : "Derecha"}
              etiquetaOculta=" (repeticiones)"
              nombre={`repeticiones del lado ${lado === "izq" ? "izquierdo" : "derecho"}`}
              valor={v[lado] ?? ""}
              error={errores[lado]}
              soloLectura={p.soloLectura || pendiente}
              alCambiar={(x) => cambiar(lado, x)}
              alRestar={() => sumarEntero(lado, -1, minReps, maxReps)}
              alSumar={() => sumarEntero(lado, 1, minReps, maxReps)}
            />
          ))}
          <p className="serie-lados-nota">Cuenta el lado con menos repeticiones.</p>
        </fieldset>
      ) : (
        <Campo
          id={`${base}-reps`}
          etiqueta={etiquetaReps}
          nombre={nombreReps}
          valor={v.reps}
          error={errores.reps}
          {...(p.modo === "kg" ? {} : { principal: { unidad: unidadReps } })}
          porLado={p.unilateral === true}
          soloLectura={p.soloLectura || pendiente}
          alCambiar={(x) => cambiar("reps", x)}
          alRestar={() => sumarEntero("reps", -pasoReps, minReps, maxReps)}
          alSumar={() => sumarEntero("reps", pasoReps, minReps, maxReps)}
        />
      )}
      {p.modo === "segundos" && !enMinutos && p.correccion === undefined && (
        <Cronometro deshabilitado={p.soloLectura || pendiente} alAnotar={(s) => cambiar("reps", String(s))} />
      )}
      {conDetalleLado && (
        <p className="serie-lados-accion">
          <button
            type="button"
            style={boton}
            aria-expanded={ladosAbiertos}
            aria-controls={ladosAbiertos ? `${base}-lados` : undefined}
            disabled={p.soloLectura || pendiente}
            onClick={alternarLados}
          >
            {ladosAbiertos ? "Mismas reps en los dos lados" : "Anotar cada lado"}
          </button>
        </p>
      )}
      {/* D142: en los ejercicios por segundos no se pide el RIR: ni el campo ni su explicación. */}
      {p.modo !== "segundos" && (
        <>
          <CampoRir
            id={`${base}-rir`}
            valor={v.rir}
            error={errores.rir}
            soloLectura={p.soloLectura || pendiente}
            grupo={grupoRir}
            alElegir={(n) => cambiar("rir", String(n))}
          />
          {/* DES-D4-44: la explicación del RIR va debajo del campo, a todo el ancho. */}
          <details className="serie-ayuda">
            <summary className="desplegable ayuda">¿Qué es el RIR?</summary>
            <p>{TEXTO_RIR}</p>
          </details>
        </>
      )}
      {pendiente && (
        <div
          ref={dialogo}
          tabIndex={-1}
          role="alertdialog"
          aria-modal="true"
          aria-label="Carga sobre el tope semanal"
          style={{ border: "3px solid", padding: 12, margin: "8px 0" }}
        >
          <p style={{ margin: 0 }}>
            Esa carga supera el tope semanal de aumento que sugiere la app. ¿Confirmás que querés registrarla así?
          </p>
          {/* La escala de dolor va dentro del aviso mientras está abierto: el foco no sale de acá, así que con teclado
              también se puede anotar un dolor antes de confirmar (REQ-F5-16). */}
          {escalaDolor}
          <button className="primario" type="button" style={boton} onClick={confirmarSobreTope}>
            Confirmar y guardar
          </button>{" "}
          <button type="button" style={boton} onClick={() => setPendiente(false)}>
            Cambiar la carga
          </button>
        </div>
      )}
      {fallo !== null && <p role="alert">{fallo}</p>}
      {/* El dolor va al lado de "Hecha" (TST-F5-068): ocupa una fila menos y queda a mano justo antes de confirmar. La
          escala se abre debajo de los dos, así "Hecha" no se mueve al abrirla (TASK-D4-64). */}
      <div className="serie-cierre">
        {pendiente ? (
          botonHecha
        ) : (
          <EscalaDolor
            valor={dolor}
            punzante={punzante}
            deshabilitado={p.soloLectura}
            enFila
            junto={botonHecha}
            alCambiar={cambiarDolor}
          />
        )}
      </div>
    </form>
  );
}
