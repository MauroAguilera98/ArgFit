// REQ-F1-23 · TST-F1-113 · TASK-F1-17 · DES-F1-11 · TASK-D4-79 · DES-D4-54
// REQ-F9-15 · TST-F9-073 · TASK-D2-10
// REQ-F9-14 · TST-F9-058 · TASK-D2-08
// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · REQ-F9-04 · REQ-F9-05 · TST-F9-001 · TST-F9-002 · TST-F9-003 · TST-F9-004 · TST-F9-005 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TST-F9-012 · TASK-D2-04 · TASK-D2-05 · REQ-F9-08 · REQ-F9-09 · TASK-F9-01 · TASK-F9-02 · REQ-F1-13 · TST-F1-033 · TST-F1-085 · TASK-D4-04 · TASK-D4-54 · TST-F9-024 · TST-F9-025 · TST-F9-026 · TASK-F9-04 · DES-D4-17 · TST-F9-027 · TST-F9-028 · TASK-F9-05 · DES-D4-20 · REQ-F9-11 · TASK-F9-06 · REQ-F9-13 · TST-F9-034 · TST-F9-035 · TST-F9-036 · TASK-F9-08 · DES-D2-09 · TASK-D4-53 · DES-D4-36 · DES-D4-37 · TASK-D4-60 · TASK-D4-74 · REQ-F9-14 · TST-F9-047 · TST-F9-050 · TASK-D2-08
// "Mis datos" (DES-D2-04, DES-D2-06, DES-D4-17): estado del almacenamiento, exportar con su aviso de datos de salud, importar
// con su confirmación y borrar todo, cada sección en una tarjeta. Presenta y pide: las reglas están en `data/`.
// Antes de confirmar la importación muestra qué trae el archivo válido: nombre y cantidades, sin valores (DES-D4-20).
// "Exportar a planilla" (DES-D2-09) abre una ventana con el rango, el dolor opcional y el aviso; la arma `data/planilla`.
import { type ReactNode, useEffect, useRef, useState } from "react";
import { URL_REPORTE, VERSION_APP } from "../../config/version";
import {
  ErrorImportacion,
  type ImportacionPreparada,
  LIMITE_ARCHIVO_BYTES,
  LIMITE_ARCHIVO_MB,
  superaLimite,
  TABLA_DESCONOCIDA,
} from "../../data/importar";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { NOMBRES_TABLAS, type NombreTabla } from "../../domain/tipos";
import { IconoTilde } from "../../ui/Iconos";
import { Ventana } from "../../ui/Ventana";
import { AcercaDe } from "./AcercaDe";
import { BorrarTodo } from "./BorrarTodo";
import { SelectorTema } from "./SelectorTema";

// Los avisos de la pantalla inicial viven aparte para que "Mis datos" se cargue solo al abrirla (PAR-62, DES-D1-06).
export { AvisoPersistencia, RecordatorioExportar } from "./AvisosDatos";

/** Lo que la pantalla le pide a la app. Cada servicio ya sabe de la base, la generación y el reloj. */
export type ServiciosDatos = {
  /**
   * `nombre` es el nombre real del archivo entregado: la confirmación lo muestra solo si `estado` es `hecha` (DES-D4-17).
   * `bytes`, lo que pesa: si pasa el tope de la importación, la confirmación lo avisa (TASK-D2-08).
   */
  exportar: () => Promise<{ estado: "hecha" | "cancelada"; nombre: string; bytes?: number; restaurable?: boolean }>;
  /** Pasos 1 a 4 de la importación; lanza `ErrorImportacion` (con `codigo`, `tabla` y `campo`). */
  /**
   * La planilla de series (REQ-F9-13). `vacia`: no hay series en el rango y no se entregó nada. Fechas `AAAA-MM-DD` o
   * `null` (sin límite). Opcional: sin el servicio, la fila no se muestra.
   */
  exportarPlanilla?: (opciones: {
    desde: string | null;
    hasta: string | null;
    conDolor: boolean;
  }) => Promise<{ estado: "hecha" | "cancelada" | "vacia"; nombre: string | null }>;
  preparar: (texto: string) => ImportacionPreparada;
  importar: (preparada: ImportacionPreparada) => Promise<void>;
  borrar: () => Promise<void>;
};

type Props = {
  /** `true` si el navegador garantiza el almacenamiento, `false` si no, `null` si todavía no se sabe. */
  persistencia: boolean | null;
  servicios: ServiciosDatos;
  /** Hay una sesión en curso en este dispositivo: la confirmación de importar lo avisa. */
  hayEnCurso?: boolean;
  /** Después de importar o borrar: la app recarga para abrir la base nueva. */
  alTerminar: () => void;
  /** Se llega desde el aviso de salud con "Borrar todo": se abre directo el borrado. */
  inicial?: "borrar";
  /** Un aviso propio de la ruta, arriba de las tarjetas: "Mi reloj estaba mal" (REQ-F9-11). */
  aviso?: ReactNode;
  /** "Ver el recorrido" (REQ-F1-23): pide el recorrido de bienvenida y lleva al Plan. Sin él, la tarjeta no se muestra. */
  alVerRecorrido?: () => void;
};

type Pendiente =
  | { tipo: "aviso-exportar" }
  | { tipo: "planilla" }
  | { tipo: "confirmar-importar"; preparada: ImportacionPreparada; nombre: string }
  | { tipo: "borrar" };

/** Un error a la vista. `archivo`: el archivo elegido no se puede importar, y se ofrece elegir otro o cancelar (D75). */
type Fallo = { texto: string; archivo: boolean };

const SIN_VER: Record<string, string> = {
  "ARGFIT-D2-ARCHIVO": "El archivo está incompleto o no es un archivo de ArgFit. No cambiamos tus datos.",
  "ARGFIT-D2-ESQUEMA-NUEVO":
    "El archivo es de una versión más nueva de ArgFit. Actualizá la app y probá de nuevo. No cambiamos tus datos.",
  "ARGFIT-D2-TAMANO": `El archivo es demasiado grande para ser de ArgFit (más de ${LIMITE_ARCHIVO_MB} MB). No cambiamos tus datos.`,
  "ARGFIT-D2-FUTURO":
    "El archivo trae un dato con fecha futura, que no puede ser de tus entrenamientos. No cambiamos tus datos.",
};

/** Género y número de un dato, para que el problema concuerde con él ("una sesión está repetida"). */
export type Concordancia = { genero: "m" | "f"; plural: boolean };
type Dato = Concordancia & { texto: string };
const ms = (texto: string): Dato => ({ texto, genero: "m", plural: false });
const fs = (texto: string): Dato => ({ texto, genero: "f", plural: false });
const mp = (texto: string): Dato => ({ texto, genero: "m", plural: true });
const fp = (texto: string): Dato => ({ texto, genero: "f", plural: true });

/**
 * TASK-D2-08: qué dato es, en palabras de la persona, por tabla y, si hace falta, por campo, con su género y número. Los
 * nombres internos de las tablas y los campos quedan solo en el código para soporte.
 */
const DATO_DE_TABLA: Readonly<Record<string, Dato>> = {
  meta: fs("una preferencia guardada"),
  perfil: fp("tus respuestas del perfil"),
  aptitud: ms("el cuestionario de aptitud"),
  confirmaciones: ms("un cambio de plan que confirmaste"),
  bloqueos: ms("un ejercicio pausado por dolor"),
  ejerciciosPropios: ms("un ejercicio propio"),
  ajustesEjercicio: ms("el equipo de un ejercicio"),
  rutinas: fs("una rutina"),
  versionesRutina: fs("una rutina"),
  plan: ms("tu plan"),
  sesiones: fs("una sesión"),
  series: fs("una serie"),
  tests: ms("un test"),
  misionesDia: fp("las misiones de un día"),
  misiones: fs("una misión"),
  puntajesMedidos: mp("los puntajes"),
  pausas: fs("una pausa"),
};
const DATO_DE_CAMPO: Readonly<Record<string, Dato>> = {
  "ajustesEjercicio.cargaMinima": ms("el peso más liviano de un ejercicio"),
  "ajustesEjercicio.paso": ms("el salto de peso de un ejercicio"),
  "ejerciciosPropios.paso": ms("el salto de peso de un ejercicio propio"),
  "versionesRutina.ejercicios": fp("las series o repeticiones de un ejercicio de una rutina"),
  "versionesRutina.descansoSeg": ms("el descanso de un ejercicio de una rutina"),
  "sesiones.fotoPlan": fp("las series o repeticiones planificadas de una sesión"),
  "sesiones.chequeoZonas": ms("el dolor que marcaste al empezar una sesión"),
  "series.carga": ms("el peso de una serie"),
  "series.reps": fp("las repeticiones de una serie"),
  "series.segundos": mp("los segundos de una serie"),
  "series.rir": fp("las repeticiones en reserva de una serie"),
  "series.dolor": ms("el dolor de una serie"),
  "series.zonaDolor": fs("la zona del dolor de una serie"),
  "tests.pesoCorporal": ms("el peso corporal de un test"),
  // Un respaldo de antes de D146 trae la edad; uno nuevo con la edad, también se rechaza por este dato.
  "perfil.edad": fs("tu edad"),
  "perfil.mayorDeEdad": fs("la marca de mayor de edad de tu perfil"),
  "pausas.motivo": ms("el motivo de una pausa"),
  "perfil.avisoAceptado": ms("el aviso aceptado de tu perfil"),
  "perfil.diasPorSemana": mp("los días por semana de tu perfil"),
  "perfil.minutosPorSesion": mp("los minutos por sesión de tu perfil"),
  "perfil.equipo": ms("el equipo en casa de tu perfil"),
};

/** Las claves con un dato en palabras ("tabla" o "tabla.campo") y su concordancia, para los tests. */
export const CONCORDANCIA_DE_DATO: Readonly<Record<string, Concordancia>> = Object.fromEntries(
  [...Object.entries(DATO_DE_TABLA), ...Object.entries(DATO_DE_CAMPO)].map(([clave, { genero, plural }]) => [
    clave,
    { genero, plural },
  ]),
);

/** El verbo o el participio en el número y el género del dato. */
const verbo = (c: Concordancia, singular: string, plural: string) => (c.plural ? plural : singular);
const participio = (c: Concordancia, raiz: string) => `${raiz}${c.genero === "f" ? "a" : "o"}${c.plural ? "s" : ""}`;

const PROBLEMA: Readonly<Record<string, (c: Concordancia) => string>> = {
  "ARGFIT-D2-RANGO": (c) => `${verbo(c, "tiene", "tienen")} un valor que ArgFit no guarda`,
  "ARGFIT-D2-FORMA": (c) =>
    `${verbo(c, "está", "están")} ${participio(c, "incomplet")} o ${verbo(c, "tiene", "tienen")} un dato de otro tipo`,
  "ARGFIT-D2-DUPLICADO": (c) => `${verbo(c, "está", "están")} ${participio(c, "repetid")}`,
  "ARGFIT-D2-REFERENCIA": (c) => `${verbo(c, "menciona", "mencionan")} algo que no está en el archivo`,
  "ARGFIT-D2-MIGRACION-ARCHIVO": (c) => `no se ${verbo(c, "pudo", "pudieron")} pasar a esta versión de ArgFit`,
};
/** Los códigos que se dicen con el dato y su problema (TST-F9-052). */
export const CODIGOS_CON_DATO: readonly string[] = Object.keys(PROBLEMA);
const NO_RECONOCE = (c: Concordancia) => `${verbo(c, "tiene", "tienen")} un dato que ArgFit no reconoce`;
/** Los códigos cuyo problema es del archivo y no de un dato: se dicen con su propia oración, sin el dato. */
const DEL_ARCHIVO: Readonly<Record<string, string>> = {
  "ARGFIT-D2-EN-CURSO": "El archivo trae más de una sesión en curso.",
};

/** El nombre de un campo en el código para soporte: un identificador corto, nunca texto largo del archivo. */
const CAMPO_ACOTADO = /^[A-Za-z]{1,40}$/;

/**
 * El código para soporte: el del error y, si se sabe, dónde (tabla y campo, sin valores). Solo nombres de la app: una tabla
 * que no es del esquema se dice "tabla desconocida" (sin su nombre, que es texto del archivo) y un campo, solo si es un
 * identificador corto. El código del error, solo si es uno de ArgFit.
 */
export function codigoDeSoporte(e: unknown): string {
  const { codigo, tabla, campo } = e as { codigo?: unknown; tabla?: unknown; campo?: unknown };
  const base = typeof codigo === "string" && /^ARGFIT-[A-Z0-9-]{1,40}$/.test(codigo) ? codigo : "ARGFIT-D2-ARCHIVO";
  if (typeof tabla !== "string") return base;
  if (!(NOMBRES_TABLAS as readonly string[]).includes(tabla)) return `${base} (${TABLA_DESCONOCIDA})`;
  const donde = typeof campo === "string" && CAMPO_ACOTADO.test(campo) ? `${tabla}.${campo}` : tabla;
  return `${base} (${donde})`;
}

/**
 * Qué decirle a la persona cuando el archivo no se puede importar: qué dato, en palabras, y qué le pasa, sin valores ni
 * nombres internos; al final, el código para soporte (TASK-D2-08).
 */
export function mensajeDeImportacion(e: unknown): string {
  const codigo = (e as { codigo?: unknown }).codigo;
  if (typeof codigo === "string" && Object.hasOwn(SIN_VER, codigo)) return SIN_VER[codigo] as string;
  const { tabla, campo } = e as { tabla?: unknown; campo?: unknown };
  // Solo propiedades propias: una tabla del archivo llamada "constructor" no es un dato de la app.
  const de = <T,>(mapa: Readonly<Record<string, T>>, clave: string): T | undefined =>
    Object.hasOwn(mapa, clave) ? mapa[clave] : undefined;
  const dato =
    typeof tabla !== "string"
      ? undefined
      : ((typeof campo === "string" ? de(DATO_DE_CAMPO, `${tabla}.${campo}`) : undefined) ?? de(DATO_DE_TABLA, tabla));
  const problema = (typeof codigo === "string" ? de(PROBLEMA, codigo) : undefined) ?? NO_RECONOCE;
  const delArchivo = typeof codigo === "string" ? de(DEL_ARCHIVO, codigo) : undefined;
  const que =
    delArchivo !== undefined
      ? ` ${delArchivo}`
      : dato === undefined
        ? " Tiene un dato que ArgFit no reconoce."
        : ` ${dato.texto.charAt(0).toUpperCase()}${dato.texto.slice(1)} ${problema(dato)}.`;
  return `El archivo no se puede importar.${que} No cambiamos tus datos. Código para soporte: ${codigoDeSoporte(e)}.`;
}

/** Lo que cuenta la vista previa (DES-D4-20): solo cuántas filas trae cada tabla, nunca qué dicen. */
const CANTIDADES: readonly { tabla: NombreTabla; titulo: string; singular: string; plural: string }[] = [
  { tabla: "rutinas", titulo: "Rutinas", singular: "rutina", plural: "rutinas" },
  { tabla: "sesiones", titulo: "Sesiones", singular: "sesión", plural: "sesiones" },
  { tabla: "series", titulo: "Series", singular: "serie", plural: "series" },
];

/** "1 rutina", "2 rutinas", "0 rutinas": una tabla ausente del archivo cuenta 0. */
const cantidadDe = (preparada: ImportacionPreparada, c: (typeof CANTIDADES)[number]): string => {
  const n = preparada.datos[c.tabla]?.length ?? 0;
  return `${n} ${n === 1 ? c.singular : c.plural}`;
};

const leerTexto = (archivo: File): Promise<string> =>
  typeof archivo.text === "function"
    ? archivo.text()
    : new Promise((ok, mal) => {
        const lector = new FileReader();
        lector.onload = () => ok(String(lector.result ?? ""));
        lector.onerror = () => mal(new Error("ARGFIT-D2-ARCHIVO"));
        lector.readAsText(archivo);
      });

export function MisDatos({
  persistencia,
  servicios,
  hayEnCurso = false,
  alTerminar,
  inicial,
  aviso,
  alVerRecorrido,
}: Props) {
  const [pendiente, setPendiente] = useState<Pendiente | null>(inicial === "borrar" ? { tipo: "borrar" } : null);
  /** Archivo recién exportado (respaldo o planilla): solo se guarda cuando la entrega salió bien. */
  const [exportado, setExportado] = useState<{
    nombre: string;
    planilla: boolean;
    muyGrande?: boolean;
    roto?: boolean;
  } | null>(null);
  /** Lo elegido en la ventana de la planilla y su mensaje (sin series o error), que se muestra dentro de la ventana. */
  const [rango, setRango] = useState({ desde: "", hasta: "", conDolor: false });
  const [avisoPlanilla, setAvisoPlanilla] = useState<string | null>(null);
  /** La planilla se está entregando: "Cancelar" no se puede tocar (DES-D2-09). */
  const [entregando, setEntregando] = useState(false);
  const botonPlanilla = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState<Fallo | null>(null);
  const ocupado = useRef(false);
  /** La importación está en curso: "Cancelar" y el selector no se ofrecen, porque los datos igual se reemplazan. */
  const [importando, setImportando] = useState(false);
  /** Turno de la última lectura de archivo: el resultado de una lectura vieja se descarta si ya se eligió otro. */
  const lectura = useRef(0);
  const entrada = useRef<HTMLInputElement>(null);
  const botonExportar = useRef<HTMLButtonElement>(null);
  const tarjetaExportado = useRef<HTMLElement>(null);
  const vistaPrevia = useRef<HTMLElement>(null);
  const cancelarExportar = useRef<HTMLButtonElement>(null);

  // Al aparecer la confirmación, el foco va a ella: el aviso que la precedía ya no existe y el foco no debe quedar en el body.
  useEffect(() => {
    if (exportado !== null) tarjetaExportado.current?.focus();
  }, [exportado]);

  // Al abrir el aviso de exportar, el foco va a "Cancelar" (AF-06, DES-D4-50).
  useEffect(() => {
    if (pendiente?.tipo === "aviso-exportar") cancelarExportar.current?.focus();
  }, [pendiente]);

  // Lo mismo con la vista previa de un archivo válido: el lector de pantalla la anuncia antes de la confirmación.
  useEffect(() => {
    if (pendiente?.tipo === "confirmar-importar") vistaPrevia.current?.focus();
  }, [pendiente]);

  function abrirAvisoExportar() {
    // Un error de importación abierto no convive con el aviso: serían dos "Cancelar" a la vez.
    setError((previo) => (previo?.archivo === true ? null : previo));
    setPendiente({ tipo: "aviso-exportar" });
  }

  async function exportar() {
    if (ocupado.current) return;
    ocupado.current = true;
    setPendiente(null);
    setError(null);
    setExportado(null);
    try {
      const resultado = await servicios.exportar();
      if (resultado.estado === "hecha")
        setExportado({
          nombre: resultado.nombre,
          planilla: false,
          muyGrande: resultado.bytes !== undefined && superaLimite(resultado.bytes),
          roto: resultado.restaurable === false,
        });
      else botonExportar.current?.focus();
    } catch {
      setError({ texto: "No se pudo exportar. Probá de nuevo.", archivo: false });
      botonExportar.current?.focus();
    } finally {
      ocupado.current = false;
    }
  }

  function abrirPlanilla() {
    setError((previo) => (previo?.archivo === true ? null : previo));
    setExportado(null);
    setAvisoPlanilla(null);
    setRango({ desde: "", hasta: "", conDolor: false });
    setPendiente({ tipo: "planilla" });
  }

  function cerrarPlanilla() {
    setPendiente(null);
    setAvisoPlanilla(null);
    botonPlanilla.current?.focus();
  }

  async function exportarPlanilla() {
    if (ocupado.current || servicios.exportarPlanilla === undefined) return;
    ocupado.current = true;
    setEntregando(true);
    setAvisoPlanilla(null);
    try {
      const r = await servicios.exportarPlanilla({
        desde: rango.desde === "" ? null : rango.desde,
        hasta: rango.hasta === "" ? null : rango.hasta,
        conDolor: rango.conDolor,
      });
      if (r.estado === "vacia") {
        setAvisoPlanilla(
          "No hay series en ese rango de fechas. Probá con otras fechas o dejalas vacías para exportar todo.",
        );
        return;
      }
      cerrarPlanilla();
      if (r.estado === "hecha" && r.nombre !== null) setExportado({ nombre: r.nombre, planilla: true });
    } catch {
      setAvisoPlanilla("No se pudo exportar. Probá de nuevo.");
    } finally {
      ocupado.current = false;
      setEntregando(false);
    }
  }

  async function elegirArchivo(archivo: File | undefined) {
    // Con una importación en curso no se elige otro archivo: el selector está deshabilitado y esto lo asegura.
    if (archivo === undefined || ocupado.current) return;
    const turno = ++lectura.current;
    // Lo del archivo anterior (vista previa, confirmación o error) no convive con la lectura del nuevo.
    setExportado(null);
    setError(null);
    setPendiente(null);
    try {
      // El tamaño se mira antes de leer: un archivo enorme no entra en memoria (DES-D2-04).
      if (archivo.size > LIMITE_ARCHIVO_BYTES) throw new ErrorImportacion("ARGFIT-D2-TAMANO");
      const texto = await leerTexto(archivo);
      if (turno !== lectura.current) return; // ya se eligió otro archivo: este resultado no se muestra
      setPendiente({ tipo: "confirmar-importar", preparada: servicios.preparar(texto), nombre: archivo.name });
    } catch (e) {
      if (turno !== lectura.current) return;
      setPendiente(null);
      setError({ texto: mensajeDeImportacion(e), archivo: true });
    }
  }

  async function importar(preparada: ImportacionPreparada) {
    if (ocupado.current) return;
    ocupado.current = true;
    setImportando(true);
    setError(null);
    try {
      await servicios.importar(preparada);
      alTerminar();
    } catch {
      setError({ texto: `${MENSAJE_ERROR_GUARDAR} No cambiamos tus datos.`, archivo: false });
    } finally {
      ocupado.current = false;
      setImportando(false);
    }
  }

  if (pendiente?.tipo === "borrar") {
    return (
      <BorrarTodo
        alExportar={abrirAvisoExportar}
        alBorrar={async () => {
          await servicios.borrar();
          alTerminar();
        }}
        alCancelar={() => setPendiente(null)}
      />
    );
  }

  return (
    <main className="mis-datos">
      {/* DES-D4-37: el título y, a la derecha, el botón de tema (la tarjeta "Apariencia" se fue). */}
      <div className="ajustes-encabezado">
        <h1>Ajustes</h1>
        <SelectorTema />
      </div>

      {/* DES-D4-36: el grupo "Mis datos" junta el estado del almacenamiento, exportar, importar y borrar. */}
      <section aria-labelledby="grupo-mis-datos" className="mis-datos-grupo">
        <h2 id="grupo-mis-datos">Mis datos</h2>
        {persistencia === true && <p>Tus datos están protegidos en este dispositivo.</p>}
        {persistencia === false && (
          <p role="status">
            Tu navegador puede borrar los datos de ArgFit por su cuenta. Exportá una copia para no perderlos.
          </p>
        )}
        {aviso}
        {exportado !== null && (
          <section
            ref={tarjetaExportado}
            tabIndex={-1}
            role="status"
            className="mis-datos-exportado"
            aria-labelledby="exportado-titulo"
          >
            <span className="mis-datos-tilde">
              <IconoTilde className="mis-datos-tilde-icono" />
            </span>
            <div>
              <h3 id="exportado-titulo">{exportado.planilla ? "Planilla exportada" : "Datos exportados"}</h3>
              <p>
                {exportado.planilla
                  ? "Tus series quedaron guardadas en el archivo "
                  : "Tus datos quedaron guardados en el archivo "}
                <strong className="mis-datos-archivo">{exportado.nombre}</strong>
              </p>
              {exportado.muyGrande === true && (
                <p className="mis-datos-aviso-tamano">
                  Ojo: el archivo pesa más de {LIMITE_ARCHIVO_MB} MB, lo máximo que ArgFit puede importar, así que no
                  vas a poder traerlo de vuelta. Guardalo igual y contanos con "Reportar un problema".
                </p>
              )}
              {exportado.roto === true && exportado.muyGrande !== true && (
                <p className="mis-datos-aviso-tamano">
                  Ojo: revisamos el archivo y ArgFit no lo podría restaurar, porque hay un dato que no reconoce.
                  Guardalo igual, no borres los datos de este dispositivo y contanos con "Reportar un problema".
                </p>
              )}
              <p className="mis-datos-acciones">
                <button
                  type="button"
                  onClick={() => {
                    const planilla = exportado.planilla;
                    setExportado(null);
                    (planilla ? botonPlanilla : botonExportar).current?.focus();
                  }}
                >
                  Volver a Mis datos
                </button>
              </p>
            </div>
          </section>
        )}
        {error !== null && !error.archivo && <p role="alert">{error.texto}</p>}

        <section className="tarjeta mis-datos-tarjeta" aria-labelledby="exportar-titulo">
          <h3 id="exportar-titulo">Exportar</h3>
          <p className="mis-datos-acciones">
            <button ref={botonExportar} type="button" onClick={abrirAvisoExportar}>
              Exportar mis datos
            </button>
          </p>
          {pendiente?.tipo === "aviso-exportar" && (
            <section role="alertdialog" aria-labelledby="aviso-exportar-titulo">
              <h3 id="aviso-exportar-titulo">El archivo tiene datos de salud</h3>
              <p>
                El archivo incluye tu perfil, tus respuestas de aptitud, tus series y el dolor que registraste. Guardalo
                en un lugar seguro.
              </p>
              {/* AF-06 (DES-D4-50): "Cancelar" primero y con el foco al abrir. */}
              <p className="mis-datos-acciones">
                <button
                  ref={cancelarExportar}
                  type="button"
                  onClick={() => {
                    setPendiente(null);
                    botonExportar.current?.focus();
                  }}
                >
                  Cancelar
                </button>
                <button type="button" onClick={() => void exportar()}>
                  Exportar
                </button>
              </p>
            </section>
          )}
          {servicios.exportarPlanilla !== undefined && (
            <div className="mis-datos-planilla">
              <p>
                Tus series en un archivo para abrir en una planilla de cálculo. No sirve para pasar tus datos a otro
                dispositivo: para eso usá "Exportar mis datos".
              </p>
              <p className="mis-datos-acciones">
                <button ref={botonPlanilla} type="button" onClick={abrirPlanilla}>
                  Exportar a planilla
                </button>
              </p>
              {pendiente?.tipo === "planilla" && (
                <Ventana idTitulo="planilla-titulo">
                  <h2 id="planilla-titulo">Exportar a planilla</h2>
                  <p>Elegí las fechas. Si las dejás vacías, va todo.</p>
                  <p className="mis-datos-acciones">
                    <label className="mis-datos-campo">
                      Desde
                      <input
                        type="date"
                        value={rango.desde}
                        onChange={(e) => setRango((r) => ({ ...r, desde: e.target.value }))}
                      />
                    </label>
                    <label className="mis-datos-campo">
                      Hasta
                      <input
                        type="date"
                        value={rango.hasta}
                        onChange={(e) => setRango((r) => ({ ...r, hasta: e.target.value }))}
                      />
                    </label>
                  </p>
                  <p>
                    <label>
                      <input
                        type="checkbox"
                        checked={rango.conDolor}
                        onChange={(e) => setRango((r) => ({ ...r, conDolor: e.target.checked }))}
                      />
                      Sumar el dolor que marqué
                    </label>
                  </p>
                  <p>
                    <strong>El archivo tiene datos de salud.</strong> Incluye tus series
                    {rango.conDolor ? " y el dolor que registraste" : ""}. Guardalo en un lugar seguro.
                  </p>
                  {avisoPlanilla !== null && <p role="alert">{avisoPlanilla}</p>}
                  <p className="mis-datos-acciones">
                    <button type="button" disabled={entregando} onClick={() => void exportarPlanilla()}>
                      Exportar
                    </button>
                    <button type="button" disabled={entregando} onClick={cerrarPlanilla}>
                      Cancelar
                    </button>
                  </p>
                </Ventana>
              )}
            </div>
          )}
        </section>

        <section className="tarjeta mis-datos-tarjeta" aria-labelledby="importar-titulo-seccion">
          <h3 id="importar-titulo-seccion">Importar</h3>
          <p>Traé tus datos desde un archivo exportado de ArgFit. Reemplaza los que tenés ahora.</p>
          <p>
            {/* DES-D4-43: el input va oculto a la vista pero enfocable y con su nombre; el botón "Elegir archivo" lo dibuja. */}
            <label className="mis-datos-selector">
              <span id="importar-archivo-etiqueta" className="solo-lector">
                Importar un archivo de ArgFit
              </span>
              <input
                ref={entrada}
                type="file"
                className="solo-lector"
                aria-labelledby="importar-archivo-etiqueta"
                accept=".json,application/json"
                disabled={importando}
                onChange={(e) => {
                  void elegirArchivo(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <span className="mis-datos-selector-boton" aria-hidden="true">
                Elegir archivo
              </span>
            </label>
          </p>
          {error?.archivo === true && (
            <div className="mis-datos-error">
              <p role="alert">{error.texto}</p>
              <p className="mis-datos-acciones">
                <button type="button" onClick={() => entrada.current?.click()}>
                  Elegir otro archivo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    entrada.current?.focus();
                  }}
                >
                  Cancelar
                </button>
              </p>
            </div>
          )}
          {pendiente?.tipo === "confirmar-importar" && (
            <section
              ref={vistaPrevia}
              tabIndex={-1}
              role="status"
              className="mis-datos-vista-previa"
              aria-labelledby="vista-previa-titulo"
            >
              <span className="mis-datos-tilde">
                <IconoTilde className="mis-datos-tilde-icono" />
              </span>
              <div>
                <h3 id="vista-previa-titulo" className="mis-datos-vista-previa-titulo">
                  Archivo ArgFit válido
                </h3>
                <p>
                  <strong className="mis-datos-archivo">{pendiente.nombre}</strong>
                </p>
                <dl className="mis-datos-cantidades">
                  {CANTIDADES.map((c) => (
                    <div key={c.tabla}>
                      <dt>{c.titulo}</dt>
                      <dd>{cantidadDe(pendiente.preparada, c)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          )}
          {pendiente?.tipo === "confirmar-importar" && (
            <section role="alertdialog" aria-labelledby="importar-titulo">
              <h3 id="importar-titulo">Esto reemplaza todos tus datos</h3>
              <p>Vas a reemplazar todos tus datos actuales por los del archivo. No se puede deshacer.</p>
              {(hayEnCurso || pendiente.preparada.hayEnCurso) && (
                <p>
                  {hayEnCurso ? "Hay una sesión en curso en este dispositivo: se va a perder. " : ""}
                  {pendiente.preparada.hayEnCurso ? "El archivo trae una sesión en curso." : ""}
                </p>
              )}
              {/* "Cancelar" primero (DES-D4-50); el foco sigue en la vista previa (DES-D4-20). */}
              <p className="mis-datos-acciones">
                <button
                  type="button"
                  disabled={importando}
                  onClick={() => {
                    // Cierra la vista previa y la confirmación juntas; el foco vuelve al selector (DES-D4-20).
                    setPendiente(null);
                    entrada.current?.focus();
                  }}
                >
                  Cancelar
                </button>
                <button type="button" onClick={() => void importar(pendiente.preparada)}>
                  Reemplazar mis datos
                </button>
              </p>
            </section>
          )}
        </section>

        {/* DES-D4-54: sin título "Borrar todo" encima del botón que dice lo mismo. */}
        <section className="tarjeta mis-datos-tarjeta mis-datos-peligro" aria-label="Borrar todo">
          <p>Elimina todos tus datos de este dispositivo. No se puede deshacer.</p>
          <p className="mis-datos-acciones">
            <button className="peligro" type="button" onClick={() => setPendiente({ tipo: "borrar" })}>
              Borrar todo
            </button>
          </p>
        </section>
      </section>

      {alVerRecorrido !== undefined && (
        <section aria-labelledby="recorrido-ajustes" className="tarjeta mis-datos-tarjeta">
          <h2 id="recorrido-ajustes">Recorrido</h2>
          <p>Mirá de nuevo lo básico de la app, paso a paso, sobre tu plan.</p>
          <p className="mis-datos-acciones">
            <button type="button" onClick={alVerRecorrido}>
              Ver el recorrido
            </button>
          </p>
        </section>
      )}

      <div className="tarjeta mis-datos-tarjeta">
        <AcercaDe version={VERSION_APP} urlReporte={URL_REPORTE} />
      </div>
    </main>
  );
}
