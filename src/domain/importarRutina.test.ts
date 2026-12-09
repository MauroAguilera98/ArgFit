// REQ-F4-31 · TST-F4-104 · TST-F4-105 · TST-F4-106 · TST-F4-107 · TASK-F4-23 · DES-F4-11 · DES-F4-05 · TST-F2-044 · TST-F2-047 · TASK-F2-14
// Revisión de una rutina pegada: lo que se importa tal cual, lo que queda afuera, lo que se pregunta (zona, dolor, equipo o
// lugar) con la alternativa del creador, y cómo queda la rutina con cada elección. Invariantes, no fotos del texto.
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import { alternativaPara, disponible, MAQUINA_MULTIUSO, remoInvertidoSinBarra } from "./disponible";
import {
  armarImportada,
  claveDe,
  type EjercicioRevisado,
  eleccionInicial,
  nombreImportado,
  type PerfilImportar,
  type RutinaImportada,
  revisarRutina,
  SUFIJO_IMPORTADA,
  validarImportada,
} from "./importarRutina";
import { type DiaRutina, MOTIVO_BLOQUEADO, marcasDeRutina, NOMBRE_RUTINA_MAX } from "./rutinaPropia";
import { leerRutinaTexto, type RutinaLeida, rutinaATexto } from "./rutinaTexto";
import type { EjercicioDeRutina } from "./tipos";

const ej = (ejercicioId: string, o: Partial<EjercicioDeRutina> = {}): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
  ...o,
});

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

const GIMNASIO_SIN_ZONAS: PerfilImportar = { lugar: "gimnasio", equipo: [], zonasSensibles: ["ninguna"] };

const leida = (texto: string): RutinaLeida => {
  const r = leerRutinaTexto(texto);
  if (!r.ok) throw new Error(r.motivo);
  return r.rutina;
};

const unDia = (...ids: string[]): RutinaLeida =>
  leida(rutinaATexto({ nombre: "Prueba", dias: [{ nombre: "Día 1", ejercicios: ids.map((id) => ej(id)) }] }));

const revisados = (r: ReturnType<typeof revisarRutina>): EjercicioRevisado[] => r.dias.flatMap((d) => d.ejercicios);

describe("revisar una rutina pegada (REQ-F4-31, DES-F4-11)", () => {
  it("TST-F4-104 sin zonas y con el equipo, exportar → leer → revisar → armar da la misma rutina, sin preguntas", () => {
    const revision = revisarRutina(leida(rutinaATexto(TORSO_Y_PIERNA)), GIMNASIO_SIN_ZONAS, []);
    expect(revision.nombre).toBe("Torso y pierna");
    expect(revisados(revision).every((e) => e.estado === "ok")).toBe(true);
    const r = armarImportada(revision, {});
    expect(r.dias).toEqual(TORSO_Y_PIERNA.dias);
    expect(r.diasVacios).toEqual([]);
    expect(r.desbloquear).toEqual([]);
  });

  it("TST-F4-106 lumbar declarada y peso muerto con barra: motivo en palabras simples, alternativa elegida y, si se deja, la marca", () => {
    const perfil: PerfilImportar = { lugar: "gimnasio", equipo: [], zonasSensibles: ["lumbar"] };
    const revision = revisarRutina(unDia("EJ-015", "EJ-025"), perfil, []);
    const [peso, press] = revisados(revision);
    expect(press?.estado).toBe("ok");
    if (peso?.estado !== "revisar") throw new Error("debía pedir revisión");
    expect(peso.motivos.map((m) => m.tipo)).toEqual(["zona"]);
    expect(peso.motivos[0]?.texto.toLowerCase()).toContain("carga mucho la zona lumbar, que marcaste como sensible");
    expect(peso.alternativa).not.toBeNull();
    const alt = ejercicioPorId(peso.alternativa?.id ?? "");
    expect(alt?.cargaAltaPara).not.toContain("lumbar");
    expect(alt?.nombre).toBe(peso.alternativa?.nombre);

    // Sin tocar nada se guarda la alternativa (elegida de entrada).
    const cambiada = armarImportada(revision, {});
    expect(cambiada.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual([alt?.id, "EJ-025"]);
    // Series, rango y descanso pasan a la alternativa tal cual.
    expect({ ...cambiada.dias[0]?.ejercicios[0], ejercicioId: "EJ-015" }).toEqual(ej("EJ-015"));

    // "Dejar el original": queda el peso muerto y lleva la misma marca de carga alta que en el creador.
    const dejada = armarImportada(revision, { [claveDe(0, 0)]: "dejar" });
    expect(dejada.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-015", "EJ-025"]);
    expect(dejada.desbloquear).toEqual([]);
    const marcas = marcasDeRutina(dejada.dias, perfil, [], []);
    expect(marcas.find((m) => m.ejercicioId === "EJ-015")?.zonas).toEqual(["lumbar"]);
  });

  it("TST-F4-106 pausado por dolor: lo dice y, si se deja, pasa por el mismo desbloqueo que en el creador", () => {
    const revision = revisarRutina(unDia("EJ-025"), GIMNASIO_SIN_ZONAS, ["EJ-025"]);
    const [press] = revisados(revision);
    if (press?.estado !== "revisar") throw new Error("debía pedir revisión");
    expect(press.motivos.map((m) => m.tipo)).toEqual(["dolor"]);
    expect(press.motivos[0]?.texto).toMatch(/dolor/);
    expect(press.siSeDeja).toBe(MOTIVO_BLOQUEADO);
    expect(press.alternativa?.id).not.toBe("EJ-025");
    expect(armarImportada(revision, {}).desbloquear).toEqual([]);
    const dejada = armarImportada(revision, { [claveDe(0, 0)]: "dejar" });
    expect(dejada.desbloquear).toEqual(["EJ-025"]);
    expect(dejada.dias[0]?.ejercicios[0]?.ejercicioId).toBe("EJ-025");
  });

  it("TST-F4-106 pausado por dolor y sin alternativa: 'Quitarlo de la rutina' de entrada; dejarlo pide el desbloqueo", () => {
    // Todo pausado menos la sentadilla: el press no tiene alternativa.
    const pausados = BIBLIOTECA.filter((e) => e.id !== "EJ-001").map((e) => e.id);
    const revision = revisarRutina(unDia("EJ-025", "EJ-001"), GIMNASIO_SIN_ZONAS, pausados);
    const [press] = revisados(revision);
    if (press?.estado !== "revisar") throw new Error("debía pedir revisión");
    expect(press.alternativa).toBeNull();
    expect(press.siSeDeja).toBe(MOTIVO_BLOQUEADO);
    expect(eleccionInicial(press)).toBe("quitar");
    // Sin elegir nada no se desbloquea: el pausado sale de la rutina.
    const deEntrada = armarImportada(revision, {});
    expect(deEntrada.desbloquear).toEqual([]);
    expect(deEntrada.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-001"]);
    expect(armarImportada(revision, { [claveDe(0, 0)]: "quitar" })).toEqual(deEntrada);
    const dejada = armarImportada(revision, { [claveDe(0, 0)]: "dejar" });
    expect(dejada.desbloquear).toEqual(["EJ-025"]);
    expect(dejada.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-025", "EJ-001"]);
    // Si quitarlo deja el día vacío, vale la regla de siempre: dice cuál y no se guarda.
    const solo = armarImportada(revisarRutina(unDia("EJ-025"), GIMNASIO_SIN_ZONAS, pausados), {});
    expect(solo.diasVacios).toEqual(["Día 1"]);
    expect(solo.desbloquear).toEqual([]);
    expect(validarImportada("Prueba", solo).ok).toBe(false);
  });

  it("TST-F4-106 sin alternativa y sin dolor se deja de entrada (solo se da el motivo)", () => {
    const casa: PerfilImportar = { lugar: "casa", equipo: [], zonasSensibles: ["ninguna"] };
    const otros = BIBLIOTECA.filter((e) => e.id !== "EJ-025").map((e) => e.id);
    const revision = revisarRutina(unDia("EJ-025"), casa, otros);
    const [press] = revisados(revision);
    if (press?.estado !== "revisar") throw new Error("debía pedir revisión");
    expect(press.alternativa).toBeNull();
    expect(press.motivos.map((m) => m.tipo)).toEqual(["equipo"]);
    expect(eleccionInicial(press)).toBe("dejar");
    expect(armarImportada(revision, {}).dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-025"]);
  });

  it("TST-F4-105 al revisar corre la misma validación que 'Guardar rutina': lo que no entra no pasa", () => {
    const revision = revisarRutina(leida(rutinaATexto(TORSO_Y_PIERNA)), GIMNASIO_SIN_ZONAS, []);
    const armada = armarImportada(revision, {});
    expect(validarImportada("Torso y pierna", armada)).toEqual({ ok: true });
    // Lo armado tiene que entrar en los rangos de REQ-F4-03, como pide "Guardar rutina" (DES-F4-11).
    const segundos: RutinaImportada = {
      dias: [{ nombre: "D", ejercicios: [ej("EJ-025", { repsMin: 300, repsMax: 600 })] }],
      diasVacios: [],
      desbloquear: [],
    };
    const v = validarImportada("P", segundos);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.motivo).toMatch(/repeticiones/);
    expect(validarImportada("x".repeat(NOMBRE_RUTINA_MAX + 1), armada).ok).toBe(false);
  });

  it("TST-F4-106 en casa: el equipo que no tiene y lo que es de gimnasio se preguntan con una alternativa que sí puede hacer", () => {
    const casa: PerfilImportar = { lugar: "casa", equipo: ["mancuernas"], zonasSensibles: ["ninguna"] };
    // Dominadas (piden barra de dominadas) y jalón en polea (de gimnasio).
    const revision = revisarRutina(unDia("EJ-044", "EJ-047"), casa, []);
    const [press, jalon] = revisados(revision);
    for (const e of [press, jalon]) {
      if (e?.estado !== "revisar") throw new Error("debía pedir revisión");
      expect(e.motivos.map((m) => m.tipo)).toEqual(["equipo"]);
      const alt = ejercicioPorId(e.alternativa?.id ?? "");
      if (alt === undefined) continue;
      expect(disponible(alt, casa) && !remoInvertidoSinBarra(alt, casa)).toBe(true);
    }
    if (press?.estado === "revisar") expect(press.motivos[0]?.texto).toMatch(/barra de dominadas.*equipo/);
    if (jalon?.estado === "revisar") expect(jalon.motivos[0]?.texto).toMatch(/gimnasio/);
  });

  it("TST-F4-106 propiedad: ninguna alternativa propuesta choca con zonas, dolor, equipo ni con otro ejercicio del día", () => {
    const zonasPosibles = ["lumbar", "hombro", "rodilla", "cadera", "codo", "muñeca"];
    const equipos = ["mancuernas", "bandas", "barra", "barra de dominadas", "polea", "máquina"];
    const fuerza = BIBLIOTECA.filter((e) => e.tipo === "fuerza");
    let semilla = 7;
    const azar = () => {
      semilla = (semilla * 1_103_515_245 + 12_345) % 2_147_483_648;
      return semilla / 2_147_483_648;
    };
    for (let vuelta = 0; vuelta < 200; vuelta++) {
      const perfil: PerfilImportar = {
        lugar: azar() < 0.5 ? "casa" : "gimnasio",
        equipo: equipos.filter(() => azar() < 0.4),
        zonasSensibles: zonasPosibles.filter(() => azar() < 0.3),
      };
      if (perfil.zonasSensibles.length === 0) perfil.zonasSensibles = ["ninguna"];
      const ids = [...new Set(Array.from({ length: 6 }, () => fuerza[Math.floor(azar() * fuerza.length)]?.id ?? ""))];
      const bloqueados = ids.filter(() => azar() < 0.2);
      const revision = revisarRutina(unDia(...ids), perfil, bloqueados);
      const finales = armarImportada(revision, {}).dias[0]?.ejercicios.map((e) => e.ejercicioId) ?? [];
      // Con todo cambiado, el día no repite ejercicios.
      expect(new Set(finales).size).toBe(finales.length);
      for (const e of revisados(revision)) {
        if (e.estado !== "revisar" || e.alternativa === null) continue;
        const alt = ejercicioPorId(e.alternativa.id);
        if (alt === undefined) throw new Error("alternativa fuera de la biblioteca");
        expect(disponible(alt, perfil) && !remoInvertidoSinBarra(alt, perfil)).toBe(true);
        expect(alt.cargaAltaPara.some((z) => perfil.zonasSensibles.includes(z))).toBe(false);
        expect(bloqueados).not.toContain(alt.id);
        expect(ids).not.toContain(alt.id);
      }
    }
  });

  it("TST-F2-044 gimnasio + rodilla: importar la sentadilla frontal propone la misma alternativa que la Biblioteca (la prensa)", () => {
    const perfil: PerfilImportar = { lugar: "gimnasio", equipo: [], zonasSensibles: ["rodilla"] };
    const frontal = ejercicioPorId("EJ-002");
    if (frontal === undefined) throw new Error("falta EJ-002");
    const [e] = revisados(revisarRutina(unDia("EJ-002"), perfil, []));
    if (e?.estado !== "revisar") throw new Error("debía pedir revisión");
    expect(e.alternativa?.id).toBe("EJ-006");
    expect(e.alternativa?.id).toBe(alternativaPara(frontal, ["rodilla"], perfil, [])?.id);
  });

  it("TST-F2-044 motivo solo de equipo: la misma alternativa que alternativaPara sin zonas ni bloqueos", () => {
    const casa: PerfilImportar = { lugar: "casa", equipo: [MAQUINA_MULTIUSO], zonasSensibles: ["ninguna"] };
    const sentadilla = ejercicioPorId("EJ-001");
    if (sentadilla === undefined) throw new Error("falta EJ-001");
    const [e] = revisados(revisarRutina(unDia("EJ-001"), casa, []));
    if (e?.estado !== "revisar") throw new Error("debía pedir revisión");
    expect(e.motivos.map((m) => m.tipo)).toEqual(["equipo"]);
    const esperada = alternativaPara(sentadilla, [], casa, []);
    expect(esperada).not.toBeNull();
    expect(e.alternativa?.id).toBe(esperada?.id);
  });

  it("TST-F2-047 con el ejercicio pausado de verdad, la alternativa no carga ninguna de sus zonas", () => {
    const perfil: PerfilImportar = { lugar: "gimnasio", equipo: [], zonasSensibles: ["rodilla"] };
    const frontal = ejercicioPorId("EJ-002");
    if (frontal === undefined) throw new Error("falta EJ-002");
    const [e] = revisados(revisarRutina(unDia("EJ-002"), perfil, ["EJ-002"]));
    if (e?.estado !== "revisar") throw new Error("debía pedir revisión");
    const alt = ejercicioPorId(e.alternativa?.id ?? "");
    if (alt === undefined) throw new Error("debía haber alternativa");
    expect(alt.patron).toBe(frontal.patron);
    expect(alt.cargaAltaPara.filter((z) => frontal.cargaAltaPara.includes(z))).toEqual([]);
    expect(e.alternativa?.id).toBe(alternativaPara(frontal, ["rodilla"], perfil, ["EJ-002"])?.id);
  });

  it("TST-F2-044 dos ejercicios del mismo día con la misma alternativa natural: no se repite", () => {
    const perfil: PerfilImportar = { lugar: "gimnasio", equipo: [], zonasSensibles: ["rodilla"] };
    const natural = (id: string) => {
      const f = ejercicioPorId(id);
      return f === undefined ? null : (alternativaPara(f, ["rodilla"], perfil, [])?.id ?? null);
    };
    expect(natural("EJ-001")).not.toBeNull();
    expect(natural("EJ-001")).toBe(natural("EJ-002"));
    const revision = revisarRutina(unDia("EJ-001", "EJ-002"), perfil, []);
    const alts = revisados(revision).map((e) => (e.estado === "revisar" ? e.alternativa?.id : undefined));
    expect(alts[0]).toBe(natural("EJ-001"));
    expect(alts[1]).not.toBe(alts[0]);
    expect(["EJ-001", "EJ-002"]).not.toContain(alts[1]);
    const finales = armarImportada(revision, {}).dias[0]?.ejercicios.map((e) => e.ejercicioId) ?? [];
    expect(new Set(finales).size).toBe(finales.length);
  });

  it("TST-F4-107 el propio y el código que no existe quedan afuera con sus nombres, y el día que queda vacío no se guarda", () => {
    const texto =
      "ArgFit · rutina v1\nMía\nDía 1 · Raros\n- Remo en mi máquina · 3 × 8-12 · 60 s [propio]\n- Inventado · 3 × 8-12 · 60 s [EJ-999]\nDía 2 · Bien\n- Press banca con barra · 3 × 8-12 · 60 s [EJ-025]\n";
    const revision = revisarRutina(leida(texto), GIMNASIO_SIN_ZONAS, []);
    expect(revision.dias[0]?.ejercicios).toEqual([
      { estado: "afuera", nombre: "Remo en mi máquina", razon: "propio" },
      { estado: "afuera", nombre: "Inventado", razon: "desconocido" },
    ]);
    const r = armarImportada(revision, {});
    expect(r.diasVacios).toEqual(["Raros"]);
    expect(r.dias[1]?.ejercicios).toHaveLength(1);
  });

  it("TST-F4-105 un texto que no es una rutina no llega a la revisión", () => {
    expect(leerRutinaTexto("hola").ok).toBe(false);
  });
});

describe("nombre de la rutina importada (REQ-F4-31)", () => {
  it("TST-F4-104 con un nombre repetido suma ' (importada)' y entra en 60 letras", () => {
    expect(nombreImportado("Torso y pierna", ["Otra"])).toBe("Torso y pierna");
    expect(nombreImportado("Torso y pierna", ["torso y pierna"])).toBe(`Torso y pierna${SUFIJO_IMPORTADA}`);
    expect(nombreImportado("Torso y pierna", ["Torso y pierna", "Torso y pierna (importada)"])).toBe(
      "Torso y pierna (importada 2)",
    );
    const largo = "x".repeat(NOMBRE_RUTINA_MAX);
    const nuevo = nombreImportado(largo, [largo]);
    expect(nuevo.length).toBeLessThanOrEqual(NOMBRE_RUTINA_MAX);
    expect(nuevo.endsWith(SUFIJO_IMPORTADA)).toBe(true);
  });
});
