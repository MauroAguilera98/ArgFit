// REQ-F5-11 · REQ-F5-21 · TST-F5-049 · TST-F5-050 · TST-F5-053 · TST-F5-054 · TASK-F5-09 · TASK-F5-10 · DES-D4-25 · DES-D4-28 · REQ-F5-25 · TST-F5-074 · TASK-F5-16 · TASK-D4-52 · TST-F5-078 · TST-F5-079 · TASK-F5-18 · TASK-D4-60 · REQ-F5-11 · TST-F5-087 · TST-F5-088 · TASK-D4-70 · DES-D4-47 · TASK-D4-75 · DES-D4-51 · TST-F5-089
// Un bloque de ejercicios de a uno (D86, D102): barra de avance, el ejercicio actual con su ilustración, sus pasos y su tiempo,
// "Listo" (lo marca, se guarda en la sesión) y "Pasar" (sigue sin marcarlo, solo vale en esta pantalla). Si el bloque es
// opcional (calentamiento, estiramientos, refuerzo de postura) se puede saltear entero. La lista completa es opcional (`sinLista`): la movilidad y la fuerza no la muestran.
import { Fragment, type ReactNode, useEffect, useRef, useState } from "react";
import { boton } from "../estilos";
import { ListaMarcable, type PasoLista } from "./Movilidad";
import { Referencia } from "./Referencia";

/** "el calentamiento", "los estiramientos", "el refuerzo de postura": el nombre del bloque con su artículo. */
export const conArticulo = (titulo: string): string => {
  const n = titulo.toLowerCase();
  return n === "estiramientos" || n === "ejercicios" ? `los ${n}` : `el ${n}`;
};

type Props = {
  titulo: string;
  pasos: readonly PasoLista[];
  marcas: readonly string[];
  soloLectura: boolean;
  alMarcar: (clave: string) => void;
  /** Bloque opcional: lleva la etiqueta y se puede saltear entero (D102). */
  opcional?: boolean;
  /** Sin la lista plegada de ejercicios: la sesión de fuerza no muestra lo que viene (D128, TST-F5-078). */
  sinLista?: boolean;
  /** Se llama cuando el bloque pasa de tener un ejercicio pendiente a no tenerlo (hecho, pasado o salteado). */
  alResolver?: () => void;
  /**
   * Solo la movilidad (DES-D4-47): en el último ejercicio pendiente el botón principal dice "Terminar" y "Pasar" también
   * cierra; `alTerminar(clave, marcar)` lo atiende quien llama. `ocupado` apaga los dos botones mientras guarda.
   * Sin esta prop todo sigue como antes.
   */
  alTerminarUltimo?: (clave: string, marcar: boolean) => void;
  ocupado?: boolean;
  /** Lo que va debajo del bloque; recibe si el ejercicio a la vista es el último pendiente de la acción de arriba. */
  pie?: (esUltimo: boolean) => ReactNode;
};

export function PasoAPaso({
  titulo,
  pasos,
  marcas,
  soloLectura,
  alMarcar,
  opcional = false,
  sinLista = false,
  alResolver,
  alTerminarUltimo,
  ocupado = false,
  pie,
}: Props) {
  const [pasados, setPasados] = useState<string[]>([]);
  const resuelto = (p: PasoLista) => marcas.includes(p.clave) || pasados.includes(p.clave);
  const actual = pasos.find((p) => !resuelto(p));
  const resueltos = pasos.filter(resuelto).length;
  // Es el último solo si hay quien lo atienda (DES-D4-47); en la fuerza queda siempre en falso.
  const esUltimo =
    alTerminarUltimo !== undefined && actual !== undefined && pasos.filter((p) => !resuelto(p)).length === 1;
  const nombreBloque = titulo.toLowerCase();
  // Avisa solo en el paso de pendiente a resuelto, no al montar un bloque que ya llega resuelto; "Listo" cuenta cuando
  // la marca llega por `marcas`, no en el toque.
  const pendiente = actual !== undefined;
  const habiaPendiente = useRef(pendiente);
  const aviso = useRef(alResolver);
  aviso.current = alResolver;
  useEffect(() => {
    if (habiaPendiente.current && !pendiente) aviso.current?.();
    habiaPendiente.current = pendiente;
  }, [pendiente]);

  return (
    <Fragment>
      <section aria-label={titulo} className="paso-bloque">
        <div className="paso-bloque-cabecera">
          <h2 className="paso-bloque-titulo">{titulo}</h2>
          {opcional && <span className="chip">Opcional</span>}
        </div>
        <div
          className="barra-pregunta"
          role="progressbar"
          aria-label={`Avance: ${titulo}`}
          aria-valuemin={0}
          aria-valuemax={pasos.length}
          aria-valuenow={resueltos}
          aria-valuetext={`${resueltos} de ${pasos.length}`}
        >
          <span
            className="barra-pregunta-relleno"
            style={{ width: `${pasos.length > 0 ? (resueltos / pasos.length) * 100 : 0}%` }}
          />
        </div>
        {actual !== undefined ? (
          <article className="tarjeta paso-movilidad" aria-label={`Ejercicio actual: ${titulo}`}>
            <p className="paso-movilidad-numero">
              Ejercicio {resueltos + 1} de {pasos.length}
            </p>
            <h3 className="paso-movilidad-texto">{actual.nombre}</h3>
            <p className="texto-suave paso-movilidad-texto">{actual.segundos} s</p>
            <Referencia id={actual.ejercicioId} nombre={actual.nombre} />
            <div className="paso-movilidad-acciones">
              <button
                type="button"
                className="paso-movilidad-boton"
                style={boton}
                disabled={soloLectura || ocupado}
                aria-label={`Pasar: ${actual.nombre}`}
                onClick={() =>
                  esUltimo ? alTerminarUltimo?.(actual.clave, false) : setPasados((x) => [...x, actual.clave])
                }
              >
                Pasar
              </button>
              <button
                type="button"
                className="primario paso-movilidad-boton"
                style={boton}
                disabled={soloLectura || ocupado}
                aria-label={esUltimo ? "Terminar" : `Listo: ${actual.nombre}`}
                onClick={() => (esUltimo ? alTerminarUltimo?.(actual.clave, true) : alMarcar(actual.clave))}
              >
                {esUltimo ? "Terminar" : "Listo"}
              </button>
            </div>
            {opcional && (
              <button
                type="button"
                className="paso-bloque-saltear"
                style={boton}
                disabled={soloLectura}
                onClick={() => setPasados(pasos.filter((p) => !marcas.includes(p.clave)).map((p) => p.clave))}
              >
                Saltear {conArticulo(titulo)}
              </button>
            )}
          </article>
        ) : (
          <p role="note">
            {pasos.length > 0 && resueltos === pasos.length && pasos.every((p) => marcas.includes(p.clave))
              ? `Listo: hiciste ${conArticulo(titulo).startsWith("los ") ? "todos" : "todo"} ${conArticulo(titulo)}.`
              : `Resolviste ${conArticulo(titulo)}.`}
          </p>
        )}
        {!sinLista && (
          <details>
            {/* DES-D4-35: dice de qué bloque es, para no repetir el "Ver todos los ejercicios" de la fuerza. */}
            {/* TASK-D4-60: el bloque de la sesión de movilidad se llama "Ejercicios": ahí no hay de qué bloque decir. */}
            <summary className="desplegable">
              {titulo === "Ejercicios"
                ? "Ver todos los ejercicios"
                : `Ver los ejercicios de ${conArticulo(titulo)}`.replace("de el ", "del ")}
            </summary>
            <ListaMarcable
              titulo={`Lista de ${nombreBloque}`}
              pasos={pasos}
              marcas={marcas}
              soloLectura={soloLectura}
              alMarcar={alMarcar}
            />
          </details>
        )}
      </section>
      {pie?.(esUltimo)}
    </Fragment>
  );
}
