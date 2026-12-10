// REQ-F4-22 · TST-F4-142 · TASK-F4-32 · TST-F4-141 · TASK-F4-31 · REQ-F4-34 · TST-F4-121 · TST-F4-123 · TASK-F4-27 · REQ-F4-33 · TST-F4-115 · TST-F4-117 · TST-F4-119 · TASK-F4-26 · REQ-F2-02 · TST-F2-003 · REQ-F4-22 · TST-F4-060 · TST-F4-061 · TST-F4-066 · TST-F4-067 · TASK-F4-10 · TASK-F4-11 · REQ-F5-16 · TST-F5-042 · TASK-F5-06
// Panel de ejercicios del creador (DES-F4-07): biblioteca y propios con búsqueda por texto, grupo muscular y tipo, y un
// "Añadir" por resultado que suma sin cerrar el panel. En móvil es una hoja que sube desde abajo; en ≥ 960 px, una columna.
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { paraAnadir, textoLugar } from "../../domain/creadorRutina";
import { EJERCICIO_PROPIO, GRUPOS, type Grupo, gruposDeEjercicio, parteDelCuerpo } from "../../domain/gruposMusculares";
import { marcasDeRutina } from "../../domain/rutinaPropia";
import type { Confirmacion, EjercicioPropio, Perfil } from "../../domain/tipos";
import { useFocoAtrapado } from "../../ui/foco";
import { IconoTacho } from "../../ui/Iconos";
import { buscar, crearIndice, propioComoFicha } from "../biblioteca/buscar";
import { ImagenEjercicio } from "./ImagenEjercicio";

export const MS_ANADIDO = 1500;
const TIPOS = [
  { id: "", nombre: "Todos" },
  { id: "fuerza", nombre: "Fuerza" },
  { id: "movilidad", nombre: "Movilidad" },
  { id: "postura", nombre: "Postura" },
] as const;

/** "Movilidad" es un tipo, no un grupo muscular: no va entre los chips (REQ-F4-22). */
const GRUPOS_DEL_PANEL = GRUPOS.filter((g) => g !== "Movilidad");

type Props = {
  nombreDia: string;
  /** Grupos del filtro al abrir: los sugeridos del día si salió de una división. */
  gruposIniciales: readonly Grupo[];
  propios: readonly EjercicioPropio[];
  /** Lugar, equipo y zonas: las alternativas sugeridas salen solo de lo que la persona puede hacer (REQ-F2-02). */
  perfil: Pick<Perfil, "lugar" | "equipo" | "zonasSensibles">;
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[];
  bloqueados: readonly string[];
  /** Ids de los ejercicios que el día ya tiene (con repetidos): salen de la lista general y van a "Ya elegidos". */
  idsDelDia: readonly string[];
  /** Quita una aparición del ejercicio en el día. */
  alQuitar: (ejercicioId: string) => void;
  /** Suma el ejercicio al día. Devuelve `true` si lo sumó (y no hizo falta preguntar nada). */
  alAnadir: (ejercicioId: string) => boolean;
  alCerrar: () => void;
  /** Avisos que no pueden quedar detrás del panel (desbloqueo por dolor, errores al añadir). */
  avisos?: ReactNode;
};

/** El mismo corte que `tema.css`: desde 960 px el panel es una columna. `null` donde no hay `matchMedia`. */
const consultaColumna = (): MediaQueryList | null =>
  typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 960px)") : null;

export function PanelEjercicios({
  nombreDia,
  gruposIniciales,
  propios,
  perfil,
  confirmaciones,
  bloqueados,
  idsDelDia,
  alQuitar,
  alAnadir,
  alCerrar,
  avisos,
}: Props) {
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState("");
  const [grupos, setGrupos] = useState<readonly string[]>(gruposIniciales);
  const [recien, setRecien] = useState<readonly string[]>([]);
  const [anuncio, setAnuncio] = useState("");
  // "Ya elegidos" arranca cerrado cada vez que se abre el panel y solo lo cambia la persona (REQ-F4-22, TST-F4-141).
  const [elegidosAbierto, setElegidosAbierto] = useState(false);
  // Ilustraciones abiertas: empiezan todas cerradas y se puede tener más de una a la vez (REQ-F4-34).
  const [abiertas, setAbiertas] = useState<readonly string[]>([]);
  const buscador = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const panel = useRef<HTMLDivElement>(null);

  // En móvil es una hoja modal (DES-D1-06): el foco no sale del panel y al cerrarlo vuelve a lo que lo abrió. En ≥ 960 px
  // es una columna al lado del creador y no atrapa nada. Va antes de enfocar el buscador para recordar ese control.
  const [columna, setColumna] = useState(() => consultaColumna()?.matches ?? false);
  useEffect(() => {
    const consulta = consultaColumna();
    if (consulta === null) return;
    const alCambiar = () => setColumna(consulta.matches);
    // Hay navegadores viejos sin `addEventListener` en la consulta: ahí queda el valor de cuando se abrió el panel.
    consulta.addEventListener?.("change", alCambiar);
    return () => consulta.removeEventListener?.("change", alCambiar);
  }, []);
  useFocoAtrapado(panel, !columna);
  useEffect(() => buscador.current?.focus(), []);
  useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t);
    },
    [],
  );

  const indice = useMemo(() => crearIndice([...BIBLIOTECA, ...propios.map(propioComoFicha)]), [propios]);
  // Solo lo que se puede hacer con el lugar y el equipo elegidos, más los ejercicios propios (REQ-F4-33).
  const posibles = useMemo(
    () =>
      new Set(
        paraAnadir(
          indice.map((i) => i.ejercicio),
          perfil,
        ).map((e) => e.id),
      ),
    [indice, perfil],
  );
  const encontrados = useMemo(
    () => buscar(indice, texto, { ...(tipo === "" ? {} : { tipo }), grupos }, "todo").filter((e) => posibles.has(e.id)),
    [indice, texto, tipo, grupos, posibles],
  );
  // Los que el día ya tiene salen de la lista; el recién añadido se queda un momento para mostrar "Añadido".
  const resultados = useMemo(
    () => encontrados.filter((e) => !idsDelDia.includes(e.id) || recien.includes(e.id)),
    [encontrados, idsDelDia, recien],
  );
  const elegidos = useMemo(() => {
    const unicos = [...new Set(idsDelDia)];
    return unicos.map((id) => ({ id, nombre: indice.find((e) => e.ejercicio.id === id)?.ejercicio.nombre ?? id }));
  }, [idsDelDia, indice]);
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
        perfil,
        confirmaciones,
        bloqueados,
        propios,
      ),
    [resultados, nombreDia, perfil, confirmaciones, bloqueados, propios],
  );

  const deBiblioteca = useMemo(() => new Set(BIBLIOTECA.map((b) => b.id)), []);
  const anadir = (id: string) => {
    if (!alAnadir(id)) return;
    setAnuncio(`Sumado a ${nombreDia}`);
    setRecien((r) => [...r, id]);
    timers.current.push(window.setTimeout(() => setRecien((r) => r.filter((x) => x !== id)), MS_ANADIDO));
  };
  const alternarImagen = (id: string) =>
    setAbiertas((actual) => (actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id]));
  const alternarGrupo = (g: string) =>
    setGrupos((actual) => (actual.includes(g) ? actual.filter((x) => x !== g) : [...actual, g]));

  return (
    <div
      ref={panel}
      className="creador-panel"
      role="dialog"
      aria-modal={columna ? undefined : "true"}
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
          Buscar ejercicio
          <input
            ref={buscador}
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Nombre, equipo o músculo"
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
          {GRUPOS_DEL_PANEL.map((g) => (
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
      <p className="creador-nota creador-panel-lugar">
        Ejercicios para hacer {textoLugar(perfil.lugar === "casa" ? "casa" : "gimnasio", perfil.equipo)}.
      </p>
      {avisos}
      <p role="status" className="solo-lector">
        {anuncio}
      </p>
      <details
        className="creador-elegidos"
        open={elegidos.length > 0 && elegidosAbierto}
        onToggle={(ev) => {
          // Sin elegidos no hay nada que mostrar: si se abre, vuelve a cerrarse y queda cerrado al añadir el primero.
          if (elegidos.length > 0) setElegidosAbierto(ev.currentTarget.open);
          else if (ev.currentTarget.open) ev.currentTarget.open = false;
        }}
      >
        <summary className="desplegable">Ya elegidos ({elegidos.length})</summary>
        <ul>
          {elegidos.map((e) => (
            <li key={e.id}>
              <span>{e.nombre}</span>
              <button
                type="button"
                className="peligro creador-icono"
                aria-label={`Quitar ${e.nombre}`}
                onClick={() => alQuitar(e.id)}
              >
                <IconoTacho />
              </button>
            </li>
          ))}
        </ul>
      </details>
      <p aria-live="polite">
        {resultados.length === 0
          ? "No hay ejercicios con esos filtros. Probá sacar un grupo o cambiar la búsqueda."
          : `${resultados.length} ${resultados.length === 1 ? "ejercicio" : "ejercicios"}`}
      </p>
      <ul className="creador-resultados">
        {resultados.map((e) => {
          const marca = marcas.find((m) => m.ejercicioId === e.id);
          const parte = deBiblioteca.has(e.id) ? parteDelCuerpo(e) : null;
          const grupo =
            parte === null
              ? deBiblioteca.has(e.id)
                ? gruposDeEjercicio(e).principal
                : EJERCICIO_PROPIO
              : `${e.tipo === "movilidad" ? "Movilidad" : "Postura"} · ${parte}`;
          const bloqueado = bloqueados.includes(e.id);
          const hecho = recien.includes(e.id);
          return (
            <li key={e.id}>
              <ImagenEjercicio
                id={e.id}
                nombre={e.nombre}
                abierta={abiertas.includes(e.id)}
                alAlternar={() => alternarImagen(e.id)}
                lateral={
                  <button
                    type="button"
                    aria-label={`${hecho ? "Añadido" : "Añadir"} ${e.nombre}`}
                    disabled={hecho}
                    onClick={() => anadir(e.id)}
                  >
                    {hecho ? "Añadido" : "Añadir"}
                  </button>
                }
              >
                <span className="creador-resultado-grupo">{grupo}</span>
                {marca !== undefined && (
                  <span className="creador-resultado-nota">Carga alta para {marca.zonas.join(", ")}</span>
                )}
                {bloqueado && <span className="creador-resultado-nota">Bloqueado por dolor</span>}
              </ImagenEjercicio>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
