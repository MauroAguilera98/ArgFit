// REQ-F1-05 · REQ-F1-06 · REQ-F1-10 · REQ-F1-14 · TST-F1-035 · TST-F1-037 · TASK-D4-17 · TST-F1-013 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-028 · TASK-F1-02 · TST-F1-046 · TST-F1-047 · TASK-F1-05 · DES-D4-16 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-058 · TST-F1-062 · TST-F1-063 · TST-F1-067 · TST-F1-068 · TST-F1-070 · TASK-F1-08 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-053 · TST-F1-054 · TASK-F1-07 · DES-F1-05 · TST-F1-089 · TST-F1-090 · TST-F1-091 · TST-F1-092 · TASK-F1-12 · TST-F1-093 · TASK-F1-13 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TASK-F1-14 · DES-F1-08
// Cuestionario de perfil: una pregunta por pantalla (DES-F1-02, DES-D4-16). Arriba "N de M" y la barra de progreso; las
// opciones son tarjetas con un radio (una opción) o una casilla (varias). Elegir no guarda: "Continuar" guarda y avanza.
// Retoma en la primera pregunta sin responder, con las respuestas ya dadas elegidas.
import { useEffect, useRef, useState } from "react";
import { ZONAS_CARGA } from "../../catalogo/biblioteca";
import { AYUDA_CONDICIONES, CONDICIONES, PREGUNTA_CONDICIONES } from "../../catalogo/condiciones";
import {
  admiteAproximacion,
  type CampoPerfil,
  camposDelPerfil,
  EQUIPOS_EN_CASA,
  MENSAJE_ERROR_GUARDAR,
  MENSAJE_HORARIO,
  MINUTOS_DE_ENTRADA,
  MINUTOS_FIJOS,
  NIVELES,
  OBJETIVOS,
  parsearMinutos,
  primeraSinResponder,
  type RespuestaPerfil,
  SEXOS,
  sumarMinutos,
  validarRespuesta,
  ZONA_NINGUNA,
} from "../../domain/puedeEntrenar";
import type { Perfil as PerfilGuardado } from "../../domain/tipos";
import { IconoTilde } from "../../ui/Iconos";
import { boton, botonPaso, campo as estiloCampo, pantalla } from "../estilos";

type Props = {
  perfil: PerfilGuardado;
  respondidas: readonly string[];
  alResponder: (r: RespuestaPerfil) => void | Promise<void>;
  /** Editar una sola pregunta desde el resumen (REQ-F1-14): se muestra esa y, al responderla, se vuelve al resumen. */
  campoForzado?: CampoPerfil | null;
  alTerminarEdicion?: () => void;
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
export const AYUDA_NINGUNA = 'Viene marcada "Ninguna". Si tenés alguna, marcala.';

/**
 * Zonas y condiciones con "Ninguna" de entrada (sin responder, nada guardado y sin elegir nada): "Continuar" no hace nada
 * durante este tiempo desde que la pregunta está a la vista. Así el segundo toque de un doble toque en la pantalla
 * anterior no guarda "Ninguna" sin que la persona la vea. [SUPUESTO] 600 ms.
 */
export const ESPERA_ENTRE_PREGUNTAS_MS = 600;

/** El mensaje de la pregunta, para que el campo de minutos lo nombre como su descripción. */
const ID_ERROR = "perfil-error";

/** La tarjeta de minutos a medida (REQ-F1-22). */
const PERSONALIZADO = "personalizado";

type Opcion<V> = { valor: V; texto: string; detalle?: string };

/** Lo elegido en la pregunta actual y todavía sin guardar. */
type Borrador = { campo: CampoPerfil; valor: unknown };

/** Una respuesta ya guardada y los datos que había al guardarla: se espera a que lleguen otros. */
type Pendiente = { campo: CampoPerfil; respondidas: readonly string[]; perfil: PerfilGuardado };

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

export function Perfil({ perfil, respondidas, alResponder, campoForzado = null, alTerminarEdicion }: Props) {
  // "Atrás" muestra una pregunta ya respondida; si no, la primera sin responder (retomar, REQ-F1-06).
  const [volviendoA, setVolviendoA] = useState<CampoPerfil | null>(null);
  const campo = campoForzado ?? volviendoA ?? primeraSinResponder(respondidas, perfil.lugar);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  const [borrador, setBorrador] = useState<Borrador | null>(null);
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
  // La respuesta recién guardada mientras el perfil nuevo no llega (Inicio lo lee con useLiveQuery): la pantalla sigue
  // mostrando lo elegido (el borrador) y "Continuar" no hace nada, para no guardar otra cosa encima.
  const [pendiente, setPendiente] = useState<Pendiente | null>(null);
  const pendienteActivo =
    pendiente !== null &&
    pendiente.campo === campo &&
    !(respondidas.includes(pendiente.campo) && (respondidas !== pendiente.respondidas || perfil !== pendiente.perfil));
  if (pendiente !== null && !pendienteActivo) {
    // Llegaron los datos o cambió la pregunta: recién ahora se descarta lo elegido.
    setPendiente(null);
    setBorrador(null);
    setAproximacion(null);
    setMinutosTexto(null);
  }
  const hayBorrador = borrador !== null && borrador.campo === campo;
  const conNingunaDeEntrada =
    !hayBorrador &&
    !pendienteActivo &&
    ((campo === "zonas" && !respondidas.includes("zonas") && perfil.zonasSensibles.length === 0) ||
      (campo === "condiciones" && !respondidas.includes("condiciones") && perfil.condiciones.length === 0));
  useEffect(() => {
    if (!conNingunaDeEntrada) return;
    const t = setTimeout(() => setVencida(desde), Math.max(0, ESPERA_ENTRE_PREGUNTAS_MS - (performance.now() - desde)));
    return () => clearTimeout(t);
  }, [conNingunaDeEntrada, desde]);
  const enEspera = pendienteActivo || (conNingunaDeEntrada && vencida !== desde);

  if (campo === null) return null;

  const hecho = (c: CampoPerfil) => respondidas.includes(c);
  /** Lo elegido ahora: el borrador de esta pregunta, o lo guardado si ya la respondió, o el valor de entrada. */
  function elegido<V>(guardado: V, deEntrada: V): V {
    if (borrador !== null && borrador.campo === campo) return borrador.valor as V;
    return campo !== null && hecho(campo) ? guardado : deEntrada;
  }
  function elegir(valor: unknown) {
    if (campo === null) return;
    setBorrador({ campo, valor });
    setError(null);
  }

  async function enviar(r: RespuestaPerfil | null, sinElegir: string = MENSAJE_ELEGIR) {
    if (ocupado || pendienteActivo) return;
    // El segundo toque de un doble toque sobre la pregunta recién mostrada no cuenta (DES-F1-08). La decisión sale del
    // reloj, no del estado que repinta el botón.
    if (conNingunaDeEntrada && performance.now() - desde < ESPERA_ENTRE_PREGUNTAS_MS) return;
    const motivo = r === null ? sinElegir : validarRespuesta(r);
    if (r === null || motivo !== null) {
      setError(motivo);
      (r?.campo === "minutos" ? (refMinutos.current ?? refGrupo.current) : refGrupo.current)?.focus();
      return;
    }
    setError(null);
    setFallo(false);
    setOcupado(true);
    try {
      await alResponder(r);
      // Lo elegido se descarta cuando llegan los datos nuevos o cambia la pregunta (ver "pendiente"), no acá: hasta
      // entonces se vuelve a mostrar la misma pregunta con los datos de antes. Se anota en la misma tarea que el guardado,
      // antes de que se procese otro toque ("ocupado" ignora los que llegan mientras guarda).
      if (campo !== null) setPendiente({ campo, respondidas, perfil });
      if (campoForzado !== null) alTerminarEdicion?.();
      else if (volviendoA !== null) {
        // Después de corregir una respuesta se sigue por las ya respondidas hasta la primera que falta.
        const orden = camposDelPerfil(r.campo === "lugar" ? r.valor : perfil.lugar);
        const siguiente = orden[orden.indexOf(volviendoA) + 1];
        const hechas = [...respondidas, r.campo];
        setVolviendoA(siguiente !== undefined && hechas.includes(siguiente) ? siguiente : null);
      }
    } catch {
      // Sin la respuesta ni el detalle del error (DES-D1-05): solo el aviso genérico.
      setFallo(true);
    } finally {
      setOcupado(false);
    }
  }

  /** Un grupo con su título como leyenda (y las ayudas debajo, si las hay); el foco va al grupo si falta elegir. */
  const conTitulo = (titulo: string, contenido: React.ReactNode, ayuda: readonly string[] = []) => (
    <fieldset ref={refGrupo} tabIndex={-1} style={{ border: "none", padding: 0, margin: 0 }}>
      <legend>
        <h1 style={{ fontSize: "1.4rem" }}>{titulo}</h1>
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
        OBJETIVOS.map((o) => ({ valor: o, texto: mayuscula(o) })),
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
                  alCambiar={() => setAproximacion(!marcada)}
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
      const lista = elegido<string[]>(perfil.equipo, []);
      respuesta = { campo: "equipo", valor: lista };
      cuerpo = grupo(
        "¿Qué equipo tenés en casa?",
        EQUIPOS_EN_CASA.map((e) => (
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
        <div
          className="barra-pregunta"
          role="progressbar"
          aria-label="Progreso del cuestionario"
          aria-valuemin={0}
          aria-valuenow={posicion + 1}
          aria-valuemax={orden.length}
        >
          <span className="barra-pregunta-relleno" style={{ width: `${((posicion + 1) / orden.length) * 100}%` }} />
        </div>
      </div>
      {cuerpo}
      {error !== null && (
        <p role="alert" id={ID_ERROR}>
          <strong>{error}</strong>
        </p>
      )}
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <div className="pie-eleccion">
        <button type="button" style={boton} onClick={atras} disabled={primera}>
          Atrás
        </button>
        <button
          className="primario"
          type="button"
          style={boton}
          data-espera={enEspera ? "true" : undefined}
          onClick={() => void enviar(respuesta, sinElegir)}
        >
          Continuar
        </button>
      </div>
    </main>
  );
}
