// REQ-F1-03 · REQ-F1-05 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15
// REQ-F1-24 · TST-F1-115 · TST-F1-116 · TST-F1-120 · TST-F1-121 · TASK-F1-18
import { describe, expect, it } from "vitest";
import { APTITUD, APTITUD_EMBARAZO, introAptitud } from "../catalogo/aviso";
import {
  aptitudVencida,
  DIAS_SIN_ENTRENAR_APTITUD,
  DIAS_VIGENCIA_APTITUD,
  faltaPreguntaEmbarazo,
  muestraEmbarazo,
  preguntasAptitud,
  respuestasAptitud,
  ultimaAptitud,
} from "./aptitud";
import { faltaParaEntrenar, puedeEntrenar, SEXOS } from "./puedeEntrenar";
import { diaLogico, sumarDias } from "./tiempo";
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

describe("la aptitud vence (TASK-F1-18, D144, REQ-F1-24)", () => {
  /** Ahora: el reloj fijo de los tests (miércoles 16/12/2026, 12:00 de Buenos Aires). */
  const AHORA = Date.now();
  const HOY = diaLogico(AHORA);
  /** El mediodía de hace `n` días lógicos (Buenos Aires no tiene horario de verano: 24 h por día). */
  const hace = (n: number) => AHORA - n * 86_400_000;
  const dia = (n: number) => sumarDias(HOY, -n);

  it("TST-F1-115: los valores de PAR-83 y PAR-84 son los que decidió Mauro (56 y 365 días)", () => {
    expect(DIAS_SIN_ENTRENAR_APTITUD).toBe(56);
    expect(DIAS_VIGENCIA_APTITUD).toBe(365);
  });

  it("TST-F1-115: con la última sesión de fuerza hace 55 días no vence; con 56, sí", () => {
    const respuesta = { fecha: hace(200) };
    expect(aptitudVencida(respuesta, dia(55), AHORA)).toBe(false);
    expect(aptitudVencida(respuesta, dia(56), AHORA)).toBe(true);
    expect(aptitudVencida(respuesta, dia(300), AHORA)).toBe(true);
  });

  it("TST-F1-115: sin ninguna sesión de fuerza se cuenta desde la última respuesta: 55 días no, 56 sí", () => {
    expect(aptitudVencida({ fecha: hace(55) }, null, AHORA)).toBe(false);
    expect(aptitudVencida({ fecha: hace(56) }, null, AHORA)).toBe(true);
    // Una sesión anterior a la respuesta no la estira: cuenta lo último de las dos.
    expect(aptitudVencida({ fecha: hace(10) }, dia(100), AHORA)).toBe(false);
  });

  it("TST-F1-115: los días son lógicos (PAR-55): a las 03:59 del día 56 todavía son 55", () => {
    const madrugada = new Date(2026, 11, 17, 3, 59).getTime();
    const ultimo = sumarDias(diaLogico(madrugada), -55);
    expect(aptitudVencida({ fecha: hace(200) }, ultimo, madrugada)).toBe(false);
    expect(aptitudVencida({ fecha: hace(200) }, ultimo, new Date(2026, 11, 17, 4, 0).getTime())).toBe(true);
  });

  it("TST-F1-116: entrenando seguido, la respuesta de hace 364 días no vence y la de hace 365, sí", () => {
    expect(aptitudVencida({ fecha: hace(364) }, dia(1), AHORA)).toBe(false);
    expect(aptitudVencida({ fecha: hace(365) }, dia(1), AHORA)).toBe(true);
    expect(aptitudVencida({ fecha: hace(365) }, HOY, AHORA)).toBe(true);
  });

  it("TST-F1-117: una respuesta de hoy no vence, aunque la sesión anterior sea de hace un año", () => {
    expect(aptitudVencida({ fecha: AHORA }, dia(400), AHORA)).toBe(false);
    expect(aptitudVencida({ fecha: AHORA }, null, AHORA)).toBe(false);
  });

  it("TST-F1-120: sin respuesta no vence (falta, que es otra cosa); una fecha futura o que no se puede contar tampoco", () => {
    expect(aptitudVencida(undefined, null, AHORA)).toBe(false);
    expect(aptitudVencida(null, dia(100), AHORA)).toBe(false);
    expect(aptitudVencida({ fecha: AHORA + 30 * 86_400_000 }, null, AHORA)).toBe(false);
    for (const fecha of [1e300, Number.NaN, Number.POSITIVE_INFINITY])
      expect(aptitudVencida({ fecha }, null, AHORA)).toBe(false);
  });

  it("TST-F1-121: la cuenta usa la hora que se le pasa (la efectiva): con la de ayer no vence y con la de hoy, sí", () => {
    const respuesta = { fecha: hace(56) };
    expect(aptitudVencida(respuesta, null, hace(1))).toBe(false);
    expect(aptitudVencida(respuesta, null, AHORA)).toBe(true);
  });

  it("TST-F1-118: con la aptitud vencida falta la aptitud y no se puede entrenar; sin vencer, sí", () => {
    const perfil = {
      avisoAceptado: { version: "1", fecha: 0 },
      mayorDeEdad: true as const,
      zonasSensibles: ["ninguna"],
      sexo: "",
    };
    const aptitudes = [{ id: "a", fecha: hace(400) }];
    expect(faltaParaEntrenar(perfil, aptitudes, "1", true)).toEqual(["aptitud"]);
    expect(puedeEntrenar(perfil, aptitudes, "1", true)).toBe(false);
    expect(puedeEntrenar(perfil, aptitudes, "1", false)).toBe(true);
  });
});
