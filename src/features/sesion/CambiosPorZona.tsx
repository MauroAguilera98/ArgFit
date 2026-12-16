// REQ-F6-05 · TST-F6-152 · TST-F6-157 · TASK-D3-22
// D145, decisión de Mauro (2026-12-16: "También hoy"): el aviso, en la sesión en curso, de los ejercicios que faltaban y
// cambiaron (o salieron) porque cargan la zona del dolor repetido. Texto de salud: borrador para la revisión profesional
// (PAR-45), como los demás de D145.
import { zonaConArticulo } from "../plan/RecordatorioDolorZona";

/** Un puesto de hoy que cambió por la zona del dolor repetido: de qué ejercicio a cuál (`a: null`, salió de la sesión). */
export type CambioDeHoy = { posicion: number; de: string; a: string | null };

/** Lo que dice el aviso: las zonas que se evitan desde hoy y los puestos que cambiaron, con los nombres de los ejercicios. */
export type AvisoZonaHoy = { zonas: readonly string[]; cambios: readonly CambioDeHoy[] };

/** "A", "A y B", "A, B y C". */
const enLista = (nombres: readonly string[]): string =>
  nombres.length <= 1 ? (nombres[0] ?? "") : `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;

/** Une dos avisos: las zonas de los dos y, por puesto, el cambio más nuevo. */
export function unirAvisos(antes: AvisoZonaHoy | null, nuevo: AvisoZonaHoy): AvisoZonaHoy {
  const porPuesto = new Map((antes?.cambios ?? []).map((c) => [c.posicion, c]));
  for (const c of nuevo.cambios) porPuesto.set(c.posicion, c);
  return {
    zonas: [...new Set([...(antes?.zonas ?? []), ...nuevo.zonas])].sort(),
    cambios: [...porPuesto.values()].sort((a, b) => a.posicion - b.posicion),
  };
}

/** El texto del aviso, en párrafos (borrador para la revisión profesional, PAR-45). Sin cambios, vacío. */
export function textoCambiosPorZona(aviso: AvisoZonaHoy): string[] {
  if (aviso.cambios.length === 0) return [];
  const una = aviso.zonas.length <= 1;
  const cambiados = aviso.cambios.filter((c) => c.a !== null);
  const salen = aviso.cambios.filter((c) => c.a === null).map((c) => c.de);
  return [
    `Como el dolor se repitió en ${enLista(aviso.zonas.map(zonaConArticulo))}, cambiamos para hoy los ejercicios que te faltaban y cargan ${
      una ? "esa zona" : "esas zonas"
    }.`,
    ...cambiados.map((c) => `En lugar de ${c.de}, hacés ${c.a}.`),
    ...(salen.length === 0
      ? []
      : [
          `${enLista(salen)} ${salen.length === 1 ? "sale" : "salen"} de la sesión de hoy: no encontramos otro ejercicio que no cargue ${
            una ? "esa zona" : "esas zonas"
          }.`,
        ]),
  ];
}

/** El aviso en la sesión: queda a la vista mientras se hacen los ejercicios. */
export function AvisoCambiosPorZona({ aviso }: { aviso: AvisoZonaHoy }) {
  const [primero, ...resto] = textoCambiosPorZona(aviso);
  if (primero === undefined) return null;
  return (
    <section role="status" aria-label="Cambios de hoy por el dolor repetido" className="aviso aviso-marcado">
      <p>
        <strong>{primero}</strong>
      </p>
      {resto.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </section>
  );
}
