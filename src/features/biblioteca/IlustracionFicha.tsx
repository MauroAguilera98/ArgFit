// REQ-F2-10 · REQ-F2-13 · REQ-F2-14 · REQ-F2-18 · TST-F2-021 · TST-F2-032 · TST-F2-035 · TST-F2-036 · TST-F2-052 · TST-F2-053 · TST-F2-054 · TST-F2-057 · TST-F2-060 · TST-F2-061 · TST-F2-062 · TASK-D4-06 · TASK-D4-25 · TASK-D4-27 · TASK-D4-40 · TASK-D4-44 · TASK-D4-59 · TASK-D4-66 · DES-D4-06 · DES-D4-26 · DES-D4-27 · DES-D4-42
// La ilustración de la ficha en su propio chunk (PAR-72): ni las poses ni el motor cuentan para el JS inicial (PAR-62).
// El service worker lo guarda con el resto, así que se ve sin conexión (REQ-F2-08). Orden (D135, D136): la ilustración nueva
// (incluida en la app, o descargada aparte si la persona ya la bajó); si no hay o no se puede leer ni cargar, lo de siempre: la de
// fuente abierta incluida (D98) o la propia.
import { useState } from "react";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { FLECHAS_ABIERTAS } from "../../catalogo/flechasAbiertas";
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { ilustracionNuevaIncluida } from "../../catalogo/ilustracionesNuevas";
import { IlustracionEjercicio, type ParteMarcada } from "../../ui/figura/Figura";
import { useIlustracionAparte } from "./descargaIlustraciones";
import { IlustracionAbierta } from "./IlustracionAbierta";
import { IlustracionNueva } from "./IlustracionNueva";

export default function IlustracionFicha({ id, nombre }: { id: string; nombre: string }) {
  const incluidaNueva = ilustracionNuevaIncluida(id);
  const { url: descargada, leyendo } = useIlustracionAparte(incluidaNueva === undefined ? id : undefined);
  const nueva = incluidaNueva ?? descargada;
  // La dirección que no cargó: con otra (o con otro ejercicio) se vuelve a intentar.
  const [rota, setRota] = useState<string | undefined>(undefined);
  // Un instante, mientras se mira la caché de la descarga: no se muestra el dibujo de siempre para cambiarlo enseguida.
  if (nueva === undefined && leyendo) return null;
  if (nueva !== undefined && nueva !== rota)
    return <IlustracionNueva id={id} nombre={nombre} url={nueva} alFallar={() => setRota(nueva)} />;
  const incluida = ilustracionAbiertaDe(id);
  if (incluida !== undefined)
    return <IlustracionAbierta nombre={nombre} abierta={incluida} flecha={FLECHAS_ABIERTAS[id]} />;
  const ilustracion = ilustracionDe(id);
  if (ilustracion === undefined) return null;
  const lupa = ilustracion.lupa ?? lupaDe(id);
  const zona = lupa === undefined ? (ilustracion.zona ?? zonaDe(id)) : undefined;
  return (
    <IlustracionEjercicio
      nombre={nombre}
      ilustracion={{ ...ilustracion, ...(zona === undefined ? {} : { zona }), ...(lupa === undefined ? {} : { lupa }) }}
    />
  );
}

// [SUPUESTO, TASK-D4-40] El aro de zona repite la zona que la ficha de movilidad ya declara (su patrón); no agrega
// ninguna indicación nueva. En fuerza y postura no se marca hasta que Mauro lo decida.
const ZONA_POR_PATRON: Readonly<Record<string, ParteMarcada>> = {
  hombros: "hombro",
  "columna torácica": "espalda",
  cadera: "cadera",
  aductores: "muslo",
  isquiotibiales: "muslo",
  tobillos: "pie",
  muñecas: "mano",
  cuello: "cabeza",
};

export function zonaDe(id: string): ParteMarcada | undefined {
  const ejercicio = ejercicioPorId(id);
  return ejercicio?.tipo === "movilidad" ? ZONA_POR_PATRON[ejercicio.patron] : undefined;
}

// [SUPUESTO, TASK-D4-44] Gestos chicos: en estas zonas el movimiento casi no se ve con la figura entera, así que la ficha
// muestra esa parte agrandada en una lupa en vez del aro de zona.
const LUPA_POR_PATRON: Readonly<Record<string, ParteMarcada>> = { tobillos: "pie", muñecas: "mano", cuello: "cabeza" };

export function lupaDe(id: string): ParteMarcada | undefined {
  const ejercicio = ejercicioPorId(id);
  return ejercicio?.tipo === "movilidad" ? LUPA_POR_PATRON[ejercicio.patron] : undefined;
}
