// REQ-F6-04 · REQ-F6-05 · TST-F6-010 · TST-F6-011 · TST-F6-012 · TST-F6-013 · TST-F6-014 · TST-F6-045 · TST-F6-046 · TST-F6-015 · TASK-D3-05
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { diaLogico } from "../tiempo";
import type { Bloqueo, Confirmacion, ContextoCarga, EjercicioCarga, Serie, Sesion } from "../tipos";
import { CONFIRMACION_DESBLOQUEO, desbloqueosDe, estadoEjercicio, reaccionDolor, reconciliarBloqueos } from "./dolor";
import { sugerirCarga } from "./sugerirCarga";

const local = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h, 0).getTime();
const AHORA = local(2026, 12, 2);
const dia = 86_400_000;
const hace = (d: number) => AHORA - d * dia;
const PERFIL = { lugar: "gimnasio", equipo: [] as string[] };

type Def = { dolor?: number; punzante?: boolean; zona?: string | null; calentamiento?: boolean; reps?: number };
/** Una sesión con una serie por cada definición, del ejercicio dado. */
function sesion(
  id: string,
  inicio: number,
  ejercicioId: string,
  defs: Def[] = [{}],
): { sesion: Sesion; series: Serie[] } {
  const s: Sesion = {
    id,
    tipo: "fuerza",
    diaLogico: diaLogico(inicio),
    inicio,
    fin: inicio + 3_600_000,
    creadaEn: inicio,
    estado: "completa",
    versionRutinaId: "v1",
    diaDeRutina: 0,
    fotoPlan: [{ ejercicioId, series: defs.length, repsMin: 6, repsMax: 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  };
  const series = defs.map(
    (d, i): Serie => ({
      id: `${id}:0:${ejercicioId}:${i + 1}`,
      sesionId: id,
      ejercicioId,
      diaLogico: s.diaLogico,
      carga: 4000,
      cargaIngresada: 40,
      unidad: "kg",
      reps: d.reps ?? 8,
      segundos: null,
      rir: 2,
      calentamiento: d.calentamiento ?? false,
      dolor: d.dolor ?? 0,
      punzante: d.punzante ?? false,
      zonaDolor: d.zona ?? null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    }),
  );
  return { sesion: s, series };
}
const juntar = (...partes: ReturnType<typeof sesion>[]) => ({
  sesiones: partes.map((p) => p.sesion),
  series: partes.flatMap((p) => p.series),
});

const entorno = (zonas: string[] = [], bloqueados: string[] = []) => ({
  zonasDeclaradas: zonas,
  perfil: PERFIL,
  bloqueados,
  ejercicios: BIBLIOTECA,
});
/** Reacciona a la última serie de la sesión indicada. */
function reaccion(
  partes: ReturnType<typeof sesion>[],
  idSesion: string,
  zonas: string[] = [],
  bloqueados: string[] = [],
) {
  const h = juntar(...partes);
  const serie = [...h.series].reverse().find((s) => s.sesionId === idSesion);
  if (serie === undefined) throw new Error("sin serie");
  return reaccionDolor(serie, h, entorno(zonas, bloqueados));
}

describe("reaccionDolor: el corte (REQ-F6-04, PAR-34)", () => {
  it("TST-F6-010 dolor 5 en hombro durante el press militar: corta, pide ninguna zona de nuevo y propone una alternativa sin carga alta para hombro", () => {
    const hoy = sesion("hoy", hace(0), "EJ-034", [{}, { dolor: 5, zona: "hombro" }]);
    const r = reaccion([hoy], "hoy");
    expect(r.cortar).toBe(true);
    expect(r.pedirZona).toBe(false);
    expect(r.alternativa).not.toBeNull();
    expect(r.alternativa?.cargaAltaPara).not.toContain("hombro");
    // PAR-43: el press militar no declara hombro como zona de carga alta; se usa la lista de hombro (primero el jalón neutro, EJ-026).
    expect(r.alternativa?.id).toBe("EJ-026");
    expect(r.bloquear).toBe(false);
  });

  it("TST-F6-010 el patrón no sube de carga en las 2 sesiones siguientes que lo incluyen (el freno de sugerirCarga se reutiliza)", () => {
    const banca = {
      id: "EJ-025",
      patron: "empuje",
      modo: "kg",
      paso: 125,
      cargaMinima: 2000,
      cargaAltaPara: [],
      estandar: null,
    } satisfies EjercicioCarga;
    const contexto: ContextoCarga = {
      zonasDeclaradas: [],
      modoPrudente: false,
      patrones: { "EJ-025": "empuje", "EJ-034": "empuje" },
      desbloqueos: [],
      experiencia: "intermedio",
      sexo: "hombre",
      pesoCorporal: 75,
      marca1RM: null,
      rutina: null,
    };
    const previa = sesion("previa", hace(9), "EJ-025", [{ reps: 10 }, { reps: 10 }, { reps: 10 }]);
    const sinCorte = sugerirCarga(banca, juntar(previa), contexto, AHORA);
    const corte = sesion("corte", hace(2), "EJ-034", [{}, { dolor: 5, zona: "hombro" }]);
    const conCorte = sugerirCarga(banca, juntar(previa, corte), contexto, AHORA);
    expect(sinCorte.carga).not.toBeNull();
    expect(conCorte.carga).not.toBeNull();
    expect(Number(conCorte.carga)).toBeLessThanOrEqual(4000);
    expect(Number(sinCorte.carga)).toBeGreaterThan(Number(conCorte.carga));
    expect(conCorte.regla).toBe("freno-dolor");
  });

  it("TST-F6-011 dolor 3 no punzante: no corta, no bloquea y no propone nada", () => {
    const hoy = sesion("hoy", hace(0), "EJ-034", [{ dolor: 3, zona: "hombro" }]);
    const r = reaccion([hoy], "hoy");
    expect(r).toMatchObject({ cortar: false, bloquear: false, alternativa: null, sugerirProfesional: false });
  });

  it("TST-F6-012 dolor 1 con punzante corta igual que con dolor 4 (y un 4 sin punzante también)", () => {
    const punzante = reaccion([sesion("a", hace(0), "EJ-034", [{ dolor: 1, punzante: true }])], "a");
    const cuatro = reaccion([sesion("b", hace(0), "EJ-034", [{ dolor: 4 }])], "b");
    expect(punzante.cortar).toBe(true);
    expect(cuatro.cortar).toBe(true);
    expect(punzante.bloquear).toBe(false);
  });

  it("TST-F6-010 un dolor de calentamiento también corta, y una zona sin responder se pide (1 toque)", () => {
    const r = reaccion([sesion("a", hace(0), "EJ-034", [{ dolor: 6, calentamiento: true }])], "a");
    expect(r.cortar).toBe(true);
    expect(r.pedirZona).toBe(true);
  });

  it("TST-F6-010 la alternativa evita todas las zonas declaradas más la zona del dolor, respeta bloqueos y se calcula con el equipo", () => {
    const hoy = sesion("hoy", hace(0), "EJ-001", [{ dolor: 5, zona: "rodilla" }]);
    const r = reaccion([hoy], "hoy", ["lumbar"], ["EJ-006"]);
    expect(r.alternativa).not.toBeNull();
    expect(r.alternativa?.id).not.toBe("EJ-006");
    expect(r.alternativa?.cargaAltaPara).not.toContain("lumbar");
    expect(r.alternativa?.cargaAltaPara).not.toContain("rodilla");
  });

  it("TST-F6-010 si no queda ninguna alternativa corta igual, lo dice y la sesión sigue", () => {
    // Con PAR-43 las alternativas cruzan patrones: para que no quede ninguna, se bloquea todo menos el ejercicio.
    const todos = BIBLIOTECA.filter((e) => e.id !== "EJ-058").map((e) => e.id);
    const hoy = sesion("hoy", hace(0), "EJ-058", [{ dolor: 6, zona: "lumbar" }]);
    const r = reaccion([hoy], "hoy", [], todos);
    expect(r.cortar).toBe(true);
    expect(r.alternativa).toBeNull();
    expect(r.sinAlternativa).toBe(true);
  });

  it("TST-F6-010 un ejercicio que no está en la lista (dato raro) corta y no inventa una alternativa", () => {
    const hoy = sesion("hoy", hace(0), "EJ-999", [{ dolor: 6, zona: "lumbar" }]);
    const r = reaccion([hoy], "hoy");
    expect(r.cortar).toBe(true);
    expect(r.alternativa).toBeNull();
    expect(r.sinAlternativa).toBe(true);
  });
});

describe("reaccionDolor: el bloqueo (REQ-F6-05, PAR-35)", () => {
  it("TST-F6-013 dolor 4 en la sesión anterior y 4 de nuevo hoy en el mismo ejercicio: queda bloqueado, con alternativa y consejo de consultar", () => {
    const antes = sesion("antes", hace(4), "EJ-015", [{ dolor: 4, zona: "lumbar" }]);
    const hoy = sesion("hoy", hace(0), "EJ-015", [{ dolor: 4, zona: "lumbar" }]);
    const r = reaccion([antes, hoy], "hoy");
    expect(r.cortar).toBe(true);
    expect(r.bloquear).toBe(true);
    expect(r.sugerirProfesional).toBe(true);
    expect(r.alternativa).not.toBeNull();
    expect(r.alternativa?.cargaAltaPara).not.toContain("lumbar");
  });

  it("TST-F6-013 dolor de 7 o más bloquea de entrada, también si es el calentamiento", () => {
    expect(reaccion([sesion("a", hace(0), "EJ-015", [{ dolor: 7 }])], "a").bloquear).toBe(true);
    expect(reaccion([sesion("a", hace(0), "EJ-015", [{ dolor: 10 }])], "a").sugerirProfesional).toBe(true);
    expect(reaccion([sesion("a", hace(0), "EJ-015", [{ dolor: 6 }])], "a").bloquear).toBe(false);
  });

  it("TST-F6-015 dolor 4 hace 3 sesiones y sin dolor en las 2 siguientes: hoy con 4 corta pero no bloquea", () => {
    const partes = [
      sesion("s1", hace(21), "EJ-015", [{ dolor: 4 }]),
      sesion("s2", hace(14), "EJ-015"),
      sesion("s3", hace(7), "EJ-015"),
      sesion("hoy", hace(0), "EJ-015", [{ dolor: 4 }]),
    ];
    const r = reaccion(partes, "hoy");
    expect(r.cortar).toBe(true);
    expect(r.bloquear).toBe(false);
  });

  it("TST-F6-015 el dolor de otro ejercicio en la sesión anterior no cuenta como 'el mismo ejercicio'", () => {
    const partes = [
      sesion("antes", hace(4), "EJ-016", [{ dolor: 5 }]),
      sesion("hoy", hace(0), "EJ-015", [{ dolor: 4 }]),
    ];
    expect(reaccion(partes, "hoy").bloquear).toBe(false);
  });

  it("TST-F6-013 una sesión cargada después que queda entre dos sesiones con dolor 4 también bloquea", () => {
    const partes = [
      sesion("s1", hace(10), "EJ-015", [{ dolor: 4 }]),
      sesion("s3", hace(2), "EJ-015", [{ dolor: 4 }]),
      sesion("s2", hace(6), "EJ-015", [{ dolor: 4 }]),
    ];
    expect(reaccion(partes, "s2").bloquear).toBe(true);
  });
});

describe("reaccionDolor: sesión que no está en el historial y dolor inválido (fail-closed)", () => {
  /** La serie de hoy, con una sesión que todavía no está en `historial.sesiones` (se está cargando). */
  function reaccionSinSesion(previas: ReturnType<typeof sesion>[], dolor: number) {
    const hoy = sesion("hoy", hace(0), "EJ-015", [{ dolor, zona: "lumbar" }]);
    const serie = hoy.series[0];
    if (serie === undefined) throw new Error("sin serie");
    return reaccionDolor(serie, juntar(...previas), entorno());
  }

  it("TST-F6-013 si la sesión de la serie no está en el historial, la vecina es la última terminada anterior: con 4 y 4 bloquea", () => {
    const r = reaccionSinSesion([sesion("antes", hace(4), "EJ-015", [{ dolor: 4 }])], 4);
    expect(r.cortar).toBe(true);
    expect(r.bloquear).toBe(true);
    expect(r.sugerirProfesional).toBe(true);
  });

  it("TST-F6-015 sin sesión en el historial y con la última anterior sin dolor, o con dolor en una sesión muy anterior, solo corta", () => {
    const sana = reaccionSinSesion([sesion("antes", hace(4), "EJ-015", [{ dolor: 0 }])], 4);
    expect(sana).toMatchObject({ cortar: true, bloquear: false });
    const lejana = reaccionSinSesion(
      [sesion("a", hace(20), "EJ-015", [{ dolor: 5 }]), sesion("b", hace(4), "EJ-015", [{ dolor: 1 }])],
      4,
    );
    expect(lejana.bloquear).toBe(false);
  });

  it("TST-F6-015 sin sesión en el historial, una sesión posterior a la serie con dolor 4 no cuenta como la anterior", () => {
    const futura = sesion("futura", AHORA + 2 * dia, "EJ-015", [{ dolor: 4 }]);
    expect(reaccionSinSesion([futura], 4)).toMatchObject({ cortar: true, bloquear: false });
  });

  it("TST-F6-013 una sesión anterior que sigue abierta (en curso) no es una 'terminada' y no cuenta como vecina", () => {
    const abierta = sesion("abierta", hace(4), "EJ-015", [{ dolor: 4 }]);
    abierta.sesion.estado = "en curso";
    expect(reaccionSinSesion([abierta], 4).bloquear).toBe(false);
  });

  it("TST-F6-010 un dolor inválido (NaN, 11, −1, 2,5) corta y además bloquea: ante la duda, frena y consulta", () => {
    for (const dolor of [Number.NaN, 11, -1, 2.5]) {
      const r = reaccionSinSesion([], dolor);
      expect(r, String(dolor)).toMatchObject({ cortar: true, bloquear: true, sugerirProfesional: true });
    }
  });

  it("TST-F6-011 un dolor válido de 3 sigue sin cortar ni bloquear aunque la sesión no esté en el historial", () => {
    expect(reaccionSinSesion([], 3)).toMatchObject({ cortar: false, bloquear: false });
  });
});

describe("reconciliarBloqueos al abrir (DES-D3-04)", () => {
  const fecha = (b: Bloqueo[]) => b.map((x) => x.fecha);

  it("TST-F6-013 agrega el bloqueo que falta, con el id de la serie que lo causó y la fecha de ahora", () => {
    const h = juntar(
      sesion("antes", hace(4), "EJ-015", [{ dolor: 4 }]),
      sesion("hoy", hace(0), "EJ-015", [{}, { dolor: 5 }]),
    );
    const nuevos = reconciliarBloqueos(h.sesiones, h.series, [], [], AHORA);
    expect(nuevos).toEqual([{ id: "hoy:0:EJ-015:2", ejercicioId: "EJ-015", fecha: AHORA }]);
  });

  it("TST-F6-013 dolor de 7 o más agrega el bloqueo con el id de la primera de esas series, una sola vez", () => {
    const h = juntar(sesion("hoy", hace(0), "EJ-015", [{ dolor: 8 }, { dolor: 9 }]));
    const nuevos = reconciliarBloqueos(h.sesiones, h.series, [], [], AHORA);
    // La segunda serie ya está cubierta por la primera: no hace falta un segundo bloqueo.
    expect(nuevos.map((b) => b.id)).toEqual(["hoy:0:EJ-015:1"]);
  });

  it("TST-F6-013 es idempotente: con el bloqueo ya escrito no agrega nada ni mueve su fecha", () => {
    const h = juntar(sesion("hoy", hace(0), "EJ-015", [{ dolor: 8 }]));
    const existente: Bloqueo = { id: "hoy:0:EJ-015:1", ejercicioId: "EJ-015", fecha: hace(1) };
    expect(reconciliarBloqueos(h.sesiones, h.series, [existente], [], AHORA)).toEqual([]);
    const una = reconciliarBloqueos(h.sesiones, h.series, [], [], AHORA);
    expect(reconciliarBloqueos(h.sesiones, h.series, una, [], AHORA)).toEqual([]);
  });

  it("TST-F6-015 sin dos sesiones seguidas con 4, o con un 3, no agrega nada", () => {
    const h = juntar(
      sesion("a", hace(20), "EJ-015", [{ dolor: 4 }]),
      sesion("b", hace(13), "EJ-015", [{ dolor: 3 }]),
      sesion("c", hace(6), "EJ-015", [{ dolor: 4 }]),
    );
    expect(reconciliarBloqueos(h.sesiones, h.series, [], [], AHORA)).toEqual([]);
  });

  it("TST-F6-014 no vuelve a bloquear lo que la persona ya desbloqueó después de esa serie", () => {
    const h = juntar(sesion("a", hace(10), "EJ-015", [{ dolor: 8 }]));
    const desbloqueo = [{ ejercicioId: "EJ-015", fecha: hace(5) }];
    expect(reconciliarBloqueos(h.sesiones, h.series, [], desbloqueo, AHORA)).toEqual([]);
    expect(
      fecha(reconciliarBloqueos(h.sesiones, h.series, [], [{ ejercicioId: "EJ-015", fecha: hace(20) }], AHORA)),
    ).toEqual([AHORA]);
  });

  it("TST-F6-014 una serie con dolor 8 de una sesión cargada después del desbloqueo se compara por cuándo se escribió, no por su hora de origen", () => {
    // La sesión es de hace 10 días, pero se cargó hace 2: el desbloqueo de hace 5 es anterior a esa escritura.
    const cargada = sesion("vieja", hace(10), "EJ-015", [{ dolor: 8 }]);
    cargada.sesion.estado = "completa";
    cargada.sesion.cargadaDespues = true;
    cargada.sesion.creadaEn = hace(2);
    const h = juntar(cargada);
    const desbloqueo = [{ ejercicioId: "EJ-015", fecha: hace(5) }];
    expect(reconciliarBloqueos(h.sesiones, h.series, [], desbloqueo, AHORA)).toEqual([
      { id: "vieja:0:EJ-015:1", ejercicioId: "EJ-015", fecha: AHORA },
    ]);
    // Si el desbloqueo es posterior a la escritura (hace 1 día), sí quedó levantado.
    expect(reconciliarBloqueos(h.sesiones, h.series, [], [{ ejercicioId: "EJ-015", fecha: hace(1) }], AHORA)).toEqual(
      [],
    );
  });

  it("TST-F6-014 una sesión normal sigue comparándose por la hora de la serie, aunque su creadaEn sea anterior al desbloqueo", () => {
    const normal = sesion("hoy2", hace(10), "EJ-015", [{ dolor: 8 }]);
    const h = juntar(normal);
    expect(reconciliarBloqueos(h.sesiones, h.series, [], [{ ejercicioId: "EJ-015", fecha: hace(5) }], AHORA)).toEqual(
      [],
    );
  });

  it("TST-F6-013 un dolor inválido también dispara el bloqueo que falta (misma regla que al confirmar la serie)", () => {
    const h = juntar(sesion("hoy", hace(0), "EJ-015", [{ dolor: Number.NaN }]));
    expect(reconciliarBloqueos(h.sesiones, h.series, [], [], AHORA).map((b) => b.id)).toEqual(["hoy:0:EJ-015:1"]);
  });

  it("TST-F6-013 el orden de las listas de entrada no cambia el resultado", () => {
    const h = juntar(
      sesion("antes", hace(4), "EJ-015", [{ dolor: 4 }]),
      sesion("hoy", hace(0), "EJ-015", [{ dolor: 4 }, { dolor: 7 }]),
    );
    const normal = reconciliarBloqueos(h.sesiones, h.series, [], [], AHORA);
    const revés = reconciliarBloqueos([...h.sesiones].reverse(), [...h.series].reverse(), [], [], AHORA);
    expect(revés).toEqual(normal);
  });
});

describe("estadoEjercicio y desbloqueo (REQ-F6-05)", () => {
  const bloqueo = (ejercicioId: string, fecha: number): Bloqueo => ({
    id: `${ejercicioId}:${fecha}`,
    ejercicioId,
    fecha,
  });

  it("TST-F6-014 un ejercicio bloqueado sin confirmar el aviso sigue bloqueado (no se agrega a una sesión)", () => {
    expect(estadoEjercicio("EJ-015", [bloqueo("EJ-015", hace(3))], [])).toBe("bloqueado");
    expect(estadoEjercicio("EJ-016", [bloqueo("EJ-015", hace(3))], [])).toBe("libre");
    expect(estadoEjercicio("EJ-015", [], [])).toBe("libre");
  });

  it("TST-F6-014 solo lo desbloquea una confirmación posterior; una del mismo instante o anterior no alcanza", () => {
    const b = bloqueo("EJ-015", hace(3));
    expect(estadoEjercicio("EJ-015", [b], [{ ejercicioId: "EJ-015", fecha: hace(2) }])).toBe("libre");
    expect(estadoEjercicio("EJ-015", [b], [{ ejercicioId: "EJ-015", fecha: hace(3) }])).toBe("bloqueado");
    expect(estadoEjercicio("EJ-015", [b], [{ ejercicioId: "EJ-015", fecha: hace(9) }])).toBe("bloqueado");
    expect(estadoEjercicio("EJ-015", [b], [{ ejercicioId: "EJ-016", fecha: hace(1) }])).toBe("bloqueado");
  });

  it("TST-F6-014 un bloqueo nuevo después de un desbloqueo vuelve a bloquear", () => {
    const bs = [bloqueo("EJ-015", hace(30)), bloqueo("EJ-015", hace(2))];
    expect(estadoEjercicio("EJ-015", bs, [{ ejercicioId: "EJ-015", fecha: hace(10) }])).toBe("bloqueado");
  });

  it("TST-F6-045 los desbloqueos salen de las confirmaciones de tipo desbloqueo", () => {
    const filas: Confirmacion[] = [
      { id: "c1", tipo: CONFIRMACION_DESBLOQUEO, ejercicioId: "EJ-015", zona: null, fecha: hace(1) },
      { id: "c2", tipo: "mantener-carga-alta", ejercicioId: "EJ-016", zona: null, fecha: hace(1) },
    ];
    expect(desbloqueosDe(filas)).toEqual([{ ejercicioId: "EJ-015", fecha: hace(1) }]);
  });

  const peso: EjercicioCarga = {
    id: "EJ-015",
    patron: "bisagra de cadera",
    modo: "kg",
    paso: 250,
    cargaMinima: 2000,
    cargaAltaPara: [],
    estandar: null,
  };
  const contexto = (desbloqueos: ContextoCarga["desbloqueos"]): ContextoCarga => ({
    zonasDeclaradas: [],
    modoPrudente: false,
    patrones: { "EJ-015": "bisagra de cadera" },
    desbloqueos,
    experiencia: "intermedio",
    sexo: "hombre",
    pesoCorporal: 75,
    marca1RM: null,
    rutina: null,
  });
  const centenar = (id: string, inicio: number, kg: number) => {
    const p = sesion(id, inicio, "EJ-015", [{ reps: 10 }, { reps: 10 }, { reps: 10 }]);
    return { ...p, series: p.series.map((s) => ({ ...s, carga: kg * 100, cargaIngresada: kg })) };
  };

  it("TST-F6-045 el peso muerto bloqueado con 100 kg y paso de 2,5 kg se desbloquea y vuelve en 70 kg, con topes estrictos", () => {
    const h = juntar(centenar("p", hace(12), 100));
    const confirmacion: Confirmacion = {
      id: "d",
      tipo: CONFIRMACION_DESBLOQUEO,
      ejercicioId: "EJ-015",
      zona: null,
      fecha: hace(1),
    };
    const s = sugerirCarga(peso, h, contexto(desbloqueosDe([confirmacion])), AHORA);
    expect(s.carga).toBe(7000);
    expect(s.regla).toBe("bajada-desbloqueo");
    expect(s.datos.estricto).toBe(true);
    expect(s.datos.rirExigido).toBe(3);
  });

  it("TST-F6-046 desbloqueado hace 15 días, sin zona ni modo prudente y con RIR 2: topes normales y la carga sube", () => {
    const h = juntar(centenar("a", hace(30), 100), centenar("b", hace(3), 70));
    const s = sugerirCarga(peso, h, contexto([{ ejercicioId: "EJ-015", fecha: hace(15) }]), AHORA);
    expect(s.datos.estricto).toBe(false);
    expect(Number(s.carga)).toBeGreaterThan(7000);
    expect(Number(s.carga) * 1000).toBeLessThanOrEqual(7000 * 1050);
  });
});
