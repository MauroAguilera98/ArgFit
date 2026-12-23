// REQ-F4-08 · TASK-F4-41 · REQ-F4-13 · REQ-F3-08 · REQ-F6-05 · REQ-F6-08 · TST-F4-018 · TST-F4-019 · TST-F4-020 · TST-F4-034 · TASK-F4-04 · REQ-F4-29 · TST-F4-100 · TASK-F4-20
// Recomendaciones que se recalculan (DES-F4-06): compara la rutina actual con lo que daría el armador y con los filtros de
// zonas y bloqueos; cada diferencia es una propuesta que la persona acepta o rechaza una por una. Pura y en memoria:
// con 255 ejercicios corre muy por debajo de 1 s. Solo un bloqueo por dolor cambia la rutina sin aceptación.
import { BIBLIOTECA, zonasDeclaradas } from "../catalogo/biblioteca";
import { CLASES, HUECOS, type IdTipo, SUMADOS_D164 } from "../catalogo/plantillas";
import { sonVariantes } from "../catalogo/variantes";
import { calentamientoPropuesto, correspondeCierre } from "./calentamiento";
import { alternativaPara } from "./disponible";
import { objetivoGuardado, RANGO_FUERZA } from "./objetivo";
import {
  armarSemana,
  diasValidos,
  type PerfilPlan,
  proponible,
  SERIES_POR_DEFECTO,
  tipoRecomendado,
  tiposPara,
} from "./plan";
import { CONFIRMACION_MANTENER, cargaAltaPara } from "./progresion/zonas";
import { armadaConDe } from "./puedeEntrenar";
import { type DiaRutina, ejercicioNuevo, patronesFaltantes, reemplazarEjercicio } from "./rutinaPropia";
import type { ArmadaCon, Confirmacion, EjercicioDeRutina, Perfil, TestFisico } from "./tipos";

export type PerfilRecomendaciones = PerfilPlan & Pick<Perfil, "diasPorSemana">;

/** La rutina vigente. Para una plantilla, `tipo` es el tipo de PAR-58 con el que se armó. */
export type RutinaActual = {
  origen: "plantilla" | "propia";
  tipo: IdTipo | null;
  dias: DiaRutina[];
  /** El objetivo con que se armó la plantilla (REQ-F4-39); ausente, "equilibrado". */
  objetivo?: string | undefined;
  /** Con qué minutos, nivel y lugar se armó la plantilla (D161); ausente, no se sabe y no se propone nada por eso. */
  armadaCon?: ArmadaCon | undefined;
};

/** Lo que cambió en el perfil desde que se armó la plantilla (D161). */
export type MotivoRearmar = "lugar" | "objetivo" | "minutos" | "nivel";
/** Desde cuántos ejercicios que ya no se pueden hacer se propone armarla de nuevo en lugar de cambiarlos de a uno. */
const IMPOSIBLES_PARA_REARMAR = 3;

/** Tipo de `Confirmacion` de una propuesta rechazada (`ejercicioId` guarda el id de la propuesta). [SUPUESTO] sin tabla nueva. */
export const CONFIRMACION_RECHAZADA = "recomendacion-rechazada";

export type MotivoCambio = "carga-alta" | "equipo" | "nivel" | "plantilla" | "mas-facil" | "mas-dificil";

/** D156: un ejercicio de la rutina que quedó grande o chico y la variante que sigue, según el historial (`sugerirCarga`). */
export type VarianteDeRutina = {
  dia: number;
  posicion: number;
  de: string;
  a: string;
  motivo: "mas-facil" | "mas-dificil";
};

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
  | { id: string; tipo: "cambiar-objetivo"; rutina: IdTipo; a: string }
  | { id: string; tipo: "rearmar"; rutina: IdTipo; motivos: MotivoRearmar[]; objetivo: string; minutos: number }
  | { id: string; tipo: "sumar-patron"; patron: string; sugerencias: string[] }
  | { id: string; tipo: "calentamiento"; a: string[] };

const RESUELVE_REARMAR: ReadonlySet<MotivoCambio> = new Set(["equipo", "nivel", "plantilla"]);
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

const REPS_DE_PRINCIPAL: ReadonlySet<number> = new Set([CLASES.P.repsMin, RANGO_FUERZA.repsMin]);

/** Dos ejercicios sirven para lo mismo si algún hueco de las plantillas acepta a los dos (D165). */
const sirvenParaLoMismo = (a: string, b: string): boolean =>
  Object.values(HUECOS).some((h) => h.candidatos.includes(a) && h.candidatos.includes(b));

/** Qué cambió desde que se armó la plantilla y cambia lo que armaría hoy (REQ-F4-39, D161). */
function motivosParaRearmar(
  rutina: RutinaActual,
  tipo: IdTipo,
  perfil: PerfilPlan,
  bloqueados: readonly string[],
): MotivoRearmar[] {
  const filasDe = (dias: readonly DiaRutina[]) => JSON.stringify(dias.map((d) => d.ejercicios));
  const filas = (cambio: Partial<PerfilPlan>) => filasDe(armarSemana(tipo, { ...perfil, ...cambio }, bloqueados));
  const hoy = filas({});
  const cambia = (cambio: Partial<PerfilPlan>) => filas(cambio) !== hoy;
  const { armadaCon } = rutina;
  const imposibles = rutina.dias
    .flatMap((d) => d.ejercicios)
    .filter((e) => PORID.has(e.ejercicioId) && !bloqueados.includes(e.ejercicioId))
    .filter((e) => motivoDe(e.ejercicioId, perfil) === "equipo");
  const motivos: MotivoRearmar[] = [];
  const seMudo =
    armadaCon !== undefined && armadaCon.lugar !== armadaConDe(perfil).lugar && filasDe(rutina.dias) !== hoy;
  if (seMudo || imposibles.length >= IMPOSIBLES_PARA_REARMAR) motivos.push("lugar");
  if (cambia({ objetivo: objetivoGuardado(rutina.objetivo) })) motivos.push("objetivo");
  if (armadaCon !== undefined && cambia({ minutosPorSesion: armadaCon.minutos })) motivos.push("minutos");
  if (armadaCon !== undefined && cambia({ experiencia: armadaCon.nivel })) motivos.push("nivel");
  return motivos;
}

/** Una sola propuesta de armarla de nuevo con el perfil de hoy. Solo por el objetivo, la de REQ-F4-39 con su id de siempre. */
function propuestaDeRearmar(
  rutina: RutinaActual,
  perfil: PerfilRecomendaciones,
  bloqueados: readonly string[],
): Propuesta | null {
  if (rutina.tipo === null) return null;
  const motivos = motivosParaRearmar(rutina, rutina.tipo, perfil, bloqueados);
  if (motivos.length === 0) return null;
  const a = objetivoGuardado(perfil.objetivo);
  if (motivos.length === 1 && motivos[0] === "objetivo")
    return { id: `objetivo:${rutina.tipo}:${a}`, tipo: "cambiar-objetivo", rutina: rutina.tipo, a };
  // Un tipo que el nivel nuevo no ofrece (push/pull/piernas de 3 días para principiante) pasa al recomendado.
  const sirve = tiposPara(rutina.dias.length, perfil).some((t) => t.id === rutina.tipo);
  const tipo = sirve ? rutina.tipo : tipoRecomendado(rutina.dias.length, perfil);
  const equipo = [...perfil.equipo].sort().join("|");
  const id = `rearmar:${tipo}:${motivos.join("|")}:${perfil.lugar}:${equipo}:${a}:${perfil.minutosPorSesion}:${perfil.experiencia}`;
  return { id, tipo: "rearmar", rutina: tipo, motivos, objetivo: a, minutos: perfil.minutosPorSesion };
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
  variantes: readonly VarianteDeRutina[] = [],
): Propuesta[] {
  const propuestas: Propuesta[] = [];
  // Las que la persona ya rechazó no se vuelven a mostrar mientras sean las mismas (su id cambia si cambia lo que se propone).
  const rechazadas = new Set(confirmaciones.filter((c) => c.tipo === CONFIRMACION_RECHAZADA).map((c) => c.ejercicioId));
  const mantenidos = new Set(confirmaciones.filter((c) => c.tipo === CONFIRMACION_MANTENER).map((c) => c.ejercicioId));
  const dias = quitarBloqueados(rutina.dias, bloqueados);
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  const vistos = new Set<string>();
  const proponiblePorId = (id: string): boolean => {
    const f = PORID.get(id);
    return f !== undefined && proponible(f, perfil, bloqueados);
  };
  // Cada ejercicio no bloqueado con su posición en la rutina SIN filtrar: las propuestas se refieren siempre a esa posición.
  const vigentes = (d: DiaRutina) =>
    d.ejercicios.flatMap((e, posicion): [typeof e, number][] =>
      bloqueados.includes(e.ejercicioId) ? [] : [[e, posicion]],
    );
  const agregarCambio = (dia: number, posicion: number, de: string, a: string, porVariante?: MotivoCambio) => {
    const lugar = `${dia}:${posicion}`;
    const motivo = porVariante ?? motivoDe(de, perfil);
    if (vistos.has(lugar) || (motivo === "carga-alta" && mantenidos.has(de))) return;
    vistos.add(lugar);
    propuestas.push({ id: `ejercicio:${lugar}:${de}:${a}`, tipo: "cambiar-ejercicio", dia, posicion, de, a, motivo });
  };

  // 0. Lo que quedó grande o chico según lo que la persona viene haciendo (D156): va primero, así ese puesto lleva una sola
  // propuesta. Con un ejercicio que ya no se puede hacer (zona, equipo, nivel) manda ese motivo, en el punto 3.
  for (const v of variantes) {
    const fila = rutina.dias[v.dia]?.ejercicios[v.posicion];
    const actual = PORID.get(v.de);
    if (fila?.ejercicioId !== v.de || actual === undefined || !proponible(actual, perfil, bloqueados)) continue;
    agregarCambio(v.dia, v.posicion, v.de, v.a, v.motivo);
  }

  // 1. Tipo de plantilla: si cambiaron los días, propone el recomendado; si no, compara con lo que armaría hoy.
  let tipoIdeal = rutina.tipo;
  // Con la propuesta de armarla de nuevo a la vista, las diferencias que resuelve no van además de a una (D161).
  let rearma = false;
  if (rutina.origen === "plantilla" && rutina.tipo !== null && diasValidos(perfil.diasPorSemana)) {
    if (dias.length !== perfil.diasPorSemana) {
      const nuevo = tipoRecomendado(perfil.diasPorSemana, perfil);
      propuestas.push({ id: `tipo:${rutina.tipo}:${nuevo}`, tipo: "cambiar-tipo", de: rutina.tipo, a: nuevo });
      tipoIdeal = null;
    } else {
      const p = propuestaDeRearmar(rutina, perfil, bloqueados);
      if (p !== null) propuestas.push(p);
      rearma = p?.tipo === "rearmar" && !rechazadas.has(p.id);
    }
  }
  // 2. Ejercicios de una plantilla: cada diferencia con lo que armaría hoy es una propuesta.
  if (tipoIdeal !== null && rutina.origen === "plantilla") {
    // Con las series de los principales con que se guardó la rutina: el volumen del nivel (PAR-77) no cambia una rutina
    // guardada ni lleva a proponer otros ejercicios por los minutos que suma (D118).
    // Las series más repetidas entre las filas principales; sin filas principales, las 3 de antes de PAR-77.
    const seriesPrincipal = seriesMasRepetidas(
      rutina.dias.flatMap((d) => d.ejercicios).filter((e) => REPS_DE_PRINCIPAL.has(e.repsMin)),
    );
    // Con el objetivo con que se armó: si cambió en el perfil, eso es una sola propuesta (arriba), no una por ejercicio.
    const armada = {
      ...perfil,
      objetivo: objetivoGuardado(rutina.objetivo),
      minutosPorSesion: rutina.armadaCon?.minutos ?? perfil.minutosPorSesion,
    };
    const conCierre = correspondeCierre(perfil, tests);
    // D159: contar las series de aproximación y acortar las sesiones cortas tampoco cambia una guardada. No se sabe con qué
    // regla se armó cada una: por día se compara con la que menos ejercicios cambia.
    const formas = [bloqueados, [...bloqueados, ...SUMADOS_D164]].flatMap((sin) => [
      () => armarSemana(tipoIdeal, { ...armada, sinAproximacion: true }, sin, { conCierre, seriesPrincipal }),
      () => armarSemana(tipoIdeal, { ...armada, sinAproximacion: false }, sin, { conCierre, seriesPrincipal }),
      () => armarSemana(tipoIdeal, armada, sin, { conCierre }),
    ]);
    // Se compara contra lo que armaría hoy por para qué sirve cada ejercicio y no por el puesto: uno que se suma corre a los
    // demás y ofrecía cambiar flexiones por un curl (D165). La posición que se propone es la de la rutina real.
    const porDia = rutina.dias.map((d) => ({
      vivos: vigentes(d),
      nuevo: [] as readonly EjercicioDeRutina[],
      faltan: Number.POSITIVE_INFINITY,
    }));
    for (const armar of formas) {
      // Armar una semana es lo que más tarda: con todos los días iguales a una forma, las demás no cambian nada.
      if (porDia.every((x) => x.faltan === 0)) break;
      const semana = armar();
      porDia.forEach((x, i) => {
        const filas = semana[i]?.ejercicios ?? [];
        const ids = new Set(filas.map((f) => f.ejercicioId));
        const faltan = x.vivos.filter(([e]) => !ids.has(e.ejercicioId)).length;
        if (faltan < x.faltan) Object.assign(x, { nuevo: filas, faltan });
      });
    }
    porDia.forEach(({ vivos, nuevo }, i) => {
      const actuales = new Set(vivos.map(([e]) => e.ejercicioId));
      const deHoy = new Set(nuevo.map((e) => e.ejercicioId));
      const libres = nuevo.map((e) => e.ejercicioId).filter((id) => !actuales.has(id));
      for (const [e, posicion] of vivos) {
        if (deHoy.has(e.ejercicioId)) continue;
        const k = libres.findIndex((id) => sirvenParaLoMismo(id, e.ejercicioId));
        const b = libres[k];
        if (b === undefined) continue;
        libres.splice(k, 1);
        // D156: el que la persona aceptó como variante más fácil o más difícil no se propone volver a cambiar.
        const esVariante = sonVariantes(b, e.ejercicioId) && proponiblePorId(e.ejercicioId);
        if (!esVariante) agregarCambio(i, posicion, e.ejercicioId, b);
      }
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
  const laResuelve = (p: Propuesta): boolean =>
    p.tipo === "sumar-patron" || (p.tipo === "cambiar-ejercicio" && RESUELVE_REARMAR.has(p.motivo));
  return propuestas.filter((p) => !rechazadas.has(p.id) && !(rearma && laResuelve(p)));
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
            : // Con el rango del nuevo si se cuenta en otra cosa (de una plancha a repeticiones, D154).
              reemplazarEjercicio(d, lugarDe(d, propuesta), propuesta.a),
        ),
      };
    case "cambiar-tipo": {
      const semana = armarSemana(propuesta.a, perfil, bloqueados, { conCierre: false });
      return {
        origen: "plantilla",
        tipo: propuesta.a,
        dias: semana.map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
        objetivo: objetivoGuardado(perfil.objetivo),
        armadaCon: armadaConDe(perfil),
      };
    }
    case "rearmar":
    case "cambiar-objetivo": {
      const objetivo = propuesta.tipo === "rearmar" ? propuesta.objetivo : propuesta.a;
      // En otro lugar o con otro nivel, los ejercicios de antes no son una variante elegida: son los que tocaban ahí.
      const otros = propuesta.tipo === "rearmar" && propuesta.motivos.some((m) => m === "lugar" || m === "nivel");
      const semana = armarSemana(propuesta.rutina, { ...perfil, objetivo }, bloqueados);
      return {
        origen: "plantilla",
        tipo: propuesta.rutina,
        dias: semana.map((s, i) => ({
          nombre: s.nombre,
          ejercicios: otros
            ? s.ejercicios
            : s.ejercicios.map((e) => conSuVariante(e, rutina.dias[i], s.ejercicios, perfil, bloqueados)),
        })),
        objetivo,
        armadaCon: armadaConDe(perfil),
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
                ejercicios: [...d.ejercicios, ejercicioNuevo(id)],
              }
            : d,
        ),
      };
    }
    case "calentamiento":
      return rutina;
  }
}

/** La variante más fácil o más difícil que la persona ya había aceptado en ese día sigue en lugar de la original (D156). */
function conSuVariante(
  e: EjercicioDeRutina,
  antes: DiaRutina | undefined,
  nuevos: readonly EjercicioDeRutina[],
  perfil: PerfilPlan,
  bloqueados: readonly string[],
): EjercicioDeRutina {
  if (antes === undefined || antes.ejercicios.some((x) => x.ejercicioId === e.ejercicioId)) return e;
  const variante = antes.ejercicios.find((x) => {
    const ficha = PORID.get(x.ejercicioId);
    return (
      sonVariantes(e.ejercicioId, x.ejercicioId) &&
      ficha !== undefined &&
      proponible(ficha, perfil, bloqueados) &&
      !nuevos.some((n) => n.ejercicioId === x.ejercicioId)
    );
  });
  if (variante === undefined) return e;
  return reemplazarEjercicio({ nombre: "", ejercicios: [e] }, 0, variante.ejercicioId).ejercicios[0] ?? e;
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
