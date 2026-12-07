// REQ-F2-10 · REQ-F2-13 · REQ-F2-14 · TST-F2-021 · TST-F2-032 · TST-F2-035 · TST-F2-036 · TASK-D4-06 · TASK-D4-25 · TASK-D4-27 · TASK-D4-40 · TASK-D4-44 · DES-D4-06 · DES-D4-26 · DES-D4-27
// La ilustración de la ficha en su propio chunk (PAR-72): ni las poses ni el motor cuentan para el JS inicial (PAR-62).
// El service worker lo guarda con el resto, así que se ve sin conexión (REQ-F2-08). Si el ejercicio tiene una ilustración de
// fuente abierta (D98) se muestra esa; si no, la descargada aparte si la persona ya la bajó (D100); si no, la propia.
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { FLECHAS_ABIERTAS } from "../../catalogo/flechasAbiertas";
import { ilustracionDe } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { IlustracionEjercicio, type ParteMarcada } from "../../ui/figura/Figura";
import { useIlustracionAparte } from "./descargaIlustraciones";
import { IlustracionAbierta } from "./IlustracionAbierta";

export default function IlustracionFicha({ id, nombre }: { id: string; nombre: string }) {
  const incluida = ilustracionAbiertaDe(id);
  const aparte = useIlustracionAparte(incluida === undefined ? id : undefined);
  const abierta = incluida ?? aparte;
  if (abierta !== undefined)
    return <IlustracionAbierta nombre={nombre} abierta={abierta} flecha={FLECHAS_ABIERTAS[id]} />;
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
