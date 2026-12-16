// REQ-F2-21 · TST-F2-080 · TST-F2-081 · TST-F2-082 · TST-F2-084 · TST-F2-085 · TASK-F2-23 · DES-F2-10
// Un apartado de la guía para empezar (DES-F2-10): sus secciones con párrafos, listas, términos, ejemplos que abren la ficha
// del ejercicio y enlaces a otras pantallas. Todo a la vista, sin plegables: los avisos de dolor no se esconden (AF-03).
// Los rangos salen de las mismas tablas que usa la app (PUNTOS_RANGO y los cortes de Fuerza), así no quedan viejos.
import type { ReactNode } from "react";
import { Link, useParams } from "wouter";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { apartadoPorId, type BloqueGuia } from "../../catalogo/guiaPrincipiantes";
import { CORTES_RANGO, type Rango as TipoRango } from "../../domain/atributos";
import { PUNTOS_RANGO, Rango } from "../../ui/Rango";
import { pantalla } from "../estilos";

const RANGOS: readonly TipoRango[] = ["E", "D", "C", "B", "A", "S"];

/** Los puntos de cada rango de Fuerza (PAR-74), con sus cortes propios: "0 a 36", …, "100". */
export function puntosRangoFuerza(): Record<TipoRango, string> {
  const desde = [0, ...CORTES_RANGO.fuerza];
  const puntos = {} as Record<TipoRango, string>;
  RANGOS.forEach((r, i) => {
    const inicio = desde[i] ?? 0;
    const siguiente = desde[i + 1];
    const fin = siguiente === undefined ? 100 : siguiente - 1;
    puntos[r] = inicio === fin ? `${inicio}` : `${inicio} a ${fin}`;
  });
  return puntos;
}

function TablaRangos() {
  const fuerza = puntosRangoFuerza();
  return (
    <>
      <table className="guia-rangos">
        <caption className="solo-lector">Puntos de cada rango</caption>
        <thead>
          <tr>
            <th scope="col">Rango</th>
            <th scope="col">Puntos</th>
            <th scope="col">Fuerza</th>
          </tr>
        </thead>
        <tbody>
          {RANGOS.map((r) => (
            <tr key={r}>
              <th scope="row">
                <Rango rango={r} />
              </th>
              <td>{PUNTOS_RANGO[r]}</td>
              <td>{fuerza[r]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="texto-suave">
        Fuerza tiene sus propios cortes, porque se compara con lo que levanta la mayoría de la gente que entrena.
      </p>
    </>
  );
}

function Bloque({ bloque }: { bloque: BloqueGuia }) {
  switch (bloque.tipo) {
    case "parrafo":
      return <p className="guia-parrafo">{bloque.texto}</p>;
    case "lista":
      return (
        <ul className="guia-lista">
          {bloque.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      );
    case "terminos":
      return (
        <dl className="guia-terminos">
          {bloque.items.map((t) => (
            <div key={t.termino}>
              <dt className="guia-termino">{t.termino}</dt>
              <dd className="guia-termino-texto">{t.texto}</dd>
            </div>
          ))}
        </dl>
      );
    case "ejemplos":
      return (
        <ul className="guia-ejemplos" aria-label={`Ejemplos de ${bloque.patron}`}>
          {bloque.ids.map((id) => {
            const e = ejercicioPorId(id);
            if (e === undefined) return null;
            return (
              <li key={id}>
                <Link href={`/biblioteca/${id}`} className="boton-enlace">
                  {e.nombre}
                </Link>
              </li>
            );
          })}
        </ul>
      );
    case "enlace":
      return (
        <p>
          <Link href={bloque.ruta} className="boton-enlace">
            {bloque.texto}
          </Link>
        </p>
      );
    case "rangos":
      return <TablaRangos />;
  }
}

export default function GuiaApartado({ siNoExiste }: { siNoExiste: ReactNode }) {
  const { id = "" } = useParams<{ id: string }>();
  const apartado = apartadoPorId(id);
  if (apartado === undefined) return <>{siNoExiste}</>;
  return (
    <main style={pantalla}>
      <h1>{apartado.titulo}</h1>
      {apartado.secciones.map((s, i) => (
        // Las secciones son fijas y sin título algunas: el orden es su identidad.
        // biome-ignore lint/suspicious/noArrayIndexKey: lista fija del bundle, nunca se reordena.
        <section key={i} className="guia-apartado-seccion">
          {s.titulo !== undefined && <h2 className="guia-seccion">{s.titulo}</h2>}
          {s.bloques.map((b, j) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: lista fija del bundle, nunca se reordena.
            <Bloque key={j} bloque={b} />
          ))}
        </section>
      ))}
    </main>
  );
}
