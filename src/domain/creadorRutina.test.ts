// REQ-F4-20 · TST-F4-056 · TASK-F4-21
// REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-056 · TST-F4-057 · TST-F4-058 · TST-F4-059 · TST-F4-061 · TST-F4-062 · TST-F4-063 · TASK-F4-09
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import {
  agregarDia,
  bajarDia,
  cambiarDivision,
  DIVISIONES,
  diasDeDivision,
  duplicarDia,
  ejerciciosQueSePierden,
  erroresDelCreador,
  gruposDelDia,
  gruposDeRutina,
  gruposSugeridosDelDia,
  MAX_NOMBRE_DIA,
  quitarDia,
  resumenDeRutina,
  subirDia,
  yaEstaEnElDia,
} from "./creadorRutina";
import { GRUPOS } from "./gruposMusculares";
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
  it("TST-F4-056 'Empuje, tirón y pierna' crea 3 días con su nombre, sin ejercicios", () => {
    const dias = diasDeDivision(division("empuje-tiron-pierna"));
    expect(dias.map((d) => d.nombre)).toEqual(["Empuje", "Tirón", "Pierna"]);
    expect(dias.every((d) => d.ejercicios.length === 0)).toBe(true);
  });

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

  it("TST-F4-057 cambiar de Torso y pierna a Empuje, tirón y pierna pierde los ejercicios del cuarto día y los demás pasan por posición", () => {
    const tp = diasDeDivision(division("torso-pierna")).map((d, i) =>
      i === 3 ? { ...d, ejercicios: [ej("EJ-001"), ej("EJ-006")] } : i === 0 ? { ...d, ejercicios: [ej("EJ-025")] } : d,
    );
    const destino = division("empuje-tiron-pierna");
    expect(ejerciciosQueSePierden(tp, destino)).toBe(2);
    const nuevos = cambiarDivision(tp, destino);
    expect(nuevos.map((d) => d.nombre)).toEqual(["Empuje", "Tirón", "Pierna"]);
    expect(nuevos[0]?.ejercicios).toEqual([ej("EJ-025")]);
    const antes = tp.flatMap((d) => d.ejercicios).length;
    expect(nuevos.flatMap((d) => d.ejercicios).length).toBe(antes - ejerciciosQueSePierden(tp, destino));
  });

  it("TST-F4-057 si la división nueva tiene más días, los que suma quedan vacíos y no se pierde nada", () => {
    const una = [conEjercicios("Día 1", ["EJ-001"])];
    expect(ejerciciosQueSePierden(una, division("cuerpo-completo"))).toBe(0);
    const tres = cambiarDivision(una, division("cuerpo-completo"));
    expect(tres).toHaveLength(3);
    expect(tres[0]?.ejercicios).toHaveLength(1);
    expect(tres.slice(1).every((d) => d.ejercicios.length === 0)).toBe(true);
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
