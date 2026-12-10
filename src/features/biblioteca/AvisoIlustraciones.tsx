// REQ-F2-18 · TST-F2-052 · TST-F2-055 · TST-F2-056 · TASK-D4-59 · DES-D4-42
// El aviso de que las ilustraciones nuevas pueden tener errores (pedido de Mauro). Va debajo de cada ilustración nueva, en el
// recuadro de la descarga y en "Sobre la app". La última oración y su enlace salen solo si el build tiene formulario de
// reportes (REQ-F9-09): el enlace abre el mismo formulario, sin agregarle datos. La dirección entra por props para probar los dos casos.

export const AVISO_ERRORES =
  "Las ilustraciones pueden tener errores. Si un dibujo no coincide con los pasos, valen los pasos.";

export function AvisoIlustraciones({ urlReporte }: { urlReporte: string | null }) {
  return (
    <p className="aviso-ilustraciones">
      {AVISO_ERRORES}
      {urlReporte !== null && (
        <>
          {" Si encontrás un error, avisanos con '"}
          <a href={urlReporte} target="_blank" rel="noopener noreferrer">
            Reportar un problema
          </a>
          {"'."}
        </>
      )}
    </p>
  );
}
