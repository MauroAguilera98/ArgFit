// REQ-F10-10 · REQ-F10-14 · TST-F10-019 · TST-F10-020 · TST-F10-030 · TST-F10-033 · TASK-F10-10 · TASK-F10-09 · TASK-F10-08 · DES-F10-03 · DES-F10-07
// El detalle de una sesión terminada (DES-F10-03, DES-F10-07): una tarjeta con el tipo, el nombre del día de la rutina, si
// quedó cortada, la duración y los ejercicios, y por ejercicio sus series, con las iguales seguidas juntas ("4 series ·
// 8 × 62,5 kg"). Lo muestra el día que se toca en el mapa de constancia. Sin XP (D60).
import type { ReactNode } from "react";
import { nombreDe } from "../../catalogo/biblioteca";
import type { SesionDelHistorial } from "../../domain/evolucion";
import type { EjercicioPropio } from "../../domain/tipos";

export const TIPO_TEXTO = { fuerza: "Fuerza", movilidad: "Movilidad", postura: "Postura" } as const;
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** "45 min · 3 ejercicios", "se cerró sola · 2 ejercicios". */
export const duracionYEjercicios = (s: SesionDelHistorial): string =>
  `${duracion(s)} · ${plural(s.ejercicios, "ejercicio", "ejercicios")}`;
const duracion = (s: SesionDelHistorial): string =>
  s.cerradaSola ? "se cerró sola" : s.minutos === null ? "sin duración" : `${s.minutos} min`;

/** `desde`: el lugar de la primera serie del grupo, que además sirve de clave. */
export type GrupoDeSeries = { texto: string; veces: number; desde: number };

/** Junta las series iguales seguidas: ["8 × 60 kg", "8 × 60 kg", "6 × 60 kg"] da 2 de "8 × 60 kg" y 1 de "6 × 60 kg". */
export function agruparSeries(series: readonly string[]): GrupoDeSeries[] {
  const grupos: GrupoDeSeries[] = [];
  series.forEach((texto, desde) => {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.texto === texto) ultimo.veces += 1;
    else grupos.push({ texto, veces: 1, desde });
  });
  return grupos;
}

export function DetalleSesion({
  sesion,
  propios,
  pie = null,
}: {
  sesion: SesionDelHistorial;
  propios: readonly Pick<EjercicioPropio, "id" | "nombre">[];
  /** Lo que va al final de la tarjeta: corregir o borrar (REQ-F5-08). */
  pie?: ReactNode;
}) {
  const tipo = TIPO_TEXTO[sesion.tipo];
  return (
    <article
      className="sesion-dia"
      data-tipo={sesion.tipo === "fuerza" ? "fuerza" : "movilidad"}
      data-cortada={sesion.cortada ? "si" : undefined}
      aria-label={`${sesion.nombreDia ?? tipo}${sesion.cortada ? ", cortada" : ""}: ${duracionYEjercicios(sesion)}`}
    >
      <header className="sesion-dia-cabeza">
        <div className="sesion-dia-etiquetas">
          <span className="sesion-dia-tipo">{tipo}</span>
          {sesion.cortada && <span className="sesion-dia-cortada">Cortada</span>}
        </div>
        {sesion.nombreDia !== null && <h4 className="sesion-dia-nombre">{sesion.nombreDia}</h4>}
        <dl className="sesion-dia-datos">
          <div>
            <dt>Duración</dt>
            <dd>{duracion(sesion)}</dd>
          </div>
          <div>
            <dt>Ejercicios</dt>
            <dd>{sesion.ejercicios}</dd>
          </div>
        </dl>
      </header>
      {sesion.detalle.length === 0 ? (
        <p className="sesion-dia-vacia">Esta sesión no tiene series de trabajo.</p>
      ) : (
        <ul className="sesion-dia-ejercicios">
          {sesion.detalle.map((d) => (
            <li key={d.ejercicioId}>
              <div className="sesion-dia-ejercicio">
                <strong>{nombreDe(d.ejercicioId, propios) ?? "Un ejercicio tuyo"}</strong>
                <span className="sesion-dia-cuantas">{plural(d.series.length, "serie", "series")}</span>
              </div>
              <ul className="sesion-dia-series">
                {agruparSeries(d.series).map((g) => (
                  <li key={g.desde} className="sesion-dia-serie">
                    {g.veces > 1 && <span className="sesion-dia-veces">{g.veces} series</span>}
                    {g.texto}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      {pie}
    </article>
  );
}
