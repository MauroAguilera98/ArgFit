// REQ-F6-05 · TST-F6-131 · TST-F6-132 · TST-F6-133 · TST-F6-134 · TST-F6-136 · TST-F6-137 · TASK-D3-20
// D145 (Mauro: "Por zona"): dolor de 4 o más en la misma zona en 2 sesiones seguidas, aunque sea en ejercicios distintos,
// bloquea el ejercicio y sugiere consultar a un profesional; las zonas así quedan a evitar 14 días en la sesión del día.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { adaptarDia } from "../adaptarDia";
import { diaLogico } from "../tiempo";
import type { EjercicioDeRutina, Serie, Sesion } from "../tipos";
import { reaccionDolor, zonasDolorRepetido } from "./dolor";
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
      zonasDolorRepetido: zonasDolorRepetido(h.sesiones, h.series),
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

  it("TST-F6-137 sin zona declarada también sale, y a los 15 días del último dolor ya no rige (el día 14 todavía cuenta)", () => {
    const dolor = [{ zona: "rodilla", fecha: hace(14) }];
    const plan = [ej(SENTADILLA), ej("EJ-006")];
    const base = { perfil: perfil([]), tests: [], bloqueados: [], zonasDolorRepetido: dolor };
    expect(adaptarDia({}, plan, { ...base, ahora: AHORA }).zonasAEvitar).toEqual(["rodilla"]);
    const pasado = adaptarDia({}, plan, { ...base, ahora: AHORA + dia });
    expect(pasado.zonasAEvitar).toEqual([]);
    expect(pasado.ejercicios).toEqual(plan);
  });
});
