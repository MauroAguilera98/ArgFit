// REQ-F1-14 · TST-F1-036 · TST-F1-037 · TASK-D4-17 · DES-D4-09
// Resumen de las respuestas del perfil al terminar el cuestionario: una fila por pregunta con "Cambiar" y el botón para
// seguir al plan. Solo muestra lo respondido: no lo interpreta ni da consejos.
import { type CampoPerfil, camposDelPerfil, ZONA_NINGUNA } from "../../domain/puedeEntrenar";
import type { Perfil } from "../../domain/tipos";
import { boton, pantalla } from "../estilos";

type Props = {
  perfil: Perfil;
  alCambiar: (campo: CampoPerfil) => void;
  alConfirmar: () => void;
};

const ETIQUETA: Record<CampoPerfil, string> = {
  objetivo: "Objetivo",
  experiencia: "Nivel de experiencia",
  lugar: "Dónde entrenás",
  equipo: "Equipo en casa",
  dias: "Días por semana",
  minutos: "Minutos por sesión",
  sentado: "Seis horas o más sentado",
  zonas: "Zonas sensibles",
  sexo: "Sexo",
  unidades: "Unidad de carga",
};

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function valorDe(c: CampoPerfil, p: Perfil): string {
  switch (c) {
    case "objetivo":
      return mayuscula(p.objetivo);
    case "experiencia":
      return mayuscula(p.experiencia);
    case "lugar":
      return p.lugar === "casa" ? "Casa con equipo" : "Gimnasio";
    case "equipo":
      return p.equipo.map(mayuscula).join(", ");
    case "dias":
      return String(p.diasPorSemana);
    case "minutos":
      return `${p.minutosPorSesion} minutos`;
    case "sentado":
      return p.trabajoSentado ? "Sí" : "No";
    case "zonas":
      return p.zonasSensibles.includes(ZONA_NINGUNA) ? "Ninguna" : p.zonasSensibles.map(mayuscula).join(", ");
    case "sexo":
      return p.sexo === "" ? "Sin indicar" : mayuscula(p.sexo);
    case "unidades":
      return p.unidades;
  }
}

export function ResumenPerfil({ perfil, alCambiar, alConfirmar }: Props) {
  return (
    <main style={pantalla}>
      <h1>Revisá tus respuestas</h1>
      <p>Así vas a empezar. Podés cambiar cualquiera ahora, o después en Mi perfil.</p>
      <dl className="resumen-perfil">
        {camposDelPerfil(perfil.lugar).map((c) => (
          <div key={c} className="resumen-fila">
            <dt>{ETIQUETA[c]}</dt>
            <dd>{valorDe(c, perfil)}</dd>
            <button
              type="button"
              style={boton}
              aria-label={`Cambiar: ${ETIQUETA[c].toLowerCase()}`}
              onClick={() => alCambiar(c)}
            >
              Cambiar
            </button>
          </div>
        ))}
      </dl>
      <button className="primario" type="button" style={{ ...boton, width: "100%" }} onClick={alConfirmar}>
        Confirmar y ver mi plan
      </button>
    </main>
  );
}
