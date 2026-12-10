// REQ-F3-04 · REQ-F3-05 · TST-F3-010 · TST-F3-011 · TST-F3-012 · TST-F3-029 · TST-F3-030 · TST-F3-031 · TST-F3-032 · TASK-F3-02 · TASK-F3-07 · TST-F3-036 · TASK-D4-57
// REQ-F5-22 · TST-F5-083 · TASK-F5-20
// Marcas de fuerza opcionales (DES-F3-02): carga y repeticiones (1 a 10) de una serie reciente de cada ejercicio base y el
// peso corporal. Se guarda el 1RM estimado (PAR-24). Nunca se pide ni propone un máximo de 1 repetición al fallo.
// En la dominada se pide el lastre (vacío o 0 = sin lastre): su carga es peso corporal + lastre (PAR-25).
// D132 (DES-F3-02): el resultado de la dominada se muestra como lastre, con el total al lado; un ejercicio base con dos
// mancuernas pide y muestra la carga por mancuerna. Lo guardado no cambia.
import { useState } from "react";
import { BIBLIOTECA, dosMancuernas, nombreDe } from "../../catalogo/biblioteca";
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
import { boton, campo, lista, pantalla } from "../estilos";
import { Referencia } from "../sesion/Referencia";
import { ResumenMarcas } from "./ResumenMarcas";

type Props = {
  /** Lo que se pide, ya filtrado por zonas y equipo (`marcasPedibles`). */
  pedibles: readonly MarcaPedible[];
  unidades: Unidad;
  alGuardar: (r: { marcas: MarcaCargada[]; pesoCorporal: number }) => void | Promise<void>;
  alPosponer: () => void;
};

/** 1RM para mostrar con un decimal, hacia abajo ("101,3"). */
export const unRMTexto = (centesimas: number): string => kgTexto(Math.floor(centesimas / 10) * 10);
/** 1RM en la unidad del perfil, con un decimal hacia abajo ("101,3 kg" o "223,3 lb"). */
export const rmEnUnidad = (centesimasKg: number, unidades: Unidad): string =>
  unidades === "kg"
    ? `${unRMTexto(centesimasKg)} kg`
    : `${kgTexto(Math.floor(centesimasALb(centesimasKg) / 10) * 10)} lb`;

/** El rango del peso corporal en la unidad del perfil (RANGOS está en kg). */
export const mensajePeso = (unidades: Unidad): string => {
  const en = (kg: number) => (unidades === "kg" ? String(kg) : kgTexto(Math.round(centesimasALb(kg * 100) / 10) * 10));
  return `El peso corporal va de ${en(RANGOS.pesoMin)} a ${en(RANGOS.pesoMax)} ${etiquetaUnidad(unidades)}.`;
};
export const MENSAJE_CARGA = "Escribí la carga con números (por ejemplo 80 u 82,5).";
export const AYUDA_REPS = `Si hacés más de ${REPS_MARCA_MAX} repeticiones, sumá peso (en las dominadas, lastre) hasta quedar entre ${REPS_MARCA_MIN} y ${REPS_MARCA_MAX}.`;
export const MENSAJE_LASTRE = "Escribí el lastre con números, o dejalo vacío si hacés las dominadas sin lastre.";
/** Ejercicios cuya carga es peso corporal + lastre (PAR-25). */
export const CON_PESO_CORPORAL: readonly string[] = ["dominada"];
export const MENSAJE_SIN_MARCAS = "Cargá al menos una marca: son opcionales, pero hace falta una para guardar.";
/** [SUPUESTO] textos de D132. */
export const AYUDA_LASTRE = "Solo el peso que te colgás. Tu peso corporal lo suma la app.";
export const AYUDA_POR_MANCUERNA = "Anotá el peso de una sola mancuerna, no la suma de las dos.";

/** Un ejercicio que se hace con dos mancuernas: su carga se pide y se muestra por mancuerna (`dosMancuernas`, D133). */
export const porMancuerna = (ejercicioId: string): boolean => {
  const ficha = BIBLIOTECA.find((e) => e.id === ejercicioId);
  return ficha !== undefined && dosMancuernas(ficha);
};

/**
 * El texto del resultado de una marca. Dominadas: el lastre (1RM − peso corporal, nunca menos de 0) con el total al lado;
 * dos mancuernas: por mancuerna; el resto, el 1RM. `rm` en centésimas de kg; `pesoCorporalKg` el que se guardó.
 */
export function resultadoMarca(m: {
  clave: string;
  ejercicioId: string;
  rm: number;
  pesoCorporalKg: number;
  unidades: Unidad;
}): string {
  const total = rmEnUnidad(m.rm, m.unidades);
  if (CON_PESO_CORPORAL.includes(m.clave)) {
    const lastre = Math.max(0, m.rm - Math.round(m.pesoCorporalKg * 100));
    return `1RM estimado con ${rmEnUnidad(lastre, m.unidades)} de lastre (${total} contando tu peso corporal)`;
  }
  return porMancuerna(m.ejercicioId) ? `1RM estimado ${total} por mancuerna` : `1RM estimado ${total}`;
}

export function MarcasFuerza({ pedibles, unidades, alGuardar, alPosponer }: Props) {
  const [cargas, setCargas] = useState<Record<string, string>>({});
  const [reps, setReps] = useState<Record<string, string>>({});
  const [peso, setPeso] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [hecho, setHecho] = useState<{ rm: Record<string, number>; pesoCorporalKg: number } | null>(null);

  async function guardar() {
    if (guardando) return;
    setError(null);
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
        if (lastre === null || lastre < 0) return setError(MENSAJE_LASTRE);
        if (!pesoValido) return setError(mensajePeso(unidades));
        centesimas = Math.round(pesoKg * 100) + lastre;
      } else {
        const carga = cargaEscrita(c, unidades);
        if (carga === null || carga.centesimas <= 0) return setError(MENSAJE_CARGA);
        centesimas = carga.centesimas;
      }
      const n = /^\d+$/.test(r) ? Number(r) : Number.NaN;
      if (!Number.isInteger(n) || n < REPS_MARCA_MIN || n > REPS_MARCA_MAX) return setError(MENSAJE_REPS_MARCA);
      if (unRMEstimado(centesimas, n) === null) return setError(MENSAJE_CARGA);
      marcas.push({ clave: p.clave, cargaCentesimas: centesimas, reps: n });
    }
    if (marcas.length === 0) return setError(MENSAJE_SIN_MARCAS);
    if (!pesoValido) return setError(mensajePeso(unidades));
    setGuardando(true);
    try {
      await alGuardar({ marcas, pesoCorporal: pesoKg });
      const rm: Record<string, number> = {};
      for (const m of marcas) rm[m.clave] = unRMEstimado(m.cargaCentesimas, m.reps) ?? 0;
      setHecho({ rm, pesoCorporalKg: pesoKg });
    } catch {
      setError(MENSAJE_ERROR_GUARDAR);
    } finally {
      setGuardando(false);
    }
  }

  if (hecho !== null) {
    // D132: en las dominadas el número grande es el lastre y con dos mancuernas es por mancuerna; la leyenda lo dice entero.
    const filas = Object.entries(hecho.rm).map(([clave, rm]) => {
      const ejercicioId = pedibles.find((p) => p.clave === clave)?.ejercicioId ?? "";
      const conLastre = CON_PESO_CORPORAL.includes(clave);
      const aMostrar = conLastre ? Math.max(0, rm - Math.round(hecho.pesoCorporalKg * 100)) : rm;
      const [valor = "", unidad = ""] = rmEnUnidad(aMostrar, unidades).split(" ");
      return {
        clave,
        nombre: nombreDe(ejercicioId) ?? clave,
        valor,
        unidad,
        leyenda:
          conLastre || porMancuerna(ejercicioId)
            ? resultadoMarca({ clave, ejercicioId, rm, pesoCorporalKg: hecho.pesoCorporalKg, unidades })
            : "1RM estimado",
      };
    });
    return (
      <main style={pantalla}>
        <h1>Marcas de fuerza</h1>
        <p role="status">Marcas guardadas.</p>
        <ResumenMarcas filas={filas} />
      </main>
    );
  }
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
          inputMode="decimal"
          style={{ ...campo, display: "block" }}
          value={peso}
          onChange={(ev) => setPeso(ev.target.value)}
        />
      </label>
      <ul style={lista}>
        {pedibles.map((p) => {
          const nombre = nombreDe(p.ejercicioId) ?? p.clave;
          const conLastre = CON_PESO_CORPORAL.includes(p.clave);
          const mancuerna = !conLastre && porMancuerna(p.ejercicioId);
          const ayuda = conLastre ? AYUDA_LASTRE : mancuerna ? AYUDA_POR_MANCUERNA : null;
          const idAyuda = `ayuda-carga-${p.clave}`;
          return (
            <li key={p.clave} style={{ border: "1px solid var(--borde)", borderRadius: 8, padding: 12 }}>
              <strong>{nombre}</strong>
              <Referencia id={p.ejercicioId} nombre={nombre} abierta />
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
                      aria-describedby={ayuda === null ? undefined : idAyuda}
                      inputMode="decimal"
                      style={{ ...campo, display: "block", width: 120 }}
                      value={cargas[p.clave] ?? ""}
                      onChange={(ev) => setCargas((c) => ({ ...c, [p.clave]: ev.target.value }))}
                    />
                  </label>
                  {ayuda !== null && (
                    <p id={idAyuda} className="ayuda-campo" style={{ marginTop: 4 }}>
                      {ayuda}
                    </p>
                  )}
                </div>
                <label>
                  Repeticiones
                  <input
                    aria-label={`Repeticiones de ${nombreDe(p.ejercicioId) ?? p.clave}`}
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
        <p role="alert">
          <strong>{error}</strong>
        </p>
      )}
      <p>
        <button className="primario" type="button" style={boton} disabled={guardando} onClick={() => void guardar()}>
          Guardar marcas
        </button>{" "}
        <button type="button" style={boton} onClick={alPosponer}>
          Hacerlo después
        </button>
      </p>
    </main>
  );
}
