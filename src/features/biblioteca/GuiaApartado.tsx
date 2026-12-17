// REQ-F2-21 · TST-F2-080 · TST-F2-081 · TST-F2-082 · TST-F2-084 · TST-F2-085 · TASK-F2-23 · TASK-F2-25 · TASK-F2-29 · DES-F2-10
// Un apartado de la guía para empezar (DES-F2-10): sus secciones con párrafos, listas, términos (en Patrones, con ejemplos
// que abren la ficha del ejercicio) y enlaces a otras pantallas. Todo a la vista, sin plegables: los avisos de dolor no se esconden (AF-03).
// Los rangos salen de las mismas tablas que usa la app (PUNTOS_RANGO y los cortes de Fuerza), así no quedan viejos.
// Cada sección va en su tarjeta; la de aviso, en la caja de "Cuándo parar" de la ficha. Los enlaces seguidos van juntos en
// una fila de botones y, al pie, "Siguiente" abre el apartado que sigue en el índice (TASK-F2-25). Los términos y las listas
// tienen la misma estética en todos los apartados: cada uno en su renglón, con la barra amarilla, pedido de Mauro (TASK-F2-29).
import type { ReactNode } from "react";
import { Link, useParams } from "wouter";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import {
  APARTADOS_GUIA,
  apartadoPorId,
  type BloqueGuia,
  rutaApartado,
  type SeccionGuia,
} from "../../catalogo/guiaPrincipiantes";
import { CORTES_RANGO, type Rango as TipoRango } from "../../domain/atributos";
import { IconoFlechaDerecha } from "../../ui/Iconos";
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

/** Los ejemplos de un patrón, debajo de su explicación: botones que abren la ficha. La lista se nombra para el lector de
 * pantalla ("Ejemplos de piernas"); a la vista no lleva rótulo, porque los botones ya muestran qué son (TASK-F2-29). */
function Ejemplos({ patron, ids }: { patron: string; ids: readonly string[] }) {
  return (
    <ul className="guia-ejemplos" aria-label={`Ejemplos de ${patron}`}>
      {ids.map((id) => {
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
              <dd className="guia-termino-texto">
                {t.texto}
                {t.ejemplos !== undefined && <Ejemplos patron={t.ejemplos.patron} ids={t.ejemplos.ids} />}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "enlace":
      // Los enlaces van en su fila (`Enlaces`): este caso no se dibuja suelto.
      return null;
    case "rangos":
      return <TablaRangos />;
  }
}

/** Los bloques de una sección, con los enlaces seguidos juntos en una fila de botones, como el resto de la app (AF-05). */
function Bloques({ bloques }: { bloques: readonly BloqueGuia[] }) {
  const grupos: (BloqueGuia | Extract<BloqueGuia, { tipo: "enlace" }>[])[] = [];
  for (const b of bloques) {
    const ultimo = grupos.at(-1);
    if (b.tipo !== "enlace") grupos.push(b);
    else if (Array.isArray(ultimo)) ultimo.push(b);
    else grupos.push([b]);
  }
  return (
    <>
      {grupos.map((g, i) =>
        Array.isArray(g) ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: lista fija del bundle, nunca se reordena.
          <div key={i} className="fila-botones">
            {g.map((e) => (
              <Link key={e.ruta} href={e.ruta} className="boton-enlace">
                {e.texto}
              </Link>
            ))}
          </div>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: lista fija del bundle, nunca se reordena.
          <Bloque key={i} bloque={g} />
        ),
      )}
    </>
  );
}

function Seccion({ seccion }: { seccion: SeccionGuia }) {
  const titulo = seccion.titulo !== undefined && <h2 className="guia-seccion">{seccion.titulo}</h2>;
  // El aviso no se esconde ni se pliega (AF-03): es la caja de "Cuándo parar" de la ficha, con su borde ámbar.
  const clase = seccion.aviso === true ? "aviso-parar guia-apartado-seccion" : "tarjeta guia-apartado-seccion";
  return (
    <section className={clase}>
      {titulo}
      <Bloques bloques={seccion.bloques} />
    </section>
  );
}

export default function GuiaApartado({ siNoExiste }: { siNoExiste: ReactNode }) {
  const { id = "" } = useParams<{ id: string }>();
  const apartado = apartadoPorId(id);
  if (apartado === undefined) return <>{siNoExiste}</>;
  const siguiente = APARTADOS_GUIA[APARTADOS_GUIA.indexOf(apartado) + 1];
  return (
    <main style={pantalla}>
      <h1>{apartado.titulo}</h1>
      {apartado.secciones.map((s, i) => (
        // Las secciones son fijas y sin título algunas: el orden es su identidad.
        // biome-ignore lint/suspicious/noArrayIndexKey: lista fija del bundle, nunca se reordena.
        <Seccion key={i} seccion={s} />
      ))}
      {siguiente !== undefined && (
        <nav className="guia-siguiente" aria-label="Siguiente apartado">
          <Link href={rutaApartado(siguiente.id)} className="boton-enlace guia-siguiente-enlace">
            <span className="guia-indice-texto">
              <span className="texto-suave guia-siguiente-rotulo">Siguiente</span>
              <span className="guia-indice-titulo">{siguiente.titulo}</span>
            </span>
            <IconoFlechaDerecha />
          </Link>
        </nav>
      )}
    </main>
  );
}
