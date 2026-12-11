// REQ-F3-01 · REQ-F3-02 · REQ-F3-05 · REQ-F3-07 · TST-F3-001 · TST-F3-002 · TST-F3-004 · TST-F3-005 · TST-F3-013 · TST-F3-018 · TST-F3-025 · TST-F3-026 · TASK-F3-01 · TASK-F3-04 · TASK-D4-10 · TASK-D4-33 · TASK-D4-34 · TST-F3-027 · TASK-F3-05 · TASK-D4-61
// REQ-F3-09 · TST-F3-042 · TASK-F3-09 · DES-F3-03 · TST-F3-045 · TST-F3-046 · TST-F3-047 · TASK-D4-76 · DES-D4-52
// Recorrido de un test por mediciones (DES-F3-01): una pantalla por medición con la imagen guía, los puntajes como botones
// de 44 px y el recordatorio de parar ante dolor. Cada "Seguir" guarda esa medición; al volver se retoma en la primera sin
// valor. Se puede saltear una pantalla o terminar después: ningún test es obligatorio. Al resolver la última (medida o
// salteada) sigue solo al resultado, sin una pantalla intermedia (REQ-F3-09).
import { useEffect, useRef, useState } from "react";
import { guiaDe, objetivoDe, tieneMarcas } from "../../catalogo/guias";
import { PRUEBAS_MOVILIDAD, type Prueba, type TipoTest } from "../../data/tests";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { TestFisico } from "../../domain/tipos";
import { boton, pantalla } from "../estilos";
import { GuiaTest } from "./GuiaTest";

export const RECORDATORIO_DOLOR = "Si duele, pará y marcá hasta donde llegaste";
/** Cómo tomar la medida y para qué sirve (D107). [SUPUESTO] textos de la revisión de contenido, a confirmar por Mauro. */
export const NOTA_DEL_TEST: Readonly<Record<"movilidad" | "postura", string>> = {
  movilidad:
    "Para estimar mejor el ángulo, filmate de costado o pedile a alguien que mire. Anotá hasta donde llegás sin compensar con otra parte del cuerpo.",
  postura:
    "Es una referencia para elegir ejercicios y ver cómo cambiás con el tiempo: no hay una única postura correcta ni es un diagnóstico.",
};
export const MENSAJE_ELEGIR = "Elegí un puntaje o marcá que no la hiciste (Saltear esta).";

export type PropsRecorrido = {
  titulo: string;
  tipo: Extract<TipoTest, "movilidad" | "postura">;
  pruebas: readonly Prueba[];
  /** El test a medias (o null si todavía no empezó): las mediciones con valor no se vuelven a pedir. */
  test: TestFisico | null;
  alMedir: (clave: string, valor: number) => void | Promise<void>;
  /** Terminó el recorrido (todas medidas o salteadas): sigue al resultado con cuántas quedaron guardadas de cuántas. */
  alTerminar: (resumen: { hechas: number; total: number }) => void;
  /** "Terminar después": vuelve al plan; lo medido queda guardado. */
  alPosponer: () => void;
};

export function Recorrido({ titulo, tipo, pruebas, test, alMedir, alTerminar, alPosponer }: PropsRecorrido) {
  const [saltadas, setSaltadas] = useState<string[]>([]);
  const [elegido, setElegido] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const hechas = pruebas.filter((p) => typeof test?.valores[p.clave] === "number").length;
  const actual = pruebas.find((p) => typeof test?.valores[p.clave] !== "number" && !saltadas.includes(p.clave));
  const numero = actual === undefined ? pruebas.length : pruebas.indexOf(actual) + 1;
  const guia = actual === undefined ? undefined : guiaDe(tipo, actual.clave);
  const objetivo = actual === undefined ? undefined : objetivoDe(tipo, actual.clave);
  const terminado = actual === undefined;
  // Una sola vez: StrictMode corre el efecto dos veces y un rerender no tiene que volver a navegar.
  const avisado = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: se avisa al terminar, con los números de ese momento
  useEffect(() => {
    if (!terminado || avisado.current) return;
    avisado.current = true;
    alTerminar({ hechas, total: pruebas.length });
  }, [terminado]);

  async function seguir() {
    if (actual === undefined || guardando) return;
    if (elegido === null) return setError(MENSAJE_ELEGIR);
    setGuardando(true);
    setError(null);
    try {
      await alMedir(actual.clave, elegido);
      setElegido(null);
    } catch {
      // Sin datos de salud en el aviso (DES-D1-05): solo el aviso genérico.
      setError(MENSAJE_ERROR_GUARDAR);
    } finally {
      setGuardando(false);
    }
  }
  function saltear() {
    if (actual === undefined) return;
    setSaltadas((s) => [...s, actual.clave]);
    setElegido(null);
    setError(null);
  }

  // Mientras se pasa al resultado queda solo el título: sin la pantalla vieja ni un botón que tocar.
  if (actual === undefined) {
    return (
      <main style={pantalla}>
        <h1>{titulo}</h1>
      </main>
    );
  }
  return (
    <main style={pantalla}>
      <h1>{titulo}</h1>
      <p aria-live="polite">
        Medición {numero} de {pruebas.length}
      </p>
      <p>{NOTA_DEL_TEST[tipo]}</p>
      <div
        className="barra-pregunta"
        role="progressbar"
        aria-label="Avance del test"
        aria-valuemin={0}
        aria-valuenow={numero}
        aria-valuemax={pruebas.length}
      >
        <span className="barra-pregunta-relleno" style={{ width: `${(numero / pruebas.length) * 100}%` }} />
      </div>
      <h2>{actual.titulo}</h2>
      <figure style={{ margin: "0 0 12px" }}>
        {/* DES-D4-52: la ilustración nueva con su marca si la guía la tiene; si no, o si no carga, la figura de contorno. */}
        <GuiaTest tipo={tipo} clave={actual.clave} nombre={`Imagen guía: ${actual.consigna}`} guia={guia} />
        <figcaption>
          {actual.consigna}
          {tieneMarcas(tipo, actual.clave) && " Cada punto marca dónde empieza el puntaje que tiene al lado."}
        </figcaption>
      </figure>
      {objetivo !== undefined && (
        <div>
          <p>
            <strong>Qué mide:</strong> {objetivo.mide}
          </p>
          <p>
            <strong>Qué buscás ver:</strong> {objetivo.buscas}
          </p>
        </div>
      )}
      <p role="note">
        <strong>{RECORDATORIO_DOLOR}.</strong>
      </p>
      <fieldset className="medicion-puntajes">
        <legend>Puntaje</legend>
        {actual.criterios.map((c, i) => (
          <button
            // El criterio es único por posición dentro de la prueba.
            key={c}
            type="button"
            className="medicion-puntaje"
            aria-pressed={elegido === i}
            onClick={() => {
              setElegido(i);
              setError(null);
            }}
          >
            <span className="medicion-puntaje-numero" aria-hidden="true">
              {i}
            </span>
            <span>
              <span className="solo-lector">{i}: </span>
              {c}
            </span>
          </button>
        ))}
      </fieldset>
      {error !== null && (
        <p role="alert">
          <strong>{error}</strong>
        </p>
      )}
      {/* TASK-D4-61 (DES-D4-44): la fila común con el principal a la derecha y el acceso secundario debajo. */}
      <div className="fila-botones">
        <button type="button" style={boton} onClick={saltear}>
          Saltear esta
        </button>
        <button className="primario" type="button" style={boton} disabled={guardando} onClick={() => void seguir()}>
          Seguir
        </button>
      </div>
      <button type="button" className="acceso-ancho" style={boton} onClick={alPosponer}>
        Terminar después
      </button>
    </main>
  );
}

type Props = Omit<PropsRecorrido, "titulo" | "tipo" | "pruebas">;

export function TestMovilidad(props: Props) {
  return <Recorrido {...props} titulo="Test de movilidad" tipo="movilidad" pruebas={PRUEBAS_MOVILIDAD} />;
}
