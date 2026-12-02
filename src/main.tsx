// REQ-F9-07 · REQ-F5-06 · TST-F9-016 · TST-F5-012 · TASK-D1-01 · TASK-D2-03
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ActualizacionDisponible } from "./app/ActualizacionDisponible";
import { Rutas, useSesionEnCurso } from "./app/rutas";
import { registrarServiceWorker } from "./app/sw-registro";

function App() {
  const [hayVersionNueva, setHayVersionNueva] = useState(false);
  const aplicar = useRef<() => Promise<void>>(() => Promise.resolve());
  const registrado = useRef(false);
  const sesionEnCurso = useSesionEnCurso();

  useEffect(() => {
    if (registrado.current) return;
    registrado.current = true;
    aplicar.current = registrarServiceWorker(() => setHayVersionNueva(true));
  }, []);

  return (
    <>
      <ActualizacionDisponible
        hayVersionNueva={hayVersionNueva}
        sesionEnCurso={sesionEnCurso}
        aplicar={() => void aplicar.current()}
      />
      <Rutas />
    </>
  );
}

const raiz = document.getElementById("root");
if (raiz === null) throw new Error("ARGFIT-001: falta el elemento #root");

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
