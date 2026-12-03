// REQ-F9-08 · REQ-F9-09 · TST-F9-018 · TST-F9-020 · TST-F9-021 · TASK-F9-01 · TASK-F9-02
// Pie de "Mis datos": la versión de la app y, en el grupo de prueba, el link al formulario de reportes (D49).
// El link no lleva datos de la persona ni de la app (REQ-F9-07): la versión la copia la persona si quiere.
import { Link } from "wouter";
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
    </section>
  );
}
