// REQ-F4-08 · REQ-F4-13 · REQ-F3-08 · REQ-F6-05 · REQ-F6-08 · TST-F4-018 · TST-F4-019 · TST-F4-020 · TST-F4-034 · TASK-F4-04 · REQ-F4-29 · TST-F4-100 · TASK-F4-20
// Recomendaciones que se recalculan (DES-F4-06): compara la rutina actual con lo que daría el armador y con los filtros de
// zonas y bloqueos; cada diferencia es una propuesta que la persona acepta o rechaza una por una. Pura y en memoria:
// con 219 ejercicios corre muy por debajo de 1 s. Solo un bloqueo por dolor cambia la rutina sin aceptación.
import { BIBLIOTECA, zonasDeclaradas } from "../catalogo/biblioteca";
import { CLASES, type IdTipo } from "../catalogo/plantillas";
import { calentamientoPropuesto, correspondeCierre } from "./calentamiento";
import { alternativaPara } from "./disponible";
import { armarSemana, diasValidos, type PerfilPlan, proponible, SERIES_POR_DEFECTO, tipoRecomendado } from "./plan";
import { CONFIRMACION_MANTENER, cargaAltaPara } from "./progresion/zonas";
import { type DiaRutina, patronesFaltantes } from "./rutinaPropia";
import type { Confirmacion, Perfil, TestFisico } from "./tipos";

export type PerfilRecomendaciones = PerfilPlan & Pick<Perfil, "diasPorSemana">;

/** La rutina vigente. Para una plantilla, `tipo` es el tipo de PAR-58 con el que se armó. */
export type RutinaActual = { origen: "plantilla" | "propia"; tipo: IdTipo | null; dias: DiaRutina[] };

/** Tipo de `Confirmacion` de una propuesta rechazada (`ejercicioId` guarda el id de la propuesta). [SUPUESTO] sin tabla nueva. */
export const CONFIRMACION_RECHAZADA = "recomendacion-rechazada";

export type MotivoCambio = "carga-alta" | "equipo" | "nivel" | "plantilla";

export type Propuesta =
  | {
      id: string;
      tipo: "cambiar-ejercicio";
      dia: number;
      posicion: number;
      de: string;
      a: string;
      motivo: MotivoCambio;
    }
  | { id: string; tipo: "cambiar-tipo"; de: IdTipo; a: IdTipo }
  | { id: string; tipo: "sumar-patron"; patron: string; sugerencias: string[] }
  | { id: string; tipo: "calentamiento"; a: string[] };

const PORID = new Map(BIBLIOTECA.map((e) => [e.id, e]));
type Decisiones = readonly Pick<Confirmacion, "tipo" | "ejercicioId" | "zona" | "fecha">[];

function motivoDe(id: string, perfil: PerfilPlan): MotivoCambio {
  const e = PORID.get(id);
  if (e === undefined) return "plantilla";
  if (cargaAltaPara(e, zonasDeclaradas(perfil.zonasSensibles)).length > 0) return "carga-alta";
  if (perfil.experiencia === "principiante" && e.nivel === "intermedio") return "nivel";
  return proponible(e, perfil, []) ? "plantilla" : "equipo";
}

/** Saca de la rutina los ejercicios bloqueados por dolor: es lo único que cambia sin aceptación (REQ-F4-08). */
export function quitarBloqueados(dias: readonly DiaRutina[], bloqueados: readonly string[]): DiaRutina[] {
  return dias.map((d) => ({ ...d, ejercicios: d.ejercicios.filter((e) => !bloqueados.includes(e.ejercicioId)) }));
}

/**
 * Las propuestas de hoy. La rutina no se toca. Un ejercicio de carga alta que la persona ya decidió mantener (confirmación
 * `mantener-carga-alta`) no se vuelve a proponer cambiar: sigue marcado y con los topes estrictos (REQ-F6-09).
 */
export function recomendaciones(
  perfil: PerfilRecomendaciones,
  rutina: RutinaActual,
  tests: readonly TestFisico[],
  bloqueados: readonly string[],
  confirmaciones: Decisiones = [],
): Propuesta[] {
  const propuestas: Propuesta[] = [];
  const mantenidos = new Set(confirmaciones.filter((c) => c.tipo === CONFIRMACION_MANTENER).map((c) => c.ejercicioId));
  const dias = quitarBloqueados(rutina.dias, bloqueados);
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  const vistos = new Set<string>();
  // Cada ejercicio no bloqueado con su posición en la rutina SIN filtrar: las propuestas se refieren siempre a esa posición.
  const vigentes = (d: DiaRutina) =>
    d.ejercicios.flatMap((e, posicion): [typeof e, number][] =>
      bloqueados.includes(e.ejercicioId) ? [] : [[e, posicion]],
    );
  const agregarCambio = (dia: number, posicion: number, de: string, a: string) => {
    const lugar = `${dia}:${posicion}`;
    const motivo = motivoDe(de, perfil);
    if (vistos.has(lugar) || (motivo === "carga-alta" && mantenidos.has(de))) return;
    vistos.add(lugar);
    propuestas.push({ id: `ejercicio:${lugar}:${de}:${a}`, tipo: "cambiar-ejercicio", dia, posicion, de, a, motivo });
  };

  // 1. Tipo de plantilla: si cambiaron los días, propone el recomendado; si no, compara con lo que armaría hoy.
  let tipoIdeal = rutina.tipo;
  if (rutina.origen === "plantilla" && rutina.tipo !== null && diasValidos(perfil.diasPorSemana)) {
    if (dias.length !== perfil.diasPorSemana) {
      const nuevo = tipoRecomendado(perfil.diasPorSemana, perfil.experiencia);
      propuestas.push({ id: `tipo:${rutina.tipo}:${nuevo}`, tipo: "cambiar-tipo", de: rutina.tipo, a: nuevo });
      tipoIdeal = null;
    }
  }
  // 2. Ejercicios de una plantilla: cada diferencia con lo que armaría hoy es una propuesta.
  if (tipoIdeal !== null && rutina.origen === "plantilla") {
    // Con las series de los principales con que se guardó la rutina: el volumen del nivel (PAR-77) no cambia una rutina
    // guardada ni lleva a proponer otros ejercicios por los minutos que suma (D118).
    // Las series más repetidas entre las filas principales; sin filas principales, las 3 de antes de PAR-77.
    const seriesPrincipal = seriesMasRepetidas(
      rutina.dias.flatMap((d) => d.ejercicios).filter((e) => e.repsMin === CLASES.P.repsMin),
    );
    const ideal = armarSemana(tipoIdeal, perfil, bloqueados, {
      conCierre: correspondeCierre(perfil, tests),
      seriesPrincipal,
    });
    // Se compara contra lo que armaría hoy sin los bloqueados, pero la posición que se propone es la de la rutina real.
    rutina.dias.forEach((d, i) => {
      const nuevo = ideal[i]?.ejercicios ?? [];
      const vivos = vigentes(d);
      const actuales = new Set(vivos.map(([e]) => e.ejercicioId));
      vivos.forEach(([e, posicion], k) => {
        const b = nuevo[k]?.ejercicioId;
        if (b !== undefined && b !== e.ejercicioId && !actuales.has(b)) agregarCambio(i, posicion, e.ejercicioId, b);
      });
    });
  }
  // 3. Cualquier ejercicio que ya no se puede proponer (carga alta, equipo, nivel): su alternativa, sin reemplazarlo solo.
  rutina.dias.forEach((d, i) => {
    for (const [e, posicion] of vigentes(d)) {
      const ficha = PORID.get(e.ejercicioId);
      if (ficha === undefined || proponible(ficha, perfil, bloqueados)) continue;
      const alt = alternativaPara(ficha, zonas, perfil, bloqueados);
      if (alt !== null && !d.ejercicios.some((x) => x.ejercicioId === alt.id))
        agregarCambio(i, posicion, ficha.id, alt.id);
    }
  });
  // 4. Patrones que faltan en la semana, con hasta 3 sugerencias.
  if (rutina.origen === "propia" || tipoIdeal === rutina.tipo) {
    for (const f of patronesFaltantes(dias, perfil, bloqueados)) {
      if (f.sugerencias.length > 0)
        propuestas.push({
          id: `patron:${f.patron}`,
          tipo: "sumar-patron",
          patron: f.patron,
          sugerencias: f.sugerencias,
        });
    }
  }
  // 5. Calentamiento según el último test completo (REQ-F3-08).
  const zonasNuevas = calentamientoPropuesto(tests, confirmaciones);
  if (zonasNuevas !== null)
    propuestas.push({ id: `calentamiento:${zonasNuevas.join("|")}`, tipo: "calentamiento", a: zonasNuevas });
  // Las que la persona ya rechazó no se vuelven a mostrar mientras sean las mismas (su id cambia si cambia lo que se propone).
  const rechazadas = new Set(confirmaciones.filter((c) => c.tipo === CONFIRMACION_RECHAZADA).map((c) => c.ejercicioId));
  return propuestas.filter((p) => !rechazadas.has(p.id));
}

/**
 * Posición del ejercicio que la propuesta quiere cambiar: la guardada si ahí sigue estando `de`; si la rutina cambió
 * desde que se calculó, el primer lugar del día con ese ejercicio; si ya no está, -1 (no cambia nada).
 */
function lugarDe(d: DiaRutina, p: { posicion: number; de: string }): number {
  if (d.ejercicios[p.posicion]?.ejercicioId === p.de) return p.posicion;
  return d.ejercicios.findIndex((e) => e.ejercicioId === p.de);
}

/**
 * Aplica una propuesta aceptada y devuelve la rutina nueva (la anterior no se modifica). El calentamiento no cambia la
 * rutina: lo registra quien llama como confirmación. `sugerencia` elige uno de los ejercicios de un patrón faltante.
 */
export function aceptar(
  rutina: RutinaActual,
  propuesta: Propuesta,
  perfil: PerfilPlan,
  bloqueados: readonly string[],
  sugerencia?: string,
): RutinaActual {
  switch (propuesta.tipo) {
    case "cambiar-ejercicio":
      return {
        ...rutina,
        dias: rutina.dias.map((d, i) =>
          i !== propuesta.dia
            ? d
            : {
                ...d,
                ejercicios: d.ejercicios.map((e, j) =>
                  j === lugarDe(d, propuesta) ? { ...e, ejercicioId: propuesta.a } : e,
                ),
              },
        ),
      };
    case "cambiar-tipo": {
      const semana = armarSemana(propuesta.a, perfil, bloqueados, { conCierre: false });
      return {
        origen: "plantilla",
        tipo: propuesta.a,
        dias: semana.map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
      };
    }
    case "sumar-patron": {
      const id = sugerencia ?? propuesta.sugerencias[0];
      if (id === undefined || rutina.dias.length === 0) return rutina;
      // Va al día con menos ejercicios (el primero si empatan).
      const cuenta = (d: DiaRutina) => d.ejercicios.filter((e) => !bloqueados.includes(e.ejercicioId)).length;
      const destino = rutina.dias.reduce((m, d, i) => (cuenta(d) < cuenta(rutina.dias[m] ?? d) ? i : m), 0);
      return {
        ...rutina,
        dias: rutina.dias.map((d, i) =>
          i === destino
            ? {
                ...d,
                ejercicios: [...d.ejercicios, { ejercicioId: id, series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 }],
              }
            : d,
        ),
      };
    }
    case "calentamiento":
      return rutina;
  }
}

/** Las series que más se repiten entre las filas (empate: la menor); sin filas, `SERIES_POR_DEFECTO` (D118). */
export function seriesMasRepetidas(filas: readonly { series: number }[]): number {
  const cuenta = new Map<number, number>();
  for (const f of filas) cuenta.set(f.series, (cuenta.get(f.series) ?? 0) + 1);
  let mejor = SERIES_POR_DEFECTO;
  let veces = 0;
  for (const [series, n] of [...cuenta].sort((a, b) => a[0] - b[0])) {
    if (n > veces) {
      mejor = series;
      veces = n;
    }
  }
  return mejor;
}
