// REQ-F4-23 · TST-F4-151 · TST-F4-152 · DES-F4-07 · TASK-D4-78 · REQ-F4-22 · REQ-F4-34 · REQ-F2-03 · TST-F2-028 · TASK-D4-73
// Una fila de ejercicio del creador de rutinas (DES-F4-07), sacada de `RutinaPropia.tsx`: imagen, "Cambiar ejercicio",
// avisos de lugar y de carga alta, los cuatro valores y las acciones. Hallazgo A14: cada error va junto a su campo y
// atado a él; solo el campo que está mal queda inválido (REQ-F4-23).

import { ejercicioPorId } from "../../../catalogo/biblioteca";
import { medidaDe } from "../../../catalogo/medida";
import { EJERCICIO_PROPIO } from "../../../domain/creadorRutina";
import { type CampoEjercicio, campoConError } from "../../../domain/rutinaPropia";
import type { EjercicioDeRutina, ModoEjercicio } from "../../../domain/tipos";
import { IconoAtencion, IconoFlechaAbajo, IconoFlechaArriba, IconoTacho } from "../../../ui/Iconos";
import { MarcaNivel } from "../../../ui/MarcaNivel";
import { ImagenEjercicio } from "../ImagenEjercicio";

/** El id de cada uno de los cuatro campos: "Series" conserva el de siempre (`idCampo.ejercicio`). */
export const idValor = (idFila: string, campo: CampoEjercicio): string =>
  campo === "series" ? idFila : `${idFila}-${campo}`;

/** D76: la marca de nivel de una alternativa de la biblioteca; un ejercicio propio no tiene nivel y va sin marca. */
function MarcaDeAlternativa({ id, experiencia }: { id: string; experiencia: string }) {
  const ficha = ejercicioPorId(id);
  if (ficha === undefined) return null;
  return (
    <>
      {" "}
      <MarcaNivel experiencia={experiencia} nivel={ficha.nivel} />
    </>
  );
}

type Props = {
  /** `idCampo.ejercicio(dia, posicion)`: el id de "Series" y la raíz de los demás ids de la fila. */
  idFila: string;
  ejercicio: EjercicioDeRutina;
  nombre: string;
  modo: ModoEjercicio;
  /** "Movilidad · Cadera", el grupo principal o "Ejercicio propio". */
  grupo: string;
  imagenAbierta: boolean;
  alAlternarImagen: () => void;
  /** Lo que ofrece "Cambiar ejercicio" con el lugar y el equipo elegidos (el actual se suma si no está). */
  opciones: readonly { id: string; nombre: string }[];
  /** Texto de "No se puede hacer …" si el ejercicio no va con el lugar elegido; si no, `null`. */
  fueraDeLugar: string | null;
  marca: { zonas: readonly string[]; alternativa: string | null } | undefined;
  nombreDe: (id: string) => string;
  experiencia: string;
  /** El motivo que frena esta fila al guardar o al cambiarla (bloqueo por dolor); va junto al ejercicio (REQ-F4-23). */
  aviso: string | null;
  esPrimero: boolean;
  esUltimo: boolean;
  alReemplazar: (id: string) => void;
  alCambiarValor: (campo: CampoEjercicio, valor: string) => void;
  alSubir: () => void;
  alBajar: () => void;
  alQuitar: () => void;
};

export function FilaEjercicio(p: Props) {
  const { ejercicio: e, idFila, modo } = p;
  const error = campoConError(e, modo);
  const idError = `${idFila}-error`;
  const idAviso = `${idFila}-aviso`;
  const medida = medidaDe(e.ejercicioId);
  const unidad =
    medida === "minutos" ? "Minutos" : modo === "segundos" ? "Segundos" : medida === "pasos" ? "Pasos" : "Reps";
  // El acondicionamiento se escribe en minutos y se guarda en segundos (D154).
  const factor = (k: string) => (medida === "minutos" && (k === "repsMin" || k === "repsMax") ? 60 : 1);
  const campos = [
    ["series", "Series"],
    ["repsMin", `${unidad} mín.`],
    ["repsMax", `${unidad} máx.`],
    ["descansoSeg", "Descanso (s)"],
  ] as const;
  return (
    <li className="creador-ejercicio">
      <ImagenEjercicio
        id={e.ejercicioId}
        nombre={p.nombre}
        abierta={p.imagenAbierta}
        alAlternar={p.alAlternarImagen}
        lateral={<span className="creador-ejercicio-grupo">{p.grupo}</span>}
      />
      <details className="creador-cambiar">
        <summary className="desplegable">Cambiar ejercicio</summary>
        <label>
          Ejercicio{" "}
          <select
            value={e.ejercicioId}
            aria-describedby={p.aviso === null ? undefined : idAviso}
            onChange={(ev) => p.alReemplazar(ev.target.value)}
          >
            {!p.opciones.some((o) => o.id === e.ejercicioId) && <option value={e.ejercicioId}>{p.nombre}</option>}
            {p.opciones.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nombre}
              </option>
            ))}
          </select>
        </label>
      </details>
      {p.aviso !== null && (
        // Hallazgo A14: el bloqueo por dolor que frena el guardado se dice en la fila del ejercicio, con el foco acá.
        <p id={idAviso} tabIndex={-1} role="alert" className="creador-error">
          <strong>{p.aviso}</strong>
        </p>
      )}
      {p.fueraDeLugar !== null && (
        <p className="creador-nota creador-fuera-de-lugar">
          <IconoAtencion className="icono-atencion" /> {p.fueraDeLugar}
        </p>
      )}
      {p.marca !== undefined && (
        <p role="note">
          <strong>Carga alta para {p.marca.zonas.join(", ")}.</strong>{" "}
          {p.marca.alternativa === null ? (
            "No hay una alternativa disponible."
          ) : (
            <>
              {`Alternativa sugerida: ${p.nombreDe(p.marca.alternativa)}.`}
              <MarcaDeAlternativa id={p.marca.alternativa} experiencia={p.experiencia} />
            </>
          )}
        </p>
      )}
      {/* Los cuatro campos de cada fila se llaman igual: el grupo les da el nombre del ejercicio como contexto. */}
      {/* biome-ignore lint/a11y/useSemanticElements: un fieldset trae borde y relleno propios; el grupo solo nombra los campos. */}
      <div className="creador-valores" role="group" aria-label={`Valores de ${p.nombre}`}>
        {campos.map(([k, etiqueta]) => {
          const mal = error?.campo === k;
          return (
            <label key={k}>
              {etiqueta}
              <input
                className="campo-ancho"
                id={idValor(idFila, k)}
                type="text"
                inputMode="numeric"
                aria-invalid={mal}
                aria-describedby={mal ? idError : undefined}
                value={e[k] / factor(k)}
                onChange={(ev) => {
                  // Un campo de texto admite letras: lo que no es un número no cambia el valor.
                  if (ev.target.value !== "" && Number.isNaN(Number(ev.target.value))) return;
                  p.alCambiarValor(k, factor(k) === 1 ? ev.target.value : String(Number(ev.target.value) * factor(k)));
                }}
              />
            </label>
          );
        })}
      </div>
      {error !== null && (
        <p id={idError} role="alert" className="creador-error">
          <strong>{error.motivo}</strong>
        </p>
      )}
      <div className="creador-ejercicio-acciones">
        <button
          type="button"
          className="creador-icono"
          aria-label={`Subir ${p.nombre}`}
          disabled={p.esPrimero}
          onClick={p.alSubir}
        >
          <IconoFlechaArriba />
        </button>
        <button
          type="button"
          className="creador-icono"
          aria-label={`Bajar ${p.nombre}`}
          disabled={p.esUltimo}
          onClick={p.alBajar}
        >
          <IconoFlechaAbajo />
        </button>
        <button type="button" className="peligro creador-icono" aria-label={`Quitar ${p.nombre}`} onClick={p.alQuitar}>
          <IconoTacho />
        </button>
      </div>
    </li>
  );
}

/** El texto del grupo de la fila, como antes: parte del cuerpo de movilidad o postura, grupo principal o propio. */
export function grupoDeFila(
  ficha: { tipo: string } | undefined,
  parte: string | null,
  grupo: { principal: string } | null,
): string {
  if (parte !== null) return `${ficha?.tipo === "postura" ? "Postura" : "Movilidad"} · ${parte}`;
  return grupo === null ? EJERCICIO_PROPIO : grupo.principal;
}
