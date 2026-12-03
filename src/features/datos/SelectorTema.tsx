// REQ-F1-13 · TST-F1-033 · TASK-D4-04 · DES-D4-04
// Selector de tema en "Mis datos": 3 radios que aplican el tema al instante y lo recuerdan en el dispositivo.
import { useState } from "react";
import { aplicarTema, guardarTema, leerTema, type Tema } from "../../ui/tema";

const NOMBRES: Record<Tema, string> = { auto: "Automático (como el celular)", claro: "Claro", oscuro: "Oscuro" };

export function SelectorTema() {
  const [tema, setTema] = useState<Tema>(() => leerTema());
  function elegir(t: Tema) {
    setTema(t);
    guardarTema(t);
    aplicarTema(t);
  }
  return (
    <fieldset style={{ display: "grid", gap: 4, padding: "8px 16px 12px" }}>
      <legend>Tema</legend>
      {(Object.keys(NOMBRES) as Tema[]).map((t) => (
        <label key={t} style={{ display: "flex", alignItems: "center", minHeight: 44 }}>
          <input type="radio" name="tema" value={t} checked={tema === t} onChange={() => elegir(t)} />
          {NOMBRES[t]}
        </label>
      ))}
    </fieldset>
  );
}
