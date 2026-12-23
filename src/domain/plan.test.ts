// REQ-F4-01 · REQ-F4-02 · REQ-F4-12 · REQ-F4-13 · TST-F4-001 · TST-F4-002 · TST-F4-036 · TST-F4-185 · TST-F4-186 · TASK-F4-38 · TST-F4-003 · TST-F4-004 · TST-F4-028 · TST-F4-029 · TST-F4-030 · TST-F4-031 · TST-F4-032 · TST-F4-033 · TST-F4-034 · TASK-F4-01 · REQ-F4-27 · TST-F4-093 · TST-F4-096 · TASK-F4-17 · REQ-F4-28 · TST-F4-097 · TST-F4-098 · TASK-F4-18 · TASK-F4-19 · REQ-F4-29 · TST-F4-099 · TST-F4-100 · TST-F4-101 · TASK-F4-20 · REQ-F1-22 · TST-F1-096 · TASK-F1-14 · TST-F4-171 · TST-F4-172 · TST-F4-173 · TST-F4-176 · TASK-F4-35
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import {
  CLASES,
  DESCANSO_ACCESORIO_CON_BARRA_SEG,
  DESCANSO_PRINCIPAL_CON_BARRA_SEG,
  DIAS,
  descansoDe,
  HUECOS,
  type IdDia,
  PRINCIPALES_CON_BARRA,
  TIPOS,
  tipoPorId,
} from "../catalogo/plantillas";
import {
  armarSemana,
  armarSesion,
  avisoDias,
  avisoRecomendacion,
  DIAS_MAX,
  DIAS_MIN,
  diasDelTipo,
  diasRecomendados,
  duracionSeg,
  minutosDe,
  type PerfilPlan,
  patronesDe,
  patronesQueFaltan,
  proponible,
  puedeSumarDia,
  requisitosFaltantes,
  SERIES_POR_DEFECTO,
  SERIES_PRINCIPAL_ENTRENADO,
  seriesDe,
  tipoRecomendado,
  tiposPara,
} from "./plan";

const enGimnasio = (experiencia: string) => ({ experiencia, lugar: "gimnasio", equipo: [] as string[] });

const perfilPlan = (p: Partial<PerfilPlan> = {}): PerfilPlan => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 45,
  zonasSensibles: ["ninguna"],
  ...p,
});

/** Minutos que recorren las verificaciones de invariantes: los fijos y los de "Personalizado" (DES-F1-08, D129). */
const MINUTOS_INVARIANTES = [20, 30, 45, 60, 90, 120, 180] as const;

const ids = (s: { ejercicios: { ejercicioId: string }[] }[]) =>
  s.flatMap((x) => x.ejercicios.map((e) => e.ejercicioId));
const ficha = (id: string) => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

describe("armarSemana (DES-F4-01)", () => {
  it("TST-F4-001 gimnasio, 3 días y 45 minutos: cuerpo completo A, B y A, cada sesión de 45 minutos o menos", () => {
    const perfil = perfilPlan({ experiencia: "principiante", minutosPorSesion: 45 });
    const tipo = tipoRecomendado(3, enGimnasio("intermedio"));
    expect(tipo).toBe("T3a");
    const semana = armarSemana(tipo, perfil, []);
    expect(semana.map((s) => s.dia)).toEqual(["CC_A", "CC_B", "CC_A"]);
    for (const s of semana) expect(s.duracionSeg).toBeLessThanOrEqual(45 * 60);
  });

  it("TST-F4-002 casa con mancuernas, 4 días y 30 minutos: ninguna sesión pasa 30 min y nada pide barra, máquina ni polea", () => {
    const perfil = perfilPlan({ lugar: "casa", equipo: ["mancuernas"], minutosPorSesion: 30 });
    const semana = armarSemana(tipoRecomendado(4, enGimnasio("intermedio")), perfil, []);
    for (const s of semana) {
      // Los obligatorios van completos aunque pasen: acá sí entran en 30 minutos con los de torso y piernas.
      const soloObligatorios = armarSesion(s.dia, perfil, [], { minutos: 0 });
      expect(s.duracionSeg).toBeLessThanOrEqual(Math.max(30 * 60, soloObligatorios.duracionSeg));
    }
    for (const id of ids(semana)) expect(["barra", "máquina", "polea"]).not.toContain(ficha(id).equipo);
  });

  it("TST-F4-036 gimnasio, 1 día, 30 minutos, principiante: los 5 patrones con 2 o 3 series en 30 minutos o menos", () => {
    const perfil = perfilPlan({ experiencia: "principiante", minutosPorSesion: 30 });
    const [sesion] = armarSemana("T1", perfil, []);
    if (sesion === undefined) throw new Error("sin sesión");
    expect(patronesQueFaltan(sesion.ejercicios.map((e) => e.ejercicioId))).toEqual([]);
    for (const e of sesion.ejercicios) expect([2, 3]).toContain(e.series);
    expect(minutosDe(sesion.duracionSeg)).toBeLessThanOrEqual(30);
    // Con 45 minutos sigue todo completo (D22).
    const [larga] = armarSemana("T1", { ...perfil, minutosPorSesion: 45 }, []);
    for (const e of larga?.ejercicios ?? []) expect(e.series).toBe(3);
  });

  it("TST-F4-185 con 30 minutos, ningún perfil pasa de 34 minutos contando las series de aproximación; con 45, los principales siguen con 4 series", () => {
    let conBarra = 0;
    for (const { id } of TIPOS)
      for (const experiencia of ["principiante", "intermedio", "avanzado"])
        for (const lugar of [
          { lugar: "gimnasio", equipo: [] },
          { lugar: "casa", equipo: ["mancuernas"] },
          { lugar: "casa", equipo: ["bandas", "barra de dominadas"] },
        ])
          for (const objetivo of ["equilibrado", "fuerza", "hipertrofia", "perder grasa", "movilidad y postura"])
            for (const s of armarSemana(
              id,
              perfilPlan({ ...lugar, experiencia, objetivo, minutosPorSesion: 30 }),
              [],
            )) {
              const donde = `${id} ${experiencia} ${lugar.lugar} ${objetivo} ${s.dia}`;
              expect(s.omitidos, donde).toEqual([]);
              expect(minutosDe(s.duracionSeg), donde).toBeLessThanOrEqual(34);
              for (const e of s.ejercicios) {
                expect([2, 3], donde).toContain(e.series);
                if (PRINCIPALES_CON_BARRA.has(e.ejercicioId)) {
                  expect(e.descansoSeg, donde).toBe(DESCANSO_ACCESORIO_CON_BARRA_SEG);
                  conBarra++;
                }
              }
              // Baja series solo si hace falta: si algo quedó en 2, con una serie más ya no entraba.
              const recortado = s.ejercicios.findIndex((e) => e.series === 2 && ficha(e.ejercicioId).patron !== "core");
              if (recortado >= 0 && objetivo === "equilibrado") {
                const mas = s.ejercicios.map((e, i) => (i === recortado ? { ...e, series: 3 } : e));
                expect(duracionSeg(mas, false), donde).toBeGreaterThan(30 * 60);
              }
            }
    expect(conBarra).toBeGreaterThan(0);
    const [normal] = armarSemana("T3a", perfilPlan({ minutosPorSesion: 45 }), []);
    expect(normal?.ejercicios[0]?.series).toBe(4);
  });

  it("TST-F4-186 las series de aproximación cuentan en los minutos, y apagarlas los devuelve", () => {
    for (const minutosPorSesion of [30, 45, 60, 90])
      for (const { id } of TIPOS) {
        const con = armarSemana(id, perfilPlan({ minutosPorSesion }), []);
        const sin = armarSemana(id, perfilPlan({ minutosPorSesion, sinAproximacion: true }), []);
        con.forEach((s, i) => {
          const patrones = new Set(
            s.ejercicios
              .map((e) => ficha(e.ejercicioId))
              .filter((f) => f.equipo === "barra")
              .map((f) => f.patron),
          );
          expect(s.duracionSeg).toBe(duracionSeg(s.ejercicios, false, false) + patrones.size * 90);
          const otra = sin[i];
          if (otra === undefined) throw new Error("falta la sesión");
          expect(otra.duracionSeg).toBe(duracionSeg(otra.ejercicios, false, false));
          const series = (x: typeof s) => x.ejercicios.reduce((t, e) => t + e.series, 0);
          expect(series(otra)).toBeGreaterThanOrEqual(series(s));
        });
      }
  });

  it("TST-F4-003 zonas lumbar y hombro, principiante: sin carga alta, todos de nivel principiante y la semana cubre los 5 patrones", () => {
    const perfil = perfilPlan({ experiencia: "principiante", zonasSensibles: ["lumbar", "hombro"] });
    const semana = armarSemana("T3a", perfil, []);
    for (const id of ids(semana)) {
      const e = ficha(id);
      expect(e.cargaAltaPara).not.toContain("lumbar");
      expect(e.cargaAltaPara).not.toContain("hombro");
      expect(e.nivel).toBe("principiante");
    }
    expect(patronesQueFaltan(ids(semana))).toEqual([]);
  });

  it("TST-F4-004 con esa persona, ninguna sesión de cuerpo completo queda sin empuje, tirón o piernas o bisagra", () => {
    const perfil = perfilPlan({ experiencia: "principiante", zonasSensibles: ["lumbar", "hombro"] });
    for (const s of armarSemana("T3a", perfil, [])) {
      expect(
        requisitosFaltantes(
          s.dia,
          s.ejercicios.map((e) => e.ejercicioId),
        ),
      ).toEqual([]);
      const p = patronesDe(s.ejercicios.map((e) => e.ejercicioId));
      expect(p).toContain("empuje");
      expect(p).toContain("tirón");
      expect(p.includes("piernas") || p.includes("bisagra de cadera")).toBe(true);
    }
  });

  it("TST-F4-004 un bloqueo que vacía el único candidato de un obligatorio omite el hueco y lo avisa, sin proponer el bloqueado", () => {
    // Casa solo con barra de dominadas: EMP_H tiene flexiones (EJ-029 y EJ-030) como candidatos sin equipo.
    const perfil = perfilPlan({ lugar: "casa", equipo: ["barra de dominadas"] });
    const base = armarSesion("PUSH_A", perfil, []);
    const bloqueadosTodos = BIBLIOTECA.filter((e) => e.patron === "empuje").map((e) => e.id);
    const sin = armarSesion("PUSH_A", perfil, bloqueadosTodos);
    expect(base.omitidos).toEqual([]);
    expect(sin.ejercicios).toEqual([]);
    expect(sin.omitidos).toEqual(["EMP_H", "EMP_V"]);
  });

  it("TST-F4-031 con 1 día es una sesión de cuerpo completo con empuje, tirón, piernas, bisagra y core", () => {
    const [unica, ...resto] = armarSemana("T1", perfilPlan(), []);
    expect(resto).toEqual([]);
    expect(unica?.dia).toBe("CC_U");
    expect(patronesQueFaltan((unica?.ejercicios ?? []).map((e) => e.ejercicioId))).toEqual([]);
  });

  it("TST-F4-031 T3a alterna A, B, A y B, A, B según la paridad de la semana", () => {
    const t = TIPOS.find((x) => x.id === "T3a");
    if (t === undefined) throw new Error("falta T3a");
    expect(diasDelTipo(t, 0)).toEqual(["CC_A", "CC_B", "CC_A"]);
    expect(diasDelTipo(t, 1)).toEqual(["CC_B", "CC_A", "CC_B"]);
  });
});

describe("avisoRecomendacion (REQ-F4-13, D71)", () => {
  it("TST-F4-071 dentro del rango del nivel no hay aviso, en los bordes también", () => {
    for (const [nivel, desde, hasta] of [
      ["principiante", 2, 3],
      ["intermedio", 3, 4],
      ["avanzado", 4, 6],
    ] as const) {
      for (let d = desde; d <= hasta; d++) expect(avisoRecomendacion(d, nivel)).toBeNull();
    }
  });

  it("TST-F4-071 fuera del rango dice una sola frase y propone el día recomendado más cercano", () => {
    expect(avisoRecomendacion(3, "avanzado")).toEqual({
      texto: "Elegiste 3 días; para tu nivel recomendamos 4 a 6",
      diasSugeridos: 4,
    });
    expect(avisoRecomendacion(1, "principiante")?.diasSugeridos).toBe(2);
    expect(avisoRecomendacion(6, "principiante")?.diasSugeridos).toBe(3);
    expect(avisoRecomendacion(6, "intermedio")?.diasSugeridos).toBe(4);
  });

  it("TST-F4-071 el día sugerido siempre cae dentro del rango, para cualquier nivel y días válidos", () => {
    for (const nivel of ["principiante", "intermedio", "avanzado"]) {
      const { min, max } = diasRecomendados(nivel);
      for (let d = DIAS_MIN; d <= DIAS_MAX; d++) {
        const a = avisoRecomendacion(d, nivel);
        if (a === null) continue;
        expect(a.diasSugeridos).toBeGreaterThanOrEqual(min);
        expect(a.diasSugeridos).toBeLessThanOrEqual(max);
        expect(a.texto).toContain(`Elegiste ${d} días`);
      }
    }
  });

  it("TST-F4-071 el aviso de principiante con 5 o 6 días sigue como estaba", () => {
    expect(avisoDias(5, "principiante")).not.toBeNull();
    expect(avisoDias(4, "principiante")).toBeNull();
  });
});

describe("tipos de rutina (DES-F4-02, REQ-F4-12, REQ-F4-13)", () => {
  it("TST-F4-028 con 3 días el recomendado es cuerpo completo y hay push/pull/piernas y torso/piernas/cuerpo completo; PPL tiene empuje, tirón y piernas", () => {
    // La spec dice nivel intermedio (D118): al principiante con 3 días ya no se le ofrece push/pull/piernas (TST-F4-101).
    const tipos = tiposPara(3, enGimnasio("intermedio"));
    expect(tipos.map((t) => t.id)).toEqual(["T3a", "T3b", "T3c"]);
    const ppl = armarSemana("T3b", perfilPlan(), []);
    expect(ppl.map((s) => s.dia)).toEqual(["PUSH_A", "PULL_A", "PIERNAS_A"]);
    const patrones = patronesDe(ids(ppl));
    for (const p of ["empuje", "tirón", "piernas"]) expect(patrones).toContain(p);
  });

  it("TST-F4-101 principiante con 3 días: cuerpo completo A, B y A y torso, piernas y cuerpo completo, sin push/pull/piernas", () => {
    expect(tiposPara(3, enGimnasio("principiante")).map((t) => t.id)).toEqual(["T3a", "T3c"]);
    // Los demás niveles siguen viendo los tres.
    expect(tiposPara(3, enGimnasio("intermedio")).map((t) => t.id)).toEqual(["T3a", "T3b", "T3c"]);
    expect(tiposPara(3, enGimnasio("avanzado")).map((t) => t.id)).toEqual(["T3a", "T3b", "T3c"]);
    // Con los demás días no cambia nada para el principiante.
    for (const d of [1, 2, 4, 5, 6])
      expect(tiposPara(d, enGimnasio("principiante")).map((t) => t.id)).toEqual(
        tiposPara(d, enGimnasio("intermedio")).map((t) => t.id),
      );
  });

  it("TST-F4-101 principiante con 6 días sigue viendo push/pull/piernas dos veces, con el aviso de empezar con menos días", () => {
    const tipos = tiposPara(6, enGimnasio("principiante"));
    expect(tipos.map((t) => t.id)).toEqual(["T6"]);
    expect(tipos[0]?.sesiones).toEqual(["PUSH_A", "PULL_A", "PIERNAS_A", "PUSH_B", "PULL_B", "PIERNAS_B"]);
    expect(avisoDias(6, "principiante")).not.toBeNull();
  });

  it("TST-F4-029 principiante con 6 días ve el aviso y, si confirma, queda con push/pull/piernas dos veces", () => {
    expect(avisoDias(6, "principiante")).not.toBeNull();
    expect(avisoDias(3, "principiante")).toBeNull();
    expect(avisoDias(6, "avanzado")).toBeNull();
    expect(armarSemana(tipoRecomendado(6, enGimnasio("intermedio")), perfilPlan(), []).map((s) => s.dia)).toEqual([
      "PUSH_A",
      "PULL_A",
      "PIERNAS_A",
      "PUSH_B",
      "PULL_B",
      "PIERNAS_B",
    ]);
  });

  it("TST-F4-030 con 6 días no se suma un séptimo y se explica el descanso; los selectores van de 1 a 6", () => {
    const r = puedeSumarDia(6);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/descanso/);
    expect(puedeSumarDia(5).ok).toBe(true);
    expect(tiposPara(7, enGimnasio("avanzado"))).toEqual([]);
    expect(() => tipoRecomendado(7, enGimnasio("intermedio"))).toThrow(/ARGFIT-F4-DIAS/);
  });

  it("TST-F4-032 avanzado con 3 días: cuerpo completo recomendado y push/pull/piernas para elegir", () => {
    const tipos = tiposPara(3, enGimnasio("avanzado"));
    expect(tipoRecomendado(3, enGimnasio("intermedio"))).toBe("T3a");
    expect(tipos[0]?.id).toBe("T3a");
    expect(tipos.map((t) => t.id)).toContain("T3b");
  });

  it("TST-F4-195 sin equipo, cuerpo completo todos los días, alternando A y B; con equipo, 5 y 6 días van con las divisiones de siempre", () => {
    const sin = { experiencia: "avanzado", lugar: "casa", equipo: ["sin equipo", "sin banco"] };
    expect([1, 2, 3, 4, 5, 6].map((d) => tiposPara(d, sin).map((t) => t.id))).toEqual([
      ["T1"],
      ["T2"],
      ["T3a"],
      ["T4b"],
      ["T5c"],
      ["T6b"],
    ]);
    expect(tipoPorId("T5c")?.sesiones).toEqual(["CC_A", "CC_B", "CC_A", "CC_B", "CC_A"]);
    expect(tipoPorId("T6b")?.sesiones).toEqual(["CC_A", "CC_B", "CC_A", "CC_B", "CC_A", "CC_B"]);
    expect(tiposPara(5, enGimnasio("avanzado")).map((t) => t.id)).toEqual(["T5a", "T5b"]);
    expect(tiposPara(6, { ...sin, equipo: ["bandas"] }).map((t) => t.id)).toEqual(["T6"]);
    expect(tipoRecomendado(4, sin)).toBe("T4b");
  });

  it("TST-F4-033 principiante con 3 días: cuerpo completo A, B y A, y no push/pull/piernas", () => {
    expect(tiposPara(3, enGimnasio("principiante"))[0]?.id).toBe("T3a");
    expect(tiposPara(3, enGimnasio("principiante")).map((t) => t.id)).not.toContain("T3b");
  });

  it("TST-F4-034 los días recomendados cambian con el nivel y no impiden otra elección", () => {
    expect(diasRecomendados("principiante")).toEqual({ min: 2, max: 3 });
    expect(diasRecomendados("intermedio")).toEqual({ min: 3, max: 4 });
    expect(diasRecomendados("avanzado")).toEqual({ min: 4, max: 6 });
    // Cualquier cantidad de 1 a 6 sigue teniendo tipos para elegir.
    for (let d = 1; d <= 6; d++) expect(tiposPara(d, enGimnasio("principiante")).length).toBeGreaterThan(0);
  });
});

describe("armarSesion con `orden` (DES-F4-08)", () => {
  const perfilLumbar = perfilPlan({ zonasSensibles: ["lumbar"] });
  const dias = Object.keys(DIAS) as IdDia[];
  const cargaAltaLumbar = BIBLIOTECA.find((e) => e.cargaAltaPara.includes("lumbar"));
  if (cargaAltaLumbar === undefined) throw new Error("falta un ejercicio de carga alta lumbar");
  const bloqueado = "EJ-026";

  it("TST-F4-093 sin `orden` o con el orden identidad, cada día sale idéntico", () => {
    for (const d of dias) {
      const sin = armarSesion(d, perfilLumbar, [bloqueado]);
      expect(armarSesion(d, perfilLumbar, [bloqueado], { orden: (c) => c })).toEqual(sin);
      expect(armarSesion(d, perfilLumbar, [bloqueado], { orden: (c) => [...c] })).toEqual(sin);
    }
  });

  it("TST-F4-096 un `orden` tramposo (mete un id de carga alta o bloqueado, repite o saca uno) se ignora y queda el orden de la tabla", () => {
    const trampas: ((c: readonly string[]) => readonly string[])[] = [
      (c) => [cargaAltaLumbar.id, ...c.slice(1)],
      (c) => [bloqueado, ...c.slice(1)],
      (c) => [cargaAltaLumbar.id, ...c],
      (c) => [...c.slice(1), bloqueado],
      (c) => (c.length > 1 ? [c[1] ?? "", c[1] ?? "", ...c.slice(2)] : c),
      (c) => c.slice(1),
      () => [],
      // Cambian en el lugar el arreglo que reciben y lo devuelven: no tienen que pasar por permutación.
      (c) => {
        (c as string[])[0] = cargaAltaLumbar.id;
        return c;
      },
      (c) => {
        (c as string[]).unshift(bloqueado);
        (c as string[]).pop();
        return c;
      },
      (c) => {
        if (c.length > 1) (c as string[])[1] = c[0] ?? "";
        return c;
      },
    ];
    for (const d of dias) {
      const sin = armarSesion(d, perfilLumbar, [bloqueado]);
      for (const orden of trampas) {
        const con = armarSesion(d, perfilLumbar, [bloqueado], { orden });
        expect(con).toEqual(sin);
        const idsDia = con.ejercicios.map((e) => e.ejercicioId);
        expect(idsDia).not.toContain(cargaAltaLumbar.id);
        expect(idsDia).not.toContain(bloqueado);
      }
    }
  });

  it("TST-F4-096 un `orden` que invierte los candidatos solo cambia la elección entre los que la persona puede hacer", () => {
    for (const d of dias) {
      const con = armarSesion(d, perfilLumbar, [bloqueado], { orden: (c) => [...c].reverse() });
      const idsDia = con.ejercicios.map((e) => e.ejercicioId);
      for (const id of idsDia) expect(proponible(ficha(id), perfilLumbar, [bloqueado])).toBe(true);
      expect(new Set(idsDia).size).toBe(idsDia.length);
      expect(con.omitidos).toEqual([]);
      expect(requisitosFaltantes(d, idsDia)).toEqual([]);
      // Perfil intermedio: 4 series en los principales y 3 en el resto (PAR-77, D118).
      for (const e of con.ejercicios) expect(e.series).toBe(e.repsMin === CLASES.P.repsMin ? 4 : 3);
    }
  });

  it("TST-F4-096 `orden` recibe solo candidatos que la persona puede hacer", () => {
    const vistos: string[] = [];
    for (const d of dias)
      armarSesion(d, perfilLumbar, [bloqueado], {
        orden: (c) => {
          vistos.push(...c);
          return c;
        },
      });
    expect(vistos.length).toBeGreaterThan(0);
    for (const id of vistos) expect(proponible(ficha(id), perfilLumbar, [bloqueado])).toBe(true);
  });
});

describe("orden de candidatos de la revisión de contenido (D112)", () => {
  it("TST-F4-001 un principiante de gimnasio aprende la sentadilla goblet antes que la prensa", () => {
    const s = armarSesion("CC_U", perfilPlan({ experiencia: "principiante" }), []);
    const ids = s.ejercicios.map((e) => e.ejercicioId);
    expect(ids).toContain("EJ-003");
    expect(ids).not.toContain("EJ-006");
  });

  it("TST-F4-001 en casa sin barra ni máquinas, el empuje horizontal propone flexiones antes que la banda", () => {
    const s = armarSesion("CC_U", perfilPlan({ experiencia: "principiante", lugar: "casa", equipo: ["bandas"] }), []);
    const ids = s.ejercicios.map((e) => e.ejercicioId);
    expect(ids).toContain("EJ-038");
    expect(ids).not.toContain("EJ-031");
  });
});

describe("descanso de los principales con barra (PAR-76, D111)", () => {
  const todas = () =>
    TIPOS.flatMap((t) =>
      (["principiante", "intermedio", "avanzado"] as const).flatMap((experiencia) =>
        MINUTOS_INVARIANTES.flatMap((minutosPorSesion) =>
          armarSemana(t.id, perfilPlan({ experiencia, minutosPorSesion }), []).map((s) => ({ s, minutosPorSesion })),
        ),
      ),
    );

  it("TST-F4-097 un principal con barra en un hueco principal descansa 150 s; el resto sigue con el descanso de su clase", () => {
    // En una sesión corta, 120 s (PAR-88, TST-F4-185).
    const ejercicios = todas()
      .filter((x) => x.minutosPorSesion >= 45)
      .flatMap((x) => x.s.ejercicios);
    const conBarra = ejercicios.filter(
      (e) => PRINCIPALES_CON_BARRA.has(e.ejercicioId) && e.repsMin === CLASES.P.repsMin,
    );
    expect(conBarra.length).toBeGreaterThan(0);
    for (const e of conBarra) expect(e.descansoSeg).toBe(DESCANSO_PRINCIPAL_CON_BARRA_SEG);
    expect(DESCANSO_PRINCIPAL_CON_BARRA_SEG).toBe(150);
    for (const e of ejercicios.filter((x) => !PRINCIPALES_CON_BARRA.has(x.ejercicioId))) {
      expect([CLASES.P.descansoSeg, CLASES.A.descansoSeg, CLASES.C.descansoSeg]).toContain(e.descansoSeg);
    }
    expect(descansoDe("EJ-003", "P")).toBe(CLASES.P.descansoSeg);
  });

  it("TST-F4-176 en un hueco accesorio, un ejercicio de PAR-76 descansa 120 s; el resto de los accesorios sigue en 60 s", () => {
    for (const id of PRINCIPALES_CON_BARRA) expect(descansoDe(id, "A"), id).toBe(120);
    expect(DESCANSO_ACCESORIO_CON_BARRA_SEG).toBe(120);
    expect(descansoDe("EJ-004", "A")).toBe(CLASES.A.descansoSeg);
    for (const { s } of todas())
      for (const e of s.ejercicios.filter((x) => PRINCIPALES_CON_BARRA.has(x.ejercicioId)))
        expect(e.descansoSeg, `${s.dia} ${e.ejercicioId}`).toBeGreaterThanOrEqual(120);
  });

  it("TST-F4-098 el descanso largo cuenta en los minutos: los opcionales entran solo si alcanzan y los obligatorios van siempre", () => {
    let conBarra = 0;
    for (const { s, minutosPorSesion } of todas()) {
      if (s.ejercicios.some((e) => e.descansoSeg === DESCANSO_PRINCIPAL_CON_BARRA_SEG)) conBarra++;
      const obligatorios = DIAS[s.dia].obligatorios.length;
      // Con opcionales, la sesión entra en los minutos contando el descanso real; sin ellos puede pasar (D22).
      if (s.ejercicios.length > obligatorios) expect(s.duracionSeg).toBeLessThanOrEqual(minutosPorSesion * 60);
      expect(s.ejercicios.length).toBeGreaterThanOrEqual(obligatorios - s.omitidos.length);
    }
    expect(conBarra).toBeGreaterThan(0);
  });
});

describe("la semana de cuerpo completo (REQ-F4-01, D156)", () => {
  const semana = (tipo: "T2" | "T3a", p: Partial<PerfilPlan> = {}) =>
    armarSemana(tipo, perfilPlan({ experiencia: "principiante", minutosPorSesion: 45, lugar: "gimnasio", ...p }), []);
  const ids = (s: ReturnType<typeof semana>) => s.flatMap((x) => x.ejercicios.map((e) => e.ejercicioId));

  it("TST-F4-171 la semana de cuerpo completo de 2 y de 3 días tiene pantorrillas y core, y las pantorrillas van de pie", () => {
    for (const tipo of ["T2", "T3a"] as const)
      for (const experiencia of ["principiante", "intermedio"] as const)
        for (const minutosPorSesion of [30, 45, 60]) {
          const x = ids(semana(tipo, { experiencia, minutosPorSesion }));
          const clave = `${tipo} ${experiencia} ${minutosPorSesion}`;
          expect(x, clave).toContain("EJ-012");
          expect(x, clave).not.toContain("EJ-013");
          expect(
            x.some((id) => ejercicioPorId(id)?.patron === "core"),
            clave,
          ).toBe(true);
        }
  });

  it("TST-F4-172 un principiante de gimnasio tiene el peso muerto rumano con mancuernas; con la zona lumbar declarada, el hip thrust", () => {
    expect(ids(semana("T3a"))).toContain("EJ-017");
    const conLumbar = ids(semana("T3a", { zonasSensibles: ["lumbar"] }));
    expect(conLumbar).not.toContain("EJ-017");
    expect(conLumbar).toContain("EJ-018");
  });

  it("TST-F4-173 un ejercicio de a un lado cuenta el tiempo de los dos lados, y uno en minutos, sus minutos", () => {
    const fila = (ejercicioId: string, repsMax = 10) => ({ ejercicioId, series: 3, repsMax, descansoSeg: 60 });
    const base = duracionSeg([], false);
    // Con barra suma además las 2 series de aproximación, de 45 s (D159).
    expect(duracionSeg([fila("EJ-001")], false) - base).toBe(3 * (45 + 60) + 90);
    expect(duracionSeg([fila("EJ-001")], false, false) - base).toBe(3 * (45 + 60));
    expect(duracionSeg([fila("EJ-008")], false) - base).toBe(3 * (90 + 60));
    expect(duracionSeg([{ ...fila("EJ-063", 1_200), series: 1 }], false) - base).toBe(1_200 + 60);
  });
});

describe("volumen según el nivel (PAR-77, REQ-F4-29, D118)", () => {
  const niveles = ["principiante", "intermedio", "avanzado"] as const;
  /** Cada sesión de cada tipo, nivel y minutos, con el perfil con que se armó. */
  const todas = (lugar: PerfilPlan["lugar"] = "gimnasio") =>
    TIPOS.flatMap((t) =>
      niveles.flatMap((experiencia) =>
        MINUTOS_INVARIANTES.flatMap((minutosPorSesion) => {
          const perfil = perfilPlan({ experiencia, minutosPorSesion, lugar });
          return armarSemana(t.id, perfil, []).map((s) => ({ s, perfil }));
        }),
      ),
    );
  // Los rangos de reps de cada clase son distintos: el de P identifica al hueco principal.
  const esPrincipal = (e: { repsMin: number }) => e.repsMin === CLASES.P.repsMin;

  it("TST-F4-099 seriesDe: 4 en los principales para intermedio y avanzado; 3 en accesorios, core y para el principiante", () => {
    expect(SERIES_PRINCIPAL_ENTRENADO).toBe(4);
    expect(SERIES_POR_DEFECTO).toBe(3);
    expect(seriesDe("P", "intermedio")).toBe(4);
    expect(seriesDe("P", "avanzado")).toBe(4);
    expect(seriesDe("P", "principiante")).toBe(3);
    for (const nivel of niveles) {
      expect(seriesDe("A", nivel)).toBe(3);
      expect(seriesDe("C", nivel)).toBe(3);
    }
    // Un nivel desconocido no suma volumen.
    expect(seriesDe("P", "")).toBe(3);
  });

  it("TST-F4-099 intermedio de gimnasio con 60 minutos, tipo recomendado: cada principal con 4 series y cada accesorio y core con 3", () => {
    const perfil = perfilPlan({ experiencia: "intermedio", minutosPorSesion: 60 });
    for (let dias = 1; dias <= 6; dias++) {
      const semana = armarSemana(tipoRecomendado(dias, enGimnasio("intermedio")), perfil, []);
      const ejercicios = semana.flatMap((s) => s.ejercicios);
      expect(ejercicios.some(esPrincipal)).toBe(true);
      expect(ejercicios.some((e) => !esPrincipal(e))).toBe(true);
      for (const e of ejercicios) expect(e.series).toBe(esPrincipal(e) ? 4 : 3);
    }
  });

  it("TST-F4-099 en todos los tipos, lugares y minutos, intermedio y avanzado llevan 4 series solo en los principales, y la duración las cuenta", () => {
    for (const lugar of ["gimnasio", "casa"] as const)
      for (const { s, perfil } of todas(lugar)) {
        if (perfil.experiencia === "principiante") continue;
        // En una sesión corta, 2 o 3 (PAR-88, TST-F4-185).
        const corta = perfil.minutosPorSesion < 45;
        for (const e of s.ejercicios) expect(corta ? [2, 3] : [esPrincipal(e) ? 4 : 3]).toContain(e.series);
        expect(s.duracionSeg).toBe(duracionSeg(s.ejercicios, s.conCierre));
      }
  });

  it("TST-F4-100 principiante de gimnasio, en cualquier tipo: todos los ejercicios con 3 series, o 2 si la sesión es corta", () => {
    let n = 0;
    for (const { s, perfil } of todas()) {
      if (perfil.experiencia !== "principiante") continue;
      for (const e of s.ejercicios) {
        expect(perfil.minutosPorSesion < 45 ? [2, 3] : [3]).toContain(e.series);
        n++;
      }
    }
    expect(n).toBeGreaterThan(0);
  });

  it("TST-F4-100 intermedio con 60 minutos: obligatorios completos y un opcional que no entra con 4 series en los principales queda afuera", () => {
    let afueraPorLasSeries = 0;
    for (const { s, perfil } of todas()) {
      if (perfil.experiencia !== "intermedio" || perfil.minutosPorSesion !== 60) continue;
      const limite = perfil.minutosPorSesion * 60;
      const plantilla = DIAS[s.dia];
      const nObligatorios = plantilla.obligatorios.length - s.omitidos.length;
      expect(s.omitidos).toEqual([]);
      // Obligatorios: todos, con sus series completas, aunque pasen los minutos (D22).
      s.ejercicios.slice(0, nObligatorios).forEach((e, i) => {
        const clase = plantilla.obligatorios[i]?.clase ?? "A";
        expect(e.series).toBe(seriesDe(clase, perfil.experiencia));
      });
      // Opcionales: se repite el recorrido; uno que no está es porque con sus series ya no entraba.
      const opcionales = s.ejercicios.slice(nObligatorios);
      const usados = new Set(s.ejercicios.slice(0, nObligatorios).map((e) => e.ejercicioId));
      let k = 0;
      for (const o of plantilla.opcionales) {
        const id = HUECOS[o.hueco].candidatos.find((c) => proponible(ficha(c), perfil, []) && !usados.has(c));
        if (id === undefined) continue;
        if (opcionales[k]?.ejercicioId === id) {
          usados.add(id);
          k++;
          continue;
        }
        const con = [
          ...s.ejercicios,
          { ejercicioId: id, series: seriesDe(o.clase, perfil.experiencia), descansoSeg: descansoDe(id, o.clase) },
        ];
        expect(duracionSeg(con, s.conCierre)).toBeGreaterThan(limite);
        // ¿Con 3 series en todo habría entrado? Entonces quedó afuera por las series de más.
        const con3 = con.map((e) => ({ ...e, series: SERIES_POR_DEFECTO }));
        if (duracionSeg(con3, s.conCierre) <= limite) afueraPorLasSeries++;
      }
      expect(k).toBe(opcionales.length);
      if (opcionales.length > 0) expect(s.duracionSeg).toBeLessThanOrEqual(limite);
    }
    expect(afueraPorLasSeries).toBeGreaterThan(0);
  });
});

describe("minutos a medida en el armado (REQ-F1-22, DES-F1-08)", () => {
  const niveles = ["principiante", "intermedio", "avanzado"] as const;
  /** Perfiles que recorre la verificación: lugar, equipo, nivel y zonas; los minutos se cambian aparte. */
  const perfiles: PerfilPlan[] = [];
  for (const experiencia of niveles)
    for (const base of [
      { lugar: "gimnasio" as const, equipo: [] },
      { lugar: "casa" as const, equipo: ["mancuernas"] },
      { lugar: "casa" as const, equipo: ["mancuernas", "bandas", "barra de dominadas"] },
    ])
      for (const zonasSensibles of [["ninguna"], ["lumbar", "hombro"], ["rodilla"]])
        perfiles.push(perfilPlan({ ...base, experiencia, zonasSensibles }));
  const dias = Object.keys(DIAS) as IdDia[];

  it("TST-F1-096 con 20, 60, 90, 120 y 180 minutos los obligatorios son los mismos, y desde 60 también sus series; los de más son opcionales del día y proponibles", () => {
    const MINUTOS = [20, 60, 90, 120, 180] as const;
    let sumaron = 0;
    for (const perfil of perfiles)
      for (const dia of dias) {
        const plantilla = DIAS[dia];
        const sesiones = MINUTOS.map((minutosPorSesion) => armarSesion(dia, { ...perfil, minutosPorSesion }, []));
        const deOpcionales = new Set(plantilla.opcionales.flatMap((o) => HUECOS[o.hueco].candidatos));
        const base = sesiones[0];
        if (base === undefined) throw new Error("sin sesión");
        const nObligatorios = plantilla.obligatorios.length - base.omitidos.length;
        const obligatorios = (s: SesionPlanTest) => s.ejercicios.slice(0, nObligatorios);
        for (const [i, s] of sesiones.entries()) {
          // Los obligatorios son los mismos con cualquier minuto y, desde 45, también sus series, reps y descanso (D22).
          const con60 = sesiones[MINUTOS.indexOf(60)];
          if (con60 === undefined) throw new Error("sin sesión de 60");
          expect(obligatorios(s).map((e) => e.ejercicioId)).toEqual(obligatorios(base).map((e) => e.ejercicioId));
          if (MINUTOS[i] !== 20) expect(obligatorios(s)).toEqual(obligatorios(con60));
          expect(s.omitidos).toEqual(base.omitidos);
          // Lo de más sale solo de los opcionales de la plantilla del día, y todo pasa los filtros.
          for (const e of s.ejercicios.slice(nObligatorios)) expect(deOpcionales.has(e.ejercicioId)).toBe(true);
          for (const e of s.ejercicios) expect(proponible(ficha(e.ejercicioId), perfil, [])).toBe(true);
          // Con menos minutos nunca hay más ejercicios que con más.
          const anterior = sesiones[i - 1];
          if (anterior !== undefined) expect(s.ejercicios.length).toBeGreaterThanOrEqual(anterior.ejercicios.length);
          // Y lo que entra con menos minutos sigue estando con más (inclusión, no solo la cuenta).
          if (anterior !== undefined) {
            const ahora = s.ejercicios.map((e) => e.ejercicioId);
            for (const e of anterior.ejercicios) expect(ahora).toContain(e.ejercicioId);
          }
        }
        const con60 = sesiones[MINUTOS.indexOf(60)];
        const con120 = sesiones[MINUTOS.indexOf(120)];
        if (con60 !== undefined && con120 !== undefined && con120.ejercicios.length > con60.ejercicios.length)
          sumaron++;
      }
    // La verificación no es vacía: con 120 minutos alguna sesión suma opcionales respecto de 60.
    expect(sumaron).toBeGreaterThan(0);
  });

  it("TST-F1-096 con ejercicios pausados por dolor, ninguno aparece con ningún minuto, y lo de menos minutos está en lo de más", () => {
    const MINUTOS = [20, 60, 90, 120, 180] as const;
    let conBloqueados = 0;
    for (const perfil of perfiles)
      for (const dia of dias) {
        // Ids reales de esa sesión: el primer obligatorio y el último ejercicio que entra con 180 minutos.
        const libre = armarSesion(dia, { ...perfil, minutosPorSesion: 180 }, []).ejercicios.map((e) => e.ejercicioId);
        const bloqueados = [...new Set([libre[0], libre[libre.length - 1]].filter((x) => x !== undefined))];
        if (bloqueados.length === 0) continue;
        conBloqueados++;
        const sesiones = MINUTOS.map((minutosPorSesion) =>
          armarSesion(dia, { ...perfil, minutosPorSesion }, bloqueados),
        );
        for (const [i, s] of sesiones.entries()) {
          const enSesion = s.ejercicios.map((e) => e.ejercicioId);
          for (const b of bloqueados) expect(enSesion).not.toContain(b);
          for (const e of s.ejercicios) expect(proponible(ficha(e.ejercicioId), perfil, bloqueados)).toBe(true);
          // Inclusión real: cada ejercicio de la sesión con menos minutos está en la de más minutos.
          const mas = sesiones[i + 1];
          if (mas !== undefined) {
            const deMas = mas.ejercicios.map((e) => e.ejercicioId);
            for (const id of enSesion) expect(deMas).toContain(id);
          }
        }
      }
    expect(conBloqueados).toBeGreaterThan(0);
  });
});

type SesionPlanTest = ReturnType<typeof armarSesion>;
