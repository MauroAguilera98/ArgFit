// REQ-F2-04 · TST-F2-063 · TST-F2-064 · TASK-F2-17 · TASK-D4-73 · REQ-F2-19 · TST-F2-065 · TASK-F2-18 · TASK-F2-19 · DES-F2-08 · REQ-F2-21 · TST-F2-080 · TASK-F2-23 · DES-F2-10 · TASK-F1-19
// REQ-F2-17 · TST-F2-050 · TST-F2-051 · TASK-F2-16 · DES-F2-07 · REQ-F2-16 · TST-F2-042 · TST-F2-043 · TASK-F2-13 · TASK-F2-12 · DES-F2-06 · REQ-F2-15 · TST-F2-038 · TST-F2-039 · TASK-F2-08 · DES-F2-05 · TASK-D1-06 · TST-F2-048 · TST-F2-049 · TASK-F2-15
// TASK-D4-21 · REQ-F2-04 · REQ-F2-05 · REQ-F2-07 · REQ-F2-09 · REQ-F2-11 · TST-F2-024 · TST-F2-025 · TASK-D4-16 · TST-F2-008 · TST-F2-009 · TST-F2-010 · TST-F2-011 · TASK-F2-02 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · REQ-F2-12 · TST-F2-030 · TST-F2-031 · TASK-F2-06 · REQ-F2-14 · TST-F2-035 · TASK-D4-27
// Lista de la biblioteca con búsqueda, filtros y marca de carga alta para las zonas declaradas (DES-F2-02, DES-F2-03).
import { lazy, Suspense, useId, useMemo, useState } from "react";
import { Link } from "wouter";
import { BIBLIOTECA, zonasDeclaradas } from "../../catalogo/biblioteca";
import { alternativaPara } from "../../domain/disponible";
import { cargaAltaPara } from "../../domain/progresion/zonas";
import type { EjercicioBase, EjercicioPropio, Perfil } from "../../domain/tipos";
import { IconoChevronAbajo, IconoGuiaMaquinas } from "../../ui/Iconos";
import { MarcaNivel } from "../../ui/MarcaNivel";
import { boton, campo, campoSelect, pantalla } from "../estilos";
import { ajustarFiltros, buscar, crearIndice, type Filtros, opcionesDeFiltros, propioComoFicha } from "./buscar";
import { escribirBusqueda, useBusquedaBiblioteca } from "./busquedaBiblioteca";
import { DescargaIlustraciones } from "./DescargaIlustraciones";

const IlustracionTarjeta = lazy(() => import("./IlustracionTarjeta"));

/** `experiencia`: para la marca de nivel de la alternativa (D76); sin ella no se marca nada. */
export type PerfilBiblioteca = Pick<Perfil, "lugar" | "equipo" | "zonasSensibles"> & {
  experiencia?: string | undefined;
};

type Props = {
  perfil: PerfilBiblioteca;
  bloqueados: readonly string[];
  alCrearPropio: () => void;
  propios?: readonly EjercicioPropio[];
  /** Ids retirados: se ven en el historial, no acá (REQ-F2-09). */
  retirados?: readonly string[];
  biblioteca?: readonly EjercicioBase[];
};

const TIPOS_VISIBLES = [
  { valor: "", texto: "Todos" },
  { valor: "fuerza", texto: "Fuerza" },
  { valor: "movilidad", texto: "Movilidad" },
  { valor: "postura", texto: "Postura" },
] as const;

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const FILTROS: { clave: "patron" | "parte" | "equipo"; etiqueta: string }[] = [
  { clave: "patron", etiqueta: "Patrón" },
  { clave: "parte", etiqueta: "Parte del cuerpo" },
  { clave: "equipo", etiqueta: "Equipo" },
];

/** Cuántos de los filtros plegados (patrón, parte del cuerpo y equipo) tienen valor; el tipo no cuenta (REQ-F2-15). */
export const filtrosActivos = (filtros: Filtros): number =>
  FILTROS.filter(({ clave }) => (filtros[clave] ?? "") !== "").length;

/** Valores por defecto estables: un `[]` nuevo en cada render invalidaría los `useMemo` en cada tecla. */
const SIN_PROPIOS: readonly EjercicioPropio[] = [];
const SIN_RETIRADOS: readonly string[] = [];

/** REQ-F2-12: el título según haya texto, solo filtros o ningún ejercicio cargado. */
const tituloSinResultados = (cargados: number, texto: string) => {
  if (cargados === 0) return "Todavía no hay ejercicios cargados";
  return texto.trim() !== "" ? "No encontramos ejercicios con esa búsqueda" : "No hay ejercicios con esos filtros";
};

export function Biblioteca({
  perfil,
  bloqueados,
  alCrearPropio,
  propios = SIN_PROPIOS,
  retirados = SIN_RETIRADOS,
  biblioteca = BIBLIOTECA,
}: Props) {
  // La búsqueda vive fuera de la pantalla (DES-F2-07): al volver de una ficha sigue como estaba y la barra de pestañas la borra.
  const busqueda = useBusquedaBiblioteca();
  const { texto, masFiltros } = busqueda;
  const setTexto = (nuevo: string) => escribirBusqueda({ texto: nuevo });
  const setMasFiltros = (abierto: boolean) => escribirBusqueda({ masFiltros: abierto });
  const [abiertas, setAbiertas] = useState<ReadonlySet<string>>(new Set());
  const idMasFiltros = useId();
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  const todos = useMemo(
    () => [...biblioteca.filter((e) => !retirados.includes(e.id)), ...propios.map(propioComoFicha)],
    [biblioteca, propios, retirados],
  );
  const indice = useMemo(() => crearIndice(todos), [todos]);
  // Un ejercicio propio borrado puede haber dejado un filtro guardado sin resultados: se ajusta al mostrarlo.
  const filtros: Filtros = useMemo(() => ajustarFiltros(indice, busqueda.filtros), [indice, busqueda.filtros]);
  const setFiltros = (nuevos: Filtros) => escribirBusqueda({ filtros: nuevos });
  const activos = filtrosActivos(filtros);
  const opciones = useMemo(() => opcionesDeFiltros(indice, filtros), [indice, filtros]);
  const resultados = useMemo(() => buscar(indice, texto, filtros, "todo"), [indice, texto, filtros]);
  // DES-F2-06: con texto (más que espacios) o cualquier filtro, el tipo incluido, se muestra "Limpiar".
  const hayFiltro = texto.trim() !== "" || Object.values(filtros).some((v) => v !== undefined && v !== "");
  const limpiar = () => escribirBusqueda({ texto: "", filtros: {} });

  const alternar = (id: string) =>
    setAbiertas((previas) => {
      const nuevas = new Set(previas);
      if (!nuevas.delete(id)) nuevas.add(id);
      return nuevas;
    });

  return (
    <main style={pantalla}>
      <div className="biblioteca-encabezado">
        <h1>Biblioteca</h1>
        {/* La guía para empezar, a la derecha del título (REQ-F2-19, REQ-F2-21): un libro con un signo de pregunta. */}
        <Link
          href="/biblioteca/guia"
          className="boton-enlace boton-guia"
          aria-label="Guía para empezar"
          title="Guía para empezar"
          data-recorrido="libro"
        >
          <IconoGuiaMaquinas />
        </Link>
      </div>
      <DescargaIlustraciones />
      {/* Sin el texto "Buscar ejercicio" arriba (pedido de Mauro): el nombre del campo lo da aria-label y la lupa. */}
      <label style={{ display: "grid" }}>
        <span className="buscador">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="11" cy="11" r="6" />
            <path d="M16 16l4 4" />
          </svg>
          <input
            type="search"
            aria-label="Buscar ejercicio"
            // El relleno en línea de `campo` le gana a la clase: acá se deja lugar para la lupa y para la "×".
            style={{ ...campo, paddingInline: 40 }}
            value={texto}
            placeholder="Nombre, equipo o músculo"
            onChange={(e) => setTexto(e.target.value)}
            autoComplete="off"
          />
          {texto !== "" && (
            <button type="button" className="buscador-limpiar" aria-label="Limpiar búsqueda" onClick={limpiar}>
              ×
            </button>
          )}
        </span>
      </label>
      <fieldset className="chips-tipo">
        <legend>Tipo</legend>
        {TIPOS_VISIBLES.map((t) => (
          <label key={t.valor} className="chip-opcion">
            <input
              type="radio"
              name="tipo-ejercicio"
              value={t.valor}
              checked={(filtros.tipo ?? "") === t.valor}
              onChange={() => {
                const { tipo: _quitado, ...resto } = filtros;
                setFiltros(ajustarFiltros(indice, t.valor === "" ? resto : { ...resto, tipo: t.valor }));
              }}
            />
            <span>{t.texto}</span>
          </label>
        ))}
      </fieldset>
      <div className="biblioteca-barra">
        <button
          type="button"
          className="mas-filtros"
          aria-expanded={masFiltros}
          aria-controls={idMasFiltros}
          onClick={() => setMasFiltros(!masFiltros)}
        >
          {activos === 0 ? "Más filtros" : `Más filtros (${activos})`}
          <span className={masFiltros ? "mas-filtros-flecha mas-filtros-flecha-abierta" : "mas-filtros-flecha"}>
            <IconoChevronAbajo />
          </span>
        </button>
        {resultados.length > 0 && (
          <div className="biblioteca-resumen">
            <p role="status" aria-live="polite" className="biblioteca-cuenta">
              {hayFiltro ? (
                <>
                  <strong>{resultados.length}</strong> de {todos.length}
                  <span className="solo-lector"> ejercicios</span>
                </>
              ) : (
                <>
                  <strong>{resultados.length}</strong> {resultados.length === 1 ? "ejercicio" : "ejercicios"}
                </>
              )}
            </p>
            {hayFiltro && (
              <button type="button" className="biblioteca-limpiar" onClick={limpiar}>
                Limpiar
              </button>
            )}
          </div>
        )}
      </div>
      <div
        id={idMasFiltros}
        hidden={!masFiltros}
        style={{
          display: masFiltros ? "grid" : undefined,
          gap: 8,
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          marginTop: 8,
        }}
      >
        {FILTROS.filter(({ clave }) => opciones[clave].length > 0).map(({ clave, etiqueta }) => (
          <label key={clave} style={{ display: "grid", gap: 4 }}>
            {etiqueta}
            <select
              style={{ ...campoSelect, width: "100%", minWidth: 0 }}
              value={filtros[clave] ?? ""}
              onChange={(e) => {
                const { [clave]: _quitado, ...resto } = filtros;
                setFiltros(
                  ajustarFiltros(indice, e.target.value === "" ? resto : { ...resto, [clave]: e.target.value }),
                );
              }}
            >
              <option value="">Todos</option>
              {opciones[clave].map((o) => (
                <option key={o} value={o}>
                  {mayuscula(o)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {resultados.length === 0 ? (
        <section role="status" className="biblioteca-vacia">
          <h2>{tituloSinResultados(todos.length, texto)}</h2>
          {todos.length > 0 && (
            <>
              <p>Probá con otra palabra o sacá un filtro</p>
              <button type="button" style={boton} onClick={limpiar}>
                Limpiar búsqueda
              </button>
            </>
          )}
          <button type="button" style={boton} onClick={alCrearPropio}>
            Crear un ejercicio propio
          </button>
        </section>
      ) : (
        <>
          <ul className="grilla-ejercicios">
            {resultados.map((e) => {
              const choca = cargaAltaPara(e, zonas);
              const alt = abiertas.has(e.id) ? alternativaPara(e, zonas, perfil, bloqueados, null, biblioteca) : null;
              return (
                <li key={e.id} className="tarjeta tarjeta-ejercicio">
                  <Suspense fallback={<div className="tarjeta-imagen" aria-hidden="true" />}>
                    <IlustracionTarjeta id={e.id} nombre={e.nombre} tipo={e.tipo} />
                  </Suspense>
                  <Link href={`/biblioteca/${e.id}`} className="tarjeta-nombre">
                    {e.nombre}
                  </Link>
                  <div className="texto-suave">
                    {mayuscula(e.tipo)} · {e.patron} · {e.equipo}
                  </div>
                  {choca.length > 0 && (
                    <div className="tarjeta-aviso">
                      <strong>Carga alta para {choca.join(", ")}</strong>
                      <button
                        type="button"
                        className="tarjeta-alternativa"
                        aria-expanded={abiertas.has(e.id)}
                        onClick={() => alternar(e.id)}
                      >
                        Ver alternativa
                      </button>
                      {abiertas.has(e.id) && (
                        <p>
                          {alt === null ? (
                            "No hay una alternativa disponible con tu equipo y tus zonas."
                          ) : (
                            <>
                              Alternativa: <Link href={`/biblioteca/${alt.id}`}>{alt.nombre}</Link>
                            </>
                          )}
                        </p>
                      )}
                    </div>
                  )}
                  {/* D76: abajo a la izquierda de la tarjeta, después del nombre de la alternativa. */}
                  {alt !== null && perfil.experiencia !== undefined && (
                    <MarcaNivel experiencia={perfil.experiencia} nivel={alt.nivel} />
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </main>
  );
}
