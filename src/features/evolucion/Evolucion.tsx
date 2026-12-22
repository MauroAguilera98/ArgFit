// REQ-F10-06 · TST-F10-048 · TASK-D2-07
// REQ-F10-03 · TST-F10-005 · TST-F10-006 · TASK-F10-11 · DES-F10-01 · TASK-D4-58 · TASK-D4-61 · TASK-D4-63 · TASK-D4-73 · TASK-D4-79
// REQ-F10-13 · TST-F10-028 · TST-F10-029 · TASK-F10-07 · REQ-F1-10 · TST-F1-069 · TASK-D4-46 · TASK-D4-48 · TASK-D4-53 · DES-D4-36
// REQ-F10-07 · TST-F10-013 · TASK-F10-03
// REQ-F10-01 · REQ-F10-02 · REQ-F10-03 · REQ-F10-04 · TST-F10-001 · TST-F10-002 · TST-F10-003 · TST-F10-005 · TST-F10-007 · TASK-F10-01
// Pantalla de evolución (DES-F10-01): un gráfico por atributo, el test de movilidad por mes, la carga por ejercicio y la XP por
// semana. Solo lee: los puntos salen de las funciones de `domain/evolucion.ts`. Sin datos en el rango dice qué hace falta.
// Cada atributo es un panel plegable (DES-F10-06): cerrado al entrar, con el último puntaje y el rango en el encabezado.
import { type ReactNode, useId, useState } from "react";
import { Link } from "wouter";
import { nombreDe } from "../../catalogo/biblioteca";
import {
  RANGOS_FECHAS,
  type RangoFechas,
  resumenCarga,
  serieAtributo,
  serieEjercicio,
  testsPorMes,
  textoCentesimas,
  xpPorSemana,
} from "../../domain/evolucion";
import { ATRIBUTOS_ORDEN, NOMBRE_ATRIBUTO } from "../../domain/personaje";
import type {
  Atributo,
  EjercicioPropio,
  PuntajeMedido,
  Serie,
  TestFisico,
  Unidad,
  VersionRutina,
} from "../../domain/tipos";
import type { HechosXp, ResultadoXp } from "../../domain/xp";
import { BarraVacia } from "../../ui/BarraVacia";
import { mesLegible } from "../../ui/fechas";
import { Grafico } from "../../ui/Grafico";
import { IconoChevronAbajo } from "../../ui/Iconos";
import { Rango } from "../../ui/Rango";
import { boton, campoSelect, lista, pantalla } from "../estilos";
import { CorregirSesion, type ServiciosCorreccion } from "./CorregirSesion";
import { ResumenEvolucion } from "./ResumenEvolucion";

export type DatosEvolucion = {
  puntajes: readonly PuntajeMedido[];
  tests: readonly TestFisico[];
  series: readonly Serie[];
  hechos: HechosXp;
  propios: readonly (Pick<EjercicioPropio, "id" | "nombre"> & Partial<Pick<EjercicioPropio, "modo" | "paso">>)[];
  /** Versiones de rutina: de ahí sale el nombre del día de cada sesión del historial (DES-F10-03). */
  versiones?: readonly VersionRutina[];
  unidad: Unidad;
  ahora: number;
  /** `xpTotal(hechos, ahora)` ya calculada por la ruta (DES-D1-07); si falta, se calcula acá. */
  xp?: ResultadoXp;
};

type Props = {
  datos: DatosEvolucion;
  /** DES-D4-36: la tarjeta "Tu semana" ya dibujada por la ruta, para que esta pantalla no lea datos. */
  semana?: ReactNode;
  /** Corregir o borrar series y sesiones desde el detalle de un día (REQ-F5-08); sin servicios, solo se mira. */
  correccion?: ServiciosCorreccion;
};

type Vista = "atributos" | "tests" | "carga" | "xp";
const VISTAS: readonly { id: Vista; nombre: string }[] = [
  { id: "atributos", nombre: "Atributos" },
  { id: "tests", nombre: "Test por mes" },
  { id: "carga", nombre: "Carga por ejercicio" },
  { id: "xp", nombre: "XP por semana" },
];

// La disciplina no lleva acceso: el plan ya está en la barra de pestañas (DES-D4-34).
const FALTA: Record<Atributo, { texto: string; ruta?: string; enlace?: string }> = {
  fuerza: {
    texto: "Todavía no hay medidas de fuerza. Cargá tus marcas para ver tu evolución.",
    ruta: "/evaluacion/fuerza",
    enlace: "Ir a las marcas de fuerza",
  },
  movilidad: {
    texto: "Todavía no hay medidas. Hacé tu primer test para ver tu movilidad.",
    ruta: "/evaluacion/movilidad",
    enlace: "Ir al test de movilidad",
  },
  postura: {
    texto: "Todavía no hay medidas. Hacé tu primer chequeo para ver tu postura.",
    ruta: "/evaluacion/postura",
    enlace: "Ir al chequeo de postura",
  },
  resistencia: {
    texto: "Todavía no hay medidas. Hacé tu primer test para ver tu resistencia.",
    ruta: "/evaluacion/resistencia",
    enlace: "Ir al test de resistencia",
  },
  disciplina: {
    texto: "Todavía no hay medidas. Tu disciplina se mide con tus primeras sesiones.",
  },
};

export function Evolucion({ datos, semana = null, correccion }: Props) {
  const [vista, setVista] = useState<Vista>("atributos");
  // [SUPUESTO] DES-F10-06: todos los atributos arrancan cerrados; abrirlos es solo de la pantalla y no se guarda.
  const [abiertos, setAbiertos] = useState<readonly Atributo[]>([]);
  const [rango, setRango] = useState<RangoFechas>("6m");
  const [mes, setMes] = useState<string | null>(null);
  const ejercicios = [...new Set(datos.series.filter((s) => !s.calentamiento).map((s) => s.ejercicioId))].sort();
  const [ejercicio, setEjercicio] = useState<string | null>(null);
  const elegido = ejercicio ?? ejercicios[0] ?? null;
  const ahoraEf = Math.max(datos.ahora, datos.hechos.maxAhora);
  return (
    <main style={pantalla}>
      <h1>Tu evolución</h1>
      <ResumenEvolucion
        datos={{
          sesiones: datos.hechos.sesiones,
          series: datos.series,
          planes: datos.hechos.planes,
          pausas: datos.hechos.pausas,
          versiones: datos.versiones ?? [],
          propios: datos.propios,
          unidad: datos.unidad,
          ahoraEf,
          pieDeSesion:
            correccion === undefined
              ? undefined
              : (id) => (
                  <CorregirSesion
                    sesionId={id}
                    series={datos.series}
                    propios={datos.propios}
                    unidad={datos.unidad}
                    servicios={correccion}
                  />
                ),
        }}
        semana={semana}
      />
      <h2>Tus gráficos</h2>
      <nav aria-label="Qué ver" className="fila-botones">
        {VISTAS.map((v) => (
          <button key={v.id} type="button" style={boton} aria-pressed={vista === v.id} onClick={() => setVista(v.id)}>
            {v.nombre}
          </button>
        ))}
      </nav>
      {/* TASK-D4-61 y DES-D4-54: va debajo de "Tus gráficos", así que el rótulo no repite "de los gráficos". */}
      <div className="evolucion-selector">
        <label>
          <span className="evolucion-selector-rotulo">Período</span>
          <select style={campoSelect} value={rango} onChange={(e) => setRango(e.target.value as RangoFechas)}>
            {RANGOS_FECHAS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      {vista === "atributos" &&
        ATRIBUTOS_ORDEN.map((a) => (
          <PanelAtributo
            key={a}
            atributo={a}
            puntajes={datos.puntajes}
            tests={datos.tests}
            rango={rango}
            ahoraEf={ahoraEf}
            abierto={abiertos.includes(a)}
            alternar={() => setAbiertos((xs) => (xs.includes(a) ? xs.filter((x) => x !== a) : [...xs, a]))}
          />
        ))}

      {vista === "tests" &&
        (() => {
          const meses = testsPorMes(datos.tests);
          if (meses.length === 0) {
            return (
              <section aria-label="Test por mes">
                <p>{FALTA.movilidad.texto}</p>
                <Link href="/evaluacion/movilidad" className="boton-enlace">
                  {FALTA.movilidad.enlace}
                </Link>
              </section>
            );
          }
          const abierto = meses.find((m) => m.mes === mes);
          return (
            <section aria-label="Test por mes">
              <h2>Movilidad por mes</h2>
              <ul style={lista}>
                {meses.map((m) => (
                  <li key={m.mes}>
                    <button
                      type="button"
                      style={boton}
                      aria-pressed={mes === m.mes}
                      onClick={() => setMes(mes === m.mes ? null : m.mes)}
                    >
                      {mesLegible(m.mes)}: {m.puntaje} de 100
                    </button>
                  </li>
                ))}
              </ul>
              {abierto !== undefined && (
                <table className="evolucion-tabla">
                  <caption>Zonas de {mesLegible(abierto.mes)} contra el mes anterior</caption>
                  <thead>
                    <tr>
                      <th scope="col">Zona</th>
                      <th scope="col">Puntaje</th>
                      <th scope="col">Diferencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {abierto.zonas.map((z) => (
                      <tr key={z.zona}>
                        <th scope="row">{z.zona}</th>
                        <td>{z.puntaje}</td>
                        <td>
                          {z.diferencia === null
                            ? "sin mes anterior"
                            : z.diferencia > 0
                              ? `+${z.diferencia}`
                              : String(z.diferencia)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          );
        })()}

      {vista === "carga" &&
        (elegido === null ? (
          <>
            <p>Todavía no hay series registradas.</p>
            <BarraVacia />
          </>
        ) : (
          (() => {
            const s = serieEjercicio(datos.series, elegido, datos.unidad, rango, ahoraEf);
            const nombre = nombreDe(elegido, datos.propios) ?? "Un ejercicio tuyo";
            const medida =
              s.tipo === "1rm"
                ? `Peso máximo estimado en ${s.unidad}`
                : s.tipo === "reps"
                  ? "Repeticiones máximas"
                  : "Mejor tiempo en segundos";
            return (
              <section aria-label="Carga por ejercicio">
                <div className="evolucion-selector">
                  <label>
                    <span className="evolucion-selector-rotulo">Ejercicio</span>
                    <select style={campoSelect} value={elegido} onChange={(e) => setEjercicio(e.target.value)}>
                      {ejercicios.map((id) => (
                        <option key={id} value={id}>
                          {nombreDe(id, datos.propios) ?? "Un ejercicio tuyo"}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {s.puntos.length === 0 ? (
                  <p>No hay registros de {nombre} en este período.</p>
                ) : (
                  <Grafico
                    titulo={`${nombre}: ${medida}`}
                    tipo="linea"
                    puntos={s.puntos}
                    resumen={resumenCarga(s)}
                    columnaValor={
                      s.tipo === "1rm" ? `1RM (${s.unidad})` : s.tipo === "reps" ? "Repeticiones" : "Segundos"
                    }
                    formato={s.tipo === "1rm" ? textoCentesimas : undefined}
                  />
                )}
                {s.nota !== null && <p role="note">{s.nota}</p>}
              </section>
            );
          })()
        ))}

      {vista === "xp" &&
        (() => {
          const semanas = xpPorSemana(
            datos.hechos,
            rango === "todo" ? "todo" : rango === "3m" ? "12s" : rango,
            datos.ahora,
            datos.xp,
          );
          return (
            <section aria-label="XP por semana">
              <Grafico
                titulo="XP por semana"
                tipo="barras"
                puntos={semanas.map((s) => ({
                  fecha: s.semana,
                  valor: s.xp,
                  etiqueta: s.etiqueta,
                  marca:
                    s.estado === "en pausa"
                      ? ("pausa" as const)
                      : s.estado === "cumplida"
                        ? ("cumplida" as const)
                        : null,
                }))}
                resumen={`${semanas.length} semanas: ${semanas.filter((s) => s.estado === "cumplida").length} cumplidas y ${semanas.filter((s) => s.estado === "en pausa").length} en pausa.`}
                columnaValor="XP"
              />
            </section>
          );
        })()}
    </main>
  );
}

type PropsPanel = {
  atributo: Atributo;
  puntajes: readonly PuntajeMedido[];
  tests: readonly TestFisico[];
  rango: RangoFechas;
  ahoraEf: number;
  abierto: boolean;
  alternar: () => void;
};

/** Un atributo plegable (REQ-F10-13): el encabezado dice el último puntaje y el rango; el gráfico se arma al abrirlo. */
function PanelAtributo({ atributo, puntajes, tests, rango, ahoraEf, abierto, alternar }: PropsPanel) {
  const idBoton = useId();
  const idPanel = useId();
  const s = serieAtributo(puntajes, atributo, rango, ahoraEf, tests);
  const nombre = NOMBRE_ATRIBUTO[atributo];
  const primero = s.puntos[0];
  const ultimo = s.puntos[s.puntos.length - 1];
  const estado =
    ultimo === undefined ? (
      "sin medidas"
    ) : (
      <>
        {ultimo.valor} · {s.rango === null ? "sin rango" : <Rango rango={s.rango} enFrase />}
      </>
    );
  return (
    <div className="panel-plegable panel-atributo">
      <h3>
        <button
          type="button"
          id={idBoton}
          className="panel-encabezado"
          aria-expanded={abierto}
          aria-controls={idPanel}
          onClick={alternar}
        >
          <span>
            {nombre} <span className="panel-atributo-estado">· {estado}</span>
          </span>
          <IconoChevronAbajo />
        </button>
      </h3>
      <section id={idPanel} aria-label={nombre} hidden={!abierto} className="panel-cuerpo">
        {abierto &&
          (primero === undefined || ultimo === undefined ? (
            <>
              <p>{FALTA[atributo].texto}</p>
              {(() => {
                const { ruta, enlace } = FALTA[atributo];
                return ruta === undefined ? null : (
                  <Link href={ruta} className="boton-enlace">
                    {enlace}
                  </Link>
                );
              })()}
            </>
          ) : (
            <Grafico
              titulo={nombre}
              tipo="linea"
              puntos={s.puntos.map((p) => ({ ...p }))}
              lineas={s.lineas.map((l) => ({ valor: l.desde, nombre: l.rango }))}
              resumen={`${nombre}: de ${primero.valor} a ${ultimo.valor} en ${RANGOS_FECHAS.find((r) => r.id === rango)?.nombre.toLowerCase()}, rango ${s.rango}`}
              columnaValor="Puntaje"
            />
          ))}
      </section>
    </div>
  );
}
