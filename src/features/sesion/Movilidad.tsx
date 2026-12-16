// REQ-F5-07 · TST-F5-014 · TST-F5-015 · REQ-F5-11 · REQ-F5-16 · TST-F5-023 · TST-F5-024 · TST-F5-049 · TST-F5-050 · TASK-F5-02 · TASK-F5-09 · TST-F5-078 · TST-F5-079 · TASK-F5-18 · DES-D4-25 · REQ-F5-21 · TASK-D4-61 · TST-F5-085 · TASK-D4-68 · DES-D4-45 · TST-F5-087 · TST-F5-088 · TASK-D4-70 · DES-D4-47 · TASK-D4-74 · TASK-D4-75 · DES-D4-51 · TST-F5-089
// TST-F5-097 · DES-F5-02 · TASK-F5-21
// REQ-F5-13 · TST-F5-138 · TASK-D2-09
// Movilidad, postura, calentamiento y cierre (DES-F5-02): un ejercicio por vez con "Listo" y "Pasar" (D86), con la marca
// de hecho de cada uno guardada en la sesión. Queda completa si se marcan todos.
import { useEffect, useRef, useState } from "react";
import type { Sesion } from "../../domain/tipos";
import { IconoTilde } from "../../ui/Iconos";
import { mensajeDeGuardar } from "../errorGuardar";
import { boton, lista, pantalla } from "../estilos";
import { PasoAPaso } from "./PasoAPaso";
import { usePantallaEncendida } from "./pantallaEncendida";
import type { DatosResumen } from "./Resumen";
import { Resumen } from "./Resumen";
import { MENSAJE_OTRA_PESTANA } from "./Serie";

export type PasoLista = { clave: string; ejercicioId: string; nombre: string; segundos: number };

/** Hechos sobre el total; completa solo si se marcaron todos (REQ-F5-11). */
export function resumirMarcas(pasos: readonly Pick<PasoLista, "clave">[], marcas: readonly string[]) {
  const hechas = pasos.filter((p) => marcas.includes(p.clave)).length;
  return { hechas, planificadas: pasos.length, completa: pasos.length > 0 && hechas === pasos.length };
}

type PropsLista = {
  titulo: string;
  pasos: readonly PasoLista[];
  marcas: readonly string[];
  soloLectura: boolean;
  alMarcar: (clave: string) => void;
};

/**
 * La lista con una marca por ejercicio, solo en la sesión de movilidad (DES-D4-25): cada fila es una tarjeta que se toca
 * entera, con el círculo que se llena con el tilde, el nombre y el tiempo en texto suave. El título queda como etiqueta.
 */
export function ListaMarcable({ titulo, pasos, marcas, soloLectura, alMarcar }: PropsLista) {
  return (
    <section aria-label={titulo}>
      <ul style={lista}>
        {pasos.map((p) => {
          const hecho = marcas.includes(p.clave);
          return (
            <li key={p.clave}>
              <button
                type="button"
                className="tarjeta lista-marcable-fila"
                aria-pressed={hecho}
                aria-label={`${hecho ? "Desmarcar" : "Marcar como hecho"}: ${p.nombre}`}
                disabled={soloLectura}
                onClick={() => alMarcar(p.clave)}
              >
                <span className="dias-sesion-numero lista-marcable-marca" aria-hidden="true">
                  {hecho ? <IconoTilde /> : null}
                </span>
                <span className="dias-sesion-nombre lista-marcable-nombre">{p.nombre}</span>
                <span className="texto-suave lista-marcable-tiempo">{p.segundos} s</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export type ServiciosMovilidad = {
  marcar: (marcas: string[]) => Promise<void>;
  terminar: () => Promise<DatosResumen>;
};

/**
 * La sesión la registra otra pestaña (DES-D2-03): solo lectura y "Seguir en esta pestaña". Si no se puede tomar (o falla),
 * se avisa en vez de no hacer nada. `seguirAqui` devuelve si esta pestaña quedó como dueña.
 */
export function AvisoOtraPestana({
  seguirAqui,
  alSeguir,
}: {
  seguirAqui: () => Promise<boolean>;
  alSeguir: () => void;
}) {
  const [fallo, setFallo] = useState(false);
  return (
    <section role="status" aria-label="Sesión abierta en otra pestaña" className="aviso aviso-marcado">
      <p style={{ margin: 0 }}>Esta sesión está abierta en otra pestaña. Acá la podés mirar, pero no registrar.</p>
      <button
        type="button"
        style={boton}
        onClick={() => {
          setFallo(false);
          void seguirAqui().then(
            (ok) => (ok ? alSeguir() : setFallo(true)),
            () => setFallo(true),
          );
        }}
      >
        Seguir en esta pestaña
      </button>
      {fallo && <p role="alert">{MENSAJE_OTRA_PESTANA}</p>}
    </section>
  );
}

type Props = {
  sesion: Sesion;
  titulo: string;
  pasos: readonly PasoLista[];
  duena: boolean;
  servicios: ServiciosMovilidad;
  /** "Seguir en esta pestaña" cuando la sesión la registra otra: si se pasa, se ofrece sin ser la dueña. */
  alSeguirAqui?: () => Promise<boolean>;
};

export function Movilidad({ sesion, titulo, pasos, duena, servicios, alSeguirAqui }: Props) {
  const [marcas, setMarcas] = useState<string[]>(sesion.marcasHecho);
  const [resumen, setResumen] = useState<DatosResumen | null>(null);
  // El aviso de una escritura que falló: sin espacio, en palabras (REQ-F5-13, TASK-D2-09).
  const [fallo, setFallo] = useState<string | null>(null);
  const { hechas } = resumirMarcas(pasos, marcas);

  // La lista vigente va en una referencia: dos toques seguidos parten de lo último tocado, no de lo último dibujado.
  const vigentes = useRef<string[]>(sesion.marcasHecho);
  async function alternar(clave: string) {
    const antes = vigentes.current;
    const nuevas = antes.includes(clave) ? antes.filter((m) => m !== clave) : [...antes, clave];
    vigentes.current = nuevas;
    setMarcas(nuevas);
    setFallo(null);
    try {
      await servicios.marcar(nuevas);
    } catch (e) {
      vigentes.current = antes;
      setMarcas(antes);
      setFallo(mensajeDeGuardar(e));
    }
  }

  // Un solo cierre a la vez: el doble toque no repite nada y mientras guarda los botones no responden.
  const [ocupado, setOcupado] = useState(false);
  const guardando = useRef(false);
  // Tras un fallo el foco vuelve al botón tocado (que se apagó mientras guardaba).
  const botonTocado = useRef<HTMLElement | null>(null);
  const devolverFoco = useRef(false);
  useEffect(() => {
    if (!ocupado && devolverFoco.current) {
      devolverFoco.current = false;
      botonTocado.current?.focus();
    }
  }, [ocupado]);
  async function cerrar(clave: string | null) {
    if (guardando.current) return;
    guardando.current = true;
    botonTocado.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOcupado(true);
    setFallo(null);
    const antes = vigentes.current;
    try {
      if (clave !== null && !antes.includes(clave)) {
        const nuevas = [...antes, clave];
        await servicios.marcar(nuevas);
        vigentes.current = nuevas;
      }
    } catch (e) {
      setFallo(mensajeDeGuardar(e));
      devolverFoco.current = true;
      guardando.current = false;
      setOcupado(false);
      return;
    }
    try {
      setResumen(await servicios.terminar());
    } catch (e) {
      // La marca ya quedó guardada (en `vigentes`) pero la pantalla no avanza (DES-D4-47): sigue la tarjeta del último
      // con "Terminar", y el reintento solo repite el cierre.
      setFallo(mensajeDeGuardar(e));
      devolverFoco.current = true;
    }
    guardando.current = false;
    setOcupado(false);
  }

  // TST-F5-097: con la sesión abierta (hasta el resumen) y la pestaña a la vista, la pantalla no se apaga.
  usePantallaEncendida(resumen === null);

  if (resumen !== null) return <Resumen datos={resumen} />;
  return (
    <main style={pantalla}>
      <h1>{titulo}</h1>
      {!duena && alSeguirAqui !== undefined && (
        <AvisoOtraPestana seguirAqui={alSeguirAqui} alSeguir={() => undefined} />
      )}
      <PasoAPaso
        titulo="Ejercicios"
        pasos={pasos}
        marcas={marcas}
        soloLectura={!duena}
        alMarcar={(c) => void alternar(c)}
        sinLista
        alTerminarUltimo={(c, marcar) => void cerrar(marcar ? c : null)}
        ocupado={ocupado}
        pie={(esUltimo) => (
          <>
            {fallo !== null && <p role="alert">{fallo}</p>}
            {/* DES-D4-47: en el último ejercicio el "Terminar" está en la tarjeta y este no se repite. */}
            {!esUltimo && (
              <p>
                {/* TASK-D4-61: secundario mientras no haya ningún ejercicio hecho, principal desde el primero. */}
                <button
                  className={hechas > 0 ? "primario" : undefined}
                  type="button"
                  style={{ ...boton, width: "100%" }}
                  disabled={!duena || ocupado}
                  onClick={() => void cerrar(null)}
                >
                  Terminar
                </button>
              </p>
            )}
          </>
        )}
      />
    </main>
  );
}
