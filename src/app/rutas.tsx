// REQ-F1-23 · TST-F1-109 · TASK-F1-17 · DES-F1-11 · TASK-F1-19
// REQ-F4-31 · TST-F4-104 · TASK-F4-23 · TASK-D4-48 · TASK-D4-53 · TASK-D4-55 · TASK-D4-56 · DES-D4-36 · REQ-F2-19 · TASK-F2-18 · REQ-F5-15 · TST-F5-031 · TASK-D1-07 · REQ-F2-21 · TASK-F2-23
// REQ-F9-04 · TST-F9-064 · TST-F9-065 · TST-F9-066 · TASK-D2-09
// REQ-F4-19 · TST-F4-055 · TASK-F4-10 · REQ-F8-01 · REQ-F7-11 · REQ-F10-01 · REQ-F11-04 · TASK-F8-01 · TASK-F7-01 · TASK-F10-01 · TASK-F11-01 · REQ-F5-01 · REQ-F9-07 · REQ-F1-01 · REQ-F1-06 · REQ-F1-11 · REQ-F2-04 · REQ-F2-06 · REQ-F2-07 · REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · REQ-F9-04 · REQ-F9-05 · REQ-F9-06 · REQ-F5-07 · TST-F9-016 · TST-F1-002 · TST-F1-018 · TST-F1-029 · TST-F1-030 · TST-F1-036 · TST-F9-001 · TST-F9-015 · TASK-D1-01 · TASK-F1-01 · TASK-F1-02 · TASK-F2-02 · TASK-F2-03 · TASK-D2-02 · TASK-D2-04 · TASK-D2-05 · TASK-F5-01 · REQ-F1-15 · TST-F1-041 · TST-F1-042 · TASK-F5-06 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TASK-F1-09 · REQ-F3-02 · TST-F3-028 · TASK-F3-06 · TASK-D1-05 · TST-F1-104 · TASK-F1-15
// REQ-F1-24 · TST-F1-115 · TST-F1-116 · TST-F1-118 · TST-F1-119 · TASK-F1-18
import { useLiveQuery } from "dexie-react-hooks";
import { lazy, type ReactNode, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Redirect, Route, Router, Switch, useLocation } from "wouter";
import { AVISO_VERSION } from "../catalogo/aviso";
import { alCerrarPorOtraPestana, entornoDelNavegador } from "../data/candado";
import {
  type ArgFitDb,
  abrirBase,
  alCambiarVersion,
  crearDb,
  leerGeneracion,
  leerMaxAhora,
  NOMBRE_BASE,
} from "../data/db";
import {
  aceptarAviso,
  type EstadoInicio,
  guardarAptitud,
  guardarMayorDeEdad,
  leerAptitudVencida,
  leerEstadoInicio,
  marcarRecomendacionVista,
  responderPerfil,
} from "../data/inicio";
import { type AperturaDeBase, abrirConRespaldo } from "../data/migraciones";
import {
  almacenamientoDelNavegador,
  debeAvisarPersistencia,
  descartarRecordatorio,
  leerPersistencia,
  leerRecordatorio,
  marcarAvisoPersistenciaVisto,
  pedirPersistencia,
} from "../data/persistencia";
import { recalcularPosturaSinPelvis } from "../data/posturaSinPelvis";
import { ponerPuntajesAlDia } from "../data/rehacerPuntajes";
import { ultimaAptitud } from "../domain/aptitud";
import { perfilListo } from "../domain/puedeEntrenar";
import { horaEfectiva } from "../domain/tiempo";
import { AvisoDeCopia, AvisoPersistencia, RecordatorioExportar } from "../features/datos/AvisosDatos";
import { inicioCompleto, inicioPideAlgo, type ServiciosInicio } from "../features/inicio/estadoInicio";
import { recorridoAbierto, suscribirRecorrido } from "../features/recorrido/abierto";
import { Cargando } from "../ui/Cargando";
import { LimiteDeError } from "../ui/LimiteDeError";
import { useRegistrarNavegacion, Volver } from "../ui/Volver";
import { AnuncioDeRuta } from "./AnuncioDeRuta";
import { AVISO_CERRADA_SOLA, cerrarAbandonadaAlAbrir } from "./cerradaSola";
import { EVENTO_REVISAR_APTITUD } from "./eventos";
import { Encabezado, NavegacionInferior } from "./Navegacion";
import { NoEncontrada } from "./NoEncontrada";
import { AvisoDeProgreso, MisionesHoy } from "./rutasAviso";
import { SeccionesPerfil, SeccionesPlan } from "./SubNavegacion";

type Base = { db: ArgFitDb; generacion: number };

// PAR-62 (DES-D1-06): el plan es la pantalla inicial y queda en el chunk principal; el resto se baja al abrirlo y queda en el
// precache del service worker, así que sin conexión sigue andando.
const SesionRuta = lazy(() => import("./rutasSesion").then((m) => ({ default: m.SesionRuta })));
const MovilidadRuta = lazy(() => import("./rutasSesion").then((m) => ({ default: m.MovilidadRuta })));
const EvaluacionRuta = lazy(() => import("./rutasEvaluacion").then((m) => ({ default: m.EvaluacionRuta })));
const PerfilRuta = lazy(() => import("./rutasEvaluacion").then((m) => ({ default: m.PerfilRuta })));
const EvolucionRuta = lazy(() => import("./rutasProgreso").then((m) => ({ default: m.EvolucionRuta })));
const LogrosRuta = lazy(() => import("./rutasProgreso").then((m) => ({ default: m.LogrosRuta })));
const PersonajeRuta = lazy(() => import("./rutasProgreso").then((m) => ({ default: m.PersonajeRuta })));
const SemanaRuta = lazy(() => import("./rutasProgreso").then((m) => ({ default: m.SemanaRuta })));
const MisDatosRuta = lazy(() => import("./rutasDatos").then((m) => ({ default: m.MisDatosRuta })));
const BibliotecaRuta = lazy(() => import("./rutasBiblioteca").then((m) => ({ default: m.BibliotecaRuta })));
const FichaRuta = lazy(() => import("./rutasBiblioteca").then((m) => ({ default: m.FichaRuta })));
const GuiaMaquinas = lazy(() => import("../features/biblioteca/GuiaMaquinas"));
const GuiaIndice = lazy(() => import("../features/biblioteca/GuiaIndice"));
const GuiaApartado = lazy(() => import("../features/biblioteca/GuiaApartado"));
const Inicio = lazy(() => import("../features/inicio/Inicio").then((m) => ({ default: m.Inicio })));
const Terminos = lazy(() => import("../features/inicio/Terminos").then((m) => ({ default: m.Terminos })));
const NuevoPropioRuta = lazy(() => import("./rutasBiblioteca").then((m) => ({ default: m.NuevoPropioRuta })));

// PAR-62 (DES-D1-06, TASK-D1-07): el plan y su catálogo de ejercicios van en su propio chunk. Se pide acá, al cargar la app,
// así baja y se compila mientras se abre la base de datos (que es lo primero que espera la pantalla); el arranque ya no
// lleva los 255 ejercicios. Si ese primer pedido falla, se pide de nuevo la primera vez que se dibuja el plan; si también
// falla, "Algo falló" ofrece recargar, que lo vuelve a pedir.
const rutasPlan = import("./rutasPlan");
rutasPlan.catch(() => undefined);
const cargarRutasPlan = () => rutasPlan.catch(() => import("./rutasPlan"));
const PlanRuta = lazy(() => cargarRutasPlan().then((m) => ({ default: m.PlanRuta })));
const MisRutinasRuta = lazy(() => cargarRutasPlan().then((m) => ({ default: m.MisRutinasRuta })));
const ImportarRutinaRuta = lazy(() => cargarRutasPlan().then((m) => ({ default: m.ImportarRutinaRuta })));
const RutinaPropiaRuta = lazy(() => cargarRutasPlan().then((m) => ({ default: m.RutinaPropiaRuta })));

// Una sola base por pestaña; se abre al primer uso. `generacion` se lee al abrir (DES-D2-02).
let baseUnica: ArgFitDb | null = null;
const obtenerBase = () => {
  baseUnica ??= crearDb();
  return baseUnica;
};

/** Avisos de datos en la pantalla principal: recordatorio de exportar (REQ-F9-05) y almacenamiento sin garantía (REQ-F9-04). */
export function AvisosDeDatos({ base }: { base: Base }) {
  const [, irA] = useLocation();
  const recordatorio = useLiveQuery(() => leerRecordatorio(base.db, Date.now()).catch(() => false), [base.db]);
  const persistencia = useLiveQuery(() => leerPersistencia(base.db).catch(() => null), [base.db]);
  const hayPersistencia = persistencia !== undefined && debeAvisarPersistencia(persistencia);
  const descartarTodo = () => {
    void descartarRecordatorio(base.db, base.generacion, Date.now()).catch(() => undefined);
    void marcarAvisoPersistenciaVisto(base.db, base.generacion).catch(() => undefined);
  };
  // Con los dos a la vez se dibuja uno solo, que dice lo de los dos (DES-D4-36); con uno, el de siempre.
  if (recordatorio === true && hayPersistencia)
    return <AvisoDeCopia alExportar={() => irA("/mis-datos")} alDescartar={descartarTodo} />;
  return (
    <>
      {recordatorio === true && (
        <RecordatorioExportar
          alExportar={() => irA("/mis-datos")}
          alDescartar={() => void descartarRecordatorio(base.db, base.generacion, Date.now()).catch(() => undefined)}
        />
      )}
      {hayPersistencia && (
        <AvisoPersistencia
          alExportar={() => irA("/mis-datos")}
          alEntendido={() => void marcarAvisoPersistenciaVisto(base.db, base.generacion).catch(() => undefined)}
        />
      )}
    </>
  );
}

/** Todo lo que no es la pantalla de términos pasa por el inicio: sin aviso vigente no se ve nada más (REQ-F1-01). */
function Protegida({ base, estado, children }: { base: Base; estado: EstadoInicio; children: ReactNode }) {
  // D39: exportar y borrar se hacen en Mis datos, ruta pública a la que lleva el enlace del aviso (DES-D4-16).
  const servicios: ServiciosInicio = useMemo(() => {
    const { db, generacion } = base;
    return {
      aceptarAviso: () => aceptarAviso(db, generacion, AVISO_VERSION, Date.now()),
      guardarMayorDeEdad: (edad) => guardarMayorDeEdad(db, generacion, edad, Date.now()),
      // Con la hora efectiva, como en Mi perfil: la fila nueva no queda antes de un hecho ya registrado (DES-D2-01). Este
      // es también el guardado cuando el inicio vuelve a pedir la aptitud desde otra pantalla (TASK-F1-15).
      guardarAptitud: async (respuestas, id, sinEmbarazo) =>
        guardarAptitud(db, generacion, respuestas, horaEfectiva(Date.now(), await leerMaxAhora(db)), id, sinEmbarazo),
      marcarRecomendacionVista: (id) => marcarRecomendacionVista(db, generacion, id),
      responderPerfil: (r) => responderPerfil(db, generacion, r),
    };
  }, [base]);
  // Al confirmar el resumen se va al plan aunque la dirección sea otra: la barra de pestañas se ve durante las preguntas
  // y un toque ahí, o un enlace directo, dejaba a la persona en esa pantalla al terminar (TST-F1-013, TST-F1-036).
  const [, irA] = useLocation();
  // Mismo criterio de resumen que antes, calculado al abrir (cuando `Inicio` se montaba junto con esta pantalla).
  const [conResumenAlAbrir] = useState(
    () => estado.perfil === null || !perfilListo(estado.respondidas, estado.perfil.lugar),
  );
  // Quien ya terminó el inicio no baja su chunk (PAR-62). Si después el estado pide algo, `Inicio` se monta en ese mismo
  // render y no se desmonta más (el cerrojo no vuelve a falso).
  const pide = inicioPideAlgo(estado);
  const cerrojo = useRef(pide);
  if (pide) cerrojo.current = true;
  if (!cerrojo.current) return <Suspense fallback={<Cargando />}>{children}</Suspense>;
  return (
    <Suspense fallback={<Cargando />}>
      <Inicio
        estado={estado}
        servicios={servicios}
        conResumenInicial={conResumenAlAbrir}
        alTerminar={() => irA("/", { replace: true })}
      >
        <Suspense fallback={<Cargando />}>{children}</Suspense>
      </Inicio>
    </Suspense>
  );
}

/**
 * El estado del inicio con el vencimiento de la aptitud (TASK-F1-18, D144). Se mira al abrir la app, al volver a ella, al
 * cambiar la última respuesta y cuando la sesión no deja empezar por eso (`EVENTO_REVISAR_APTITUD`), con la hora efectiva y
 * fuera de la lectura en vivo: guardar una serie no vuelve a armar las pantallas y una sesión ya empezada no se corta.
 * Hasta la primera vuelta no hay estado (no se muestra la app para después taparla con el cuestionario); una respuesta
 * nueva, que se acaba de dar con la hora efectiva, no está vencida mientras se vuelve a mirar.
 */
function useEstadoConVencimiento(db: ArgFitDb): EstadoInicio | undefined {
  const leido = useLiveQuery(() => leerEstadoInicio(db), [db]);
  const [apertura, setApertura] = useState(() => Date.now());
  useEffect(() => {
    const revisar = () => {
      if (document.visibilityState !== "hidden") setApertura(Date.now());
    };
    document.addEventListener("visibilitychange", revisar);
    window.addEventListener(EVENTO_REVISAR_APTITUD, revisar);
    return () => {
      document.removeEventListener("visibilitychange", revisar);
      window.removeEventListener(EVENTO_REVISAR_APTITUD, revisar);
    };
  }, []);
  const ultimaId = leido === undefined ? undefined : (ultimaAptitud(leido.aptitudes)?.id ?? null);
  const [vencida, setVencida] = useState<{ ultimaId: string; apertura: number; valor: boolean } | null>(null);
  useEffect(() => {
    if (ultimaId === undefined || ultimaId === null) return;
    let vivo = true;
    // `[SUPUESTO]` Si la lectura falla, no se da por vencida: la app sigue usable y se vuelve a mirar en la próxima vuelta.
    leerAptitudVencida(db, apertura).then(
      (valor) => vivo && setVencida({ ultimaId, apertura, valor }),
      () => vivo && setVencida({ ultimaId, apertura, valor: false }),
    );
    return () => {
      vivo = false;
    };
  }, [db, ultimaId, apertura]);
  return useMemo(() => {
    if (leido === undefined) return undefined;
    if (ultimaId === null) return leido;
    if (vencida === null) return undefined;
    return vencida.ultimaId === ultimaId && vencida.valor ? { ...leido, aptitudVencida: true } : leido;
  }, [leido, ultimaId, vencida]);
}

function Contenido({ base, cerradaSola }: { base: Base; cerradaSola: boolean }) {
  const estado = useEstadoConVencimiento(base.db);
  const completo = estado !== undefined && inicioCompleto(estado);
  // La dirección reinicia el límite de error: al tocar otra pestaña se ve la pantalla nueva sin el aviso (REQ-F1-21).
  const [direccion] = useLocation();
  // El aviso de la sesión que se cerró sola se ve hasta cambiar de pantalla.
  const [direccionAlAbrir] = useState(direccion);
  // Al terminar el inicio se le pide al navegador que no borre los datos (REQ-F9-04) y se guarda el resultado; después, en
  // cada apertura, se vuelve a pedir si no se concedió (cada 24 h como mucho) o si se perdió lo concedido (TASK-D2-09).
  useEffect(() => {
    if (!completo) return;
    void pedirPersistencia(base.db, base.generacion, almacenamientoDelNavegador(), Date.now(), "abrir").catch(
      () => undefined,
    );
  }, [completo, base]);
  // Hasta leer lo guardado no se muestra nada: un aviso que parpadea invitaría a aceptar de nuevo.
  if (estado === undefined) return null;
  const protegida = (hijo: ReactNode) => (
    <Protegida base={base} estado={estado}>
      {hijo}
    </Protegida>
  );
  // El límite envuelve todo lo que cambia con la dirección (rutas públicas, `Protegida`, `Inicio` y los `Suspense`) y queda
  // dentro del armazón: el encabezado y la barra de pestañas son hermanos de `ConBase` y siguen a la vista y funcionando.
  return (
    <LimiteDeError claveDeReinicio={direccion} conBarra>
      {/* Una sola vez para todas las pantallas: no se vuelve a calcular al cambiar de ruta (DES-D1-06). */}
      {completo && <AvisoDeProgreso base={base} />}
      {cerradaSola && direccion === direccionAlAbrir && (
        <p role="status" className="aviso aviso-al-abrir">
          {AVISO_CERRADA_SOLA}
        </p>
      )}
      <Switch>
        <Route path="/terminos">
          <Suspense fallback={<Cargando />}>
            <Terminos />
          </Suspense>
        </Route>
        <Route path="/mis-datos">
          <Suspense fallback={<Cargando />}>
            <MisDatosRuta base={base} />
          </Suspense>
        </Route>
        <Route path="/mis-datos/borrar">
          <Suspense fallback={<Cargando />}>
            <MisDatosRuta base={base} inicial="borrar" />
          </Suspense>
        </Route>
        <Route path="/">
          {protegida(
            <>
              <SeccionesPlan />
              <PlanRuta
                base={base}
                estado={estado}
                recorrido
                avisos={
                  <>
                    <AvisosDeDatos base={base} />
                    <MisionesHoy base={base} />
                  </>
                }
              />
            </>,
          )}
        </Route>
        <Route path="/plan/rutinas">
          {protegida(
            <>
              <SeccionesPlan />
              <MisRutinasRuta base={base} />
            </>,
          )}
        </Route>
        <Route path="/plan/rutinas/importar">
          {protegida(
            <>
              <Volver alternativa="/plan/rutinas" />
              <ImportarRutinaRuta base={base} estado={estado} />
            </>,
          )}
        </Route>
        <Route path="/plan/rutina">
          {protegida(
            <>
              <Volver alternativa="/plan/rutinas" />
              <RutinaPropiaRuta base={base} estado={estado} />
            </>,
          )}
        </Route>
        {/* La key remonta la pantalla al cambiar de test: cada uno arranca con su propio id de fila (si no, el segundo
            test reusaba el id del primero y no se guardaba). */}
        <Route path="/evaluacion">
          {protegida(
            <>
              <Volver alternativa="/" />
              <EvaluacionRuta key="resultado" base={base} estado={estado} cual="resultado" />
            </>,
          )}
        </Route>
        <Route path="/evaluacion/movilidad">
          {protegida(
            <>
              <Volver alternativa="/evaluacion" />
              <EvaluacionRuta key="movilidad" base={base} estado={estado} cual="movilidad" />
            </>,
          )}
        </Route>
        <Route path="/evaluacion/postura">
          {protegida(
            <>
              <Volver alternativa="/evaluacion" />
              <EvaluacionRuta key="postura" base={base} estado={estado} cual="postura" />
            </>,
          )}
        </Route>
        <Route path="/evaluacion/resistencia">
          {protegida(
            <>
              <Volver alternativa="/evaluacion" />
              <EvaluacionRuta key="resistencia" base={base} estado={estado} cual="resistencia" />
            </>,
          )}
        </Route>
        <Route path="/evaluacion/fuerza">
          {protegida(
            <>
              <Volver alternativa="/evaluacion" />
              <EvaluacionRuta key="fuerza" base={base} estado={estado} cual="fuerza" />
            </>,
          )}
        </Route>
        <Route path="/personaje">
          {protegida(
            <>
              <SeccionesPerfil />
              <PersonajeRuta base={base} />
            </>,
          )}
        </Route>
        <Route path="/evolucion">{protegida(<EvolucionRuta base={base} />)}</Route>
        <Route path="/logros">
          {protegida(
            <>
              <SeccionesPerfil />
              <LogrosRuta base={base} />
            </>,
          )}
        </Route>
        <Route path="/semana">
          {protegida(
            <>
              <SeccionesPlan />
              <SemanaRuta base={base} />
            </>,
          )}
        </Route>
        <Route path="/movilidad">{protegida(<Redirect to="/" />)}</Route>
        <Route path="/perfil">
          {protegida(
            <>
              <SeccionesPerfil />
              <PerfilRuta base={base} estado={estado} />
            </>,
          )}
        </Route>
        {/* Con el perfil listo, la dirección del inicio lleva al plan y no cambia nada (REQ-F1-11). */}
        <Route path="/inicio">{protegida(<Redirect to="/" />)}</Route>
        <Route path="/biblioteca">{protegida(<BibliotecaRuta base={base} estado={estado} />)}</Route>
        <Route path="/biblioteca/nuevo">
          {protegida(
            <>
              <Volver alternativa="/biblioteca" />
              <NuevoPropioRuta base={base} estado={estado} />
            </>,
          )}
        </Route>
        <Route path="/biblioteca/guia">
          {protegida(
            <>
              <Volver alternativa="/biblioteca" />
              <GuiaIndice />
            </>,
          )}
        </Route>
        <Route path="/biblioteca/guia/:id">
          {protegida(
            <>
              <Volver alternativa="/biblioteca/guia" />
              <GuiaApartado siNoExiste={<NoEncontrada />} />
            </>,
          )}
        </Route>
        <Route path="/biblioteca/maquinas">
          {protegida(
            <>
              <Volver alternativa="/biblioteca/guia" />
              <GuiaMaquinas />
            </>,
          )}
        </Route>
        <Route path="/biblioteca/:id">
          {protegida(
            <>
              <Volver alternativa="/biblioteca" />
              <FichaRuta base={base} estado={estado} />
            </>,
          )}
        </Route>
        <Route path="/sesion/movilidad">{protegida(<MovilidadRuta base={base} estado={estado} />)}</Route>
        <Route path="/sesion/*?">{protegida(<SesionRuta base={base} estado={estado} />)}</Route>
        <Route component={NoEncontrada} />
      </Switch>
    </LimiteDeError>
  );
}

type Problema = Exclude<AperturaDeBase<ArgFitDb>, { estado: "ok" }>;
type Apertura =
  | { tipo: "abriendo" }
  | { tipo: "lista"; base: Base; cerradaSola: boolean }
  | { tipo: "problema"; problema: Problema };

const estiloAviso = { padding: 16, maxWidth: 640, margin: "0 auto", fontSize: 16, lineHeight: 1.4 } as const;
const estiloBoton = { minHeight: 44, minWidth: 44, padding: "8px 16px", fontSize: 16, cursor: "pointer" } as const;

/** Otra pestaña cambió los datos o la versión, o hubo una actualización: esta ya no escribe y pide recargar (DES-D2-03). */
function PedirRecarga({ motivo }: { motivo: "datos" | "version" }) {
  return (
    <main style={estiloAviso}>
      <h1>Recargá ArgFit</h1>
      <p role="alert">
        {motivo === "datos"
          ? "Tus datos cambiaron en otra pestaña: recargá."
          : "Hay una versión nueva de ArgFit abierta en otra pestaña: recargá."}
      </p>
      <button type="button" style={estiloBoton} onClick={() => window.location.reload()}>
        Recargar
      </button>
    </main>
  );
}

/** La base no se pudo abrir (REQ-F9-06): se dice qué pasa y, si hay datos, se ofrece exportarlos tal como estaban. */
function ProblemaDeBase({ problema }: { problema: Problema }) {
  const [salida, setSalida] = useState<string | null>(null);
  const texto: Record<Problema["estado"], string> = {
    bloqueada: "Hay otra pestaña de ArgFit abierta con una versión vieja. Cerrala y recargá.",
    "version-mas-nueva": "Tus datos son de una versión más nueva de ArgFit. Actualizá la app: no cambiamos tus datos.",
    "migracion-fallida":
      "No pudimos actualizar tus datos a la versión nueva, pero siguen como estaban. Exportalos para tener una copia.",
    ilegible: "No pudimos abrir los datos de ArgFit en este dispositivo.",
  };
  return (
    <main style={estiloAviso}>
      <h1>No se pudieron abrir tus datos</h1>
      <p role="alert">{texto[problema.estado]}</p>
      {problema.estado === "migracion-fallida" && (
        <p>
          <button
            type="button"
            style={estiloBoton}
            onClick={() =>
              // Se baja al tocar: es un camino raro y no tiene que pesar en la carga inicial (PAR-62).
              void import("../data/exportar")
                .then((m) => m.exportarRespaldo(problema.respaldo, Date.now(), m.entregarArchivo))
                .then(
                  (r) => setSalida(r === "hecha" ? "Listo: tus datos quedaron guardados en el archivo." : null),
                  () => setSalida("No se pudo exportar. Probá de nuevo."),
                )
            }
          >
            Exportar mis datos
          </button>
        </p>
      )}
      {salida !== null && <p role="status">{salida}</p>}
      <button type="button" style={estiloBoton} onClick={() => window.location.reload()}>
        Recargar
      </button>
    </main>
  );
}

function ConBase() {
  const [apertura, setApertura] = useState<Apertura>({ tipo: "abriendo" });
  const [otraPestana, setOtraPestana] = useState<"datos" | "version" | null>(null);
  useEffect(() => {
    let vivo = true;
    const db = obtenerBase();
    const bajas: (() => void)[] = [];
    // `abrirBase` compara `meta.esquema` con el del código: una base más nueva se informa como "versión más nueva".
    void abrirConRespaldo((alBloquear) => {
      db.on("blocked", alBloquear);
      return abrirBase(db);
    }, NOMBRE_BASE)
      .then(async (r) => {
        if (!vivo) return;
        if (r.estado !== "ok") return setApertura({ tipo: "problema", problema: r });
        // Otra pestaña actualizó la base, importó o borró todo: esta cierra su conexión y pide recargar (DES-D2-03, DES-D2-05).
        alCambiarVersion(db, () => setOtraPestana("version"));
        bajas.push(alCerrarPorOtraPestana(db, () => setOtraPestana("datos"), entornoDelNavegador()));
        const generacion = await leerGeneracion(db);
        // Una sola vez tras actualizar: las filas de Postura con la regla sin pelvis (D119). Si falla, no frena el
        // arranque: queda sin marca y se reintenta al próximo.
        await recalcularPosturaSinPelvis(db, generacion, Date.now()).catch(() => undefined);
        await ponerPuntajesAlDia(db, generacion, Date.now()).catch(() => undefined);
        const cerradaSola = await cerrarAbandonadaAlAbrir(
          { db, generacion },
          window.location.pathname,
          Date.now(),
        ).catch(() => false);
        if (vivo) setApertura({ tipo: "lista", base: { db, generacion }, cerradaSola });
      })
      .catch(() => {
        // Si abrir o leer la base rechaza (no solo "problema"), se muestra el aviso en vez de dejar la pantalla en blanco.
        if (vivo) setApertura({ tipo: "problema", problema: { estado: "ilegible", codigo: "ARGFIT-D2-ILEGIBLE" } });
      });
    return () => {
      vivo = false;
      for (const baja of bajas) baja();
    };
  }, []);
  if (otraPestana !== null) return <PedirRecarga motivo={otraPestana} />;
  if (apertura.tipo === "problema") return <ProblemaDeBase problema={apertura.problema} />;
  return apertura.tipo === "lista" ? <Contenido base={apertura.base} cerradaSola={apertura.cerradaSola} /> : null;
}

function RegistrarNavegacion() {
  useRegistrarNavegacion();
  return null;
}

/** ¿Hay una sesión en curso? La actualización de la app espera a que termine (DES-D1-04). */
export function useSesionEnCurso(): boolean {
  const db = obtenerBase();
  return (
    useLiveQuery(
      () =>
        db.sesiones
          .where("estado")
          .equals("en curso")
          .count()
          .then((n) => n > 0)
          .catch(() => false),
      [db],
    ) ?? false
  );
}

// El recorrido de bienvenida pasa por varias pantallas (TASK-F1-19): vive acá, fuera de las rutas, y su código se baja
// recién la primera vez que se abre (ADR 0006).
const RecorridoAbierto = lazy(() => import("../features/recorrido/RecorridoAbierto"));

function RecorridoGlobal() {
  const abierto = useSyncExternalStore(suscribirRecorrido, recorridoAbierto, () => false);
  const [usado, setUsado] = useState(false);
  if (abierto && !usado) setUsado(true);
  if (!usado && !abierto) return null;
  return (
    <Suspense fallback={null}>
      <RecorridoAbierto />
    </Suspense>
  );
}

export function Rutas() {
  return (
    <Router>
      <RegistrarNavegacion />
      <Encabezado />
      <ConBase />
      <NavegacionInferior />
      <RecorridoGlobal />
      {/* Al final: sus efectos corren después de los de la pantalla, que puede haber enfocado un campo (REQ-F1-15). */}
      <AnuncioDeRuta />
    </Router>
  );
}
