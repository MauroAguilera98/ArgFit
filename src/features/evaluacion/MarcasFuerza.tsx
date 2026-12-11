// REQ-F3-04 · REQ-F3-05 · TST-F3-010 · TST-F3-011 · TST-F3-012 · TST-F3-029 · TST-F3-030 · TST-F3-031 · TST-F3-032 · TASK-F3-02 · TASK-F3-07 · TST-F3-036 · TASK-D4-57 · TST-F3-041 · TASK-D4-58 · TST-F3-040 · TASK-F3-08 · TASK-D4-61 · TASK-D4-64 · TASK-D4-74 · TST-F3-048 · TST-F3-049 · TASK-D3-15 · DES-D4-53
// REQ-F5-22 · TST-F5-083 · TASK-F5-20
// REQ-F3-09 · TASK-F3-09 · DES-F3-03
// Marcas de fuerza opcionales (DES-F3-02): carga y repeticiones (1 a 10) de una serie reciente de cada ejercicio base y el
// peso corporal. Se guarda el 1RM estimado (PAR-24). Nunca se pide ni propone un máximo de 1 repetición al fallo.
// En la dominada se pide el lastre (vacío o 0 = sin lastre): su carga es peso corporal + lastre (PAR-25).
// D132 (DES-F3-02): el resultado de la dominada se muestra como lastre, con el total al lado; un ejercicio base con dos
// mancuernas pide y muestra la carga por mancuerna. Lo guardado no cambia.
// REQ-F3-09: al guardar se pasa directo al resultado, cuya tarjeta de Fuerza muestra el 1RM de cada ejercicio (TST-F3-036).
import { useState } from "react";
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

/** El error a la vista, para atarlo a su campo (PV-18). */
const ID_ERROR_MARCAS = "marcas-error";

export function MarcasFuerza({ pedibles, unidades, alGuardar, alTerminar, alPosponer }: Props) {
  const [cargas, setCargas] = useState<Record<string, string>>({});
  const [reps, setReps] = useState<Record<string, string>>({});
  const [peso, setPeso] = useState("");
  const [error, setError] = useState<string | null>(null);
  // PV-18 (DES-D4-50): el campo al que va atado el error ("peso", "carga-<clave>" o "reps-<clave>"); sin campo, ninguno.
  const [campoError, setCampoError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  /** Muestra el error y lo ata al campo que lo provoca. Devuelve `undefined` para cortar `guardar` con `return`. */
  function fallar(texto: string, campoConError: string | null): undefined {
    setError(texto);
    setCampoError(campoConError);
    return undefined;
  }

  async function guardar() {
    if (guardando) return;
    setError(null);
    setCampoError(null);
    const pesoCent = parsearCentesimas(peso);
    const pesoKg =
      pesoCent === null
        ? Number.NaN
        : (unidades === "kg" ? pesoCent : (cargaEscrita(peso, unidades)?.centesimas ?? 0)) / 100;
    const pesoValido = pesoKg >= RANGOS.pesoMin && pesoKg <= RANGOS.pesoMax;
    const marcas: MarcaCargada[] = [];
    for (const p of pedibles) {
      const c = (cargas[p.clave] ?? "").trim();
      const r = (reps[p.clave] ?? "").trim();
      if (c === "" && r === "") continue;
      let centesimas: number;
      if (CON_PESO_CORPORAL.includes(p.clave)) {
        const lastre = c === "" ? 0 : (cargaEscrita(c, unidades)?.centesimas ?? null);
        if (lastre === null || lastre < 0) return fallar(MENSAJE_LASTRE, `carga-${p.clave}`);
        if (!pesoValido) return fallar(mensajePeso(unidades), "peso");
        centesimas = Math.round(pesoKg * 100) + lastre;
      } else {
        const carga = cargaEscrita(c, unidades);
        if (carga === null || carga.centesimas <= 0) return fallar(MENSAJE_CARGA, `carga-${p.clave}`);
        centesimas = carga.centesimas;
      }
      const n = /^\d+$/.test(r) ? Number(r) : Number.NaN;
      if (!Number.isInteger(n) || n < REPS_MARCA_MIN || n > REPS_MARCA_MAX)
        return fallar(MENSAJE_REPS_MARCA, `reps-${p.clave}`);
      if (unRMEstimado(centesimas, n) === null) return fallar(MENSAJE_CARGA, `carga-${p.clave}`);
      marcas.push({ clave: p.clave, cargaCentesimas: centesimas, reps: n });
    }
    if (marcas.length === 0) return fallar(MENSAJE_SIN_MARCAS, null);
    if (!pesoValido) return fallar(mensajePeso(unidades), "peso");
    setGuardando(true);
    try {
      await alGuardar({ marcas, pesoCorporal: pesoKg });
    } catch {
      setError(MENSAJE_ERROR_GUARDAR);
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

  /** `aria-invalid` y `aria-describedby` de un campo: su ayuda (si tiene) y, si el error es suyo, el error. */
  const atadoAlError = (campo: string, idAyuda?: string) => {
    const conError = error !== null && campoError === campo;
    const ids = [idAyuda, conError ? ID_ERROR_MARCAS : undefined].filter((x) => x !== undefined).join(" ");
    return { "aria-invalid": conError || undefined, "aria-describedby": ids === "" ? undefined : ids };
  };

  return (
    <main style={pantalla}>
      <h1>Marcas de fuerza (opcional)</h1>
      <p>
        Cargá una serie reciente de {REPS_MARCA_MIN} a {REPS_MARCA_MAX} repeticiones. No hace falta probar un máximo: la
        app lo estima.
      </p>
      <p>{AYUDA_REPS}</p>
      <label style={{ display: "block", marginBottom: 12 }}>
        Peso corporal ({unidades})
        <input
          aria-label="Peso corporal"
          {...atadoAlError("peso")}
          inputMode="decimal"
          style={{ ...campo, display: "block" }}
          value={peso}
          onChange={(ev) => setPeso(ev.target.value)}
        />
      </label>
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
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <div style={{ maxWidth: 200 }}>
                  <label>
                    {conLastre
                      ? `Lastre (${unidades}, opcional)`
                      : mancuerna
                        ? `Carga por mancuerna (${unidades})`
                        : `Carga (${unidades})`}
                    <input
                      aria-label={`${conLastre ? "Lastre" : mancuerna ? "Carga por mancuerna" : "Carga"} de ${nombre}`}
                      {...atadoAlError(`carga-${p.clave}`, ayuda === null ? undefined : idAyuda)}
                      inputMode="decimal"
                      style={{ ...campo, display: "block", width: 120 }}
                      value={cargas[p.clave] ?? ""}
                      onChange={(ev) => setCargas((c) => ({ ...c, [p.clave]: ev.target.value }))}
                    />
                  </label>
                  {ayuda !== null && <EtiquetaPeso id={idAyuda} tipo={ayuda.tipo} texto={ayuda.texto} />}
                </div>
                <label>
                  Repeticiones
                  <input
                    aria-label={`Repeticiones de ${nombreDe(p.ejercicioId) ?? p.clave}`}
                    {...atadoAlError(`reps-${p.clave}`)}
                    inputMode="numeric"
                    style={{ ...campo, display: "block", width: 120 }}
                    value={reps[p.clave] ?? ""}
                    onChange={(ev) => setReps((c) => ({ ...c, [p.clave]: ev.target.value }))}
                  />
                </label>
              </div>
            </li>
          );
        })}
      </ul>
      {error !== null && (
        <p role="alert" id={ID_ERROR_MARCAS}>
          <strong>{error}</strong>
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
