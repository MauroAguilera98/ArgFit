// REQ-F4-03 · REQ-F4-06 · REQ-F4-07 · REQ-F4-09 · REQ-F4-12 · TST-F4-005 · TST-F4-006 · TST-F4-007 · TST-F4-012 · TST-F4-013 · TST-F4-014 · TST-F4-021 · TST-F4-022 · TST-F4-030 · TASK-F4-03
// Armar y editar la rutina propia (DES-F4-05): de 1 a 6 días de la semana, ejercicios con series, rango y descanso, los
// avisos de carga alta, de patrón faltante y de duración. La UI muestra y pide; las reglas están en `domain/rutinaPropia.ts`.
import { useRef, useState } from "react";
import { Link } from "wouter";
import { BIBLIOTECA, nombreDe } from "../../catalogo/biblioteca";
import { NOMBRES_DIA } from "../../domain/dias";
import { DIAS_MAX } from "../../domain/plan";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import {
  agregarEjercicio,
  avisoDuracion,
  cambiarEjercicio,
  type DiaRutina,
  marcasDeRutina,
  modoDe,
  type PerfilRutina,
  patronesFaltantes,
  reemplazarControlado,
  reordenarEjercicio,
  sacarEjercicio,
  validarEjercicioDeRutina,
  validarRutinaPropia,
} from "../../domain/rutinaPropia";
import type { Confirmacion, EjercicioDeRutina, EjercicioPropio } from "../../domain/tipos";
import { boton, campo, lista, pantalla } from "../estilos";

export type RutinaEditable = { nombre: string; dias: { dia: number; rutina: DiaRutina }[] };

type Props = {
  perfil: PerfilRutina & { minutosPorSesion: number };
  bloqueados: readonly string[];
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[];
  propios?: readonly EjercicioPropio[];
  inicial?: RutinaEditable;
  alGuardar: (r: { nombre: string; dias: DiaRutina[]; diasSemana: number[] }) => void | Promise<void>;
  /** La persona confirmó desbloquear un ejercicio bloqueado por dolor para sumarlo (REQ-F6-05). */
  alDesbloquear: (ejercicioId: string) => void | Promise<void>;
};

const OPCIONES = BIBLIOTECA.filter((e) => e.tipo === "fuerza").sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
const nombre = (id: string, propios: readonly EjercicioPropio[]) => nombreDe(id, propios) ?? id;

export function RutinaPropia({
  perfil,
  bloqueados,
  confirmaciones,
  propios = [],
  inicial,
  alGuardar,
  alDesbloquear,
}: Props) {
  const [nombreRutina, setNombreRutina] = useState(inicial?.nombre ?? "Mi rutina");
  const [dias, setDias] = useState<RutinaEditable["dias"]>(inicial?.dias ?? []);
  const [aSumar, setASumar] = useState<Record<number, string>>({});
  const [pendiente, setPendiente] = useState<{ dia: number; ejercicioId: string; pos: number | null } | null>(null);
  const [desbloqueados, setDesbloqueados] = useState<readonly string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);
  const lleno = useRef(false);
  lleno.current = dias.length >= DIAS_MAX;

  const opciones = [
    ...OPCIONES.map((e) => ({ id: e.id, nombre: e.nombre })),
    ...propios.filter((p) => p.tipo === "fuerza").map((p) => ({ id: p.id, nombre: p.nombre })),
  ];
  const modos = (id: string) => modoDe(id, propios);
  const rutinas = dias.map((d) => d.rutina);
  // Los bloqueados que la persona todavía no desbloqueó en esta pantalla.
  const vigentes = bloqueados.filter((id) => !desbloqueados.includes(id));

  const poner = (dia: number, f: (d: DiaRutina) => DiaRutina) =>
    setDias((ds) => ds.map((d) => (d.dia === dia ? { ...d, rutina: f(d.rutina) } : d)));
  const alternar = (n: number) => {
    setGuardada(false);
    setDias((ds) => {
      if (ds.some((d) => d.dia === n)) return ds.filter((d) => d.dia !== n);
      if (ds.length >= DIAS_MAX) return ds;
      return [...ds, { dia: n, rutina: { nombre: `${NOMBRES_DIA[n - 1]}`, ejercicios: [] } }].sort(
        (a, b) => a.dia - b.dia,
      );
    });
  };

  function sumar(dia: number) {
    const id = aSumar[dia] ?? opciones[0]?.id;
    const actual = dias.find((d) => d.dia === dia)?.rutina;
    if (id === undefined || actual === undefined) return;
    const r = agregarEjercicio(actual, id, vigentes);
    if (r.ok) return poner(dia, () => r.dia);
    if (r.requiereDesbloqueo) return setPendiente({ dia, ejercicioId: id, pos: null });
    setError(r.motivo);
  }
  /** Cambiar la fila por otro ejercicio pasa por el mismo control que sumar: uno bloqueado pide el desbloqueo. */
  function reemplazar(dia: number, pos: number, id: string) {
    const actual = dias.find((d) => d.dia === dia)?.rutina;
    if (actual === undefined) return;
    const r = reemplazarControlado(actual, pos, id, vigentes);
    if (r.ok) return poner(dia, () => r.dia);
    if (r.requiereDesbloqueo) return setPendiente({ dia, ejercicioId: id, pos });
    setError(r.motivo);
  }
  async function confirmarDesbloqueo() {
    if (pendiente === null) return;
    setFallo(false);
    try {
      await alDesbloquear(pendiente.ejercicioId);
      setDesbloqueados((d) => [...d, pendiente.ejercicioId]);
      const actual = dias.find((d) => d.dia === pendiente.dia)?.rutina;
      if (actual !== undefined) {
        const r =
          pendiente.pos === null
            ? agregarEjercicio(actual, pendiente.ejercicioId, bloqueados, true)
            : reemplazarControlado(actual, pendiente.pos, pendiente.ejercicioId, bloqueados, true);
        if (r.ok) poner(pendiente.dia, () => r.dia);
      }
      setPendiente(null);
    } catch {
      setFallo(true);
    }
  }
  async function guardar() {
    if (guardando) return;
    setError(null);
    setFallo(false);
    const v = validarRutinaPropia({ nombre: nombreRutina, dias: rutinas }, modos);
    if (!v.ok) return setError(v.motivo);
    const sigueBloqueado = rutinas.flatMap((d) => d.ejercicios).find((e) => vigentes.includes(e.ejercicioId));
    if (sigueBloqueado !== undefined)
      return setError(
        `${nombre(sigueBloqueado.ejercicioId, propios)} está bloqueado por dolor: cambialo o sacalo para guardar la rutina.`,
      );
    setGuardando(true);
    try {
      await alGuardar({ nombre: nombreRutina.trim(), dias: rutinas, diasSemana: dias.map((d) => d.dia) });
      setGuardada(true);
    } catch {
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }

  const marcas = marcasDeRutina(rutinas, perfil.zonasSensibles, confirmaciones, bloqueados, propios);
  const faltantes = patronesFaltantes(rutinas, perfil, bloqueados);
  const cambio = (dia: number, pos: number, k: keyof Omit<EjercicioDeRutina, "ejercicioId">, valor: string) =>
    poner(dia, (d) => cambiarEjercicio(d, pos, { [k]: valor === "" ? 0 : Number(valor) }));

  return (
    <main style={pantalla}>
      <h1>Mi rutina</h1>
      <label style={{ display: "block", marginBottom: 12 }}>
        Nombre
        <input
          style={{ ...campo, display: "block", width: "100%" }}
          value={nombreRutina}
          maxLength={60}
          onChange={(ev) => setNombreRutina(ev.target.value)}
        />
      </label>
      <fieldset style={{ border: "none", padding: 0 }}>
        <legend>Días de entrenamiento (de 1 a 6)</legend>
        {NOMBRES_DIA.map((n, i) => {
          const marcado = dias.some((d) => d.dia === i + 1);
          return (
            <label
              key={n}
              style={{ display: "inline-flex", gap: 8, alignItems: "center", minHeight: 44, marginRight: 16 }}
            >
              <input
                type="checkbox"
                style={{ width: 24, height: 24 }}
                checked={marcado}
                disabled={!marcado && dias.length >= DIAS_MAX}
                onChange={() => alternar(i + 1)}
              />
              {n}
            </label>
          );
        })}
      </fieldset>
      {dias.length >= DIAS_MAX && <p role="status">Hace falta al menos 1 día de descanso: 6 días es el máximo.</p>}
      {dias.map(({ dia, rutina }) => {
        const duracion = avisoDuracion(rutina, perfil.minutosPorSesion);
        return (
          <section key={dia} aria-label={`Día ${NOMBRES_DIA[dia - 1]}`} style={{ margin: "16px 0" }}>
            <h2>{NOMBRES_DIA[dia - 1]}</h2>
            <label>
              Nombre del día{" "}
              <input
                style={campo}
                value={rutina.nombre}
                onChange={(ev) => poner(dia, (d) => ({ ...d, nombre: ev.target.value }))}
              />
            </label>
            <ul style={lista}>
              {rutina.ejercicios.map((e, pos) => {
                const v = validarEjercicioDeRutina(e, modos(e.ejercicioId));
                const marca = marcas.find((m) => m.ejercicioId === e.ejercicioId);
                return (
                  // La posición identifica la fila: el mismo ejercicio puede repetirse en un día.
                  // biome-ignore lint/suspicious/noArrayIndexKey: filas editables ordenadas por posición
                  <li key={pos} style={{ border: "1px solid var(--borde)", borderRadius: 8, padding: 12 }}>
                    <label>
                      Ejercicio{" "}
                      <select
                        style={{ minHeight: 44, fontSize: 16, maxWidth: "100%" }}
                        value={e.ejercicioId}
                        onChange={(ev) => reemplazar(dia, pos, ev.target.value)}
                      >
                        {!opciones.some((o) => o.id === e.ejercicioId) && (
                          <option value={e.ejercicioId}>{nombre(e.ejercicioId, propios)}</option>
                        )}
                        {opciones.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                    {marca !== undefined && (
                      <p role="note">
                        <strong>Carga alta para {marca.zonas.join(", ")}.</strong>{" "}
                        {marca.alternativa === null
                          ? "No hay una alternativa disponible."
                          : `Alternativa sugerida: ${nombre(marca.alternativa, propios)}.`}
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
                      {(
                        [
                          ["series", "Series"],
                          ["repsMin", modos(e.ejercicioId) === "segundos" ? "Segundos mín." : "Reps mín."],
                          ["repsMax", modos(e.ejercicioId) === "segundos" ? "Segundos máx." : "Reps máx."],
                          ["descansoSeg", "Descanso (s)"],
                        ] as const
                      ).map(([k, etiqueta]) => (
                        <label key={k}>
                          {etiqueta}
                          <input
                            type="number"
                            inputMode="numeric"
                            style={{ ...campo, width: 90, display: "block" }}
                            value={e[k]}
                            onChange={(ev) => cambio(dia, pos, k, ev.target.value)}
                          />
                        </label>
                      ))}
                    </div>
                    {!v.ok && (
                      <p role="alert">
                        <strong>{v.motivo}</strong>
                      </p>
                    )}
                    <button
                      type="button"
                      style={boton}
                      disabled={pos === 0}
                      onClick={() => poner(dia, (d) => reordenarEjercicio(d, pos, pos - 1))}
                    >
                      Subir
                    </button>{" "}
                    <button
                      type="button"
                      style={boton}
                      disabled={pos === rutina.ejercicios.length - 1}
                      onClick={() => poner(dia, (d) => reordenarEjercicio(d, pos, pos + 1))}
                    >
                      Bajar
                    </button>{" "}
                    <button type="button" style={boton} onClick={() => poner(dia, (d) => sacarEjercicio(d, pos))}>
                      Sacar
                    </button>
                  </li>
                );
              })}
            </ul>
            <p>
              <label>
                Sumar un ejercicio{" "}
                <select
                  style={{ minHeight: 44, fontSize: 16, maxWidth: "100%" }}
                  value={aSumar[dia] ?? opciones[0]?.id}
                  onChange={(ev) => setASumar((a) => ({ ...a, [dia]: ev.target.value }))}
                >
                  {opciones.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.nombre}
                    </option>
                  ))}
                </select>
              </label>{" "}
              <button type="button" style={boton} onClick={() => sumar(dia)}>
                Sumar
              </button>
            </p>
            {duracion.aviso && (
              <p role="status">
                Este día dura {duracion.texto}: pasa de los {perfil.minutosPorSesion} min de tu perfil. Podés guardarlo
                igual.
              </p>
            )}
          </section>
        );
      })}
      {pendiente !== null && (
        <div role="alertdialog" aria-label="Desbloquear el ejercicio">
          <p>
            {nombre(pendiente.ejercicioId, propios)} está bloqueado por dolor. Si lo desbloqueás, arranca con 30 % menos
            de carga y topes estrictos por 14 días. ¿Querés sumarlo?
          </p>
          <button type="button" style={boton} onClick={() => void confirmarDesbloqueo()}>
            Desbloquear y sumar
          </button>{" "}
          <button type="button" style={boton} onClick={() => setPendiente(null)}>
            Cancelar
          </button>
        </div>
      )}
      {faltantes.length > 0 && (
        <section aria-label="Patrones que faltan">
          {faltantes.map((f) => (
            <p key={f.patron} role="status">
              <strong>A tu semana le falta {f.patron}.</strong>{" "}
              {f.sugerencias.length > 0 && `Podés sumar: ${f.sugerencias.map((id) => nombre(id, propios)).join(", ")}.`}
            </p>
          ))}
        </section>
      )}
      {error !== null && (
        <p role="alert">
          <strong>{error}</strong>
        </p>
      )}
      {fallo && (
        <p role="alert">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
      {guardada && <p role="status">Listo: es tu plan activo desde la próxima sesión.</p>}
      <button className="primario" type="button" style={boton} disabled={guardando} onClick={() => void guardar()}>
        Guardar rutina
      </button>{" "}
      <Link href="/" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
        Volver al plan
      </Link>
    </main>
  );
}
