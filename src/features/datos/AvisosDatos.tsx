// REQ-F1-10 · TST-F1-069 · TASK-D4-46 · TASK-D4-53 · TST-F9-037 · TST-F9-038 · DES-D4-36
// REQ-F9-04 · REQ-F9-05 · TST-F9-009 · TST-F9-010 · TST-F9-011 · TST-F9-012 · TASK-D2-05 · TASK-D1-01
import { boton } from "../estilos";

/** Recordatorio de exportar (REQ-F9-05): se descarta con 1 toque. */
export function RecordatorioExportar({ alExportar, alDescartar }: { alExportar: () => void; alDescartar: () => void }) {
  return (
    <section role="status" style={{ padding: 16 }}>
      <p>Hace tiempo que no exportás tus datos. Una copia te cuida si cambiás de celular o se borra el navegador.</p>
      <p className="fila-botones">
        <button type="button" style={boton} onClick={alExportar}>
          Exportar ahora
        </button>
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
      <p className="fila-botones">
        <button type="button" style={boton} onClick={alExportar}>
          Exportar mis datos
        </button>
        <button type="button" style={boton} onClick={alEntendido}>
          Entendido
        </button>
      </p>
    </section>
  );
}

/** Un solo aviso cuando coinciden el recordatorio de exportar y el del almacenamiento (REQ-F9-05, DES-D4-36). */
export function AvisoDeCopia({ alExportar, alDescartar }: { alExportar: () => void; alDescartar: () => void }) {
  return (
    <section role="status" style={{ padding: 16 }}>
      <p>
        Hace tiempo que no exportás tus datos, y tu navegador puede borrarlos por su cuenta. Exportá una copia para no
        perderlos.
      </p>
      <p className="fila-botones">
        <button type="button" style={boton} onClick={alExportar}>
          Exportar mis datos
        </button>
        <button type="button" style={boton} onClick={alDescartar}>
          Descartar
        </button>
      </p>
    </section>
  );
}
