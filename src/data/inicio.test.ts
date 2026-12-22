// REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-04 · REQ-F1-06 · REQ-F1-12 · TST-F1-001 · TST-F1-002 · TST-F1-003 · TST-F1-005 · TST-F1-010 · TST-F1-011 · TST-F1-017 · TST-F1-019 · TST-F1-032 · TASK-F1-01 · TASK-F1-02 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-063 · TST-F1-067 · TST-F1-068 · TST-F1-070 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-053 · TST-F1-054 · TST-F1-055 · TST-F1-056 · TASK-F1-07 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TASK-F1-14 · TST-F1-102 · TST-F1-104 · TASK-F1-15
// REQ-F1-24 · TST-F1-115 · TST-F1-116 · TST-F1-117 · TST-F1-119 · TST-F1-121 · TASK-F1-18
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { APTITUD_EMBARAZO, AVISO_VERSION } from "../catalogo/aviso";
import { faltaPreguntaEmbarazo, ultimaAptitud } from "../domain/aptitud";
import { modoPrudenteActivo } from "../domain/progresion/zonas";
import {
  faltaParaEntrenar,
  MENSAJE_MINUTOS,
  puedeEntrenar,
  type RespuestaPerfil,
  validarRespuesta,
} from "../domain/puedeEntrenar";
import { diaLogico, sumarDias } from "../domain/tiempo";
import type { Sesion } from "../domain/tipos";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { ErrorGeneracion } from "./escribir";
import {
  aceptarAviso,
  confirmarVistoBueno,
  guardarAptitud,
  guardarMayorDeEdad,
  leerAptitudVencida,
  leerEstadoInicio,
  marcarRecomendacionVista,
  responderPerfil,
} from "./inicio";

let db: ArgFitDb;
let gen: number;
beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  gen = await leerGeneracion(db);
});
afterEach(async () => {
  db.close();
  await db.delete();
});

const NO = [false, false, false, false, false, false, false];

describe("aviso y edad (REQ-F1-01, REQ-F1-02, REQ-F1-12)", () => {
  it("TST-F1-001 aceptar guarda la versión y la fecha, y todavía no crea el perfil", async () => {
    await aceptarAviso(db, gen, "1", 5_000);
    const e = await leerEstadoInicio(db);
    expect(e.aviso).toEqual({ version: "1", fecha: 5_000 });
    expect(e.perfil).toBeNull();
  });

  it("TST-F1-002 sin aceptar el aviso no se guarda la edad ni nada del perfil", async () => {
    await expect(guardarMayorDeEdad(db, gen, 30, 6_000)).rejects.toThrow();
    expect(await db.perfil.count()).toBe(0);
    expect((await leerEstadoInicio(db)).aviso).toBeNull();
  });

  it("TST-F1-005 TST-F9-067 con 17 años no se crea ningún perfil ni respuesta; con 18 sí, con el aviso y la marca de mayor de edad, sin el número", async () => {
    await aceptarAviso(db, gen, "1", 5_000);
    await expect(guardarMayorDeEdad(db, gen, 17, 6_000)).rejects.toThrow();
    for (const edad of [0, 101, 25.5, Number.NaN])
      await expect(guardarMayorDeEdad(db, gen, edad, 6_000)).rejects.toThrow();
    expect(await db.perfil.count()).toBe(0);
    expect(await db.aptitud.count()).toBe(0);
    await guardarMayorDeEdad(db, gen, 18, 6_000);
    const p = (await leerEstadoInicio(db)).perfil;
    expect(p?.mayorDeEdad).toBe(true);
    // D146: la edad exacta no está en ninguna fila de ninguna tabla.
    expect(p).not.toHaveProperty("edad");
    expect(p?.avisoAceptado).toEqual({ version: "1", fecha: 5_000 });
  });

  it("TST-F1-003 una versión nueva del aviso se acepta sin borrar ningún dato anterior", async () => {
    await aceptarAviso(db, gen, AVISO_VERSION, 5_000);
    await guardarMayorDeEdad(db, gen, 30, 6_000);
    await responderPerfil(db, gen, { campo: "objetivo", valor: "fuerza" });
    await aceptarAviso(db, gen, "2", 9_000);
    const e = await leerEstadoInicio(db);
    expect(e.aviso).toEqual({ version: "2", fecha: 9_000 });
    expect(e.perfil?.avisoAceptado).toEqual({ version: "2", fecha: 9_000 });
    expect(e.perfil?.mayorDeEdad).toBe(true);
    expect(e.perfil?.objetivo).toBe("fuerza");
    expect(e.respondidas).toEqual(["objetivo"]);
  });

  it("TST-F1-032 la escritura pasa por escribir(): con otra generación no se guarda nada", async () => {
    await expect(aceptarAviso(db, gen + 1, "1", 5_000)).rejects.toBeInstanceOf(ErrorGeneracion);
    expect((await leerEstadoInicio(db)).aviso).toBeNull();
  });
});

describe("aptitud y visto bueno (REQ-F1-03, REQ-F1-04)", () => {
  async function conPerfil() {
    await aceptarAviso(db, gen, AVISO_VERSION, 5_000);
    await guardarMayorDeEdad(db, gen, 30, 6_000);
  }

  it("TST-F1-007 con 7 'no' queda una fila de aptitud y el modo prudente apagado", async () => {
    await conPerfil();
    await guardarAptitud(db, gen, NO, 7_000, "apt-7000");
    const e = await leerEstadoInicio(db);
    expect(e.aptitudes).toHaveLength(1);
    expect(modoPrudenteActivo(e.aptitudes)).toBe(false);
  });

  it("TST-F1-009 con menos de 7 respuestas no se guarda nada", async () => {
    await conPerfil();
    await expect(guardarAptitud(db, gen, NO.slice(0, 6), 7_000, "apt-7000")).rejects.toThrow();
    expect(await db.aptitud.count()).toBe(0);
  });

  it("TST-F1-008 un sí activa el modo prudente y TST-F1-010 el visto bueno lo apaga y guarda la fecha", async () => {
    await conPerfil();
    await guardarAptitud(db, gen, [false, false, false, false, true, false, false], 7_000, "apt-7000");
    expect(modoPrudenteActivo((await leerEstadoInicio(db)).aptitudes)).toBe(true);
    await confirmarVistoBueno(db, gen, 8_000);
    const e = await leerEstadoInicio(db);
    expect(modoPrudenteActivo(e.aptitudes)).toBe(false);
    expect(e.aptitudes[0]?.vistoBuenoEn).toBe(8_000);
  });

  it("TST-F1-011 volver a responder crea otra fila (nunca pisa) y un sí nuevo vuelve a activar el modo prudente", async () => {
    await conPerfil();
    await guardarAptitud(db, gen, [false, false, false, false, true, false, false], 7_000, "apt-7000");
    await confirmarVistoBueno(db, gen, 8_000);
    await guardarAptitud(db, gen, [false, false, true, false, false, false, false], 9_000, "apt-9000");
    const e = await leerEstadoInicio(db);
    expect(e.aptitudes).toHaveLength(2);
    expect(modoPrudenteActivo(e.aptitudes)).toBe(true);
  });

  it("TST-F1-007 un doble toque no duplica la fila: con el mismo id y dos instantes distintos queda una sola", async () => {
    await conPerfil();
    await Promise.all([
      guardarAptitud(db, gen, NO, 7_000, "apt-toque"),
      guardarAptitud(db, gen, NO, 7_001, "apt-toque"),
    ]);
    expect(await db.aptitud.count()).toBe(1);
    // Gana la primera escritura: la segunda no la pisa.
    expect((await db.aptitud.get("apt-toque"))?.fecha).toBe(7_000);
  });

  it("TST-F1-011 dos respuestas con ids distintos son dos filas, aunque sean del mismo instante", async () => {
    await conPerfil();
    await guardarAptitud(db, gen, NO, 7_000, "apt-a");
    await guardarAptitud(db, gen, NO, 7_000, "apt-b");
    expect(await db.aptitud.count()).toBe(2);
  });

  it("TST-F1-102 sin la pregunta de embarazo a la vista la fila guarda `sinEmbarazo: true`; con ella a la vista, la fila no trae el campo", async () => {
    await conPerfil();
    await guardarAptitud(db, gen, NO, 7_000, "apt-hombre", true);
    await guardarAptitud(db, gen, NO, 8_000, "apt-mujer");
    expect(await db.aptitud.get("apt-hombre")).toMatchObject({ sinEmbarazo: true, respuestas: NO });
    expect(await db.aptitud.get("apt-mujer")).not.toHaveProperty("sinEmbarazo");
  });

  it("TST-F1-102 con `sinEmbarazo` la respuesta de embarazo tiene que ir en no: si no, no guarda nada", async () => {
    await conPerfil();
    const conSi = NO.map((_, i) => i === APTITUD_EMBARAZO);
    await expect(guardarAptitud(db, gen, conSi, 7_000, "apt-x", true)).rejects.toThrow("ARGFIT-F1-APTITUD");
    expect(await db.aptitud.count()).toBe(0);
  });

  it("TST-F1-104 la fila nueva queda como la última aunque el reloj haya vuelto atrás: responder con la pregunta apaga el pedido", async () => {
    await conPerfil();
    await guardarAptitud(db, gen, NO, 9_000, "apt-hombre", true);
    await responderPerfil(db, gen, { campo: "sexo", valor: "mujer" });
    let e = await leerEstadoInicio(db);
    expect(faltaPreguntaEmbarazo(ultimaAptitud(e.aptitudes), e.perfil?.sexo ?? "")).toBe(true);
    // El reloj volvió atrás: 5_000 es antes de la fila anterior.
    await guardarAptitud(db, gen, NO, 5_000, "apt-mujer");
    e = await leerEstadoInicio(db);
    expect(ultimaAptitud(e.aptitudes)?.id).toBe("apt-mujer");
    expect(ultimaAptitud(e.aptitudes)?.fecha).toBe(9_001);
    expect(faltaPreguntaEmbarazo(ultimaAptitud(e.aptitudes), e.perfil?.sexo ?? "")).toBe(false);
  });

  it("TST-F1-104 con una fila previa de fecha enorme (sumar 1 no la mueve) la fila nueva igual queda última y un sí prende el modo prudente", async () => {
    await conPerfil();
    await db.aptitud.put({ id: "apt-rara", fecha: 1e300, respuestas: NO, vistoBuenoMedico: false, sinEmbarazo: true });
    await responderPerfil(db, gen, { campo: "sexo", valor: "mujer" });
    const conSi = NO.map((_, i) => i === 0);
    await guardarAptitud(db, gen, conSi, 5_000, "apt-nueva");
    const e = await leerEstadoInicio(db);
    const ultima = ultimaAptitud(e.aptitudes);
    expect(ultima?.id).toBe("apt-nueva");
    expect(ultima?.fecha).toBeGreaterThan(1e300);
    expect(modoPrudenteActivo(e.aptitudes)).toBe(true);
    expect(faltaPreguntaEmbarazo(ultima, e.perfil?.sexo ?? "")).toBe(false);
  });

  it("TST-F1-009 un id vacío o con una fecha no finita no guarda nada", async () => {
    await conPerfil();
    await expect(guardarAptitud(db, gen, NO, 7_000, "")).rejects.toThrow();
    await expect(guardarAptitud(db, gen, NO, Number.NaN, "apt-x")).rejects.toThrow();
    expect(await db.aptitud.count()).toBe(0);
  });

  it("TST-F1-008 la recomendación médica queda como vista solo al tocar Seguir y eso se guarda con el id de la fila", async () => {
    await conPerfil();
    expect((await leerEstadoInicio(db)).recomendacionVista).toBeNull();
    await guardarAptitud(db, gen, [false, false, false, false, true, false, false], 7_000, "apt-si");
    expect((await leerEstadoInicio(db)).recomendacionVista).toBeNull();
    await marcarRecomendacionVista(db, gen, "apt-si");
    const e = await leerEstadoInicio(db);
    expect(e.recomendacionVista).toBe("apt-si");
    // Lo demás de meta.inicio sigue intacto.
    expect(e.aviso).toEqual({ version: AVISO_VERSION, fecha: 5_000 });
  });

  it("TST-F1-008 las demás escrituras del inicio no borran la marca de recomendación vista", async () => {
    await conPerfil();
    await guardarAptitud(db, gen, [true, false, false, false, false, false, false], 7_000, "apt-si");
    await marcarRecomendacionVista(db, gen, "apt-si");
    await responderPerfil(db, gen, { campo: "objetivo", valor: "fuerza" });
    await aceptarAviso(db, gen, "1", 9_000);
    expect((await leerEstadoInicio(db)).recomendacionVista).toBe("apt-si");
  });
});

describe("cuestionario de perfil (REQ-F1-05, REQ-F1-06)", () => {
  async function conPerfil() {
    await aceptarAviso(db, gen, AVISO_VERSION, 5_000);
    await guardarMayorDeEdad(db, gen, 30, 6_000);
  }

  it("TST-F1-017 cada respuesta se guarda al tocar, con las anteriores intactas, y queda en 'respondidas'", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "objetivo", valor: "fuerza" });
    await responderPerfil(db, gen, { campo: "dias", valor: 3 });
    const e = await leerEstadoInicio(db);
    expect(e.perfil).toMatchObject({ objetivo: "fuerza", diasPorSemana: 3, mayorDeEdad: true });
    expect(e.respondidas).toEqual(["objetivo", "dias"]);
  });

  it("TST-F1-014 una respuesta inválida no se guarda ni se marca respondida", async () => {
    await conPerfil();
    await expect(responderPerfil(db, gen, { campo: "zonas", valor: [] })).rejects.toThrow();
    await expect(responderPerfil(db, gen, { campo: "equipo", valor: [] })).rejects.toThrow();
    const e = await leerEstadoInicio(db);
    expect(e.respondidas).toEqual([]);
    expect(e.perfil?.zonasSensibles).toEqual([]);
  });

  it("TST-F1-019 una escritura rechazada no deja nada a medias: ni el dato ni la marca de respondida", async () => {
    await conPerfil();
    await expect(responderPerfil(db, gen + 1, { campo: "sentado", valor: true })).rejects.toBeInstanceOf(
      ErrorGeneracion,
    );
    const e = await leerEstadoInicio(db);
    expect(e.respondidas).toEqual([]);
    expect(e.perfil?.trabajoSentado).toBe(false);
  });

  it("TST-F1-016 'ninguna' queda como respuesta explícita y TST-F1-018 con aptitud habilita entrenar", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "zonas", valor: ["ninguna"] });
    await guardarAptitud(db, gen, NO, 7_000, "apt-7000");
    const e = await leerEstadoInicio(db);
    expect(puedeEntrenar(e.perfil, e.aptitudes)).toBe(true);
  });

  it("TST-F1-017 elegir gimnasio descarta un equipo de casa guardado antes", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "lugar", valor: "casa" });
    await responderPerfil(db, gen, { campo: "equipo", valor: ["bandas"] });
    await responderPerfil(db, gen, { campo: "lugar", valor: "gimnasio" });
    const e = await leerEstadoInicio(db);
    expect(e.perfil?.equipo).toEqual([]);
    expect(e.respondidas).not.toContain("equipo");
  });
});

describe("condiciones y horario guardados (REQ-F1-18, REQ-F1-19)", () => {
  const conPerfil = async () => {
    await aceptarAviso(db, gen, AVISO_VERSION, 5_000);
    await guardarMayorDeEdad(db, gen, 30, 6_000);
  };

  it("TST-F1-062 TST-F1-070 un perfil nuevo nace sin condiciones respondidas y sin horario", async () => {
    await conPerfil();
    const p = (await leerEstadoInicio(db)).perfil;
    expect(p?.condiciones).toEqual([]);
    expect(p?.horaEntrenamiento).toBe("");
  });

  it("TST-F1-062 marcar la hiperlaxitud la guarda y marca 'condiciones' como respondida, en la misma transacción", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "condiciones", valor: ["hiperlaxitud"] });
    const e = await leerEstadoInicio(db);
    expect(e.perfil?.condiciones).toEqual(["hiperlaxitud"]);
    expect(e.respondidas).toContain("condiciones");
    await responderPerfil(db, gen, { campo: "condiciones", valor: ["ninguna"] });
    expect((await leerEstadoInicio(db)).perfil?.condiciones).toEqual(["ninguna"]);
  });

  it("TST-F1-063 una respuesta de condiciones vacía, mezclada o desconocida no guarda nada", async () => {
    await conPerfil();
    const antes = await db.perfil.get("yo");
    for (const valor of [[], ["ninguna", "hiperlaxitud"], ["asma"]])
      await expect(responderPerfil(db, gen, { campo: "condiciones", valor })).rejects.toThrow();
    expect(await db.perfil.get("yo")).toEqual(antes);
    expect((await leerEstadoInicio(db)).respondidas).not.toContain("condiciones");
  });

  it("TST-F1-067 TST-F1-070 el horario se guarda como 'HH:MM', 'Saltear' guarda vacío y lo da por respondido, y se puede quitar", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "horario", valor: "18:30" });
    expect((await leerEstadoInicio(db)).perfil?.horaEntrenamiento).toBe("18:30");
    await responderPerfil(db, gen, { campo: "horario", valor: "" });
    const e = await leerEstadoInicio(db);
    expect(e.perfil?.horaEntrenamiento).toBe("");
    expect(e.respondidas).toContain("horario");
  });

  it("TST-F1-068 un horario que no es una hora no guarda nada", async () => {
    await conPerfil();
    const antes = await db.perfil.get("yo");
    for (const valor of ["25:00", "18:75", "tarde"])
      await expect(responderPerfil(db, gen, { campo: "horario", valor })).rejects.toThrow();
    expect(await db.perfil.get("yo")).toEqual(antes);
    expect((await leerEstadoInicio(db)).respondidas).not.toContain("horario");
  });
});

describe("preferencia de series de aproximación (REQ-F1-16, DES-F1-05)", () => {
  async function conPerfil() {
    await aceptarAviso(db, gen, AVISO_VERSION, 5_000);
    await guardarMayorDeEdad(db, gen, 30, 6_000);
  }

  it("TST-F1-053 el nivel intermedio con la casilla marcada se guarda en una sola respuesta, con la preferencia en sí", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "experiencia", valor: "intermedio", seriesAproximacion: true });
    const e = await leerEstadoInicio(db);
    expect(e.perfil).toMatchObject({ experiencia: "intermedio", seriesAproximacion: true });
    expect(e.respondidas).toEqual(["experiencia"]);
  });

  it("TST-F1-054 con principiante la preferencia queda en no aunque la respuesta traiga la casilla en sí", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "experiencia", valor: "principiante", seriesAproximacion: true });
    expect((await leerEstadoInicio(db)).perfil).toMatchObject({
      experiencia: "principiante",
      seriesAproximacion: false,
    });
  });

  it("TST-F1-054 una casilla que no es sí ni no se rechaza y no guarda nada", async () => {
    await conPerfil();
    const antes = await db.perfil.get("yo");
    for (const valor of ["si", 1, null]) {
      const r = { campo: "experiencia", valor: "intermedio", seriesAproximacion: valor } as unknown as RespuestaPerfil;
      expect(validarRespuesta(r)).not.toBeNull();
      await expect(responderPerfil(db, gen, r)).rejects.toThrow();
      const sola = { campo: "seriesAproximacion", valor } as unknown as RespuestaPerfil;
      expect(validarRespuesta(sola)).not.toBeNull();
      await expect(responderPerfil(db, gen, sola)).rejects.toThrow();
    }
    expect(await db.perfil.get("yo")).toEqual(antes);
    expect((await leerEstadoInicio(db)).respondidas).toEqual([]);
  });

  it("TST-F1-055 con nivel avanzado la respuesta propia cambia solo la preferencia, sin tocar las preguntas respondidas", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "experiencia", valor: "avanzado" });
    const antes = await leerEstadoInicio(db);
    expect(antes.perfil?.seriesAproximacion).not.toBe(true);
    await responderPerfil(db, gen, { campo: "seriesAproximacion", valor: true });
    const despues = await leerEstadoInicio(db);
    expect(despues.perfil).toEqual({ ...antes.perfil, seriesAproximacion: true });
    expect(despues.respondidas).toEqual(antes.respondidas);
    await responderPerfil(db, gen, { campo: "seriesAproximacion", valor: false });
    expect((await leerEstadoInicio(db)).perfil?.seriesAproximacion).toBe(false);
  });

  it.each(["principiante", ""] as const)(
    "TST-F1-055 con nivel '%s' la preferencia en sí se rechaza y no queda guardada",
    async (nivel) => {
      await conPerfil();
      if (nivel !== "") await responderPerfil(db, gen, { campo: "experiencia", valor: nivel });
      await expect(responderPerfil(db, gen, { campo: "seriesAproximacion", valor: true })).rejects.toThrow();
      expect((await db.perfil.get("yo"))?.seriesAproximacion).not.toBe(true);
    },
  );

  it("TST-F1-056 pasar de intermedio a principiante deja la preferencia en no, y volver a intermedio la deja en no", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "experiencia", valor: "intermedio", seriesAproximacion: true });
    await responderPerfil(db, gen, { campo: "experiencia", valor: "principiante" });
    expect((await db.perfil.get("yo"))?.seriesAproximacion).toBe(false);
    await responderPerfil(db, gen, { campo: "experiencia", valor: "intermedio" });
    expect(await db.perfil.get("yo")).toMatchObject({ experiencia: "intermedio", seriesAproximacion: false });
  });

  it("TST-F1-056 cambiar entre intermedio y avanzado sin la casilla conserva la preferencia guardada", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "experiencia", valor: "intermedio", seriesAproximacion: true });
    await responderPerfil(db, gen, { campo: "experiencia", valor: "avanzado" });
    expect(await db.perfil.get("yo")).toMatchObject({ experiencia: "avanzado", seriesAproximacion: true });
  });
});

describe("minutos por sesión a medida (REQ-F1-22, DES-F1-08)", () => {
  async function conPerfil() {
    await aceptarAviso(db, gen, AVISO_VERSION, 5_000);
    await guardarMayorDeEdad(db, gen, 30, 6_000);
  }

  it("TST-F1-094 'Personalizado' con 90 guarda 90 y marca 'minutos' como respondida; 20 y 180 también se guardan", async () => {
    await conPerfil();
    await responderPerfil(db, gen, { campo: "minutos", valor: 90 });
    let e = await leerEstadoInicio(db);
    expect(e.perfil?.minutosPorSesion).toBe(90);
    expect(e.respondidas).toEqual(["minutos"]);
    for (const valor of [20, 180, 45]) {
      await responderPerfil(db, gen, { campo: "minutos", valor });
      e = await leerEstadoInicio(db);
      expect(e.perfil?.minutosPorSesion).toBe(valor);
    }
    expect(e.respondidas).toEqual(["minutos"]);
  });

  it("TST-F1-095 un valor que no es un entero de 20 a 180 se rechaza y no guarda nada ni lo da por respondido", async () => {
    await conPerfil();
    for (const valor of [19, 181, 45.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      const r: RespuestaPerfil = { campo: "minutos", valor };
      expect(validarRespuesta(r)).toBe(MENSAJE_MINUTOS);
      await expect(responderPerfil(db, gen, r)).rejects.toThrow();
    }
    const e = await leerEstadoInicio(db);
    expect(e.perfil?.minutosPorSesion).toBe(0);
    expect(e.respondidas).toEqual([]);
  });
});

describe("la aptitud vence: 8 semanas sin entrenar o un año (REQ-F1-24, TASK-F1-18)", () => {
  /** El reloj fijo de los tests: miércoles 16/12/2026, 12:00 de Buenos Aires. */
  const AHORA = Date.now();
  const hace = (n: number) => AHORA - n * 86_400_000;
  const diaDeHace = (n: number) => sumarDias(diaLogico(AHORA), -n);

  async function conAptitud(fecha: number, respuestas = NO, id = "apt-vieja") {
    await aceptarAviso(db, gen, "1", fecha);
    await guardarMayorDeEdad(db, gen, 30, fecha);
    await guardarAptitud(db, gen, respuestas, fecha, id);
  }
  /** Una sesión como la deja la app; `n` días lógicos atrás. */
  async function sesion(n: number, tipo: Sesion["tipo"] = "fuerza", estado: Sesion["estado"] = "completa") {
    const d = diaDeHace(n);
    const inicio = hace(n);
    await db.sesiones.put({
      id: `${tipo}-${d}-${estado}`,
      tipo,
      diaLogico: d,
      inicio,
      fin: estado === "en curso" ? null : inicio + 3_600_000,
      creadaEn: inicio,
      estado,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [],
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
  }
  /** ¿Falta la aptitud para entrenar, con el vencimiento que leen las rutas? */
  const pide = async () => {
    const e = await leerEstadoInicio(db);
    return faltaParaEntrenar(e.perfil, e.aptitudes, "1", await leerAptitudVencida(db)).includes("aptitud");
  };

  it("TST-F1-115 la última sesión de fuerza terminada hace 55 días no pide el cuestionario; hace 56, sí", async () => {
    await conAptitud(hace(200));
    await sesion(55);
    expect(await leerAptitudVencida(db)).toBe(false);
    expect(await pide()).toBe(false);
    await db.sesiones.clear();
    await sesion(56);
    expect(await leerAptitudVencida(db)).toBe(true);
    expect(await pide()).toBe(true);
  });

  it("TST-F1-115 solo cuenta la fuerza terminada: una movilidad de ayer o una fuerza que se carga después no la renuevan", async () => {
    await conAptitud(hace(200));
    await sesion(60);
    await sesion(1, "movilidad");
    await sesion(2, "fuerza", "cargando despues");
    expect(await leerAptitudVencida(db)).toBe(true);
    // Una incompleta (cerrada sola) sí es una sesión terminada, como para la progresión.
    await sesion(3, "fuerza", "incompleta");
    expect(await leerAptitudVencida(db)).toBe(false);
  });

  it("TST-F1-115 sin ninguna sesión se cuenta desde la respuesta: 55 días no, 56 sí", async () => {
    await conAptitud(hace(55));
    expect(await leerAptitudVencida(db)).toBe(false);
    await guardarAptitud(db, gen, NO, hace(56), "apt-otra");
    // La fila nueva queda última con la fecha 1 ms después de la anterior: sigue siendo de hace 55 días.
    expect(await leerAptitudVencida(db)).toBe(false);
    await db.aptitud.clear();
    await guardarAptitud(db, gen, NO, hace(56), "apt-56");
    expect(await leerAptitudVencida(db)).toBe(true);
  });

  it("TST-F1-116 entrenando seguido, una respuesta de hace 364 días no pide nada y una de hace 365, sí", async () => {
    await conAptitud(hace(364));
    await sesion(1);
    expect(await leerAptitudVencida(db)).toBe(false);
    await db.aptitud.clear();
    await guardarAptitud(db, gen, NO, hace(365), "apt-365");
    expect(await leerAptitudVencida(db)).toBe(true);
    expect(await pide()).toBe(true);
  });

  it("TST-F1-117 responder de nuevo guarda una fila nueva con su fecha, conserva la anterior y deja entrenar; un sí prende el modo prudente", async () => {
    await conAptitud(hace(400));
    await sesion(3);
    expect(await leerAptitudVencida(db)).toBe(true);
    const SI = [false, false, true, false, false, false, false];
    await guardarAptitud(db, gen, SI, AHORA, "apt-nueva");
    const e = await leerEstadoInicio(db);
    expect(e.aptitudes.map((a) => [a.id, a.fecha])).toEqual([
      ["apt-vieja", hace(400)],
      ["apt-nueva", AHORA],
    ]);
    expect(await leerAptitudVencida(db)).toBe(false);
    expect(await pide()).toBe(false);
    expect(faltaParaEntrenar(e.perfil, e.aptitudes, "1", await leerAptitudVencida(db))).not.toContain("aptitud");
    expect(modoPrudenteActivo(e.aptitudes)).toBe(true);
  });

  it("TST-F1-119 con una sesión en curso (de fuerza o de movilidad) no se pide: una sesión empezada no se corta", async () => {
    await conAptitud(hace(400));
    await sesion(0, "fuerza", "en curso");
    expect(await leerAptitudVencida(db)).toBe(false);
    expect(await pide()).toBe(false);
    await db.sesiones.clear();
    await sesion(0, "movilidad", "en curso");
    expect(await leerAptitudVencida(db)).toBe(false);
    // Al terminarla, sí.
    await db.sesiones.clear();
    await sesion(0, "movilidad");
    expect(await leerAptitudVencida(db)).toBe(true);
  });

  it("TST-F1-121 con el reloj atrasado cuenta la hora efectiva (meta.maxAhora), no la del dispositivo", async () => {
    await conAptitud(hace(60));
    await sesion(60);
    // El dispositivo dice que es hace 10 días: con esa hora son 50 días y no vencería.
    expect(await leerAptitudVencida(db, hace(10))).toBe(false);
    await db.meta.put({ clave: "maxAhora", valor: AHORA });
    expect(await leerAptitudVencida(db, hace(10))).toBe(true);
  });
});
