// REQ-F2-07 · TST-F2-014 · TST-F2-015 · TST-F2-016 · TASK-F2-03 · REQ-F5-16 · TST-F5-044 · TASK-F5-06 · TASK-D4-52 · TASK-D4-61 · TASK-D4-73 · TST-F2-078 · TST-F2-079 · TASK-D4-78
// Formulario del ejercicio propio (DES-F2-04): la pregunta de zonas es obligatoria, sin nada preseleccionado, y "Guardar"
// señala lo que falta en vez de estar deshabilitado (patrón de DES-F1-01).
import { type FormEvent, useId, useRef, useState } from "react";
import { PATRONES_FUERZA, ZONAS_CARGA } from "../../catalogo/biblioteca";
import { MENSAJE_PASO, NOMBRE_PROPIO_MAX, parsearKg, validarPaso } from "../../data/ajustes";
import { MENSAJE_ERROR_GUARDAR, ZONA_NINGUNA } from "../../domain/puedeEntrenar";
import type { EjercicioPropio, ModoEjercicio, TipoSesion } from "../../domain/tipos";
import { boton, campo, campoSelect, pantalla } from "../estilos";

type Props = {
  /** Zonas que la persona declaró en su perfil (para avisar si el ejercicio las carga). */
  zonasDeclaradas: readonly string[];
  alGuardar: (propio: EjercicioPropio) => void | Promise<void>;
};

const EQUIPOS = ["peso corporal", "mancuernas", "bandas", "barra", "barra de dominadas", "máquina", "polea"];
const ZONAS_MOVILIDAD = [
  "hombros",
  "columna torácica",
  "cadera",
  "aductores",
  "isquiotibiales",
  "tobillos",
  "muñecas",
  "cuello",
];

/**
 * REQ-F2-07 (hallazgo A3): el salto de peso en kg solo tiene sentido con carga externa, la misma condición con la que
 * `propioComoFicha` le da kg al ejercicio. Por segundos o con peso corporal, el formulario no muestra ni pide kg.
 */
export const llevaCargaExterna = (modo: ModoEjercicio, equipo: string): boolean =>
  modo === "reps" && equipo !== "peso corporal";

/**
 * `[SUPUESTO]` Sin carga externa se guarda el salto escrito si es válido o, si no, 2,5 kg: `paso` es obligatorio y la
 * importación lo valida de 0,25 a 5 kg, pero las reglas de carga no lo leen en esos ejercicios (van en reps o segundos).
 */
export const PASO_SIN_CARGA = 250;

function patronesDe(tipo: TipoSesion): readonly string[] {
  if (tipo === "fuerza") return [...PATRONES_FUERZA, "acondicionamiento"];
  if (tipo === "movilidad") return ZONAS_MOVILIDAD;
  return ["postura"];
}

/** [SUPUESTO] id `P-<uuid>`; sin `crypto.randomUUID` (navegadores viejos) se arma uno con la hora y números al azar. */
function nuevoId(): string {
  const uuid =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `P-${uuid}`;
}

export function EjercicioPropioForm({ zonasDeclaradas, alGuardar }: Props) {
  const [id] = useState(nuevoId);
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState<TipoSesion>("fuerza");
  const [patron, setPatron] = useState<string>(PATRONES_FUERZA[0]);
  const [equipo, setEquipo] = useState("peso corporal");
  const [modo, setModo] = useState<ModoEjercicio>("reps");
  const [pasoTexto, setPasoTexto] = useState("");
  /** `null` = sin responder; `[]` = "Ninguna" marcada; si no, las zonas marcadas. Destildar todo vuelve a `null`. */
  const [zonas, setZonas] = useState<string[] | null>(null);
  const [falta, setFalta] = useState<ReadonlySet<string>>(new Set());
  const [errorNombre, setErrorNombre] = useState<string | null>(null);
  const [errorPaso, setErrorPaso] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  /** El último guardado falló: se avisa y el formulario queda como estaba para reintentar (mismo id). */
  const [fallo, setFallo] = useState(false);
  const refNombre = useRef<HTMLInputElement>(null);
  const refPaso = useRef<HTMLInputElement>(null);
  const idAyudaPaso = useId();
  const idBase = useId();
  const refZonas = useRef<HTMLFieldSetElement>(null);

  const alternarZona = (z: string) =>
    setZonas((previas) => {
      const actuales = previas ?? [];
      const nuevas = actuales.includes(z) ? actuales.filter((x) => x !== z) : [...actuales, z];
      // Sin ninguna zona marcada la pregunta queda sin responder: "Ninguna" solo vale si la persona la marca.
      return nuevas.length === 0 ? null : nuevas;
    });
  const alternarNinguna = () => setZonas((previas) => (previas !== null && previas.length === 0 ? null : []));
  const marcadasDeclaradas = (zonas ?? []).filter((z) => zonasDeclaradas.includes(z));
  const conCarga = llevaCargaExterna(modo, equipo);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (guardando) return;
    const faltan = new Set<string>();
    const limpio = nombre.trim();
    let errNombre: string | null = null;
    if (limpio === "") faltan.add("nombre");
    else if (limpio.length > NOMBRE_PROPIO_MAX) errNombre = `El nombre va de 1 a ${NOMBRE_PROPIO_MAX} caracteres.`;
    const kg = parsearKg(pasoTexto);
    const escrito = validarPaso(kg);
    const paso = conCarga
      ? escrito
      : ({ ok: true, centesimas: escrito.ok ? escrito.centesimas : PASO_SIN_CARGA } as const);
    let errPaso: string | null = null;
    if (conCarga && pasoTexto.trim() === "") faltan.add("paso");
    else if (!paso.ok) errPaso = MENSAJE_PASO;
    if (zonas === null) faltan.add("zonas");
    setFalta(faltan);
    setErrorNombre(errNombre);
    setErrorPaso(errPaso);
    // El foco va a la primera pregunta con problema, en el orden de la pantalla.
    if (faltan.has("nombre") || errNombre !== null) return void refNombre.current?.focus();
    if (faltan.has("paso") || errPaso !== null) return void refPaso.current?.focus();
    if (faltan.has("zonas")) return void refZonas.current?.focus();
    if (!paso.ok || zonas === null) return;
    setGuardando(true);
    setFallo(false);
    try {
      await alGuardar({
        id,
        nombre: limpio,
        tipo,
        patron,
        equipo,
        modo,
        paso: paso.centesimas,
        zonasCargaAlta: zonas.length === 0 ? [ZONA_NINGUNA] : zonas,
      });
    } catch {
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }

  const aviso = (clave: string) =>
    falta.has(clave) ? (
      <p id={`${idBase}-${clave}-falta`} style={{ color: "var(--peligro)", margin: "4px 0" }}>
        Falta responder
      </p>
    ) : null;
  // PV-18: el error de cada campo queda atado a él (los ids de los avisos que están a la vista).
  const errorDe = (clave: "nombre" | "paso" | "zonas"): string | undefined => {
    const ids = [
      falta.has(clave) ? `${idBase}-${clave}-falta` : null,
      (clave === "nombre" && errorNombre !== null) || (clave === "paso" && errorPaso !== null)
        ? `${idBase}-${clave}-error`
        : null,
    ].filter((x): x is string => x !== null);
    return ids.length === 0 ? undefined : ids.join(" ");
  };
  // Un "falta" del salto de peso que ya no corresponde (pasó a peso corporal o a segundos) no se anuncia.
  const resumen = [...falta]
    .filter((c) => c !== "paso" || conCarga)
    .map((c) => (c === "paso" ? "salto de peso" : c))
    .join(", ");

  return (
    <main style={pantalla}>
      <h1>Ejercicio propio</h1>
      <form onSubmit={enviar} noValidate style={{ display: "grid", gap: 16 }}>
        <label style={{ display: "grid", gap: 4 }}>
          Nombre
          <input
            ref={refNombre}
            style={campo}
            value={nombre}
            aria-invalid={errorDe("nombre") !== undefined}
            aria-describedby={errorDe("nombre")}
            onChange={(e) => setNombre(e.target.value)}
          />
        </label>
        {aviso("nombre")}
        {errorNombre !== null && (
          <p id={`${idBase}-nombre-error`} role="alert">
            {errorNombre}
          </p>
        )}
        <label style={{ display: "grid", gap: 4 }}>
          Tipo
          <select
            style={campoSelect}
            value={tipo}
            onChange={(e) => {
              const t = e.target.value as TipoSesion;
              setTipo(t);
              setPatron(patronesDe(t)[0] ?? "");
            }}
          >
            <option value="fuerza">fuerza</option>
            <option value="movilidad">movilidad</option>
            <option value="postura">postura</option>
          </select>
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          Patrón o zona
          <select style={campoSelect} value={patron} onChange={(e) => setPatron(e.target.value)}>
            {patronesDe(tipo).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          Equipo
          <select style={campoSelect} value={equipo} onChange={(e) => setEquipo(e.target.value)}>
            {EQUIPOS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="grupo-campos">
          <legend>Cómo se mide</legend>
          {(["reps", "segundos"] as const).map((m) => (
            <label
              key={m}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, marginRight: 16 }}
            >
              <input
                type="radio"
                name="modo"
                checked={modo === m}
                onChange={() => setModo(m)}
                style={{ width: 24, height: 24 }}
              />
              {m === "reps" ? "Por repeticiones" : "Por segundos"}
            </label>
          ))}
        </fieldset>
        {conCarga && (
          <>
            <label style={{ display: "grid", gap: 4 }}>
              Salto de peso (kg)
              <span id={idAyudaPaso} className="ayuda-campo" aria-hidden="true">
                Lo menos que podés sumar de una vez con tu equipo, de 0,25 a 5 kg. Por ejemplo, con discos de 1,25 kg,
                uno de cada lado suma 2,5 kg.
              </span>
              <input
                ref={refPaso}
                style={campo}
                aria-invalid={errorDe("paso") !== undefined}
                aria-describedby={[idAyudaPaso, errorDe("paso")].filter(Boolean).join(" ")}
                inputMode="decimal"
                value={pasoTexto}
                onChange={(e) => setPasoTexto(e.target.value)}
                placeholder="de 0,25 a 5"
              />
            </label>
            {aviso("paso")}
            {errorPaso !== null && (
              <p id={`${idBase}-paso-error`} role="alert">
                {errorPaso}
              </p>
            )}
          </>
        )}
        <fieldset ref={refZonas} tabIndex={-1} className="grupo-campos" aria-describedby={errorDe("zonas")}>
          <legend>¿Carga mucho alguna de estas zonas?</legend>
          {ZONAS_CARGA.map((z) => (
            <label key={z} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44 }}>
              <input
                type="checkbox"
                checked={(zonas ?? []).includes(z)}
                onChange={() => alternarZona(z)}
                style={{ width: 24, height: 24 }}
              />
              {z}
            </label>
          ))}
          <label style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44 }}>
            <input
              type="checkbox"
              checked={zonas !== null && zonas.length === 0}
              onChange={alternarNinguna}
              style={{ width: 24, height: 24 }}
            />
            Ninguna
          </label>
          {aviso("zonas")}
        </fieldset>
        {marcadasDeclaradas.length > 0 && (
          <p role="status">
            Este ejercicio carga {marcadasDeclaradas.join(", ")}, una zona que declaraste: se marca en la lista y sube
            más despacio, con topes más bajos.
          </p>
        )}
        <div aria-live="polite" style={{ position: "absolute", left: -9999 }}>
          {resumen === "" ? "" : `Falta responder: ${resumen}`}
        </div>
        {fallo && (
          <p role="alert">
            <strong>{MENSAJE_ERROR_GUARDAR}</strong>
          </p>
        )}
        {/* Mientras guarda se anuncia ocupado sin `disabled`, para no perder el foco (REQ-F5-16). */}
        <button
          className="primario"
          type="submit"
          style={boton}
          aria-disabled={guardando ? "true" : undefined}
          aria-busy={guardando ? "true" : undefined}
        >
          Guardar
        </button>
      </form>
    </main>
  );
}
