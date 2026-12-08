// REQ-F4-20 · TST-F4-056 · TASK-F4-21
// REQ-F4-08 · REQ-F4-19 · REQ-F4-21 · TST-F4-054 · TST-F4-055 · TASK-F4-10 · REQ-F4-25 · TST-F4-080 · TST-F4-081 · TST-F4-082 · TST-F4-083 · TASK-F4-13 · DES-D4-18
// Mis rutinas (DES-F4-07): cada rutina propia guardada con su nombre, sus días y hasta 3 grupos principales; la activa va
// marcada y no ofrece "Empezar". La UI muestra y pide: los grupos salen de `domain/creadorRutina.ts`.
// Menú de la tarjeta (DES-D4-18): "Duplicar" y, si no es la activa, "Eliminar" con confirmación. Mientras el aviso está
// abierto el resto de la pantalla queda inerte.
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { gruposDeRutina } from "../../domain/creadorRutina";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { DiaRutina } from "../../domain/rutinaPropia";
import { useFocoAtrapado } from "../../ui/foco";
import { IconoMasAcciones } from "../../ui/Iconos";
import { pantalla } from "../estilos";

export type RutinaDeLaLista = { id: string; nombre: string; dias: readonly DiaRutina[]; activa: boolean };

/** Lo que hay que decirle a la persona cuando "Empezar" no se puede (en sus palabras, sin el código del error). */
export class ErrorEmpezar extends Error {
  readonly texto: string;
  constructor(texto: string) {
    super("ARGFIT-F4-EMPEZAR");
    this.name = "ErrorEmpezar";
    this.texto = texto;
  }
}

export const TEXTO_SESION_HOY = "Podés empezarla mañana: hoy ya entrenaste con tu plan actual.";

type Props = {
  /** Ids bloqueados por dolor (REQ-F6-05): la tarjeta avisa cuántos de la rutina quedan pausados. */
  bloqueados?: readonly string[];
  rutinas: readonly RutinaDeLaLista[];
  /** "Empezar": la rutina pasa a ser el plan activo desde la próxima sesión (el id de escritura lo fija quien llama). */
  alEmpezar: (rutinaId: string) => void | Promise<void>;
  /** "Duplicar" (REQ-F4-25): crea la copia sin volverla el plan activo y devuelve su nombre. */
  alDuplicar: (rutinaId: string) => Promise<string>;
  /** "Eliminar" ya confirmado (REQ-F4-25): solo para una rutina que no es la activa. */
  alEliminar: (rutinaId: string) => Promise<void>;
};

export const TEXTO_ELIMINAR = "La rutina se borra. Tus sesiones ya registradas no cambian.";
/** Eliminar rechazado porque, mientras tanto, la rutina pasó a ser el plan activo (`ARGFIT-F4-RUTINA-ACTIVA`). */
export const TEXTO_ELIMINAR_ACTIVA = "Esta rutina ya es tu plan activo: empezá otra para poder eliminarla.";
/** La rutina ya no está (otra pestaña la eliminó): `ARGFIT-F4-RUTINA-ELIMINADA` o desapareció de la lista. */
export const TEXTO_YA_NO_EXISTE = "Esa rutina ya no existe.";

/** Qué decir cuando eliminar no se pudo y si el aviso se cierra (la rutina ya no se puede eliminar desde ahí). */
function rechazoDeEliminar(error: unknown): { texto: string; cerrar: boolean } {
  const codigo = error instanceof Error ? error.message : "";
  if (codigo.includes("ARGFIT-F4-RUTINA-ACTIVA")) return { texto: TEXTO_ELIMINAR_ACTIVA, cerrar: true };
  if (codigo.includes("ARGFIT-F4-RUTINA-ELIMINADA")) return { texto: TEXTO_YA_NO_EXISTE, cerrar: true };
  return { texto: MENSAJE_ERROR_GUARDAR, cerrar: false };
}

export const MAX_GRUPOS_TARJETA = 3;
export const rutaEditar = (id: string) => `/plan/rutina?id=${encodeURIComponent(id)}`;

export function MisRutinas({ rutinas, alEmpezar, alDuplicar, alEliminar, bloqueados = [] }: Props) {
  // Una sola escritura a la vez (empezar, duplicar o eliminar): "Empezar" y "Eliminar rutina" se deshabilitan y un
  // segundo pedido mientras tanto no hace nada. "Más acciones" sigue habilitado para que el foco pueda volver a él.
  // El ref corta un doble clic que llega antes de que React vuelva a pintar (los dos clics ven `ocupado === null`).
  const [ocupado, setOcupado] = useState<string | null>(null);
  const ocupadoRef = useRef<string | null>(null);
  const [listo, setListo] = useState<string | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState<RutinaDeLaLista | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const dialogo = useRef<HTMLElement>(null);
  const cancelar = useRef<HTMLButtonElement>(null);
  const botones = useRef(new Map<string, HTMLButtonElement>());
  const menuRef = useRef<HTMLDivElement>(null);
  // A dónde vuelve el foco cuando se cierra el menú o el aviso (se aplica después de que se desmontan).
  const [focoA, setFocoA] = useState<{ a: "titulo" } | { a: "boton"; id: string } | null>(null);
  useFocoAtrapado(dialogo, eliminando !== null);

  useEffect(() => {
    if (eliminando !== null) cancelar.current?.focus();
  }, [eliminando]);
  useEffect(() => {
    if (menu === null) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    // Tocar fuera del menú (y de su botón) lo cierra.
    const fuera = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (t !== null && !menuRef.current?.contains(t) && !botones.current.get(menu)?.contains(t)) setMenu(null);
    };
    document.addEventListener("pointerdown", fuera);
    return () => document.removeEventListener("pointerdown", fuera);
  }, [menu]);
  useEffect(() => {
    if (focoA === null) return;
    // Si la tarjeta ya no está (otra pestaña eliminó la rutina), el foco va al título y no cae en `body`.
    (focoA.a === "boton" ? (botones.current.get(focoA.id) ?? titulo.current) : titulo.current)?.focus();
    setFocoA(null);
  }, [focoA]);
  // La rutina del aviso desapareció de la lista (otra pestaña la eliminó): el aviso se cierra y lo dice. Mientras se
  // elimina desde acá no: lo resuelve `confirmarEliminar`.
  const idEliminando = eliminando?.id;
  const sigue = idEliminando === undefined || rutinas.some((r) => r.id === idEliminando);
  useEffect(() => {
    if (sigue || ocupado !== null) return;
    setEliminando(null);
    setListo(null);
    setFallo(TEXTO_YA_NO_EXISTE);
    setFocoA({ a: "titulo" });
  }, [sigue, ocupado]);

  /** Marca la escritura en curso; `false` si ya había otra (un doble clic o un toque en otra tarjeta). */
  function tomar(id: string): boolean {
    if (ocupadoRef.current !== null) return false;
    ocupadoRef.current = id;
    setOcupado(id);
    setFallo(null);
    setListo(null);
    return true;
  }
  function soltar() {
    ocupadoRef.current = null;
    setOcupado(null);
  }

  async function escribirCon(id: string, accion: () => Promise<string>, errorDe: (e: unknown) => string) {
    if (!tomar(id)) return;
    try {
      setListo(await accion());
    } catch (error) {
      setFallo(errorDe(error));
    } finally {
      soltar();
    }
  }

  const empezar = (r: RutinaDeLaLista) =>
    escribirCon(
      r.id,
      async () => {
        await alEmpezar(r.id);
        return `Listo: ${r.nombre} es tu plan activo desde la próxima sesión. Tus sesiones anteriores no cambian.`;
      },
      (error) => (error instanceof ErrorEmpezar ? error.texto : MENSAJE_ERROR_GUARDAR),
    );

  function duplicar(r: RutinaDeLaLista) {
    setMenu(null);
    setFocoA({ a: "boton", id: r.id });
    void escribirCon(
      r.id,
      async () => `Se creó ${await alDuplicar(r.id)}`,
      () => MENSAJE_ERROR_GUARDAR,
    );
  }

  async function confirmarEliminar(r: RutinaDeLaLista) {
    if (!tomar(r.id)) return;
    // "Cancelar" y "Eliminar rutina" quedan deshabilitados: el foco pasa al aviso para no caer en `body`.
    dialogo.current?.focus();
    // Todo lo que cambia al terminar va junto, después del `await`, así el aviso nunca queda abierto sin su rutina.
    try {
      await alEliminar(r.id);
      setEliminando(null);
      setListo(`Se eliminó ${r.nombre}. Tus sesiones ya registradas no cambian.`);
      setFocoA({ a: "titulo" });
    } catch (error) {
      const { texto, cerrar } = rechazoDeEliminar(error);
      setFallo(texto);
      if (cerrar) {
        setEliminando(null);
        setFocoA({ a: "boton", id: r.id });
      }
    } finally {
      soltar();
    }
  }

  function cancelarEliminar(r: RutinaDeLaLista) {
    if (ocupadoRef.current !== null) return;
    setEliminando(null);
    setFocoA({ a: "boton", id: r.id });
  }

  /** Flechas, Inicio y Fin recorren el menú; Escape lo cierra y vuelve al botón; Tab lo cierra. */
  function tecladoMenu(e: KeyboardEvent<HTMLDivElement>, r: RutinaDeLaLista) {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const ir = (n: number) => {
      e.preventDefault();
      items[(n + items.length) % items.length]?.focus();
    };
    if (e.key === "Escape") {
      e.preventDefault();
      setMenu(null);
      setFocoA({ a: "boton", id: r.id });
    } else if (e.key === "ArrowDown") ir(i + 1);
    else if (e.key === "ArrowUp") ir(i - 1);
    else if (e.key === "Home") ir(0);
    else if (e.key === "End") ir(items.length - 1);
    else if (e.key === "Tab") setMenu(null);
  }

  // Con el aviso abierto, todo lo demás queda inerte (no se toca ni se enfoca): ni "Empezar" de esa misma rutina.
  const inerte = eliminando !== null;
  return (
    <main style={pantalla} className="mis-rutinas">
      <h1 ref={titulo} tabIndex={-1}>
        Mis rutinas
      </h1>
      {rutinas.length === 0 ? (
        <section aria-label="Sin rutinas">
          <p>Todavía no armaste ninguna rutina propia. Armala a tu medida, desde una división o personalizada.</p>
          <Link href="/plan/rutina" className="boton-enlace primario">
            Crear mi primera rutina
          </Link>
        </section>
      ) : (
        <>
          <ul className="mis-rutinas-lista">
            {rutinas.map((r) => {
              const grupos = gruposDeRutina(r.dias).slice(0, MAX_GRUPOS_TARJETA);
              const pausados = new Set(
                r.dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId)).filter((id) => bloqueados.includes(id)),
              ).size;
              return (
                <li
                  key={r.id}
                  className="tarjeta-rutina"
                  aria-current={r.activa ? "true" : undefined}
                  inert={inerte && eliminando?.id !== r.id}
                >
                  <h2 inert={inerte}>{r.nombre}</h2>
                  <p inert={inerte}>
                    {r.dias.length} {r.dias.length === 1 ? "día" : "días"} por semana
                    {grupos.length > 0 && <> · {grupos.join(", ")}</>}
                  </p>
                  {r.activa && (
                    <p className="etiqueta-activa" inert={inerte}>
                      Plan activo
                    </p>
                  )}
                  {pausados > 0 && (
                    <p className="tarjeta-rutina-aviso" role="note" inert={inerte}>
                      {pausados} {pausados === 1 ? "ejercicio pausado" : "ejercicios pausados"} por dolor: en la sesión
                      se {pausados === 1 ? "cambia" : "cambian"} por una alternativa.
                    </p>
                  )}
                  <div className="tarjeta-rutina-acciones" inert={inerte}>
                    <Link href={rutaEditar(r.id)} className="boton-enlace" aria-label={`Editar ${r.nombre}`}>
                      Editar
                    </Link>
                    {!r.activa && (
                      <button
                        type="button"
                        className="primario"
                        aria-label={`Empezar ${r.nombre}`}
                        disabled={ocupado !== null}
                        onClick={() => void empezar(r)}
                      >
                        Empezar
                      </button>
                    )}
                    <div className="tarjeta-rutina-menu">
                      <button
                        type="button"
                        className="boton-mas-acciones"
                        aria-label={`Más acciones de ${r.nombre}`}
                        aria-haspopup="menu"
                        aria-expanded={menu === r.id}
                        aria-controls={menu === r.id ? `menu-${r.id}` : undefined}
                        ref={(b) => {
                          if (b === null) botones.current.delete(r.id);
                          else botones.current.set(r.id, b);
                        }}
                        onClick={() => setMenu(menu === r.id ? null : r.id)}
                      >
                        <IconoMasAcciones />
                      </button>
                      {menu === r.id && (
                        <div
                          ref={menuRef}
                          id={`menu-${r.id}`}
                          role="menu"
                          aria-label={`Acciones de ${r.nombre}`}
                          className="menu-acciones"
                          onKeyDown={(e) => tecladoMenu(e, r)}
                          onBlur={(e) => {
                            const destino = e.relatedTarget as Node | null;
                            if (
                              destino !== null &&
                              !e.currentTarget.contains(destino) &&
                              destino !== botones.current.get(r.id)
                            )
                              setMenu(null);
                          }}
                        >
                          <button
                            type="button"
                            role="menuitem"
                            tabIndex={-1}
                            className="menu-acciones-item"
                            onClick={() => duplicar(r)}
                          >
                            Duplicar
                          </button>
                          {!r.activa && (
                            <button
                              type="button"
                              role="menuitem"
                              tabIndex={-1}
                              className="menu-acciones-item menu-peligro"
                              onClick={() => {
                                setMenu(null);
                                setFallo(null);
                                setListo(null);
                                setEliminando(r);
                              }}
                            >
                              Eliminar
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  {eliminando?.id === r.id && (
                    <section
                      ref={dialogo}
                      tabIndex={-1}
                      role="alertdialog"
                      aria-modal="true"
                      aria-labelledby={`eliminar-${r.id}-titulo`}
                      aria-describedby={`eliminar-${r.id}-texto`}
                      aria-busy={ocupado !== null}
                      className="aviso-eliminar"
                      onKeyDown={(e) => {
                        // Mientras se elimina, Escape no cierra: el resultado lo dice el aviso o el título.
                        if (e.key === "Escape") {
                          e.preventDefault();
                          cancelarEliminar(r);
                        }
                      }}
                    >
                      <h3 id={`eliminar-${r.id}-titulo`}>¿Eliminar {r.nombre}?</h3>
                      <p id={`eliminar-${r.id}-texto`}>{TEXTO_ELIMINAR}</p>
                      <p className="tarjeta-rutina-acciones">
                        <button
                          ref={cancelar}
                          type="button"
                          disabled={ocupado !== null}
                          onClick={() => cancelarEliminar(r)}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          className="peligro"
                          disabled={ocupado !== null}
                          onClick={() => void confirmarEliminar(r)}
                        >
                          Eliminar rutina
                        </button>
                      </p>
                    </section>
                  )}
                </li>
              );
            })}
          </ul>
          <p inert={inerte}>
            <Link href="/plan/rutina" className="boton-enlace">
              Crear otra rutina
            </Link>
          </p>
        </>
      )}
      {listo !== null && <p role="status">{listo}</p>}
      {fallo !== null && (
        <p role="alert">
          <strong>{fallo}</strong>
        </p>
      )}
    </main>
  );
}
