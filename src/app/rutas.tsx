// REQ-F9-07 · REQ-F1-01 · REQ-F1-06 · REQ-F1-11 · REQ-F2-04 · REQ-F2-06 · REQ-F2-07 · TST-F9-016 · TST-F1-002 · TST-F1-018 · TST-F1-029 · TST-F1-030 · TASK-D1-01 · TASK-F1-01 · TASK-F1-02 · TASK-F2-02 · TASK-F2-03
import { useLiveQuery } from "dexie-react-hooks";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, Redirect, Route, Router, Switch, useLocation, useParams } from "wouter";
import { AVISO_VERSION } from "../catalogo/aviso";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { guardarAjuste, guardarPropio } from "../data/ajustes";
import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import {
  aceptarAviso,
  type EstadoInicio,
  guardarAptitud,
  guardarEdad,
  leerEstadoInicio,
  marcarRecomendacionVista,
  responderPerfil,
} from "../data/inicio";
import { desbloqueosDe, estadoEjercicio } from "../domain/progresion/dolor";
import { puedeEntrenar } from "../domain/puedeEntrenar";
import { Biblioteca } from "../features/biblioteca/Biblioteca";
import { propioComoFicha } from "../features/biblioteca/buscar";
import { EjercicioPropioForm } from "../features/biblioteca/EjercicioPropio";
import { Ficha } from "../features/biblioteca/Ficha";
import { Inicio, type ServiciosInicio } from "../features/inicio/Inicio";
import { Terminos } from "../features/inicio/Terminos";

type Base = { db: ArgFitDb; generacion: number };

// Una sola base por pestaña; se abre al primer uso. `generacion` se lee al abrir (DES-D2-02).
let baseUnica: ArgFitDb | null = null;
const obtenerBase = () => {
  baseUnica ??= crearDb();
  return baseUnica;
};

function NoEncontrada() {
  return (
    <main>
      <p>No encontramos esa pantalla.</p>
      <p>
        <Link href="/">Volver al inicio</Link>
      </p>
    </main>
  );
}

function Plan() {
  return (
    <main style={{ padding: 16 }}>
      <h1>Tu plan</h1>
      <p>
        <Link href="/biblioteca" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Biblioteca de ejercicios
        </Link>
      </p>
    </main>
  );
}

/** Todo lo que no es la pantalla de términos pasa por el inicio: sin aviso vigente no se ve nada más (REQ-F1-01). */
function Protegida({ base, estado, children }: { base: Base; estado: EstadoInicio; children: ReactNode }) {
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
  return (
    <Inicio estado={estado} servicios={servicios}>
      {children}
    </Inicio>
  );
}

function perfilDeLista(estado: EstadoInicio) {
  return {
    lugar: estado.perfil?.lugar ?? "",
    equipo: estado.perfil?.equipo ?? [],
    zonasSensibles: estado.perfil?.zonasSensibles ?? [],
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

function BibliotecaRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const propios = useLiveQuery(() => base.db.ejerciciosPropios.toArray(), [base.db]) ?? [];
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
  if (propios === undefined || ajuste === undefined) return null;
  if (ejercicio === undefined) return <NoEncontrada />;
  return (
    <Ficha
      ejercicio={ejercicio}
      perfil={perfilDeLista(estado)}
      bloqueados={bloqueados}
      ajuste={{ actual: ajuste, alGuardar: (a) => guardarAjuste(base.db, base.generacion, a) }}
    />
  );
}

/** Ninguna ruta que crea una sesión se abre sin `puedeEntrenar` (DES-F1-03); sin eso se vuelve al inicio. */
function SesionRuta({ estado }: { estado: EstadoInicio }) {
  if (!puedeEntrenar(estado.perfil, estado.aptitudes)) return <Redirect to="/inicio" />;
  return (
    <main style={{ padding: 16 }}>
      <p>El registro de sesiones llega en una próxima versión.</p>
      <Link href="/">Volver al inicio</Link>
    </main>
  );
}

function Contenido({ base }: { base: Base }) {
  const estado = useLiveQuery(() => leerEstadoInicio(base.db), [base.db]);
  // Hasta leer lo guardado no se muestra nada: un aviso que parpadea invitaría a aceptar de nuevo.
  if (estado === undefined) return null;
  const protegida = (hijo: ReactNode) => (
    <Protegida base={base} estado={estado}>
      {hijo}
    </Protegida>
  );
  return (
    <Switch>
      <Route path="/terminos" component={Terminos} />
      <Route path="/">{protegida(<Plan />)}</Route>
      {/* Con el perfil listo, la dirección del inicio lleva al plan y no cambia nada (REQ-F1-11). */}
      <Route path="/inicio">{protegida(<Redirect to="/" />)}</Route>
      <Route path="/biblioteca">{protegida(<BibliotecaRuta base={base} estado={estado} />)}</Route>
      <Route path="/biblioteca/nuevo">{protegida(<NuevoPropioRuta base={base} estado={estado} />)}</Route>
      <Route path="/biblioteca/:id">{protegida(<FichaRuta base={base} estado={estado} />)}</Route>
      <Route path="/sesion/*?">{protegida(<SesionRuta estado={estado} />)}</Route>
      <Route component={NoEncontrada} />
    </Switch>
  );
}

function ConBase() {
  const [base, setBase] = useState<Base | null>(null);
  useEffect(() => {
    let vivo = true;
    const db = obtenerBase();
    void leerGeneracion(db).then((generacion) => {
      if (vivo) setBase({ db, generacion });
    });
    return () => {
      vivo = false;
    };
  }, []);
  return base === null ? null : <Contenido base={base} />;
}

export function Rutas() {
  return (
    <Router>
      <header style={{ padding: "8px 16px" }}>
        <h2 style={{ margin: 0 }}>ArgFit</h2>
      </header>
      <ConBase />
      <footer style={{ padding: 16 }}>
        <nav>
          <Link href="/terminos" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
            Términos y privacidad
          </Link>
        </nav>
      </footer>
    </Router>
  );
}
