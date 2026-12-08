// REQ-F4-01 · REQ-F4-02 · REQ-F4-12 · REQ-F4-13 · TST-F4-001 · TST-F4-002 · TST-F4-036 · TST-F4-003 · TST-F4-004 · TST-F4-028 · TST-F4-029 · TST-F4-030 · TST-F4-031 · TST-F4-032 · TST-F4-033 · TST-F4-034 · TASK-F4-01 · REQ-F4-27 · TST-F4-093 · TST-F4-096 · TASK-F4-17 · REQ-F4-28 · TST-F4-097 · TST-F4-098 · TASK-F4-18 · TASK-F4-19
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import {
  CLASES,
  DESCANSO_PRINCIPAL_CON_BARRA_SEG,
  DIAS,
  descansoDe,
  type IdDia,
  PRINCIPALES_CON_BARRA,
  TIPOS,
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
  minutosDe,
  type PerfilPlan,
  patronesDe,
  patronesQueFaltan,
  proponible,
  puedeSumarDia,
  requisitosFaltantes,
  tipoRecomendado,
  tiposPara,
} from "./plan";

const perfilPlan = (p: Partial<PerfilPlan> = {}): PerfilPlan => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 45,
  zonasSensibles: ["ninguna"],
  ...p,
});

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
    const tipo = tipoRecomendado(3, perfil.experiencia);
    expect(tipo).toBe("T3a");
    const semana = armarSemana(tipo, perfil, []);
    expect(semana.map((s) => s.dia)).toEqual(["CC_A", "CC_B", "CC_A"]);
    for (const s of semana) expect(s.duracionSeg).toBeLessThanOrEqual(45 * 60);
  });

  it("TST-F4-002 casa con mancuernas, 4 días y 30 minutos: ninguna sesión pasa 30 min y nada pide barra, máquina ni polea", () => {
    const perfil = perfilPlan({ lugar: "casa", equipo: ["mancuernas"], minutosPorSesion: 30 });
    const semana = armarSemana(tipoRecomendado(4, perfil.experiencia), perfil, []);
    for (const s of semana) {
      // Los obligatorios van completos aunque pasen: acá sí entran en 30 minutos con los de torso y piernas.
      const soloObligatorios = armarSesion(s.dia, perfil, [], { minutos: 0 });
      expect(s.duracionSeg).toBeLessThanOrEqual(Math.max(30 * 60, soloObligatorios.duracionSeg));
    }
    for (const id of ids(semana)) expect(["barra", "máquina", "polea"]).not.toContain(ficha(id).equipo);
  });

  it("TST-F4-036 gimnasio, 1 día, 30 minutos, principiante: 5 patrones con 3 series y más de 30 min estimados sin recortar series", () => {
    const perfil = perfilPlan({ experiencia: "principiante", minutosPorSesion: 30 });
    const [sesion] = armarSemana("T1", perfil, []);
    if (sesion === undefined) throw new Error("sin sesión");
    expect(patronesQueFaltan(sesion.ejercicios.map((e) => e.ejercicioId))).toEqual([]);
    for (const e of sesion.ejercicios) expect(e.series).toBe(3);
    expect(sesion.duracionSeg).toBeGreaterThan(30 * 60);
    expect(minutosDe(sesion.duracionSeg)).toBeGreaterThan(30);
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
    const tipos = tiposPara(3, "principiante");
    expect(tipos.map((t) => t.id)).toEqual(["T3a", "T3b", "T3c"]);
    const ppl = armarSemana("T3b", perfilPlan(), []);
    expect(ppl.map((s) => s.dia)).toEqual(["PUSH_A", "PULL_A", "PIERNAS_A"]);
    const patrones = patronesDe(ids(ppl));
    for (const p of ["empuje", "tirón", "piernas"]) expect(patrones).toContain(p);
  });

  it("TST-F4-029 principiante con 6 días ve el aviso y, si confirma, queda con push/pull/piernas dos veces", () => {
    expect(avisoDias(6, "principiante")).not.toBeNull();
    expect(avisoDias(3, "principiante")).toBeNull();
    expect(avisoDias(6, "avanzado")).toBeNull();
    expect(armarSemana(tipoRecomendado(6, "principiante"), perfilPlan(), []).map((s) => s.dia)).toEqual([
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
    expect(tiposPara(7, "avanzado")).toEqual([]);
    expect(() => tipoRecomendado(7, "avanzado")).toThrow(/ARGFIT-F4-DIAS/);
  });

  it("TST-F4-032 avanzado con 3 días: push/pull/piernas recomendado", () => {
    expect(tipoRecomendado(3, "avanzado")).toBe("T3b");
  });

  it("TST-F4-033 principiante con 3 días: cuerpo completo A, B y A, y no push/pull/piernas", () => {
    expect(tipoRecomendado(3, "principiante")).toBe("T3a");
    expect(tipoRecomendado(3, "intermedio")).toBe("T3a");
  });

  it("TST-F4-034 los días recomendados cambian con el nivel y no impiden otra elección", () => {
    expect(diasRecomendados("principiante")).toEqual({ min: 2, max: 3 });
    expect(diasRecomendados("intermedio")).toEqual({ min: 3, max: 4 });
    expect(diasRecomendados("avanzado")).toEqual({ min: 4, max: 6 });
    // Cualquier cantidad de 1 a 6 sigue teniendo tipos para elegir.
    for (let d = 1; d <= 6; d++) expect(tiposPara(d, "principiante").length).toBeGreaterThan(0);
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
      for (const e of con.ejercicios) expect(e.series).toBe(3);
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
        [30, 45, 60].flatMap((minutosPorSesion) =>
          armarSemana(t.id, perfilPlan({ experiencia, minutosPorSesion }), []).map((s) => ({ s, minutosPorSesion })),
        ),
      ),
    );

  it("TST-F4-097 un principal con barra en un hueco principal descansa 150 s; el resto sigue con el descanso de su clase", () => {
    const ejercicios = todas().flatMap((x) => x.s.ejercicios);
    const conBarra = ejercicios.filter(
      (e) => PRINCIPALES_CON_BARRA.has(e.ejercicioId) && e.repsMin === CLASES.P.repsMin,
    );
    expect(conBarra.length).toBeGreaterThan(0);
    for (const e of conBarra) expect(e.descansoSeg).toBe(DESCANSO_PRINCIPAL_CON_BARRA_SEG);
    expect(DESCANSO_PRINCIPAL_CON_BARRA_SEG).toBe(150);
    for (const e of ejercicios.filter((x) => !PRINCIPALES_CON_BARRA.has(x.ejercicioId))) {
      expect([CLASES.P.descansoSeg, CLASES.A.descansoSeg, CLASES.C.descansoSeg]).toContain(e.descansoSeg);
    }
    // Un principal con barra en un hueco de accesorio conserva el descanso de accesorio.
    expect(descansoDe("EJ-001", "A")).toBe(CLASES.A.descansoSeg);
    expect(descansoDe("EJ-003", "P")).toBe(CLASES.P.descansoSeg);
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
