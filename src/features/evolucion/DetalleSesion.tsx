// REQ-F10-10 · REQ-F10-14 · TST-F10-019 · TST-F10-030 · TASK-F10-03 · TASK-F10-08 · DES-F10-03 · DES-F10-07
// El detalle de una sesión terminada (DES-F10-03): sus ejercicios con las series hechas. Lo usan el historial reciente y
// el día de la constancia (DES-F10-07), así los dos muestran lo mismo. Sin XP (D60).
import { nombreDe } from "../../catalogo/biblioteca";
import type { SesionDelHistorial } from "../../domain/evolucion";
import type { EjercicioPropio } from "../../domain/tipos";

export const TIPO_TEXTO = { fuerza: "Fuerza", movilidad: "Movilidad", postura: "Postura" } as const;
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** "45 min · 3 ejercicios", "se cerró sola · 2 ejercicios". */
export const duracionYEjercicios = (s: SesionDelHistorial): string =>
  `${s.cerradaSola ? "se cerró sola" : s.minutos === null ? "sin duración" : `${s.minutos} min`} · ${plural(s.ejercicios, "ejercicio", "ejercicios")}`;

export function DetalleSesion({
  sesion,
  propios,
}: {
  sesion: SesionDelHistorial;
  propios: readonly Pick<EjercicioPropio, "id" | "nombre">[];
}) {
  if (sesion.detalle.length === 0) return <p>Esta sesión no tiene series de trabajo.</p>;
  return (
    <ul className="evolucion-detalle">
      {sesion.detalle.map((d) => (
        <li key={d.ejercicioId}>
          <strong>{nombreDe(d.ejercicioId, propios) ?? "Un ejercicio tuyo"}</strong>
          <span className="evolucion-detalle-series">{d.series.join(" · ")}</span>
        </li>
      ))}
    </ul>
  );
}
