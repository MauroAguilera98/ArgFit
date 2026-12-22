// REQ-F3-06 · REQ-F3-08 · REQ-F3-09 · TST-F3-015 · TST-F3-016 · TST-F3-017 · TST-F3-020 · TST-F3-021 · TST-F3-022 · TST-F3-023 · TST-F3-024 · TST-F3-034 · TST-F3-035 · TASK-F3-03 · TASK-D4-57 · TST-F3-037 · TST-F3-038 · TST-F3-039 · TASK-D4-58 · TST-F1-099 · TST-F1-100 · TASK-D4-72 · DES-D4-49
// TST-F3-036 · TST-F3-042 · TST-F3-043 · TST-F3-044 · TASK-F3-09
// Resultado de los tests en tarjetas (DES-F3-03, DES-D4-40): una por test con el puntaje, la insignia de rango (PAR-21), la
// barra y la fecha (sin el puntaje anterior, D134); movilidad suma una fila por zona. Una sola acción por tarjeta. Solo presentación:
// no bloquea nada; la tarjeta de Fuerza resume la última carga de marcas (DES-D4-41). La sugerencia de re-test se puede descartar y las propuestas del plan se aceptan una por una.
// Al llegar recién guardado, el puntaje del test nuevo cuenta desde 0 y la insignia cae como un sello (ideas originales).
import { EJERCICIOS_BASE, type Rango as TipoRango } from "../../domain/atributos";
import type { Propuesta } from "../../domain/recomendaciones";
import { diasParaRetest, resultadoDe, sugerirRetest } from "../../domain/retest";
import { diaLogico } from "../../domain/tiempo";
import type { TestFisico, Unidad } from "../../domain/tipos";
import { fechaLegible } from "../../ui/fechas";
import { PUNTOS_RANGO, Rango } from "../../ui/Rango";
import { useCuenta } from "../../ui/useCuenta";
import { pantalla } from "../estilos";
import { Recomendaciones } from "../plan/Recomendaciones";
import { filasDeMarcas, ResumenMarcas } from "./ResumenMarcas";

type Tipo = "movilidad" | "postura" | "resistencia";

type Props = {
  tests: readonly TestFisico[];
  /** `máx(ahora, meta.maxAhora)`. */
  ahoraEf: number;
  /** Lunes de la semana en que se descartó la sugerencia (`meta.retestDescartado`), o null. */
  descartadoEn: string | null;
  propuestas: readonly Propuesta[];
  /** Unidad del perfil, para las marcas de fuerza. */
  unidades: Unidad;
  /** Lo que se guardó al terminar el test del que se viene (DES-F3-03), o null si se abrió de otro modo. */
  confirmacion?: string | null;
  alRehacer: (tipo: Tipo | "fuerza") => void;
  alDescartarRetest: () => void | Promise<void>;
  alAceptar: (p: Propuesta, sugerencia?: string) => void | Promise<void>;
  alRechazar: (p: Propuesta) => void | Promise<void>;
};

const RANGOS: readonly TipoRango[] = ["E", "D", "C", "B", "A", "S"];
const NOMBRE_ZONA: Record<string, string> = {
  hombros: "Hombros",
  toracica: "Columna torácica",
  cadera: "Cadera",
  isquiotibiales: "Isquiotibiales",
  tobillos: "Tobillos",
};

/** Para quien hoy hace 0 flexiones (REQ-F3-03, D154): por dónde empezar. `[SUPUESTO]` texto (PAR-45). */
export const TEXTO_CERO_FLEXIONES =
  "Para llegar a la primera flexión, sumá a tu rutina Flexiones inclinadas, con las manos en un banco o una mesa firme. Cuanto más alto el apoyo, más fácil.";

const fechaTexto = (f: number | null) => (f === null ? "" : fechaLegible(diaLogico(f)));

function Barra({
  puntaje,
  rango,
  fina = false,
  estreno = false,
}: {
  puntaje: number;
  rango: TipoRango;
  fina?: boolean;
  estreno?: boolean;
}) {
  return (
    <div
      className={`resultado-barra barra-rango-${rango.toLowerCase()}${fina ? " resultado-barra-fina" : ""}`}
      aria-hidden="true"
      data-estreno={estreno || undefined}
    >
      <span style={{ width: `${Math.max(0, Math.min(100, puntaje))}%` }} />
    </div>
  );
}

/**
 * El test que se acaba de guardar, para que su tarjeta se estrene (DES-F3-03): el más reciente, si es de movilidad,
 * postura o resistencia y la confirmación dice que se guardó algo. Abriendo el resultado de otro modo, ninguno.
 */
export function estrenoDe(tests: readonly TestFisico[], confirmacion: string | null): Tipo | null {
  if (confirmacion === null || /no se guardó/.test(confirmacion)) return null;
  const ultimo = tests.reduce<TestFisico | null>((a, t) => (a === null || t.fecha > a.fecha ? t : a), null);
  const tipo = ultimo?.tipo;
  return tipo === "movilidad" || tipo === "postura" || tipo === "resistencia" ? tipo : null;
}

/** El número grande: con estreno cuenta desde 0 (solo dibujo; el lector lee el valor final de `solo-lector`). */
function Numero({ puntaje, estreno }: { puntaje: number; estreno: boolean }) {
  const visto = useCuenta(estreno ? puntaje : 0);
  if (!estreno) return <span className="resultado-numero">{puntaje}</span>;
  return (
    <>
      <span className="solo-lector">{puntaje}</span>
      <span className="resultado-numero" aria-hidden="true">
        {visto}
      </span>
    </>
  );
}

/** Puntaje principal de una tarjeta: número grande, "de 100" e insignia. Sin medir, solo el texto. */
function Principal({
  nombre,
  puntaje,
  rango,
  estreno = false,
}: {
  nombre: string;
  puntaje: number | null;
  rango: TipoRango | null;
  estreno?: boolean;
}) {
  return (
    <ul className="resultado-lista">
      <li>
        <span className="solo-lector">{nombre}</span>
        {puntaje === null || rango === null ? (
          <span className="texto-suave">Sin medir</span>
        ) : (
          <>
            <div className="resultado-principal" data-estreno={estreno || undefined}>
              <Numero puntaje={puntaje} estreno={estreno} />
              <span className="resultado-de">de 100</span>
              <span className="resultado-sello">
                <Rango rango={rango} />
              </span>
            </div>
            <Barra puntaje={puntaje} rango={rango} estreno={estreno} />
          </>
        )}
      </li>
    </ul>
  );
}

function Encabezado({ id, titulo, fecha }: { id: string; titulo: string; fecha: number | null }) {
  return (
    <div className="resultado-encabezado">
      <h2 id={id}>{titulo}</h2>
      {fecha !== null && <span className="texto-suave">{fechaTexto(fecha)}</span>}
    </div>
  );
}

function Accion({ texto, alTocar }: { texto: string; alTocar: () => void }) {
  return (
    <div className="fila-botones">
      <button type="button" onClick={alTocar}>
        {texto}
      </button>
    </div>
  );
}

export function Resultado({
  tests,
  ahoraEf,
  descartadoEn,
  propuestas,
  unidades,
  confirmacion = null,
  alRehacer,
  alDescartarRetest,
  alAceptar,
  alRechazar,
}: Props) {
  const mov = resultadoDe(tests, "movilidad");
  const pos = resultadoDe(tests, "postura");
  const res = resultadoDe(tests, "resistencia");
  const ultimo = (tipo: TestFisico["tipo"]) =>
    tests
      .filter((t) => t.tipo === tipo)
      .reduce<TestFisico | null>((a, t) => (a === null || t.fecha > a.fecha ? t : a), null);
  const ultimaFuerza = ultimo("fuerza");
  const ultimaResistencia = ultimo("resistencia");
  const filasFuerza =
    ultimaFuerza === null
      ? []
      : filasDeMarcas({
          rm: ultimaFuerza.valores,
          ejercicioDe: (clave) => (Object.hasOwn(EJERCICIOS_BASE, clave) ? EJERCICIOS_BASE[clave] : undefined),
          pesoCorporalKg: ultimaFuerza.pesoCorporal,
          unidades,
        });
  const faltan = diasParaRetest(tests, ahoraEf);
  const sugerir = sugerirRetest(tests, descartadoEn, ahoraEf);
  const estreno = estrenoDe(tests, confirmacion);
  return (
    <main style={pantalla}>
      <h1>Resultado de tus tests</h1>
      {confirmacion !== null && <p role="status">{confirmacion}</p>}
      {sugerir ? (
        <section role="status" className="tarjeta resultado-retest">
          <p>Pasaron 4 semanas desde tu último test: es buen momento para repetirlo.</p>
          <div className="fila-botones">
            <button type="button" className="primario" onClick={() => alRehacer("movilidad")}>
              Rehacer ahora
            </button>
            <button type="button" onClick={() => void alDescartarRetest()}>
              Ahora no
            </button>
          </div>
        </section>
      ) : (
        faltan !== null && (
          <p className="texto-suave">
            {faltan > 0
              ? `Próximo test sugerido en ${faltan} ${faltan === 1 ? "día" : "días"}.`
              : "Ya podés rehacer tus tests."}
          </p>
        )
      )}
      <div className="resultado-tarjetas">
        <section className="tarjeta resultado-tarjeta" aria-labelledby="titulo-movilidad-resultado">
          <Encabezado id="titulo-movilidad-resultado" titulo="Movilidad" fecha={mov.fecha} />
          <Principal
            nombre="Movilidad (global)"
            puntaje={mov.puntaje}
            rango={mov.rango}
            estreno={estreno === "movilidad"}
          />
          {mov.zonas.length > 0 && (
            <ul className="resultado-lista">
              {mov.zonas.map((z) => (
                <li key={z.zona} className="resultado-zona">
                  <div className="resultado-zona-fila">
                    <span className="resultado-zona-nombre">
                      <span>{NOMBRE_ZONA[z.zona] ?? z.zona}</span>
                      {z.asimetria && <span className="resultado-asimetria">Asimetría entre lados</span>}
                    </span>
                    <span className="resultado-zona-valor">
                      {z.puntaje === null ? (
                        <span className="texto-suave">Sin medir</span>
                      ) : (
                        <strong>{z.puntaje}</strong>
                      )}
                      {z.rango !== null && <Rango rango={z.rango} compacta />}
                    </span>
                  </div>
                  {z.puntaje !== null && z.rango !== null && <Barra puntaje={z.puntaje} rango={z.rango} fina />}
                </li>
              ))}
            </ul>
          )}
          <Accion
            texto={mov.puntaje === null ? "Hacer el test de movilidad" : "Rehacer el test de movilidad"}
            alTocar={() => alRehacer("movilidad")}
          />
        </section>
        <div className="resultado-par">
          <section className="tarjeta resultado-tarjeta" aria-labelledby="titulo-postura-resultado">
            <Encabezado id="titulo-postura-resultado" titulo="Postura" fecha={pos.fecha} />
            <Principal nombre="Postura" puntaje={pos.puntaje} rango={pos.rango} estreno={estreno === "postura"} />
            <Accion
              texto={pos.puntaje === null ? "Hacer el chequeo de postura" : "Rehacer el chequeo de postura"}
              alTocar={() => alRehacer("postura")}
            />
          </section>
          <section className="tarjeta resultado-tarjeta" aria-labelledby="titulo-resistencia-resultado">
            <Encabezado id="titulo-resistencia-resultado" titulo="Resistencia" fecha={res.fecha} />
            <Principal
              nombre="Resistencia"
              puntaje={res.puntaje}
              rango={res.rango}
              estreno={estreno === "resistencia"}
            />
            {ultimaResistencia?.valores.flexiones === 0 && <p>{TEXTO_CERO_FLEXIONES}</p>}
            <Accion
              texto={res.puntaje === null ? "Hacer la prueba de resistencia" : "Rehacer la prueba de resistencia"}
              alTocar={() => alRehacer("resistencia")}
            />
          </section>
        </div>
        <section className="tarjeta resultado-tarjeta" aria-labelledby="titulo-fuerza-resultado">
          {ultimaFuerza !== null && filasFuerza.length > 0 ? (
            <>
              <Encabezado id="titulo-fuerza-resultado" titulo="Fuerza" fecha={ultimaFuerza.fecha} />
              <ResumenMarcas filas={filasFuerza} enTarjeta={false} />
              <Accion texto="Actualizar marcas de fuerza" alTocar={() => alRehacer("fuerza")} />
            </>
          ) : (
            <>
              <div className="resultado-encabezado">
                <h2 id="titulo-fuerza-resultado">Fuerza</h2>
                <span className="chip">Opcional</span>
              </div>
              <p className="texto-suave resultado-fuerza-texto">
                Cargá una serie reciente de cada ejercicio base y la app estima tu 1RM.
              </p>
              <Accion texto="Cargar marcas de fuerza" alTocar={() => alRehacer("fuerza")} />
            </>
          )}
        </section>
      </div>
      <Recomendaciones propuestas={propuestas} alAceptar={alAceptar} alRechazar={alRechazar} />
      <details className="tarjeta resultado-rangos">
        <summary className="desplegable ayuda">Qué significa cada rango</summary>
        <ul className="resultado-lista">
          {RANGOS.map((r) => (
            <li key={r}>
              <Rango rango={r} />
              <span>{PUNTOS_RANGO[r]}</span>
            </li>
          ))}
        </ul>
      </details>
    </main>
  );
}
