// REQ-F2-18 · TST-F2-052 · TST-F2-054 · TST-F2-056 · TST-F2-057 · TASK-D4-59 · DES-D4-42
// La ilustración nueva de un ejercicio: una sola imagen quieta (4:3) con el inicio a la izquierda y el final a la derecha, dentro
// de un recuadro de bordes redondeados con el fondo claro de la propia imagen, también con el tema oscuro. Sin animación, flecha
// ni lupa. Sirve para las incluidas (dirección del empaquetado) y para las descargadas (`blob:` leído de la caché). Si la imagen
// no carga avisa con `alFallar` para que quien la usa muestre lo de siempre y no una imagen rota. Debajo, el aviso de errores.
import { URL_REPORTE } from "../../app/version";
import { AvisoIlustraciones } from "./AvisoIlustraciones";

type Props = {
  nombre: string;
  url: string;
  alFallar: () => void;
  /** Link del formulario de reportes (`null`: el aviso no lo nombra). Por defecto, el del build. */
  urlReporte?: string | null;
};

export function IlustracionNueva({ nombre, url, alFallar, urlReporte = URL_REPORTE }: Props) {
  return (
    <>
      <figure className="ilustracion-nueva">
        <img
          src={url}
          alt={`${nombre}: posición de inicio a la izquierda y posición final a la derecha`}
          width={800}
          height={600}
          onError={alFallar}
        />
      </figure>
      <AvisoIlustraciones urlReporte={urlReporte} />
    </>
  );
}
