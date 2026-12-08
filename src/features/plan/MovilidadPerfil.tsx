// REQ-F4-11 · REQ-F4-24 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TST-F4-074 · TST-F4-075 · TST-F4-078 · TASK-F4-13 · DES-D4-29 · TST-F4-111 · TST-F4-112 · TASK-F4-25
// Movilidad y postura (opcional) en Mi perfil (D103): los días propios, lo que trae cada día y la sesión de movilidad. Sale del plan.
import { useId, useState } from "react";
import { armarBloqueMovilidad, armarSesionMovilidad } from "../../domain/calentamiento";
import { diasDeMovilidadDelPlan, NOMBRES_DIA, validarDiasMovilidad } from "../../domain/dias";
import { minutosDe } from "../../domain/plan";
import { Atajo } from "../../ui/Atajo";
import { IconoChevronAbajo, IconoPersona, IconoTilde } from "../../ui/Iconos";
import { boton, lista, pantalla } from "../estilos";
import { MENSAJE_GUARDAR_DIAS, resumenDias } from "./DiasRutina";
import type { DatosPlan, ServiciosPlan } from "./Plan";

function Bloque({ datos }: { datos: DatosPlan }) {
  const { perfil, vigente, tests, bloqueados } = datos;
  if (vigente === null) return null;
  const opcionales = diasDeMovilidadDelPlan(vigente.plan);
  const sesiones = opcionales.map((_d, i) => armarSesionMovilidad(i === 0 ? 0 : 1, perfil, tests, bloqueados));
  const seis = vigente.plan.diasSemana.length === 6;
  const bloque =
    seis && vigente.plan.diasMovilidad === undefined ? armarBloqueMovilidad(perfil, tests, bloqueados) : null;
  return (
    <section aria-labelledby="titulo-movilidad">
      <h2 id="titulo-movilidad">Movilidad y postura (opcional)</h2>
      <ul style={lista}>
        {sesiones.map((s, i) => (
          <li key={`${opcionales[i]}`}>
            {NOMBRES_DIA[(opcionales[i] ?? 1) - 1]}: {minutosDe(s.duracionSeg)} min, {s.ejercicios.length} ejercicios
          </li>
        ))}
        {bloque !== null && (
          <li>Bloque de {minutosDe(bloque.duracionSeg)} min al final de la sesión de fuerza más corta</li>
        )}
      </ul>
      <div className="atajos">
        <Atajo
          href="/sesion/movilidad"
          icono={<IconoPersona />}
          titulo="Hacer una sesión de movilidad"
          texto="Una sesión corta de movilidad y postura, cuando quieras."
        />
      </div>
      <p>Si no las hacés, tu semana igual cuenta como cumplida con tus sesiones de fuerza.</p>
    </section>
  );
}

function Panel({
  plan,
  guardarMovilidad,
}: {
  plan: NonNullable<DatosPlan["vigente"]>["plan"];
  guardarMovilidad: ServiciosPlan["guardarMovilidad"];
}) {
  const [movilidad, setMovilidad] = useState<number[]>(() => diasDeMovilidadDelPlan(plan));
  const [errorMovilidad, setErrorMovilidad] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // El panel arranca cerrado, se cierra al guardar con éxito y su título resume los días guardados (REQ-F4-11, D71).
  const [abierto, setAbierto] = useState(false);
  const [guardados, setGuardados] = useState<number[]>(() => diasDeMovilidadDelPlan(plan));
  const idPanel = useId();
  const idBoton = useId();
  async function enviarMovilidad() {
    setAviso(null);
    const ordenados = [...movilidad].sort((a, b) => a - b);
    const v = validarDiasMovilidad(ordenados);
    if (!v.ok) return setErrorMovilidad(v.motivo);
    setErrorMovilidad(null);
    try {
      await guardarMovilidad(ordenados);
      setGuardados(ordenados);
      setAbierto(false);
      setAviso("Días de movilidad y postura guardados.");
    } catch {
      setErrorMovilidad(MENSAJE_GUARDAR_DIAS);
    }
  }
  const alternar = (n: number) => setMovilidad((m) => (m.includes(n) ? m.filter((d) => d !== n) : [...m, n]));
  return (
    <>
      <div className="panel-plegable tarjeta">
        <h3>
          <button
            type="button"
            id={idBoton}
            className="panel-encabezado"
            aria-expanded={abierto}
            aria-controls={idPanel}
            onClick={() => setAbierto((a) => !a)}
          >
            <span>
              Días de movilidad y postura
              {/* Igual que "Días de tu rutina" (REQ-F4-32): abierto, los días ya están en las tarjetas. */}
              {!abierto && <span className="panel-atributo-estado"> · {resumenDias(guardados)}</span>}
            </span>
            <IconoChevronAbajo />
          </button>
        </h3>
        <section id={idPanel} aria-labelledby={idBoton} hidden={!abierto} className="panel-cuerpo">
          <p>Podés repetir los días de tus sesiones de fuerza.</p>
          <fieldset className="panel-dias dias-movilidad">
            <legend className="solo-lector">Días de movilidad y postura</legend>
            {/* Cada día es una tarjeta como las sesiones de "Días de tu rutina" (REQ-F4-11, DES-F4-12). */}
            {NOMBRES_DIA.map((nombre, i) => (
              <label key={nombre} className="tarjeta dias-sesion dias-movilidad-dia">
                <input
                  type="checkbox"
                  checked={movilidad.includes(i + 1)}
                  onChange={() => {
                    alternar(i + 1);
                    setErrorMovilidad(null);
                    setAviso(null);
                  }}
                />
                <span className="dias-sesion-numero dias-movilidad-marca" aria-hidden="true">
                  {movilidad.includes(i + 1) ? <IconoTilde /> : null}
                </span>
                <span className="dias-sesion-nombre">{nombre}</span>
              </label>
            ))}
          </fieldset>
          {errorMovilidad !== null && (
            <p role="alert">
              <strong>{errorMovilidad}</strong>
            </p>
          )}
          <p>
            <button type="button" style={boton} onClick={() => void enviarMovilidad()}>
              Guardar movilidad y postura
            </button>
          </p>
        </section>
      </div>
      {aviso !== null && <p role="status">{aviso}</p>}
    </>
  );
}

export function MovilidadPerfil({
  datos,
  servicios,
}: {
  datos: DatosPlan;
  servicios: Pick<ServiciosPlan, "guardarMovilidad">;
}) {
  const { vigente } = datos;
  return (
    <main style={pantalla}>
      <h1>Movilidad y postura</h1>
      {vigente === null ? (
        <p>Elegí tu rutina en el plan para poder elegir los días de movilidad y postura.</p>
      ) : (
        <>
          <Bloque datos={datos} />
          <Panel key={vigente.plan.id} plan={vigente.plan} guardarMovilidad={servicios.guardarMovilidad} />
        </>
      )}
    </main>
  );
}
