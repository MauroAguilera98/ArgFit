// REQ-F7-06 · REQ-F7-08 · REQ-F7-10 · TST-F7-026 · TST-F7-060 · TST-F7-061 · TST-F7-062 · TASK-D3-27 · DES-D3-02
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detalleDeFuerza } from "../domain/personaje";
import type { Perfil, PuntajeMedido, TestFisico } from "../domain/tipos";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { construirArchivo } from "./exportar";
import { responderPerfil } from "./inicio";
import { leerHechos } from "./progreso";
import { CLAVE_PUNTAJES_AL_DIA, ponerPuntajesAlDia } from "./rehacerPuntajes";
import { empezarSesion, terminarSesion } from "./sesiones";

let db: ArgFitDb;
let gen: number;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  gen = await leerGeneracion(db);
});
afterEach(async () => {
  db.close();
  await db.delete();
});

const local = (m: number, d: number, h = 10) => new Date(2026, m - 1, d, h).getTime();
const SEMANA = 7 * 86_400_000;
/** Lunes 2 de noviembre de 2026. */
const LUNES = local(11, 2);

const perfil = (o: Partial<Perfil> = {}): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: LUNES },
  mayorDeEdad: true,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 1,
  minutosPorSesion: 60,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
  sexo: "hombre",
  unidades: "kg",
  ...o,
});
const sesion = (id: string, ahora: number) => ({
  id,
  tipo: "fuerza" as const,
  ahora,
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 6, repsMax: 10 }],
  chequeoZonas: [],
});
const ctx = () => ({ db, generacion: gen, candado: { esDueno: () => true } });
const disciplinas = async () =>
  (await db.puntajesMedidos.toArray())
    .filter((f) => f.atributo === "disciplina")
    .map((f) => [f.diaLogico, f.puntaje])
    .sort();

async function conPlanYUnaSesion() {
  await db.perfil.put(perfil());
  await db.meta.put({
    clave: "inicio",
    valor: { aviso: { version: "1", fecha: local(11, 2, 4) }, respondidas: [], recomendacionVista: null },
  });
  await db.plan.put({ id: "p", desde: local(11, 2, 4), versionRutinaId: "v", diasSemana: [1], movimientos: [] });
  const s = await empezarSesion(ctx(), sesion("s1", LUNES));
  await db.series.put({
    id: "s1:0:EJ-001:1",
    sesionId: "s1",
    ejercicioId: "EJ-001",
    diaLogico: s.sesion.diaLogico,
    carga: 8000,
    cargaIngresada: 80,
    unidad: "kg",
    reps: 8,
    segundos: null,
    rir: 2,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: LUNES + 60_000,
  });
  await terminarSesion(ctx(), "s1", LUNES + 3_600_000, "completa");
}

describe("los puntajes se ponen al día al abrir (REQ-F7-08, D154)", () => {
  it("TST-F7-061 tres semanas sin registrar nada bajan Disciplina al abrir la app, sin esperar a la sesión siguiente", async () => {
    await conPlanYUnaSesion();
    await ponerPuntajesAlDia(db, gen, LUNES + SEMANA);
    expect(await disciplinas()).toEqual([["2026-11-09", 100]]);
    expect((await db.meta.get(CLAVE_PUNTAJES_AL_DIA))?.valor).toBe(true);
    // Vuelve tres semanas después: hay una fila por cada semana que cerró.
    await ponerPuntajesAlDia(db, gen, LUNES + 4 * SEMANA);
    expect(await disciplinas()).toEqual([
      ["2026-11-09", 100],
      ["2026-11-16", 50],
      ["2026-11-23", 33],
      ["2026-11-30", 25],
    ]);
    // Y abrir otra vez la misma semana no cambia nada.
    const antes = await db.puntajesMedidos.toArray();
    await ponerPuntajesAlDia(db, gen, LUNES + 4 * SEMANA + 86_400_000);
    expect(await db.puntajesMedidos.toArray()).toEqual(antes);
  });

  it("TST-F7-061 sin plan ni sesiones no escribe filas ni falla", async () => {
    await db.perfil.put(perfil());
    await ponerPuntajesAlDia(db, gen, LUNES);
    await ponerPuntajesAlDia(db, gen, LUNES + SEMANA);
    expect(await db.puntajesMedidos.count()).toBe(0);
  });

  it("TST-F7-061 la marca es del dispositivo: no viaja en el respaldo", async () => {
    await db.perfil.put(perfil());
    await ponerPuntajesAlDia(db, gen, LUNES);
    const archivo = await construirArchivo(db, LUNES);
    expect(JSON.stringify(archivo)).not.toContain(CLAVE_PUNTAJES_AL_DIA);
  });
});

describe("Fuerza se rehace con la regla y el perfil de hoy (REQ-F7-06)", () => {
  const marca = (id: string, fecha: number, sentadilla: number): TestFisico => ({
    id,
    tipo: "fuerza",
    fecha,
    valores: { sentadilla },
    completo: true,
    pesoCorporal: 75,
  });
  const fila = (dia: string, fecha: number, puntaje: number): PuntajeMedido => ({
    id: `fuerza:${dia}`,
    atributo: "fuerza",
    diaLogico: dia,
    fecha,
    puntaje,
    datos: { pesoCorporal: 75, ejercicios: 1 },
  });
  const puntajes = async () => (await db.puntajesMedidos.toArray()).map((f) => [f.id, f.puntaje]);

  it("TST-F7-060 las filas guardadas con el mejor de 8 semanas pasan una vez a la última marca", async () => {
    await db.perfil.put(perfil());
    await db.tests.bulkPut([marca("a", LUNES, 12000), marca("b", LUNES + SEMANA, 9000)]);
    await db.puntajesMedidos.bulkPut([fila("2026-11-02", LUNES, 64), fila("2026-11-09", LUNES + SEMANA, 64)]);
    await ponerPuntajesAlDia(db, gen, LUNES + SEMANA);
    expect(await puntajes()).toEqual([
      ["fuerza:2026-11-02", 64],
      ["fuerza:2026-11-09", 48],
    ]);
  });

  it("TST-F7-062 cambiar el sexo en el perfil rehace Fuerza con su estándar, igual que al importar, y no se festeja", async () => {
    await db.perfil.put(perfil());
    await db.meta.put({
      clave: "inicio",
      valor: { aviso: { version: "1", fecha: LUNES }, respondidas: [], recomendacionVista: null },
    });
    await db.tests.put(marca("a", LUNES, 9000));
    await db.puntajesMedidos.put(fila("2026-11-02", LUNES, 48));
    await db.meta.put({ clave: "ultimoFestejado", valor: { nivel: 1, rangos: { fuerza: "D" } } });
    await responderPerfil(db, gen, { campo: "sexo", valor: "mujer" });
    expect(await puntajes()).toEqual([["fuerza:2026-11-02", 56]]); // 48 ÷ 0,85
    expect((await db.meta.get("ultimoFestejado"))?.valor).toMatchObject({ rangos: { fuerza: "C" } });
    // Otra respuesta del perfil no toca los puntajes.
    await db.puntajesMedidos.put(fila("2026-11-02", LUNES, 1));
    await responderPerfil(db, gen, { campo: "minutos", valor: 45 });
    expect(await puntajes()).toEqual([["fuerza:2026-11-02", 1]]);
  });

  it("TST-F7-026 el detalle de Fuerza da los ejercicios y el peso de la última medida, y coincide con el número que se muestra", async () => {
    await db.perfil.put(perfil());
    await db.tests.put({ ...marca("a", LUNES, 9000), valores: { sentadilla: 9000, "press-banca": 6000 } });
    await ponerPuntajesAlDia(db, gen, LUNES);
    // Registrar algo que no es de un ejercicio base días después no cambia la última medida.
    const h = await leerHechos(db);
    const d = detalleDeFuerza(h, "hombre");
    expect(d?.pesoCorporal).toBe(75);
    expect(d?.ejercicios.map((e) => e.ejercicioId)).toEqual(["press-banca", "sentadilla"]);
    const promedio = (d?.ejercicios ?? []).reduce((a, e) => a + e.puntaje, 0) / 2;
    expect(Math.abs(promedio - (h.puntajes[0]?.puntaje ?? 0))).toBeLessThanOrEqual(1);
    expect(detalleDeFuerza({ ...h, puntajes: [] }, "hombre")).toBeNull();
  });
});
