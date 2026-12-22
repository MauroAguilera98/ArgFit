// REQ-F4-11 · REQ-F4-24 · TST-F4-051 · TST-F4-052 · TST-F4-053 · TST-F4-074 · TST-F4-075 · TST-F4-078 · TASK-F4-13 · DES-D4-29 · TST-F4-111 · TST-F4-112 · TASK-F4-25 · TST-F4-113 · TST-F4-114 · TASK-D4-50 · TASK-D4-53 · DES-D4-36
// Movilidad y postura (opcional) en el Plan (DES-D4-36): un solo panel plegable, igual a "Días de tu rutina", con la sesión de
// movilidad, los días propios y lo que trae cada día.
import { useId, useState } from "react";
import { armarBloqueMovilidad, armarSesionMovilidad } from "../../domain/calentamiento";
import { diasDeMovilidadDelPlan, NOMBRES_DIA, validarDiasMovilidad } from "../../domain/dias";
import { minutosDe } from "../../domain/plan";
import { Atajo } from "../../ui/Atajo";
import { IconoChevronAbajo, IconoPersona, IconoTilde } from "../../ui/Iconos";
import { boton } from "../estilos";
import { MENSAJE_GUARDAR_DIAS, resumenDias } from "./DiasRutina";
import type { DatosPlan, ServiciosPlan } from "./Plan";

/**
 * Lo que trae la movilidad (D103), sin repetir: los días ya están en las tarjetas de abajo y en "Esta semana" del plan, así
 * que acá va la tarjeta para hacer una sesión con su duración y la aclaración de que es opcional (pedido de Mauro).
 */
function Bloque({ datos }: { datos: DatosPlan }) {
  const { perfil, vigente, tests, movilidadExcluida = [] } = datos;
  if (vigente === null) return null;
  const bloqueados = [...datos.bloqueados, ...movilidadExcluida];
  const sesion = armarSesionMovilidad(0, perfil, tests, bloqueados);
  const seis = vigente.plan.diasSemana.length === 6;
  const bloque =
    seis && vigente.plan.diasMovilidad === undefined ? armarBloqueMovilidad(perfil, tests, bloqueados) : null;
  return (
    <section aria-label="Sesión de movilidad">
      <div className="atajos">
        <Atajo
          href="/sesion/movilidad"
          icono={<IconoPersona />}
          titulo="Hacer una sesión de movilidad"
          texto={`Unos ${minutosDe(sesion.duracionSeg)} min de movilidad y postura, cuando quieras.`}
        />
      </div>
      <p className="texto-suave">
        Es opcional: si no las hacés, tu semana igual cuenta como cumplida con tus sesiones de fuerza.
        {bloque !== null &&
          ` Con 6 días, una va como bloque de ${minutosDe(bloque.duracionSeg)} min al final de la sesión de fuerza más corta.`}
      </p>
    </section>
  );
}

function PanelMovilidad({
  datos,
  plan,
  guardarMovilidad,
}: {
  datos: DatosPlan;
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
      <section aria-label="Movilidad y postura" className="panel-plegable tarjeta">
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
              Movilidad y postura
              {/* Igual que "Días de tu rutina" (REQ-F4-32): abierto, los días ya están en las tarjetas. */}
              {!abierto && <span className="panel-atributo-estado"> · {resumenDias(guardados)}</span>}
            </span>
            <IconoChevronAbajo />
          </button>
        </h2>
        <div id={idPanel} hidden={!abierto} className="panel-cuerpo">
          <Bloque datos={datos} />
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
        </div>
      </section>
      {aviso !== null && <p role="status">{aviso}</p>}
    </>
  );
}

/** Solo con un plan vigente (REQ-F4-24); la `key` rearma los días si cambia el plan. */
export function MovilidadPlan({
  datos,
  guardarMovilidad,
}: {
  datos: DatosPlan;
  guardarMovilidad: ServiciosPlan["guardarMovilidad"];
}) {
  const { vigente } = datos;
  if (vigente === null) return null;
  return <PanelMovilidad key={vigente.plan.id} datos={datos} plan={vigente.plan} guardarMovilidad={guardarMovilidad} />;
}
