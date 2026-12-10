// REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · REQ-F8-09 · TST-F8-001 · TST-F8-004 · TST-F8-005 · TST-F8-022 · TST-F8-023 · TASK-F8-01 · TASK-F8-03 · DES-D4-14 · TASK-D4-73
// Misiones del día (DES-F8-01): 3 por día, las "solas" se marcan con un registro y las de "1 toque" con un botón de 44 px.
// El estado va en texto, no solo en un ícono. Sin urgencia ni culpa (P4). Es un panel plegable (D71): cerrado al entrar;
// abrirlo o cerrarlo es solo de la pantalla y no toca ninguna misión.
import { useId, useState } from "react";
import { CATALOGO_MISIONES, textoDeMision } from "../../domain/misiones";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { IconoChevronAbajo } from "../../ui/Iconos";
import { boton, lista } from "../estilos";

/** [SUPUESTO] Cuando `alMarcar` devuelve `false`: la misión ya no está en la lista de hoy (cambió el día o no corresponde). */
export const MENSAJE_MISION_NO_DISPONIBLE = "Esa misión ya no está disponible. Mirá la lista de hoy.";

export type MisionVista = { id: string; cumplida: boolean };

type Props = {
  misiones: readonly MisionVista[];
  /** Zona de M02 y M14 (D41), o null. */
  zona: string | null;
  /** Devuelve `false` si la marca se rechazó (por ejemplo, la lista ya es de otro día). */
  alMarcar: (id: string) => Promise<unknown>;
};

export function Misiones({ misiones, zona, alMarcar }: Props) {
  const [ocupada, setOcupada] = useState<string | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const idBoton = useId();
  const idPanel = useId();
  if (misiones.length === 0) return null;
  const hechas = misiones.filter((m) => m.cumplida).length;
  return (
    <div className="panel-plegable panel-misiones tarjeta">
      <h2>
        <button
          type="button"
          id={idBoton}
          className="panel-encabezado"
          aria-expanded={abierto}
          aria-controls={idPanel}
          onClick={() => setAbierto((a) => !a)}
        >
          <span>
            Misiones de hoy · {hechas} de {misiones.length}
          </span>
          <IconoChevronAbajo />
        </button>
      </h2>
      <section id={idPanel} aria-labelledby={idBoton} hidden={!abierto} className="panel-cuerpo">
        <ul style={lista}>
          {misiones.map((m) => {
            const definicion =
              m.id in CATALOGO_MISIONES ? CATALOGO_MISIONES[m.id as keyof typeof CATALOGO_MISIONES] : null;
            const texto = textoDeMision(m.id, zona);
            return (
              <li key={m.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", minHeight: 44 }}>
                <span>
                  {texto}: <strong>{m.cumplida ? "cumplida (+20 XP)" : "pendiente"}</strong>
                </span>
                {!m.cumplida && definicion?.cumple === "toque" && (
                  <button
                    type="button"
                    style={boton}
                    className={ocupada === m.id ? "boton-apagado" : undefined}
                    aria-disabled={ocupada === m.id ? "true" : undefined}
                    aria-describedby={ocupada === m.id ? `motivo-mision-${m.id}` : undefined}
                    aria-label={`Marcar como hecha: ${texto}`}
                    onClick={async () => {
                      if (ocupada === m.id) return;
                      setOcupada(m.id);
                      setAviso(null);
                      try {
                        if ((await alMarcar(m.id)) === false) setAviso(MENSAJE_MISION_NO_DISPONIBLE);
                      } catch {
                        // Sin detalle del error (DES-D1-05): solo el aviso genérico.
                        setAviso(MENSAJE_ERROR_GUARDAR);
                      } finally {
                        setOcupada(null);
                      }
                    }}
                  >
                    Hecha
                  </button>
                )}
                {/* PV-16: mientras se guarda, el botón sigue a la vista y la línea dice por qué. [SUPUESTO] texto. */}
                {!m.cumplida && definicion?.cumple === "toque" && ocupada === m.id && (
                  <small id={`motivo-mision-${m.id}`} className="descarga-motivo">
                    Guardando la misión…
                  </small>
                )}
                {!m.cumplida && definicion?.cumple === "sola" && <small>Se marca sola cuando la hacés.</small>}
              </li>
            );
          })}
        </ul>
        {aviso !== null && <p role="alert">{aviso}</p>}
      </section>
    </div>
  );
}
