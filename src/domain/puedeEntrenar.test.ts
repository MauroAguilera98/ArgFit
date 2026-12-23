// REQ-F1-02 · REQ-F1-05 · REQ-F1-06 · TST-F1-004 · TST-F1-005 · TST-F1-006 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-018 · TST-F1-019 · TASK-F1-02 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-058 · TST-F1-062 · TST-F1-063 · TST-F1-067 · TST-F1-068 · TST-F1-070 · TASK-F1-08 · TASK-F1-09 · TASK-F1-10 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TASK-F1-14 · TST-F1-101 · TST-F1-104 · TASK-F1-15
import { describe, expect, it } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import {
  alternarEquipo,
  BANCO,
  CAMPOS_PERFIL,
  camposDelPerfil,
  entrenaSinEquipo,
  equipoParaElegir,
  equipoParaGuardar,
  faltaParaEntrenar,
  HORA_ENTRENAMIENTO,
  MENSAJE_CONDICIONES,
  MENSAJE_HORARIO,
  MENSAJE_MINUTOS,
  MINUTOS_DE_ENTRADA,
  MINUTOS_FIJOS,
  MINUTOS_MAX,
  MINUTOS_MIN,
  MINUTOS_PASO,
  OPCIONES_DE_EQUIPO,
  parsearMinutos,
  perfilListo,
  primeraSinResponder,
  puedeEntrenar,
  SIN_BANCO,
  SIN_EQUIPO,
  sumarMinutos,
  validarEdad,
  validarRespuesta,
  ZONA_NINGUNA,
} from "./puedeEntrenar";
import type { Aptitud, Perfil } from "./tipos";

const perfil = (o: Partial<Perfil> = {}): Perfil => ({
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: 1_000 },
  mayorDeEdad: true,
  objetivo: "",
  experiencia: "",
  lugar: "",
  equipo: [],
  diasPorSemana: 0,
  minutosPorSesion: 0,
  trabajoSentado: false,
  zonasSensibles: [ZONA_NINGUNA],
  condiciones: [ZONA_NINGUNA],
  horaEntrenamiento: "",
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

  it("TST-F1-018 TST-F9-071 un perfil sin la marca de mayor de edad (dato raro) tampoco habilita: falta la edad", () => {
    const sinMarca = { ...perfil(), mayorDeEdad: undefined } as unknown as Perfil; // fuera del tipo
    expect(puedeEntrenar(sinMarca, [aptitud()])).toBe(false);
    expect(faltaParaEntrenar(sinMarca, [aptitud()])).toEqual(["edad"]);
    // Una edad vieja suelta en la fila no la reemplaza: cuenta solo la marca (D146).
    const conEdadVieja = { ...sinMarca, edad: 30 } as unknown as Perfil;
    expect(faltaParaEntrenar(conEdadVieja, [aptitud()])).toEqual(["edad"]);
  });

  it("TST-F1-104 la última aptitud sin la pregunta de embarazo y el sexo en 'mujer' o sin decir: falta la aptitud", () => {
    const sinEmbarazo = [aptitud({ sinEmbarazo: true })];
    for (const sexo of ["mujer", "prefiero no decirlo", ""]) {
      expect(puedeEntrenar(perfil({ sexo }), sinEmbarazo)).toBe(false);
      expect(faltaParaEntrenar(perfil({ sexo }), sinEmbarazo)).toEqual(["aptitud"]);
    }
    expect(puedeEntrenar(perfil({ sexo: "hombre" }), sinEmbarazo)).toBe(true);
  });

  it("TST-F1-104 rige la última por fecha: una vieja sin la pregunta no bloquea, una última sin ella sí", () => {
    const vieja = aptitud({ id: "a1", fecha: 1_000, sinEmbarazo: true });
    const nueva = aptitud({ id: "a2", fecha: 2_000 });
    expect(puedeEntrenar(perfil({ sexo: "mujer" }), [nueva, vieja])).toBe(true);
    expect(
      faltaParaEntrenar(perfil({ sexo: "mujer" }), [aptitud({ id: "a3", fecha: 3_000, sinEmbarazo: true }), nueva]),
    ).toEqual(["aptitud"]);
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
    // D113: "muñeca" ya es una zona; la combinada anterior no se puede elegir.
    expect(validarRespuesta({ campo: "zonas", valor: ["codo y muñeca"] })).not.toBeNull();
  });

  it("TST-F1-015 casa con equipo vacío se rechaza y dice qué marcar", () => {
    const r = validarRespuesta({ campo: "equipo", valor: [] });
    expect(r).toBe("Marcá lo que tenés en casa, o Sin equipo.");
    expect(validarRespuesta({ campo: "equipo", valor: ["bandas"] })).toBeNull();
    expect(validarRespuesta({ campo: "equipo", valor: ["barra"] })).not.toBeNull();
    expect(validarRespuesta({ campo: "equipo", valor: ["máquina multiuso"] })).toBeNull();
    expect(validarRespuesta({ campo: "equipo", valor: ["polea"] })).not.toBeNull();
  });

  it("TST-F1-132 'Sin equipo' desmarca el resto, y marcar otra cosa lo desmarca", () => {
    expect(OPCIONES_DE_EQUIPO[0]).toBe("sin equipo");
    expect(alternarEquipo(["bandas", BANCO], SIN_EQUIPO)).toEqual([SIN_EQUIPO]);
    expect(alternarEquipo([SIN_EQUIPO], "bandas")).toEqual(["bandas"]);
    expect(alternarEquipo([SIN_EQUIPO], SIN_EQUIPO)).toEqual([]);
    expect(alternarEquipo(["bandas"], BANCO)).toEqual(["bandas", BANCO]);
  });

  it("TST-F1-132 'Sin equipo' se guarda como respuesta, con o sin banco, y se vuelve a ver igual; mezclada con otra se rechaza", () => {
    for (const elegido of [[SIN_EQUIPO], [BANCO]]) {
      const valor = equipoParaGuardar(elegido);
      expect(validarRespuesta({ campo: "equipo", valor })).toBeNull();
      expect(entrenaSinEquipo({ lugar: "casa", equipo: valor })).toBe(true);
      expect(equipoParaElegir(valor)).toEqual(elegido);
    }
    expect(equipoParaGuardar([SIN_EQUIPO])).toEqual([SIN_EQUIPO, SIN_BANCO]);
    expect(validarRespuesta({ campo: "equipo", valor: [SIN_EQUIPO, "bandas"] })).not.toBeNull();
    expect(entrenaSinEquipo({ lugar: "gimnasio", equipo: [SIN_EQUIPO] })).toBe(false);
    expect(entrenaSinEquipo({ lugar: "casa", equipo: [] })).toBe(false);
  });

  it("TST-F1-013 los rangos: días de 1 a 6, minutos de 20 a 180 (REQ-F1-22), valores de lista cerrada", () => {
    expect(validarRespuesta({ campo: "dias", valor: 0 })).not.toBeNull();
    expect(validarRespuesta({ campo: "dias", valor: 7 })).not.toBeNull();
    expect(validarRespuesta({ campo: "dias", valor: 2.5 })).not.toBeNull();
    expect(validarRespuesta({ campo: "dias", valor: 6 })).toBeNull();
    expect(validarRespuesta({ campo: "minutos", valor: 19 })).not.toBeNull();
    expect(validarRespuesta({ campo: "minutos", valor: 181 })).not.toBeNull();
    expect(validarRespuesta({ campo: "minutos", valor: 45 })).toBeNull();
    expect(validarRespuesta({ campo: "lugar", valor: "plaza" as "casa" })).not.toBeNull();
    expect(validarRespuesta({ campo: "unidades", valor: "lb" })).toBeNull();
  });
});

describe("retomar el inicio (REQ-F1-06)", () => {
  const hasta = (campo: string, lugar = "gimnasio") =>
    CAMPOS_PERFIL.slice(0, CAMPOS_PERFIL.indexOf(campo as never) + 1).filter((c) => c !== "equipo" || lugar === "casa");

  it("TST-F1-017 si respondió hasta 'días por semana' (y el horario, que va después, DES-F1-06), retoma en 'minutos por sesión'", () => {
    // TST-F1-017 (0.15.1): después de los días va el horario (DES-F1-06).
    expect(primeraSinResponder(hasta("dias"), "gimnasio")).toBe("horario");
    expect(primeraSinResponder(hasta("horario"), "gimnasio")).toBe("minutos");
  });

  it("TST-F1-017 TST-F1-101 sin respuestas empieza por el sexo y sigue por el objetivo; con todo respondido no queda nada", () => {
    expect(primeraSinResponder([], "")).toBe("sexo");
    expect(primeraSinResponder(["sexo"], "")).toBe("objetivo");
    expect(primeraSinResponder(hasta("unidades"), "gimnasio")).toBeNull();
  });

  it("TST-F1-017 el equipo solo se pregunta en casa: con casa y sin equipo retoma ahí; con gimnasio se salta", () => {
    expect(primeraSinResponder(["sexo", "objetivo", "experiencia", "lugar"], "casa")).toBe("equipo");
    expect(primeraSinResponder(["sexo", "objetivo", "experiencia", "lugar"], "gimnasio")).toBe("dias");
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

describe("codo y muñeca, condiciones y horario en el cuestionario (REQ-F1-17, REQ-F1-18, REQ-F1-19, DES-F1-06)", () => {
  it("TST-F1-062 TST-F1-067 TST-F1-101 el orden es el de DES-F1-06: horario después de días y condiciones después de zonas; el sexo primero (TASK-F1-15)", () => {
    expect([...CAMPOS_PERFIL]).toEqual([
      "sexo",
      "objetivo",
      "experiencia",
      "lugar",
      "equipo",
      "dias",
      "horario",
      "minutos",
      "sentado",
      "zonas",
      "condiciones",
      "unidades",
    ]);
    // 11 pantallas con gimnasio y 12 con casa (REQ-F1-05: 12 o menos).
    expect(camposDelPerfil("gimnasio")).toHaveLength(11);
    expect(camposDelPerfil("casa")).toHaveLength(12);
  });

  it("TST-F1-058 'codo' y 'muñeca' son respuestas de zonas por separado", () => {
    expect(validarRespuesta({ campo: "zonas", valor: ["muñeca"] })).toBeNull();
    expect(validarRespuesta({ campo: "zonas", valor: ["codo"] })).toBeNull();
    expect(validarRespuesta({ campo: "zonas", valor: ["codo", "muñeca"] })).toBeNull();
  });

  it("TST-F1-062 condiciones: la hiperlaxitud o 'ninguna' son respuestas válidas", () => {
    expect(validarRespuesta({ campo: "condiciones", valor: ["hiperlaxitud"] })).toBeNull();
    expect(validarRespuesta({ campo: "condiciones", valor: [ZONA_NINGUNA] })).toBeNull();
  });

  it("TST-F1-063 condiciones: sin marcar nada, mezclada con 'ninguna', desconocida o repetida no es una respuesta", () => {
    for (const valor of [[], [ZONA_NINGUNA, "hiperlaxitud"], ["asma"], ["hiperlaxitud", "hiperlaxitud"]]) {
      expect(validarRespuesta({ campo: "condiciones", valor }), JSON.stringify(valor)).toBe(MENSAJE_CONDICIONES);
    }
  });

  it("TST-F1-067 TST-F1-070 horario: una hora de 00:00 a 23:59 o vacío (Saltear) es válido", () => {
    for (const valor of ["", "00:00", "07:05", "18:30", "23:59"])
      expect(validarRespuesta({ campo: "horario", valor }), valor).toBeNull();
  });

  it("TST-F1-068 horario: 25:00, 18:75, 'tarde' y otras formas se rechazan con el mensaje del formato", () => {
    for (const valor of ["25:00", "24:00", "18:75", "tarde", "8:30", "18:30:00", "18.30", " 18:30", "18:3"]) {
      expect(validarRespuesta({ campo: "horario", valor }), valor).toBe(MENSAJE_HORARIO);
      expect(HORA_ENTRENAMIENTO.test(valor), valor).toBe(false);
    }
    expect(MENSAJE_HORARIO).toContain("HH:MM");
  });
});

describe("minutos por sesión a medida (REQ-F1-22, DES-F1-08)", () => {
  it("TST-F1-094 los valores fijos, el rango y el de entrada: 30, 45 y 60 siguen; 20, 90 y 180 también valen", () => {
    expect([...MINUTOS_FIJOS]).toEqual([30, 45, 60]);
    expect([MINUTOS_MIN, MINUTOS_MAX, MINUTOS_PASO, MINUTOS_DE_ENTRADA]).toEqual([20, 180, 5, 90]);
    for (const valor of [...MINUTOS_FIJOS, MINUTOS_MIN, MINUTOS_DE_ENTRADA, 47, 120, MINUTOS_MAX]) {
      expect(validarRespuesta({ campo: "minutos", valor }), String(valor)).toBeNull();
    }
    // El de entrada cae dentro del rango y sobre el paso: los botones no lo sacan de la grilla.
    expect(MINUTOS_DE_ENTRADA % MINUTOS_PASO).toBe(0);
  });

  it("TST-F1-095 19, 181, 45,5, NaN, infinito, 0 y negativos se rechazan con el rango", () => {
    for (const valor of [MINUTOS_MIN - 1, MINUTOS_MAX + 1, 45.5, Number.NaN, Number.POSITIVE_INFINITY, 0, -30]) {
      expect(validarRespuesta({ campo: "minutos", valor }), String(valor)).toBe(MENSAJE_MINUTOS);
    }
    expect(MENSAJE_MINUTOS).toMatch(/20 a 180/);
  });

  it("TST-F1-095 el campo solo toma dígitos: vacío, texto, coma, punto o signo dan un valor que se rechaza", () => {
    for (const texto of ["", "  ", "abc", "45,5", "45.5", "-30", "+30", "1e2", "9 0"]) {
      expect(validarRespuesta({ campo: "minutos", valor: parsearMinutos(texto) }), texto).toBe(MENSAJE_MINUTOS);
    }
    expect(parsearMinutos(" 90 ")).toBe(90);
  });

  it("TST-F1-094 '−' y '+' mueven de a 5 sin salir del rango, y desde un valor inválido parten del de entrada", () => {
    expect(sumarMinutos("90", 1)).toBe(95);
    expect(sumarMinutos("90", -1)).toBe(85);
    expect(sumarMinutos("22", -1)).toBe(MINUTOS_MIN);
    expect(sumarMinutos(String(MINUTOS_MIN), -1)).toBe(MINUTOS_MIN);
    expect(sumarMinutos("178", 1)).toBe(MINUTOS_MAX);
    expect(sumarMinutos(String(MINUTOS_MAX), 1)).toBe(MINUTOS_MAX);
    expect(sumarMinutos("", 1)).toBe(MINUTOS_DE_ENTRADA + MINUTOS_PASO);
    for (let n = MINUTOS_MIN; n <= MINUTOS_MAX; n++)
      for (const signo of [1, -1] as const) {
        const r = sumarMinutos(String(n), signo);
        expect(validarRespuesta({ campo: "minutos", valor: r })).toBeNull();
        expect(Math.abs(r - n)).toBeLessThanOrEqual(MINUTOS_PASO);
      }
  });
});
