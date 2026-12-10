// REQ-F1-03 · REQ-F1-05 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15
import { describe, expect, it } from "vitest";
import { APTITUD, APTITUD_EMBARAZO, introAptitud } from "../catalogo/aviso";
import { faltaPreguntaEmbarazo, muestraEmbarazo, preguntasAptitud, respuestasAptitud, ultimaAptitud } from "./aptitud";
import { SEXOS } from "./puedeEntrenar";
import type { Aptitud } from "./tipos";

describe("aptitud según el sexo (TASK-F1-15)", () => {
  it("TST-F1-102: el índice de embarazo apunta a la pregunta de embarazo", () => {
    expect(APTITUD.preguntas[APTITUD_EMBARAZO]).toMatch(/embarazada/);
    expect(APTITUD.preguntas.filter((p) => /embaraz|parto/.test(p))).toHaveLength(1);
  });

  it("TST-F1-102: con hombre se ocultan solo la de embarazo y quedan 6", () => {
    const visibles = preguntasAptitud("hombre");
    expect(visibles).toHaveLength(APTITUD.preguntas.length - 1);
    expect(visibles).not.toContain(APTITUD_EMBARAZO);
    expect(muestraEmbarazo("hombre")).toBe(false);
  });

  it("TST-F1-102: con hombre se guardan las 7 y la oculta va en false aunque se hubiera elegido sí", () => {
    const elegidas = APTITUD.preguntas.map((_, i) => i === APTITUD_EMBARAZO);
    const r = respuestasAptitud(elegidas, "hombre");
    expect(r).toHaveLength(7);
    expect(r?.[APTITUD_EMBARAZO]).toBe(false);
    expect(r?.some(Boolean)).toBe(false);
    // Sin elegir la oculta también está completa.
    const sinEmbarazo = APTITUD.preguntas.map((_, i) => (i === APTITUD_EMBARAZO ? null : false));
    expect(respuestasAptitud(sinEmbarazo, "hombre")).toEqual(Array(7).fill(false));
  });

  it("TST-F1-103: con mujer, prefiero no decirlo, vacío o un valor desconocido se muestran las 7", () => {
    for (const sexo of [...SEXOS.filter((s) => s !== "hombre"), "", "Hombre", "otro"]) {
      expect(preguntasAptitud(sexo)).toEqual([0, 1, 2, 3, 4, 5, 6]);
      expect(muestraEmbarazo(sexo)).toBe(true);
      const sinEmbarazo = APTITUD.preguntas.map((_, i) => (i === APTITUD_EMBARAZO ? null : false));
      expect(respuestasAptitud(sinEmbarazo, sexo)).toBeNull();
      const conSi = APTITUD.preguntas.map((_, i) => i === APTITUD_EMBARAZO);
      expect(respuestasAptitud(conSi, sexo)?.[APTITUD_EMBARAZO]).toBe(true);
    }
  });

  it("TST-F1-102 · TST-F1-103: el intro dice la cantidad a la vista y el resto del texto no cambia", () => {
    expect(introAptitud(7)).toBe(APTITUD.intro);
    expect(introAptitud(6)).toBe(APTITUD.intro.replace("estas 7 preguntas", "estas 6 preguntas"));
    expect(introAptitud(6)).not.toBe(APTITUD.intro);
  });

  // La tabla completa: última fila (ninguna, sin el campo, con `sinEmbarazo: true`) × sexo de ahora.
  const fila = (o: Partial<Aptitud> = {}): Aptitud => ({
    id: "a",
    fecha: 1,
    respuestas: Array(7).fill(false),
    vistoBuenoMedico: false,
    ...o,
  });
  const SEXOS_PRUEBA = [...SEXOS, "", "Hombre", "otro"];
  it.each(SEXOS_PRUEBA)("TST-F1-104: sin respuesta de aptitud nunca falta la pregunta (sexo '%s')", (sexo) => {
    expect(faltaPreguntaEmbarazo(undefined, sexo)).toBe(false);
    expect(faltaPreguntaEmbarazo(null, sexo)).toBe(false);
  });
  it.each(SEXOS_PRUEBA)("TST-F1-104: una fila sin el campo mostró las 7: no falta nada (sexo '%s')", (sexo) => {
    expect(faltaPreguntaEmbarazo(fila(), sexo)).toBe(false);
  });
  it.each(SEXOS_PRUEBA.map((s) => [s, s !== "hombre"] as const))(
    "TST-F1-104: una fila respondida sin la pregunta con sexo '%s' de ahora → falta: %s",
    (sexo, falta) => {
      expect(faltaPreguntaEmbarazo(fila({ sinEmbarazo: true }), sexo)).toBe(falta);
    },
  );

  it("TST-F1-104: la fila que rige es la última por fecha (y por id si empatan), no la última de la lista", () => {
    const vieja = fila({ id: "b", fecha: 1, sinEmbarazo: true });
    const nueva = fila({ id: "a", fecha: 2 });
    expect(ultimaAptitud([nueva, vieja])).toBe(nueva);
    expect(faltaPreguntaEmbarazo(ultimaAptitud([nueva, vieja]), "mujer")).toBe(false);
    expect(faltaPreguntaEmbarazo(ultimaAptitud([vieja, fila({ id: "c", fecha: 1 })]), "mujer")).toBe(false);
    expect(faltaPreguntaEmbarazo(ultimaAptitud([fila({ id: "0", fecha: 1 }), vieja]), "mujer")).toBe(true);
    expect(ultimaAptitud([])).toBeUndefined();
  });
});
