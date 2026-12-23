// REQ-F4-06 · TST-F4-164 · TST-F4-165 · TST-F4-177 · TASK-F2-31 · TASK-F2-33
// REQ-F4-20 · TST-F4-056 · TASK-F4-21 · REQ-F4-33 · TST-F4-115 · TST-F4-117 · TST-F4-118 · TST-F4-119 · TASK-F4-26
// REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-056 · TST-F4-057 · TST-F4-058 · TST-F4-059 · TST-F4-061 · TST-F4-062 · TST-F4-063 · TASK-F4-09
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import {
  agregarDia,
  bajarDia,
  DIVISIONES,
  duplicarDia,
  erroresDelCreador,
  fueraDeLugar,
  gruposDelDia,
  gruposDeRutina,
  gruposSugeridosDelDia,
  lugarInicial,
  MAX_NOMBRE_DIA,
  musculosSinSeries,
  paraAnadir,
  perfilConLugar,
  quitarDia,
  resumenDeRutina,
  subirDia,
  textoLugar,
  yaEstaEnElDia,
} from "./creadorRutina";
import { GRUPOS } from "./gruposMusculares";
import { BANCO, SIN_BANCO } from "./puedeEntrenar";
import { agregarEjercicio, type DiaRutina } from "./rutinaPropia";
import type { EjercicioDeRutina } from "./tipos";

const ej = (ejercicioId: string): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
});
const idDe = (nombre: string): string => {
  const f = BIBLIOTECA.find((e) => e.nombre === nombre);
  if (f === undefined) throw new Error(`falta ${nombre}`);
  return f.id;
};
const conEjercicios = (nombre: string, ids: string[]): DiaRutina => ({ nombre, ejercicios: ids.map(ej) });
const division = (id: string) => {
  const d = DIVISIONES.find((x) => x.id === id);
  if (d === undefined) throw new Error(`falta la división ${id}`);
  return d;
};
const vacios = (n: number): DiaRutina[] =>
  Array.from({ length: n }, (_x, i) => ({ nombre: `Día ${i + 1}`, ejercicios: [] }));

describe("divisiones del creador (REQ-F4-20)", () => {
  it("TST-F4-056 las divisiones son las de PAR-58: 3, 4, 3 días y personalizado con 1; ningún día pasa de 30 letras", () => {
    expect(DIVISIONES.map((d) => d.dias.length)).toEqual([3, 4, 3, 1]);
    for (const d of DIVISIONES) {
      for (const dia of d.dias) {
        expect(dia.nombre.length).toBeLessThanOrEqual(MAX_NOMBRE_DIA);
        for (const g of dia.grupos) expect(GRUPOS).toContain(g);
      }
    }
  });

  it("TST-F4-056 los grupos sugeridos salen del nombre del día si coincide con uno de la división", () => {
    expect(gruposSugeridosDelDia("Empuje", division("empuje-tiron-pierna"))).toEqual(["Pecho", "Hombros", "Tríceps"]);
    expect(gruposSugeridosDelDia("Pierna A", division("torso-pierna"))).toEqual([
      "Cuádriceps",
      "Isquiotibiales",
      "Glúteos",
      "Pantorrillas",
      "Core",
    ]);
    expect(gruposSugeridosDelDia("Mi día", division("torso-pierna"))).toBeNull();
    expect(gruposSugeridosDelDia("Empuje", null)).toBeNull();
  });
});

describe("músculos sin ejercicios en la semana (REQ-F4-06)", () => {
  const conPantorrilla = ["EJ-013"];
  // Sentadilla, peso muerto, press banca, remo, dominadas y dead bug: todo menos la pantorrilla.
  const base = ["EJ-001", "EJ-015", "EJ-025", "EJ-039", "EJ-044", "EJ-060"];

  it("TST-F4-164 nombra los que nadie trabaja, ni como secundarios", () => {
    expect(musculosSinSeries([conEjercicios("A", base)])).toEqual(["Pantorrillas"]);
    expect(musculosSinSeries([conEjercicios("A", base), conEjercicios("B", conPantorrilla)])).toEqual([]);
  });

  it("TST-F4-177 la caminata en talones no tapa que faltan pantorrillas, ni el paseo del granjero que falta bíceps", () => {
    expect(musculosSinSeries([conEjercicios("A", [...base, "EJ-169"])])).toEqual(["Pantorrillas"]);
    const sinTiron = base.filter((id) => id !== "EJ-039" && id !== "EJ-044");
    expect(musculosSinSeries([conEjercicios("A", [...sinTiron, "EJ-078", "EJ-013"])])).toContain("Bíceps");
  });

  it("TST-F4-165 calla mientras se arma y si hay ejercicios propios, porque de esos no se sabe qué trabajan", () => {
    expect(musculosSinSeries([])).toEqual([]);
    expect(musculosSinSeries([conEjercicios("A", base), conEjercicios("B", [])])).toEqual([]);
    expect(musculosSinSeries([conEjercicios("A", [...base, "EP-1"])])).toEqual([]);
  });
});

describe("operaciones sobre los días (REQ-F4-21)", () => {
  it("TST-F4-058 duplicar un día lo deja como 'nombre (copia)' con los mismos ejercicios, sin tocar el original", () => {
    const original = [conEjercicios("Empuje", [idDe("Press banca con barra"), idDe("Press militar de pie con barra")])];
    const r = duplicarDia(original, 0);
    expect(r).toHaveLength(2);
    expect(r[1]?.nombre).toBe("Empuje (copia)");
    expect(r[1]?.ejercicios).toEqual(original[0]?.ejercicios);
    expect(r[1]?.ejercicios).not.toBe(original[0]?.ejercicios);
    expect(original).toHaveLength(1);
  });

  it("TST-F4-058 el nombre de la copia nunca pasa de 30 letras", () => {
    const largo = [{ nombre: "x".repeat(MAX_NOMBRE_DIA), ejercicios: [] }];
    const copia = duplicarDia(largo, 0)[1];
    expect(copia?.nombre.length).toBeLessThanOrEqual(MAX_NOMBRE_DIA);
    expect(copia?.nombre.endsWith("(copia)")).toBe(true);
  });

  it("TST-F4-058 el día Empuje con press de banca y press militar muestra Pecho y Hombros como principales", () => {
    const dia = conEjercicios("Empuje", [idDe("Press banca con barra"), idDe("Press militar de pie con barra")]);
    const g = gruposDelDia(dia);
    expect(g.principales).toEqual(["Pecho", "Hombros"]);
    expect(g.secundarios).toContain("Tríceps");
    expect(g.principales.some((p) => g.secundarios.includes(p))).toBe(false);
  });

  it("TST-F4-058 un ejercicio propio no suma grupos: el día solo cuenta los propios aparte", () => {
    const g = gruposDelDia(conEjercicios("A", ["propio-1", idDe("Press banca con barra")]));
    expect(g.principales).toEqual(["Pecho"]);
    expect(g.propios).toBe(1);
  });

  it("TST-F4-058 agregar suma un día vacío al final; subir y bajar intercambian con el vecino y los bordes no cambian nada", () => {
    const dias = [conEjercicios("A", ["EJ-001"]), conEjercicios("B", ["EJ-006"]), conEjercicios("C", ["EJ-025"])];
    expect(
      agregarDia(dias)
        .map((d) => d.nombre)
        .slice(0, 3),
    ).toEqual(["A", "B", "C"]);
    expect(agregarDia(dias)[3]?.ejercicios).toEqual([]);
    expect(subirDia(dias, 1).map((d) => d.nombre)).toEqual(["B", "A", "C"]);
    expect(bajarDia(dias, 1).map((d) => d.nombre)).toEqual(["A", "C", "B"]);
    expect(subirDia(dias, 0)).toBe(dias);
    expect(bajarDia(dias, 2)).toBe(dias);
    expect(quitarDia(dias, 1).map((d) => d.nombre)).toEqual(["A", "C"]);
  });

  it("TST-F4-059 con 6 días, agregar y duplicar devuelven el mismo arreglo; quitar el único día que queda tampoco hace nada", () => {
    const seis = vacios(6);
    expect(agregarDia(seis)).toBe(seis);
    expect(duplicarDia(seis, 2)).toBe(seis);
    const uno = vacios(1);
    expect(quitarDia(uno, 0)).toBe(uno);
  });

  it("TST-F4-059 las operaciones devuelven copias nuevas y no cambian la rutina de entrada", () => {
    const dias = [conEjercicios("A", ["EJ-001"]), conEjercicios("B", ["EJ-006"])];
    const antes = JSON.stringify(dias);
    quitarDia(dias, 0);
    subirDia(dias, 1);
    duplicarDia(dias, 0);
    agregarDia(dias);
    expect(JSON.stringify(dias)).toBe(antes);
  });
});

describe("añadir ejercicios al día (REQ-F4-22)", () => {
  it("TST-F4-061 un ejercicio que ya está en el día se detecta; en otro día no", () => {
    const dia = conEjercicios("Pierna", [idDe("Sentadilla goblet con mancuerna")]);
    expect(yaEstaEnElDia(dia, idDe("Sentadilla goblet con mancuerna"))).toBe(true);
    expect(yaEstaEnElDia(dia, idDe("Press banca con barra"))).toBe(false);
  });

  it("TST-F4-061 añadir dos veces el mismo ejercicio suma dos filas (la confirmación la pide la pantalla)", () => {
    const id = idDe("Sentadilla goblet con mancuerna");
    const una = agregarEjercicio({ nombre: "Pierna", ejercicios: [] }, id, []);
    expect(una.ok).toBe(true);
    if (!una.ok) return;
    const dos = agregarEjercicio(una.dia, id, []);
    expect(dos.ok && dos.dia.ejercicios.length).toBe(2);
  });
});

describe("resumen y errores del creador (REQ-F4-23)", () => {
  it("TST-F4-062 el resumen cuenta días, ejercicios y grupos distintos (principales)", () => {
    const dias = [
      conEjercicios("Empuje", [idDe("Press banca con barra"), idDe("Press militar de pie con barra")]),
      conEjercicios("Pierna", [idDe("Sentadilla goblet con mancuerna"), "propio-1"]),
      vacios(1)[0] as DiaRutina,
    ];
    const r = resumenDeRutina(dias);
    expect(r.dias).toBe(3);
    expect(r.ejercicios).toBe(4);
    expect(r.grupos).toBe(gruposDeRutina(dias).length);
    expect(gruposDeRutina(dias)).toEqual(expect.arrayContaining(["Pecho", "Hombros", "Cuádriceps"]));
  });

  it("TST-F4-062 los grupos de la rutina van de los más repetidos a los menos, y empatan por el orden de los grupos", () => {
    const dias = [
      conEjercicios("A", [idDe("Sentadilla goblet con mancuerna"), idDe("Press banca con barra")]),
      conEjercicios("B", [idDe("Press banca con barra")]),
    ];
    expect(gruposDeRutina(dias)).toEqual(["Pecho", "Cuádriceps"]);
  });

  it("TST-F4-063 sin nombre y con un día vacío hay un error junto al nombre y otro junto al día; el primero es el nombre", () => {
    const dias = [conEjercicios("A", ["EJ-001"]), { nombre: "Vacío", ejercicios: [] }];
    const errores = erroresDelCreador("   ", dias);
    expect(errores[0]?.campo).toBe("nombre");
    expect(errores.some((e) => e.campo === "dia" && e.dia === 1)).toBe(true);
    expect(new Set(errores.map((e) => e.id)).size).toBe(errores.length);
  });

  it("TST-F4-063 un valor fuera de rango queda marcado en su fila y el nombre de día de más de 30 letras en su día", () => {
    const dias = [
      {
        nombre: "x".repeat(MAX_NOMBRE_DIA + 1),
        ejercicios: [{ ejercicioId: "EJ-001", series: 0, repsMin: 12, repsMax: 8, descansoSeg: 60 }],
      },
    ];
    const errores = erroresDelCreador("Mi rutina", dias);
    expect(errores.map((e) => e.campo)).toEqual(["nombreDia", "ejercicio"]);
    expect(errores[1]?.campo === "ejercicio" && errores[1].posicion).toBe(0);
  });

  it("TST-F4-062 una rutina bien armada no tiene errores", () => {
    const dias = [conEjercicios("A", ["EJ-001"]), conEjercicios("B", ["EJ-006"])];
    expect(erroresDelCreador("Mi rutina", dias)).toEqual([]);
  });

  it("TST-F4-059 más de 6 días es un error de la rutina entera", () => {
    const siete = vacios(7).map((d) => ({ ...d, ejercicios: [ej("EJ-001")] }));
    expect(erroresDelCreador("Mi rutina", siete).some((e) => e.campo === "rutina")).toBe(true);
  });
});

describe("lugar y equipo de la rutina (REQ-F4-33)", () => {
  const dia = (...ids: string[]): DiaRutina => ({
    nombre: "A",
    ejercicios: ids.map((ejercicioId) => ({ ejercicioId, series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 })),
  });
  const conBarra = BIBLIOTECA.find((e) => e.nombre === "Press banca con barra");
  const corporal = BIBLIOTECA.find((e) => e.equipo === "peso corporal" && e.tipo === "fuerza");

  it("TST-F4-115 lugarInicial: casa con el equipo del perfil; gimnasio en cualquier otro caso", () => {
    expect(lugarInicial({ lugar: "casa", equipo: ["mancuernas", "bandas"] })).toEqual({
      lugar: "casa",
      equipo: ["mancuernas", "bandas", BANCO],
    });
    expect(lugarInicial({ lugar: "casa", equipo: ["mancuernas", SIN_BANCO] }).equipo).toEqual(["mancuernas"]);
    expect(lugarInicial({ lugar: "gimnasio", equipo: [] })).toEqual({ lugar: "gimnasio", equipo: [] });
    expect(lugarInicial({ lugar: "otro", equipo: ["barra"] })).toEqual({ lugar: "gimnasio", equipo: [] });
  });

  it("TST-F4-117 perfilConLugar cambia solo lugar y equipo y no toca el original", () => {
    const base = { lugar: "gimnasio", equipo: [] as string[], experiencia: "intermedio", zonasSensibles: ["lumbar"] };
    const otro = perfilConLugar(base, "casa", ["bandas"]);
    expect(otro).toEqual({ ...base, lugar: "casa", equipo: ["bandas", SIN_BANCO] });
    expect(perfilConLugar(base, "casa", ["bandas", BANCO]).equipo).toEqual(["bandas"]);
    expect(base.lugar).toBe("gimnasio");
  });

  it("TST-F4-118 fueraDeLugar marca lo de la biblioteca que no se puede hacer y nunca un propio", () => {
    expect(conBarra).toBeDefined();
    expect(corporal).toBeDefined();
    const d = [dia(conBarra?.id ?? "", corporal?.id ?? "", "EP-1")];
    expect(fueraDeLugar(d, { lugar: "casa", equipo: ["mancuernas"] })).toEqual([conBarra?.id]);
    expect(fueraDeLugar(d, { lugar: "gimnasio", equipo: [] })).toEqual([]);
  });

  it("TST-F4-117 paraAnadir deja en casa sin equipo solo peso corporal y los propios, en el orden recibido", () => {
    const propio = { ...(corporal as NonNullable<typeof corporal>), id: "EP-1", equipo: "barra" as const };
    const r = paraAnadir([...BIBLIOTECA, propio], { lugar: "casa", equipo: [] });
    expect(r.at(-1)?.id).toBe("EP-1");
    expect(r.filter((e) => e.id !== "EP-1").every((e) => e.equipo === "peso corporal")).toBe(true);
    expect(paraAnadir(BIBLIOTECA, { lugar: "gimnasio", equipo: [] })).toHaveLength(BIBLIOTECA.length);
  });

  it("TST-F4-115 textoLugar dice gimnasio, casa sin equipo y casa con el equipo en orden", () => {
    expect(textoLugar("gimnasio", ["bandas"])).toBe("en el gimnasio");
    expect(textoLugar("casa", [])).toBe("en casa sin equipo");
    expect(textoLugar("casa", ["bandas"])).toBe("en casa con bandas");
    expect(textoLugar("casa", ["bandas", "mancuernas"])).toBe("en casa con mancuernas y bandas");
    expect(textoLugar("casa", ["máquina multiuso", "bandas", "mancuernas"])).toBe(
      "en casa con mancuernas, bandas y máquina multiuso",
    );
  });
});
