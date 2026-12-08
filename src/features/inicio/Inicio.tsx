// REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-06 · REQ-F1-11 · REQ-F1-14 · TST-F1-036 · TST-F1-038 · TASK-D4-17 · TST-F1-001 · TST-F1-002 · TST-F1-017 · TST-F1-029 · TST-F1-030 · TASK-F1-01 · TASK-F1-02 · TST-F1-048 · TASK-F1-05
// El inicio como una sola cadena: aviso → edad → aptitud → perfil. Muestra la primera pantalla que falta (retomar) y,
// con todo completo, lo que pasa como `children`. [SUPUESTO] El contenedor no está en las filas de las TASK: une las
// pantallas de F1-01 y F1-02 sin sumar reglas (las reglas están en `domain/puedeEntrenar.ts`).
import { type ReactNode, useState } from "react";
import { AVISO_VERSION } from "../../catalogo/aviso";
import type { EstadoInicio } from "../../data/inicio";
import { type CampoPerfil, perfilListo, type RespuestaPerfil } from "../../domain/puedeEntrenar";
import { Aptitud, RecomendacionMedica } from "./Aptitud";
import { Aviso } from "./Aviso";
import { Edad } from "./Edad";
import { Perfil } from "./Perfil";
import { ResumenPerfil } from "./ResumenPerfil";

export type ServiciosInicio = {
  aceptarAviso: () => Promise<void>;
  guardarEdad: (edad: number) => Promise<void>;
  guardarAptitud: (respuestas: boolean[], id: string) => Promise<void>;
  /** La persona tocó "Seguir" en la recomendación médica de esa respuesta de aptitud. */
  marcarRecomendacionVista: (aptitudId: string) => Promise<void>;
  responderPerfil: (r: RespuestaPerfil) => Promise<void>;
};

/** ¿Terminó el inicio? Aviso vigente, edad, cuestionario de aptitud y todas las preguntas del perfil. */
export function inicioCompleto(e: EstadoInicio): boolean {
  return (
    e.aviso?.version === AVISO_VERSION &&
    e.perfil !== null &&
    e.aptitudes.length > 0 &&
    perfilListo(e.respondidas, e.perfil.lugar)
  );
}

type Props = {
  estado: EstadoInicio;
  servicios: ServiciosInicio;
  /** La persona confirmó el resumen: quien arma las rutas la lleva al plan, esté en la dirección que esté (TST-F1-036). */
  alTerminar?: () => void;
  children?: ReactNode;
};

/** La recomendación médica pendiente: la última respuesta tiene un "sí", no tiene el visto bueno y no se tocó "Seguir". */
function recomendacionPendiente(e: EstadoInicio): string | null {
  const ultima = e.aptitudes[e.aptitudes.length - 1];
  if (ultima === undefined || ultima.vistoBuenoMedico || !ultima.respuestas.some(Boolean)) return null;
  return e.recomendacionVista === ultima.id ? null : ultima.id;
}

export function Inicio({ estado, servicios, alTerminar, children }: Props) {
  // REQ-F1-14: al terminar el cuestionario se muestra el resumen hasta confirmar.
  // Solo si al abrir faltaba el perfil entero o alguna pregunta: un aviso nuevo o una aptitud nueva no lo piden.
  const [conResumen] = useState(() => estado.perfil === null || !perfilListo(estado.respondidas, estado.perfil.lugar));
  const [confirmado, setConfirmado] = useState(false);
  const [editando, setEditando] = useState<CampoPerfil | null>(null);
  if (estado.aviso?.version !== AVISO_VERSION) {
    return <Aviso alAceptar={servicios.aceptarAviso} />;
  }
  if (estado.perfil === null) return <Edad alGuardar={servicios.guardarEdad} />;
  // Persistida: si cierra la app antes de tocar "Seguir", al volver se muestra de nuevo.
  const pendiente = recomendacionPendiente(estado);
  if (pendiente !== null) return <RecomendacionMedica alSeguir={() => servicios.marcarRecomendacionVista(pendiente)} />;
  if (estado.aptitudes.length === 0) return <Aptitud alResponder={servicios.guardarAptitud} />;
  if (!perfilListo(estado.respondidas, estado.perfil.lugar)) {
    return <Perfil perfil={estado.perfil} respondidas={estado.respondidas} alResponder={servicios.responderPerfil} />;
  }
  if (conResumen && !confirmado) {
    if (editando !== null) {
      return (
        <Perfil
          perfil={estado.perfil}
          respondidas={estado.respondidas}
          alResponder={servicios.responderPerfil}
          campoForzado={editando}
          alTerminarEdicion={() => setEditando(null)}
        />
      );
    }
    return (
      <ResumenPerfil
        perfil={estado.perfil}
        alCambiar={setEditando}
        alConfirmar={() => {
          setConfirmado(true);
          alTerminar?.();
        }}
      />
    );
  }
  return <>{children}</>;
}
