// REQ-F4-22 · TST-F4-060 · TST-F4-061 · TASK-F4-10
// Panel de ejercicios del creador (DES-F4-07): biblioteca y propios con búsqueda por nombre, grupo muscular y tipo, y un
// "Añadir" por resultado que suma sin cerrar el panel. En móvil es una hoja que sube desde abajo; en ≥ 960 px, una columna.
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { EJERCICIO_PROPIO, GRUPOS, type Grupo, gruposDeEjercicio } from "../../domain/gruposMusculares";
import { marcasDeRutina } from "../../domain/rutinaPropia";
import type { Confirmacion, EjercicioPropio } from "../../domain/tipos";
import { buscar, crearIndice, propioComoFicha } from "../biblioteca/buscar";

export const MS_ANADIDO = 1500;
const TIPOS = [
  { id: "", nombre: "Todos" },
  { id: "fuerza", nombre: "Fuerza" },
  { id: "movilidad", nombre: "Movilidad" },
  { id: "postura", nombre: "Postura" },
] as const;

type Props = {
  nombreDia: string;
  /** Grupos del filtro al abrir: los sugeridos del día si salió de una división. */
  gruposIniciales: readonly Grupo[];
  propios: readonly EjercicioPropio[];
  zonasSensibles: readonly string[];
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[];
  bloqueados: readonly string[];
  /** Suma el ejercicio al día. Devuelve `true` si lo sumó (y no hizo falta preguntar nada). */
  alAnadir: (ejercicioId: string) => boolean;
  /** El ejercicio que ya estaba en el día y espera la confirmación de la persona. */
  repetido: { ejercicioId: string; nombre: string } | null;
  alConfirmarRepetido: () => void;
  alCancelarRepetido: () => void;
  alCerrar: () => void;
  /** Avisos que no pueden quedar detrás del panel (desbloqueo por dolor, errores al añadir). */
  avisos?: ReactNode;
};

export function PanelEjercicios({
  nombreDia,
  gruposIniciales,
  propios,
  zonasSensibles,
  confirmaciones,
  bloqueados,
  alAnadir,
  repetido,
  alConfirmarRepetido,
  alCancelarRepetido,
  alCerrar,
  avisos,
}: Props) {
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState("");
  const [grupos, setGrupos] = useState<readonly string[]>(gruposIniciales);
  const [recien, setRecien] = useState<readonly string[]>([]);
  const [anuncio, setAnuncio] = useState("");
  const buscador = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => buscador.current?.focus(), []);
  useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t);
    },
    [],
  );

  const indice = useMemo(() => crearIndice([...BIBLIOTECA, ...propios.map(propioComoFicha)]), [propios]);
  const resultados = useMemo(
    () => buscar(indice, texto, { ...(tipo === "" ? {} : { tipo }), grupos }),
    [indice, texto, tipo, grupos],
  );
  const marcas = useMemo(
    () =>
      marcasDeRutina(
        [
          {
            nombre: nombreDia,
            ejercicios: resultados.map((e) => ({
              ejercicioId: e.id,
              series: 3,
              repsMin: 8,
              repsMax: 12,
              descansoSeg: 60,
            })),
          },
        ],
        zonasSensibles,
        confirmaciones,
        bloqueados,
        propios,
      ),
    [resultados, nombreDia, zonasSensibles, confirmaciones, bloqueados, propios],
  );

  const deBiblioteca = useMemo(() => new Set(BIBLIOTECA.map((b) => b.id)), []);
  const anadir = (id: string) => {
    if (!alAnadir(id)) return;
    setAnuncio(`Sumado a ${nombreDia}`);
    setRecien((r) => [...r, id]);
    timers.current.push(window.setTimeout(() => setRecien((r) => r.filter((x) => x !== id)), MS_ANADIDO));
  };
  const alternarGrupo = (g: string) =>
    setGrupos((actual) => (actual.includes(g) ? actual.filter((x) => x !== g) : [...actual, g]));

  return (
    <div
      className="creador-panel"
      role="dialog"
      aria-label={`Añadiendo a ${nombreDia}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") alCerrar();
      }}
    >
      <div className="creador-panel-cabecera">
        <h2>Añadiendo a {nombreDia}</h2>
        <button type="button" className="primario" onClick={alCerrar}>
          Listo
        </button>
      </div>
      <div className="creador-panel-filtros">
        <label>
          Buscar por nombre
          <input
            ref={buscador}
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Por ejemplo, sentadilla"
          />
        </label>
        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {TIPOS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="creador-grupos">
          <legend>Grupo muscular</legend>
          {GRUPOS.map((g) => (
            <button
              key={g}
              type="button"
              className="creador-chip"
              aria-pressed={grupos.includes(g)}
              onClick={() => alternarGrupo(g)}
            >
              {g}
            </button>
          ))}
        </fieldset>
      </div>
      {avisos}
      {repetido !== null && (
        <div role="alertdialog" aria-label="Ejercicio repetido" className="creador-aviso">
          <p>
            <strong>{repetido.nombre}</strong> ya está en {nombreDia}. ¿Querés sumarlo igual?
          </p>
          <button type="button" className="primario" onClick={alConfirmarRepetido}>
            Sumar igual
          </button>{" "}
          <button type="button" onClick={alCancelarRepetido}>
            No sumarlo
          </button>
        </div>
      )}
      <p role="status" className="solo-lector">
        {anuncio}
      </p>
      <p aria-live="polite">
        {resultados.length === 0
          ? "No hay ejercicios con esos filtros. Probá sacar un grupo o cambiar la búsqueda."
          : `${resultados.length} ${resultados.length === 1 ? "ejercicio" : "ejercicios"}`}
      </p>
      <ul className="creador-resultados">
        {resultados.map((e) => {
          const marca = marcas.find((m) => m.ejercicioId === e.id);
          const grupo = deBiblioteca.has(e.id) ? gruposDeEjercicio(e).principal : EJERCICIO_PROPIO;
          const bloqueado = bloqueados.includes(e.id);
          const hecho = recien.includes(e.id);
          return (
            <li key={e.id}>
              <div>
                <strong>{e.nombre}</strong>
                <span className="creador-resultado-grupo">{grupo}</span>
                {marca !== undefined && (
                  <span className="creador-resultado-nota">Carga alta para {marca.zonas.join(", ")}</span>
                )}
                {bloqueado && <span className="creador-resultado-nota">Bloqueado por dolor</span>}
              </div>
              <button
                type="button"
                aria-label={`${hecho ? "Añadido" : "Añadir"} ${e.nombre}`}
                onClick={() => anadir(e.id)}
              >
                {hecho ? "Añadido" : "Añadir"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
