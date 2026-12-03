// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · REQ-F9-04 · REQ-F9-05 · TST-F9-001 · TST-F9-002 · TST-F9-003 · TST-F9-004 · TST-F9-005 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TST-F9-012 · TASK-D2-04 · TASK-D2-05 · REQ-F9-08 · REQ-F9-09 · TASK-F9-01 · TASK-F9-02 · REQ-F1-13 · TST-F1-033 · TASK-D4-04
// "Mis datos" (DES-D2-04, DES-D2-06): estado del almacenamiento, exportar con su aviso de datos de salud, importar con su
// confirmación y borrar todo. Presenta y pide: las reglas están en `data/`.
import { useRef, useState } from "react";
import { URL_REPORTE, VERSION_APP } from "../../app/version";
import { ErrorImportacion, type ImportacionPreparada, LIMITE_ARCHIVO_BYTES } from "../../data/importar";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { boton, pantalla } from "../estilos";
import { AcercaDe } from "./AcercaDe";
import { BorrarTodo } from "./BorrarTodo";
import { SelectorTema } from "./SelectorTema";

/** Lo que la pantalla le pide a la app. Cada servicio ya sabe de la base, la generación y el reloj. */
export type ServiciosDatos = {
  exportar: () => Promise<"hecha" | "cancelada">;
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
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ocupado = useRef(false);

  async function exportar() {
    if (ocupado.current) return;
    ocupado.current = true;
    setPendiente(null);
    setError(null);
    try {
      if ((await servicios.exportar()) === "hecha") setMensaje("Listo: tus datos quedaron guardados en el archivo.");
    } catch {
      setError("No se pudo exportar. Probá de nuevo.");
    } finally {
      ocupado.current = false;
    }
  }

  async function elegirArchivo(archivo: File | undefined) {
    if (archivo === undefined) return;
    setMensaje(null);
    setError(null);
    try {
      // El tamaño se mira antes de leer: un archivo enorme no entra en memoria (DES-D2-04).
      if (archivo.size > LIMITE_ARCHIVO_BYTES) throw new ErrorImportacion("ARGFIT-D2-TAMANO");
      setPendiente({ tipo: "confirmar-importar", preparada: servicios.preparar(await leerTexto(archivo)) });
    } catch (e) {
      setError(mensajeDeImportacion(e));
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
      setError(`${MENSAJE_ERROR_GUARDAR} No cambiamos tus datos.`);
    } finally {
      ocupado.current = false;
    }
  }

  if (pendiente?.tipo === "borrar") {
    return (
      <BorrarTodo
        alExportar={() => setPendiente({ tipo: "aviso-exportar" })}
        alBorrar={async () => {
          await servicios.borrar();
          alTerminar();
        }}
        alCancelar={() => setPendiente(null)}
      />
    );
  }

  return (
    <main style={pantalla}>
      <h1>Mis datos</h1>
      {persistencia === true && <p>Tus datos están protegidos en este dispositivo.</p>}
      {persistencia === false && (
        <p role="status">
          Tu navegador puede borrar los datos de ArgFit por su cuenta. Exportá una copia para no perderlos.
        </p>
      )}
      {mensaje !== null && <p role="status">{mensaje}</p>}
      {error !== null && <p role="alert">{error}</p>}

      <h2>Exportar</h2>
      <p>Guardá todos tus datos en un archivo.</p>
      <p>
        <button type="button" style={boton} onClick={() => setPendiente({ tipo: "aviso-exportar" })}>
          Exportar mis datos
        </button>
      </p>
      {pendiente?.tipo === "aviso-exportar" && (
        <section
          role="alertdialog"
          aria-labelledby="aviso-exportar-titulo"
          style={{ border: "1px solid", padding: 16 }}
        >
          <h3 id="aviso-exportar-titulo">El archivo tiene datos de salud</h3>
          <p>
            El archivo incluye tu perfil, tus respuestas de aptitud, tus series y el dolor que registraste. Guardalo en
            un lugar seguro.
          </p>
          <p>
            <button type="button" style={boton} onClick={() => void exportar()}>
              Exportar
            </button>{" "}
            <button type="button" style={boton} onClick={() => setPendiente(null)}>
              Cancelar
            </button>
          </p>
        </section>
      )}

      <h2>Importar</h2>
      <p>
        <label>
          Importar un archivo de ArgFit
          <br />
          <input
            type="file"
            accept=".json,application/json"
            style={{ minHeight: 44, fontSize: 16 }}
            onChange={(e) => {
              void elegirArchivo(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </p>
      {pendiente?.tipo === "confirmar-importar" && (
        <section role="alertdialog" aria-labelledby="importar-titulo" style={{ border: "1px solid", padding: 16 }}>
          <h3 id="importar-titulo">Esto reemplaza todos tus datos</h3>
          <p>Vas a reemplazar todos tus datos actuales por los del archivo. No se puede deshacer.</p>
          {(hayEnCurso || pendiente.preparada.hayEnCurso) && (
            <p>
              {hayEnCurso ? "Hay una sesión en curso en este dispositivo: se va a perder. " : ""}
              {pendiente.preparada.hayEnCurso ? "El archivo trae una sesión en curso." : ""}
            </p>
          )}
          <p>
            <button type="button" style={boton} onClick={() => void importar(pendiente.preparada)}>
              Reemplazar mis datos
            </button>{" "}
            <button type="button" style={boton} onClick={() => setPendiente(null)}>
              Cancelar
            </button>
          </p>
        </section>
      )}

      <h2>Borrar todo</h2>
      <p>
        <button className="peligro" type="button" style={boton} onClick={() => setPendiente({ tipo: "borrar" })}>
          Borrar todo
        </button>
      </p>

      <h2>Apariencia</h2>
      <SelectorTema />
      <AcercaDe version={VERSION_APP} urlReporte={URL_REPORTE} />
    </main>
  );
}

/** Recordatorio de exportar (REQ-F9-05): se descarta con 1 toque. */
export function RecordatorioExportar({ alExportar, alDescartar }: { alExportar: () => void; alDescartar: () => void }) {
  return (
    <section role="status" style={{ padding: 16 }}>
      <p>Hace tiempo que no exportás tus datos. Una copia te cuida si cambiás de celular o se borra el navegador.</p>
      <p>
        <button type="button" style={boton} onClick={alExportar}>
          Exportar ahora
        </button>{" "}
        <button type="button" style={boton} onClick={alDescartar}>
          Descartar
        </button>
      </p>
    </section>
  );
}

/** Aviso de que el navegador no garantiza el almacenamiento (REQ-F9-04): una vez en el inicio, con acceso a exportar. */
export function AvisoPersistencia({ alExportar, alEntendido }: { alExportar: () => void; alEntendido: () => void }) {
  return (
    <section role="status" style={{ padding: 16 }}>
      <p>Tu navegador puede borrar los datos de ArgFit por su cuenta. Exportá una copia para no perderlos.</p>
      <p>
        <button type="button" style={boton} onClick={alExportar}>
          Exportar mis datos
        </button>{" "}
        <button type="button" style={boton} onClick={alEntendido}>
          Entendido
        </button>
      </p>
    </section>
  );
}
