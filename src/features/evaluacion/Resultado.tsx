// REQ-F3-06 · REQ-F3-08 · REQ-F3-09 · TST-F3-015 · TST-F3-016 · TST-F3-017 · TST-F3-020 · TST-F3-021 · TST-F3-022 · TST-F3-023 · TST-F3-024 · TASK-F3-03
// Resultado de los tests en una pantalla (DES-F3-03): global y zonas de movilidad, postura y resistencia con su rango en
// texto y color (PAR-21), la fecha, la asimetría, los días hasta el re-test, "Rehacer ahora" y el puntaje anterior al lado.
// No bloquea nada: la sugerencia de re-test se puede descartar y las propuestas del plan se aceptan una por una.
import type { CSSProperties } from "react";
import type { Rango } from "../../domain/atributos";
import type { Propuesta } from "../../domain/recomendaciones";
import { diasParaRetest, resultadoDe, sugerirRetest } from "../../domain/retest";
import { diaLogico } from "../../domain/tiempo";
import type { TestFisico } from "../../domain/tipos";
import { boton, lista, pantalla } from "../estilos";
import { Recomendaciones } from "../plan/Recomendaciones";

type Tipo = "movilidad" | "postura" | "resistencia";

type Props = {
  tests: readonly TestFisico[];
  /** `máx(ahora, meta.maxAhora)`. */
  ahoraEf: number;
  /** Lunes de la semana en que se descartó la sugerencia (`meta.retestDescartado`), o null. */
  descartadoEn: string | null;
  propuestas: readonly Propuesta[];
  alRehacer: (tipo: Tipo | "fuerza") => void;
  alDescartarRetest: () => void | Promise<void>;
  alAceptar: (p: Propuesta, sugerencia?: string) => void | Promise<void>;
  alRechazar: (p: Propuesta) => void | Promise<void>;
};

/** Cada rango lleva su propio fondo y su texto: el contraste AA vale en tema claro y oscuro (≥ 7:1 en todos). */
const COLOR: Record<Rango, CSSProperties> = {
  E: { background: "#fee2e2", color: "#7f1d1d" },
  D: { background: "#ffedd5", color: "#7c2d12" },
  C: { background: "#fef9c3", color: "#713f12" },
  B: { background: "#dcfce7", color: "#14532d" },
  A: { background: "#dbeafe", color: "#1e3a8a" },
  S: { background: "#ede9fe", color: "#4c1d95" },
};
const NOMBRE_RANGO: Record<Rango, string> = {
  E: "E (0 a 19)",
  D: "D (20 a 39)",
  C: "C (40 a 59)",
  B: "B (60 a 74)",
  A: "A (75 a 89)",
  S: "S (90 a 100)",
};
const NOMBRE_ZONA: Record<string, string> = {
  hombros: "Hombros",
  toracica: "Columna torácica",
  cadera: "Cadera",
  isquiotibiales: "Isquiotibiales",
  tobillos: "Tobillos",
};

function Medida({
  nombre,
  puntaje,
  rango,
  anterior,
  extra,
}: {
  nombre: string;
  puntaje: number | null;
  rango: Rango | null;
  anterior: number | null;
  extra?: string;
}) {
  return (
    <li style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <span>
        {nombre}
        {extra !== undefined && <strong> · {extra}</strong>}
      </span>
      {puntaje === null || rango === null ? (
        <span>sin medir</span>
      ) : (
        <span>
          <span style={{ ...COLOR[rango], padding: "4px 8px", borderRadius: 6, fontWeight: 700 }}>
            {puntaje} · rango {NOMBRE_RANGO[rango]}
          </span>{" "}
          <span>{anterior === null ? "primer test" : `antes: ${anterior}`}</span>
        </span>
      )}
    </li>
  );
}

const fechaTexto = (f: number | null) => (f === null ? "" : diaLogico(f));

export function Resultado({
  tests,
  ahoraEf,
  descartadoEn,
  propuestas,
  alRehacer,
  alDescartarRetest,
  alAceptar,
  alRechazar,
}: Props) {
  const mov = resultadoDe(tests, "movilidad");
  const pos = resultadoDe(tests, "postura");
  const res = resultadoDe(tests, "resistencia");
  const faltan = diasParaRetest(tests, ahoraEf);
  const sugerir = sugerirRetest(tests, descartadoEn, ahoraEf);
  return (
    <main style={pantalla}>
      <h1>Resultado de tus tests</h1>
      {sugerir && (
        <section
          role="status"
          style={{ border: "1px solid var(--borde)", borderRadius: 8, padding: 12, marginBottom: 12 }}
        >
          <p style={{ margin: "0 0 8px" }}>
            Pasaron 4 semanas desde tu último test: es buen momento para repetirlo (abajo, "Rehacer ahora").
          </p>
          <button type="button" style={boton} onClick={() => void alDescartarRetest()}>
            Ahora no
          </button>
        </section>
      )}
      <section aria-labelledby="titulo-movilidad-resultado">
        <h2 id="titulo-movilidad-resultado">Movilidad</h2>
        <ul style={lista}>
          <Medida nombre="Movilidad (global)" puntaje={mov.puntaje} rango={mov.rango} anterior={mov.anterior} />
          {mov.zonas.map((z) => (
            <Medida
              key={z.zona}
              nombre={NOMBRE_ZONA[z.zona] ?? z.zona}
              puntaje={z.puntaje}
              rango={z.rango}
              anterior={z.anterior}
              {...(z.asimetria ? { extra: "asimetría entre lados" } : {})}
            />
          ))}
        </ul>
        {mov.fecha !== null && <p>Fecha: {fechaTexto(mov.fecha)}</p>}
        <button type="button" style={boton} onClick={() => alRehacer("movilidad")}>
          {mov.puntaje === null ? "Hacer el test de movilidad" : "Rehacer el test de movilidad"}
        </button>
      </section>
      <section aria-labelledby="titulo-postura-resultado">
        <h2 id="titulo-postura-resultado">Postura</h2>
        <ul style={lista}>
          <Medida nombre="Postura" puntaje={pos.puntaje} rango={pos.rango} anterior={pos.anterior} />
        </ul>
        {pos.fecha !== null && <p>Fecha: {fechaTexto(pos.fecha)}</p>}
        <button type="button" style={boton} onClick={() => alRehacer("postura")}>
          {pos.puntaje === null ? "Hacer el chequeo de postura" : "Rehacer el chequeo de postura"}
        </button>
      </section>
      <section aria-labelledby="titulo-resistencia-resultado">
        <h2 id="titulo-resistencia-resultado">Resistencia</h2>
        <ul style={lista}>
          <Medida nombre="Resistencia" puntaje={res.puntaje} rango={res.rango} anterior={res.anterior} />
        </ul>
        {res.fecha !== null && <p>Fecha: {fechaTexto(res.fecha)}</p>}
        <button type="button" style={boton} onClick={() => alRehacer("resistencia")}>
          {res.puntaje === null ? "Hacer la prueba de resistencia" : "Rehacer la prueba de resistencia"}
        </button>
      </section>
      <p>
        <button type="button" style={boton} onClick={() => alRehacer("fuerza")}>
          Cargar marcas de fuerza (opcional)
        </button>
      </p>
      {faltan !== null && (
        <p>
          {faltan > 0 ? `Próximo test sugerido en ${faltan} días.` : "Ya podés rehacer tus tests."}{" "}
          <button type="button" style={boton} onClick={() => alRehacer("movilidad")}>
            Rehacer ahora
          </button>
        </p>
      )}
      <Recomendaciones propuestas={propuestas} alAceptar={alAceptar} alRechazar={alRechazar} />
    </main>
  );
}
