// REQ-F6-05 · TST-F6-150 · TASK-D3-21
// D145, "Pero que cada 7 dias avise" (Mauro, 2026-12-16): el recordatorio, en el inicio, de una zona que la sesión del día
// sigue evitando por el dolor repetido. Texto de salud: borrador para la revisión profesional (PAR-45).
import { Link } from "wouter";

export type RecordatorioVisible = {
  id: string;
  zona: string;
  /** Nombres de los ejercicios que bloqueó y siguen sin desbloquear; vacía si vence sola (seguidilla sin bloqueo). */
  ejercicios: readonly string[];
};

/** La zona con su artículo; las que no son una parte del cuerpo con nombre propio van como "la zona …". */
const ZONA_CON_ARTICULO: Readonly<Record<string, string>> = {
  lumbar: "la zona lumbar",
  cervical: "la zona cervical",
  hombro: "el hombro",
  codo: "el codo",
  muñeca: "la muñeca",
  cadera: "la cadera",
  rodilla: "la rodilla",
  tobillo: "el tobillo",
};
export const zonaConArticulo = (zona: string): string => ZONA_CON_ARTICULO[zona] ?? `la zona ${zona}`;

/** "A", "A y B", "A, B y C". */
const enLista = (nombres: readonly string[]): string =>
  nombres.length <= 1 ? (nombres[0] ?? "") : `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;

/** El texto del recordatorio, en párrafos (borrador para la revisión profesional, PAR-45). */
export function textoRecordatorioDolorZona(r: Pick<RecordatorioVisible, "zona" | "ejercicios">): string[] {
  const zona = zonaConArticulo(r.zona);
  const uno = r.ejercicios.length === 1;
  return [
    `Por el dolor que se repitió en ${zona}, la app sigue sin proponerte ejercicios de carga alta para esa zona.`,
    r.ejercicios.length === 0
      ? "Vuelven a proponerse solos a los 14 días de la última sesión con ese dolor."
      : `Si ya no te duele, podés desbloquear ${enLista(r.ejercicios)} desde Mis rutinas: editá una rutina, ${
          uno ? "sumalo" : "sumalos"
        } y confirmá el desbloqueo (${uno ? "arranca" : "arrancan"} con 30 % menos de carga).`,
    "Si el dolor sigue o vuelve, consultá a un profesional de la salud.",
  ];
}

/** Un recordatorio por zona, con acceso a Mis rutinas (donde se desbloquea) y "Entendido" (visto hasta la marca siguiente). */
export function RecordatorioDolorZona({
  recordatorio,
  alEntendido,
}: {
  recordatorio: RecordatorioVisible;
  alEntendido: () => void;
}) {
  const [primero, ...resto] = textoRecordatorioDolorZona(recordatorio);
  return (
    <section
      role="status"
      aria-label={`Recordatorio: dolor repetido en ${zonaConArticulo(recordatorio.zona)}`}
      className="aviso aviso-marcado"
    >
      <p>
        <strong>{primero}</strong>
      </p>
      {resto.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <p className="fila-botones">
        {recordatorio.ejercicios.length > 0 && (
          <Link href="/plan/rutinas" className="boton-enlace">
            Ir a Mis rutinas
          </Link>
        )}
        <button type="button" onClick={alEntendido}>
          Entendido
        </button>
      </p>
    </section>
  );
}
