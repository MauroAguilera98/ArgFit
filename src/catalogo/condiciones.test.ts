// REQ-F1-18 · TST-F1-062 · TST-F1-064 · TST-F1-065 · TASK-F1-09
import { describe, expect, it } from "vitest";
import { armarSemana } from "../domain/plan";
import { type PerfilRecomendaciones, type RutinaActual, recomendaciones } from "../domain/recomendaciones";
import type { Perfil } from "../domain/tipos";
import {
  AYUDA_CONDICIONES,
  CONDICION_NINGUNA,
  CONDICIONES,
  IDS_CONDICIONES,
  notasDeCondiciones,
  PREGUNTA_CONDICIONES,
} from "./condiciones";
import { TIPOS } from "./plantillas";

const specF1 = import.meta.glob("/specs/requisitos/F1-inicio-perfil.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** La sección "Textos de condiciones (D114)" de la spec, sin el formato Markdown. */
function textosDeLaSpec(): string {
  const md = Object.values(specF1)[0] ?? "";
  const desde = md.indexOf("## Textos de condiciones (D114)");
  const bloque = md.slice(desde).split("\n## ")[0] ?? "";
  return bloque.replace(/\*\*|\*/g, "");
}

describe("textos de condiciones (D114)", () => {
  it("TST-F1-062 la pregunta, la ayuda, la opción, su detalle y las dos notas son los de la spec, tal cual", () => {
    const spec = textosDeLaSpec();
    expect(spec.length).toBeGreaterThan(0);
    const hiper = CONDICIONES.find((c) => c.id === "hiperlaxitud");
    const textos = [
      PREGUNTA_CONDICIONES,
      AYUDA_CONDICIONES,
      hiper?.nombre,
      hiper?.detalle,
      hiper?.notas.movilidad,
      hiper?.notas.fuerza,
    ];
    for (const t of textos) {
      expect(t).toBeDefined();
      expect(spec, String(t)).toContain(String(t));
    }
  });

  it("TST-F1-062 la lista tiene ids únicos, ninguno es 'ninguna', y la hiperlaxitud no tiene nota de postura", () => {
    expect(new Set(IDS_CONDICIONES).size).toBe(CONDICIONES.length);
    expect(IDS_CONDICIONES).not.toContain(CONDICION_NINGUNA);
    expect(IDS_CONDICIONES).toContain("hiperlaxitud");
    expect(CONDICIONES.find((c) => c.id === "hiperlaxitud")?.notas.postura).toBeUndefined();
  });
});

describe("notasDeCondiciones (DES-F1-06)", () => {
  it("TST-F1-062 con hiperlaxitud: la nota de movilidad para movilidad, la de fuerza para fuerza y ninguna para postura", () => {
    const hiper = CONDICIONES.find((c) => c.id === "hiperlaxitud");
    expect(notasDeCondiciones(["hiperlaxitud"], "movilidad")).toEqual([hiper?.notas.movilidad]);
    expect(notasDeCondiciones(["hiperlaxitud"], "fuerza")).toEqual([hiper?.notas.fuerza]);
    expect(notasDeCondiciones(["hiperlaxitud"], "postura")).toEqual([]);
  });

  it("TST-F1-064 con 'ninguna', sin responder o con un id desconocido no hay ninguna nota", () => {
    for (const condiciones of [[CONDICION_NINGUNA], [], ["otra-cosa"]]) {
      for (const tipo of ["movilidad", "fuerza", "postura"] as const) {
        expect(notasDeCondiciones(condiciones, tipo)).toEqual([]);
      }
    }
  });

  it("TST-F1-062 una condición repetida no repite la nota", () => {
    expect(notasDeCondiciones(["hiperlaxitud", "hiperlaxitud"], "fuerza")).toHaveLength(1);
  });
});

describe("las condiciones no cambian cargas, topes ni ejercicios (REQ-F1-18, DES-F1-06)", () => {
  // Las reglas que deciden carga, topes y ejercicios: ninguna nombra las condiciones (test de arquitectura).
  const reglas = import.meta.glob(
    [
      "../domain/progresion/*.ts",
      "../domain/plan.ts",
      "../domain/recomendaciones.ts",
      "../domain/disponible.ts",
      "../domain/adaptarDia.ts",
      "../domain/rutinaPropia.ts",
      "../domain/creadorRutina.ts",
      "../domain/rutinaAlAzar.ts",
      "../domain/aproximacion.ts",
      "../data/series.ts",
    ],
    {
      query: "?raw",
      import: "default",
      eager: true,
    },
  ) as Record<string, string>;

  it("TST-F1-065 ningún archivo de reglas (progresión, plan, recomendaciones, alternativas, adaptar el día, rutinas y series) usa las condiciones", () => {
    const archivos = Object.keys(reglas).filter((a) => !a.endsWith(".test.ts"));
    expect(archivos.some((a) => a.includes("/progresion/sugerirCarga.ts"))).toBe(true);
    expect(archivos.some((a) => a.endsWith("/domain/plan.ts"))).toBe(true);
    expect(archivos.some((a) => a.endsWith("/domain/recomendaciones.ts"))).toBe(true);
    expect(archivos.some((a) => a.endsWith("/domain/disponible.ts"))).toBe(true);
    expect(archivos.some((a) => a.endsWith("/data/series.ts"))).toBe(true);
    // El campo del perfil, la lista o sus notas; "condiciones" suelto en un comentario (p. ej. "las mismas condiciones") no cuenta.
    const usaCondiciones =
      /\.condiciones\b|["'`]condiciones["'`]|\{[^}]*\bcondiciones\b[^}]*\}|CONDICIONES|notasDeCondiciones|\bCondicion\b/;
    for (const a of archivos) {
      expect(reglas[a], a).not.toMatch(usaCondiciones);
      expect(reglas[a], a).not.toMatch(/hiperlaxitud/i);
    }
  });

  it("TST-F1-065 con el mismo perfil, con y sin hiperlaxitud, la semana de cada plantilla y las propuestas son idénticas", () => {
    const base: PerfilRecomendaciones & Pick<Perfil, "condiciones"> = {
      lugar: "gimnasio",
      equipo: [],
      experiencia: "intermedio",
      minutosPorSesion: 45,
      zonasSensibles: ["rodilla"],
      diasPorSemana: 3,
      trabajoSentado: true,
      condiciones: [CONDICION_NINGUNA],
    };
    const conHiper = { ...base, condiciones: ["hiperlaxitud"] };
    for (const t of TIPOS) {
      const sin = armarSemana(t.id, base, []);
      expect(armarSemana(t.id, conHiper, []), t.id).toEqual(sin);
      const rutina: RutinaActual = {
        origen: "plantilla",
        tipo: t.id,
        dias: sin.map((d) => ({ nombre: d.nombre, ejercicios: d.ejercicios })),
      };
      // Con otra zona declarada hay propuestas: tienen que ser las mismas con y sin la condición.
      const zonas = { zonasSensibles: ["hombro"] };
      expect(recomendaciones({ ...conHiper, ...zonas }, rutina, [], []), t.id).toEqual(
        recomendaciones({ ...base, ...zonas }, rutina, [], []),
      );
    }
  });
});
