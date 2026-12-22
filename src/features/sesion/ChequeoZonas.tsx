// REQ-F6-10 · REQ-F5-16 · TST-F6-028 · TST-F6-029 · TST-F6-030 · TST-F6-031 · TASK-F5-04 · TST-F5-044 · TASK-F5-06 · TASK-D4-74
// Chequeo de zonas al empezar (DES-F5-04): una fila por zona declarada y la escala de 0 a 10. Con 1 zona, elegir el número
// es el único toque. Con 4 o más muestra qué ejercicios salen y por cuáles se cambian; con 7 o más propone descansar.
// Muestra y pide; la sesión adaptada la calcula `adaptarDia` (dominio), que entra como `adaptar`.
import { useEffect, useRef, useState } from "react";
import { nombreDe } from "../../catalogo/biblioteca";
import type { ChequeoZonas as Chequeo, SesionAdaptada } from "../../domain/adaptarDia";
import { RANGOS } from "../../domain/validacion";
import { boton, pantalla } from "../estilos";

type Props = {
  /** Zonas declaradas (sin "ninguna"). Sin zonas no se pregunta nada. */
  zonas: readonly string[];
  adaptar: (chequeo: Chequeo) => SesionAdaptada;
  /** Empezar con esta sesión (la planificada o la adaptada) y lo que marcó la persona. */
  alEmpezar: (chequeo: Chequeo, adaptada: SesionAdaptada) => void;
  /** "Descansar hoy": no se crea ninguna sesión; el chequeo se guarda para las misiones del día. */
  alDescansar: (chequeo: Chequeo) => void;
  /** Movilidad suave en lugar de la de fuerza: el chequeo se guarda para no proponer nada que mueva la zona que duele. */
  alMovilidad: (chequeo: Chequeo) => void;
  nombres?: (id: string) => string;
  /** La sesión se está abriendo: los botones que la empiezan se anuncian ocupados. */
  ocupado?: boolean;
};

/** Al lado de "Seguir" mientras falta marcar alguna zona (DES-D4-50). [SUPUESTO] texto. */
export const MOTIVO_SEGUIR_ZONAS = "Marcá cómo está cada zona para seguir.";

const ESCALA = Array.from({ length: RANGOS.dolorMax - RANGOS.dolorMin + 1 }, (_v, i) => i + RANGOS.dolorMin);

export function ChequeoZonas({ zonas, adaptar, alEmpezar, alDescansar, alMovilidad, nombres, ocupado = false }: Props) {
  // Mientras se abre la sesión, los botones que la empiezan se anuncian ocupados (REQ-F5-16, TST-F5-044).
  const siOcupado = ocupado ? ({ "aria-disabled": "true", "aria-busy": "true" } as const) : {};
  const [valores, setValores] = useState<Record<string, number>>({});
  const [propuesta, setPropuesta] = useState<{ chequeo: Chequeo; adaptada: SesionAdaptada } | null>(null);
  const nombre = nombres ?? ((id: string) => nombreDe(id) ?? "un ejercicio tuyo");
  const sinPreguntar = useRef(false);

  // Se empieza directo solo si no hay nada que explicar y queda al menos un ejercicio que hacer.
  function seguir(chequeo: Chequeo) {
    const adaptada = adaptar(chequeo);
    if (adaptada.zonasAEvitar.length === 0 && !adaptada.proponerDescanso && adaptada.ejercicios.length > 0) {
      alEmpezar(chequeo, adaptada);
    } else setPropuesta({ chequeo, adaptada });
  }

  // Sin zonas declaradas no hay pregunta (TST-F6-031): se sigue con la sesión tal como está, salvo que haya un dolor
  // reciente en una zona no declarada (D38) o que no quede ningún ejercicio: ahí se explica antes.
  useEffect(() => {
    if (zonas.length === 0 && !sinPreguntar.current) {
      sinPreguntar.current = true;
      seguir({});
    }
  });

  if (zonas.length === 0 && propuesta === null) return null;

  if (propuesta !== null) {
    const { chequeo, adaptada } = propuesta;
    return (
      <main style={pantalla}>
        <h1>Tu sesión de hoy</h1>
        {adaptada.ejercicios.length === 0 && (
          <section aria-labelledby="titulo-vacia">
            <h2 id="titulo-vacia">Hoy no hay ejercicios para vos</h2>
            <p>
              Con lo que marcaste, no queda ningún ejercicio de la sesión sin cargar esa zona. Podés hacer movilidad
              suave o descansar hoy.
            </p>
            <button type="button" style={{ ...boton, width: "100%" }} onClick={() => alMovilidad(chequeo)}>
              Hacer movilidad suave
            </button>
            {!adaptada.proponerDescanso && (
              <p>
                <button type="button" style={{ ...boton, width: "100%" }} onClick={() => alDescansar(chequeo)}>
                  Descansar hoy
                </button>
              </p>
            )}
          </section>
        )}
        {adaptada.proponerDescanso && (
          <section aria-labelledby="titulo-descanso" className="aviso aviso-marcado">
            <h2 id="titulo-descanso">Hoy conviene descansar</h2>
            <p>
              Marcaste un dolor de 7 o más. Te sugerimos descansar y consultar a un profesional de la salud antes de
              volver a entrenar.
            </p>
            <button type="button" style={{ ...boton, width: "100%" }} onClick={() => alDescansar(chequeo)}>
              Descansar hoy
            </button>
          </section>
        )}
        {adaptada.cambios.length > 0 && (
          <section aria-labelledby="titulo-cambios">
            <h2 id="titulo-cambios">Qué cambia hoy</h2>
            <ul>
              {adaptada.cambios.map((c) => (
                <li key={c.ejercicioId}>
                  Sale {nombre(c.ejercicioId)}
                  {c.sustitutoId === null ? ", sin reemplazo." : `, lo cambiamos por ${nombre(c.sustitutoId)}.`}
                </li>
              ))}
            </ul>
          </section>
        )}
        {adaptada.ejercicios.length > 0 && (
          <>
            {adaptada.cambios.length === 0 && !adaptada.proponerDescanso && (
              <p>La sesión sigue como estaba planificada.</p>
            )}
            <p>
              <button
                type="button"
                style={{ ...boton, width: "100%" }}
                {...siOcupado}
                onClick={() => alEmpezar(chequeo, adaptada)}
              >
                {adaptada.proponerDescanso ? "Entrenar igual" : "Empezar la sesión adaptada"}
              </button>
            </p>
          </>
        )}
        {adaptada.ejercicios.length > 0 && adaptada.movilidadSuave !== null && (
          <p>
            <button type="button" style={{ ...boton, width: "100%" }} onClick={() => alMovilidad(chequeo)}>
              Hacer movilidad suave en su lugar
            </button>
          </p>
        )}
      </main>
    );
  }

  const completo = zonas.every((z) => valores[z] !== undefined);
  return (
    <main style={pantalla}>
      <h1>¿Cómo están tus zonas hoy?</h1>
      <p>Marcá el dolor de cada zona de 0 (nada) a 10 (el peor).</p>
      {zonas.map((z) => (
        <fieldset key={z} style={{ margin: "16px 0", border: 0, padding: 0 }}>
          <legend style={{ fontWeight: 700, padding: 0, marginBottom: 8 }}>Zona: {z}</legend>
          {/* DES-D4-50: separación común y el elegido con colores del tema (`aria-pressed`, tema.css). */}
          <div className="escala-zona">
            {ESCALA.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={valores[z] === n}
                style={{ ...boton, padding: "8px 0" }}
                onClick={() => {
                  const nuevos = { ...valores, [z]: n };
                  setValores(nuevos);
                  if (zonas.length === 1) seguir(nuevos);
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {zonas.length > 1 && (
        <div className="seguir-zonas">
          {/* DES-D4-50 (PV-16): sin todas las zonas, "Seguir" queda a la vista, apagado y con el motivo; el toque no hace
              nada mientras tanto. */}
          <button
            className="primario boton-apagado"
            type="button"
            style={{ ...boton, width: "100%" }}
            {...siOcupado}
            aria-disabled={!completo || ocupado ? "true" : undefined}
            aria-describedby={completo ? undefined : "motivo-seguir-zonas"}
            onClick={() => {
              if (!completo) return;
              seguir(valores);
            }}
          >
            Seguir
          </button>
          {!completo && (
            <p id="motivo-seguir-zonas" className="descarga-motivo">
              {MOTIVO_SEGUIR_ZONAS}
            </p>
          )}
        </div>
      )}
    </main>
  );
}
