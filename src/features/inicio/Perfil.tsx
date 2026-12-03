// REQ-F1-05 · REQ-F1-06 · REQ-F1-10 · REQ-F1-14 · TST-F1-035 · TST-F1-037 · TASK-D4-17 · TST-F1-013 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-028 · TASK-F1-02
// Cuestionario de perfil: una pregunta por pantalla (DES-F1-02). Con respuesta única, tocar la opción guarda y avanza;
// con varias, opciones más "Seguir". Retoma en la primera pregunta sin responder, con las respuestas ya dadas elegidas.
import { useRef, useState } from "react";
import { ZONAS_CARGA } from "../../catalogo/biblioteca";
import {
  type CampoPerfil,
  camposDelPerfil,
  EQUIPOS_EN_CASA,
  MENSAJE_EQUIPO,
  MENSAJE_ERROR_GUARDAR,
  NIVELES,
  OBJETIVOS,
  primeraSinResponder,
  type RespuestaPerfil,
  SEXOS,
  validarRespuesta,
  ZONA_NINGUNA,
} from "../../domain/puedeEntrenar";
import type { Perfil as PerfilGuardado } from "../../domain/tipos";
import { boton, pantalla } from "../estilos";

type Props = {
  perfil: PerfilGuardado;
  respondidas: readonly string[];
  alResponder: (r: RespuestaPerfil) => void | Promise<void>;
  /** Editar una sola pregunta desde el resumen (REQ-F1-14): se muestra esa y, al responderla, se vuelve al resumen. */
  campoForzado?: CampoPerfil | null;
  alTerminarEdicion?: () => void;
};

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const DESCRIPCION_NIVEL: Record<(typeof NIVELES)[number], string> = {
  principiante: "En general, menos de 6 meses entrenando fuerza con constancia.",
  intermedio: "Entre 6 meses y 2 años entrenando.",
  avanzado: "Más de 2 años entrenando.",
};

type OpcionUnica<V> = { valor: V; texto: string; detalle?: string };

export function Perfil({ perfil, respondidas, alResponder, campoForzado = null, alTerminarEdicion }: Props) {
  // "Volver" muestra una pregunta ya respondida; si no, la primera sin responder (retomar, REQ-F1-06).
  const [volviendoA, setVolviendoA] = useState<CampoPerfil | null>(null);
  const campo = campoForzado ?? volviendoA ?? primeraSinResponder(respondidas, perfil.lugar);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  // Elegidas con varias opciones (equipo y zonas) y unidades, antes de confirmar.
  const [equipo, setEquipo] = useState<string[] | null>(null);
  const [zonas, setZonas] = useState<string[] | null>(null);
  const [unidades, setUnidades] = useState<"kg" | "lb" | null>(null);
  const refGrupo = useRef<HTMLFieldSetElement>(null);

  if (campo === null) return null;

  async function enviar(r: RespuestaPerfil) {
    if (ocupado) return;
    const motivo = validarRespuesta(r);
    if (motivo !== null) {
      setError(motivo);
      refGrupo.current?.focus();
      return;
    }
    setError(null);
    setFallo(false);
    setOcupado(true);
    try {
      await alResponder(r);
      setEquipo(null);
      setZonas(null);
      setUnidades(null);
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

  const numero = (c: CampoPerfil) => {
    const orden =
      perfil.lugar === "casa"
        ? ["objetivo", "experiencia", "lugar", "equipo", "dias", "minutos", "sentado", "zonas", "sexo", "unidades"]
        : ["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado", "zonas", "sexo", "unidades"];
    return `Pregunta ${orden.indexOf(c) + 1} de ${orden.length}`;
  };

  /** Opciones de respuesta única: tocar guarda y avanza. */
  function unica<V>(
    titulo: string,
    opciones: OpcionUnica<V>[],
    actual: V | null,
    responder: (v: V) => RespuestaPerfil,
  ) {
    return (
      <fieldset ref={refGrupo} tabIndex={-1} style={{ border: "none", padding: 0, margin: 0 }}>
        <legend>
          <h1 style={{ fontSize: "1.4rem" }}>{titulo}</h1>
        </legend>
        <div style={{ display: "grid", gap: 8 }}>
          {opciones.map((o) => (
            <button
              key={String(o.valor)}
              type="button"
              style={{
                ...boton,
                textAlign: "left",
                fontWeight: actual === o.valor ? 700 : 400,
                borderWidth: actual === o.valor ? 3 : 1,
              }}
              aria-pressed={actual === o.valor}
              onClick={() => void enviar(responder(o.valor))}
            >
              {o.texto}
              {o.detalle !== undefined && <span style={{ display: "block", fontSize: 14 }}>{o.detalle}</span>}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }

  const hecho = (c: CampoPerfil) => respondidas.includes(c);
  let cuerpo: React.ReactNode;
  switch (campo) {
    case "objetivo":
      cuerpo = unica(
        "¿Cuál es tu objetivo?",
        OBJETIVOS.map((o) => ({ valor: o, texto: mayuscula(o) })),
        hecho("objetivo") ? (perfil.objetivo as (typeof OBJETIVOS)[number]) : null,
        (valor) => ({ campo: "objetivo", valor }),
      );
      break;
    case "experiencia":
      cuerpo = unica(
        "¿Qué nivel de experiencia tenés?",
        NIVELES.map((n) => ({ valor: n, texto: mayuscula(n), detalle: DESCRIPCION_NIVEL[n] })),
        hecho("experiencia") ? (perfil.experiencia as (typeof NIVELES)[number]) : null,
        (valor) => ({ campo: "experiencia", valor }),
      );
      break;
    case "lugar":
      cuerpo = unica<"gimnasio" | "casa">(
        "¿Dónde entrenás?",
        [
          { valor: "gimnasio", texto: "Gimnasio" },
          { valor: "casa", texto: "Casa con equipo" },
        ],
        hecho("lugar") ? (perfil.lugar as "gimnasio" | "casa") : null,
        (valor) => ({ campo: "lugar", valor }),
      );
      break;
    case "dias":
      cuerpo = unica(
        "¿Cuántos días por semana querés entrenar?",
        [1, 2, 3, 4, 5, 6].map((n) => ({ valor: n, texto: String(n) })),
        hecho("dias") ? perfil.diasPorSemana : null,
        (valor) => ({ campo: "dias", valor }),
      );
      break;
    case "minutos":
      cuerpo = unica<30 | 45 | 60>(
        "¿Cuántos minutos por sesión?",
        [30, 45, 60].map((n) => ({ valor: n as 30 | 45 | 60, texto: `${n} minutos` })),
        hecho("minutos") ? (perfil.minutosPorSesion as 30 | 45 | 60) : null,
        (valor) => ({ campo: "minutos", valor }),
      );
      break;
    case "sentado":
      cuerpo = unica<boolean>(
        "¿Pasás 6 horas o más por día sentado?",
        [
          { valor: true, texto: "Sí" },
          { valor: false, texto: "No" },
        ],
        hecho("sentado") ? perfil.trabajoSentado : null,
        (valor) => ({ campo: "sentado", valor }),
      );
      break;
    case "sexo":
      cuerpo = (
        <>
          {unica<string>(
            "¿Cuál es tu sexo?",
            SEXOS.map((s) => ({ valor: s as string, texto: mayuscula(s) })),
            hecho("sexo") ? perfil.sexo : null,
            (valor) => ({ campo: "sexo", valor: valor as (typeof SEXOS)[number] }),
          )}
          <p>
            <button type="button" style={boton} onClick={() => void enviar({ campo: "sexo", valor: "" })}>
              Saltear
            </button>
          </p>
        </>
      );
      break;
    case "equipo": {
      const elegido = equipo ?? (hecho("equipo") ? perfil.equipo : []);
      cuerpo = (
        <fieldset ref={refGrupo} tabIndex={-1} style={{ border: "none", padding: 0, margin: 0 }}>
          <legend>
            <h1 style={{ fontSize: "1.4rem" }}>¿Qué equipo tenés en casa?</h1>
          </legend>
          {EQUIPOS_EN_CASA.map((e) => (
            <label key={e} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44 }}>
              <input
                type="checkbox"
                style={{ width: 24, height: 24 }}
                checked={elegido.includes(e)}
                onChange={() => setEquipo(elegido.includes(e) ? elegido.filter((x) => x !== e) : [...elegido, e])}
              />
              {mayuscula(e)}
            </label>
          ))}
          <button
            className="primario"
            type="button"
            style={boton}
            onClick={() => void enviar({ campo: "equipo", valor: elegido })}
          >
            Seguir
          </button>
        </fieldset>
      );
      break;
    }
    case "zonas": {
      const elegidas = zonas ?? (hecho("zonas") ? perfil.zonasSensibles : []);
      const ninguna = elegidas.includes(ZONA_NINGUNA);
      cuerpo = (
        <fieldset ref={refGrupo} tabIndex={-1} style={{ border: "none", padding: 0, margin: 0 }}>
          <legend>
            <h1 style={{ fontSize: "1.4rem" }}>¿Tenés alguna zona sensible?</h1>
          </legend>
          {ZONAS_CARGA.map((z) => (
            <label key={z} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44 }}>
              <input
                type="checkbox"
                style={{ width: 24, height: 24 }}
                checked={!ninguna && elegidas.includes(z)}
                onChange={() => {
                  const base = ninguna ? [] : elegidas;
                  setZonas(base.includes(z) ? base.filter((x) => x !== z) : [...base, z]);
                }}
              />
              {mayuscula(z)}
            </label>
          ))}
          <label style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44 }}>
            <input
              type="checkbox"
              style={{ width: 24, height: 24 }}
              checked={ninguna}
              onChange={() => setZonas(ninguna ? [] : [ZONA_NINGUNA])}
            />
            Ninguna
          </label>
          <button
            className="primario"
            type="button"
            style={boton}
            onClick={() => void enviar({ campo: "zonas", valor: elegidas })}
          >
            Seguir
          </button>
        </fieldset>
      );
      break;
    }
    case "unidades": {
      const actual = unidades ?? (hecho("unidades") ? (perfil.unidades as "kg" | "lb") : "kg");
      cuerpo = (
        <fieldset ref={refGrupo} tabIndex={-1} style={{ border: "none", padding: 0, margin: 0 }}>
          <legend>
            <h1 style={{ fontSize: "1.4rem" }}>¿En qué unidad cargás el peso?</h1>
          </legend>
          {(["kg", "lb"] as const).map((u) => (
            <label
              key={u}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, marginRight: 24 }}
            >
              <input
                type="radio"
                name="unidades"
                style={{ width: 24, height: 24 }}
                checked={actual === u}
                onChange={() => setUnidades(u)}
              />
              {u}
            </label>
          ))}
          <p>
            <button
              className="primario"
              type="button"
              style={boton}
              onClick={() => void enviar({ campo: "unidades", valor: actual })}
            >
              Listo
            </button>
          </p>
        </fieldset>
      );
      break;
    }
  }

  const orden = camposDelPerfil(perfil.lugar);
  const posicion = orden.indexOf(campo);
  function volver() {
    setError(null);
    setFallo(false);
    setEquipo(null);
    setZonas(null);
    setUnidades(null);
    const anterior = orden[posicion - 1];
    if (anterior !== undefined) setVolviendoA(anterior);
  }

  return (
    <main style={pantalla}>
      <p>{numero(campo)}</p>
      {campoForzado !== null ? (
        <p>
          <button type="button" style={boton} onClick={() => alTerminarEdicion?.()}>
            Volver al resumen
          </button>
        </p>
      ) : (
        posicion > 0 && (
          <p>
            <button type="button" style={boton} onClick={volver}>
              Volver
            </button>
          </p>
        )
      )}
      {cuerpo}
      {error !== null && (
        <p role="alert">
          <strong>{campo === "equipo" ? MENSAJE_EQUIPO : error}</strong>
        </p>
      )}
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
    </main>
  );
}
