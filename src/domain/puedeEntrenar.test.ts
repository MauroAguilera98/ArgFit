// REQ-F1-02 · REQ-F1-05 · REQ-F1-06 · TST-F1-004 · TST-F1-005 · TST-F1-006 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-018 · TST-F1-019 · TASK-F1-02
import { describe, expect, it } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import {
  CAMPOS_PERFIL,
  faltaParaEntrenar,
  perfilListo,
  primeraSinResponder,
  puedeEntrenar,
  validarEdad,
  validarRespuesta,
  ZONA_NINGUNA,
} from "./puedeEntrenar";
import type { Aptitud, Perfil } from "./tipos";

const perfil = (o: Partial<Perfil> = {}): Perfil => ({
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: 1_000 },
  edad: 30,
  objetivo: "",
  experiencia: "",
  lugar: "",
  equipo: [],
  diasPorSemana: 0,
  minutosPorSesion: 0,
  trabajoSentado: false,
  zonasSensibles: [ZONA_NINGUNA],
  sexo: "",
  unidades: "kg",
  ...o,
});
const aptitud = (o: Partial<Aptitud> = {}): Aptitud => ({
  id: "a1",
  fecha: 1_000,
  respuestas: [false, false, false, false, false, false, false],
  vistoBuenoMedico: false,
  ...o,
});

describe("validarEdad (REQ-F1-02, PAR-48)", () => {
  it("TST-F1-004 18 años es válida, también con espacios; es el piso", () => {
    expect(validarEdad("18")).toEqual({ tipo: "ok", edad: 18 });
    expect(validarEdad(" 100 ")).toEqual({ tipo: "ok", edad: 100 });
  });

  it("TST-F1-005 17 años es menor: no es un error de formato, es la pantalla de edad mínima", () => {
    expect(validarEdad("17")).toEqual({ tipo: "menor" });
    expect(validarEdad("1")).toEqual({ tipo: "menor" });
  });

  it("TST-F1-006 0, −5, 101, 25,5, 1e2, vacío y texto se rechazan como inválidos (rango 18 a 100)", () => {
    for (const malo of [
      "0",
      "-5",
      "−5",
      "101",
      "25,5",
      "25.5",
      "1e2",
      "",
      "  ",
      "abc",
      "99999999999999999999",
      "+30",
    ]) {
      expect(validarEdad(malo), malo).toEqual({ tipo: "invalida" });
    }
  });
});

describe("puedeEntrenar (REQ-F1-06, DES-F1-03)", () => {
  it("TST-F1-018 con aviso, edad y zonas pero sin cuestionario de aptitud no puede entrenar y falta 'aptitud'", () => {
    expect(puedeEntrenar(perfil(), [])).toBe(false);
    expect(faltaParaEntrenar(perfil(), [])).toEqual(["aptitud"]);
  });

  it("TST-F1-018 con todo respondido (aunque haya un sí en la aptitud) puede entrenar: el modo prudente no lo impide", () => {
    expect(puedeEntrenar(perfil(), [aptitud()])).toBe(true);
    expect(puedeEntrenar(perfil(), [aptitud({ respuestas: [true, false, false, false, false, false, false] })])).toBe(
      true,
    );
  });

  it("TST-F1-018 sin perfil (todavía no hay edad válida) no puede entrenar", () => {
    expect(puedeEntrenar(null, [aptitud()])).toBe(false);
    expect(faltaParaEntrenar(undefined, [])).toContain("edad");
  });

  it("TST-F1-018 un aviso de una versión vieja o la respuesta de zonas sin dar bloquean y se nombran en orden", () => {
    const viejo = perfil({ avisoAceptado: { version: "0", fecha: 1 }, zonasSensibles: [] });
    expect(puedeEntrenar(viejo, [aptitud()])).toBe(false);
    expect(faltaParaEntrenar(viejo, [])).toEqual(["aviso", "aptitud", "zonas"]);
  });

  it("TST-F1-018 un perfil sin avisoAceptado (fila vieja o dañada) no puede entrenar y no rompe: falta el aviso", () => {
    const dañado = { ...perfil(), avisoAceptado: undefined } as unknown as Perfil; // dato raro de IndexedDB, fuera del tipo
    expect(puedeEntrenar(dañado, [aptitud()])).toBe(false);
    expect(faltaParaEntrenar(dañado, [aptitud()])).toEqual(["aviso"]);
  });

  it("TST-F1-018 una edad menor de 18 en el perfil (dato raro) tampoco habilita", () => {
    expect(puedeEntrenar(perfil({ edad: 17 }), [aptitud()])).toBe(false);
    expect(faltaParaEntrenar(perfil({ edad: 17 }), [aptitud()])).toEqual(["edad"]);
  });
});

describe("respuestas del cuestionario de perfil (REQ-F1-05)", () => {
  it("TST-F1-014 zonas sin ninguna zona ni 'ninguna' se rechaza y pide una respuesta", () => {
    expect(validarRespuesta({ campo: "zonas", valor: [] })).not.toBeNull();
    expect(validarRespuesta({ campo: "zonas", valor: [ZONA_NINGUNA] })).toBeNull();
    expect(validarRespuesta({ campo: "zonas", valor: ["lumbar", "rodilla"] })).toBeNull();
  });

  it("TST-F1-016 'ninguna' junto con una zona no es una respuesta válida (se excluyen)", () => {
    expect(validarRespuesta({ campo: "zonas", valor: ["lumbar", ZONA_NINGUNA] })).not.toBeNull();
    expect(validarRespuesta({ campo: "zonas", valor: ["muñeca"] })).not.toBeNull();
  });

  it("TST-F1-015 casa con equipo vacío se rechaza y explica el mínimo", () => {
    const r = validarRespuesta({ campo: "equipo", valor: [] });
    expect(r).toMatch(/mancuernas, bandas, barra de dominadas o máquina multiuso/);
    expect(validarRespuesta({ campo: "equipo", valor: ["bandas"] })).toBeNull();
    expect(validarRespuesta({ campo: "equipo", valor: ["barra"] })).not.toBeNull();
    expect(validarRespuesta({ campo: "equipo", valor: ["máquina multiuso"] })).toBeNull();
    expect(validarRespuesta({ campo: "equipo", valor: ["polea"] })).not.toBeNull();
  });

  it("TST-F1-013 los rangos: días de 1 a 6, minutos 30, 45 o 60, valores de lista cerrada", () => {
    expect(validarRespuesta({ campo: "dias", valor: 0 })).not.toBeNull();
    expect(validarRespuesta({ campo: "dias", valor: 7 })).not.toBeNull();
    expect(validarRespuesta({ campo: "dias", valor: 2.5 })).not.toBeNull();
    expect(validarRespuesta({ campo: "dias", valor: 6 })).toBeNull();
    expect(validarRespuesta({ campo: "minutos", valor: 50 as 45 })).not.toBeNull();
    expect(validarRespuesta({ campo: "minutos", valor: 45 })).toBeNull();
    expect(validarRespuesta({ campo: "lugar", valor: "plaza" as "casa" })).not.toBeNull();
    expect(validarRespuesta({ campo: "unidades", valor: "lb" })).toBeNull();
  });
});

describe("retomar el inicio (REQ-F1-06)", () => {
  const hasta = (campo: string, lugar = "gimnasio") =>
    CAMPOS_PERFIL.slice(0, CAMPOS_PERFIL.indexOf(campo as never) + 1).filter((c) => c !== "equipo" || lugar === "casa");

  it("TST-F1-017 si respondió hasta 'días por semana', retoma en 'minutos por sesión'", () => {
    expect(primeraSinResponder(hasta("dias"), "gimnasio")).toBe("minutos");
  });

  it("TST-F1-017 sin respuestas empieza por el objetivo; con todo respondido no queda nada", () => {
    expect(primeraSinResponder([], "")).toBe("objetivo");
    expect(primeraSinResponder(hasta("unidades"), "gimnasio")).toBeNull();
  });

  it("TST-F1-017 el equipo solo se pregunta en casa: con casa y sin equipo retoma ahí; con gimnasio se salta", () => {
    expect(primeraSinResponder(["objetivo", "experiencia", "lugar"], "casa")).toBe("equipo");
    expect(primeraSinResponder(["objetivo", "experiencia", "lugar"], "gimnasio")).toBe("dias");
  });

  it("TST-F1-019 el perfil solo está 'listo' con todas las preguntas respondidas: nunca a medias", () => {
    const completo = hasta("unidades");
    expect(perfilListo(completo, "gimnasio")).toBe(true);
    for (const falta of completo) {
      expect(
        perfilListo(
          completo.filter((c) => c !== falta),
          "gimnasio",
        ),
        falta,
      ).toBe(false);
    }
    expect(perfilListo(completo, "casa")).toBe(false); // en casa falta el equipo
  });
});
