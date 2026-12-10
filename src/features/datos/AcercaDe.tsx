// REQ-F2-18 · TST-F2-055 · TASK-D4-59 · DES-D4-42 · REQ-F9-08 · REQ-F9-09 · REQ-F9-12 · TST-F9-031 · TST-F9-032 · TASK-F9-07 · REQ-F2-13 · TST-F9-018 · TST-F9-020 · TST-F9-021 · TST-F2-034 · TASK-F9-01 · TASK-F9-02 · TASK-D4-25 · TASK-D4-54 · DES-D4-37
// Pie de "Mis datos": la versión de la app y, en el grupo de prueba, el link al formulario de reportes (D49).
// El link no lleva datos de la persona ni de la app (REQ-F9-07): la versión la copia la persona si quiere.
// DES-D4-37: es un panel plegable (cerrado al entrar) con la versión a la vista en el encabezado.
import { useId, useState } from "react";
import { Link } from "wouter";
import { FUENTES_ABIERTAS } from "../../catalogo/creditosAbiertas";
import { FUENTES, LIMITES } from "../../catalogo/fundamentos";
import { IconoChevronAbajo } from "../../ui/Iconos";
import { AvisoIlustraciones } from "../biblioteca/AvisoIlustraciones";

type Props = {
  version: string;
  /** Link ya validado (`urlReporteValida`); `null` oculta la opción. */
  urlReporte: string | null;
};

export const MENSAJE_ERROR_FUNDAMENTOS = "No se pudo armar el archivo. Probá de nuevo.";

export function AcercaDe({ version, urlReporte }: Props) {
  const [estado, setEstado] = useState<"" | "armando" | "listo" | "error">("");
  // Cerrado al entrar, como los demás paneles (DES-D4-37).
  const [abierto, setAbierto] = useState(false);
  const idPanel = useId();
  // El armado del archivo va en un módulo aparte que se pide recién al tocar el botón.
  const descargar = async () => {
    setEstado("armando");
    try {
      const { descargarFundamentos } = await import("./fundamentosArchivo");
      descargarFundamentos(version);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  };
  return (
    <section aria-labelledby="acerca-de" className="panel-plegable acerca-panel">
      <h2 id="acerca-de">
        <button
          type="button"
          className="panel-encabezado"
          aria-expanded={abierto}
          aria-controls={idPanel}
          onClick={() => setAbierto((a) => !a)}
        >
          <span className="acerca-titulo">
            <span>Sobre la app</span>
            <span className="acerca-version">{`Versión ${version}`}</span>
          </span>
          <IconoChevronAbajo />
        </button>
      </h2>
      <div id={idPanel} hidden={!abierto} className="panel-cuerpo acerca-cuerpo">
        <div className="acerca-accesos">
          <Link href="/terminos" className="boton-enlace">
            Términos y privacidad
          </Link>
          {urlReporte !== null && (
            <a href={urlReporte} target="_blank" rel="noopener noreferrer" className="boton-enlace">
              Reportar un problema
            </a>
          )}
        </div>
        {/* REQ-F9-12 (D111): en qué se apoya la app y hasta dónde llega; las direcciones van como texto. */}
        <details className="acerca-seccion">
          <summary className="acerca-desplegable">Fuentes y límites</summary>
          <p>
            Las decisiones de la app sobre carga, descanso, calentamiento, tests y postura se apoyan en estas fuentes.
            No es una indicación médica.
          </p>
          <h3>Fuentes</h3>
          <ul>
            {FUENTES.map((f) => (
              <li key={`${f.tema}-${f.url}`}>
                {`${f.tema}: ${f.cita} (${f.url}).${f.nota === undefined ? "" : ` ${f.nota}`}`}
              </li>
            ))}
          </ul>
          <h3>Límites</h3>
          <ul>
            {LIMITES.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </details>
        <div className="acerca-descarga">
          <div className="mis-datos-acciones">
            <button type="button" onClick={descargar} disabled={estado === "armando"}>
              Descargar el resumen de fundamentos
            </button>
          </div>
          <p>
            El archivo explica el porqué de cada decisión de la app, las buenas prácticas y para qué está cada
            ejercicio. Se arma en tu dispositivo.
          </p>
          {estado === "listo" && <p role="status">Archivo descargado.</p>}
          {estado === "error" && <p role="alert">{MENSAJE_ERROR_FUNDAMENTOS}</p>}
        </div>
        {/* REQ-F2-13 (D98): CC BY-SA 4.0 pide nombrar a los autores, la licencia, el origen y los cambios. */}
        <details className="acerca-seccion">
          <summary className="acerca-desplegable">
            <h3>Créditos de las ilustraciones</h3>
          </summary>
          {/* REQ-F2-18 (D135): cómo se hicieron las ilustraciones nuevas y que pueden tener errores. */}
          <p>
            Las ilustraciones que se descargan se hicieron con un generador de imágenes y cada una se revisó contra los
            pasos de su ficha.
          </p>
          <AvisoIlustraciones urlReporte={urlReporte} />
          <p>Algunas ilustraciones de ejercicios son obras de otros autores, adaptadas para ArgFit:</p>
          <ul>
            {FUENTES_ABIERTAS.autores.map((a) => (
              <li key={a.nombre}>{`${a.nombre}: ${a.aporte} (${a.url})`}</li>
            ))}
          </ul>
          <p>{`Licencia: ${FUENTES_ABIERTAS.licencia} (${FUENTES_ABIERTAS.licenciaUrl}).`}</p>
          <p>{`Qué cambiamos: ${FUENTES_ABIERTAS.cambios}`}</p>
          <p>
            Esos dibujos adaptados se pueden reutilizar con la misma licencia. El resto de la app no forma parte de
            ella.
          </p>
        </details>
      </div>
    </section>
  );
}
