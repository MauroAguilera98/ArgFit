// REQ-F6-05 · TST-F6-145 · TST-F6-146 · TST-F6-147 · TST-F6-148 · TST-F6-149 · TASK-D3-21
// REQ-F6-05 · TST-F6-137 · TST-F6-140 · TST-F6-141 · TST-F6-142 · TST-F6-143 · TST-F6-144 · TST-F6-151 · TASK-D3-21
// REQ-F6-05 · TST-F6-131 · TST-F6-132 · TST-F6-133 · TST-F6-134 · TST-F6-136 · TST-F6-137 · TASK-D3-20
// D145 (Mauro: "Por zona"): dolor de 4 o más en la misma zona en 2 sesiones seguidas, aunque sea en ejercicios distintos,
// bloquea el ejercicio y sugiere consultar a un profesional; las zonas así quedan a evitar en la sesión del día hasta
// desbloquear lo que bloqueó la seguidilla (Mauro, 2026-12-16: "Hasta desbloquear").
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { adaptarDia } from "../adaptarDia";
import { diaLogico } from "../tiempo";
import type { Bloqueo, Desbloqueo, EjercicioDeRutina, Serie, Sesion } from "../tipos";
import {
  CONFIRMACION_RECORDATORIO_DOLOR_ZONA,
  DIAS_RECORDATORIO_DOLOR_ZONA,
  idRecordatorioDolorZona,
  marcaRecordatorio,
  reaccionDolor,
  recordatoriosDolorZona,
  seguidillasPorZona,
  zonasDolorRepetido,
  zonasDolorSinDesbloquear,
} from "./dolor";
import { ZONA_CODO_MUNECA_ANTERIOR, ZONA_OTRA } from "./zonas";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
const AHORA = local(2026, 12, 2);
const dia = 86_400_000;
const hace = (d: number) => AHORA - d * dia;

// Sentadilla trasera (EJ-001) carga alta rodilla; estocada hacia atrás (EJ-008) no tiene etiqueta de rodilla: el cruce
// mira la zona que dijo la persona, no la ficha. Peso muerto rumano (EJ-015) carga alta lumbar.
const SENTADILLA = "EJ-001";
const ESTOCADA = "EJ-008";
const RUMANO = "EJ-015";

type Def = { ejercicio: string; dolor?: number; zona?: string | null };
/** Una sesión terminada con una serie por definición, cada una de su ejercicio. */
function sesion(id: string, inicio: number, defs: Def[]): { sesion: Sesion; series: Serie[] } {
  const s: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: defs.map((d) => ({ ejercicioId: d.ejercicio, series: 1, repsMin: 6, repsMax: 10 })),
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  const series = defs.map(
    (d, i): Serie => ({
      id: `${id}:${i}:${d.ejercicio}:1`,
      sesionId: id,
      ejercicioId: d.ejercicio,
      diaLogico: s.diaLogico,
      carga: 4000,
      cargaIngresada: 40,
      unidad: "kg",
      reps: 8,
      segundos: null,
      rir: 2,
      calentamiento: false,
      dolor: d.dolor ?? 0,
      punzante: false,
      zonaDolor: d.zona ?? null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    }),
  );
  return { sesion: s, series };
}
const juntar = (...partes: ReturnType<typeof sesion>[]) => ({
  sesiones: partes.map((p) => p.sesion),
  series: partes.flatMap((p) => p.series),
});
const ENTORNO = {
  zonasDeclaradas: [],
  perfil: { lugar: "gimnasio", equipo: [] },
  bloqueados: [],
  ejercicios: BIBLIOTECA,
};
/** Reacciona a la última serie de la sesión indicada; con `enCurso` esa sesión todavía no terminó. */
function reaccion(partes: ReturnType<typeof sesion>[], idSesion: string, enCurso = true) {
  const h = juntar(...partes);
  const actual = h.sesiones.find((x) => x.id === idSesion);
  if (actual !== undefined && enCurso) {
    actual.estado = "en curso";
    actual.fin = null;
  }
  const serie = [...h.series].reverse().find((s) => s.sesionId === idSesion);
  if (serie === undefined) throw new Error("sin serie");
  return reaccionDolor(serie, h, ENTORNO);
}

describe("D145: dolor repetido en la misma zona entre ejercicios (REQ-F6-05)", () => {
  it("TST-F6-131 rodilla 5 en la sentadilla y en la sesión siguiente rodilla 5 en la estocada: bloquea y sugiere consultar a un profesional", () => {
    const antes = sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    const r = reaccion([antes, hoy], "hoy");
    expect(r).toMatchObject({ cortar: true, bloquear: true, sugerirProfesional: true });
    // La alternativa de un ejercicio bloqueado no carga la rodilla.
    expect(r.alternativa?.cargaAltaPara ?? []).not.toContain("rodilla");
  });

  it("TST-F6-131 vale con el umbral de siempre (4) y con el dolor de la sesión anterior en cualquier serie de cualquier ejercicio", () => {
    const antes = sesion("antes", hace(3), [
      { ejercicio: RUMANO },
      { ejercicio: SENTADILLA, dolor: 4, zona: "rodilla" },
    ]);
    const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 4, zona: "rodilla" }]);
    expect(reaccion([antes, hoy], "hoy").bloquear).toBe(true);
  });

  it("TST-F6-131 una sesión cargada después que queda antes de otra con dolor en la misma zona también bloquea (la vecina siguiente)", () => {
    const s1 = sesion("s1", hace(10), [{ ejercicio: RUMANO }]);
    const s3 = sesion("s3", hace(2), [{ ejercicio: SENTADILLA, dolor: 6, zona: "rodilla" }]);
    const s2 = sesion("s2", hace(6), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    expect(reaccion([s1, s3, s2], "s2", false).bloquear).toBe(true);
  });

  it("TST-F6-131 la zona anterior 'codo y muñeca' cruza con el codo y con la muñeca", () => {
    const antes = sesion("antes", hace(3), [{ ejercicio: "EJ-002", dolor: 5, zona: ZONA_CODO_MUNECA_ANTERIOR }]);
    const hoy = sesion("hoy", hace(0), [{ ejercicio: "EJ-025", dolor: 5, zona: "muñeca" }]);
    expect(reaccion([antes, hoy], "hoy").bloquear).toBe(true);
  });

  it("TST-F6-132 misma zona pero en sesiones no seguidas (una sesión en el medio sin dolor en la rodilla): solo corta", () => {
    const s1 = sesion("s1", hace(6), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const s2 = sesion("s2", hace(3), [{ ejercicio: RUMANO, dolor: 2, zona: null }]);
    const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    expect(reaccion([s1, s2, hoy], "hoy")).toMatchObject({ cortar: true, bloquear: false, sugerirProfesional: false });
  });

  it("TST-F6-132 la sesión anterior que sigue abierta no es una terminada: la vecina es la última terminada", () => {
    const s1 = sesion("s1", hace(6), [{ ejercicio: RUMANO }]);
    const abierta = sesion("abierta", hace(3), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    abierta.sesion.estado = "cargando despues";
    const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    expect(reaccion([s1, abierta, hoy], "hoy").bloquear).toBe(false);
  });

  it("TST-F6-132 [SUPUESTO D145] una sesión sin ninguna serie en el medio no corta la seguidilla", () => {
    const antes = sesion("antes", hace(6), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const vacia = sesion("vacia", hace(3), []);
    const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    expect(reaccion([antes, vacia, hoy], "hoy").bloquear).toBe(true);
  });

  it("TST-F6-133 zonas distintas en las dos sesiones (rodilla y después lumbar): solo corta", () => {
    const antes = sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 6, zona: "rodilla" }]);
    const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 6, zona: "lumbar" }]);
    expect(reaccion([antes, hoy], "hoy")).toMatchObject({ cortar: true, bloquear: false, sugerirProfesional: false });
  });

  it("TST-F6-133 la misma zona con dolor 3 en la sesión anterior (debajo de 4) no cuenta", () => {
    const antes = sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 3, zona: "rodilla" }]);
    const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 6, zona: "rodilla" }]);
    expect(reaccion([antes, hoy], "hoy").bloquear).toBe(false);
  });

  it("TST-F6-134 [SUPUESTO D145] sin zona o con 'otra zona', en cualquiera de las dos sesiones, no cruza entre ejercicios", () => {
    const casos: [string | null, string | null][] = [
      [null, "rodilla"],
      ["rodilla", null],
      [ZONA_OTRA, "rodilla"],
      ["rodilla", ZONA_OTRA],
      [ZONA_OTRA, ZONA_OTRA],
      [null, null],
    ];
    for (const [a, b] of casos) {
      const antes = sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 6, zona: a }]);
      const hoy = sesion("hoy", hace(0), [{ ejercicio: ESTOCADA, dolor: 6, zona: b }]);
      expect(reaccion([antes, hoy], "hoy").bloquear, `${a} / ${b}`).toBe(false);
    }
  });

  it("TST-F6-136 el mismo ejercicio sigue igual: dolor 4 en dos sesiones seguidas bloquea sin zona y con zonas distintas", () => {
    const sinZona = [
      sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 4 }]),
      sesion("hoy", hace(0), [{ ejercicio: SENTADILLA, dolor: 4 }]),
    ];
    expect(reaccion(sinZona, "hoy").bloquear).toBe(true);
    const zonasDistintas = [
      sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 4, zona: "rodilla" }]),
      sesion("hoy", hace(0), [{ ejercicio: SENTADILLA, dolor: 4, zona: "lumbar" }]),
    ];
    expect(reaccion(zonasDistintas, "hoy").bloquear).toBe(true);
    // Y entre sus propias sesiones: otra sesión sin ese ejercicio en el medio no corta la regla del mismo ejercicio.
    const conOtra = [
      sesion("s1", hace(6), [{ ejercicio: SENTADILLA, dolor: 4 }]),
      sesion("s2", hace(3), [{ ejercicio: RUMANO }]),
      sesion("hoy", hace(0), [{ ejercicio: SENTADILLA, dolor: 4 }]),
    ];
    expect(reaccion(conOtra, "hoy").bloquear).toBe(true);
  });

  it("TST-F6-136 sacar las zonas nunca bloquea de más: con zonas el bloqueo es el de sin zonas o más (1.000 historiales al azar)", () => {
    const ejercicios = [SENTADILLA, ESTOCADA, RUMANO];
    const zonas = [null, "rodilla", "lumbar", ZONA_OTRA];
    const defArb = fc.record({
      ejercicio: fc.constantFrom(...ejercicios),
      dolor: fc.integer({ min: 0, max: 10 }),
      zona: fc.constantFrom(...zonas),
    });
    fc.assert(
      fc.property(
        fc.array(fc.array(defArb, { minLength: 0, maxLength: 3 }), { minLength: 1, maxLength: 5 }),
        (lista) => {
          const partes = lista.map((defs, i) => sesion(`s${i}`, hace(lista.length - i), defs));
          const ultima = partes[partes.length - 1];
          if (ultima === undefined || ultima.series.length === 0) return;
          const sinZonas = partes.map((p) => ({
            sesion: { ...p.sesion },
            series: p.series.map((s) => ({ ...s, zonaDolor: null })),
          }));
          const con = reaccion(partes, ultima.sesion.id);
          const sin = reaccion(sinZonas, ultima.sesion.id);
          expect(con.cortar).toBe(sin.cortar);
          if (sin.bloquear) expect(con.bloquear).toBe(true);
          // Lo único que agrega D145 es la misma zona conocida en la sesión vecina.
          if (con.bloquear && !sin.bloquear) {
            const serie = ultima.series[ultima.series.length - 1];
            expect(serie?.zonaDolor === null || serie?.zonaDolor === ZONA_OTRA).toBe(false);
          }
        },
      ),
      { numRuns: 1000, seed: 145 },
    );
  });
});

describe("D145: zonas a evitar por dolor repetido (zonasDolorRepetido y adaptarDia)", () => {
  const ej = (ejercicioId: string): EjercicioDeRutina => ({
    ejercicioId,
    series: 3,
    repsMin: 6,
    repsMax: 10,
    descansoSeg: 90,
  });
  const perfil = (zonas: string[]) => ({
    lugar: "gimnasio",
    equipo: [],
    experiencia: "intermedio",
    minutosPorSesion: 60,
    zonasSensibles: zonas,
  });
  const ficha = (id: string) => BIBLIOTECA.find((e) => e.id === id);

  it("TST-F6-137 dos sesiones terminadas seguidas con rodilla 5 en ejercicios distintos dan la rodilla, con la fecha de la última serie", () => {
    const antes = sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const despues = sesion("despues", hace(1), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    const h = juntar(antes, despues);
    expect(zonasDolorRepetido(h.sesiones, h.series)).toEqual([
      { zona: "rodilla", fecha: despues.series[0]?.confirmadaEn },
    ]);
  });

  it("TST-F6-137 no da zonas sin seguidilla, con zonas distintas, sin zona, con 'otra zona' ni con la segunda sesión todavía abierta", () => {
    const rodilla = (id: string, d: number, zona: string | null = "rodilla") =>
      sesion(id, hace(d), [{ ejercicio: SENTADILLA, dolor: 5, zona }]);
    const noSeguidas = juntar(rodilla("a", 6), sesion("b", hace(3), [{ ejercicio: RUMANO }]), rodilla("c", 1));
    expect(zonasDolorRepetido(noSeguidas.sesiones, noSeguidas.series)).toEqual([]);
    const distintas = juntar(rodilla("a", 3), rodilla("b", 1, "lumbar"));
    expect(zonasDolorRepetido(distintas.sesiones, distintas.series)).toEqual([]);
    for (const zona of [null, ZONA_OTRA]) {
      const h = juntar(rodilla("a", 3, zona), rodilla("b", 1, zona));
      expect(zonasDolorRepetido(h.sesiones, h.series)).toEqual([]);
    }
    const abierta = rodilla("b", 1);
    abierta.sesion.estado = "en curso";
    const h = juntar(rodilla("a", 3), abierta);
    expect(zonasDolorRepetido(h.sesiones, h.series)).toEqual([]);
  });

  it("TST-F6-137 con la rodilla declarada y marcada 0 hoy, los ejercicios de carga alta para rodilla salen de la sesión del día", () => {
    const antes = sesion("antes", hace(3), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const despues = sesion("despues", hace(1), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    const h = juntar(antes, despues);
    const plan = [ej(SENTADILLA), ej("EJ-011"), ej("EJ-006")];
    const entorno = {
      perfil: perfil(["rodilla"]),
      tests: [],
      bloqueados: [],
      zonasDolorRepetido: zonasDolorSinDesbloquear(seguidillasPorZona(h.sesiones, h.series), [], [], AHORA),
      ahora: AHORA,
    };
    const r = adaptarDia({ rodilla: 0 }, plan, entorno);
    expect(r.zonasAEvitar).toEqual(["rodilla"]);
    for (const e of r.ejercicios) expect(ficha(e.ejercicioId)?.cargaAltaPara ?? []).not.toContain("rodilla");
    expect(r.ejercicios.map((e) => e.ejercicioId)).toContain("EJ-006");
    expect(r.cambios.map((c) => c.ejercicioId)).toEqual([SENTADILLA, "EJ-011"]);
    // Sin el dolor repetido, con la rodilla en 0 la sesión sigue como estaba.
    expect(adaptarDia({ rodilla: 0 }, plan, { ...entorno, zonasDolorRepetido: [] }).cambios).toEqual([]);
  });

  // TASK-D3-21 ("Hasta desbloquear"): antes este caso decía que a los 15 días `adaptarDia` ya no la evitaba. Ahora
  // `adaptarDia` recibe las zonas ya decididas y no cuenta días; el plazo de 14 días quedó solo para una seguidilla sin
  // ningún bloqueo escrito (TST-F6-144, en `zonasDolorSinDesbloquear`).
  it("TST-F6-137 sin zona declarada también sale, y adaptarDia no cuenta días: a los 15 días sigue afuera si sigue a evitar", () => {
    const plan = [ej(SENTADILLA), ej("EJ-006")];
    const base = { perfil: perfil([]), tests: [], bloqueados: [], zonasDolorRepetido: ["rodilla"] };
    expect(adaptarDia({}, plan, { ...base, ahora: AHORA }).zonasAEvitar).toEqual(["rodilla"]);
    const pasado = adaptarDia({}, plan, { ...base, ahora: AHORA + 15 * dia });
    expect(pasado.zonasAEvitar).toEqual(["rodilla"]);
    expect(pasado.ejercicios.map((e) => e.ejercicioId)).not.toContain(SENTADILLA);
    expect(adaptarDia({}, plan, { ...base, zonasDolorRepetido: [], ahora: AHORA }).ejercicios).toEqual(plan);
  });
});

describe('D145, "Hasta desbloquear": la zona se evita hasta desbloquear lo que bloqueó la seguidilla (zonasDolorSinDesbloquear)', () => {
  const BULGARA = "EJ-007";
  const PRENSA = "EJ-006";
  const ej = (ejercicioId: string): EjercicioDeRutina => ({
    ejercicioId,
    series: 3,
    repsMin: 6,
    repsMax: 10,
    descansoSeg: 90,
  });
  const perfil = (zonas: string[]) => ({
    lugar: "gimnasio",
    equipo: [],
    experiencia: "intermedio",
    minutosPorSesion: 60,
    zonasSensibles: zonas,
  });
  /** El bloqueo que escribe la serie (id = id de la serie), un minuto después de confirmarla. */
  const bloqueoDe = (s: Serie | undefined): Bloqueo => {
    if (s === undefined) throw new Error("sin serie");
    return { id: s.id, ejercicioId: s.ejercicioId, fecha: s.confirmadaEn + 60_000 };
  };
  const desbloqueo = (ejercicioId: string, fecha: number): Desbloqueo => ({ ejercicioId, fecha });
  /** Sentadilla con rodilla 5 y en la sesión siguiente estocada con rodilla 5 (la estocada queda bloqueada). */
  function seguidilla(diasPrimera: number, diasSegunda: number) {
    const antes = sesion("antes", hace(diasPrimera), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const despues = sesion("despues", hace(diasSegunda), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    return { h: juntar(antes, despues), bloqueo: bloqueoDe(despues.series[0]) };
  }

  it("TST-F6-140 la seguidilla de hace 20 días con la estocada sin desbloquear sigue a evitar: la sentadilla sale de la sesión", () => {
    const { h, bloqueo } = seguidilla(25, 20);
    const seguidillas = seguidillasPorZona(h.sesiones, h.series);
    expect(seguidillas).toEqual([
      { zona: "rodilla", series: h.series.map((s) => s.id), fecha: h.series[1]?.confirmadaEn },
    ]);
    const zonas = zonasDolorSinDesbloquear(seguidillas, [bloqueo], [], AHORA);
    expect(zonas).toEqual(["rodilla"]);
    // Y a los 100 días también: no vence.
    expect(zonasDolorSinDesbloquear(seguidillas, [bloqueo], [], AHORA + 80 * dia)).toEqual(["rodilla"]);
    const plan = [ej(SENTADILLA), ej(PRENSA)];
    const r = adaptarDia({ rodilla: 0 }, plan, {
      perfil: perfil(["rodilla"]),
      tests: [],
      bloqueados: [ESTOCADA],
      zonasDolorRepetido: zonas,
      ahora: AHORA,
    });
    expect(r.zonasAEvitar).toEqual(["rodilla"]);
    expect(r.ejercicios.map((e) => e.ejercicioId)).not.toContain(SENTADILLA);
  });

  it("TST-F6-141 con la estocada desbloqueada después del bloqueo la rodilla ya no se evita, aunque sea de hace 3 días", () => {
    const { h, bloqueo } = seguidilla(5, 3);
    const seguidillas = seguidillasPorZona(h.sesiones, h.series);
    expect(zonasDolorSinDesbloquear(seguidillas, [bloqueo], [], AHORA)).toEqual(["rodilla"]);
    const levantada = zonasDolorSinDesbloquear(
      seguidillas,
      [bloqueo],
      [desbloqueo(ESTOCADA, bloqueo.fecha + 1)],
      AHORA,
    );
    expect(levantada).toEqual([]);
    const plan = [ej(SENTADILLA), ej(PRENSA)];
    const r = adaptarDia({ rodilla: 0 }, plan, {
      perfil: perfil(["rodilla"]),
      tests: [],
      bloqueados: [],
      zonasDolorRepetido: levantada,
      ahora: AHORA,
    });
    expect(r.cambios).toEqual([]);
    expect(r.ejercicios).toEqual(plan);
  });

  it("TST-F6-141 un desbloqueo del mismo instante, anterior al bloqueo (reloj atrasado) o de otro ejercicio no la levanta", () => {
    const { h, bloqueo } = seguidilla(5, 3);
    const seguidillas = seguidillasPorZona(h.sesiones, h.series);
    for (const d of [
      desbloqueo(ESTOCADA, bloqueo.fecha),
      desbloqueo(ESTOCADA, bloqueo.fecha - dia),
      desbloqueo(SENTADILLA, bloqueo.fecha + dia),
    ]) {
      expect(zonasDolorSinDesbloquear(seguidillas, [bloqueo], [d], AHORA)).toEqual(["rodilla"]);
    }
  });

  it("TST-F6-142 después del desbloqueo, una seguidilla nueva en la rodilla la vuelve a evitar hasta desbloquear la búlgara", () => {
    const a = sesion("a", hace(30), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const b = sesion("b", hace(27), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    const c = sesion("c", hace(10), [{ ejercicio: RUMANO }]);
    const d = sesion("d", hace(6), [{ ejercicio: PRENSA, dolor: 5, zona: "rodilla" }]);
    const e = sesion("e", hace(3), [{ ejercicio: BULGARA, dolor: 6, zona: "rodilla" }]);
    const primero = bloqueoDe(b.series[0]);
    const desbloqueos = [desbloqueo(ESTOCADA, hace(20))];
    const hasta = juntar(a, b, c);
    expect(
      zonasDolorSinDesbloquear(seguidillasPorZona(hasta.sesiones, hasta.series), [primero], desbloqueos, AHORA),
    ).toEqual([]);
    const todo = juntar(a, b, c, d, e);
    const nuevo = bloqueoDe(e.series[0]);
    const seguidillas = seguidillasPorZona(todo.sesiones, todo.series);
    expect(zonasDolorSinDesbloquear(seguidillas, [primero, nuevo], desbloqueos, AHORA)).toEqual(["rodilla"]);
    expect(zonasDolorSinDesbloquear(seguidillas, [primero, nuevo], desbloqueos, AHORA + 60 * dia)).toEqual(["rodilla"]);
    const ambos = [...desbloqueos, desbloqueo(BULGARA, nuevo.fecha + 1)];
    expect(zonasDolorSinDesbloquear(seguidillas, [primero, nuevo], ambos, AHORA)).toEqual([]);
  });

  it("TST-F6-143 [SUPUESTO D145] con dos ejercicios bloqueados por la misma seguidilla, sigue a evitar hasta desbloquear los dos", () => {
    const antes = sesion("antes", hace(5), [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const despues = sesion("despues", hace(3), [
      { ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" },
      { ejercicio: BULGARA, dolor: 5, zona: "rodilla" },
    ]);
    const h = juntar(antes, despues);
    const bloqueos = [bloqueoDe(despues.series[0]), bloqueoDe(despues.series[1])];
    const seguidillas = seguidillasPorZona(h.sesiones, h.series);
    const tarde = hace(1);
    expect(zonasDolorSinDesbloquear(seguidillas, bloqueos, [desbloqueo(ESTOCADA, tarde)], AHORA)).toEqual(["rodilla"]);
    expect(zonasDolorSinDesbloquear(seguidillas, bloqueos, [desbloqueo(BULGARA, tarde)], AHORA)).toEqual(["rodilla"]);
    const ambos = [desbloqueo(ESTOCADA, tarde), desbloqueo(BULGARA, tarde)];
    expect(zonasDolorSinDesbloquear(seguidillas, bloqueos, ambos, AHORA)).toEqual([]);
    // Un bloqueo de otra serie (otra zona, otra sesión) no es de esta seguidilla: no la sostiene.
    const ajeno: Bloqueo = { id: "otra:0:EJ-015:1", ejercicioId: RUMANO, fecha: hace(2) };
    expect(zonasDolorSinDesbloquear(seguidillas, [...bloqueos, ajeno], ambos, AHORA)).toEqual([]);
  });

  it("TST-F6-151 un desbloqueo anterior a la segunda sesión no levanta la seguidilla: rige como sin bloqueo, 14 días", () => {
    // Sesión 1: sentadilla con rodilla 8 (su propio bloqueo, PAR-34); se desbloquea antes de la sesión 2 (estocada, rodilla
    // 5), que no escribió bloqueo (datos de antes de D145 o un respaldo viejo).
    const antes = sesion("antes", hace(10), [{ ejercicio: SENTADILLA, dolor: 8, zona: "rodilla" }]);
    const despues = sesion("despues", hace(5), [{ ejercicio: ESTOCADA, dolor: 5, zona: "rodilla" }]);
    const h = juntar(antes, despues);
    const seguidillas = seguidillasPorZona(h.sesiones, h.series);
    const viejo = bloqueoDe(antes.series[0]);
    const temprano = [desbloqueo(SENTADILLA, hace(8))];
    expect(zonasDolorSinDesbloquear(seguidillas, [viejo], temprano, AHORA)).toEqual(["rodilla"]);
    expect(zonasDolorSinDesbloquear(seguidillas, [viejo], temprano, AHORA + 9 * dia)).toEqual(["rodilla"]);
    expect(zonasDolorSinDesbloquear(seguidillas, [viejo], temprano, AHORA + 10 * dia)).toEqual([]);
    // Con el bloqueo de la estocada escrito, sigue hasta desbloquearla, aunque la sentadilla ya estuviera libre.
    const nuevo = bloqueoDe(despues.series[0]);
    expect(zonasDolorSinDesbloquear(seguidillas, [viejo, nuevo], temprano, AHORA + 60 * dia)).toEqual(["rodilla"]);
    // Y un desbloqueo de la sentadilla después de la seguidilla sí cuenta para su bloqueo.
    const tarde = [desbloqueo(SENTADILLA, hace(1))];
    expect(zonasDolorSinDesbloquear(seguidillas, [viejo], tarde, AHORA)).toEqual([]);
  });

  it("TST-F6-144 [SUPUESTO D145] una seguidilla sin ningún bloqueo escrito rige 14 días desde su última serie, como antes", () => {
    const { h } = seguidilla(17, 14);
    const seguidillas = seguidillasPorZona(h.sesiones, h.series);
    expect(zonasDolorSinDesbloquear(seguidillas, [], [], AHORA)).toEqual(["rodilla"]);
    expect(zonasDolorSinDesbloquear(seguidillas, [], [], AHORA + dia)).toEqual([]);
    // Con el reloj atrasado (la serie queda en el futuro) sigue a evitar.
    expect(zonasDolorSinDesbloquear(seguidillas, [], [], hace(30))).toEqual(["rodilla"]);
  });
});

describe("recordatorio cada 7 días de la zona evitada (D145: 'Pero que cada 7 dias avise')", () => {
  // La segunda sesión con rodilla 5 es el lunes 2 de noviembre al mediodía; el bloqueo de la estocada, un minuto después.
  const T0 = local(2026, 11, 2);
  const BULGARA = "EJ-007";
  const enDia = (n: number, h = 12) => local(2026, 11, 2 + n, h);
  function escenario(ejercicios: string[] = [ESTOCADA]) {
    const antes = sesion("antes", T0 - 2 * dia, [{ ejercicio: SENTADILLA, dolor: 5, zona: "rodilla" }]);
    const despues = sesion(
      "despues",
      T0,
      ejercicios.map((ejercicio) => ({ ejercicio, dolor: 5, zona: "rodilla" })),
    );
    const h = juntar(antes, despues);
    const bloqueos: Bloqueo[] = despues.series.map((s) => ({
      id: s.id,
      ejercicioId: s.ejercicioId,
      fecha: s.confirmadaEn + 60_000,
    }));
    return { seguidillas: seguidillasPorZona(h.sesiones, h.series), bloqueos };
  }
  const visto = (id: string, fecha: number) => ({ id, tipo: CONFIRMACION_RECORDATORIO_DOLOR_ZONA, fecha });

  it("TST-F6-145 no hay recordatorio antes del día 7; el día 7 (desde las 04:00) recuerda la rodilla y nombra la estocada", () => {
    const { seguidillas, bloqueos } = escenario();
    for (const ahora of [enDia(0), enDia(3), enDia(6), enDia(6, 23), enDia(7, 3)]) {
      expect(recordatoriosDolorZona(seguidillas, bloqueos, [], [], ahora)).toEqual([]);
    }
    const desde = bloqueos[0]?.fecha ?? 0;
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], [], enDia(7, 5))).toEqual([
      { id: idRecordatorioDolorZona("rodilla", desde), zona: "rodilla", desde, ejercicios: [ESTOCADA], marca: 1 },
    ]);
    expect(DIAS_RECORDATORIO_DOLOR_ZONA).toBe(7);
  });

  it("TST-F6-146 visto el día 7, no vuelve hasta el día 14; el día 14 vuelve y, visto, espera al 21", () => {
    const { seguidillas, bloqueos } = escenario();
    const [r] = recordatoriosDolorZona(seguidillas, bloqueos, [], [], enDia(7));
    if (r === undefined) throw new Error("sin recordatorio el día 7");
    const vistos = [visto(r.id, enDia(7))];
    for (const ahora of [enDia(7, 20), enDia(10), enDia(13, 23)]) {
      expect(recordatoriosDolorZona(seguidillas, bloqueos, [], vistos, ahora)).toEqual([]);
    }
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], vistos, enDia(14))).toMatchObject([{ marca: 2 }]);
    const otraVez = [visto(r.id, enDia(14))];
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], otraVez, enDia(20))).toEqual([]);
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], otraVez, enDia(21))).toMatchObject([{ marca: 3 }]);
    // Sin marcarlo visto sigue a la vista todos los días de esa marca.
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], [], enDia(9))).toMatchObject([{ marca: 1 }]);
    // Una fila vista de otra zona, de otro "desde" o de otro tipo no lo marca visto.
    const ajenas = [
      visto(idRecordatorioDolorZona("lumbar", r.desde), enDia(9)),
      visto(idRecordatorioDolorZona("rodilla", r.desde + 1), enDia(9)),
      { id: r.id, tipo: "desbloqueo", fecha: enDia(9) },
    ];
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], ajenas, enDia(9))).toMatchObject([{ marca: 1 }]);
  });

  it("TST-F6-147 con todo desbloqueado no hay recordatorio; con uno de dos, sigue y nombra solo el que falta", () => {
    const { seguidillas, bloqueos } = escenario([ESTOCADA, BULGARA]);
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], [], enDia(7))).toMatchObject([
      { ejercicios: [ESTOCADA, BULGARA] },
    ]);
    const uno: Desbloqueo[] = [{ ejercicioId: ESTOCADA, fecha: enDia(5) }];
    expect(recordatoriosDolorZona(seguidillas, bloqueos, uno, [], enDia(7))).toMatchObject([
      { zona: "rodilla", ejercicios: [BULGARA], marca: 1 },
    ]);
    const ambos: Desbloqueo[] = [...uno, { ejercicioId: BULGARA, fecha: enDia(8) }];
    for (const ahora of [enDia(7), enDia(14), enDia(21), enDia(70)]) {
      expect(recordatoriosDolorZona(seguidillas, bloqueos, ambos, [], ahora)).toEqual([]);
    }
  });

  it("TST-F6-148 [SUPUESTO D145] una seguidilla sin bloqueo se recuerda los días 7 y 14 sin nombrar ejercicios, y desde el 15 no", () => {
    const { seguidillas } = escenario();
    // Sin bloqueo, cuenta desde la última serie de la seguidilla.
    const ultima = seguidillas[0]?.fecha ?? 0;
    expect(recordatoriosDolorZona(seguidillas, [], [], [], enDia(6))).toEqual([]);
    expect(recordatoriosDolorZona(seguidillas, [], [], [], enDia(7))).toEqual([
      {
        id: idRecordatorioDolorZona("rodilla", ultima),
        zona: "rodilla",
        desde: ultima,
        ejercicios: [],
        marca: 1,
      },
    ]);
    expect(recordatoriosDolorZona(seguidillas, [], [], [], enDia(14))).toMatchObject([{ marca: 2 }]);
    for (const ahora of [enDia(15), enDia(21), enDia(28)]) {
      expect(recordatoriosDolorZona(seguidillas, [], [], [], ahora)).toEqual([]);
    }
  });

  it("TST-F6-149 con el reloj atrasado lo ya visto no reaparece, y con el reloj antes del bloqueo no hay recordatorio", () => {
    const { seguidillas, bloqueos } = escenario();
    const [r] = recordatoriosDolorZona(seguidillas, bloqueos, [], [], enDia(14));
    if (r === undefined) throw new Error("sin recordatorio el día 14");
    const vistos = [visto(r.id, enDia(14))];
    for (const ahora of [enDia(13), enDia(9), enDia(7), enDia(3)]) {
      expect(recordatoriosDolorZona(seguidillas, bloqueos, [], vistos, ahora)).toEqual([]);
    }
    // Visto con el reloj adelantado (día 30): no vuelve hasta la marca siguiente a la de ese día (el 35).
    const adelantado = [visto(r.id, enDia(30))];
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], adelantado, enDia(21))).toEqual([]);
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], adelantado, enDia(35))).toMatchObject([{ marca: 5 }]);
    expect(recordatoriosDolorZona(seguidillas, bloqueos, [], [], T0 - 3 * dia)).toEqual([]);
    expect(marcaRecordatorio(enDia(0), T0 - 30 * dia)).toBe(0);
  });
});
