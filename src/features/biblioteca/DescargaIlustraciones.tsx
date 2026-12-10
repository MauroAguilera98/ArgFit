// REQ-F2-14 · REQ-F2-18 · TST-F2-035 · TST-F2-037 · TST-F2-055 · TST-F2-056 · TASK-D4-27 · TASK-D4-59 · DES-D4-27 · DES-D4-42
// El recuadro de la Biblioteca para bajar las ilustraciones que no vienen con la app (D100). No baja nada por su cuenta: solo
// cuando la persona toca el botón. Si ya están todas, o el navegador no tiene caché, no se muestra.
import { useEffect, useState } from "react";
import { IDS_APARTE, PESO_APARTE_KB } from "../../catalogo/ilustracionesAparte";
import { URL_REPORTE } from "../../config/version";
import { boton } from "../estilos";
import { AvisoIlustraciones } from "./AvisoIlustraciones";
import { descargarIlustraciones, pesoLegible, rutasFaltantes } from "./descargaIlustraciones";

type Estado = { paso: "oculto" } | { paso: "ofrece" | "bajando" | "error"; faltan: number } | { paso: "listo" };

const TOTAL = IDS_APARTE.length;

/** `urlReporte`: link del formulario de reportes para el aviso (`null`: no lo nombra). Por defecto, el del build. */
export function DescargaIlustraciones({ urlReporte = URL_REPORTE }: { urlReporte?: string | null }) {
  const [estado, setEstado] = useState<Estado>({ paso: "oculto" });

  useEffect(() => {
    let vigente = true;
    rutasFaltantes().then(
      (rutas) => {
        if (vigente && rutas !== undefined && rutas.length > 0) setEstado({ paso: "ofrece", faltan: rutas.length });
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
  // El peso se dice solo cuando falta todo el paquete: si faltan algunas, no se sabe cuánto pesan.
  const peso = faltan === TOTAL ? ` (${pesoLegible(PESO_APARTE_KB)})` : "";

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
      <AvisoIlustraciones urlReporte={urlReporte} />
    </section>
  );
}
