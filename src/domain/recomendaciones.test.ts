// REQ-F4-08 · REQ-F4-13 · REQ-F3-08 · TST-F4-018 · TST-F4-019 · TST-F4-020 · TST-F4-034 · TASK-F4-04 · REQ-F4-29 · TST-F4-100 · TST-F4-187 · TASK-F4-38 · TASK-F4-20
import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { type IdTipo, TIPOS } from "../catalogo/plantillas";
import { armarSemana } from "./plan";
import { CONFIRMACION_MANTENER, esModoEstricto } from "./progresion/zonas";
import {
  aceptar,
  type PerfilRecomendaciones,
  quitarBloqueados,
  type RutinaActual,
  recomendaciones,
  seriesMasRepetidas,
} from "./recomendaciones";
import { marcasDeRutina } from "./rutinaPropia";
import type { Confirmacion } from "./tipos";

const perfil = (p: Partial<PerfilRecomendaciones> = {}): PerfilRecomendaciones => ({
  lugar: "gimnasio",
  equipo: [],
  experiencia: "intermedio",
  minutosPorSesion: 60,
  zonasSensibles: ["ninguna"],
  diasPorSemana: 3,
  ...p,
});
const plantilla = (tipo: IdTipo, p: PerfilRecomendaciones): RutinaActual => ({
  origen: "plantilla",
  tipo,
  dias: armarSemana(tipo, p, []).map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
});
const ids = (r: RutinaActual) => r.dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId));

describe("recomendaciones (DES-F4-06)", () => {
  it("TST-F4-018 al sumar la zona hombro, propone cambiar el press banca con barra por el de mancuernas agarre neutro y, al aceptar, la rutina cambia", () => {
    const antes = perfil();
    const rutina = plantilla("T3a", antes);
    expect(ids(rutina)).toContain("EJ-025");
    const despues = perfil({ zonasSensibles: ["hombro"] });
    const props = recomendaciones(despues, rutina, [], []);
    const cambio = props.find((p) => p.tipo === "cambiar-ejercicio" && p.de === "EJ-025");
    expect(cambio).toBeDefined();
    if (cambio?.tipo !== "cambiar-ejercicio") return;
    expect(cambio.a).toBe("EJ-026");
    expect(cambio.motivo).toBe("carga-alta");
    // Es una propuesta: la rutina no cambió sola.
    expect(ids(rutina)).toContain("EJ-025");
    // El press banca está en las dos sesiones A: son dos propuestas, que se aceptan una por una.
    const delPress = props.filter((p) => p.tipo === "cambiar-ejercicio" && p.de === "EJ-025");
    expect(delPress).toHaveLength(2);
    const unaSola = aceptar(rutina, cambio, despues, []);
    expect(ids(unaSola).filter((id) => id === "EJ-025")).toHaveLength(1);
    const nueva = delPress.reduce((r, p) => aceptar(r, p, despues, []), rutina);
    expect(ids(nueva)).not.toContain("EJ-025");
    expect(ids(nueva)).toContain("EJ-026");
    // Ningún cambio por zona repite el mismo lugar dos veces.
    const lugares = props.flatMap((p) => (p.tipo === "cambiar-ejercicio" ? [`${p.dia}:${p.posicion}`] : []));
    expect(new Set(lugares).size).toBe(lugares.length);
  });

  it("TST-F4-019 al rechazar la propuesta con la decisión de mantener, el press banca sigue marcado, con topes estrictos y no se vuelve a proponer", () => {
    const despues = perfil({ zonasSensibles: ["hombro"] });
    const rutina = plantilla("T3a", perfil());
    const mantener: Pick<Confirmacion, "tipo" | "ejercicioId" | "zona" | "fecha">[] = [
      { tipo: CONFIRMACION_MANTENER, ejercicioId: "EJ-025", zona: "hombro", fecha: 1 },
    ];
    const props = recomendaciones(despues, rutina, [], [], mantener);
    expect(props.some((p) => p.tipo === "cambiar-ejercicio" && p.de === "EJ-025")).toBe(false);
    expect(ids(rutina)).toContain("EJ-025");
    const marca = marcasDeRutina(rutina.dias, despues, mantener, []).find((m) => m.ejercicioId === "EJ-025");
    expect(marca?.zonas).toContain("hombro");
    expect(marca?.pedirConfirmacion).toBe(false);
    const ficha = ejercicioPorId("EJ-025");
    if (ficha === undefined) throw new Error("falta EJ-025");
    const estricto = esModoEstricto(
      { id: ficha.id, cargaAltaPara: ficha.cargaAltaPara },
      { zonasDeclaradas: ["hombro"], modoPrudente: false, desbloqueos: [] },
      Date.UTC(2026, 11, 2),
    );
    expect(estricto.estricto).toBe(true);
  });

  it("TST-F4-020 al pasar de 3 a 2 días propone cuerpo completo A y B y la rutina actual no cambia hasta aceptar", () => {
    const p2 = perfil({ diasPorSemana: 2 });
    const rutina = plantilla("T3a", perfil());
    const antes = JSON.stringify(rutina);
    const props = recomendaciones(p2, rutina, [], []);
    const tipo = props.find((p) => p.tipo === "cambiar-tipo");
    expect(tipo).toMatchObject({ de: "T3a", a: "T2" });
    expect(JSON.stringify(rutina)).toBe(antes);
    if (tipo === undefined) return;
    const nueva = aceptar(rutina, tipo, p2, []);
    expect(nueva.dias.map((d) => d.nombre)).toEqual(["Cuerpo completo A", "Cuerpo completo B"]);
  });

  it("TST-F4-034 al pasar de principiante a intermedio ve propuestas nuevas y su rutina no cambia hasta que las acepta", () => {
    const principiante = perfil({ experiencia: "principiante" });
    const rutina = plantilla("T3a", principiante);
    expect(recomendaciones(principiante, rutina, [], [])).toEqual([]);
    const intermedio = perfil({ experiencia: "intermedio" });
    const antes = JSON.stringify(rutina);
    const props = recomendaciones(intermedio, rutina, [], []);
    expect(props.length).toBeGreaterThan(0);
    expect(props.every((p) => p.tipo === "cambiar-ejercicio")).toBe(true);
    expect(JSON.stringify(rutina)).toBe(antes);
  });

  it("TST-F4-018 una rutina propia con ejercicios que no se pueden hacer en casa propone la alternativa y los patrones que faltan", () => {
    const casa = perfil({ lugar: "casa", equipo: ["mancuernas"] });
    const rutina: RutinaActual = {
      origen: "propia",
      tipo: null,
      dias: [
        {
          nombre: "A",
          ejercicios: [{ ejercicioId: "EJ-025", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 }],
        },
      ],
    };
    const props = recomendaciones(casa, rutina, [], []);
    const cambio = props.find((p) => p.tipo === "cambiar-ejercicio");
    expect(cambio).toMatchObject({ de: "EJ-025", motivo: "equipo" });
    expect(props.some((p) => p.tipo === "sumar-patron" && p.patron === "tirón")).toBe(true);
    for (const p of props) if (p.tipo === "sumar-patron") expect(p.sugerencias.length).toBeLessThanOrEqual(3);
  });

  it("TST-F4-018 solo un bloqueo por dolor cambia la rutina sin aceptación; recalcular es rápido", () => {
    const rutina = plantilla("T3a", perfil());
    const sin = quitarBloqueados(rutina.dias, ["EJ-025"]);
    expect(sin.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId))).not.toContain("EJ-025");
    expect(ids(rutina)).toContain("EJ-025");
    const t0 = performance.now();
    recomendaciones(perfil({ zonasSensibles: ["lumbar", "hombro"] }), rutina, [], ["EJ-025"]);
    expect(performance.now() - t0).toBeLessThan(1000);
  });

  it("TST-F4-018 un test nuevo propone cambiar el calentamiento y rechazarlo lo deja como está", () => {
    const rutina = plantilla("T3a", perfil());
    const test = (id: string, fecha: number, zonaBaja: string) => ({
      id,
      tipo: "movilidad",
      fecha,
      completo: true,
      pesoCorporal: null,
      valores: Object.fromEntries(
        ["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"].flatMap((z) => [
          [`${z}_izquierdo`, z === zonaBaja ? 0 : 3],
          [`${z}_derecho`, z === zonaBaja ? 0 : 3],
        ]),
      ),
    });
    const primero = test("t1", 1_000, "cadera");
    const segundo = test("t2", 2_000, "hombros");
    expect(recomendaciones(perfil(), rutina, [primero], [])).toEqual([]);
    const props = recomendaciones(perfil(), rutina, [primero, segundo], []);
    const c = props.find((p) => p.tipo === "calentamiento");
    expect(c).toBeDefined();
    if (c?.tipo !== "calentamiento") return;
    expect(c.a).toContain("hombros");
    const rechazada = [{ tipo: "calentamiento-rechazado", ejercicioId: "", zona: c.a.join("|"), fecha: 3_000 }];
    expect(
      recomendaciones(perfil(), rutina, [primero, segundo], [], rechazada).some((p) => p.tipo === "calentamiento"),
    ).toBe(false);
  });

  it("TST-F4-018 aceptar un cambio con un ejercicio bloqueado antes en el día lo aplica al ejercicio correcto, no a otro por posición", () => {
    const p = perfil({ zonasSensibles: ["lumbar"] });
    const base = { series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 };
    const rutina: RutinaActual = {
      origen: "propia",
      tipo: null,
      dias: [
        {
          nombre: "A",
          ejercicios: ["EJ-025", "EJ-001", "EJ-039"].map((ejercicioId) => ({ ...base, ejercicioId })),
        },
      ],
    };
    const props = recomendaciones(p, rutina, [], ["EJ-025"]);
    const cambio = props.find((x) => x.tipo === "cambiar-ejercicio" && x.de === "EJ-001");
    expect(cambio?.tipo).toBe("cambiar-ejercicio");
    if (cambio?.tipo !== "cambiar-ejercicio") return;
    const nueva = aceptar(rutina, cambio, p, ["EJ-025"]);
    expect(ids(nueva)).toEqual(["EJ-025", cambio.a, "EJ-039"]);
    // Nunca toca a un ejercicio distinto del que dice la propuesta.
    expect(ids(nueva).filter((id) => id !== cambio.a)).toEqual(["EJ-025", "EJ-039"]);
  });
});

describe("recomendaciones y el volumen según el nivel (REQ-F4-29, D118)", () => {
  // Una rutina guardada antes de PAR-77 tiene 3 series en los principales; las de ahora, las del nivel. Ninguna de las
  // dos recibe propuestas por las series: las guardadas no cambian ni se recomienda cambiarlas.
  it("TST-F4-100 una plantilla guardada con 3 o con 4 series en los principales no recibe propuestas de ejercicios por el volumen", () => {
    let vistas = 0;
    for (const t of TIPOS)
      for (const lugar of ["gimnasio", "casa"] as const)
        for (const equipo of [[], ["mancuernas"], ["mancuernas", "bandas", "banco"]])
          for (const experiencia of ["intermedio", "avanzado"])
            for (const minutosPorSesion of [30, 45, 60])
              for (const seriesPrincipal of [3, undefined]) {
                const p = perfil({ lugar, equipo, experiencia, minutosPorSesion, diasPorSemana: t.dias });
                const semana = armarSemana(t.id, p, [], seriesPrincipal === undefined ? {} : { seriesPrincipal });
                const rutina: RutinaActual = {
                  origen: "plantilla",
                  tipo: t.id,
                  dias: semana.map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios })),
                };
                const cambios = recomendaciones(p, rutina, [], []).filter((x) => x.tipo !== "calentamiento");
                expect(cambios).toEqual([]);
                vistas++;
              }
    expect(vistas).toBeGreaterThan(0);
  });

  // D159: contar las series de aproximación y acortar las sesiones de menos de 45 minutos tampoco propone cambios.
  it("TST-F4-187 una plantilla recién armada, o una de antes de PAR-88, no recibe propuestas de cambiar ejercicios", () => {
    let distintas = 0;
    for (const t of TIPOS)
      for (const donde of [
        { lugar: "gimnasio", equipo: [] },
        { lugar: "casa", equipo: ["mancuernas", "bandas"] },
      ])
        for (const experiencia of ["principiante", "intermedio"])
          for (const minutosPorSesion of [20, 30, 45, 50, 60, 75])
            for (const objetivo of ["equilibrado", "fuerza", "hipertrofia", "perder grasa", "movilidad y postura"]) {
              const p = perfil({ ...donde, experiencia, minutosPorSesion, objetivo, diasPorSemana: t.dias });
              const deAntes = armarSemana(t.id, { ...p, sinAproximacion: true }, [], {
                seriesPrincipal: experiencia === "principiante" ? 3 : 4,
              });
              const nueva = armarSemana(t.id, p, []);
              if (JSON.stringify(deAntes) !== JSON.stringify(nueva)) distintas++;
              for (const semana of objetivo === "equilibrado" ? [nueva, deAntes] : [nueva]) {
                const dias = semana.map((s) => ({ nombre: s.nombre, ejercicios: s.ejercicios }));
                const rutina: RutinaActual = { origen: "plantilla", tipo: t.id, dias, objetivo };
                for (const sinAproximacion of [false, true]) {
                  const cambios = recomendaciones({ ...p, sinAproximacion }, rutina, [], []);
                  expect(cambios.filter((x) => x.tipo !== "calentamiento")).toEqual([]);
                }
              }
            }
    expect(distintas).toBeGreaterThan(0);
  });

  it("TST-F4-100 `seriesPrincipal` solo cambia las series de los principales y se ignora si no es un entero positivo", () => {
    const p = perfil({ minutosPorSesion: 90 });
    const con3 = armarSemana("T3a", p, [], { seriesPrincipal: 3 }).flatMap((s) => s.ejercicios);
    for (const e of con3) expect(e.series).toBe(3);
    for (const malo of [0, -1, 2.5, Number.NaN]) {
      const sem = armarSemana("T3a", p, [], { seriesPrincipal: malo }).flatMap((s) => s.ejercicios);
      expect(sem).toEqual(armarSemana("T3a", p, []).flatMap((s) => s.ejercicios));
    }
  });
});

describe("series de la rutina guardada para comparar (D118)", () => {
  it("TST-F4-100 toma las series más repetidas de las filas principales y, sin filas, 3", () => {
    expect(seriesMasRepetidas([])).toBe(3);
    expect(seriesMasRepetidas([{ series: 5 }, { series: 4 }, { series: 4 }])).toBe(4);
    expect(seriesMasRepetidas([{ series: 3 }, { series: 4 }])).toBe(3);
  });
});
