// REQ-F4-06 · REQ-F4-08 · REQ-F3-08 · REQ-F4-13 · TST-F4-018 · TST-F4-019 · TST-F4-020 · TST-F4-034 · TST-F4-068 · TASK-F4-04 · TASK-F4-11 · TASK-D4-73
// Propuestas del plan (DES-F4-06): cada una se acepta o rechaza por separado y la rutina no cambia sola. La UI muestra y
// pide; las reglas están en `domain/recomendaciones.ts`.
import { useState } from "react";
import { nombreDe } from "../../catalogo/biblioteca";
import { TIPOS } from "../../catalogo/plantillas";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { MotivoCambio, MotivoRearmar, Propuesta } from "../../domain/recomendaciones";
import { IconoAtencion } from "../../ui/Iconos";
import { boton, lista } from "../estilos";

type Props = {
  propuestas: readonly Propuesta[];
  alAceptar: (p: Propuesta, sugerencia?: string) => void | Promise<void>;
  alRechazar: (p: Propuesta) => void | Promise<void>;
};

const POR_QUE: Record<MotivoCambio, string> = {
  "carga-alta": "carga mucho una zona que marcaste",
  equipo: "no entra en tu lugar o tu equipo",
  nivel: "es de un nivel más alto que el tuyo",
  plantilla: "es la opción que armaría hoy la app para tu perfil",
  "mas-facil": "es más fácil, y en las dos últimas sesiones no llegaste al mínimo",
  "mas-dificil": "es más difícil, y ya llegaste al tope",
};

const nombreTipo = (id: string) => TIPOS.find((t) => t.id === id)?.nombre ?? id;
const nombre = (id: string) => nombreDe(id) ?? "un ejercicio tuyo";

type Rearmar = Extract<Propuesta, { tipo: "rearmar" }>;
const PARA: Record<MotivoRearmar, (p: Rearmar) => string> = {
  lugar: () => "tu lugar y equipo",
  objetivo: (p) => `tu objetivo (${p.objetivo})`,
  minutos: (p) => `tus ${p.minutos} minutos`,
  nivel: () => "tu nivel",
};
const LISTA = new Intl.ListFormat("es", { type: "conjunction" });

function texto(p: Propuesta): string {
  switch (p.tipo) {
    case "cambiar-ejercicio":
      return `Cambiar ${nombre(p.de)} por ${nombre(p.a)}: ${POR_QUE[p.motivo]}.`;
    case "cambiar-tipo":
      return `Pasar de "${nombreTipo(p.de)}" a "${nombreTipo(p.a)}" para tus días por semana.`;
    case "cambiar-objetivo":
      return `Volver a armar tu rutina para tu objetivo: ${p.a}.`;
    case "rearmar":
      return `Volver a armar tu rutina para ${LISTA.format(p.motivos.map((m) => PARA[m](p)))}.`;
    case "sumar-patron":
      return `A tu semana le falta ${p.patron}. Sumá uno: ${p.sugerencias.map(nombre).join(", ")}.`;
    case "calentamiento":
      return `Cambiar el calentamiento a las zonas más débiles de tu último test: ${p.a.join(" y ")}.`;
  }
}

export function Recomendaciones({ propuestas, alAceptar, alRechazar }: Props) {
  const [ocupada, setOcupada] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  const [elegida, setElegida] = useState<Record<string, string>>({});
  if (propuestas.length === 0) return null;
  async function correr(p: Propuesta, accion: () => void | Promise<void>) {
    if (ocupada !== null) return;
    setOcupada(p.id);
    setFallo(false);
    try {
      await accion();
    } catch {
      // Sin datos de salud en el aviso (DES-D1-05).
      setFallo(true);
    } finally {
      setOcupada(null);
    }
  }
  return (
    <section aria-labelledby="titulo-recomendaciones">
      <h2 id="titulo-recomendaciones">Esto cambia en tu plan</h2>
      <p>Tu rutina no cambia hasta que aceptes cada propuesta.</p>
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      <ul style={lista}>
        {propuestas.map((p) => (
          <li key={p.id} style={{ border: "1px solid var(--borde)", borderRadius: 8, padding: 12 }}>
            <p style={{ margin: "0 0 8px" }}>
              {p.tipo === "sumar-patron" && (
                <>
                  <IconoAtencion className="icono-atencion" />{" "}
                </>
              )}
              {texto(p)}
            </p>
            {p.tipo === "sumar-patron" && p.sugerencias.length > 1 && (
              <label style={{ display: "block", marginBottom: 8 }}>
                Ejercicio a sumar
                <select
                  style={{ minHeight: 44, fontSize: 16, marginLeft: 8 }}
                  value={elegida[p.id] ?? p.sugerencias[0]}
                  onChange={(ev) => setElegida((e) => ({ ...e, [p.id]: ev.target.value }))}
                >
                  {p.sugerencias.map((s) => (
                    <option key={s} value={s}>
                      {nombre(s)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="fila-botones">
              <button
                type="button"
                style={boton}
                disabled={ocupada !== null}
                onClick={() => void correr(p, () => alAceptar(p, elegida[p.id]))}
              >
                Aceptar
              </button>
              <button
                type="button"
                style={boton}
                disabled={ocupada !== null}
                onClick={() => void correr(p, () => alRechazar(p))}
              >
                Rechazar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
