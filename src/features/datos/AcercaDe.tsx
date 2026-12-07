// REQ-F9-08 · REQ-F9-09 · REQ-F2-13 · TST-F9-018 · TST-F9-020 · TST-F9-021 · TST-F2-034 · TASK-F9-01 · TASK-F9-02 · TASK-D4-25
// Pie de "Mis datos": la versión de la app y, en el grupo de prueba, el link al formulario de reportes (D49).
// El link no lleva datos de la persona ni de la app (REQ-F9-07): la versión la copia la persona si quiere.
import { Link } from "wouter";
import { FUENTES_ABIERTAS } from "../../catalogo/creditosAbiertas";
import { boton } from "../estilos";

type Props = {
  version: string;
  /** Link ya validado (`urlReporteValida`); `null` oculta la opción. */
  urlReporte: string | null;
};

const enlaceComoBoton = { ...boton, display: "inline-flex", alignItems: "center", boxSizing: "border-box" } as const;

export function AcercaDe({ version, urlReporte }: Props) {
  return (
    <section aria-labelledby="acerca-de">
      <h2 id="acerca-de">Sobre la app</h2>
      <p>{`Versión ${version}`}</p>
      <p>
        <Link href="/terminos" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Términos y privacidad
        </Link>
      </p>
      {urlReporte !== null && (
        <p>
          <a href={urlReporte} target="_blank" rel="noopener noreferrer" style={enlaceComoBoton}>
            Reportar un problema
          </a>
        </p>
      )}
      {/* REQ-F2-13 (D97): CC BY-SA 4.0 pide nombrar a los autores, la licencia, el origen y los cambios. */}
      <h3>Créditos de las ilustraciones</h3>
      <p>Algunas ilustraciones de ejercicios son obras de otros autores, adaptadas para ArgFit:</p>
      <ul>
        {FUENTES_ABIERTAS.autores.map((a) => (
          <li key={a.nombre}>{`${a.nombre}: ${a.aporte} (${a.url})`}</li>
        ))}
      </ul>
      <p>{`Licencia: ${FUENTES_ABIERTAS.licencia} (${FUENTES_ABIERTAS.licenciaUrl}).`}</p>
      <p>{`Qué cambiamos: ${FUENTES_ABIERTAS.cambios}`}</p>
      <p>
        Esos dibujos adaptados se pueden reutilizar con la misma licencia. El resto de la app no forma parte de ella.
      </p>
    </section>
  );
}
