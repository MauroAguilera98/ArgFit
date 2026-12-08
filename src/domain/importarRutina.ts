// REQ-F4-31 · TST-F4-104 · TST-F4-105 · TST-F4-106 · TST-F4-107 · TASK-F4-23 · DES-F4-11 · DES-F4-05
// Revisión de una rutina pegada (DES-F4-11), pura. Cada ejercicio queda `ok`, `afuera` (código que la biblioteca no conoce
// o ejercicio propio) o `revisar` con sus motivos (carga alta para una zona declarada, pausado por dolor, o un equipo o
// lugar que la persona no tiene) y la alternativa del creador con los mismos filtros. No hay reglas nuevas: `disponible`,
// `remoInvertidoSinBarra`, `alternativaPara`, `zonasDeclaradas` y `cargaAltaPara` son las del creador y la rutina propia.
import { BIBLIOTECA, zonasDeclaradas } from "../catalogo/biblioteca";
import { alternativaPara, disponible, remoInvertidoSinBarra } from "./disponible";
import { cargaAltaPara } from "./progresion/zonas";
import { type DiaRutina, MOTIVO_BLOQUEADO, NOMBRE_RUTINA_MAX } from "./rutinaPropia";
import type { RutinaLeida } from "./rutinaTexto";
import type { Ejercicio, EjercicioDeRutina, Perfil } from "./tipos";

export type PerfilImportar = Pick<Perfil, "lugar" | "equipo" | "zonasSensibles">;
export type TipoMotivo = "dolor" | "zona" | "equipo";
export type Motivo = { tipo: TipoMotivo; texto: string };

export type EjercicioRevisado =
  | { estado: "ok"; nombre: string; ejercicio: EjercicioDeRutina }
  | { estado: "afuera"; nombre: string; razon: "propio" | "desconocido" }
  | {
      estado: "revisar";
      nombre: string;
      ejercicio: EjercicioDeRutina;
      motivos: Motivo[];
      /** La alternativa del creador; `null` si no hay ninguna (solo se da el motivo). */
      alternativa: { id: string; nombre: string } | null;
      /** Qué pasa si se deja: lo mismo que al sumarlo en el creador (REQ-F4-22, REQ-F6-05). */
      siSeDeja: string;
    };

export type DiaRevisado = { nombre: string; ejercicios: EjercicioRevisado[] };
export type Revision = { nombre: string; dias: DiaRevisado[] };

/** Cómo decir el equipo de la ficha en una frase ("Necesita una barra…"). */
const EQUIPO_EN_PALABRAS: Readonly<Record<string, string>> = {
  barra: "una barra",
  "barra de dominadas": "una barra de dominadas",
  mancuernas: "mancuernas",
  máquina: "una máquina",
  polea: "una polea",
  bandas: "bandas",
};

/** Las zonas en una frase: "lumbar", "lumbar y rodilla", "lumbar, cadera y rodilla". */
const enumerar = (xs: readonly string[]): string =>
  xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`;

export const TEXTO_DEJAR_ZONA =
  "Queda marcado como de carga alta para esa zona, igual que si lo sumaras en el creador.";
export const TEXTO_DEJAR_EQUIPO = "Queda en la rutina; en la sesión vas a necesitar ese equipo.";

/** Los motivos para revisar un ejercicio de la biblioteca, en palabras simples. Vacío = se importa tal cual. */
export function motivosDe(ficha: Ejercicio, perfil: PerfilImportar, bloqueados: readonly string[]): Motivo[] {
  const motivos: Motivo[] = [];
  if (bloqueados.includes(ficha.id))
    motivos.push({ tipo: "dolor", texto: "Está pausado porque marcaste dolor con este ejercicio." });
  const zonas = cargaAltaPara(ficha, zonasDeclaradas(perfil.zonasSensibles));
  if (zonas.length > 0)
    motivos.push({
      tipo: "zona",
      texto: `Carga mucho la zona ${enumerar(zonas)}, que marcaste como sensible.`,
    });
  if (!disponible(ficha, perfil))
    motivos.push({
      tipo: "equipo",
      texto:
        ficha.lugar === "gimnasio"
          ? "Es de gimnasio y vos entrenás en casa."
          : `Necesita ${EQUIPO_EN_PALABRAS[ficha.equipo] ?? ficha.equipo}, que no marcaste en tu equipo.`,
    });
  else if (remoInvertidoSinBarra(ficha, perfil))
    motivos.push({ tipo: "equipo", texto: "Necesita una barra de dominadas, que no marcaste en tu equipo." });
  return motivos;
}

/**
 * Revisa la rutina leída contra el perfil y los bloqueos por dolor. La alternativa es la primera que da `alternativaPara`
 * (lugar, equipo, zonas declaradas y dolor) y que no está ya en ese día ni fue propuesta para otro ejercicio del día.
 */
export function revisarRutina(
  leida: RutinaLeida,
  perfil: PerfilImportar,
  bloqueados: readonly string[],
  biblioteca: readonly Ejercicio[] = BIBLIOTECA,
): Revision {
  const porId = new Map(biblioteca.map((e) => [e.id, e]));
  const zonas = zonasDeclaradas(perfil.zonasSensibles);
  return {
    nombre: leida.nombre,
    dias: leida.dias.map((d) => {
      const enElDia = new Set(d.ejercicios.flatMap((e) => (e.codigo === null ? [] : [e.codigo])));
      const ejercicios = d.ejercicios.map((e): EjercicioRevisado => {
        const ficha = e.codigo === null ? undefined : porId.get(e.codigo);
        if (ficha === undefined)
          return { estado: "afuera", nombre: e.nombre, razon: e.codigo === null ? "propio" : "desconocido" };
        const ejercicio: EjercicioDeRutina = {
          ejercicioId: ficha.id,
          series: e.series,
          repsMin: e.repsMin,
          repsMax: e.repsMax,
          descansoSeg: e.descansoSeg,
        };
        const motivos = motivosDe(ficha, perfil, bloqueados);
        if (motivos.length === 0) return { estado: "ok", nombre: ficha.nombre, ejercicio };
        // Los ya usados en el día se excluyen como si no se pudieran proponer: así no se repite un ejercicio en el día.
        const alt = alternativaPara(ficha, zonas, perfil, [...bloqueados, ...enElDia], null, biblioteca);
        if (alt !== null) enElDia.add(alt.id);
        const dolor = motivos.some((m) => m.tipo === "dolor");
        const zona = motivos.some((m) => m.tipo === "zona");
        return {
          estado: "revisar",
          nombre: ficha.nombre,
          ejercicio,
          motivos,
          alternativa: alt === null ? null : { id: alt.id, nombre: alt.nombre },
          siSeDeja: dolor ? MOTIVO_BLOQUEADO : zona ? TEXTO_DEJAR_ZONA : TEXTO_DEJAR_EQUIPO,
        };
      });
      return { nombre: d.nombre, ejercicios };
    }),
  };
}

/** Clave de un ejercicio de la revisión para guardar la elección: `día:posición`. */
export const claveDe = (dia: number, posicion: number): string => `${dia}:${posicion}`;
export type Eleccion = "cambiar" | "dejar";

export type RutinaImportada = {
  dias: DiaRutina[];
  /** Nombres de los días que quedaron sin ejercicios: con alguno, no se guarda (REQ-F4-31). */
  diasVacios: string[];
  /** Ids pausados por dolor que la persona eligió dejar: se desbloquean al guardar, como en el creador (REQ-F6-05). */
  desbloquear: string[];
};

/**
 * La rutina como queda con las elecciones: sin elección, un ejercicio con alternativa se cambia (la opción elegida de
 * entrada) y uno sin alternativa se deja. Los de afuera no entran.
 */
export function armarImportada(revision: Revision, elecciones: Readonly<Record<string, Eleccion>>): RutinaImportada {
  const desbloquear = new Set<string>();
  const dias = revision.dias.map((d, i) => ({
    nombre: d.nombre,
    ejercicios: d.ejercicios.flatMap((e, j): EjercicioDeRutina[] => {
      if (e.estado === "afuera") return [];
      if (e.estado === "ok") return [e.ejercicio];
      const eleccion = elecciones[claveDe(i, j)] ?? (e.alternativa === null ? "dejar" : "cambiar");
      if (eleccion === "cambiar" && e.alternativa !== null) return [{ ...e.ejercicio, ejercicioId: e.alternativa.id }];
      if (e.motivos.some((m) => m.tipo === "dolor")) desbloquear.add(e.ejercicio.ejercicioId);
      return [e.ejercicio];
    }),
  }));
  return {
    dias,
    diasVacios: dias.filter((d) => d.ejercicios.length === 0).map((d) => d.nombre),
    desbloquear: [...desbloquear],
  };
}

export const SUFIJO_IMPORTADA = " (importada)";

/**
 * El nombre con que se guarda: el mismo si no hay otra rutina con ese nombre; si no, con " (importada)" (recortado para
 * entrar en 60 letras). `[SUPUESTO]` Si también existe, " (importada 2)", " (importada 3)"…
 */
export function nombreImportado(nombre: string, existentes: readonly string[]): string {
  const base = nombre.trim();
  const usados = new Set(existentes.map((n) => n.trim().toLowerCase()));
  if (!usados.has(base.toLowerCase())) return base;
  for (let n = 1; ; n++) {
    const sufijo = n === 1 ? SUFIJO_IMPORTADA : ` (importada ${n})`;
    const candidato = `${base.slice(0, NOMBRE_RUTINA_MAX - sufijo.length).trimEnd()}${sufijo}`;
    if (!usados.has(candidato.toLowerCase())) return candidato;
  }
}
