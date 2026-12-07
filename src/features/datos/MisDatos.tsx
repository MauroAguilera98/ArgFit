// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · REQ-F9-04 · REQ-F9-05 · TST-F9-001 · TST-F9-002 · TST-F9-003 · TST-F9-004 · TST-F9-005 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TST-F9-012 · TASK-D2-04 · TASK-D2-05 · REQ-F9-08 · REQ-F9-09 · TASK-F9-01 · TASK-F9-02 · REQ-F1-13 · TST-F1-033 · TASK-D4-04 · TST-F9-024 · TST-F9-025 · TST-F9-026 · TASK-F9-04 · DES-D4-17
// "Mis datos" (DES-D2-04, DES-D2-06, DES-D4-17): estado del almacenamiento, exportar con su aviso de datos de salud, importar
// con su confirmación y borrar todo, cada sección en una tarjeta. Presenta y pide: las reglas están en `data/`.
import { useEffect, useRef, useState } from "react";
import { URL_REPORTE, VERSION_APP } from "../../app/version";
import { ErrorImportacion, type ImportacionPreparada, LIMITE_ARCHIVO_BYTES } from "../../data/importar";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { IconoTilde } from "../../ui/Iconos";
import { AcercaDe } from "./AcercaDe";
import { BorrarTodo } from "./BorrarTodo";
import { SelectorTema } from "./SelectorTema";

// Los avisos de la pantalla inicial viven aparte para que "Mis datos" se cargue solo al abrirla (PAR-62, DES-D1-06).
export { AvisoPersistencia, RecordatorioExportar } from "./AvisosDatos";

/** Lo que la pantalla le pide a la app. Cada servicio ya sabe de la base, la generación y el reloj. */
export type ServiciosDatos = {
  /** `nombre` es el nombre real del archivo entregado: la confirmación lo muestra solo si `estado` es `hecha` (DES-D4-17). */
  exportar: () => Promise<{ estado: "hecha" | "cancelada"; nombre: string }>;
  /** Pasos 1 a 4 de la importación; lanza `ErrorImportacion` (con `codigo`, `tabla` y `campo`). */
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
};

type Pendiente =
  | { tipo: "aviso-exportar" }
  | { tipo: "confirmar-importar"; preparada: ImportacionPreparada }
  | { tipo: "borrar" };

/** Un error a la vista. `archivo`: el archivo elegido no se puede importar, y se ofrece elegir otro o cancelar (D75). */
type Fallo = { texto: string; archivo: boolean };

const SIN_VER: Record<string, string> = {
  "ARGFIT-D2-ARCHIVO": "El archivo está incompleto o no es un archivo de ArgFit. No cambiamos tus datos.",
  "ARGFIT-D2-ESQUEMA-NUEVO":
    "El archivo es de una versión más nueva de ArgFit. Actualizá la app y probá de nuevo. No cambiamos tus datos.",
  "ARGFIT-D2-TAMANO": "El archivo es demasiado grande para ser de ArgFit (más de 10 MB). No cambiamos tus datos.",
  "ARGFIT-D2-FUTURO":
    "El archivo trae un dato con fecha futura, que no puede ser de tus entrenamientos. No cambiamos tus datos.",
};

/** Qué decirle a la persona cuando el archivo no se puede importar (sin valores: solo qué dato y dónde). */
export function mensajeDeImportacion(e: unknown): string {
  const codigo = (e as { codigo?: unknown }).codigo;
  if (typeof codigo === "string" && SIN_VER[codigo] !== undefined) return SIN_VER[codigo];
  const donde = e as { tabla?: string; campo?: string };
  const lugar =
    donde.tabla !== undefined
      ? ` Revisá "${donde.tabla}"${donde.campo !== undefined ? `, campo "${donde.campo}"` : ""}.`
      : "";
  return `El archivo no se puede importar.${lugar} No cambiamos tus datos.`;
}

const leerTexto = (archivo: File): Promise<string> =>
  typeof archivo.text === "function"
    ? archivo.text()
    : new Promise((ok, mal) => {
        const lector = new FileReader();
        lector.onload = () => ok(String(lector.result ?? ""));
        lector.onerror = () => mal(new Error("ARGFIT-D2-ARCHIVO"));
        lector.readAsText(archivo);
      });

export function MisDatos({ persistencia, servicios, hayEnCurso = false, alTerminar, inicial }: Props) {
  const [pendiente, setPendiente] = useState<Pendiente | null>(inicial === "borrar" ? { tipo: "borrar" } : null);
  /** Nombre del archivo recién exportado: solo se guarda cuando la entrega salió bien. */
  const [exportado, setExportado] = useState<string | null>(null);
  const [error, setError] = useState<Fallo | null>(null);
  const ocupado = useRef(false);
  const entrada = useRef<HTMLInputElement>(null);
  const botonExportar = useRef<HTMLButtonElement>(null);
  const tarjetaExportado = useRef<HTMLElement>(null);

  // Al aparecer la confirmación, el foco va a ella: el aviso que la precedía ya no existe y el foco no debe quedar en el body.
  useEffect(() => {
    if (exportado !== null) tarjetaExportado.current?.focus();
  }, [exportado]);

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
      if (resultado.estado === "hecha") setExportado(resultado.nombre);
      else botonExportar.current?.focus();
    } catch {
      setError({ texto: "No se pudo exportar. Probá de nuevo.", archivo: false });
      botonExportar.current?.focus();
    } finally {
      ocupado.current = false;
    }
  }

  async function elegirArchivo(archivo: File | undefined) {
    if (archivo === undefined) return;
    setExportado(null);
    setError(null);
    try {
      // El tamaño se mira antes de leer: un archivo enorme no entra en memoria (DES-D2-04).
      if (archivo.size > LIMITE_ARCHIVO_BYTES) throw new ErrorImportacion("ARGFIT-D2-TAMANO");
      setPendiente({ tipo: "confirmar-importar", preparada: servicios.preparar(await leerTexto(archivo)) });
    } catch (e) {
      // Si había una confirmación de otro archivo válido, no queda abierta junto al error.
      setPendiente(null);
      setError({ texto: mensajeDeImportacion(e), archivo: true });
    }
  }

  async function importar(preparada: ImportacionPreparada) {
    if (ocupado.current) return;
    ocupado.current = true;
    setError(null);
    try {
      await servicios.importar(preparada);
      alTerminar();
    } catch {
      setError({ texto: `${MENSAJE_ERROR_GUARDAR} No cambiamos tus datos.`, archivo: false });
    } finally {
      ocupado.current = false;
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
      <h1>Mis datos</h1>
      {persistencia === true && <p>Tus datos están protegidos en este dispositivo.</p>}
      {persistencia === false && (
        <p role="status">
          Tu navegador puede borrar los datos de ArgFit por su cuenta. Exportá una copia para no perderlos.
        </p>
      )}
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
            <h2 id="exportado-titulo">Datos exportados</h2>
            <p>
              Tus datos quedaron guardados en el archivo <strong className="mis-datos-archivo">{exportado}</strong>
            </p>
            <p className="mis-datos-acciones">
              <button
                type="button"
                onClick={() => {
                  setExportado(null);
                  botonExportar.current?.focus();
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
        <h2 id="exportar-titulo">Exportar</h2>
        <p>Guardá todos tus datos en un archivo.</p>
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
            <p className="mis-datos-acciones">
              <button type="button" onClick={() => void exportar()}>
                Exportar
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendiente(null);
                  botonExportar.current?.focus();
                }}
              >
                Cancelar
              </button>
            </p>
          </section>
        )}
      </section>

      <section className="tarjeta mis-datos-tarjeta" aria-labelledby="importar-titulo-seccion">
        <h2 id="importar-titulo-seccion">Importar</h2>
        <p>Traé tus datos desde un archivo exportado de ArgFit. Reemplaza los que tenés ahora.</p>
        <p>
          <label className="mis-datos-campo">
            Importar un archivo de ArgFit
            <input
              ref={entrada}
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                void elegirArchivo(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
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
          <section role="alertdialog" aria-labelledby="importar-titulo">
            <h3 id="importar-titulo">Esto reemplaza todos tus datos</h3>
            <p>Vas a reemplazar todos tus datos actuales por los del archivo. No se puede deshacer.</p>
            {(hayEnCurso || pendiente.preparada.hayEnCurso) && (
              <p>
                {hayEnCurso ? "Hay una sesión en curso en este dispositivo: se va a perder. " : ""}
                {pendiente.preparada.hayEnCurso ? "El archivo trae una sesión en curso." : ""}
              </p>
            )}
            <p className="mis-datos-acciones">
              <button type="button" onClick={() => void importar(pendiente.preparada)}>
                Reemplazar mis datos
              </button>
              <button type="button" onClick={() => setPendiente(null)}>
                Cancelar
              </button>
            </p>
          </section>
        )}
      </section>

      <section className="tarjeta mis-datos-tarjeta mis-datos-peligro" aria-labelledby="borrar-titulo-seccion">
        <h2 id="borrar-titulo-seccion">Borrar todo</h2>
        <p>Elimina todos tus datos de este dispositivo. No se puede deshacer.</p>
        <p className="mis-datos-acciones">
          <button className="peligro" type="button" onClick={() => setPendiente({ tipo: "borrar" })}>
            Borrar todo
          </button>
        </p>
      </section>

      <section className="tarjeta mis-datos-tarjeta" aria-labelledby="apariencia-titulo">
        <h2 id="apariencia-titulo">Apariencia</h2>
        <p>Elegí si la app se ve clara, oscura o como el celular.</p>
        <SelectorTema />
      </section>

      <div className="tarjeta mis-datos-tarjeta">
        <AcercaDe version={VERSION_APP} urlReporte={URL_REPORTE} />
      </div>
    </main>
  );
}
