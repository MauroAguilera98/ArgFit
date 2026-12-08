// REQ-F4-31 · TST-F4-104 · TASK-F4-23 · TASK-D4-48 · TASK-D4-53 · DES-D4-36
// REQ-F4-19 · TST-F4-055 · TASK-F4-10 · REQ-F8-01 · REQ-F7-11 · REQ-F10-01 · REQ-F11-04 · TASK-F8-01 · TASK-F7-01 · TASK-F10-01 · TASK-F11-01 · REQ-F5-01 · REQ-F9-07 · REQ-F1-01 · REQ-F1-06 · REQ-F1-11 · REQ-F2-04 · REQ-F2-06 · REQ-F2-07 · REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · REQ-F9-04 · REQ-F9-05 · REQ-F9-06 · REQ-F5-07 · TST-F9-016 · TST-F1-002 · TST-F1-018 · TST-F1-029 · TST-F1-030 · TST-F1-036 · TST-F9-001 · TST-F9-015 · TASK-D1-01 · TASK-F1-01 · TASK-F1-02 · TASK-F2-02 · TASK-F2-03 · TASK-D2-02 · TASK-D2-04 · TASK-D2-05 · TASK-F5-01 · REQ-F1-15 · TST-F1-041 · TST-F1-042 · TASK-F5-06 · TASK-F2-05 · REQ-F1-18 · TST-F1-062 · TASK-F1-09 · REQ-F3-02 · TST-F3-028 · TASK-F3-06
import { useLiveQuery } from "dexie-react-hooks";
import { lazy, type ReactNode, Suspense, useEffect, useMemo, useState } from "react";
import { Link, Redirect, Route, Router, Switch, useLocation, useParams } from "wouter";
import { AVISO_VERSION } from "../catalogo/aviso";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { guardarAjuste, guardarPropio } from "../data/ajustes";
import { alCerrarPorOtraPestana, entornoDelNavegador } from "../data/candado";
import { type ArgFitDb, abrirBase, alCambiarVersion, crearDb, leerGeneracion, NOMBRE_BASE } from "../data/db";
import {
  aceptarAviso,
  type EstadoInicio,
  guardarAptitud,
  guardarEdad,
  leerEstadoInicio,
  marcarRecomendacionVista,
  responderPerfil,
} from "../data/inicio";
import { type AperturaDeBase, abrirConRespaldo } from "../data/migraciones";
import {
  debeAvisarPersistencia,
  descartarRecordatorio,
  leerPersistencia,
  leerRecordatorio,
  marcarAvisoPersistenciaVisto,
  pedirPersistencia,
} from "../data/persistencia";
import { recalcularPosturaSinPelvis } from "../data/posturaSinPelvis";
import { desbloqueosDe, estadoEjercicio } from "../domain/progresion/dolor";
import type { EjercicioPropio } from "../domain/tipos";
import { Biblioteca } from "../features/biblioteca/Biblioteca";
import { propioComoFicha } from "../features/biblioteca/buscar";
import { Ficha } from "../features/biblioteca/Ficha";
import { AvisoDeCopia, AvisoPersistencia, RecordatorioExportar } from "../features/datos/AvisosDatos";
import { Inicio, inicioCompleto, type ServiciosInicio } from "../features/inicio/Inicio";
import { Terminos } from "../features/inicio/Terminos";
import { useRegistrarNavegacion, Volver } from "../ui/Volver";
import { AnuncioDeRuta } from "./AnuncioDeRuta";
import { Encabezado, NavegacionInferior } from "./Navegacion";
import { AvisoDeProgreso, MisionesHoy } from "./rutasAviso";
import { ImportarRutinaRuta, MisRutinasRuta, PlanRuta, RutinaPropiaRuta } from "./rutasPlan";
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
const EjercicioPropioForm = lazy(() =>
  import("../features/biblioteca/EjercicioPropio").then((m) => ({ default: m.EjercicioPropioForm })),
);

/** Mientras se baja una pantalla (la primera vez): un aviso corto y accesible, nunca la pantalla en blanco. */
function Cargando() {
  return (
    <main>
      <p role="status">Cargando…</p>
    </main>
  );
}

// Una sola base por pestaña; se abre al primer uso. `generacion` se lee al abrir (DES-D2-02).
let baseUnica: ArgFitDb | null = null;
const obtenerBase = () => {
  baseUnica ??= crearDb();
  return baseUnica;
};

function NoEncontrada() {
  return (
    <main>
      <h1>No encontramos esa pantalla</h1>
      <p>
        <Link href="/" className="boton-enlace">
          Volver al inicio
        </Link>
      </p>
    </main>
  );
}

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
      guardarEdad: (edad) => guardarEdad(db, generacion, edad, Date.now()),
      guardarAptitud: (respuestas, id) => guardarAptitud(db, generacion, respuestas, Date.now(), id),
      marcarRecomendacionVista: (id) => marcarRecomendacionVista(db, generacion, id),
      responderPerfil: (r) => responderPerfil(db, generacion, r),
    };
  }, [base]);
  // Al confirmar el resumen se va al plan aunque la dirección sea otra: la barra de pestañas se ve durante las preguntas
  // y un toque ahí, o un enlace directo, dejaba a la persona en esa pantalla al terminar (TST-F1-013, TST-F1-036).
  const [, irA] = useLocation();
  return (
    <Inicio estado={estado} servicios={servicios} alTerminar={() => irA("/", { replace: true })}>
      <Suspense fallback={<Cargando />}>{children}</Suspense>
    </Inicio>
  );
}

function perfilDeLista(estado: EstadoInicio) {
  return {
    lugar: estado.perfil?.lugar ?? "",
    equipo: estado.perfil?.equipo ?? [],
    zonasSensibles: estado.perfil?.zonasSensibles ?? [],
    experiencia: estado.perfil?.experiencia,
  };
}

/** Ids bloqueados por dolor (REQ-F6-05): un bloqueo sin un desbloqueo posterior. */
function useBloqueados(db: ArgFitDb): string[] {
  const filas = useLiveQuery(async () => {
    const [bloqueos, confirmaciones] = await Promise.all([db.bloqueos.toArray(), db.confirmaciones.toArray()]);
    const desbloqueos = desbloqueosDe(confirmaciones);
    const ids = [...new Set(bloqueos.map((b) => b.ejercicioId))];
    return ids.filter((id) => estadoEjercicio(id, bloqueos, desbloqueos) === "bloqueado");
  }, [db]);
  return filas ?? [];
}

/** Mientras carga, la lista vacía es siempre la misma: un `[]` nuevo por render invalidaría los `useMemo` de la lista. */
const SIN_PROPIOS: readonly EjercicioPropio[] = [];

function BibliotecaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]) ?? SIN_PROPIOS;
  const bloqueados = useBloqueados(base.db);
  return (
    <Biblioteca
      perfil={perfilDeLista(estado)}
      bloqueados={bloqueados}
      propios={propios}
      alCrearPropio={() => irA("/biblioteca/nuevo")}
    />
  );
}

function NuevoPropioRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const zonas = estado.perfil?.zonasSensibles ?? [];
  return (
    <EjercicioPropioForm
      zonasDeclaradas={zonas}
      alGuardar={async (propio) => {
        await guardarPropio(base.db, base.generacion, propio);
        irA("/biblioteca");
      }}
    />
  );
}

function FichaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const { id = "" } = useParams<{ id: string }>();
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]);
  const ajuste = useLiveQuery(async () => (await base.db.ajustesEjercicio.get(id)) ?? null, [base.db, id]);
  const bloqueados = useBloqueados(base.db);
  const ejercicio =
    BIBLIOTECA.find((e) => e.id === id) ??
    (() => {
      const p = propios?.find((x) => x.id === id);
      return p === undefined ? undefined : propioComoFicha(p);
    })();
  // Mientras la consulta del ajuste todavía trae el del ejercicio anterior, se espera (no se mezclan ids).
  if (propios === undefined || ajuste === undefined || (ajuste !== null && ajuste.ejercicioId !== id)) return null;
  if (ejercicio === undefined) return <NoEncontrada />;
  return (
    <Ficha
      key={ejercicio.id}
      ejercicio={ejercicio}
      perfil={perfilDeLista(estado)}
      bloqueados={bloqueados}
      ajuste={{ actual: ajuste, alGuardar: (a) => guardarAjuste(base.db, base.generacion, a) }}
      condiciones={estado.perfil?.condiciones ?? []}
    />
  );
}

function Contenido({ base }: { base: Base }) {
  const estado = useLiveQuery(() => leerEstadoInicio(base.db), [base.db]);
  const completo = estado !== undefined && inicioCompleto(estado);
  // Al terminar el inicio se le pide al navegador que no borre los datos (REQ-F9-04); se guarda el resultado una vez.
  useEffect(() => {
    if (!completo) return;
    const almacenamiento = typeof navigator === "undefined" ? undefined : navigator.storage;
    void pedirPersistencia(base.db, base.generacion, almacenamiento).catch(() => undefined);
  }, [completo, base]);
  // Hasta leer lo guardado no se muestra nada: un aviso que parpadea invitaría a aceptar de nuevo.
  if (estado === undefined) return null;
  const protegida = (hijo: ReactNode) => (
    <Protegida base={base} estado={estado}>
      {hijo}
    </Protegida>
  );
  return (
    <>
      {/* Una sola vez para todas las pantallas: no se vuelve a calcular al cambiar de ruta (DES-D1-06). */}
      {completo && <AvisoDeProgreso base={base} />}
      <Switch>
        <Route path="/terminos" component={Terminos} />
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
    </>
  );
}

type Problema = Exclude<AperturaDeBase<ArgFitDb>, { estado: "ok" }>;
type Apertura = { tipo: "abriendo" } | { tipo: "lista"; base: Base } | { tipo: "problema"; problema: Problema };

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
        if (vivo) setApertura({ tipo: "lista", base: { db, generacion } });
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
  return apertura.tipo === "lista" ? <Contenido base={apertura.base} /> : null;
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

export function Rutas() {
  return (
    <Router>
      <RegistrarNavegacion />
      <Encabezado />
      <ConBase />
      <NavegacionInferior />
      {/* Al final: sus efectos corren después de los de la pantalla, que puede haber enfocado un campo (REQ-F1-15). */}
      <AnuncioDeRuta />
    </Router>
  );
}
