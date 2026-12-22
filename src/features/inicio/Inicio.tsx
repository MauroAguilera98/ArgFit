// REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-06 · REQ-F1-11 · REQ-F1-14 · TST-F1-036 · TST-F1-038 · TASK-D4-17 · TST-F1-001 · TST-F1-002 · TST-F1-017 · TST-F1-029 · TST-F1-030 · TASK-F1-01 · TASK-F1-02 · TST-F1-048 · TASK-F1-05 · TASK-D1-05 · TST-F1-101 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15
// REQ-F9-15 · TST-F9-071 · TASK-D2-10
// El inicio como una sola cadena: aviso → edad → sexo → aptitud → resto del perfil (TASK-F1-15: la aptitud usa el
// sexo). Muestra la primera pantalla que falta (retomar) y, con todo completo, lo que pasa como `children`.
// [SUPUESTO] El contenedor no está en las filas de las TASK: une las pantallas de F1-01 y F1-02 sin sumar reglas (las
// reglas están en `domain/puedeEntrenar.ts` y `domain/aptitud.ts`).
import { type ReactNode, useState } from "react";
import { AVISO_VERSION } from "../../catalogo/aviso";
import type { EstadoInicio } from "../../data/inicio";
import { bloqueadaPorSintomas } from "../../domain/aptitud";
import { type CampoPerfil, perfilListo } from "../../domain/puedeEntrenar";
import { Aptitud, RecomendacionMedica } from "./Aptitud";
import { Aviso } from "./Aviso";
import { Edad } from "./Edad";
import { faltaAptitud, mayorDeEdad, recomendacionPendiente, type ServiciosInicio } from "./estadoInicio";
import { Perfil } from "./Perfil";
import { ResumenPerfil } from "./ResumenPerfil";

export { inicioCompleto, type ServiciosInicio } from "./estadoInicio";

type Props = {
  estado: EstadoInicio;
  servicios: ServiciosInicio;
  /** La persona confirmó el resumen: quien arma las rutas la lleva al plan, esté en la dirección que esté (TST-F1-036). */
  alTerminar?: () => void;
  /** Si se pasa, es el valor inicial de "mostrar el resumen al terminar"; si no, se calcula al montarse. */
  conResumenInicial?: boolean;
  children?: ReactNode;
};

export function Inicio({ estado, servicios, alTerminar, conResumenInicial, children }: Props) {
  // REQ-F1-14: al terminar el cuestionario se muestra el resumen hasta confirmar.
  // Solo si al abrir faltaba el perfil entero o alguna pregunta: un aviso nuevo o una aptitud nueva no lo piden.
  const [conResumen] = useState(
    () => conResumenInicial ?? (estado.perfil === null || !perfilListo(estado.respondidas, estado.perfil.lugar)),
  );
  const [confirmado, setConfirmado] = useState(false);
  const [editando, setEditando] = useState<CampoPerfil | null>(null);
  if (estado.aviso?.version !== AVISO_VERSION) {
    return <Aviso alAceptar={servicios.aceptarAviso} />;
  }
  // D146: sin perfil, o con un perfil sin la marca de mayor de edad (uno del esquema 2 con una edad que no era de 18 a 100,
  // que la migración 3 no marca), se pide la edad.
  if (estado.perfil === null || !mayorDeEdad(estado)) return <Edad alGuardar={servicios.guardarMayorDeEdad} />;
  // Persistida: si cierra la app antes de tocar "Seguir", al volver se muestra de nuevo.
  const pendiente = recomendacionPendiente(estado);
  if (pendiente !== null)
    return (
      <RecomendacionMedica
        sintomas={bloqueadaPorSintomas(estado.aptitudes)}
        alSeguir={() => servicios.marcarRecomendacionVista(pendiente)}
      />
    );
  // Sin aptitud, o (TASK-F1-15) la última se respondió sin la pregunta de embarazo y el sexo de ahora la muestra (pasó de
  // "hombre" a otro valor, por "Atrás", "Cambiar" en el resumen o Mi perfil). Sale de lo guardado: recargar o cerrar la
  // app no lo saltea. Se guarda con el mismo servicio de siempre; al responder sigue donde estaba.
  if (faltaAptitud(estado)) {
    // TASK-F1-15: el sexo va antes de la aptitud; `Perfil` cae en él por ser la primera pregunta.
    if (!estado.respondidas.includes("sexo")) {
      return (
        <Perfil
          perfil={estado.perfil}
          respondidas={estado.respondidas}
          alResponder={servicios.responderPerfil}
          soloCampo="sexo"
        />
      );
    }
    return <Aptitud sexo={estado.perfil.sexo} alResponder={servicios.guardarAptitud} />;
  }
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
