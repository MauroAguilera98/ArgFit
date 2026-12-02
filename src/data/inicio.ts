// REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-04 · REQ-F1-05 · REQ-F1-06 · REQ-F1-12 · TST-F1-001 · TST-F1-002 · TST-F1-005 · TST-F1-010 · TST-F1-017 · TST-F1-019 · TASK-F1-01 · TASK-F1-02
// Escrituras y lecturas del inicio (DES-F1-01, DES-F1-02, DES-F1-03). Todo pasa por `escribir()`; cada respuesta se
// guarda en su propia transacción junto con la marca de "respondida" (nunca un perfil a medias marcado como listo).
// [SUPUESTO] `meta.inicio` guarda `{ aviso, respondidas }`: el aviso aceptado antes de que exista el perfil y qué
// preguntas ya se respondieron (el perfil se crea con valores vacíos y estas marcas dicen cuáles son de verdad).
import { EDAD_MAX, EDAD_MIN, type RespuestaPerfil, validarRespuesta, ZONA_NINGUNA } from "../domain/puedeEntrenar";
import type { Aptitud, Instante, Perfil } from "../domain/tipos";
import type { ArgFitDb } from "./db";
import { escribir } from "./escribir";

export type AvisoAceptado = { version: string; fecha: Instante };
export type EstadoInicio = {
  aviso: AvisoAceptado | null;
  perfil: Perfil | null;
  aptitudes: Aptitud[];
  respondidas: string[];
};

type MetaInicio = { aviso: AvisoAceptado | null; respondidas: string[] };

const esMetaInicio = (v: unknown): v is MetaInicio =>
  typeof v === "object" && v !== null && "respondidas" in v && Array.isArray((v as MetaInicio).respondidas);

async function leerMeta(db: ArgFitDb): Promise<MetaInicio> {
  const valor = (await db.meta.get("inicio"))?.valor;
  return esMetaInicio(valor) ? valor : { aviso: null, respondidas: [] };
}

export async function leerEstadoInicio(db: ArgFitDb): Promise<EstadoInicio> {
  const [meta, perfil, aptitudes] = await Promise.all([leerMeta(db), db.perfil.get("yo"), db.aptitud.toArray()]);
  return {
    aviso: meta.aviso,
    perfil: perfil ?? null,
    aptitudes: aptitudes.sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : 1)),
    respondidas: meta.respondidas,
  };
}

/** Acepta el aviso y los términos (una sola versión). Si ya hay perfil, actualiza también su aviso: los datos siguen intactos. */
export async function aceptarAviso(db: ArgFitDb, generacion: number, version: string, fecha: Instante): Promise<void> {
  if (!Number.isFinite(fecha)) throw new RangeError("ARGFIT-F1-FECHA");
  await escribir(db, [db.perfil], { generacion }, async () => {
    const meta = await leerMeta(db);
    await db.meta.put({ clave: "inicio", valor: { ...meta, aviso: { version, fecha } } satisfies MetaInicio });
    const perfil = await db.perfil.get("yo");
    if (perfil !== undefined) await db.perfil.put({ ...perfil, avisoAceptado: { version, fecha } });
  });
}

const PERFIL_VACIO = {
  objetivo: "",
  experiencia: "",
  lugar: "",
  equipo: [] as string[],
  diasPorSemana: 0,
  minutosPorSesion: 0,
  trabajoSentado: false,
  zonasSensibles: [] as string[],
  sexo: "",
  unidades: "kg" as const,
};

/** Guarda la edad y crea el perfil con el aviso. Sin aviso aceptado o con una edad fuera de 18 a 100, no guarda nada. */
export async function guardarEdad(db: ArgFitDb, generacion: number, edad: number, _fecha: Instante): Promise<void> {
  if (!Number.isInteger(edad) || edad < EDAD_MIN || edad > EDAD_MAX) throw new RangeError("ARGFIT-F1-EDAD");
  await escribir(db, [db.perfil], { generacion }, async () => {
    const meta = await leerMeta(db);
    if (meta.aviso === null) throw new Error("ARGFIT-F1-AVISO");
    const perfil = await db.perfil.get("yo");
    await db.perfil.put(
      perfil === undefined ? { id: "yo", avisoAceptado: meta.aviso, edad, ...PERFIL_VACIO } : { ...perfil, edad },
    );
  });
}

/** Una fila nueva por cada vez que se responde (nunca se pisa); el id sale de la fecha, así un doble toque no duplica. */
export async function guardarAptitud(
  db: ArgFitDb,
  generacion: number,
  respuestas: readonly boolean[],
  fecha: Instante,
): Promise<void> {
  if (respuestas.length !== 7 || respuestas.some((r) => typeof r !== "boolean") || !Number.isFinite(fecha)) {
    throw new RangeError("ARGFIT-F1-APTITUD");
  }
  await escribir(db, [db.aptitud, db.perfil], { generacion }, async () => {
    if ((await db.perfil.get("yo")) === undefined) throw new Error("ARGFIT-F1-PERFIL");
    await db.aptitud.put({ id: `apt-${fecha}`, fecha, respuestas: [...respuestas], vistoBuenoMedico: false });
  });
}

/** El visto bueno de un médico (REQ-F1-04): se marca en la última fila de aptitud, con la fecha de la confirmación. */
export async function confirmarVistoBueno(db: ArgFitDb, generacion: number, fecha: Instante): Promise<void> {
  await escribir(db, [db.aptitud], { generacion }, async () => {
    const filas = (await db.aptitud.toArray()).sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : 1));
    const ultima = filas[filas.length - 1];
    if (ultima === undefined) throw new Error("ARGFIT-F1-APTITUD");
    await db.aptitud.put({ ...ultima, vistoBuenoMedico: true, vistoBuenoEn: fecha });
  });
}

/** Guarda una respuesta del cuestionario de perfil y la marca como respondida, en una sola transacción. */
export async function responderPerfil(db: ArgFitDb, generacion: number, r: RespuestaPerfil): Promise<void> {
  const error = validarRespuesta(r);
  if (error !== null) throw new RangeError("ARGFIT-F1-RESPUESTA");
  await escribir(db, [db.perfil], { generacion }, async () => {
    const perfil = await db.perfil.get("yo");
    if (perfil === undefined) throw new Error("ARGFIT-F1-PERFIL");
    const meta = await leerMeta(db);
    let nuevo: Perfil = perfil;
    let respondidas = [...meta.respondidas];
    switch (r.campo) {
      case "objetivo":
        nuevo = { ...perfil, objetivo: r.valor };
        break;
      case "experiencia":
        nuevo = { ...perfil, experiencia: r.valor };
        break;
      case "lugar":
        nuevo = { ...perfil, lugar: r.valor, equipo: r.valor === "gimnasio" ? [] : perfil.equipo };
        if (r.valor === "gimnasio") respondidas = respondidas.filter((c) => c !== "equipo");
        break;
      case "equipo":
        nuevo = { ...perfil, equipo: [...r.valor] };
        break;
      case "dias":
        nuevo = { ...perfil, diasPorSemana: r.valor };
        break;
      case "minutos":
        nuevo = { ...perfil, minutosPorSesion: r.valor };
        break;
      case "sentado":
        nuevo = { ...perfil, trabajoSentado: r.valor };
        break;
      case "zonas":
        nuevo = { ...perfil, zonasSensibles: r.valor.includes(ZONA_NINGUNA) ? [ZONA_NINGUNA] : [...r.valor] };
        break;
      case "sexo":
        nuevo = { ...perfil, sexo: r.valor };
        break;
      case "unidades":
        nuevo = { ...perfil, unidades: r.valor };
        break;
    }
    if (!respondidas.includes(r.campo)) respondidas.push(r.campo);
    await db.perfil.put(nuevo);
    await db.meta.put({ clave: "inicio", valor: { ...meta, respondidas } satisfies MetaInicio });
  });
}
