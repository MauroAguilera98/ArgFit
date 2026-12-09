// REQ-F5-21 · TST-F5-055 · TST-F5-056 · TST-F5-066 · TASK-F5-10 · TASK-F5-14 · DES-D4-28 · TASK-D4-51 · TASK-D1-06
// La referencia de un ejercicio durante la sesión (D102): su ilustración y la explicación de la ficha (cómo se hace, errores
// comunes y cuándo parar), para no tener que salir de la sesión. Es el mismo contenido de la biblioteca. Un ejercicio propio
// de la persona no tiene ficha: no muestra nada. En la rutina la explicación arranca plegada, así los botones de la serie
// quedan cerca (TST-F5-066); en las pruebas de la evaluación arranca abierta.
import { lazy, Suspense } from "react";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { conTextos } from "../../catalogo/textosFicha";
import { AvisoParar, ListaDeErrores, PasosNumerados } from "../../ui/Explicacion";

// La ilustración va en su propio chunk (PAR-62), el mismo de la ficha de la biblioteca.
const IlustracionFicha = lazy(() => import("../biblioteca/IlustracionFicha"));

export function Referencia({ id, nombre, abierta = false }: { id: string; nombre: string; abierta?: boolean }) {
  const base = ejercicioPorId(id);
  if (base === undefined) return null;
  // DES-D1-06: los textos salen de `textosFicha`, que viaja con esta pantalla (sin estado de carga propio).
  const e = conTextos(base);
  return (
    <div className="referencia-ejercicio">
      <Suspense fallback={null}>
        <IlustracionFicha id={id} nombre={nombre} />
      </Suspense>
      <details open={abierta}>
        <summary className="desplegable">Cómo se hace</summary>
        <PasosNumerados pasos={e.pasos} />
        {e.errores.length > 0 && (
          <>
            <p className="referencia-ejercicio-titulo">Errores comunes</p>
            <ListaDeErrores errores={e.errores} />
          </>
        )}
        <AvisoParar titulo={<p className="referencia-ejercicio-titulo">Cuándo parar</p>} texto={e.cuandoParar} />
      </details>
    </div>
  );
}
