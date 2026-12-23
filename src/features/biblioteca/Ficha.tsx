// TASK-D3-29 · REQ-F2-01 · REQ-F2-05 · REQ-F2-06 · REQ-F2-09 · TST-F2-001 · TST-F2-010 · TST-F2-011 · TST-F2-020 · TASK-F2-02 · REQ-F2-10 · TST-F2-021 · TASK-D4-06 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09 · TASK-D4-51 · TASK-D4-73 · REQ-F6-14 · TST-F6-075 · TASK-D3-15
// REQ-F1-10 · TST-F1-069 · TASK-D4-46 · TST-F2-040 · TST-F2-041 · TASK-D4-52 · TASK-D1-06 · DES-D4-53
// Ficha de un ejercicio: cómo se hace, errores, cuándo parar y las zonas que carga (DES-F2-01, DES-F2-02).
import { lazy, type ReactNode, Suspense, useId, useRef, useState } from "react";
import { Link } from "wouter";
import { BIBLIOTECA, zonasDeclaradas } from "../../catalogo/biblioteca";
import { notasDeCondiciones } from "../../catalogo/condiciones";
import { EN_MINUTOS } from "../../catalogo/medida";
import { conTextos } from "../../catalogo/textosFicha";
import {
  cargaMinimaDe,
  MENSAJE_CARGA_MINIMA,
  MENSAJE_PASO,
  type PreferenciasBarra,
  parsearKg,
  pasoDe,
  validarCargaMinima,
  validarPaso,
} from "../../data/ajustes";
import { alternativaPara } from "../../domain/disponible";
import { kgTexto } from "../../domain/progresion/topes";
import { cargaAltaPara } from "../../domain/progresion/zonas";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { AjusteEjercicio, Ejercicio, EjercicioBase } from "../../domain/tipos";
import { EtiquetaPeso } from "../../ui/EtiquetaPeso";
import { AvisoParar, ListaDeErrores, PasosNumerados } from "../../ui/Explicacion";
import { IconoChevronAbajo } from "../../ui/Iconos";
import { MarcaNivel } from "../../ui/MarcaNivel";
import { boton, botonPaso, campo, pantalla } from "../estilos";
import type { PerfilBiblioteca } from "./Biblioteca";

// REQ-F2-10: la ilustración carga aparte (PAR-72); mientras llega, la ficha ya se ve completa.
const IlustracionFicha = lazy(() => import("./IlustracionFicha"));

type Props = {
  /** Sin textos, la ficha suma los del catálogo (DES-D1-06); un ejercicio propio ya trae los suyos. */
  ejercicio: EjercicioBase | Ejercicio;
  perfil: PerfilBiblioteca;
  bloqueados: readonly string[];
  retirado?: boolean;
  biblioteca?: readonly EjercicioBase[];
  /** Si viene, la ficha deja editar el paso y la carga mínima del equipo (REQ-F2-06). */
  ajuste?: { actual: AjusteEjercicio | null; alGuardar: (a: AjusteEjercicio) => void | Promise<void> };
  /** Condiciones declaradas (REQ-F1-18): la nota de su tipo de ejercicio se muestra como texto informativo. */
  condiciones?: readonly string[];
  /** Unidad y barra de Preferencias (REQ-F1-20): en un ejercicio con barra, el peso más liviano predeterminado (D138). */
  preferencias?: PreferenciasBarra | null;
};

/** DES-D4-53: el peso más liviano de un ejercicio con barra es la barra sola. */
export const TEXTO_BARRA_SOLA = "La barra sola";

const capitalizar = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

// DES-D4-35: en vez de "Aumento de peso", la fila dice cómo avanza el ejercicio, en palabras simples.
const textoPaso = (e: Ejercicio, paso: number) =>
  EN_MINUTOS.has(e.id)
    ? "sumando resistencia o velocidad"
    : typeof e.paso === "number"
      ? `sumando ${kgTexto(paso)} kg`
      : e.paso === "segundos"
        ? "sumando segundos"
        : "sumando repeticiones";

export function Ficha({
  ejercicio,
  perfil,
  bloqueados,
  retirado = false,
  biblioteca = BIBLIOTECA,
  ajuste,
  condiciones = [],
  preferencias = null,
}: Props) {
  // DES-D1-06: los textos (pasos, errores y cuándo parar) salen de `textosFicha`, que viaja en el chunk de la ficha.
  const e = conTextos(ejercicio);
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  const choca = cargaAltaPara(e, zonas);
  const [viendo, setViendo] = useState(false);
  const alt = viendo ? alternativaPara(e, zonas, perfil, bloqueados, null, biblioteca) : null;
  // Pedido de Mauro: en fuerza, el primer músculo de la ficha es el principal y va destacado como referencia.
  const [principal, ...acompanan] = e.tipo === "fuerza" ? e.musculos : [];
  return (
    <main style={pantalla}>
      <h1>{e.nombre}</h1>
      {principal !== undefined && (
        <p className="ficha-principal">
          <span className="ficha-rotulo">Músculo principal</span> <strong>{capitalizar(principal)}</strong>
        </p>
      )}
      {retirado && (
        <p role="status">Este ejercicio está retirado: queda en tu historial, pero no se puede sumar a una rutina.</p>
      )}
      {choca.length > 0 && (
        <section role="note" className="tarjeta-aviso">
          <strong>Carga alta para {choca.join(", ")}</strong>
          <div>
            <button type="button" style={boton} aria-expanded={viendo} onClick={() => setViendo((v) => !v)}>
              Ver alternativa
            </button>
          </div>
          {viendo && (
            <p data-testid="alternativa">
              {alt === null ? (
                "No hay una alternativa disponible con tu equipo y tus zonas."
              ) : (
                <>
                  Alternativa: <Link href={`/biblioteca/${alt.id}`}>{alt.nombre}</Link>
                  {perfil.experiencia !== undefined && (
                    <>
                      {" "}
                      <MarcaNivel experiencia={perfil.experiencia} nivel={alt.nivel} />
                    </>
                  )}
                </>
              )}
            </p>
          )}
        </section>
      )}
      {/* REQ-F1-18: movilidad lleva la nota de movilidad, fuerza la de fuerza y postura ninguna; informativa, no alerta. */}
      {notasDeCondiciones(condiciones, e.tipo).map((nota) => (
        <p key={nota} className="nota-condiciones">
          {nota}
        </p>
      ))}
      {/* REQ-F2-10: después del aviso de carga alta, que sigue primero. */}
      <Suspense fallback={null}>
        <IlustracionFicha id={e.id} nombre={e.nombre} />
      </Suspense>
      <dl>
        <dt>Tipo</dt>
        <dd>{e.tipo}</dd>
        <dt>{e.tipo === "movilidad" ? "Zona" : "Patrón"}</dt>
        <dd>{e.patron}</dd>
        {principal === undefined && (
          <>
            <dt>Músculos</dt>
            <dd>{e.musculos.join(", ")}</dd>
          </>
        )}
        {acompanan.length > 0 && (
          <>
            <dt>Lo acompañan</dt>
            <dd>{acompanan.join(", ")}</dd>
          </>
        )}
        <dt>Equipo</dt>
        <dd>{e.equipo}</dd>
        <dt>Dónde</dt>
        <dd>{e.lugar}</dd>
        <dt>Nivel</dt>
        <dd>{e.nivel}</dd>
        <dt>Zonas que carga mucho</dt>
        <dd>{e.cargaAltaPara.length === 0 ? "ninguna" : e.cargaAltaPara.join(", ")}</dd>
        <dt>Cómo progresa</dt>
        <dd>{textoPaso(e, pasoDe(e, ajuste?.actual ?? null, preferencias))}</dd>
      </dl>
      {ajuste !== undefined && !retirado && (
        // `key`: al pasar de una ficha a otra (por ejemplo, con el enlace a la alternativa) el formulario arranca de
        // cero; si no, guardaría el salto de peso del ejercicio anterior con el id del nuevo.
        <PasoEquipo
          key={e.id}
          ejercicio={e}
          ajuste={ajuste.actual}
          alGuardar={ajuste.alGuardar}
          preferencias={preferencias}
        />
      )}
      <h2>Cómo se hace</h2>
      <PasosNumerados pasos={e.pasos} />
      {e.errores.length > 0 && (
        <>
          <h2>Errores comunes</h2>
          <ListaDeErrores errores={e.errores} />
        </>
      )}
      <AvisoParar titulo={<h2>Cuándo parar</h2>} texto={e.cuandoParar} />
    </main>
  );
}

type PropsPaso = {
  ejercicio: Ejercicio;
  ajuste: AjusteEjercicio | null;
  alGuardar: (ajuste: AjusteEjercicio) => void | Promise<void>;
  /** Sin preferencias, la barra por defecto (20 kg). */
  preferencias?: PreferenciasBarra | null;
};

/**
 * "Tu equipo" (REQ-F2-06, DES-D4-35): el salto de peso (de 0,25 a 5 kg) y el peso más liviano que se puede cargar (D2),
 * cada uno con su explicación y con "−" y "+" de 44 px. El "+" del peso más liviano suma un salto de peso.
 */
export function PasoEquipo({ ejercicio, ajuste, alGuardar, preferencias = null }: PropsPaso) {
  const idPaso = useId();
  const idMinima = useId();
  // D156: sin ajuste, el salto predeterminado (con barra, uno de los discos más chicos de Preferencias de cada lado).
  const pasoPredeterminado = typeof ejercicio.paso === "number" ? pasoDe(ejercicio, null, preferencias) : null;
  const [paso, setPaso] = useState(pasoPredeterminado === null ? "" : kgTexto(ajuste?.paso ?? pasoPredeterminado));
  // D138: sin ajuste, el peso más liviano es el predeterminado (con barra, el peso de la barra de Preferencias). Solo se
  // guarda un ajuste si la persona lo cambia.
  const minimaPredeterminada = cargaMinimaDe(ejercicio, null, preferencias);
  // DES-D4-53: en un ejercicio de la biblioteca con barra, sin un peso más liviano propio, la etiqueta "La barra sola".
  const barraSola =
    ejercicio.equipo === "barra" &&
    BIBLIOTECA.some((b) => b.id === ejercicio.id) &&
    (ajuste?.cargaMinima === undefined || ajuste.cargaMinima === null);
  const [minima, setMinima] = useState(kgTexto(ajuste?.cargaMinima ?? minimaPredeterminada));
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  // El freno al doble toque va en una ref: el estado no se actualiza entre dos toques del mismo render.
  const ocupado = useRef(false);
  const [estado, setEstado] = useState<"guardado" | "fallo" | null>(null);
  // DES-D4-35: los dos campos van plegados, como "Días de tu rutina"; el encabezado dice el valor.
  const [abiertoPaso, setAbiertoPaso] = useState(false);
  const [abiertoMinima, setAbiertoMinima] = useState(false);
  if (pasoPredeterminado === null) return null;
  // Sin tocar el salto queda el predeterminado, aunque no caiga en la grilla de 0,25 (5 lb = 2,27 kg).
  const leerPaso = () =>
    paso.trim() === kgTexto(pasoPredeterminado)
      ? ({ ok: true, centesimas: pasoPredeterminado } as const)
      : validarPaso(parsearKg(paso));
  // PV-18: el error de guardar queda atado al campo que falló (el salto primero, como en `guardar`).
  const pasoMal = error !== null && !leerPaso().ok;
  const minimaMal = error !== null && !pasoMal;

  const mover = (delta: number) => {
    const kg = parsearKg(paso);
    if (kg === null) return;
    const nuevo = Math.min(5, Math.max(0.25, Math.round((kg + delta) * 100) / 100));
    setPaso(kgTexto(Math.round(nuevo * 100)));
    setError(null);
    setEstado(null);
  };
  const moverMinima = (signo: 1 | -1) => {
    const kg = parsearKg(minima);
    if (kg === null) return;
    // Sube o baja de a un salto de peso; si el salto no es válido, de a 0,25 kg.
    const salto = leerPaso();
    const delta = (salto.ok ? salto.centesimas / 100 : 0.25) * signo;
    const nuevo = Math.min(500, Math.max(0, Math.round((kg + delta) * 100) / 100));
    setMinima(kgTexto(Math.round(nuevo * 100)));
    setError(null);
    setEstado(null);
  };
  async function guardar() {
    const p = leerPaso();
    // Sin tocar el peso más liviano queda el predeterminado, aunque no caiga en la grilla de 0,25 (45 lb = 20,41 kg).
    const sinCambio = minima.trim() === kgTexto(minimaPredeterminada);
    const m = sinCambio
      ? ({ ok: true, centesimas: minimaPredeterminada } as const)
      : validarCargaMinima(parsearKg(minima));
    if (!p.ok || !m.ok) {
      setError(!p.ok ? MENSAJE_PASO : MENSAJE_CARGA_MINIMA);
      // El campo con el error queda a la vista.
      if (!p.ok) setAbiertoPaso(true);
      else setAbiertoMinima(true);
      return;
    }
    if (ocupado.current) return;
    ocupado.current = true;
    setError(null);
    setEstado(null);
    setGuardando(true);
    try {
      // Si coincide con la ficha se guarda null: así un cambio de la ficha en una actualización sigue valiendo.
      await alGuardar({
        ejercicioId: ejercicio.id,
        paso: p.centesimas === pasoPredeterminado ? null : p.centesimas,
        cargaMinima: m.centesimas === minimaPredeterminada ? null : m.centesimas,
      });
      setEstado("guardado");
    } catch {
      // Sin detalle del error (DES-D1-05): solo el aviso genérico.
      setEstado("fallo");
    } finally {
      ocupado.current = false;
      setGuardando(false);
    }
  }
  return (
    <section className="tu-equipo">
      <h2>Tu equipo</h2>
      <p className="texto-suave tu-equipo-intro">
        Contale a la app qué pesos tenés, así te propone cargas que podés armar.
      </p>
      {/* DES-D4-33: "−", el campo y "+" quedan en una fila, sin que el "+" baje solo. */}
      <PlegableEquipo
        nombre="Salto de peso"
        valor={paso}
        abierto={abiertoPaso}
        alternar={() => setAbiertoPaso((v) => !v)}
      >
        <label htmlFor={idPaso} className="solo-lector">
          Salto de peso (kg)
        </label>
        <p id={`${idPaso}-ayuda`} className="ayuda-campo">
          Lo menos que podés sumar de una vez. Por ejemplo, si tus discos más chicos son de 1,25 kg, uno de cada lado
          suma 2,5 kg. Cuando te toque subir, la app sube de a este salto.
        </p>
        <div className="paso-equipo-fila">
          <button type="button" style={botonPaso} aria-label="Bajar el salto de peso" onClick={() => mover(-0.25)}>
            −
          </button>
          <input
            id={idPaso}
            style={{ ...campo, width: 96 }}
            inputMode="decimal"
            aria-invalid={pasoMal}
            aria-describedby={pasoMal ? `${idPaso}-ayuda ${idPaso}-error` : `${idPaso}-ayuda`}
            value={paso}
            onChange={(e) => {
              setPaso(e.target.value);
              setEstado(null);
            }}
          />
          <button type="button" style={botonPaso} aria-label="Subir el salto de peso" onClick={() => mover(0.25)}>
            +
          </button>
        </div>
      </PlegableEquipo>
      <PlegableEquipo
        nombre="Peso más liviano"
        valor={minima}
        abierto={abiertoMinima}
        alternar={() => setAbiertoMinima((v) => !v)}
      >
        <label htmlFor={idMinima} className="solo-lector">
          Peso más liviano (kg)
        </label>
        <p id={`${idMinima}-ayuda`} className="ayuda-campo">
          Lo menos que podés cargar: la barra sola, la mancuerna más chica o la primera placa de la máquina. La app
          nunca te propone menos.
        </p>
        {barraSola && <EtiquetaPeso id={`${idMinima}-barra`} tipo="barra" texto={TEXTO_BARRA_SOLA} />}
        <div className="paso-equipo-fila">
          <button
            type="button"
            style={botonPaso}
            aria-label="Bajar el peso más liviano"
            onClick={() => moverMinima(-1)}
          >
            −
          </button>
          <input
            id={idMinima}
            style={{ ...campo, width: 96 }}
            inputMode="decimal"
            aria-invalid={minimaMal}
            aria-describedby={[
              `${idMinima}-ayuda`,
              barraSola ? `${idMinima}-barra` : null,
              minimaMal ? `${idPaso}-error` : null,
            ]
              .filter((x) => x !== null)
              .join(" ")}
            value={minima}
            onChange={(e) => {
              setMinima(e.target.value);
              setEstado(null);
            }}
          />
          <button type="button" style={botonPaso} aria-label="Subir el peso más liviano" onClick={() => moverMinima(1)}>
            +
          </button>
        </div>
      </PlegableEquipo>
      {error !== null && (
        <p id={`${idPaso}-error`} role="alert">
          {error}
        </p>
      )}
      {estado === "fallo" && <p role="alert">{MENSAJE_ERROR_GUARDAR}</p>}
      {estado === "guardado" && <p role="status">Guardado</p>}
      {/* Mientras guarda se anuncia ocupado sin `disabled`, para no perder el foco (REQ-F5-16). */}
      <button
        className="primario tu-equipo-guardar"
        type="button"
        style={boton}
        aria-disabled={guardando ? "true" : undefined}
        aria-busy={guardando ? "true" : undefined}
        onClick={() => void guardar()}
      >
        Guardar mi equipo
      </button>
    </section>
  );
}

type PropsPlegable = {
  nombre: string;
  /** Lo que dice el campo; el encabezado lo muestra en kg. */
  valor: string;
  abierto: boolean;
  alternar: () => void;
  children: ReactNode;
};

/** DES-D4-35: un dato de "Tu equipo" plegado, con el formato de `.panel-plegable` ("Días de tu rutina", atributos). */
function PlegableEquipo({ nombre, valor, abierto, alternar, children }: PropsPlegable) {
  const idPanel = useId();
  const resumen = valor.trim() === "" ? "sin dato" : `${valor.trim()} kg`;
  return (
    <div className="panel-plegable panel-equipo">
      <h3>
        <button
          type="button"
          className="panel-encabezado"
          aria-expanded={abierto}
          aria-controls={idPanel}
          onClick={alternar}
        >
          <span>
            {/* Abierto, el valor ya está en el campo: el encabezado no lo repite (como "Días de tu rutina"). */}
            {abierto ? (
              nombre
            ) : (
              <>
                {nombre} <span className="panel-atributo-estado">· {resumen}</span>
              </>
            )}
          </span>
          <IconoChevronAbajo />
        </button>
      </h3>
      {/* Montado y oculto: lo escrito no se pierde al plegar. */}
      <div id={idPanel} hidden={!abierto} className="panel-cuerpo paso-equipo">
        {children}
      </div>
    </div>
  );
}
