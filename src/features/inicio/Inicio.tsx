// REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-06 · REQ-F1-11 · TST-F1-001 · TST-F1-002 · TST-F1-017 · TST-F1-029 · TST-F1-030 · TASK-F1-01 · TASK-F1-02
// El inicio como una sola cadena: aviso → edad → aptitud → perfil. Muestra la primera pantalla que falta (retomar) y,
// con todo completo, lo que pasa como `children`. [SUPUESTO] El contenedor no está en las filas de las TASK: une las
// pantallas de F1-01 y F1-02 sin sumar reglas (las reglas están en `domain/puedeEntrenar.ts`).
import { type ReactNode, useState } from "react";
import { AVISO_VERSION } from "../../catalogo/aviso";
import type { EstadoInicio } from "../../data/inicio";
import { perfilListo, type RespuestaPerfil } from "../../domain/puedeEntrenar";
import { Aptitud, RecomendacionMedica } from "./Aptitud";
import { Aviso } from "./Aviso";
import { Edad } from "./Edad";
import { Perfil } from "./Perfil";

export type ServiciosInicio = {
  aceptarAviso: () => Promise<void>;
  guardarEdad: (edad: number) => Promise<void>;
  guardarAptitud: (respuestas: boolean[]) => Promise<void>;
  responderPerfil: (r: RespuestaPerfil) => Promise<void>;
  exportar?: (() => void) | undefined;
  borrar?: (() => void) | undefined;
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

type Props = { estado: EstadoInicio; servicios: ServiciosInicio; children?: ReactNode };

export function Inicio({ estado, servicios, children }: Props) {
  const [recomendando, setRecomendando] = useState(false);
  if (estado.aviso?.version !== AVISO_VERSION) {
    return <Aviso alAceptar={servicios.aceptarAviso} alExportar={servicios.exportar} alBorrar={servicios.borrar} />;
  }
  if (estado.perfil === null) return <Edad alGuardar={servicios.guardarEdad} />;
  if (recomendando) return <RecomendacionMedica alSeguir={() => setRecomendando(false)} />;
  if (estado.aptitudes.length === 0) {
    return (
      <Aptitud
        alResponder={async (respuestas) => {
          // Se marca antes de guardar: al recargar el estado no se ve de pasada la pantalla siguiente.
          setRecomendando(respuestas.some(Boolean));
          try {
            await servicios.guardarAptitud(respuestas);
          } catch (e) {
            setRecomendando(false);
            throw e;
          }
        }}
      />
    );
  }
  if (!perfilListo(estado.respondidas, estado.perfil.lugar)) {
    return <Perfil perfil={estado.perfil} respondidas={estado.respondidas} alResponder={servicios.responderPerfil} />;
  }
  return <>{children}</>;
}
