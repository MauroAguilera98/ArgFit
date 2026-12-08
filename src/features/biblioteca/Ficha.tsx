// REQ-F2-01 · REQ-F2-05 · REQ-F2-06 · REQ-F2-09 · TST-F2-001 · TST-F2-010 · TST-F2-011 · TST-F2-020 · TASK-F2-02 · REQ-F2-10 · TST-F2-021 · TASK-D4-06 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09
// REQ-F1-10 · TST-F1-069 · TASK-D4-46
// Ficha de un ejercicio: cómo se hace, errores, cuándo parar y las zonas que carga (DES-F2-01, DES-F2-02).
import { lazy, Suspense, useId, useRef, useState } from "react";
import { Link } from "wouter";
import { BIBLIOTECA, zonasDeclaradas } from "../../catalogo/biblioteca";
import { notasDeCondiciones } from "../../catalogo/condiciones";
import { MENSAJE_CARGA_MINIMA, MENSAJE_PASO, parsearKg, validarCargaMinima, validarPaso } from "../../data/ajustes";
import { alternativaPara } from "../../domain/disponible";
import { kgTexto } from "../../domain/progresion/topes";
import { cargaAltaPara } from "../../domain/progresion/zonas";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { AjusteEjercicio, Ejercicio } from "../../domain/tipos";
import { MarcaNivel } from "../../ui/MarcaNivel";
import { boton, campo, lista, pantalla } from "../estilos";
import type { PerfilBiblioteca } from "./Biblioteca";

// REQ-F2-10: la ilustración carga aparte (PAR-72); mientras llega, la ficha ya se ve completa.
const IlustracionFicha = lazy(() => import("./IlustracionFicha"));

type Props = {
  ejercicio: Ejercicio;
  perfil: PerfilBiblioteca;
  bloqueados: readonly string[];
  retirado?: boolean;
  biblioteca?: readonly Ejercicio[];
  /** Si viene, la ficha deja editar el paso y la carga mínima del equipo (REQ-F2-06). */
  ajuste?: { actual: AjusteEjercicio | null; alGuardar: (a: AjusteEjercicio) => void | Promise<void> };
  /** Condiciones declaradas (REQ-F1-18): la nota de su tipo de ejercicio se muestra como texto informativo. */
  condiciones?: readonly string[];
};

const textoPaso = (e: Ejercicio) =>
  typeof e.paso === "number" ? `${kgTexto(e.paso)} kg` : e.paso === "segundos" ? "por segundos" : "por repeticiones";

export function Ficha({
  ejercicio: e,
  perfil,
  bloqueados,
  retirado = false,
  biblioteca = BIBLIOTECA,
  ajuste,
  condiciones = [],
}: Props) {
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  const choca = cargaAltaPara(e, zonas);
  const [viendo, setViendo] = useState(false);
  const alt = viendo ? alternativaPara(e, zonas, perfil, bloqueados, null, biblioteca) : null;
  return (
    <main style={pantalla}>
      <h1>{e.nombre}</h1>
      {retirado && (
        <p role="status">Este ejercicio está retirado: queda en tu historial, pero no se puede sumar a una rutina.</p>
      )}
      {choca.length > 0 && (
        <section role="note" style={{ border: "2px solid var(--cuidado)", borderRadius: 8, padding: 12 }}>
          <strong>Carga alta para {choca.join(", ")}</strong>
          <div>
            <button type="button" style={boton} aria-expanded={viendo} onClick={() => setViendo((v) => !v)}>
              Ver alternativa
            </button>
          </div>
          {viendo && (
            <p data-testid="alternativa">
              {alt === null ? (
                "No hay una alternativa disponible con tu equipo y tus zonas."
              ) : (
                <>
                  Alternativa: <Link href={`/biblioteca/${alt.id}`}>{alt.nombre}</Link>
                  {perfil.experiencia !== undefined && (
                    <>
                      {" "}
                      <MarcaNivel experiencia={perfil.experiencia} nivel={alt.nivel} />
                    </>
                  )}
                </>
              )}
            </p>
          )}
        </section>
      )}
      {/* REQ-F1-18: movilidad lleva la nota de movilidad, fuerza la de fuerza y postura ninguna; informativa, no alerta. */}
      {notasDeCondiciones(condiciones, e.tipo).map((nota) => (
        <p key={nota} className="nota-condiciones">
          {nota}
        </p>
      ))}
      {/* REQ-F2-10: después del aviso de carga alta, que sigue primero. */}
      <Suspense fallback={null}>
        <IlustracionFicha id={e.id} nombre={e.nombre} />
      </Suspense>
      <dl>
        <dt>Tipo</dt>
        <dd>{e.tipo}</dd>
        <dt>{e.tipo === "movilidad" ? "Zona" : "Patrón"}</dt>
        <dd>{e.patron}</dd>
        <dt>Músculos</dt>
        <dd>{e.musculos.join(", ")}</dd>
        <dt>Equipo</dt>
        <dd>{e.equipo}</dd>
        <dt>Dónde</dt>
        <dd>{e.lugar}</dd>
        <dt>Nivel</dt>
        <dd>{e.nivel}</dd>
        <dt>Zonas que carga mucho</dt>
        <dd>{e.cargaAltaPara.length === 0 ? "ninguna" : e.cargaAltaPara.join(", ")}</dd>
        <dt>Aumento de peso</dt>
        <dd>{textoPaso(e)}</dd>
      </dl>
      {ajuste !== undefined && !retirado && (
        // `key`: al pasar de una ficha a otra (por ejemplo, con el enlace a la alternativa) el formulario arranca de
        // cero; si no, guardaría el aumento de peso del ejercicio anterior con el id del nuevo.
        <PasoEquipo key={e.id} ejercicio={e} ajuste={ajuste.actual} alGuardar={ajuste.alGuardar} />
      )}
      <h2>Cómo se hace</h2>
      <ol>
        {e.pasos.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ol>
      {e.errores.length > 0 && (
        <>
          <h2>Errores comunes</h2>
          <ul style={lista}>
            {e.errores.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </>
      )}
      <h2>Cuándo parar</h2>
      <p>{e.cuandoParar}</p>
    </main>
  );
}

type PropsPaso = {
  ejercicio: Ejercicio;
  ajuste: AjusteEjercicio | null;
  alGuardar: (ajuste: AjusteEjercicio) => void | Promise<void>;
};

/** "Paso de tu equipo" (REQ-F2-06): de 0,25 a 5 kg con botones de 44 px, y la carga mínima del equipo (D2). */
export function PasoEquipo({ ejercicio, ajuste, alGuardar }: PropsPaso) {
  const idPaso = useId();
  const fichaPaso = typeof ejercicio.paso === "number" ? ejercicio.paso : null;
  const [paso, setPaso] = useState(fichaPaso === null ? "" : kgTexto(ajuste?.paso ?? fichaPaso));
  const [minima, setMinima] = useState(kgTexto(ajuste?.cargaMinima ?? ejercicio.cargaMinima));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  // El freno al doble toque va en una ref: el estado no se actualiza entre dos toques del mismo render.
  const ocupado = useRef(false);
  const [estado, setEstado] = useState<"guardado" | "fallo" | null>(null);
  if (fichaPaso === null) return null;

  const mover = (delta: number) => {
    const kg = parsearKg(paso);
    if (kg === null) return;
    const nuevo = Math.min(5, Math.max(0.25, Math.round((kg + delta) * 100) / 100));
    setPaso(kgTexto(Math.round(nuevo * 100)));
    setError(null);
    setEstado(null);
  };
  async function guardar() {
    const p = validarPaso(parsearKg(paso));
    const m = validarCargaMinima(parsearKg(minima));
    if (!p.ok || !m.ok) {
      setError(!p.ok ? MENSAJE_PASO : MENSAJE_CARGA_MINIMA);
      return;
    }
    if (ocupado.current) return;
    ocupado.current = true;
    setError(null);
    setEstado(null);
    setGuardando(true);
    try {
      // Si coincide con la ficha se guarda null: así un cambio de la ficha en una actualización sigue valiendo.
      await alGuardar({
        ejercicioId: ejercicio.id,
        paso: p.centesimas === fichaPaso ? null : p.centesimas,
        cargaMinima: m.centesimas === ejercicio.cargaMinima ? null : m.centesimas,
      });
      setEstado("guardado");
    } catch {
      // Sin detalle del error (DES-D1-05): solo el aviso genérico.
      setEstado("fallo");
    } finally {
      ocupado.current = false;
      setGuardando(false);
    }
  }
  return (
    <section>
      <h2>Tu equipo</h2>
      {/* DES-D4-33: el rótulo va arriba y "−", el campo y "+" quedan en una fila, sin que el "+" baje solo. */}
      <div className="paso-equipo">
        <label htmlFor={idPaso}>Aumento de peso de tu equipo (kg)</label>
        <div className="paso-equipo-fila">
          <button type="button" style={boton} aria-label="Bajar el aumento de peso" onClick={() => mover(-0.25)}>
            −
          </button>
          <input
            id={idPaso}
            style={{ ...campo, width: 96 }}
            inputMode="decimal"
            value={paso}
            onChange={(e) => {
              setPaso(e.target.value);
              setEstado(null);
            }}
          />
          <button type="button" style={boton} aria-label="Subir el aumento de peso" onClick={() => mover(0.25)}>
            +
          </button>
        </div>
      </div>
      <label style={{ display: "grid", gap: 4, marginTop: 8 }}>
        Carga mínima de tu equipo (kg)
        <input
          style={{ ...campo, width: 96 }}
          inputMode="decimal"
          value={minima}
          onChange={(e) => {
            setMinima(e.target.value);
            setEstado(null);
          }}
        />
      </label>
      {error !== null && <p role="alert">{error}</p>}
      {estado === "fallo" && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
      {estado === "guardado" && <p role="status">Guardado</p>}
      {/* Mientras guarda se anuncia ocupado sin `disabled`, para no perder el foco (REQ-F5-16). */}
      <button
        className="primario"
        type="button"
        style={{ ...boton, marginTop: 8 }}
        aria-disabled={guardando ? "true" : undefined}
        aria-busy={guardando ? "true" : undefined}
        onClick={() => void guardar()}
      >
        Guardar aumento de peso y carga mínima
      </button>
    </section>
  );
}
