// REQ-F1-05 · REQ-F1-06 · REQ-F1-10 · REQ-F1-14 · TST-F1-035 · TST-F1-037 · TASK-D4-17 · TST-F1-013 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-028 · TASK-F1-02 · TST-F1-046 · TST-F1-047 · TASK-F1-05 · DES-D4-16 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-058 · TST-F1-062 · TST-F1-063 · TST-F1-067 · TST-F1-068 · TST-F1-070 · TASK-F1-08 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-053 · TST-F1-054 · TASK-F1-07 · DES-F1-05 · TST-F1-089 · TST-F1-090 · TST-F1-091 · TST-F1-092 · TASK-F1-12 · TST-F1-093 · TASK-F1-13 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TASK-F1-14 · DES-F1-08 · TST-F1-101 · TASK-F1-15 · TASK-D4-74 · TST-F1-105 · TST-F1-106 · TST-F1-107 · TST-F1-108 · TASK-F1-16 · DES-F1-10
// Cuestionario de perfil: una pregunta por pantalla (DES-F1-02, DES-D4-16). Arriba "N de M" y la barra que se arma; las
// opciones son tarjetas con un radio (una opción) o una casilla (varias). Elegir no guarda: "Continuar" guarda y avanza.
// Retoma en la primera pregunta sin responder, con las respuestas ya dadas elegidas.
import { useEffect, useRef, useState } from "react";
import { ZONAS_CARGA } from "../../catalogo/biblioteca";
import { AYUDA_CONDICIONES, CONDICIONES, PREGUNTA_CONDICIONES } from "../../catalogo/condiciones";
import { DESCRIPCION_OBJETIVO } from "../../catalogo/objetivos";
import {
  admiteAproximacion,
  type CampoPerfil,
  camposDelPerfil,
  equipoParaElegir,
  equipoParaGuardar,
  MENSAJE_ERROR_GUARDAR,
  MENSAJE_HORARIO,
  MINUTOS_DE_ENTRADA,
  MINUTOS_FIJOS,
  NIVELES,
  OBJETIVOS,
  OPCIONES_DE_EQUIPO,
  parsearMinutos,
  primeraSinResponder,
  type RespuestaPerfil,
  SEXOS,
  sumarMinutos,
  validarRespuesta,
  ZONA_NINGUNA,
} from "../../domain/puedeEntrenar";
import type { Perfil as PerfilGuardado } from "../../domain/tipos";
import { BarraArmando } from "../../ui/BarraArmando";
import { IconoTilde } from "../../ui/Iconos";
import { boton, botonPaso, campo as estiloCampo, pantalla } from "../estilos";

type Props = {
  perfil: PerfilGuardado;
  respondidas: readonly string[];
  alResponder: (r: RespuestaPerfil) => void | Promise<void>;
  /** Editar una sola pregunta desde el resumen (REQ-F1-14): se muestra esa y, al responderla, se vuelve al resumen. */
  campoForzado?: CampoPerfil | null;
  alTerminarEdicion?: () => void;
  /**
   * El inicio pregunta el sexo antes de la aptitud (TASK-F1-15): con este campo la pantalla muestra solo esa pregunta y,
   * después de guardarla, sigue en ella hasta que el inicio pase a la aptitud (no asoma la pregunta siguiente).
   */
  soloCampo?: CampoPerfil | null;
  /** "Recargar" del aviso de guardado fallido (DES-F1-10); se inyecta en los tests. */
  alRecargar?: () => void;
};

/** Mensaje al tocar "Continuar" sin haber elegido (DES-D4-16). */
export const MENSAJE_ELEGIR = "Elegí una opción";

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const DESCRIPCION_NIVEL: Record<(typeof NIVELES)[number], string> = {
  principiante: "En general, menos de 6 meses entrenando fuerza con constancia.",
  intermedio: "Entre 6 meses y 2 años entrenando.",
  avanzado: "Más de 2 años entrenando.",
};

/** La casilla de series de aproximación en la pregunta del nivel (DES-F1-05). */
export const TEXTO_APROXIMACION = "Proponerme series de aproximación";
export const FRASE_APROXIMACION =
  "Una o dos series livianas antes de la primera serie pesada de un ejercicio, para entrar en calor con el mismo movimiento. No se registran.";

/** Debajo del título de zonas y de condiciones mientras no están respondidas (DES-F1-08, D129). [SUPUESTO] */
export const AYUDA_NINGUNA = "Viene marcada “Ninguna”. Si tenés alguna, marcala.";

/**
 * Zonas y condiciones con "Ninguna" de entrada (sin responder, nada guardado y sin elegir nada): "Continuar" no hace nada
 * durante este tiempo desde que la pregunta está a la vista. Así el segundo toque de un doble toque en la pantalla
 * anterior no guarda "Ninguna" sin que la persona la vea. [SUPUESTO] 600 ms.
 */
export const ESPERA_ENTRE_PREGUNTAS_MS = 600;

/**
 * Tope de espera de un guardado (DES-F1-10): si `alResponder` no termina en este tiempo, la pantalla deja de esperar,
 * muestra el aviso de no se pudo guardar y "Continuar" vuelve a responder. [SUPUESTO] 8 s.
 */
export const ESPERA_GUARDADO_MS = 8000;

/** El mensaje de la pregunta, para que el campo de minutos lo nombre como su descripción. */
const ID_ERROR = "perfil-error";

/** La tarjeta de minutos a medida (REQ-F1-22). */
const PERSONALIZADO = "personalizado";

type Opcion<V> = { valor: V; texto: string; detalle?: string };

/** Lo elegido en la pregunta actual y todavía sin guardar. */
type Borrador = { campo: CampoPerfil; valor: unknown };

/**
 * Una respuesta aplicada al perfil con las mismas reglas de campos que `responderPerfil` (`data/inicio.ts`): con
 * principiante la preferencia de aproximación queda en no, con gimnasio el equipo se vacía, y "ninguna" va sola.
 */
function aplicarRespuesta(p: PerfilGuardado, r: RespuestaPerfil): PerfilGuardado {
  switch (r.campo) {
    case "objetivo":
      return { ...p, objetivo: r.valor };
    case "experiencia":
      return {
        ...p,
        experiencia: r.valor,
        seriesAproximacion: admiteAproximacion(r.valor)
          ? (r.seriesAproximacion ?? p.seriesAproximacion ?? false)
          : false,
      };
    case "lugar":
      return { ...p, lugar: r.valor, equipo: r.valor === "gimnasio" ? [] : p.equipo };
    case "equipo":
      return { ...p, equipo: [...r.valor] };
    case "dias":
      return { ...p, diasPorSemana: r.valor };
    case "horario":
      return { ...p, horaEntrenamiento: r.valor };
    case "minutos":
      return { ...p, minutosPorSesion: r.valor };
    case "sentado":
      return { ...p, trabajoSentado: r.valor };
    case "zonas":
      return { ...p, zonasSensibles: r.valor.includes(ZONA_NINGUNA) ? [ZONA_NINGUNA] : [...r.valor] };
    case "condiciones":
      return { ...p, condiciones: r.valor.includes(ZONA_NINGUNA) ? [ZONA_NINGUNA] : [...r.valor] };
    case "sexo":
      return { ...p, sexo: r.valor };
    case "unidades":
      return { ...p, unidades: r.valor };
    case "seriesAproximacion":
      return r.valor && !admiteAproximacion(p.experiencia) ? p : { ...p, seriesAproximacion: r.valor };
  }
}

/** El perfil como queda con las respuestas guardadas en esta pantalla (en orden) encima de lo que llegó de los datos. */
export function perfilEfectivo(perfil: PerfilGuardado, locales: readonly RespuestaPerfil[]): PerfilGuardado {
  return locales.reduce(aplicarRespuesta, perfil);
}

/** Las preguntas respondidas contando las guardadas en esta pantalla; elegir gimnasio vuelve a dejar el equipo sin responder. */
export function respondidasEfectivas(respondidas: readonly string[], locales: readonly RespuestaPerfil[]): string[] {
  let hechas = [...respondidas];
  for (const r of locales) {
    if (r.campo === "lugar" && r.valor === "gimnasio") hechas = hechas.filter((c) => c !== "equipo");
    if (r.campo !== "seriesAproximacion" && !hechas.includes(r.campo)) hechas.push(r.campo);
  }
  return hechas;
}

/** Una tarjeta de opción (DES-D4-14): el radio o la casilla real adentro, la elegida con borde y tilde. */
function Tarjeta({
  tipo,
  nombre,
  texto,
  detalle,
  elegida,
  alCambiar,
}: {
  tipo: "radio" | "checkbox";
  nombre: string;
  texto: string;
  detalle?: string | undefined;
  elegida: boolean;
  alCambiar: () => void;
}) {
  return (
    <li>
      <label className="opcion" data-elegida={elegida}>
        <input type={tipo} name={nombre} checked={elegida} onChange={alCambiar} />
        <span className="opcion-texto">
          <strong>{texto}</strong>
          {detalle !== undefined && <span className="opcion-dias">{detalle}</span>}
        </span>
        {elegida && (
          <span className="opcion-tilde" aria-hidden="true">
            <IconoTilde />
          </span>
        )}
      </label>
    </li>
  );
}

export function Perfil({
  perfil: perfilDatos,
  respondidas: respondidasDatos,
  alResponder,
  campoForzado = null,
  alTerminarEdicion,
  soloCampo = null,
  alRecargar = () => window.location.reload(),
}: Props) {
  // Lo respondido en esta pantalla, en orden. Inicio lee los datos con useLiveQuery y el perfil nuevo puede llegar antes o
  // después de que resuelva el guardado: todo lo que se muestra y se calcula sale de los datos con estas respuestas
  // encima, así la pantalla nunca vuelve a un valor viejo ni a "Ninguna" de entrada después de guardar otra cosa.
  const [locales, setLocales] = useState<readonly RespuestaPerfil[]>([]);
  const perfil = locales.length === 0 ? perfilDatos : perfilEfectivo(perfilDatos, locales);
  const respondidas = locales.length === 0 ? respondidasDatos : respondidasEfectivas(respondidasDatos, locales);
  // "Atrás" muestra una pregunta ya respondida; si no, la primera sin responder (retomar, REQ-F1-06).
  const [volviendoA, setVolviendoA] = useState<CampoPerfil | null>(null);
  const campo = campoForzado ?? volviendoA ?? soloCampo ?? primeraSinResponder(respondidas, perfil.lugar);
  // La pregunta que se está guardando: mientras tanto no se guarda otra cosa ni se cambia lo elegido en ella.
  const [ocupado, setOcupado] = useState<CampoPerfil | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  // Los avisos son de la pregunta en que ocurrieron (DES-F1-10): si la pantalla pasa a otra (por "Atrás", por un guardado
  // que terminó tarde y llegó por la lectura en vivo, o porque el inicio reusa esta pantalla), se borran en ese mismo
  // render y no quedan colgados sobre una pregunta que nadie envió.
  const [avisosDe, setAvisosDe] = useState(campo);
  if (avisosDe !== campo) {
    setAvisosDe(campo);
    setError(null);
    setFallo(false);
  }
  const [borrador, setBorrador] = useState<Borrador | null>(null);
  // Cada envío lleva su número (DES-F1-10): un resultado que llega después del tope de espera, o de otro envío, ya no es
  // el vigente y la pantalla lo ignora (si se guardó, llega por la lectura en vivo de los datos).
  const envioVigente = useRef(0);
  const topeGuardado = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Al desmontar solo se apaga el tope: un guardado en curso sigue y termina lo suyo (por ejemplo, volver al resumen).
  useEffect(() => () => clearTimeout(topeGuardado.current), []);
  // La casilla de series de aproximación sin guardar; null = lo guardado en el perfil (sin marcar si nunca se eligió).
  const [aproximacion, setAproximacion] = useState<boolean | null>(null);
  // El campo de "Personalizado" sin guardar; null = lo guardado si no es 30, 45 ni 60, o el de entrada (90).
  const [minutosTexto, setMinutosTexto] = useState<string | null>(null);
  const refGrupo = useRef<HTMLFieldSetElement>(null);
  // El campo de "Personalizado": con un valor fuera de rango el foco va ahí y no al grupo (REQ-F1-22).
  const refMinutos = useRef<HTMLInputElement>(null);
  // Al pasar a otra pregunta el foco va a su grupo (el título se lee como leyenda); en el primer render no se toca.
  const campoAnterior = useRef(campo);
  useEffect(() => {
    if (campoAnterior.current === campo) return;
    campoAnterior.current = campo;
    refGrupo.current?.focus();
  }, [campo]);
  // Desde cuándo está a la vista la pregunta actual (ESPERA_ENTRE_PREGUNTAS_MS), con un reloj monotónico. Se anota en el
  // render en que cambia la pregunta, no en un efecto que podría correr después de un toque.
  const mostradaDesde = useRef<number | null>(null);
  const campoMostrado = useRef(campo);
  if (mostradaDesde.current === null || campoMostrado.current !== campo) {
    campoMostrado.current = campo;
    mostradaDesde.current = performance.now();
  }
  const desde = mostradaDesde.current;
  // El instante de la pregunta a la vista cuya espera ya venció: solo para repintar el botón ("data-espera").
  const [vencida, setVencida] = useState<number | null>(null);
  const hayBorrador = borrador !== null && borrador.campo === campo;
  const conNingunaDeEntrada =
    !hayBorrador &&
    ((campo === "zonas" && !respondidas.includes("zonas") && perfil.zonasSensibles.length === 0) ||
      (campo === "condiciones" && !respondidas.includes("condiciones") && perfil.condiciones.length === 0));
  useEffect(() => {
    if (!conNingunaDeEntrada) return;
    // El temporizador puede disparar un poco antes de que el reloj marque la espera: si todavía no venció, se reprograma.
    let t: ReturnType<typeof setTimeout> | undefined;
    const revisar = () => {
      const falta = ESPERA_ENTRE_PREGUNTAS_MS - (performance.now() - desde);
      if (falta <= 0) setVencida(desde);
      else t = setTimeout(revisar, Math.ceil(falta));
    };
    revisar();
    return () => clearTimeout(t);
  }, [conNingunaDeEntrada, desde]);
  const enEspera = ocupado !== null || (conNingunaDeEntrada && vencida !== desde);

  if (campo === null) return null;

  const hecho = (c: CampoPerfil) => respondidas.includes(c);
  /** Lo elegido ahora: el borrador de esta pregunta, o lo guardado si ya la respondió, o el valor de entrada. */
  function elegido<V>(guardado: V, deEntrada: V): V {
    if (borrador !== null && borrador.campo === campo) return borrador.valor as V;
    return campo !== null && hecho(campo) ? guardado : deEntrada;
  }
  function elegir(valor: unknown) {
    if (campo === null || ocupado === campo) return;
    setBorrador({ campo, valor });
    setError(null);
  }

  async function enviar(r: RespuestaPerfil | null, sinElegir: string = MENSAJE_ELEGIR) {
    if (ocupado !== null || campo === null) return;
    // El segundo toque de un doble toque sobre la pregunta recién mostrada no cuenta (DES-F1-08). La decisión sale del
    // reloj, no del estado que repinta el botón.
    if (conNingunaDeEntrada && performance.now() - desde < ESPERA_ENTRE_PREGUNTAS_MS) return;
    const motivo = r === null ? sinElegir : validarRespuesta(r);
    if (r === null || motivo !== null) {
      setError(motivo);
      setFallo(false);
      (r?.campo === "minutos" ? (refMinutos.current ?? refGrupo.current) : refGrupo.current)?.focus();
      // El aviso agranda el pie fijo: después de pintarlo, el campo de minutos se lleva al centro para que el pie no lo
      // tape (PV-10, revisión crítica de TASK-F1-16).
      if (r?.campo === "minutos") {
        requestAnimationFrame(() => refMinutos.current?.scrollIntoView?.({ block: "center" }));
      }
      return;
    }
    setError(null);
    setFallo(false);
    setOcupado(campo);
    envioVigente.current++;
    const envio = envioVigente.current;
    clearTimeout(topeGuardado.current);
    topeGuardado.current = setTimeout(() => {
      if (envioVigente.current !== envio) return;
      // Pasó el tope sin respuesta: se trata como un guardado fallido y este envío deja de ser el vigente.
      envioVigente.current++;
      setFallo(true);
      setOcupado(null);
    }, ESPERA_GUARDADO_MS);
    let guardada = true;
    try {
      await alResponder(r);
    } catch {
      guardada = false;
    }
    if (envioVigente.current !== envio) return;
    clearTimeout(topeGuardado.current);
    if (!guardada) {
      // Sin la respuesta ni el detalle del error (DES-D1-05): solo el aviso genérico. No se anota nada y lo elegido queda.
      setFallo(true);
      setOcupado(null);
      return;
    }
    // Guardada: se anota en la misma tarea que el guardado, antes de que se procese otro toque ("ocupado" ignora los que
    // llegan mientras guarda). Desde acá la pantalla la muestra aunque los datos nuevos todavía no hayan llegado, así que
    // lo elegido en esta pregunta ya se puede descartar; lo elegido en otra (si los datos llegaron antes) queda.
    setLocales((l) => [...l, r]);
    setBorrador((b) => (b !== null && b.campo === r.campo ? null : b));
    if (r.campo === "experiencia") setAproximacion(null);
    if (r.campo === "minutos") setMinutosTexto(null);
    setOcupado(null);
    if (campoForzado !== null) alTerminarEdicion?.();
    else if (volviendoA !== null) {
      // Después de corregir una respuesta se sigue por las ya respondidas hasta la primera que falta.
      const orden = camposDelPerfil(aplicarRespuesta(perfil, r).lugar);
      const siguiente = orden[orden.indexOf(volviendoA) + 1];
      const hechas = respondidasEfectivas(respondidas, [r]);
      setVolviendoA(siguiente !== undefined && hechas.includes(siguiente) ? siguiente : null);
    }
  }

  /** Un grupo con su título como leyenda (y las ayudas debajo, si las hay); el foco va al grupo si falta elegir. */
  const conTitulo = (titulo: string, contenido: React.ReactNode, ayuda: readonly string[] = []) => (
    <fieldset ref={refGrupo} tabIndex={-1} style={{ border: "none", padding: 0, margin: 0 }}>
      <legend>
        <h1>{titulo}</h1>
      </legend>
      {ayuda.map((a) => (
        <p key={a}>{a}</p>
      ))}
      {contenido}
    </fieldset>
  );
  /** Un grupo de tarjetas con su título como leyenda. */
  const grupo = (titulo: string, tarjetas: React.ReactNode, ayuda: readonly string[] = []) =>
    conTitulo(titulo, <ul className="opciones-tipo opciones-eleccion">{tarjetas}</ul>, ayuda);

  /** Pregunta de una opción: tarjetas con radio. Devuelve el cuerpo y la respuesta que guardaría "Continuar". */
  function unica<V>(
    titulo: string,
    opciones: Opcion<V>[],
    guardado: V | null,
    responder: (v: V) => RespuestaPerfil,
  ): [React.ReactNode, RespuestaPerfil | null] {
    const actual = elegido<V | null>(guardado, null);
    const cuerpo = grupo(
      titulo,
      opciones.map((o) => (
        <Tarjeta
          key={String(o.valor)}
          tipo="radio"
          nombre={`perfil-${campo}`}
          texto={o.texto}
          detalle={o.detalle}
          elegida={actual === o.valor}
          alCambiar={() => elegir(o.valor)}
        />
      )),
    );
    return [cuerpo, actual === null ? null : responder(actual)];
  }

  let cuerpo: React.ReactNode;
  let respuesta: RespuestaPerfil | null = null;
  /** Lo que se pide al tocar "Continuar" sin elegir (en el horario, el formato: TST-F1-068). */
  let sinElegir = MENSAJE_ELEGIR;
  switch (campo) {
    case "objetivo":
      [cuerpo, respuesta] = unica(
        "¿Cuál es tu objetivo?",
        OBJETIVOS.map((o) => ({ valor: o, texto: mayuscula(o), detalle: DESCRIPCION_OBJETIVO[o] })),
        perfil.objetivo as (typeof OBJETIVOS)[number],
        (valor) => ({ campo: "objetivo", valor }),
      );
      break;
    case "experiencia": {
      // REQ-F1-16: con intermedio o avanzado elegido, una casilla opcional en un grupo aparte; se guarda con el nivel.
      const marcada = aproximacion ?? perfil.seriesAproximacion === true;
      const [tarjetas, r] = unica(
        "¿Qué nivel de experiencia tenés?",
        NIVELES.map((n) => ({ valor: n, texto: mayuscula(n), detalle: DESCRIPCION_NIVEL[n] })),
        perfil.experiencia as (typeof NIVELES)[number],
        (valor) => ({ campo: "experiencia", valor, seriesAproximacion: admiteAproximacion(valor) && marcada }),
      );
      respuesta = r;
      cuerpo = (
        <>
          {tarjetas}
          {r?.campo === "experiencia" && admiteAproximacion(r.valor) && (
            // DES-F1-08: un grupo aparte con su subtítulo, para que no se lea como un nivel más.
            <fieldset className="grupo-opcional">
              <legend className="grupo-opcional-leyenda">
                <h2 className="grupo-opcional-titulo">Opcional</h2>
              </legend>
              <ul className="opciones-tipo opciones-eleccion">
                <Tarjeta
                  tipo="checkbox"
                  nombre="perfil-aproximacion"
                  texto={TEXTO_APROXIMACION}
                  detalle={FRASE_APROXIMACION}
                  elegida={marcada}
                  alCambiar={() => {
                    if (ocupado !== campo) setAproximacion(!marcada);
                  }}
                />
              </ul>
            </fieldset>
          )}
        </>
      );
      break;
    }
    case "lugar":
      [cuerpo, respuesta] = unica<"gimnasio" | "casa">(
        "¿Dónde entrenás?",
        [
          { valor: "gimnasio", texto: "Gimnasio" },
          { valor: "casa", texto: "Casa con equipo" },
        ],
        perfil.lugar as "gimnasio" | "casa",
        (valor) => ({ campo: "lugar", valor }),
      );
      break;
    case "dias":
      [cuerpo, respuesta] = unica(
        "¿Cuántos días por semana querés entrenar?",
        [1, 2, 3, 4, 5, 6].map((n) => ({ valor: n, texto: String(n) })),
        perfil.diasPorSemana,
        (valor) => ({ campo: "dias", valor }),
      );
      break;
    case "horario": {
      // REQ-F1-19 (D115): opcional. "Saltear" guarda sin horario con 1 toque; "Continuar" sin hora pide el formato.
      const hora = elegido<string>(perfil.horaEntrenamiento, "");
      respuesta = hora === "" ? null : { campo: "horario", valor: hora };
      sinElegir = MENSAJE_HORARIO;
      cuerpo = (
        <>
          {/* [SUPUESTO] Título y etiqueta de la pregunta: la spec fija el campo, no los textos. */}
          {conTitulo(
            "¿A qué hora querés entrenar?",
            <label style={{ display: "block", margin: "8px 0" }}>
              Hora (HH:MM)
              <input
                type="time"
                style={{ ...estiloCampo, display: "block" }}
                value={hora}
                onChange={(ev) => elegir(ev.target.value)}
              />
            </label>,
          )}
          <p>
            <button type="button" style={boton} onClick={() => void enviar({ campo: "horario", valor: "" })}>
              Saltear
            </button>
          </p>
        </>
      );
      break;
    }
    case "minutos": {
      // REQ-F1-22: 30, 45, 60 o "Personalizado" con "−", el campo y "+". Lo guardado fuera de los fijos es "Personalizado".
      const guardado = perfil.minutosPorSesion;
      const esFijo = (MINUTOS_FIJOS as readonly number[]).includes(guardado);
      const deGuardado = esFijo ? String(guardado) : PERSONALIZADO;
      const texto = minutosTexto ?? (hecho("minutos") && !esFijo ? String(guardado) : String(MINUTOS_DE_ENTRADA));
      const opciones: Opcion<string>[] = [
        ...MINUTOS_FIJOS.map((n) => ({ valor: String(n), texto: `${n} minutos` })),
        { valor: PERSONALIZADO, texto: "Personalizado" },
      ];
      const [tarjetas, r] = unica<string>("¿Cuántos minutos por sesión?", opciones, deGuardado, (valor) => ({
        campo: "minutos",
        valor: valor === PERSONALIZADO ? parsearMinutos(texto) : Number(valor),
      }));
      respuesta = r;
      const cambiar = (v: string) => {
        if (ocupado === campo) return;
        setMinutosTexto(v);
        setError(null);
      };
      cuerpo = (
        <>
          {tarjetas}
          {elegido<string | null>(deGuardado, null) === PERSONALIZADO && (
            // DES-D4-33: "−", el campo y "+" en una fila pareja, como el aumento de peso de la ficha.
            <div className="paso-equipo-fila minutos-personalizados">
              <button
                type="button"
                style={botonPaso}
                aria-label="Restar 5 minutos"
                onClick={() => cambiar(String(sumarMinutos(texto, -1)))}
              >
                −
              </button>
              <input
                id="perfil-minutos-personalizados"
                ref={refMinutos}
                style={{ ...estiloCampo, width: 96 }}
                aria-invalid={error !== null ? true : undefined}
                aria-describedby={error !== null ? ID_ERROR : undefined}
                inputMode="numeric"
                autoComplete="off"
                aria-label="Minutos por sesión"
                value={texto}
                onChange={(ev) => cambiar(ev.target.value)}
              />
              <span aria-hidden="true">min</span>
              <button
                type="button"
                style={botonPaso}
                aria-label="Sumar 5 minutos"
                onClick={() => cambiar(String(sumarMinutos(texto, 1)))}
              >
                +
              </button>
            </div>
          )}
        </>
      );
      break;
    }
    case "sentado":
      [cuerpo, respuesta] = unica<boolean>(
        "¿Pasás 6 horas o más por día sentado?",
        [
          { valor: true, texto: "Sí" },
          { valor: false, texto: "No" },
        ],
        perfil.trabajoSentado,
        (valor) => ({ campo: "sentado", valor }),
      );
      break;
    case "sexo": {
      // Saltear guarda el sexo vacío: lo guardado vacío no marca ninguna tarjeta.
      const [tarjetas, r] = unica<(typeof SEXOS)[number]>(
        "¿Cuál es tu sexo?",
        SEXOS.map((s) => ({ valor: s, texto: mayuscula(s) })),
        perfil.sexo === "" ? null : (perfil.sexo as (typeof SEXOS)[number]),
        (valor) => ({ campo: "sexo", valor }),
      );
      respuesta = r;
      cuerpo = (
        <>
          {tarjetas}
          <p>
            <button type="button" style={boton} onClick={() => void enviar({ campo: "sexo", valor: "" })}>
              Saltear
            </button>
          </p>
        </>
      );
      break;
    }
    case "equipo": {
      const lista = elegido<string[]>(equipoParaElegir(perfil.equipo), []);
      respuesta = { campo: "equipo", valor: equipoParaGuardar(lista) };
      cuerpo = grupo(
        "¿Qué equipo tenés en casa?",
        OPCIONES_DE_EQUIPO.map((e) => (
          <Tarjeta
            key={e}
            tipo="checkbox"
            nombre="perfil-equipo"
            texto={mayuscula(e)}
            elegida={lista.includes(e)}
            alCambiar={() => elegir(lista.includes(e) ? lista.filter((x) => x !== e) : [...lista, e])}
          />
        )),
      );
      break;
    }
    case "zonas": {
      // DES-F1-08 (D129): sin responder, "Ninguna" viene marcada y va primera; recién "Continuar" la guarda.
      // Si ya hay zonas guardadas sin la pregunta respondida (un respaldo importado), se parte de esas.
      const sinGuardar = perfil.zonasSensibles.length === 0;
      const lista = elegido<string[]>(perfil.zonasSensibles, sinGuardar ? [ZONA_NINGUNA] : perfil.zonasSensibles);
      const ninguna = lista.includes(ZONA_NINGUNA);
      respuesta = { campo: "zonas", valor: lista };
      const tarjetaNinguna = (
        <Tarjeta
          key={ZONA_NINGUNA}
          tipo="checkbox"
          nombre="perfil-zonas"
          texto="Ninguna"
          elegida={ninguna}
          alCambiar={() => elegir(ninguna ? [] : [ZONA_NINGUNA])}
        />
      );
      const tarjetas = [
        tarjetaNinguna,
        ...ZONAS_CARGA.map((z) => (
          <Tarjeta
            key={z}
            tipo="checkbox"
            nombre="perfil-zonas"
            texto={mayuscula(z)}
            elegida={!ninguna && lista.includes(z)}
            alCambiar={() => {
              const base = ninguna ? [] : lista;
              elegir(base.includes(z) ? base.filter((x) => x !== z) : [...base, z]);
            }}
          />
        )),
      ];
      cuerpo = grupo("¿Tenés alguna zona sensible?", tarjetas, hecho("zonas") || !sinGuardar ? [] : [AYUDA_NINGUNA]);
      break;
    }
    case "condiciones": {
      // REQ-F1-18 (D114): respuesta explícita, mismo patrón que zonas: casillas y "Ninguna" excluyente.
      // DES-F1-08 (D129): como zonas, "Ninguna" primera y marcada mientras no está respondida.
      const sinGuardar = perfil.condiciones.length === 0;
      const lista = elegido<string[]>(perfil.condiciones, sinGuardar ? [ZONA_NINGUNA] : perfil.condiciones);
      const ninguna = lista.includes(ZONA_NINGUNA);
      respuesta = { campo: "condiciones", valor: lista };
      cuerpo = grupo(
        PREGUNTA_CONDICIONES,
        [
          <Tarjeta
            key={ZONA_NINGUNA}
            tipo="checkbox"
            nombre="perfil-condiciones"
            texto="Ninguna"
            elegida={ninguna}
            alCambiar={() => elegir(ninguna ? [] : [ZONA_NINGUNA])}
          />,
          ...CONDICIONES.map((c) => (
            <Tarjeta
              key={c.id}
              tipo="checkbox"
              nombre="perfil-condiciones"
              texto={c.nombre}
              detalle={c.detalle}
              elegida={!ninguna && lista.includes(c.id)}
              alCambiar={() => {
                const base = ninguna ? [] : lista;
                elegir(base.includes(c.id) ? base.filter((x) => x !== c.id) : [...base, c.id]);
              }}
            />
          )),
        ],
        hecho("condiciones") || !sinGuardar ? [AYUDA_CONDICIONES] : [AYUDA_CONDICIONES, AYUDA_NINGUNA],
      );
      break;
    }
    case "unidades": {
      const actual = elegido<"kg" | "lb">(perfil.unidades as "kg" | "lb", "kg");
      respuesta = { campo: "unidades", valor: actual };
      cuerpo = grupo(
        "¿En qué unidad cargás el peso?",
        (["kg", "lb"] as const).map((u) => (
          <Tarjeta
            key={u}
            tipo="radio"
            nombre="perfil-unidades"
            texto={u}
            elegida={actual === u}
            alCambiar={() => elegir(u)}
          />
        )),
      );
      break;
    }
  }

  const orden = camposDelPerfil(perfil.lugar);
  const posicion = orden.indexOf(campo);
  const primera = campoForzado === null && posicion <= 0;
  function atras() {
    // Anula el envío en curso (DES-F1-10): su resultado ya no es el vigente, el tope no corre y "Continuar" responde en la
    // pregunta anterior. El guardado puede terminar igual en los datos; si lo hace, llega por la lectura en vivo.
    envioVigente.current++;
    clearTimeout(topeGuardado.current);
    setOcupado(null);
    setError(null);
    setFallo(false);
    setBorrador(null);
    setAproximacion(null);
    setMinutosTexto(null);
    if (campoForzado !== null) return alTerminarEdicion?.();
    const anterior = orden[posicion - 1];
    if (anterior !== undefined) setVolviendoA(anterior);
  }

  return (
    <main style={pantalla}>
      <div className="progreso-pregunta">
        <p>
          {posicion + 1} de {orden.length}
        </p>
        {/* Idea original que eligió Mauro (DES-F1-02): cada pregunta suma un par de discos a la barra. */}
        <div
          className="barra-armando"
          role="progressbar"
          aria-label="Progreso del cuestionario"
          aria-valuemin={0}
          aria-valuenow={posicion + 1}
          aria-valuemax={orden.length}
        >
          <BarraArmando cargados={posicion + 1} total={orden.length} />
        </div>
      </div>
      {cuerpo}
      {/* DES-F1-10: los avisos van en el pie fijo, arriba de "Atrás" y "Continuar", a la vista aunque la pregunta sea larga. */}
      <div className="pie-eleccion">
        {error !== null && (
          <p className="pie-eleccion-aviso" role="alert" id={ID_ERROR}>
            <strong>{error}</strong>
          </p>
        )}
        {fallo && (
          <div className="pie-eleccion-aviso" role="alert">
            <p>
              <strong>{MENSAJE_ERROR_GUARDAR}</strong>
            </p>
            <button type="button" style={boton} onClick={alRecargar}>
              Recargar
            </button>
          </div>
        )}
        <button type="button" style={boton} onClick={atras} disabled={primera}>
          Atrás
        </button>
        <button
          className="primario"
          type="button"
          style={boton}
          data-espera={enEspera ? "true" : undefined}
          aria-busy={ocupado !== null ? true : undefined}
          onClick={() => void enviar(respuesta, sinElegir)}
        >
          Continuar
        </button>
      </div>
    </main>
  );
}
