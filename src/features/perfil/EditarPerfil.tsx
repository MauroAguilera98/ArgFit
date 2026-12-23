// REQ-F1-07 · REQ-F1-08 · REQ-F1-04 · REQ-F4-13 · TST-F1-010 · TST-F1-011 · TST-F1-012 · TST-F1-020 · TST-F1-021 · TST-F1-022 · TST-F1-023 · TST-F1-039 · TASK-F1-04 · TST-F1-024 · TASK-F1-03 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-070 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-055 · TST-F1-056 · TASK-F1-07 · DES-F1-05 · REQ-F1-20 · TST-F1-072 · TST-F1-073 · TST-F1-074 · TASK-F1-11 · DES-F1-07 · TASK-D4-51 · TASK-D4-53 · DES-D4-36 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TST-F1-097 · TASK-F1-14 · DES-F1-08 · TASK-D4-61 · REQ-F1-03 · TST-F1-104 · TASK-F1-15 · TASK-D4-74 · TST-F1-130 · TST-F1-131 · TASK-F1-21
// REQ-F9-15 · TST-F9-068 · TASK-D2-10
// Editar el perfil después del inicio (DES-F1-04): cada dato se cambia con las mismas reglas del cuestionario, sacar una
// zona pide una confirmación que dice qué ejercicios vuelven a proponerse, y unidades kg o lb cambia solo `perfil.unidades`.
// Acá también viven el visto bueno médico y volver a responder la aptitud (REQ-F1-04). La UI muestra y pide; las reglas están
// en `domain/`.
import { useEffect, useRef, useState } from "react";
import { nombreDe, ZONAS_CARGA } from "../../catalogo/biblioteca";
import { CONDICIONES } from "../../catalogo/condiciones";
import { DESCRIPCION_OBJETIVO } from "../../catalogo/objetivos";
import { bloqueadaPorSintomas, faltaPreguntaEmbarazo, ultimaAptitud } from "../../domain/aptitud";
import { barraYDiscos, DISCOS_POSIBLES, listaDeDiscos, numeroTexto, validarBarraDiscos } from "../../domain/discos";
import { esObjetivo } from "../../domain/objetivo";
import { diasRecomendados } from "../../domain/plan";
import { modoPrudenteActivo } from "../../domain/progresion/zonas";
import {
  admiteAproximacion,
  equipoParaElegir,
  equipoParaGuardar,
  MENSAJE_EDAD,
  MENSAJE_ERROR_GUARDAR,
  MENSAJE_HORARIO,
  MINUTOS_DE_ENTRADA,
  MINUTOS_FIJOS,
  NIVELES,
  OBJETIVOS,
  OPCIONES_DE_EQUIPO,
  parsearMinutos,
  type RespuestaPerfil,
  SEXOS,
  sumarMinutos,
  validarEdad,
  validarRespuesta,
  ZONA_NINGUNA,
} from "../../domain/puedeEntrenar";
import { ejerciciosQueVuelven } from "../../domain/rutinaPropia";
import type { Aptitud as AptitudGuardada, BarraDiscos, Perfil } from "../../domain/tipos";
import { parsearCentesimas } from "../../domain/unidades";
import { boton, botonPaso, campo, pantalla } from "../estilos";
import { Aptitud, RecomendacionMedica, VistoBueno } from "../inicio/Aptitud";

export type ServiciosPerfil = {
  responder: (r: RespuestaPerfil) => Promise<void>;
  guardarMayorDeEdad: (edad: number) => Promise<void>;
  /** Saca las zonas y deja las nuevas; escribe la confirmación de cada una en la misma transacción. */
  sacarZonas: (salen: string[], nuevas: string[]) => Promise<void>;
  confirmarVistoBueno: () => Promise<void>;
  /** `sinEmbarazo`: la pregunta de embarazo no estuvo a la vista (TASK-F1-15). */
  guardarAptitud: (respuestas: boolean[], id: string, sinEmbarazo: boolean) => Promise<void>;
  /** Escribe solo `perfil.barraDiscos` (REQ-F1-20); no cambia cargas, saltos ni topes. */
  guardarBarraDiscos: (valor: BarraDiscos) => Promise<void>;
};

type Props = {
  perfil: Perfil;
  aptitudes: readonly AptitudGuardada[];
  /** Ids de los ejercicios de la rutina vigente (para decir cuáles dejan de ir marcados al sacar una zona). */
  idsEnRutina: readonly string[];
  servicios: ServiciosPerfil;
};

type Campo =
  | "edad"
  | "objetivo"
  | "experiencia"
  | "seriesAproximacion"
  | "lugar"
  | "equipo"
  | "dias"
  | "horario"
  | "minutos"
  | "sentado"
  | "zonas"
  | "condiciones"
  | "sexo"
  | "unidades"
  | "barraDiscos";

/**
 * TASK-F1-15 [SUPUESTO]: debajo de "Sobre mí" mientras la última aptitud se respondió sin la pregunta de embarazo y el
 * sexo de ahora la muestra (pasó de "hombre" a otro valor).
 */
export const TEXTO_FALTA_EMBARAZO =
  "Cambiaste el sexo: volvé a responder el cuestionario de aptitud para sumar la pregunta de embarazo.";

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const DIAS_OPCIONES = [1, 2, 3, 4, 5, 6] as const;
/** La opción de minutos a medida (REQ-F1-22, DES-F1-08). */
const PERSONALIZADO = "personalizado";
/** El mensaje de la preferencia que se edita, para que el campo de minutos lo nombre como su descripción. */
const ID_ERROR_PREFERENCIA = "preferencia-error";
const esMinutosFijo = (n: number) => (MINUTOS_FIJOS as readonly number[]).includes(n);

type Opcion = { valor: string; texto: string };
const unicas = (campo: Campo): Opcion[] | null => {
  switch (campo) {
    case "objetivo":
      return OBJETIVOS.map((v) => ({ valor: v, texto: mayuscula(v) }));
    case "experiencia":
      return NIVELES.map((v) => ({ valor: v, texto: mayuscula(v) }));
    case "lugar":
      return [
        { valor: "gimnasio", texto: "Gimnasio" },
        { valor: "casa", texto: "Casa" },
      ];
    case "dias":
      return DIAS_OPCIONES.map((v) => ({ valor: String(v), texto: String(v) }));
    case "minutos":
      return [
        ...MINUTOS_FIJOS.map((v) => ({ valor: String(v), texto: `${v} minutos` })),
        { valor: PERSONALIZADO, texto: "Personalizado" },
      ];
    case "sentado":
    case "seriesAproximacion":
      return [
        { valor: "si", texto: "Sí" },
        { valor: "no", texto: "No" },
      ];
    case "sexo":
      return [...SEXOS.map((v) => ({ valor: v, texto: mayuscula(v) })), { valor: "", texto: "Prefiero no cargarlo" }];
    case "unidades":
      return [
        { valor: "kg", texto: "Kilos (kg)" },
        { valor: "lb", texto: "Libras (lb)" },
      ];
    default:
      return null;
  }
};

const ETIQUETA: Record<Campo, string> = {
  edad: "Edad",
  objetivo: "Objetivo",
  experiencia: "Nivel",
  seriesAproximacion: "Series de aproximación",
  lugar: "Lugar",
  equipo: "Equipo en casa",
  dias: "Días por semana",
  horario: "Horario de entrenamiento",
  minutos: "Minutos por sesión",
  sentado: "Trabajo sentado",
  zonas: "Zonas sensibles",
  condiciones: "Condiciones",
  sexo: "Sexo",
  unidades: "Unidades",
  barraDiscos: "Mi barra y mis discos",
};

function valorTexto(p: Perfil, c: Campo): string {
  switch (c) {
    case "edad":
      // D146: la edad exacta no se guarda; se muestra la marca.
      return p.mayorDeEdad === true ? "Mayor de edad" : "—";
    case "equipo":
      return p.equipo.length === 0 ? "—" : equipoParaElegir(p.equipo).join(", ");
    case "dias":
      return p.diasPorSemana === 0 ? "—" : String(p.diasPorSemana);
    case "minutos":
      return p.minutosPorSesion === 0 ? "—" : `${p.minutosPorSesion} min`;
    case "sentado":
      return p.trabajoSentado ? "Sí" : "No";
    case "seriesAproximacion":
      return p.seriesAproximacion === true ? "Sí" : "No";
    case "zonas":
      return p.zonasSensibles.length === 0 ? "—" : p.zonasSensibles.join(", ");
    case "horario":
      return p.horaEntrenamiento === "" ? "Sin horario" : p.horaEntrenamiento;
    case "condiciones":
      if (p.condiciones.length === 0) return "—";
      return p.condiciones.includes(ZONA_NINGUNA)
        ? "Ninguna"
        : p.condiciones.map((c) => CONDICIONES.find((x) => x.id === c)?.nombre ?? c).join(", ");
    case "sexo":
      return p.sexo === "" ? "Sin cargar" : p.sexo;
    case "barraDiscos": {
      // Lo que usa la calculadora: lo elegido en la unidad actual o los valores por defecto (TST-F1-074).
      const b = barraYDiscos(p);
      return `Barra de ${numeroTexto(b.barra)} ${b.unidad} · discos de ${listaDeDiscos(b.discos)}`;
    }
    default:
      return (p[c] as string) === "" ? "—" : mayuscula(String(p[c]));
  }
}

function actual(p: Perfil, c: Campo): string {
  if (c === "dias") return String(p.diasPorSemana);
  // Un valor que no es 30, 45 ni 60 abre "Personalizado" (DES-F1-08); 0 es "sin responder": nada elegido.
  if (c === "minutos")
    return esMinutosFijo(p.minutosPorSesion)
      ? String(p.minutosPorSesion)
      : p.minutosPorSesion === 0
        ? ""
        : PERSONALIZADO;
  if (c === "sentado") return p.trabajoSentado ? "si" : "no";
  if (c === "seriesAproximacion") return p.seriesAproximacion === true ? "si" : "no";
  // D146: el campo de la edad arranca vacío: no hay número guardado para mostrar.
  if (c === "edad") return "";
  if (c === "horario") return p.horaEntrenamiento;
  if (c === "barraDiscos") return numeroTexto(barraYDiscos(p).barra);
  return typeof p[c as keyof Perfil] === "string" ? (p[c as keyof Perfil] as string) : "";
}

function aRespuesta(c: Campo, v: string): RespuestaPerfil | null {
  switch (c) {
    case "objetivo":
      return { campo: "objetivo", valor: v as (typeof OBJETIVOS)[number] };
    case "experiencia":
      return { campo: "experiencia", valor: v as (typeof NIVELES)[number] };
    case "lugar":
      return { campo: "lugar", valor: v as "gimnasio" | "casa" };
    case "dias":
      return { campo: "dias", valor: Number(v) };
    case "minutos":
      return { campo: "minutos", valor: Number(v) };
    case "sentado":
      return { campo: "sentado", valor: v === "si" };
    case "seriesAproximacion":
      return { campo: "seriesAproximacion", valor: v === "si" };
    case "sexo":
      return { campo: "sexo", valor: v as (typeof SEXOS)[number] | "" };
    case "unidades":
      return { campo: "unidades", valor: v as "kg" | "lb" };
    default:
      return null;
  }
}

export function EditarPerfil({ perfil, aptitudes, idsEnRutina, servicios }: Props) {
  const [editando, setEditando] = useState<Campo | null>(null);
  const [elegido, setElegido] = useState("");
  const [multiples, setMultiples] = useState<string[]>([]);
  // El campo de "Personalizado" en la fila de minutos (REQ-F1-22).
  const [minutosTexto, setMinutosTexto] = useState(String(MINUTOS_DE_ENTRADA));
  const [error, setError] = useState<string | null>(null);
  // El campo de "Personalizado": con un valor fuera de rango recibe el foco (REQ-F1-22).
  const refMinutos = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [confirmando, setConfirmando] = useState<{ salen: string[]; nuevas: string[] } | null>(null);
  const [reResponder, setReResponder] = useState(false);
  const [recomendarMedico, setRecomendarMedico] = useState(false);
  // AF-06 (DES-D4-50): al abrir la confirmación de zona, el foco va a "Cancelar"; al cancelarla vuelve a "Guardar". Que
  // quede a la vista no depende del foco, que no siempre desplaza la pantalla (TST-F1-130).
  const dialogoZona = useRef<HTMLDivElement>(null);
  const cancelarZona = useRef<HTMLButtonElement>(null);
  const botonGuardar = useRef<HTMLButtonElement>(null);
  const zonaCancelada = useRef(false);
  const abiertaZona = confirmando !== null;
  useEffect(() => {
    if (abiertaZona) {
      cancelarZona.current?.focus({ preventScroll: true });
      dialogoZona.current?.scrollIntoView?.({ block: "nearest" });
    } else if (zonaCancelada.current) {
      zonaCancelada.current = false;
      botonGuardar.current?.focus();
    }
  }, [abiertaZona]);

  // Tres grupos, cada uno con su título y su tarjeta (DES-D4-36). Las filas condicionales siguen siéndolo.
  const grupos: { id: string; titulo: string; campos: Campo[] }[] = [
    {
      id: "sobre-mi",
      titulo: "Sobre mí",
      campos: ["edad", "sexo", "sentado", "zonas", "condiciones"],
    },
    {
      id: "mi-entrenamiento",
      titulo: "Mi entrenamiento",
      campos: [
        "objetivo",
        "experiencia",
        // REQ-F1-16: la preferencia figura solo con nivel intermedio o avanzado.
        ...(admiteAproximacion(perfil.experiencia) ? (["seriesAproximacion"] as const) : []),
        "lugar",
        "dias",
        "horario",
        "minutos",
      ],
    },
    {
      id: "mi-equipo",
      titulo: "Mi equipo",
      // "Equipo en casa" figura solo si entrenás en casa (REQ-F1-07).
      campos: [...(perfil.lugar === "casa" ? (["equipo"] as const) : []), "unidades", "barraDiscos"],
    },
  ];

  async function correr(accion: () => Promise<void>, mensaje: string) {
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    try {
      await accion();
      setAviso(mensaje);
      setEditando(null);
      setConfirmando(null);
    } catch {
      // Sin datos de salud en el aviso (DES-D1-05).
      setError(MENSAJE_ERROR_GUARDAR);
    } finally {
      setOcupado(false);
    }
  }

  function abrir(c: Campo) {
    setEditando(c);
    setError(null);
    setAviso(null);
    setConfirmando(null);
    setElegido(actual(perfil, c));
    setMinutosTexto(
      c === "minutos" && !esMinutosFijo(perfil.minutosPorSesion) && perfil.minutosPorSesion !== 0
        ? String(perfil.minutosPorSesion)
        : String(MINUTOS_DE_ENTRADA),
    );
    setMultiples(
      c === "equipo"
        ? equipoParaElegir(perfil.equipo)
        : c === "zonas"
          ? perfil.zonasSensibles.filter((z) => z !== ZONA_NINGUNA)
          : c === "condiciones"
            ? perfil.condiciones.filter((x) => x !== ZONA_NINGUNA)
            : c === "barraDiscos"
              ? barraYDiscos(perfil).discos.map(String)
              : [],
    );
  }

  function guardar() {
    if (editando === null) return;
    if (editando === "edad") {
      // Menor de 18 o fuera de formato: se rechaza y queda la marca anterior. Con una edad de 18 a 100 se guarda solo la
      // marca de mayor de edad, nunca el número (D146).
      const r = validarEdad(elegido);
      if (r.tipo !== "ok") return setError(MENSAJE_EDAD);
      return void correr(() => servicios.guardarMayorDeEdad(r.edad), "Edad confirmada: sos mayor de edad.");
    }
    if (editando === "horario") {
      // Sin hora, "Guardar" pide el formato; para quitar el horario está "Quitar horario" (REQ-F1-19).
      const resp: RespuestaPerfil = { campo: "horario", valor: elegido };
      if (elegido === "" || validarRespuesta(resp) !== null) return setError(MENSAJE_HORARIO);
      return void correr(() => servicios.responder(resp), "Horario actualizado.");
    }
    if (editando === "barraDiscos") {
      // En la unidad actual. Una barra mal escrita o sin ningún disco marcado dice el motivo y no guarda (TST-F1-073).
      const unidad = perfil.unidades;
      const valor: BarraDiscos = {
        unidad,
        barra: parsearCentesimas(elegido) ?? 0,
        discos: DISCOS_POSIBLES[unidad].filter((d) => multiples.includes(String(d))),
      };
      const motivo = validarBarraDiscos(valor);
      if (motivo !== null) return setError(motivo);
      return void correr(() => servicios.guardarBarraDiscos(valor), "Barra y discos guardados.");
    }
    if (editando === "condiciones") {
      // Como zonas: sin ninguna marcada queda "Ninguna". No cambia cargas ni ejercicios (REQ-F1-18).
      const resp: RespuestaPerfil = {
        campo: "condiciones",
        valor: multiples.length === 0 ? [ZONA_NINGUNA] : multiples,
      };
      const motivo = validarRespuesta(resp);
      if (motivo !== null) return setError(motivo);
      return void correr(() => servicios.responder(resp), "Condiciones actualizadas.");
    }
    if (editando === "equipo" || editando === "zonas") {
      const valor = editando === "zonas" && multiples.length === 0 ? [ZONA_NINGUNA] : multiples;
      const resp: RespuestaPerfil =
        editando === "equipo" ? { campo: "equipo", valor: equipoParaGuardar(valor) } : { campo: "zonas", valor };
      const motivo = validarRespuesta(resp);
      if (motivo !== null) return setError(motivo);
      if (editando === "zonas") {
        const hoy = perfil.zonasSensibles.filter((z) => z !== ZONA_NINGUNA);
        const salen = hoy.filter((z) => !multiples.includes(z));
        if (salen.length > 0) return setConfirmando({ salen, nuevas: multiples });
        return void correr(
          () => servicios.responder(resp),
          multiples.length > hoy.length ? "Zona sumada: se aplica desde tu próxima sesión." : "Zonas actualizadas.",
        );
      }
      return void correr(() => servicios.responder(resp), "Equipo actualizado.");
    }
    if (editando === "minutos" && elegido === PERSONALIZADO) {
      // Mismo rango y mensaje que el cuestionario: un valor fuera de 20 a 180 dice el rango y no guarda (TST-F1-095).
      const resp: RespuestaPerfil = { campo: "minutos", valor: parsearMinutos(minutosTexto) };
      const motivo = validarRespuesta(resp);
      if (motivo !== null) {
        refMinutos.current?.focus();
        return setError(motivo);
      }
      return void correr(
        () => servicios.responder(resp),
        "Listo: guardado. Si cambia lo que se recomienda, lo ves en tu plan.",
      );
    }
    const resp = aRespuesta(editando, elegido);
    const motivo = resp === null ? "Falta elegir una opción." : validarRespuesta(resp);
    if (resp === null || motivo !== null) return setError(motivo ?? "Falta elegir una opción.");
    void correr(() => servicios.responder(resp), "Listo: guardado. Si cambia lo que se recomienda, lo ves en tu plan.");
  }

  const prudente = modoPrudenteActivo([...aptitudes]);
  const sintomas = bloqueadaPorSintomas(aptitudes);
  // TASK-F1-15: derivado de lo guardado (la última aptitud y el sexo), así que sigue a la vista tras recargar o salir.
  const faltaEmbarazo = faltaPreguntaEmbarazo(ultimaAptitud(aptitudes), perfil.sexo);
  // Con algún "sí" se recomienda consultar a un médico, igual que la primera vez (REQ-F1-03).
  if (recomendarMedico) return <RecomendacionMedica sintomas={sintomas} alSeguir={() => setRecomendarMedico(false)} />;
  if (reResponder) {
    return (
      <>
        <Aptitud
          sexo={perfil.sexo}
          alResponder={async (respuestas, id, sinEmbarazo) => {
            await servicios.guardarAptitud(respuestas, id, sinEmbarazo);
            setReResponder(false);
            setRecomendarMedico(respuestas.some(Boolean));
            setAviso("Respondiste el cuestionario de nuevo.");
          }}
        />
        <p style={{ padding: "0 16px" }}>
          <button type="button" style={boton} onClick={() => setReResponder(false)}>
            Cancelar
          </button>
        </p>
      </>
    );
  }

  const opciones = editando === null ? null : unicas(editando);
  const vuelven =
    confirmando === null
      ? null
      : ejerciciosQueVuelven(
          confirmando.salen,
          // Con las zonas finales: una zona nueva sigue marcando lo que también carga.
          [...perfil.zonasSensibles, ...confirmando.nuevas],
          idsEnRutina,
        );
  function cancelarSacarZona() {
    zonaCancelada.current = true;
    setError(null);
    setConfirmando(null);
  }
  // Va en el lugar de "Guardar" (DES-F1-04): debajo de la tarjeta quedaba fuera de la vista y "Guardar" parecía no andar.
  const confirmacionZona =
    confirmando === null || vuelven === null ? null : (
      <div
        ref={dialogoZona}
        role="alertdialog"
        aria-label="Confirmar que sacás una zona"
        style={{ border: "2px solid var(--cuidado)", borderRadius: 8, padding: 12, marginTop: 12 }}
      >
        <p>
          <strong>Vas a sacar: {confirmando.salen.join(", ")}.</strong> Estos ejercicios vuelven a proponerse:
        </p>
        <ul>
          {vuelven.enRutina.map((id) => (
            <li key={id}>{nombreDe(id) ?? id} (está en tu rutina y deja de ir marcado)</li>
          ))}
          {vuelven.enBiblioteca.slice(0, 8).map((id) => (
            <li key={id}>{nombreDe(id) ?? id}</li>
          ))}
        </ul>
        {vuelven.enBiblioteca.length > 8 && <p>Y {vuelven.enBiblioteca.length - 8} más de la biblioteca.</p>}
        {vuelven.enRutina.length + vuelven.enBiblioteca.length === 0 && (
          <p>Ninguno: no cambia nada de lo que se propone.</p>
        )}
        {error !== null && (
          <p role="alert">
            <strong>{error}</strong>
          </p>
        )}
        {/* AF-06 (DES-D4-50): "Cancelar" primero y con el foco al abrir. */}
        <div className="fila-botones">
          <button type="button" style={boton} ref={cancelarZona} onClick={cancelarSacarZona}>
            Cancelar
          </button>
          <button
            className="primario"
            type="button"
            style={boton}
            disabled={ocupado}
            onClick={() =>
              void correr(
                () => servicios.sacarZonas(confirmando.salen, confirmando.nuevas),
                confirmando.nuevas.some((z) => !perfil.zonasSensibles.includes(z))
                  ? "Zonas actualizadas: se aplica desde tu próxima sesión."
                  : "Zona sacada: se aplica desde tu próxima sesión.",
              )
            }
          >
            Confirmar
          </button>
        </div>
      </div>
    );
  const fila = (c: Campo) => (
    <li key={c} className="pref-fila">
      <span className="pref-texto">
        <strong className="pref-etiqueta">
          {ETIQUETA[c]}
          <span className="solo-lector">:</span>
        </strong>{" "}
        <span className="pref-valor">{mayuscula(valorTexto(perfil, c))}</span>
      </span>
      {editando !== c && (
        <button
          type="button"
          className="pref-cambiar"
          onClick={() => abrir(c)}
          aria-label={`Cambiar ${ETIQUETA[c].toLowerCase()}`}
        >
          <span aria-hidden="true">›</span>
        </button>
      )}
      {editando === c && (
        <div className="pref-editor">
          {c === "edad" && (
            <label style={{ display: "block", margin: "8px 0" }}>
              Tu edad
              <input
                style={{ ...campo, display: "block" }}
                inputMode="numeric"
                value={elegido}
                onChange={(ev) => setElegido(ev.target.value)}
              />
            </label>
          )}
          {c === "horario" && (
            <label style={{ display: "block", margin: "8px 0" }}>
              Hora (HH:MM)
              <input
                type="time"
                style={{ ...campo, display: "block" }}
                value={elegido}
                onChange={(ev) => setElegido(ev.target.value)}
              />
            </label>
          )}
          {c === "barraDiscos" && (
            <>
              <label style={{ display: "block", margin: "8px 0" }}>
                Peso de la barra ({perfil.unidades})
                <input
                  style={{ ...campo, display: "block" }}
                  inputMode="decimal"
                  autoComplete="off"
                  value={elegido}
                  onChange={(ev) => setElegido(ev.target.value)}
                />
              </label>
              <fieldset style={{ border: "none", padding: 0, margin: "8px 0" }}>
                <legend>Discos que tenés</legend>
                {DISCOS_POSIBLES[perfil.unidades].map((d) => (
                  <label key={d} style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
                    <input
                      type="checkbox"
                      style={{ width: 24, height: 24 }}
                      checked={multiples.includes(String(d))}
                      onChange={() =>
                        setMultiples((m) =>
                          m.includes(String(d)) ? m.filter((x) => x !== String(d)) : [...m, String(d)],
                        )
                      }
                    />
                    {numeroTexto(d)} {perfil.unidades}
                  </label>
                ))}
              </fieldset>
            </>
          )}
          {c === "condiciones" && (
            <fieldset style={{ border: "none", padding: 0, margin: "8px 0" }}>
              <legend>{ETIQUETA[c]}</legend>
              {CONDICIONES.map((o) => (
                <label key={o.id} style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
                  <input
                    type="checkbox"
                    style={{ width: 24, height: 24 }}
                    checked={multiples.includes(o.id)}
                    onChange={() =>
                      setMultiples((m) => (m.includes(o.id) ? m.filter((x) => x !== o.id) : [...m, o.id]))
                    }
                  />
                  {o.nombre}
                </label>
              ))}
              <p>Sin ninguna marcada, queda "Ninguna".</p>
            </fieldset>
          )}
          {opciones !== null && (
            <fieldset style={{ border: "none", padding: 0, margin: "8px 0" }}>
              <legend>{ETIQUETA[c]}</legend>
              {opciones.map((o) => (
                <label key={o.valor} style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
                  <input
                    type="radio"
                    name={`campo-${c}`}
                    style={{ width: 24, height: 24 }}
                    checked={elegido === o.valor}
                    onChange={() => setElegido(o.valor)}
                  />
                  {o.texto}
                </label>
              ))}
              {c === "objetivo" && esObjetivo(elegido) && <p>{DESCRIPCION_OBJETIVO[elegido]}</p>}
            </fieldset>
          )}
          {c === "minutos" && elegido === PERSONALIZADO && (
            // DES-D4-33: "−", el campo y "+" en una fila pareja, como el aumento de peso de la ficha.
            <div className="paso-equipo-fila minutos-personalizados">
              <button
                type="button"
                style={botonPaso}
                aria-label="Restar 5 minutos"
                onClick={() => setMinutosTexto(String(sumarMinutos(minutosTexto, -1)))}
              >
                −
              </button>
              <input
                ref={refMinutos}
                style={{ ...campo, width: 96 }}
                aria-invalid={error !== null ? true : undefined}
                aria-describedby={error !== null ? ID_ERROR_PREFERENCIA : undefined}
                inputMode="numeric"
                autoComplete="off"
                aria-label="Minutos por sesión"
                value={minutosTexto}
                onChange={(ev) => setMinutosTexto(ev.target.value)}
              />
              <span aria-hidden="true">min</span>
              <button
                type="button"
                style={botonPaso}
                aria-label="Sumar 5 minutos"
                onClick={() => setMinutosTexto(String(sumarMinutos(minutosTexto, 1)))}
              >
                +
              </button>
            </div>
          )}
          {c === "experiencia" && elegido !== "" && (
            <p>
              Para este nivel recomendamos {diasRecomendados(elegido).min} a {diasRecomendados(elegido).max} días por
              semana (podés elegir otra cantidad).
            </p>
          )}
          {(c === "equipo" || c === "zonas") && (
            <fieldset style={{ border: "none", padding: 0, margin: "8px 0" }}>
              <legend>{ETIQUETA[c]}</legend>
              {(c === "equipo" ? OPCIONES_DE_EQUIPO : ZONAS_CARGA).map((o) => (
                <label key={o} style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
                  <input
                    type="checkbox"
                    style={{ width: 24, height: 24 }}
                    checked={multiples.includes(o)}
                    onChange={() => {
                      // Lo que se iba a confirmar ya no es lo marcado: vuelve "Guardar" (TST-F1-131).
                      setConfirmando(null);
                      setMultiples((m) => (m.includes(o) ? m.filter((x) => x !== o) : [...m, o]));
                    }}
                  />
                  {mayuscula(o)}
                </label>
              ))}
              {c === "zonas" && <p>Sin ninguna marcada, queda "Ninguna".</p>}
            </fieldset>
          )}
          {error !== null && confirmando === null && (
            <p role="alert" id={ID_ERROR_PREFERENCIA}>
              <strong>{error}</strong>
            </p>
          )}
          {/* AF-05 (DES-D4-50): una fila de botones con la separación común. */}
          {confirmacionZona ?? (
            <div className="fila-botones">
              <button
                ref={botonGuardar}
                className="primario"
                type="button"
                style={boton}
                disabled={ocupado}
                onClick={guardar}
              >
                Guardar
              </button>
              {c === "horario" && perfil.horaEntrenamiento !== "" && (
                <button
                  type="button"
                  style={boton}
                  disabled={ocupado}
                  onClick={() =>
                    void correr(() => servicios.responder({ campo: "horario", valor: "" }), "Horario quitado.")
                  }
                >
                  Quitar horario
                </button>
              )}
              <button type="button" style={boton} onClick={() => setEditando(null)}>
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}
    </li>
  );

  return (
    <main style={pantalla}>
      <h1>Preferencias</h1>
      {aviso !== null && <p role="status">{aviso}</p>}
      {grupos.map((g) => (
        <section key={g.id} aria-labelledby={`pref-${g.id}`}>
          <h2 id={`pref-${g.id}`}>{g.titulo}</h2>
          <ul className="pref-lista">{g.campos.map(fila)}</ul>
          {g.id === "sobre-mi" && (
            <>
              {faltaEmbarazo && (
                // TASK-F1-15: a la vista, nunca en un plegable. [SUPUESTO] Texto.
                <p>
                  <strong>{TEXTO_FALTA_EMBARAZO}</strong>{" "}
                  <button type="button" style={boton} onClick={() => setReResponder(true)}>
                    Responder el cuestionario de aptitud
                  </button>
                </p>
              )}
              <VistoBueno
                activo={prudente}
                sintomas={sintomas}
                alConfirmar={servicios.confirmarVistoBueno}
                alVolverAResponder={() => setReResponder(true)}
              />
            </>
          )}
        </section>
      ))}
    </main>
  );
}
