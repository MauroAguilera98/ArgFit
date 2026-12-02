// REQ-F7-01 · REQ-F7-02 · REQ-F7-03 · REQ-F7-04 · REQ-F7-05 · TST-F7-001 · TST-F7-002 · TST-F7-003 · TST-F7-004 · TST-F7-005 · TST-F7-006 · TST-F7-007 · TST-F7-008 · TST-F7-009 · TST-F7-010 · TST-F7-011 · TST-F7-012 · TST-F7-032 · TST-F7-013 · TST-F7-014 · TASK-D3-01
// XP y nivel (DES-D3-01). Funciones puras: la hora entra como argumento y el resultado no depende del orden de carga.
import { estadoSemana, inicioDeDia, sesionHecha } from "./semana";
import { horaEfectiva, semanaDe, sumarDias } from "./tiempo";
import type { DiaLogico, Instante, Pausa, Plan, Serie, Sesion } from "./tipos";
import { posicionYNumero } from "./tipos";

// PAR-01 a PAR-09. Los valores salen del alcance; no se tocan acá.
const XP_FUERZA = 100;
const XP_MOVILIDAD = 50;
const XP_MISION = 20;
const XP_SEMANAL = 150;
const TOPE_DIARIO = 250;
const NIVEL_MAXIMO = 100;

export type RegistroXp =
  | { tipo: "fuerza"; planificadas: number[]; hechas: number[] }
  | { tipo: "movilidad" | "postura"; planificados: number; hechos: number }
  | { tipo: "mision" };

/** XP de un registro, sin topes (PAR-01 a PAR-05). Fuerza se cuenta por posición de la foto del plan (PAR-02). */
export function xpDeRegistro(r: RegistroXp): number {
  if (r.tipo === "mision") return XP_MISION;
  if (r.tipo === "fuerza") {
    const planificadas = r.planificadas.reduce((a, b) => a + b, 0);
    const hechas = r.hechas.reduce((a, b) => a + b, 0);
    // [SUPUESTO] Sin foto de plan (sesión libre) no hay con qué comparar: con alguna serie de trabajo vale como completa.
    if (planificadas === 0) return hechas > 0 ? XP_FUERZA : 0;
    const contadas = r.planificadas.reduce((a, p, i) => a + Math.min(r.hechas[i] ?? 0, p), 0);
    return contadas >= planificadas ? XP_FUERZA : Math.floor((XP_FUERZA * contadas) / planificadas);
  }
  // [SUPUESTO] Movilidad o postura sin lista planificada con algún ejercicio marcado vale como completa.
  if (r.planificados === 0) return r.hechos > 0 ? XP_MOVILIDAD : 0;
  const hechos = Math.min(r.hechos, r.planificados);
  return hechos >= r.planificados ? XP_MOVILIDAD : Math.floor((XP_MOVILIDAD * hechos) / r.planificados);
}

export type MisionCumplida = { id: string; diaLogico: DiaLogico; instante: Instante };

export type HechosXp = {
  sesiones: readonly Sesion[];
  series: readonly Serie[];
  /** Misiones ya cumplidas (a mano o solas), con el instante del registro que las cumplió (DES-D3-01 paso 2). */
  misiones: readonly MisionCumplida[];
  planes: readonly Plan[];
  pausas: readonly Pausa[];
  /** `meta.maxAhora`: hora efectiva = máx(ahora, maxAhora). */
  maxAhora: Instante;
};

export type TipoEventoXp = "fuerza" | "movilidad" | "mision" | "semanal";
export type EventoXp = {
  id: string;
  tipo: TipoEventoXp;
  dia: DiaLogico;
  instante: Instante;
  xpBruta: number;
  xp: number;
  motivo?: "otra-fuerza" | "tope-diario";
};

export type ResultadoXp = {
  xp: number;
  porDia: Record<DiaLogico, number>;
  eventos: EventoXp[];
  explicacion: string[];
};

const ORDEN_TIPO: Record<TipoEventoXp, number> = { fuerza: 0, movilidad: 1, mision: 2, semanal: 3 };

function instanteDeSesion(s: Sesion, series: readonly Serie[]): Instante {
  if (s.fin !== null && !s.cerradaSola) return s.fin;
  const propias = series.filter((x) => x.sesionId === s.id).map((x) => x.confirmadaEn);
  return propias.length > 0 ? Math.max(...propias) : s.inicio;
}

function xpDeSesion(s: Sesion, series: readonly Serie[]): number {
  if (s.tipo === "fuerza") {
    const planificadas = s.fotoPlan.map((e) => e.series);
    const hechas = planificadas.map(() => 0);
    for (const x of series) {
      if (x.sesionId !== s.id || x.calentamiento) continue;
      const { posicion } = posicionYNumero(x);
      if (posicion >= 0 && posicion < hechas.length) hechas[posicion] = (hechas[posicion] ?? 0) + 1;
    }
    return xpDeRegistro({ tipo: "fuerza", planificadas, hechas });
  }
  const planificados = new Set(s.fotoPlan.map((e) => e.ejercicioId));
  const marcados = new Set(s.marcasHecho);
  const hechos = planificados.size > 0 ? [...marcados].filter((id) => planificados.has(id)).length : marcados.size;
  return xpDeRegistro({ tipo: s.tipo, planificados: planificados.size, hechos });
}

/**
 * XP total (DES-D3-01): arma los eventos, los ordena de forma fija y aplica los topes del día (PAR-06, PAR-07).
 * La misión semanal (D26) suma 150 aparte del tope, el lunes 04:00 que cierra la semana.
 */
export function xpTotal(hechos: HechosXp, ahora: Instante): ResultadoXp {
  const ahoraEf = horaEfectiva(ahora, hechos.maxAhora);
  type Candidato = EventoXp & { creadaEn: Instante };
  const candidatos: Candidato[] = [];

  for (const s of hechos.sesiones) {
    if (s.estado !== "completa" && s.estado !== "incompleta") continue;
    if (s.tipo === "fuerza" && !sesionHecha(s, hechos.series)) continue;
    const xpBruta = xpDeSesion(s, hechos.series);
    candidatos.push({
      id: s.id,
      tipo: s.tipo === "fuerza" ? "fuerza" : "movilidad",
      dia: s.diaLogico,
      instante: instanteDeSesion(s, hechos.series),
      xpBruta,
      xp: xpBruta,
      creadaEn: s.creadaEn,
    });
  }
  // Una misma misión da XP una sola vez (id = `día:misión`): se queda la que se cumplió primero.
  const misiones = new Map<string, MisionCumplida>();
  for (const m of hechos.misiones) {
    const previa = misiones.get(m.id);
    if (previa === undefined || m.instante < previa.instante) misiones.set(m.id, m);
  }
  for (const m of misiones.values()) {
    candidatos.push({
      id: m.id,
      tipo: "mision",
      dia: m.diaLogico,
      instante: m.instante,
      xpBruta: XP_MISION,
      xp: XP_MISION,
      creadaEn: 0,
    });
  }

  const cmp = (a: Candidato, b: Candidato) =>
    a.dia !== b.dia
      ? a.dia < b.dia
        ? -1
        : 1
      : a.instante !== b.instante
        ? a.instante - b.instante
        : ORDEN_TIPO[a.tipo] !== ORDEN_TIPO[b.tipo]
          ? ORDEN_TIPO[a.tipo] - ORDEN_TIPO[b.tipo]
          : a.creadaEn !== b.creadaEn
            ? a.creadaEn - b.creadaEn
            : a.id < b.id
              ? -1
              : a.id > b.id
                ? 1
                : 0;
  candidatos.sort(cmp);

  const explicacion: string[] = [];
  const porDia: Record<DiaLogico, number> = {};
  const eventos: EventoXp[] = [];

  // Por día: una sola sesión de fuerza da XP (la que más suma; empate, la primera) y el día no pasa de 250.
  const dias = new Map<DiaLogico, Candidato[]>();
  for (const c of candidatos) dias.set(c.dia, [...(dias.get(c.dia) ?? []), c]);
  for (const [dia, delDia] of dias) {
    let ganadora: Candidato | null = null;
    for (const c of delDia) {
      if (c.tipo === "fuerza" && (ganadora === null || c.xpBruta > ganadora.xpBruta)) ganadora = c;
    }
    let acumulado = 0;
    for (const c of delDia) {
      let xp = c.xpBruta;
      let motivo: EventoXp["motivo"];
      if (c.tipo === "fuerza" && c !== ganadora) {
        xp = 0;
        motivo = "otra-fuerza";
        explicacion.push(
          `${dia}: la sesión ${c.id} no suma XP porque ya hubo otra sesión de fuerza ese día (da XP la que más suma).`,
        );
      } else if (acumulado + xp > TOPE_DIARIO) {
        xp = TOPE_DIARIO - acumulado;
        motivo = "tope-diario";
        explicacion.push(`${dia}: ${c.id} suma ${xp} XP de ${c.xpBruta} por el tope de ${TOPE_DIARIO} XP por día.`);
      }
      acumulado += xp;
      const { creadaEn: _omitida, ...evento } = c;
      eventos.push(motivo === undefined ? { ...evento, xp } : { ...evento, xp, motivo });
    }
    porDia[dia] = acumulado;
  }

  // Misión semanal: solo semanas cerradas antes de la hora efectiva, con el mismo criterio que la racha (DES-D3-07).
  const actual = semanaDe(ahoraEf);
  const diasHechos = hechos.sesiones
    .filter((s) => sesionHecha(s, hechos.series))
    .map((s) => s.diaLogico)
    .sort();
  const primerDia = diasHechos[0];
  if (primerDia !== undefined) {
    const primera = semanaDe(inicioDeDia(primerDia));
    for (let semana = primera; semana < actual; semana = sumarDias(semana, 7)) {
      if (estadoSemana(semana, hechos, hechos.pausas).estado !== "cumplida") continue;
      const dia = sumarDias(semana, 7);
      eventos.push({
        id: `semanal:${semana}`,
        tipo: "semanal",
        dia,
        instante: inicioDeDia(dia),
        xpBruta: XP_SEMANAL,
        xp: XP_SEMANAL,
      });
      porDia[dia] = (porDia[dia] ?? 0) + XP_SEMANAL;
      explicacion.push(`Semana del ${semana} cumplida: ${XP_SEMANAL} XP aparte del tope diario.`);
    }
  }

  const xp = Object.values(porDia).reduce((a, b) => a + b, 0);
  return { xp, porDia, eventos, explicacion };
}

/** XP acumulada para llegar al nivel `n` (PAR-08): suma de 200 + 50 × (k − 1) para k de 1 a n − 1. */
function xpParaNivel(n: number): number {
  return 200 * (n - 1) + 25 * (n - 1) * (n - 2);
}

/** Nivel, XP dentro del nivel y XP que faltan para el siguiente (0 en el nivel máximo, PAR-09). */
export function nivelDe(xp: number): { nivel: number; xpEnNivel: number; xpParaSiguiente: number } {
  if (!Number.isFinite(xp) || xp < 0) throw new RangeError("ARGFIT-X01: la XP tiene que ser un número no negativo");
  let nivel = 1;
  while (nivel < NIVEL_MAXIMO && xp >= xpParaNivel(nivel + 1)) nivel += 1;
  return {
    nivel,
    xpEnNivel: xp - xpParaNivel(nivel),
    xpParaSiguiente: nivel >= NIVEL_MAXIMO ? 0 : xpParaNivel(nivel + 1) - xp,
  };
}
