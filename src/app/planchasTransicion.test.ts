// REQ-F2-20 · REQ-F6-02 · TST-F2-077 · TST-F6-130 · TASK-D3-19
// D143, revisión del PR #248: (1) duplicar o empezar una rutina nunca pierde la marca de unidades (la copia de una rutina
// nueva con la Copenhague en 10 a 15 s no vuelve a 20 a 45 s); (2) la sesión que cruzó la actualización (sin marca, con la
// plancha en reps en la foto) usa como objetivo en segundos el rango por defecto, nunca su foto en reps, al retomar, en el
// resumen y en la sesión siguiente, y nunca deja una cota arriba de 45 s.
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { Candado } from "../data/candado";
import type { EstadoInicio } from "../data/inicio";
import { duplicarRutina, empezarRutina, guardarRutina } from "../data/rutinas";
import { idDeSerie } from "../data/series";
import { cotaSegundos } from "../domain/progresion/sugerirCarga";
import { diaLogico, HORA_DE_CORTE } from "../domain/tiempo";
import type { Serie, Sesion, VersionRutina } from "../domain/tipos";
import { UNIDADES_CATALOGO } from "../domain/unidadesCatalogo";
import { conHistoria, fichasDeSesion, fotoDelPlan, itemsDelDia, leerEntorno } from "./sesion/cargarSesion";
import { crearServiciosSesion } from "./sesion/servicios";

const DIA = 86_400_000;
type Perfil = NonNullable<EstadoInicio["perfil"]>;
const perfil: Perfil = {
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: Date.now() },
  mayorDeEdad: true,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 60,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
  sexo: "hombre",
  unidades: "kg",
};
const entorno = { perfil, aptitudes: [] as EstadoInicio["aptitudes"] };
const candado = { esDueno: () => true, soltar: () => undefined } as unknown as Candado;

let base: BaseDePrueba;
let db: BaseDePrueba["db"];
beforeEach(async () => {
  base = await abrirBaseDePrueba();
  db = base.db;
});
afterEach(async () => {
  await cerrarBaseDePrueba(base);
});

/** El día de la semana de hoy (1 a 7), con la hora de corte. */
const hoy = () => {
  const d = new Date(Date.now() - HORA_DE_CORTE * 60 * 60_000).getDay();
  return d === 0 ? 7 : d;
};

const COPENHAGUE = { ejercicioId: "EJ-195", series: 3, repsMin: 10, repsMax: 15, descansoSeg: 45 };
const LATERAL = { ejercicioId: "EJ-059", series: 3, repsMin: 25, repsMax: 40, descansoSeg: 45 };

describe("duplicar o empezar una rutina conserva la marca de unidades (TST-F2-077, D143)", () => {
  /** Una rutina guardada después del cambio, con la Copenhague en 3 × 10 a 15 s y la lateral en 25 a 40 s. */
  async function rutinaNueva() {
    await guardarRutina(db, base.generacion, {
      rutina: { id: "r1", nombre: "Core", origen: "propia" },
      versionId: "v1",
      planId: "p1",
      dias: [{ nombre: "A", ejercicios: [COPENHAGUE, LATERAL] }],
      diasSemana: [1],
      ahora: Date.now() - 10 * DIA,
    });
  }

  it("TST-F2-077 la copia de una rutina nueva sigue en 10 a 15 s y 25 a 40 s, también al empezarla", async () => {
    await rutinaNueva();
    await duplicarRutina(db, base.generacion, {
      rutinaId: "r1",
      nuevaRutinaId: "r2",
      versionId: "v2",
      ahora: Date.now() - 5 * DIA,
    });
    const copia = await db.versionesRutina.get("v2");
    expect(copia?.dias[0]?.ejercicios).toEqual([COPENHAGUE, LATERAL]);
    expect(copia?.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
    // Al empezarla, la versión que rige (y la foto de la primera sesión) tiene los mismos segundos, no 20 a 45.
    await empezarRutina(db, base.generacion, {
      rutinaId: "r2",
      planId: "p2",
      versionId: "v3",
      ahora: Date.now() - DIA,
    });
    const empezada = (await db.versionesRutina.toCollection().raw().toArray()).find((v) => v.id === "v3");
    expect(empezada?.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
    expect(empezada?.dias[0]?.ejercicios).toEqual([COPENHAGUE, LATERAL]);
    expect((await db.versionesRutina.get("v3"))?.dias[0]?.ejercicios).toEqual([COPENHAGUE, LATERAL]);
  });

  it("TST-F2-077 negativo: la copia de una rutina de antes sale en 20 a 45 s con la marca, nunca con sus reps marcadas", async () => {
    const vieja: VersionRutina = {
      id: "v-vieja",
      rutinaId: "r1",
      creadaEn: Date.now() - 30 * DIA,
      dias: [{ nombre: "A", ejercicios: [{ ...COPENHAGUE, repsMin: 50, repsMax: 90 }] }],
    };
    await db.rutinas.put({ id: "r1", nombre: "Core", origen: "propia" });
    await db.versionesRutina.put(vieja);
    await duplicarRutina(db, base.generacion, {
      rutinaId: "r1",
      nuevaRutinaId: "r2",
      versionId: "v2",
      ahora: Date.now() - 5 * DIA,
    });
    const cruda = (await db.versionesRutina.toCollection().raw().toArray()).find((v) => v.id === "v2");
    expect(cruda?.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
    expect(cruda?.dias[0]?.ejercicios).toEqual([{ ...COPENHAGUE, repsMin: 20, repsMax: 45 }]);
    await empezarRutina(db, base.generacion, {
      rutinaId: "r1",
      planId: "p9",
      versionId: "v9",
      ahora: Date.now() - DIA,
    });
    const empezada = (await db.versionesRutina.toCollection().raw().toArray()).find((v) => v.id === "v9");
    expect(empezada?.unidadesCatalogo).toBe(UNIDADES_CATALOGO);
    expect(empezada?.dias[0]?.ejercicios).toEqual([{ ...COPENHAGUE, repsMin: 20, repsMax: 45 }]);
  });
});

describe("la sesión en curso al actualizar no usa su foto en reps como objetivo en segundos (TST-F6-130, D143)", () => {
  /**
   * Una rutina de antes del cambio (sin marca) con la plancha en reps, que rige hoy, y la sesión de hoy empezada antes de
   * actualizar: sin marca y con la plancha en reps en la foto.
   */
  async function sesionQueCruzo(ejercicioId: string, repsMin: number, repsMax: number): Promise<Sesion> {
    const desde = Date.now() - 30 * DIA;
    await db.rutinas.put({ id: "r1", nombre: "Core", origen: "propia" });
    await db.versionesRutina.put({
      id: "v1",
      rutinaId: "r1",
      creadaEn: desde,
      dias: [{ nombre: "A", ejercicios: [{ ejercicioId, series: 3, repsMin, repsMax, descansoSeg: 45 }] }],
    });
    await db.plan.put({ id: "p1", desde, versionRutinaId: "v1", diasSemana: [hoy()], movimientos: [] });
    const inicio = Date.now() - 20 * 60_000;
    const sesion: Sesion = {
      id: "s-cruzo",
      tipo: "fuerza",
      diaLogico: diaLogico(inicio),
      inicio,
      fin: null,
      creadaEn: inicio,
      estado: "en curso",
      versionRutinaId: "v1",
      diaDeRutina: 0,
      fotoPlan: [{ ejercicioId, series: 3, repsMin, repsMax }],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    };
    await db.sesiones.put(sesion);
    return sesion;
  }

  /** Series de trabajo en segundos de la plancha en el puesto 0, anotadas después de actualizar. */
  const enSegundos = (s: Sesion, ejercicioId: string, valores: number[]): Serie[] =>
    valores.map((seg, i) => ({
      id: idDeSerie(s.id, 0, ejercicioId, i + 1),
      sesionId: s.id,
      ejercicioId,
      diaLogico: s.diaLogico,
      carga: 0,
      cargaIngresada: 0,
      unidad: "kg",
      reps: null,
      segundos: seg,
      rir: null,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: s.inicio + (i + 1) * 60_000,
    }));

  async function retomar(sesion: Sesion, ids: string[]) {
    const series = await db.series.where("sesionId").equals(sesion.id).toArray();
    const e = await conHistoria(db, await leerEntorno(db, Date.now()), ids);
    return { e, series, ...fichasDeSesion(e, entorno, sesion, series, Date.now()) };
  }

  it.each([
    ["la Copenhague", "EJ-195", 50, 90],
    ["la plancha lateral", "EJ-059", 50, 100],
  ])(
    "TST-F6-130 %s (%s) de %s a %s reps en la foto: al retomar, 'llegar a 45 s', no a su tope en reps",
    async (_n, id, min, max) => {
      const sesion = await sesionQueCruzo(id, min, max);
      const { items, fichas } = await retomar(sesion, [id]);
      expect(items[0]).toMatchObject({ repsMin: 20, repsMax: 45 });
      expect(fichas[0]?.modo).toBe("segundos");
      expect(fichas[0]?.repsMax).toBe(45);
      expect(fichas[0]?.sugerencia.segMax).toBeLessThanOrEqual(45);
      // Con series ya anotadas en segundos sigue igual: la foto en reps nunca es el objetivo.
      await db.series.bulkPut(enSegundos(sesion, id, [30]));
      const otra = await retomar(sesion, [id]);
      expect(otra.fichas[0]?.repsMax).toBe(45);
      expect(otra.fichas[0]?.sugerencia.segMax).toBeLessThanOrEqual(45);
    },
  );

  it.each([
    ["la Copenhague", "EJ-195", 50, 90, 90],
    ["la plancha lateral", "EJ-059", 50, 100, 100],
  ])(
    "TST-F6-130 %s (%s, de %s a %s reps en la foto, %s s hechos) no deja una cota arriba de 45 s",
    async (_n, id, min, max, hechos) => {
      const sesion = await sesionQueCruzo(id, min, max);
      await db.series.bulkPut(enSegundos(sesion, id, [hechos, hechos, hechos]));
      const { e, series } = await retomar(sesion, [id]);
      const servicios = crearServiciosSesion({
        base: { db, generacion: base.generacion },
        candado,
        entorno,
        sesion,
        plan: fichasDeSesion(e, entorno, sesion, series, Date.now()).items,
        ejercicios: e.fichas,
        alDeclarar: async () => undefined,
      });
      // El resumen: la próxima de la plancha no pasa de 45 s.
      const datos = await servicios.terminar();
      const proxima = datos.proximas.find((p) => p.ejercicioId === id);
      expect(proxima?.explicacion).toMatch(/45 s/);
      expect(proxima?.explicacion).not.toMatch(/\b(9\d|1\d\d) s\b/);
      expect(proxima?.explicacion).not.toMatch(/\b50 s\b/);
      // La sesión siguiente (la foto de "Empezar" mañana): tope 45, no 90 a 100 ni 95 a 105.
      const leido = await conHistoria(db, await leerEntorno(db, Date.now()), [id]);
      const [foto] = fotoDelPlan(leido, entorno, itemsDelDia(leido, perfil, 0), Date.now());
      expect(foto).toMatchObject({ ejercicioId: id, repsMax: 45 });
      // La cota de esa sesión de transición: objetivo 45 s y no sube.
      const ficha = leido.fichas.find((f) => f.id === id);
      expect(ficha?.paso).toBe("segundos");
      const cota = cotaSegundos(
        { id, patron: "core", modo: "segundos", paso: 0, cargaMinima: 0, cargaAltaPara: [], estandar: null },
        { sesiones: leido.sesiones, series: leido.series },
        { repsMin: 20, repsMax: 45, creadaEn: Date.now() - 30 * DIA },
      );
      expect(cota).toMatchObject({ sesionId: sesion.id, objetivo: 45, tope: 45, motivo: "transicion" });
    },
  );
});
