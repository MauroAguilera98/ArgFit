// REQ-F2-14 · TST-F2-035 · TST-F2-037 · TASK-D4-27 · DES-D4-27
// El recuadro de la Biblioteca para bajar las ilustraciones que no vienen con la app (D100). No baja nada por su cuenta: solo
// cuando la persona toca el botón. Si ya están todas, o el navegador no tiene caché, no se muestra.
import { useEffect, useState } from "react";
import { APARTE, PESO_APARTE_KB, RUTAS_APARTE } from "../../catalogo/ilustracionesAparte";
import { boton } from "../estilos";
import { descargarIlustraciones, rutasFaltantes } from "./descargaIlustraciones";

type Estado = { paso: "oculto" } | { paso: "ofrece" | "bajando" | "error"; faltan: number } | { paso: "listo" };

const TOTAL = Object.keys(APARTE).length;

export function DescargaIlustraciones() {
  const [estado, setEstado] = useState<Estado>({ paso: "oculto" });

  useEffect(() => {
    let vigente = true;
    rutasFaltantes().then(
      (rutas) => {
        // Cada ejercicio tiene dos archivos y entran juntos.
        if (vigente && rutas !== undefined && rutas.length > 0)
          setEstado({ paso: "ofrece", faltan: Math.ceil(rutas.length / 2) });
      },
      () => undefined,
    );
    return () => {
      vigente = false;
    };
  }, []);

  if (estado.paso === "oculto") return null;
  if (estado.paso === "listo")
    return (
      <section role="status" className="descarga-ilustraciones">
        <p>Ilustraciones descargadas.</p>
      </section>
    );

  const { faltan } = estado;
  const bajando = estado.paso === "bajando";
  const descargar = () => {
    setEstado({ paso: "bajando", faltan });
    descargarIlustraciones().then(
      () => setEstado({ paso: "listo" }),
      () => setEstado({ paso: "error", faltan }),
    );
  };
  const peso = faltan * 2 === RUTAS_APARTE.length && faltan === TOTAL ? ` (${PESO_APARTE_KB} KB)` : "";

  return (
    <section className="aviso descarga-ilustraciones" aria-label="Ilustraciones para descargar">
      <p>
        {faltan === 1 ? "Hay 1 ilustración más para descargar" : `Hay ${faltan} ilustraciones más para descargar`}
        {peso}. Se bajan una sola vez y después se ven sin conexión.
      </p>
      <button type="button" style={boton} disabled={bajando} aria-busy={bajando} onClick={descargar}>
        Descargar ilustraciones
      </button>
      {estado.paso === "error" && <p role="alert">No se pudieron descargar. Revisá tu conexión y probá de nuevo.</p>}
    </section>
  );
}
