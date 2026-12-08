// REQ-F4-30 · REQ-F4-31 · TST-F4-102 · TST-F4-104 · TST-F4-105 · TST-F4-107 · TASK-F4-22 · TASK-F4-23 · DES-F4-11
// Formato v1 de una rutina como texto: lo que se escribe, que no lleva datos de la persona, y que se lee de vuelta igual
// aunque pase por un chat; lo que no es una rutina o está fuera de rango se rechaza diciendo la línea.
import { describe, expect, it } from "vitest";
import { nombreDe } from "../catalogo/biblioteca";
import { MAX_NOMBRE_DIA } from "./creadorRutina";
import { type DiaRutina, NOMBRE_RUTINA_MAX } from "./rutinaPropia";
import { ENCABEZADO_V1, leerRutinaTexto, MAX_CARACTERES, PIE_TEXTO, rutinaATexto } from "./rutinaTexto";
import type { EjercicioDeRutina, EjercicioPropio } from "./tipos";

const ej = (ejercicioId: string, o: Partial<EjercicioDeRutina> = {}): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
  ...o,
});

/** "Torso y pierna" con 4 días y 6 ejercicios (TST-F4-102). */
const TORSO_Y_PIERNA: { nombre: string; dias: DiaRutina[] } = {
  nombre: "Torso y pierna",
  dias: [
    {
      nombre: "Torso A",
      ejercicios: [ej("EJ-025", { series: 4, repsMin: 6, repsMax: 10, descansoSeg: 150 }), ej("EJ-042")],
    },
    { nombre: "Pierna A", ejercicios: [ej("EJ-003", { repsMin: 10, repsMax: 15, descansoSeg: 90 })] },
    { nombre: "Torso B", ejercicios: [ej("EJ-035"), ej("EJ-047")] },
    { nombre: "Pierna B", ejercicios: [ej("EJ-058", { repsMin: 20, repsMax: 45 })] },
  ],
};

const leer = (texto: string) => {
  const r = leerRutinaTexto(texto);
  if (!r.ok) throw new Error(r.motivo);
  return r.rutina;
};

/** La rutina leída, en la forma que se guarda (para comparar ida y vuelta). */
const comoDias = (texto: string): DiaRutina[] =>
  leer(texto).dias.map((d) => ({
    nombre: d.nombre,
    ejercicios: d.ejercicios.map((e) => ({
      ejercicioId: e.codigo ?? "",
      series: e.series,
      repsMin: e.repsMin,
      repsMax: e.repsMax,
      descansoSeg: e.descansoSeg,
    })),
  }));

describe("exportar una rutina como texto (REQ-F4-30, DES-F4-11)", () => {
  it("TST-F4-102 empieza con 'ArgFit · rutina', trae el nombre, los 4 días y los 6 ejercicios con series, rango, descanso y código", () => {
    const texto = rutinaATexto(TORSO_Y_PIERNA);
    const lineas = texto.split("\n");
    expect(lineas[0]).toBe(ENCABEZADO_V1);
    expect(texto.startsWith("ArgFit · rutina")).toBe(true);
    expect(lineas[1]).toBe("Torso y pierna");
    expect(lineas.filter((l) => /^Día \d · /.test(l))).toEqual([
      "Día 1 · Torso A",
      "Día 2 · Pierna A",
      "Día 3 · Torso B",
      "Día 4 · Pierna B",
    ]);
    const ejercicios = lineas.filter((l) => l.startsWith("- "));
    expect(ejercicios).toHaveLength(6);
    for (const d of TORSO_Y_PIERNA.dias)
      for (const e of d.ejercicios) {
        const linea = ejercicios.find((l) => l.endsWith(`[${e.ejercicioId}]`));
        expect(linea).toContain(nombreDe(e.ejercicioId) ?? "?");
        expect(linea).toContain(`${e.series} × ${e.repsMin}-${e.repsMax}`);
        expect(linea).toContain(`· ${e.descansoSeg} s [`);
      }
    expect(lineas.slice(-2)).toEqual(["", PIE_TEXTO]);
  });

  it("TST-F4-102 el texto no dice ninguna zona, carga ni dato del perfil", () => {
    const texto = rutinaATexto(TORSO_Y_PIERNA);
    expect(texto).not.toMatch(/kg|lb|lumbar|cervical|hombro|rodilla|cadera|tobillo|codo|muñeca|dolor|zona|perfil/i);
    // Solo el encabezado, el nombre, los días, los ejercicios y el pie.
    for (const l of texto.split("\n").slice(2))
      expect(l === "" || l === PIE_TEXTO || /^Día \d · /.test(l) || /^- .+ \[EJ-\d{3}\]$/.test(l)).toBe(true);
  });

  it("TST-F4-102 un ejercicio propio va con su nombre y la marca [propio]; uno por tiempo lleva los segundos", () => {
    const propio: EjercicioPropio = {
      id: "p-1",
      nombre: "Remo en mi máquina",
      tipo: "fuerza",
      patron: "tirón",
      equipo: "máquina",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["lumbar"],
    };
    const texto = rutinaATexto({ nombre: "Mía", dias: [{ nombre: "Día", ejercicios: [ej("p-1")] }] }, [propio]);
    expect(texto).toContain("- Remo en mi máquina · 3 × 8-12 · 60 s [propio]");
    expect(texto).not.toContain("p-1");
    const plancha = { ...propio, id: "p-2", nombre: "Plancha mía", modo: "segundos" as const };
    const conTiempo = rutinaATexto(
      { nombre: "Mía", dias: [{ nombre: "Día", ejercicios: [ej("p-2", { repsMin: 20, repsMax: 45 })] }] },
      [plancha],
    );
    expect(conTiempo).toContain("- Plancha mía · 3 × 20-45 s · 60 s [propio]");
    expect(texto).not.toMatch(/lumbar/);
  });
});

describe("leer una rutina pegada (REQ-F4-31, DES-F4-11)", () => {
  it("TST-F4-104 exportar y leer da la misma rutina, sin cambios", () => {
    const leida = leer(rutinaATexto(TORSO_Y_PIERNA));
    expect(leida.nombre).toBe(TORSO_Y_PIERNA.nombre);
    expect(comoDias(rutinaATexto(TORSO_Y_PIERNA))).toEqual(TORSO_Y_PIERNA.dias);
  });

  it("TST-F4-104 tolera lo que suma un chat: \\r\\n, espacios, mayúsculas, viñetas y negritas", () => {
    const original = rutinaATexto(TORSO_Y_PIERNA);
    const deChat = original
      .split("\n")
      .map((l, i) => {
        if (i === 0) return `*${l.toUpperCase()}*`;
        if (l.startsWith("Día")) return `  *${l.replace("Día", "DIA")}*  `;
        if (l.startsWith("- "))
          return `${i % 2 === 0 ? "•" : "*"}   ${l.slice(2).replace(/\[EJ-/, "[ej-").replace(" × ", " x ")}`;
        return l;
      })
      .join("\r\n");
    expect(comoDias(deChat)).toEqual(TORSO_Y_PIERNA.dias);
    expect(leer(deChat).nombre).toBe("Torso y pierna");
  });

  it("TST-F4-105 rechaza 'hola', un texto cortado sin días y 9 series fuera de rango, diciendo qué está mal", () => {
    const hola = leerRutinaTexto("hola");
    expect(hola.ok).toBe(false);
    if (!hola.ok) expect(hola.motivo).toMatch(/no es una rutina de ArgFit/);

    const cortado = leerRutinaTexto(`${ENCABEZADO_V1}\nTorso y pierna\n`);
    expect(cortado.ok).toBe(false);
    if (!cortado.ok) expect(cortado.motivo).toMatch(/días/);

    // REQ-F4-03: las series van de 1 a 10; 11 está fuera de rango y dice la línea.
    const fuera = leerRutinaTexto(rutinaATexto(TORSO_Y_PIERNA).replace("4 × 6-10", "11 × 6-10"));
    expect(fuera.ok).toBe(false);
    if (!fuera.ok) {
      expect(fuera.motivo).toMatch(/^Línea 4:/);
      expect(fuera.motivo).toMatch(/series/);
    }
  });

  it("TST-F4-105 rechaza un mínimo mayor que el máximo, un descanso de más, una línea rara, más de 6 días y textos enormes", () => {
    const base = rutinaATexto(TORSO_Y_PIERNA);
    for (const malo of [
      base.replace("6-10", "12-10"),
      base.replace("150 s", "601 s"),
      base.replace("Día 2 · Pierna A", "esto no va"),
      `${base.split("\n").slice(0, 2).join("\n")}\n${Array.from({ length: 7 }, (_, i) => `Día ${i + 1} · D\n- Plancha · 3 × 20-45 s · 60 s [EJ-058]`).join("\n")}`,
      // 31 códigos distintos: lo que se rechaza es la cantidad, no un repetido.
      `${ENCABEZADO_V1}\nX\nDía 1 · D\n${Array.from({ length: 31 }, (_, i) => `- E · 3 × 8-12 · 60 s [EJ-${String(i + 1).padStart(3, "0")}]\n`).join("")}`,
      `${base}\n${" ".repeat(MAX_CARACTERES)}`,
      base.replace(ENCABEZADO_V1, "ArgFit · rutina v2"),
    ]) {
      const r = leerRutinaTexto(malo);
      expect(r.ok).toBe(false);
    }
  });

  it("TST-F4-105 rechaza un nombre de rutina de más de 60 letras, uno de día de más de 30 y un código repetido en un día, con la línea", () => {
    const motivo = (texto: string) => {
      const r = leerRutinaTexto(texto);
      return r.ok ? null : r.motivo;
    };
    const base = rutinaATexto(TORSO_Y_PIERNA);
    expect(motivo(base.replace("Torso y pierna", "x".repeat(NOMBRE_RUTINA_MAX + 1)))).toMatch(/^Línea 2: .*60/);
    expect(motivo(base.replace("Torso y pierna", "x".repeat(NOMBRE_RUTINA_MAX)))).toBeNull();
    expect(motivo(base.replace("Pierna A", "p".repeat(MAX_NOMBRE_DIA + 1)))).toMatch(/^Línea 6: .*30/);
    expect(motivo(base.replace("Pierna A", "p".repeat(MAX_NOMBRE_DIA)))).toBeNull();
    // EJ-042 dos veces en Torso A (líneas 4 y 5): dice la 5; el mismo código en otro día no es problema.
    const repetido = base.replace("[EJ-025]", "[ej-042]");
    expect(motivo(repetido)).toMatch(/^Línea 5: /);
    expect(motivo(base.replace("[EJ-047]", "[EJ-042]"))).toBeNull();
    // Dos propios en un día no son un repetido: no tienen código.
    expect(
      motivo(`${ENCABEZADO_V1}\nMía\nDía 1 · D\n- A · 3 × 8-12 · 60 s [propio]\n- B · 3 × 8-12 · 60 s [propio]\n`),
    ).toBeNull();
  });

  it("TST-F4-107 lee un ejercicio propio sin código y un código que no existe, con sus nombres", () => {
    const texto = `${ENCABEZADO_V1}\nMía\nDía 1 · Solo raros\n- Remo en mi máquina · 3 × 8-12 · 60 s [propio]\n- Inventado · 3 × 8-12 · 60 s [EJ-999]\nDía 2 · Bien\n- Plancha frontal · 3 × 20-45 s · 60 s [EJ-058]\n`;
    const leida = leer(texto);
    expect(leida.dias[0]?.ejercicios.map((e) => [e.nombre, e.codigo])).toEqual([
      ["Remo en mi máquina", null],
      ["Inventado", "EJ-999"],
    ]);
  });
});
