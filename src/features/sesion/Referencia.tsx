// REQ-F5-21 · TST-F5-055 · TST-F5-056 · TST-F5-066 · TASK-F5-10 · TASK-F5-14 · DES-D4-28 · TASK-D4-51 · TASK-D1-06 · REQ-F3-03 · REQ-F1-10 · TST-F3-040 · TASK-F3-08 · DES-D4-41 · DES-F3-02
// La referencia de un ejercicio durante la sesión (D102): su ilustración y la explicación de la ficha (cómo se hace, errores
// comunes y cuándo parar), para no tener que salir de la sesión. Es el mismo contenido de la biblioteca. Un ejercicio propio
// de la persona no tiene ficha: no muestra nada. "Cómo se hace" arranca siempre plegado (regla general de DES-D4-41): en la
// rutina, así los botones de la serie quedan cerca (TST-F5-066). En las pruebas que se hacen en el momento (flexiones y
// plancha), `pararALaVista` saca "Cuándo parar" del plegable y lo deja a la vista debajo de la ilustración (TST-F3-040).
import { lazy, Suspense } from "react";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { conTextos } from "../../catalogo/textosFicha";
import { AvisoParar, ListaDeErrores, PasosNumerados } from "../../ui/Explicacion";

// La ilustración va en su propio chunk (PAR-62), el mismo de la ficha de la biblioteca.
const IlustracionFicha = lazy(() => import("../biblioteca/IlustracionFicha"));

export function Referencia({
  id,
  nombre,
  pararALaVista = false,
}: {
  id: string;
  nombre: string;
  pararALaVista?: boolean;
}) {
  const base = ejercicioPorId(id);
  if (base === undefined) return null;
  // DES-D1-06: los textos salen de `textosFicha`, que viaja con esta pantalla (sin estado de carga propio).
  const e = conTextos(base);
  const parar = (
    <AvisoParar titulo={<p className="referencia-ejercicio-titulo">Cuándo parar</p>} texto={e.cuandoParar} />
  );
  return (
    <div className="referencia-ejercicio">
      <Suspense fallback={null}>
        <IlustracionFicha id={id} nombre={nombre} />
      </Suspense>
      {pararALaVista && parar}
      <details>
        <summary className="desplegable">Cómo se hace</summary>
        <PasosNumerados pasos={e.pasos} />
        {e.errores.length > 0 && (
          <>
            <p className="referencia-ejercicio-titulo">Errores comunes</p>
            <ListaDeErrores errores={e.errores} />
          </>
        )}
        {!pararALaVista && parar}
      </details>
    </div>
  );
}
