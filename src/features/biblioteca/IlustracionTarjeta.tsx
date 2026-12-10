// REQ-F2-11 · REQ-F2-10 · REQ-F2-13 · REQ-F2-14 · REQ-F2-18 · TST-F2-024 · TST-F2-025 · TST-F2-032 · TST-F2-058 · TST-F2-059 · TST-F2-060 · TST-F2-061 · TST-F2-062 · TASK-D4-21 · TASK-D4-25 · TASK-D4-27 · TASK-D4-59 · TASK-D4-65 · TASK-D4-66 · DES-D4-11 · DES-D4-26 · DES-D4-42
// La imagen de una tarjeta de la biblioteca, en su propio chunk como la de la ficha (PAR-62). Mismo orden que la ficha (D135,
// D136): la ilustración nueva, alternando inicio y final (quieta y entera si no tiene recorte o se pide reducir el movimiento) y sin el aviso, si es de las incluidas o si la persona ya descargó las
// demás; si no hay o no carga, lo de hoy: la de fuente abierta incluida (D98, una posición quieta), si no la propia, o un
// espacio limpio con la inicial del tipo. Es decorativa: el nombre ya está en la tarjeta.
// La nueva descargada se lee de la caché recién cuando la tarjeta está por entrar en pantalla (así no se abren 153 archivos al
// entrar a la Biblioteca). Con la descarga hecha, mientras lee deja el recuadro con el fondo claro de la imagen y no el dibujo
// de antes; sin descarga muestra lo de hoy desde el principio.
import { useEffect, useRef, useState } from "react";
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { ilustracionNuevaIncluida } from "../../catalogo/ilustracionesNuevas";
import { IlustracionEjercicio } from "../../ui/figura/Figura";
import { useIlustracionTarjeta } from "./descargaIlustraciones";
import { Dibujo } from "./IlustracionAbierta";
import { CapasNueva, MARCO_TARJETA, useRecorteNueva } from "./IlustracionNueva";

// Cuánto antes de entrar en pantalla se empieza a leer, para que la imagen ya esté cuando la persona llega.
const MARGEN_DE_LECTURA = "300px";

/** `true` cuando el elemento está por verse (una vez que lo estuvo, queda en `true`). Sin el observador del navegador, siempre. */
function useCercaDeLaPantalla(ref: React.RefObject<HTMLElement | null>): boolean {
  const [cerca, setCerca] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const elemento = ref.current;
    if (cerca || elemento === null || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          setCerca(true);
          observador.disconnect();
        }
      },
      { rootMargin: MARGEN_DE_LECTURA },
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [cerca, ref]);
  return cerca;
}

export default function IlustracionTarjeta({ id, nombre, tipo }: { id: string; nombre: string; tipo: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const cerca = useCercaDeLaPantalla(ref);
  const incluidaNueva = ilustracionNuevaIncluida(id);
  const { url: descargada, estado } = useIlustracionTarjeta(incluidaNueva === undefined ? id : "", cerca);
  const nueva = incluidaNueva ?? descargada;
  // La dirección que no cargó: con otra (o con otro ejercicio) se vuelve a intentar.
  const [rota, setRota] = useState<string | undefined>(undefined);
  const conNueva = nueva !== undefined && nueva !== rota;
  const recorte = useRecorteNueva(id);
  const esperandoNueva = !conNueva && estado === "leyendo";
  const incluida = ilustracionAbiertaDe(id);
  const ilustracion = ilustracionDe(id);
  const mostrarHoy = !conNueva && !esperandoNueva && estado !== "comprobando";
  return (
    <div
      ref={ref}
      className={conNueva || esperandoNueva ? "tarjeta-imagen tarjeta-imagen-nueva" : "tarjeta-imagen"}
      aria-hidden="true"
    >
      {conNueva ? (
        recorte === undefined ? (
          <img src={nueva} alt="" width={800} height={600} onError={() => setRota(nueva)} />
        ) : (
          <CapasNueva url={nueva} recorte={recorte} marco={MARCO_TARJETA} alFallar={() => setRota(nueva)} />
        )
      ) : !mostrarHoy ? null : incluida !== undefined ? (
        <Dibujo url={incluida.inicio} clase="abierta-tarjeta" />
      ) : ilustracion === undefined ? (
        <span className="imagen-vacia">{tipo.charAt(0).toUpperCase()}</span>
      ) : (
        <IlustracionEjercicio nombre={nombre} ilustracion={ilustracion} />
      )}
    </div>
  );
}
