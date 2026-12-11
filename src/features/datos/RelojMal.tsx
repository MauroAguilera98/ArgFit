// REQ-F9-11 · TST-F9-029 · TST-F9-030 · TASK-F9-06 · DES-D3-01 · TASK-D4-74
// "Mi reloj estaba mal" (DES-D3-01, D93): se ofrece solo si la app registró datos con una fecha adelantada. Pide confirmación
// y dice qué pasa: la app vuelve a contar con la fecha del dispositivo y no se borra ningún registro. La regla está en
// `data/reloj.ts`; acá solo se muestra y se pide.
import { useEffect, useRef, useState } from "react";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";

type Props = {
  /** La hora más alta que registró la app está más de 1 día adelante de la del dispositivo. */
  adelantado: boolean;
  alCorregir: () => Promise<void>;
};

export function RelojMal({ adelantado, alCorregir }: Props) {
  const [paso, setPaso] = useState<"oferta" | "confirmar" | "hecho">("oferta");
  const [fallo, setFallo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const enCurso = useRef(false);
  const cancelar = useRef<HTMLButtonElement>(null);
  const resultado = useRef<HTMLParagraphElement>(null);

  // El foco sigue a lo que aparece: "Cancelar" de la confirmación al abrirla (AF-06, DES-D4-50) y el resultado al terminar.
  useEffect(() => {
    if (paso === "confirmar") cancelar.current?.focus();
    if (paso === "hecho") resultado.current?.focus();
  }, [paso]);

  async function corregir() {
    if (enCurso.current) return; // un doble toque no corrige dos veces
    enCurso.current = true;
    setOcupado(true);
    setFallo(false);
    try {
      await alCorregir();
      setPaso("hecho");
    } catch {
      // Sin detalle del error (DES-D1-05).
      setFallo(true);
    } finally {
      enCurso.current = false;
      setOcupado(false);
    }
  }

  if (paso === "hecho") {
    return (
      <section className="tarjeta mis-datos-tarjeta" aria-labelledby="reloj-titulo">
        <h2 id="reloj-titulo">Mi reloj estaba mal</h2>
        <p ref={resultado} tabIndex={-1} role="status">
          Listo. ArgFit volvió a contar con la fecha de tu dispositivo. No se borró ningún registro. Si importás un
          respaldo que tenga registros con fecha futura, vas a tener que corregirlo de nuevo.
        </p>
      </section>
    );
  }
  if (!adelantado) return null;
  return (
    <section className="tarjeta mis-datos-tarjeta" aria-labelledby="reloj-titulo">
      <h2 id="reloj-titulo">Mi reloj estaba mal</h2>
      <p>
        ArgFit registró datos con una fecha más adelantada que la de hoy. Mientras tanto, tus semanas, tu racha y tus
        misiones se cuentan con esa fecha.
      </p>
      {paso === "oferta" && (
        <p className="mis-datos-acciones">
          <button type="button" onClick={() => setPaso("confirmar")}>
            Mi reloj estaba mal
          </button>
        </p>
      )}
      {paso === "confirmar" && (
        <section role="alertdialog" aria-labelledby="reloj-confirmar-titulo">
          <h3 id="reloj-confirmar-titulo">¿La fecha y la hora de tu dispositivo ya están bien?</h3>
          <p>
            Si confirmás, ArgFit vuelve a contar con la fecha de tu dispositivo. No se borra ni se cambia ningún
            registro: los que quedaron con fecha futura siguen guardados como están.
          </p>
          <p>
            Tus puntos, tu nivel y tu racha pueden bajar por un tiempo: lo que se contó con la fecha adelantada vuelve a
            contar cuando llegue ese día.
          </p>
          {fallo && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
          {/* "Cancelar" primero (AF-06); la fila de Mis datos ya separa con --espacio-botones. */}
          <p className="mis-datos-acciones">
            <button
              ref={cancelar}
              type="button"
              disabled={ocupado}
              onClick={() => {
                setFallo(false);
                setPaso("oferta");
              }}
            >
              Cancelar
            </button>
            <button
              className="primario"
              type="button"
              aria-disabled={ocupado}
              aria-busy={ocupado}
              onClick={() => void corregir()}
            >
              Sí, corregir
            </button>
          </p>
        </section>
      )}
    </section>
  );
}
