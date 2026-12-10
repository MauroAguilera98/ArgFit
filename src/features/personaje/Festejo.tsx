// REQ-F7-12 · REQ-F11-01 · TST-F7-030 · TST-F7-031 · TASK-F7-01 · TASK-D4-57
// Aviso de festejo al subir de nivel o de rango, y de logros nuevos (DES-D3-08, DES-F11-01, DES-D4-40): un solo aviso con todo
// junto en la ventana emergente común, se cierra con 1 toque y no tapa el registro de una sesión en curso (espera a que
// termine). Sin sonidos.

import { tituloDeLogro } from "../../domain/logros";
import { type Festejo as DatosFestejo, NOMBRE_ATRIBUTO, sePuedeFestejar } from "../../domain/personaje";
import { IconoFlechaArriba, IconoMedalla } from "../../ui/Iconos";
import { Rango } from "../../ui/Rango";
import { Ventana } from "../../ui/Ventana";

type Props = {
  festejo: DatosFestejo | null;
  /** Ids de logros nuevos todavía sin avisar. */
  logros?: readonly string[];
  /** Hay una sesión en curso: el aviso espera. */
  enCurso: boolean;
  alCerrar: () => void | Promise<void>;
};

export function Festejo({ festejo, logros = [], enCurso, alCerrar }: Props) {
  const hayAlgo = festejo !== null || logros.length > 0;
  if (!hayAlgo || !sePuedeFestejar(enCurso)) return null;
  return (
    <Ventana idTitulo="titulo-festejo">
      <div className="festejo-circulo" aria-hidden="true">
        <IconoMedalla />
      </div>
      <h2 id="titulo-festejo" className="festejo-titulo">
        ¡Buen trabajo!
      </h2>
      <ul className="festejo-lista">
        {festejo?.nivel != null && (
          <li>
            <IconoFlechaArriba className="festejo-icono" />
            <span>Subiste al nivel {festejo.nivel}.</span>
          </li>
        )}
        {festejo?.rangos.map((r) => (
          <li key={r.atributo}>
            <IconoFlechaArriba className="festejo-icono" />
            <span>{NOMBRE_ATRIBUTO[r.atributo]} subió al</span>
            <Rango rango={r.rango} />
          </li>
        ))}
        {logros.map((id) => (
          <li key={id}>
            <IconoMedalla className="festejo-icono" />
            <span className="texto-suave">Logro nuevo</span>
            <strong>{tituloDeLogro(id)}</strong>
          </li>
        ))}
      </ul>
      <p className="tarjeta-rutina-acciones ventana-acciones-derecha">
        <button type="button" className="primario" onClick={() => void alCerrar()}>
          Cerrar
        </button>
      </p>
    </Ventana>
  );
}
