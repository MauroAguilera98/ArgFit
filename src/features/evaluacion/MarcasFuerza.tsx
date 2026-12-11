// REQ-F3-04 · REQ-F3-05 · TST-F3-010 · TST-F3-011 · TST-F3-012 · TST-F3-029 · TST-F3-030 · TST-F3-031 · TST-F3-032 · TASK-F3-02 · TASK-F3-07 · TST-F3-036 · TASK-D4-57 · TST-F3-041 · TASK-D4-58 · TST-F3-040 · TASK-F3-08 · TASK-D4-61 · TASK-D4-64 · TASK-D4-74 · TST-F3-048 · TST-F3-049 · TST-F3-050 · TASK-F3-10 · TST-F3-051 · TST-F3-052 · TASK-D3-15 · DES-D4-53
// REQ-F5-22 · TST-F5-083 · TASK-F5-20
// REQ-F3-09 · TASK-F3-09 · DES-F3-03
// Marcas de fuerza opcionales (DES-F3-02): carga y repeticiones (1 a 10) de una serie reciente de cada ejercicio base y el
// peso corporal. Se guarda el 1RM estimado (PAR-24). Nunca se pide ni propone un máximo de 1 repetición al fallo.
// En la dominada se pide el lastre (vacío o 0 = sin lastre): su carga es peso corporal + lastre (PAR-25).
// D132 (DES-F3-02): el resultado de la dominada se muestra como lastre, con el total al lado; un ejercicio base con dos
// mancuernas pide y muestra la carga por mancuerna. Lo guardado no cambia.
// REQ-F3-09: al guardar se pasa directo al resultado, cuya tarjeta de Fuerza muestra el 1RM de cada ejercicio (TST-F3-036).
import { useEffect, useState } from "react";
import { ejercicioPorId, nombreDe } from "../../catalogo/biblioteca";
import { conTextos } from "../../catalogo/textosFicha";
import {
  type MarcaCargada,
  type MarcaPedible,
  MENSAJE_REPS_MARCA,
  REPS_MARCA_MAX,
  REPS_MARCA_MIN,
  unRMEstimado,
} from "../../data/tests";
import { kgTexto } from "../../domain/progresion/topes";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { Unidad } from "../../domain/tipos";
import { cargaEscrita, centesimasALb, etiquetaUnidad, parsearCentesimas } from "../../domain/unidades";
import { RANGOS } from "../../domain/validacion";
import { EtiquetaPeso, type TipoPeso } from "../../ui/EtiquetaPeso";
import { AvisoParar } from "../../ui/Explicacion";
import { boton, campo, lista, pantalla } from "../estilos";
import { Referencia } from "../sesion/Referencia";
import { CON_PESO_CORPORAL, porMancuerna } from "./ResumenMarcas";

// Las funciones puras de las marcas viven en ResumenMarcas (las usa también el resultado); se reexportan con el mismo nombre.
export { CON_PESO_CORPORAL, porMancuerna, resultadoMarca, rmEnUnidad, unRMTexto } from "./ResumenMarcas";

type Props = {
  /** Lo que se pide, ya filtrado por zonas y equipo (`marcasPedibles`). */
  pedibles: readonly MarcaPedible[];
  unidades: Unidad;
  alGuardar: (r: { marcas: MarcaCargada[]; pesoCorporal: number }) => void | Promise<void>;
  /** Guardó bien: sigue al resultado (REQ-F3-09). */
  alTerminar: () => void;
  alPosponer: () => void;
};

/** El rango del peso corporal en la unidad del perfil (RANGOS está en kg). */
export const mensajePeso = (unidades: Unidad): string => {
  const en = (kg: number) => (unidades === "kg" ? String(kg) : kgTexto(Math.round(centesimasALb(kg * 100) / 10) * 10));
  return `El peso corporal va de ${en(RANGOS.pesoMin)} a ${en(RANGOS.pesoMax)} ${etiquetaUnidad(unidades)}.`;
};
export const MENSAJE_CARGA = "Escribí la carga con números (por ejemplo 80 u 82,5).";
export const AYUDA_REPS = `Si hacés más de ${REPS_MARCA_MAX} repeticiones, sumá peso (en las dominadas, lastre) hasta quedar entre ${REPS_MARCA_MIN} y ${REPS_MARCA_MAX}.`;
export const MENSAJE_LASTRE = "Escribí el lastre con números, o dejalo vacío si hacés las dominadas sin lastre.";
export const MENSAJE_SIN_MARCAS = "Cargá al menos una marca: son opcionales, pero hace falta una para guardar.";
/** [SUPUESTO] textos de D132. */
export const AYUDA_LASTRE = "Solo el peso que te colgás. Tu peso corporal lo suma la app.";
export const AYUDA_POR_MANCUERNA = "Anotá el peso de una sola mancuerna, no la suma de las dos.";
/** D138 (REQ-F3-04): en un ejercicio base con barra la carga es el total, con la barra incluida, igual que en la sesión. */
export const AYUDA_BARRA_TOTAL = "Anotá el total: barra más discos.";

/** Un texto de "Cuándo parar" y los ejercicios que lo tienen, en el orden de la lista. */
export type GrupoParar = { nombres: string[]; texto: string };

/**
 * TST-F3-041 (TASK-D4-64): agrupa los textos de "Cuándo parar" de los ejercicios pedibles para mostrarlos una sola vez.
 * Los textos se comparan y se devuelven tal cual (sin editar); cada texto distinto aparece una vez, con los nombres de sus
 * ejercicios, en el orden en que aparece por primera vez. Ningún texto se pierde.
 */
export function agruparCuandoParar(items: readonly { nombre: string; texto: string }[]): GrupoParar[] {
  const grupos: GrupoParar[] = [];
  for (const { nombre, texto } of items) {
    const g = grupos.find((x) => x.texto === texto);
    if (g === undefined) grupos.push({ nombres: [nombre], texto });
    else if (!g.nombres.includes(nombre)) g.nombres.push(nombre);
  }
  return grupos;
}

/** "A", "A y B", "A, B y C". */
const enumerar = (nombres: readonly string[]): string =>
  nombres.length <= 1 ? (nombres[0] ?? "") : `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;

/**
 * El aviso "Cuándo parar" de las marcas, una sola vez arriba de la lista y a la vista (TST-F3-041). Con un solo texto va
 * solo, sin nombres; con varios, cada uno lleva delante los ejercicios que lo tienen, con la misma caja de aviso.
 */
export function AvisoPararMarcas({ grupos }: { grupos: readonly GrupoParar[] }) {
  const titulo = <h2 className="referencia-ejercicio-titulo">Cuándo parar</h2>;
  const [unico] = grupos;
  if (unico === undefined) return null;
  if (grupos.length === 1) return <AvisoParar titulo={titulo} texto={unico.texto} />;
  return (
    <div className="aviso-parar">
      {titulo}
      {grupos.map((g) => (
        <p key={g.texto}>
          <strong>{enumerar(g.nombres)}:</strong> {g.texto}
        </p>
      ))}
    </div>
  );
}

/** [SUPUESTO] textos de un campo vacío (TASK-F3-10); un valor mal escrito conserva su mensaje de siempre. */
export const MENSAJE_FALTA_CARGA = "Falta la carga.";
export const MENSAJE_FALTAN_REPS = "Faltan las repeticiones.";
/** [SUPUESTO] el resumen junto a "Guardar marcas" (TASK-F3-10). */
export const resumenFaltantes = (n: number): string =>
  n === 1 ? "Revisá el dato marcado en rojo." : `Revisá los ${n} datos marcados en rojo.`;

export type ValidacionMarcas = {
  /** Las marcas válidas, en el orden de `pedibles`. Solo se guardan si `orden` está vacío y `general` es null. */
  marcas: MarcaCargada[];
  /** El peso corporal en kg (NaN si no es válido). */
  pesoKg: number;
  /** Campo ("peso", "carga-<clave>" o "reps-<clave>") → qué falta o qué corregir. */
  errores: Record<string, string>;
  /** Los campos con error en el orden de la pantalla: peso, y cada ejercicio con la carga antes que las repeticiones. */
  orden: string[];
  /** Error sin campo: ningún ejercicio cargado (MENSAJE_SIN_MARCAS). */
  general: string | null;
};

/**
 * TST-F3-048 a 050 (TASK-F3-10): valida todos los campos de las marcas sin cortar en el primer error. Las reglas y lo que
 * se guarda son los de siempre; un ejercicio sin ningún dato no es error, y el lastre de las dominadas puede quedar vacío.
 */
export function validarMarcas({
  pedibles,
  cargas,
  reps,
  peso,
  unidades,
}: {
  pedibles: readonly MarcaPedible[];
  cargas: Readonly<Record<string, string>>;
  reps: Readonly<Record<string, string>>;
  peso: string;
  unidades: Unidad;
}): ValidacionMarcas {
  const errores: Record<string, string> = {};
  const orden: string[] = [];
  const marcar = (campo: string, texto: string) => {
    if (errores[campo] !== undefined) return;
    errores[campo] = texto;
    orden.push(campo);
  };
  const pesoCent = parsearCentesimas(peso);
  const pesoKg =
    pesoCent === null
      ? Number.NaN
      : (unidades === "kg" ? pesoCent : (cargaEscrita(peso, unidades)?.centesimas ?? 0)) / 100;
  const pesoValido = pesoKg >= RANGOS.pesoMin && pesoKg <= RANGOS.pesoMax;
  // Hoy el peso corporal se exige siempre al guardar.
  if (!pesoValido) marcar("peso", mensajePeso(unidades));
  const marcas: MarcaCargada[] = [];
  let conDatos = 0;
  for (const p of pedibles) {
    const c = (cargas[p.clave] ?? "").trim();
    const r = (reps[p.clave] ?? "").trim();
    if (c === "" && r === "") continue;
    conDatos++;
    const campoCarga = `carga-${p.clave}`;
    const campoReps = `reps-${p.clave}`;
    let centesimas: number | null = null;
    if (CON_PESO_CORPORAL.includes(p.clave)) {
      const lastre = c === "" ? 0 : (cargaEscrita(c, unidades)?.centesimas ?? null);
      if (lastre === null || lastre < 0) marcar(campoCarga, MENSAJE_LASTRE);
      else if (pesoValido) centesimas = Math.round(pesoKg * 100) + lastre;
    } else if (c === "") marcar(campoCarga, MENSAJE_FALTA_CARGA);
    else {
      const carga = cargaEscrita(c, unidades);
      if (carga === null || carga.centesimas <= 0) marcar(campoCarga, MENSAJE_CARGA);
      else centesimas = carga.centesimas;
    }
    const n = /^\d+$/.test(r) ? Number(r) : Number.NaN;
    const repsValidas = Number.isInteger(n) && n >= REPS_MARCA_MIN && n <= REPS_MARCA_MAX;
    if (r === "") marcar(campoReps, MENSAJE_FALTAN_REPS);
    else if (!repsValidas) marcar(campoReps, MENSAJE_REPS_MARCA);
    if (centesimas === null || !repsValidas) continue;
    if (unRMEstimado(centesimas, n) === null) {
      marcar(campoCarga, MENSAJE_CARGA);
      continue;
    }
    marcas.push({ clave: p.clave, cargaCentesimas: centesimas, reps: n });
  }
  // El orden de la pantalla: el peso arriba, después los ejercicios en el orden de `pedibles`, carga antes que reps.
  const posicion = (campo: string): number => {
    if (campo === "peso") return -1;
    const i = pedibles.findIndex((p) => campo === `carga-${p.clave}` || campo === `reps-${p.clave}`);
    return i * 2 + (campo.startsWith("reps-") ? 1 : 0);
  };
  orden.sort((a, b) => posicion(a) - posicion(b));
  // [SUPUESTO] sin ningún ejercicio cargado se explica que hace falta una marca, aunque el peso también esté mal.
  const general = conDatos === 0 ? MENSAJE_SIN_MARCAS : null;
  return { marcas, pesoKg, errores, orden, general };
}

/** [SUPUESTO] DES-D4-53: para qué se pide el peso (PAR-25: la fuerza se mide contra el peso; D133: dominadas). Va como
 * texto visible bajo el título, no como descripción del campo: esa queda solo para el error (TST-F3-049). */
export const AYUDA_PESO = "Tu fuerza se mide en relación con tu peso, y en las dominadas la app lo suma a la carga.";

/** Balanza con el trazo de los íconos de Lucide (24 × 24, trazo 2, `currentColor`); decorativa. */
function IconoBalanza() {
  return (
    <svg
      data-icono="balanza"
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M7.5 10.5a4.5 4.5 0 0 1 9 0" />
      <path d="m12 10.5 1.8-2.4" />
    </svg>
  );
}

/** El id de cada campo, para llevar la pantalla y el foco al primero con error. */
const idCampo = (campo: string) => `marcas-${campo}`;
const idError = (campo: string) => `marcas-error-${campo}`;

/** Lleva la pantalla y el foco a un campo, abriendo antes los plegables cerrados que lo contengan (REQ-F1-10). */
function llevarA(el: HTMLElement) {
  let d = el.closest("details");
  while (d !== null) {
    d.open = true;
    d = d.parentElement?.closest("details") ?? null;
  }
  const reduce =
    typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof el.scrollIntoView === "function")
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  el.focus({ preventScroll: true });
}

export function MarcasFuerza({ pedibles, unidades, alGuardar, alTerminar, alPosponer }: Props) {
  const [cargas, setCargas] = useState<Record<string, string>>({});
  const [reps, setReps] = useState<Record<string, string>>({});
  const [peso, setPeso] = useState("");
  // PV-18 (DES-D4-50): cada campo con problema y su texto; se marcan todos a la vez (TASK-F3-10).
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  // Cada intento fallido crea un objeto nuevo: el efecto corre también si se toca "Guardar marcas" dos veces seguidas.
  const [foco, setFoco] = useState<{ campo: string } | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (foco === null) return;
    const el = document.getElementById(idCampo(foco.campo));
    if (el !== null) llevarA(el);
  }, [foco]);

  /** Al volver a escribir un campo marcado, su marca se va; las demás siguen (no se valida en cada tecla, PV-19). */
  const limpiar = (campo: string) =>
    setErrores((e) => {
      if (e[campo] === undefined) return e;
      const { [campo]: _, ...resto } = e;
      return resto;
    });

  async function guardar() {
    if (guardando) return;
    setErrorGuardar(null);
    const v = validarMarcas({ pedibles, cargas, reps, peso, unidades });
    setErrores(v.errores);
    setGeneral(v.general);
    const [primero] = v.orden;
    if (primero !== undefined || v.general !== null) {
      const destino = primero ?? (pedibles[0] === undefined ? undefined : `carga-${pedibles[0].clave}`);
      if (destino !== undefined) setFoco({ campo: destino });
      return;
    }
    setGuardando(true);
    try {
      await alGuardar({ marcas: v.marcas, pesoCorporal: v.pesoKg });
    } catch {
      setErrorGuardar(MENSAJE_ERROR_GUARDAR);
      setGuardando(false);
      return;
    }
    // Queda "guardando" (el botón sin tocar) mientras se pasa al resultado: un segundo toque no guarda otra vez.
    alTerminar();
  }

  const grupos = agruparCuandoParar(
    pedibles.flatMap((p) => {
      const base = ejercicioPorId(p.ejercicioId);
      return base === undefined
        ? []
        : [{ nombre: nombreDe(p.ejercicioId) ?? p.clave, texto: conTextos(base).cuandoParar }];
    }),
  );

  /** `id`, `aria-invalid` y `aria-describedby` de un campo: su ayuda (si tiene) y, si tiene error, su texto. */
  const atadoAlError = (campo: string, idAyuda?: string) => {
    const conError = errores[campo] !== undefined;
    const ids = [idAyuda, conError ? idError(campo) : undefined].filter((x) => x !== undefined).join(" ");
    return {
      id: idCampo(campo),
      "aria-invalid": conError || undefined,
      "aria-describedby": ids === "" ? undefined : ids,
    };
  };
  /** El texto debajo de un campo con error (PV-18); `clase` lo ubica en la grilla de carga y repeticiones. */
  const textoError = (campo: string, clase?: string) =>
    errores[campo] === undefined ? null : (
      <p id={idError(campo)} className={clase === undefined ? "error-campo" : `error-campo ${clase}`}>
        {errores[campo]}
      </p>
    );
  const nErrores = Object.keys(errores).length;
  const resumen = [nErrores > 0 ? resumenFaltantes(nErrores) : null, general, errorGuardar].filter((x) => x !== null);

  return (
    <main style={pantalla}>
      <h1>Marcas de fuerza (opcional)</h1>
      <p>
        Cargá una serie reciente de {REPS_MARCA_MIN} a {REPS_MARCA_MAX} repeticiones. No hace falta probar un máximo: la
        app lo estima.
      </p>
      <p>{AYUDA_REPS}</p>
      {/* DES-D4-53: el peso corporal en su tarjeta, con ícono, para qué se usa y el número en grande con su unidad. */}
      <div className="peso-corporal">
        <div className="peso-corporal-cabeza">
          <span className="peso-corporal-icono">
            <IconoBalanza />
          </span>
          <div>
            <label className="peso-corporal-titulo" htmlFor={idCampo("peso")}>
              Peso corporal
            </label>
            <p className="peso-corporal-ayuda">{AYUDA_PESO}</p>
          </div>
        </div>
        <div className="peso-corporal-fila">
          <input
            {...atadoAlError("peso")}
            className="peso-corporal-campo"
            inputMode="decimal"
            value={peso}
            onChange={(ev) => {
              setPeso(ev.target.value);
              limpiar("peso");
            }}
          />
          <span className="peso-corporal-unidad">{unidades}</span>
        </div>
        {textoError("peso")}
      </div>
      <AvisoPararMarcas grupos={grupos} />
      <ul style={lista}>
        {pedibles.map((p) => {
          const nombre = nombreDe(p.ejercicioId) ?? p.clave;
          const conLastre = CON_PESO_CORPORAL.includes(p.clave);
          const mancuerna = !conLastre && porMancuerna(p.ejercicioId);
          const conBarra = !conLastre && !mancuerna && ejercicioPorId(p.ejercicioId)?.equipo === "barra";
          // DES-D4-53: la ayuda va en la etiqueta con ícono (lastre, mancuerna o barra), con los textos de D132 y D138.
          const ayuda: { tipo: TipoPeso; texto: string } | null = conLastre
            ? { tipo: "lastre", texto: AYUDA_LASTRE }
            : mancuerna
              ? { tipo: "una-mancuerna", texto: AYUDA_POR_MANCUERNA }
              : conBarra
                ? { tipo: "barra", texto: AYUDA_BARRA_TOTAL }
                : null;
          const idAyuda = `ayuda-carga-${p.clave}`;
          return (
            <li key={p.clave} style={{ border: "1px solid var(--borde)", borderRadius: 8, padding: 12 }}>
              <strong>{nombre}</strong>
              <Referencia id={p.ejercicioId} nombre={nombre} sinParar />
              {/* DES-D4-53: carga y repeticiones en dos columnas iguales, con los campos a la misma altura aunque un
                  rótulo ocupe dos renglones; cada error debajo de su campo y la etiqueta del peso a todo el ancho. */}
              <div className="marcas-campos">
                <label className="marcas-campo">
                  {conLastre
                    ? `Lastre (${unidades}, opcional)`
                    : mancuerna
                      ? `Carga por mancuerna (${unidades})`
                      : `Carga (${unidades})`}
                  <input
                    aria-label={`${conLastre ? "Lastre" : mancuerna ? "Carga por mancuerna" : "Carga"} de ${nombre}`}
                    {...atadoAlError(`carga-${p.clave}`, ayuda === null ? undefined : idAyuda)}
                    inputMode="decimal"
                    style={{ ...campo, display: "block", width: "100%" }}
                    value={cargas[p.clave] ?? ""}
                    onChange={(ev) => {
                      setCargas((c) => ({ ...c, [p.clave]: ev.target.value }));
                      limpiar(`carga-${p.clave}`);
                      setGeneral(null);
                    }}
                  />
                </label>
                <label className="marcas-campo">
                  Repeticiones
                  <input
                    aria-label={`Repeticiones de ${nombreDe(p.ejercicioId) ?? p.clave}`}
                    {...atadoAlError(`reps-${p.clave}`)}
                    inputMode="numeric"
                    style={{ ...campo, display: "block", width: "100%" }}
                    value={reps[p.clave] ?? ""}
                    onChange={(ev) => {
                      setReps((c) => ({ ...c, [p.clave]: ev.target.value }));
                      limpiar(`reps-${p.clave}`);
                      setGeneral(null);
                    }}
                  />
                </label>
                {textoError(`carga-${p.clave}`, "marcas-error-carga")}
                {textoError(`reps-${p.clave}`, "marcas-error-reps")}
                {ayuda !== null && (
                  <EtiquetaPeso id={idAyuda} tipo={ayuda.tipo} texto={ayuda.texto} className="etiqueta-peso-nota" />
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {resumen.length > 0 && (
        <p role="alert" className="marcas-resumen">
          <strong>{resumen.join(" ")}</strong>
        </p>
      )}
      <div className="fila-botones">
        <button className="primario" type="button" style={boton} disabled={guardando} onClick={() => void guardar()}>
          Guardar marcas
        </button>
      </div>
      <button type="button" className="acceso-ancho" style={boton} onClick={alPosponer}>
        Hacerlo después
      </button>
    </main>
  );
}
