// REQ-F5-01 · REQ-F5-07 · REQ-F5-09 · REQ-F5-10 · REQ-F5-11 · REQ-F6-10 · TST-F5-001 · TST-F5-014 · TST-F5-015 · TST-F5-021 · TST-F5-023 · TST-F6-029 · TASK-F5-01 · TASK-F5-02 · TASK-F5-04
// Rutas de la sesión (conexión de las pantallas de `features/sesion` con los datos). [SUPUESTO] Este archivo no está en las
// filas de las TASK: las pantallas no importan la base y `rutas.tsx` no debe crecer con la lógica de cada feature.
// Toda escritura pasa por `data/series.ts` y `data/sesiones.ts`; las reglas son funciones de `domain/`.
import Dexie from "dexie";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { BIBLIOTECA, nombreDe, zonasDeclaradas } from "../catalogo/biblioteca";
import { ejercicioCarga, pasoDe } from "../data/ajustes";
import { type Candado, crearCandado, entornoDelNavegador } from "../data/candado";
import type { ArgFitDb } from "../data/db";
import { type EstadoInicio, responderPerfil } from "../data/inicio";
import { leerBloqueados, leerRutinaVigente } from "../data/rutinas";
import { asignarZonaDolor, type Contexto, guardarSerie } from "../data/series";
import { editarSesion, empezarSesion, leerSesionEnCurso, revisarAbandonada, terminarSesion } from "../data/sesiones";
import { ahoraEfectiva, leerTests } from "../data/tests";
import { adaptarDia } from "../domain/adaptarDia";
import { ultimoPesoCorporal } from "../domain/atributos";
import {
  armarCalentamiento,
  armarSesionMovilidad,
  calentamientoVigente,
  cierrePostura,
  type PasoMovilidad,
} from "../domain/calentamiento";
import { sesionDeHoy } from "../domain/dias";
import { alternativaPara } from "../domain/disponible";
import { desbloqueosDe } from "../domain/progresion/dolor";
import { sugerirCarga } from "../domain/progresion/sugerirCarga";
import { modoPrudenteActivo } from "../domain/progresion/zonas";
import { puedeEntrenar } from "../domain/puedeEntrenar";
import { ejerciciosDeHoy } from "../domain/rutinaPropia";
import {
  type ContextoCarga,
  type Ejercicio,
  type EjercicioDeRutina,
  type EjercicioPlanificado,
  posicionYNumero,
  type Serie,
  type Sesion,
} from "../domain/tipos";
import { propioComoFicha } from "../features/biblioteca/buscar";
import { boton, lista, pantalla } from "../features/estilos";
import { ChequeoZonas } from "../features/sesion/ChequeoZonas";
import { Movilidad, resumirMarcas } from "../features/sesion/Movilidad";
import { type DatosResumen, resumirSesion } from "../features/sesion/Resumen";
import { cargaComoTexto } from "../features/sesion/Serie";
import {
  type BloqueSesion,
  type DatosSesion,
  type FichaSesion,
  Sesion as PantallaSesion,
  type ServiciosSesion,
} from "../features/sesion/Sesion";

type Base = { db: ArgFitDb; generacion: number };
type Perfil = NonNullable<EstadoInicio["perfil"]>;

/** Descanso de partida si el ejercicio ya no está en la rutina (una alternativa o una sesión retomada) `[SUPUESTO]`. */
const DESCANSO_POR_DEFECTO_SEG = 90;

// Un solo candado por pestaña: lo toma quien registra la sesión y lo suelta al terminarla (DES-D2-03).
let candadoUnico: Candado | null = null;
const candadoDeLaPestana = (): Candado => {
  candadoUnico ??= crearCandado(entornoDelNavegador());
  return candadoUnico;
};

const contextoDe = (base: Base, candado: Candado): Contexto => ({
  db: base.db,
  generacion: base.generacion,
  candado,
  locks: entornoDelNavegador().locks,
});

/** `zona:valor` por cada zona del chequeo, como se guarda en la sesión (D2). */
const chequeoComoTexto = (chequeo: Readonly<Record<string, number>>): string[] =>
  Object.entries(chequeo).map(([zona, dolor]) => `${zona}:${dolor}`);

type PlanDeEjercicio = EjercicioDeRutina;

type Entorno = { perfil: Perfil; aptitudes: EstadoInicio["aptitudes"] };

/** Lo liviano: plan, tests, bloqueos, ajustes y ejercicios propios. El historial (sesiones y series) se lee aparte. */
async function leerEntorno(db: ArgFitDb) {
  const [tests, confirmaciones, propios, ajustes, bloqueados, vigente] = await Promise.all([
    leerTests(db),
    db.confirmaciones.toArray(),
    db.ejerciciosPropios.toArray(),
    db.ajustesEjercicio.toArray(),
    leerBloqueados(db),
    leerRutinaVigente(db),
  ]);
  const fichas: readonly Ejercicio[] = [...BIBLIOTECA, ...propios.map(propioComoFicha)];
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  return { sesiones, series, tests, confirmaciones, propios, ajustes, bloqueados, vigente, fichas };
}
type EntornoLeido = Awaited<ReturnType<typeof leerEntorno>>;

/**
 * El historial que usan las cargas sugeridas. Con `ids` solo las series de los ejercicios de los mismos patrones que ellos
 * (el freno por dolor mira todo el patrón, DES-D3-03): con 1 año de datos son una fracción de las 5.000 series (REQ-F5-15).
 * Sin `ids`, todo. `[SUPUESTO]` Una serie de un id que la biblioteca no conoce no se lee: hoy no hay ejercicios retirados.
 */
async function conHistoria(db: ArgFitDb, e: EntornoLeido, ids: readonly string[] | null): Promise<EntornoLeido> {
  const patrones = new Set(e.fichas.filter((f) => ids?.includes(f.id)).map((f) => f.patron));
  const delPatron = e.fichas.filter((f) => ids === null || patrones.has(f.patron)).map((f) => f.id);
  const [sesiones, porEjercicio] = await Promise.all([
    db.sesiones.toArray(),
    ids === null
      ? db.series.toArray()
      : Promise.all(
          delPatron.map((id) =>
            db.series.where("[ejercicioId+diaLogico]").between([id, Dexie.minKey], [id, Dexie.maxKey]).toArray(),
          ),
        ).then((lotes) => lotes.flat()),
  ]);
  return { ...e, sesiones, series: porEjercicio };
}

/** La carga sugerida de cada ejercicio con su historial; una ficha por posición (DES-F5-01, DES-D3-03). */
function armarFichas(
  e: EntornoLeido,
  entorno: Entorno,
  items: readonly (PlanDeEjercicio & { posicion: number })[],
  ahora: number,
): FichaSesion[] {
  const patrones = Object.fromEntries(e.fichas.map((x) => [x.id, x.patron]));
  const claveFuerza = Object.entries({
    sentadilla: "EJ-001",
    "peso-muerto": "EJ-015",
    "press-banca": "EJ-025",
    "press-militar": "EJ-034",
    "remo-con-apoyo": "EJ-040",
    dominada: "EJ-044",
    prensa: "EJ-006",
    "hip-thrust": "EJ-018",
  });
  const marcas = [...e.tests].filter((t) => t.tipo === "fuerza").sort((a, b) => a.fecha - b.fecha);
  const ultimaMarcas = marcas[marcas.length - 1];
  const fichasSesion: FichaSesion[] = [];
  for (const it of items) {
    const ficha = e.fichas.find((x) => x.id === it.ejercicioId);
    if (ficha === undefined) continue;
    const ajuste = e.ajustes.find((a) => a.ejercicioId === ficha.id) ?? null;
    const base = ejercicioCarga(ficha, ajuste, null);
    const clave = claveFuerza.find(([, id]) => id === ficha.id)?.[0];
    const contexto: ContextoCarga = {
      zonasDeclaradas: zonasDeclaradas(entorno.perfil.zonasSensibles),
      modoPrudente: modoPrudenteActivo(entorno.aptitudes),
      patrones,
      desbloqueos: desbloqueosDe(e.confirmaciones),
      experiencia: entorno.perfil.experiencia,
      sexo: entorno.perfil.sexo,
      pesoCorporal: ultimoPesoCorporal(e.tests),
      marca1RM: clave === undefined ? null : (ultimaMarcas?.valores[clave] ?? null),
      rutina:
        e.vigente === null ? null : { repsMin: it.repsMin, repsMax: it.repsMax, creadaEn: e.vigente.version.creadaEn },
    };
    // Del historial entran las series del mismo patrón (freno por dolor) y las de ejercicios que la biblioteca no conoce.
    const series = e.series.filter((s) => (patrones[s.ejercicioId] ?? ficha.patron) === ficha.patron);
    const propias = series
      .filter((s) => s.ejercicioId === ficha.id && !s.calentamiento && s.rir !== null)
      .sort((a, b) => a.confirmadaEn - b.confirmadaEn);
    fichasSesion.push({
      posicion: it.posicion,
      ejercicio: ficha,
      series: it.series,
      repsMin: it.repsMin,
      repsMax: it.repsMax,
      descansoSeg: it.descansoSeg,
      modo: base.modo,
      paso: pasoDe(ficha, ajuste),
      sugerencia: sugerirCarga(base, { sesiones: e.sesiones, series }, contexto, ahora),
      rirPrevio: propias[propias.length - 1]?.rir ?? null,
    });
  }
  return fichasSesion;
}

const perfilDisponible = (p: Perfil) => ({ lugar: p.lugar, equipo: p.equipo });

const pasoComoLista = (prefijo: string, pasos: readonly PasoMovilidad[]): BloqueSesion["pasos"] =>
  pasos.map((p) => ({
    clave: `${prefijo}:${p.ejercicioId}`,
    ejercicioId: p.ejercicioId,
    nombre: nombreDe(p.ejercicioId) ?? "Ejercicio",
    segundos: p.segundos,
  }));

const nombreCorto = (e: EntornoLeido, id: string) => nombreDe(id, e.propios) ?? "un ejercicio tuyo";

// ---------------------------------------------------------------------------------------------------------------
// Sesión de fuerza
// ---------------------------------------------------------------------------------------------------------------

type Vista =
  | { t: "cargando" }
  | { t: "sinPlan" }
  | {
      t: "previa";
      entorno: EntornoLeido;
      nombre: string;
      items: PlanDeEjercicio[];
      indice: number;
      cerradaSola: boolean;
    }
  | { t: "dia"; entorno: EntornoLeido; opciones: { indice: number; nombre: string; items: PlanDeEjercicio[] }[] }
  | { t: "chequeo"; entorno: EntornoLeido; items: PlanDeEjercicio[]; indice: number }
  | {
      t: "sesion";
      sesion: Sesion;
      series: Serie[];
      fichas: FichaSesion[];
      bloques: BloqueSesion[];
      plan: PlanDeEjercicio[];
      ejercicios: readonly Ejercicio[];
    };

/** Ejercicios de un día de la rutina tal como se hacen hoy: sin los bloqueados por dolor (REQ-F4-08). */
function itemsDelDia(e: EntornoLeido, perfil: Perfil, indice: number): PlanDeEjercicio[] {
  const dia = e.vigente?.version.dias[indice];
  if (dia === undefined) return [];
  return ejerciciosDeHoy(dia, perfil, e.bloqueados, e.confirmaciones, e.propios).ejercicios.map((x) => x.ejercicio);
}

function bloquesDe(e: EntornoLeido, perfil: Perfil): BloqueSesion[] {
  const cal = armarCalentamiento(perfil, e.tests, e.bloqueados, calentamientoVigente(e.tests, e.confirmaciones));
  const cierre = cierrePostura(perfil, e.tests, e.bloqueados);
  return [
    { titulo: "Calentamiento", pasos: pasoComoLista("cal", cal.ejercicios) },
    ...(cierre === null ? [] : [{ titulo: "Cierre de postura", pasos: pasoComoLista("cierre", cierre.ejercicios) }]),
  ];
}

/** Retoma una sesión en curso: una ficha por posición de la foto, con el ejercicio que se está haciendo en cada una. */
function fichasDeSesion(e: EntornoLeido, entorno: Entorno, sesion: Sesion, series: readonly Serie[], ahora: number) {
  const dia = e.vigente?.version.dias[sesion.diaDeRutina ?? -1]?.ejercicios ?? [];
  const items = sesion.fotoPlan.map((f, posicion) => {
    // El ejercicio de la posición es el último que tuvo series ahí (la alternativa por dolor lo reemplaza).
    const delPuesto = series
      .filter((s) => !s.calentamiento && posicionYNumero(s).posicion === posicion)
      .sort((a, b) => a.confirmadaEn - b.confirmadaEn);
    const ultima = delPuesto[delPuesto.length - 1];
    const id = ultima?.ejercicioId ?? f.ejercicioId;
    const descansoSeg = dia.find((d) => d.ejercicioId === f.ejercicioId)?.descansoSeg ?? DESCANSO_POR_DEFECTO_SEG;
    return { posicion, ejercicioId: id, series: f.series, repsMin: f.repsMin, repsMax: f.repsMax, descansoSeg };
  });
  return { items, fichas: armarFichas(e, entorno, items, ahora) };
}

export function SesionRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const [vista, setVista] = useState<Vista>({ t: "cargando" });
  const [duena, setDuena] = useState(false);
  const idNueva = useRef(`ses-${crypto.randomUUID()}`);
  const historia = useRef<{ ids: string[]; lectura: Promise<EntornoLeido> } | null>(null);
  const candado = candadoDeLaPestana();
  const perfil = estado.perfil;
  const puede = puedeEntrenar(estado.perfil, estado.aptitudes);

  useEffect(() => {
    if (perfil === null || !puede) return;
    let vivo = true;
    const baja = candado.alCambiar((c) => vivo && setDuena(c === "dueno"));
    (async () => {
      const ctx = contextoDe(base, candado);
      // Solo si hay una sesión en curso puede haber una abandonada que cerrar (REQ-F5-04): sin ella no se escribe nada.
      const hayEnCurso = (await base.db.sesiones.where("estado").equals("en curso").count()) > 0;
      const cerrada = hayEnCurso ? await revisarAbandonada(ctx, Date.now()) : null;
      const liviano = await leerEntorno(base.db);
      const abierta = await leerSesionEnCurso(base.db);
      if (!vivo) return;
      if (abierta !== null && abierta.sesion.tipo === "movilidad") return irA("/sesion/movilidad");
      if (abierta !== null) {
        const ahora = await ahoraEfectiva(base.db);
        const mia = await candado.tomar();
        const e = await conHistoria(base.db, liviano, [
          ...abierta.sesion.fotoPlan.map((f) => f.ejercicioId),
          ...abierta.series.map((x) => x.ejercicioId),
        ]);
        const { items, fichas } = fichasDeSesion(
          e,
          { perfil, aptitudes: estado.aptitudes },
          abierta.sesion,
          abierta.series,
          ahora,
        );
        if (!vivo) return;
        setDuena(mia);
        setVista({
          t: "sesion",
          sesion: abierta.sesion,
          series: abierta.series,
          fichas,
          bloques: bloquesDe(e, perfil),
          plan: items,
          ejercicios: e.fichas,
        });
        return;
      }
      const e = liviano;
      if (e.vigente === null) return setVista({ t: "sinPlan" });
      const hoy = sesionDeHoy(await ahoraEfectiva(base.db), e.vigente.plan);
      if (hoy === null) {
        // Hoy no hay sesión en el plan: se puede entrenar igual con cualquier día de la rutina `[SUPUESTO]`.
        const opciones = e.vigente.version.dias.map((d, indice) => ({
          indice,
          nombre: d.nombre,
          items: itemsDelDia(e, perfil, indice),
        }));
        return setVista({ t: "dia", entorno: e, opciones });
      }
      const dia = e.vigente.version.dias[hoy.indice];
      const delDia = itemsDelDia(e, perfil, hoy.indice);
      // El historial se lee mientras la persona mira la sesión: al tocar "Empezar" ya está.
      historia.current = {
        ids: delDia.map((i) => i.ejercicioId),
        lectura: conHistoria(
          base.db,
          e,
          delDia.map((i) => i.ejercicioId),
        ),
      };
      historia.current.lectura.catch(() => undefined);
      setVista({
        t: "previa",
        entorno: e,
        nombre: dia?.nombre ?? "Sesión",
        items: itemsDelDia(e, perfil, hoy.indice),
        indice: hoy.indice,
        cerradaSola: cerrada !== null,
      });
    })().catch(() => vivo && setVista({ t: "sinPlan" }));
    return () => {
      vivo = false;
      baja();
    };
  }, [base, candado, perfil, puede, estado.aptitudes, irA]);

  if (!puede || perfil === null) return <Redirect to="/inicio" />;
  const entorno = { perfil, aptitudes: estado.aptitudes };

  async function empezar(
    e: EntornoLeido,
    indice: number,
    chequeo: Readonly<Record<string, number>>,
    adaptados: PlanDeEjercicio[],
  ) {
    const ahora = Date.now();
    const mia = await candado.tomar();
    const fotoPlan: EjercicioPlanificado[] = adaptados.map((a) => ({
      ejercicioId: a.ejercicioId,
      series: a.series,
      repsMin: a.repsMin,
      repsMax: a.repsMax,
    }));
    const r = await empezarSesion(contextoDe(base, candado), {
      id: idNueva.current,
      tipo: "fuerza",
      ahora,
      versionRutinaId: e.vigente?.version.id ?? null,
      diaDeRutina: indice,
      fotoPlan,
      chequeoZonas: chequeoComoTexto(chequeo),
    });
    // El historial leído al abrir sigue valiendo: la sesión recién creada todavía no tiene series. Si el plan adaptado trae un
    // ejercicio de otro patrón que los del día, se vuelve a leer con ese también.
    const ids = adaptados.map((a) => a.ejercicioId);
    const previa = historia.current;
    const leido =
      previa !== null && ids.every((id) => previa.ids.includes(id))
        ? await previa.lectura
        : await conHistoria(base.db, e, [...(previa?.ids ?? []), ...ids]);
    const nuevo = { ...leido, sesiones: [...leido.sesiones, r.sesion] };
    const { items: plan, fichas } = fichasDeSesion(nuevo, entorno, r.sesion, [], ahora);
    setDuena(mia);
    setVista({
      t: "sesion",
      sesion: r.sesion,
      series: [],
      fichas,
      bloques: bloquesDe(nuevo, perfil as Perfil),
      plan,
      ejercicios: e.fichas,
    });
  }

  if (vista.t === "cargando") return null;
  if (vista.t === "sinPlan") {
    return (
      <main style={pantalla}>
        <p>Para entrenar, primero elegí tu plan.</p>
        <Link href="/" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Ir a mi plan
        </Link>
      </main>
    );
  }
  if (vista.t === "dia") {
    return (
      <main style={pantalla}>
        <h1>Hoy no tenés sesión en tu plan</h1>
        <p>Si querés entrenar igual, elegí una sesión de tu rutina.</p>
        <ul style={lista}>
          {vista.opciones.map((o) => (
            <li key={o.indice}>
              <button
                type="button"
                style={{ ...boton, width: "100%" }}
                onClick={() => setVista({ t: "chequeo", entorno: vista.entorno, items: o.items, indice: o.indice })}
              >
                {o.nombre}
              </button>
            </li>
          ))}
        </ul>
        <Link href="/" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Volver al plan
        </Link>
      </main>
    );
  }
  if (vista.t === "previa") {
    const v = vista;
    return (
      <main style={pantalla}>
        <h1>Sesión de hoy: {v.nombre}</h1>
        {v.cerradaSola && (
          <p role="status">Tu sesión anterior pasó 12 horas sin actividad y quedó guardada como incompleta.</p>
        )}
        <ul style={lista}>
          {v.items.map((i) => (
            <li key={i.ejercicioId}>
              {nombreCorto(v.entorno, i.ejercicioId)} · {i.series} × {i.repsMin} a {i.repsMax}
            </li>
          ))}
        </ul>
        <p>
          <button
            type="button"
            style={{ ...boton, width: "100%" }}
            onClick={() => setVista({ t: "chequeo", entorno: v.entorno, items: v.items, indice: v.indice })}
          >
            Empezar
          </button>
        </p>
        <Link href="/" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Volver al plan
        </Link>
      </main>
    );
  }
  if (vista.t === "chequeo") {
    const v = vista;
    const zonas = zonasDeclaradas(perfil.zonasSensibles);
    return (
      <ChequeoZonas
        zonas={zonas}
        nombres={(id) => nombreCorto(v.entorno, id)}
        adaptar={(chequeo) =>
          adaptarDia(chequeo, v.items, {
            perfil,
            tests: v.entorno.tests,
            bloqueados: v.entorno.bloqueados,
            biblioteca: v.entorno.fichas,
          })
        }
        alEmpezar={(chequeo, adaptada) => void empezar(v.entorno, v.indice, chequeo, adaptada.ejercicios)}
        alDescansar={() => irA("/")}
        alMovilidad={() => irA("/sesion/movilidad")}
      />
    );
  }
  return (
    <SesionEnCurso
      key={vista.sesion.id}
      base={base}
      entorno={entorno}
      vista={vista}
      duena={duena}
      candado={candado}
      alDeclarar={(zona) =>
        responderPerfil(base.db, base.generacion, {
          campo: "zonas",
          valor: [...zonasDeclaradas(perfil.zonasSensibles), zona],
        })
      }
    />
  );
}

function SesionEnCurso({
  base,
  entorno,
  vista,
  duena,
  candado,
  alDeclarar,
}: {
  base: Base;
  entorno: Entorno;
  vista: Extract<Vista, { t: "sesion" }>;
  duena: boolean;
  candado: Candado;
  alDeclarar: (zona: string) => Promise<void>;
}) {
  const { sesion, plan } = vista;
  const { perfil } = entorno;
  // Cuando la dueña es otra pestaña, lo que se ve es lo que ella va guardando.
  const vivas = useLiveQuery(() => base.db.series.where("sesionId").equals(sesion.id).toArray(), [base.db, sesion.id]);
  const datos: DatosSesion = useMemo(
    () => ({
      sesion,
      series: vivas ?? vista.series,
      fichas: vista.fichas,
      unidad: perfil.unidades,
      duena,
      bloques: vista.bloques,
    }),
    [sesion, vivas, vista.series, vista.fichas, vista.bloques, perfil.unidades, duena],
  );
  const servicios: ServiciosSesion = useMemo(() => {
    const ctx = contextoDe(base, candado);
    const alternativaDe = async (serie: Serie, zona: string | null) => {
      const e = await leerEntorno(base.db);
      const ficha = e.fichas.find((x) => x.id === serie.ejercicioId);
      if (ficha === undefined) return { e, alternativa: null };
      const alternativa = alternativaPara(
        ficha,
        zonasDeclaradas(perfil.zonasSensibles),
        perfilDisponible(perfil),
        e.bloqueados,
        zona,
        e.fichas,
      );
      return { e, alternativa };
    };
    return {
      guardar: async (serie, sobreTope) => {
        // Las fichas se leyeron al abrir: guardar una serie no vuelve a leer todo el historial (REQ-F5-03).
        const ficha = vista.ejercicios.find((x) => x.id === serie.ejercicioId);
        const modo = ficha === undefined || typeof ficha.paso === "number" ? "kg" : ficha.paso;
        return guardarSerie(ctx, { serie, modo, ejercicios: vista.ejercicios, ahora: Date.now(), sobreTope });
      },
      asignarZona: async (serie, zona) => {
        await asignarZonaDolor(ctx, serie.id, zona);
        const { alternativa } = await alternativaDe(serie, zona);
        return { alternativa, zonaNoDeclarada: !zonasDeclaradas(perfil.zonasSensibles).includes(zona) };
      },
      alternativa: async (serie) => (await alternativaDe(serie, serie.zonaDolor)).alternativa,
      fichaDe: async (posicion, ejercicio) => {
        const original = plan[posicion];
        const e = await conHistoria(base.db, await leerEntorno(base.db), [ejercicio.id]);
        const [ficha] = armarFichas(
          e,
          entorno,
          [
            {
              ejercicioId: ejercicio.id,
              posicion,
              series: original?.series ?? 3,
              repsMin: original?.repsMin ?? 8,
              repsMax: original?.repsMax ?? 12,
              descansoSeg: original?.descansoSeg ?? DESCANSO_POR_DEFECTO_SEG,
            },
          ],
          await ahoraEfectiva(base.db),
        );
        if (ficha === undefined) throw new Error("ARGFIT-F5-FICHA");
        return ficha;
      },
      declararZona: alDeclarar,
      marcar: async (marcas) => {
        await editarSesion(ctx, sesion.id, { marcasHecho: marcas }, Date.now());
      },
      terminar: async () => {
        const series = await base.db.series.where("sesionId").equals(sesion.id).toArray();
        const r = resumirSesion(sesion.fotoPlan, series);
        await terminarSesion(ctx, sesion.id, Date.now(), r.completa ? "completa" : "incompleta");
        candado.soltar();
        // Próxima carga de cada ejercicio hecho, con el historial que ya incluye esta sesión.
        const e = await conHistoria(base.db, await leerEntorno(base.db), null);
        const ids = [...new Set(series.filter((s) => !s.calentamiento).map((s) => s.ejercicioId))];
        const items = ids.map((id, posicion) => {
          const foto = sesion.fotoPlan.find((f) => f.ejercicioId === id);
          return {
            posicion,
            ejercicioId: id,
            series: foto?.series ?? 3,
            repsMin: foto?.repsMin ?? 8,
            repsMax: foto?.repsMax ?? 12,
            descansoSeg: DESCANSO_POR_DEFECTO_SEG,
          };
        });
        const fichas = armarFichas(e, entorno, items, await ahoraEfectiva(base.db));
        const nombres = Object.fromEntries([...ids, ...r.cortados].map((id) => [id, nombreCorto(e, id)]));
        return {
          ...r,
          cuenta: "series",
          nombres,
          proximas: fichas.map((f) => ({
            ejercicioId: f.ejercicio.id,
            nombre: f.ejercicio.nombre,
            carga:
              f.sugerencia.carga === null
                ? "sin carga en kg"
                : `${cargaComoTexto(f.sugerencia.carga, perfil.unidades)} ${perfil.unidades}`,
            explicacion: f.sugerencia.explicacion,
          })),
        } satisfies DatosResumen;
      },
      seguirAqui: () => candado.seguirAqui(),
    };
  }, [base, candado, entorno, perfil, plan, sesion, alDeclarar, vista.ejercicios]);
  return <PantallaSesion datos={datos} servicios={servicios} />;
}

// ---------------------------------------------------------------------------------------------------------------
// Sesión de movilidad y postura
// ---------------------------------------------------------------------------------------------------------------

export function MovilidadRuta({ base, estado }: { base: Base; estado: EstadoInicio }) {
  const [, irA] = useLocation();
  const variante = new URLSearchParams(useSearch()).get("v") === "1" ? 1 : 0;
  const candado = candadoDeLaPestana();
  const idNueva = useRef(`mov-${crypto.randomUUID()}`);
  const [listo, setListo] = useState<{ sesion: Sesion; duena: boolean; nombres: Record<string, string> } | null>(null);
  const perfil = estado.perfil;
  const puede = puedeEntrenar(estado.perfil, estado.aptitudes);

  useEffect(() => {
    if (perfil === null || !puede) return;
    let vivo = true;
    (async () => {
      const ctx = contextoDe(base, candado);
      await revisarAbandonada(ctx, Date.now());
      const abierta = await leerSesionEnCurso(base.db);
      if (abierta !== null && abierta.sesion.tipo === "fuerza") return irA("/sesion");
      const mia = await candado.tomar();
      let sesion = abierta?.sesion;
      if (sesion === undefined) {
        const [tests, bloqueados] = [await leerTests(base.db), await leerBloqueados(base.db)];
        const pasos = armarSesionMovilidad(variante, perfil, tests, bloqueados).ejercicios;
        // [SUPUESTO] En la foto del plan, una sesión de movilidad guarda el tiempo de cada ejercicio en `repsMin` y `repsMax`.
        const fotoPlan = pasos.map((p) => ({
          ejercicioId: p.ejercicioId,
          series: 1,
          repsMin: p.segundos,
          repsMax: p.segundos,
        }));
        sesion = (
          await empezarSesion(ctx, {
            id: idNueva.current,
            tipo: "movilidad",
            ahora: Date.now(),
            versionRutinaId: null,
            diaDeRutina: null,
            fotoPlan,
            chequeoZonas: [],
          })
        ).sesion;
      }
      if (vivo) setListo({ sesion, duena: mia, nombres: {} });
    })().catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [base, candado, perfil, puede, variante, irA]);

  if (!puede || perfil === null) return <Redirect to="/inicio" />;
  if (listo === null) return null;
  const { sesion } = listo;
  const pasos = sesion.fotoPlan.map((f, i) => ({
    clave: `${i}:${f.ejercicioId}`,
    ejercicioId: f.ejercicioId,
    nombre: nombreDe(f.ejercicioId) ?? "Ejercicio",
    segundos: f.repsMin,
  }));
  const ctx = contextoDe(base, candado);
  return (
    <Movilidad
      sesion={sesion}
      titulo="Movilidad y postura"
      pasos={pasos}
      duena={listo.duena}
      servicios={{
        marcar: async (marcas) => {
          await editarSesion(ctx, sesion.id, { marcasHecho: marcas }, Date.now());
        },
        terminar: async () => {
          const actual = (await base.db.sesiones.get(sesion.id)) ?? sesion;
          const r = resumirMarcas(pasos, actual.marcasHecho);
          await terminarSesion(ctx, sesion.id, Date.now(), r.completa ? "completa" : "incompleta");
          candado.soltar();
          return { ...r, cortados: [], cuenta: "ejercicios", nombres: {}, proximas: [] };
        },
      }}
    />
  );
}
