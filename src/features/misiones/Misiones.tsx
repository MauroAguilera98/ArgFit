// REQ-F8-01 · REQ-F8-02 · REQ-F8-07 · TST-F8-001 · TST-F8-004 · TST-F8-005 · TASK-F8-01
// Misiones del día (DES-F8-01): 3 por día, las "solas" se marcan con un registro y las de "1 toque" con un botón de 44 px.
// El estado va en texto, no solo en un ícono. Sin urgencia ni culpa (P4).
import { useState } from "react";
import { CATALOGO_MISIONES, textoDeMision } from "../../domain/misiones";
import { boton, lista } from "../estilos";

export type MisionVista = { id: string; cumplida: boolean };

type Props = {
  misiones: readonly MisionVista[];
  /** Zona de M02 y M14 (D41), o null. */
  zona: string | null;
  alMarcar: (id: string) => Promise<unknown>;
};

export function Misiones({ misiones, zona, alMarcar }: Props) {
  const [ocupada, setOcupada] = useState<string | null>(null);
  if (misiones.length === 0) return null;
  const hechas = misiones.filter((m) => m.cumplida).length;
  return (
    <section aria-labelledby="titulo-misiones">
      <h2 id="titulo-misiones">Misiones de hoy</h2>
      <p role="status">
        {hechas} de {misiones.length} cumplidas.
      </p>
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
                  disabled={ocupada === m.id}
                  aria-label={`Marcar como hecha: ${texto}`}
                  onClick={async () => {
                    setOcupada(m.id);
                    try {
                      await alMarcar(m.id);
                    } finally {
                      setOcupada(null);
                    }
                  }}
                >
                  Hecha
                </button>
              )}
              {!m.cumplida && definicion?.cumple === "sola" && <small>Se marca sola cuando la hacés.</small>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
