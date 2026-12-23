// REQ-F4-08 · TST-F4-197 · TST-F4-198 · TASK-F4-41 · DES-F4-06
import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "../catalogo/biblioteca";
import { HUECOS, SUMADOS_D164 } from "../catalogo/plantillas";
import { armarSemana, tiposPara } from "./plan";
import { armadaConDe } from "./puedeEntrenar";
import { type PerfilRecomendaciones, type RutinaActual, recomendaciones } from "./recomendaciones";

const NIVELES = ["principiante", "intermedio", "avanzado"];
const DIAS = [1, 2, 3, 4, 5, 6];
const GIMNASIO = { lugar: "gimnasio", equipo: [] };
const casa = (...equipo: string[]) => ({ lugar: "casa", equipo });

function perfiles(donde: Pick<PerfilRecomendaciones, "lugar" | "equipo">): PerfilRecomendaciones[] {
  return NIVELES.flatMap((experiencia) =>
    DIAS.flatMap((diasPorSemana) =>
      [30, 45, 60].map((minutosPorSesion) => ({
        ...donde,
        experiencia,
        diasPorSemana,
        minutosPorSesion,
        objetivo: "equilibrado",
        zonasSensibles: ["ninguna"],
        trabajoSentado: false,
      })),
    ),
  );
}

/** Todas las plantillas de ese perfil: como se guardaban antes de sumar los ejercicios de D164, o como se guardan hoy. */
function guardadas(perfil: PerfilRecomendaciones, antes: boolean): RutinaActual[] {
  return tiposPara(perfil.diasPorSemana, perfil).map(({ id }) => ({
    origen: "plantilla",
    tipo: id,
    dias: armarSemana(id, perfil, antes ? SUMADOS_D164 : []).map(({ nombre, ejercicios }) => ({ nombre, ejercicios })),
    objetivo: "equilibrado",
    ...(antes ? {} : { armadaCon: armadaConDe(perfil) }),
  }));
}

const cambios = (perfil: PerfilRecomendaciones, rutina: RutinaActual) =>
  recomendaciones(perfil, rutina, [], []).flatMap((p) => (p.tipo === "cambiar-ejercicio" ? [p] : []));

const EQUIPOS = [
  { nombre: "gimnasio", donde: GIMNASIO },
  { nombre: "solo mancuernas", donde: casa("mancuernas") },
  { nombre: "mancuernas sin banco", donde: casa("mancuernas", "sin banco") },
  { nombre: "solo bandas", donde: casa("bandas") },
  { nombre: "solo barra de dominadas", donde: casa("barra de dominadas") },
  { nombre: "bandas y barra de dominadas", donde: casa("bandas", "barra de dominadas") },
  { nombre: "máquina multiuso", donde: casa("máquina multiuso") },
];

describe("una rutina guardada con el mismo perfil (REQ-F4-08, D165)", () => {
  it.each(EQUIPOS)("TST-F4-197 con $nombre no recibe cambios por los ejercicios que se sumaron", ({ donde }) => {
    for (const perfil of perfiles(donde))
      for (const antes of [true, false])
        for (const rutina of guardadas(perfil, antes))
          expect({ perfil, tipo: rutina.tipo, antes, cambios: cambios(perfil, rutina) }).toMatchObject({ cambios: [] });
  });

  it("TST-F4-197 sin equipo tampoco", () => {
    for (const perfil of perfiles(casa("sin equipo")))
      for (const rutina of guardadas(perfil, false)) expect(cambios(perfil, rutina)).toEqual([]);
  });
});

describe("un cambio de a uno sirve para lo mismo (REQ-F4-08, D165)", () => {
  it("TST-F4-198 al cambiar de equipo, el que se ofrece trabaja lo mismo que el que reemplaza", () => {
    const huecosDe = (id: string) => Object.values(HUECOS).filter((h) => h.candidatos.includes(id));
    let vistos = 0;
    for (const de of EQUIPOS)
      for (const a of EQUIPOS)
        for (const perfil of perfiles(de.donde).filter((p) => p.minutosPorSesion === 45))
          for (const rutina of guardadas(perfil, true))
            for (const p of cambios({ ...perfil, ...a.donde }, rutina)) {
              vistos++;
              const mismoHueco = huecosDe(p.de).some((h) => h.candidatos.includes(p.a));
              const mismoPatron = ejercicioPorId(p.de)?.patron === ejercicioPorId(p.a)?.patron;
              expect(`${p.de} por ${p.a}: ${mismoHueco || mismoPatron}`).toBe(`${p.de} por ${p.a}: true`);
            }
    expect(vistos).toBeGreaterThan(0);
  });
});
