// REQ-F10-03 · TST-F10-005 · TASK-F10-11 · DES-F10-01 · TASK-D4-61 · TASK-D4-63 · TASK-D4-79
// REQ-F10-13 · TST-F10-028 · TASK-D4-58
// REQ-F10-12 · TST-F10-026 · TST-F10-027 · TASK-F10-06 · TASK-D4-51 · REQ-F8-10 · TST-F8-024 · TASK-D4-53 · DES-D4-36
// REQ-F10-11 · TST-F10-024 · TASK-F10-05
// REQ-F10-08 · REQ-F10-10 · TST-F10-015 · TST-F10-016 · TST-F10-019 · TST-F10-020 · TASK-F10-09
// REQ-F10-07 · REQ-F10-08 · REQ-F10-09 · REQ-F10-10 · TST-F10-013 · TST-F10-014 · TST-F10-015 · TST-F10-016 · TST-F10-017 · TST-F10-018 · TST-F10-019 · TST-F10-020 · TASK-F10-03
// REQ-F10-09 · TST-F10-021 · TST-F10-022 · TST-F10-023 · TASK-F10-04
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { rangoDe } from "../../domain/atributos";
import { estadoSemana, type HechosSemana } from "../../domain/semana";
import { sumarDias } from "../../domain/tiempo";
import type { Pausa, Plan, PuntajeMedido, Serie, Sesion, VersionRutina } from "../../domain/tipos";
import { Semana } from "../misiones/Semana";
import { Evolucion } from "./Evolucion";
import { type DatosResumen, ResumenEvolucion } from "./ResumenEvolucion";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
beforeEach(() => {
  try {
    sessionStorage.clear();
  } catch {
    // sin almacenamiento
  }
});

const local = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();
const HOY = local(2026, 12, 2);
const LUNES = "2026-11-30";
const plan: Plan = { id: "p", desde: local(2026, 1, 1), versionRutinaId: "v1", diasSemana: [1, 3, 5], movimientos: [] };
const version: VersionRutina = {
  id: "v1",
  rutinaId: "r1",
  creadaEn: 1,
  dias: [
    { nombre: "Empuje", ejercicios: [] },
    { nombre: "Tirón", ejercicios: [] },
  ],
};
const idEj = (nombre: string) => {
  const f = BIBLIOTECA.find((e) => e.nombre === nombre);
  if (f === undefined) throw new Error(nombre);
  return f.id;
};
const BANCA = idEj("Press banca con barra");
const REMO = idEj("Remo con mancuerna a una mano apoyado en banco");

const sesion = (id: string, dia: string, o: Partial<Sesion> = {}): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: dia,
  inicio: local(2026, 1, 1, 10),
  fin: local(2026, 1, 1, 11),
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: "v1",
  diaDeRutina: 0,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
  ...o,
});
const serie = (sesionId: string, dia: string, ejercicioId: string, n: number, o: Partial<Serie> = {}): Serie => ({
  id: `${sesionId}:0:${ejercicioId}:${n}`,
  sesionId,
  ejercicioId,
  diaLogico: dia,
  carga: 6_000,
  cargaIngresada: 60,
  unidad: "kg",
  reps: 8,
  segundos: null,
  // Sin RIR anotado (cuenta 0, PAR-24, TASK-F7-06): los 1RM de estos ejemplos son los de una serie al fallo.
  rir: null,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: n,
  ...o,
});

const base = (o: Partial<DatosResumen> = {}): DatosResumen => ({
  sesiones: [],
  series: [],
  planes: [plan],
  pausas: [],
  versiones: [version],
  propios: [],
  unidad: "kg",
  ahoraEf: HOY,
  ...o,
});
const ver = (d: DatosResumen) =>
  render(
    <Router hook={memoryLocation({ path: "/evolucion" }).hook}>
      <ResumenEvolucion datos={d} />
    </Router>,
  );
const elegirPeriodo = (nombre: string) => fireEvent.click(screen.getByRole("button", { name: nombre }));

/** 9 sesiones en las 3 primeras semanas del mes (3 por semana: la semana se cumple con 2 de 3) y ninguna en la actual. */
const nueveSesiones = () => {
  const lunes = [sumarDias(LUNES, -21), sumarDias(LUNES, -14), sumarDias(LUNES, -7)];
  const sesiones = lunes.flatMap((l, i) => [0, 2, 4].map((d, j) => sesion(`s${i}${j}`, sumarDias(l, d))));
  return { sesiones, series: sesiones.map((s) => serie(s.id, s.diaLogico, BANCA, 1)) };
};

describe("período y resumen (REQ-F10-07)", () => {
  it("TST-F10-013 abre con Mes elegido y dice las semanas cumplidas del período, sin la cantidad de sesiones", () => {
    ver(base(nueveSesiones()));
    expect(screen.getByRole("button", { name: "Mes" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Semana" })).toHaveAttribute("aria-pressed", "false");
    const cifras = Array.from(document.querySelectorAll(".evolucion-cifras div"), (d) => d.textContent);
    // Sin "Sesiones de fuerza" debajo de la constancia (pedido de Mauro, 2026-12-12).
    expect(cifras).toEqual(["Semanas cumplidas3 de 4"]);
    expect(screen.queryByText("Sesiones de fuerza")).toBeNull();
  });

  it('TST-F10-013 el selector de arriba no repite "Tu constancia" con un rótulo a la vista, se nombra para el lector de pantalla, y las cifras van en la tarjeta de la constancia (TASK-D4-61, TASK-D4-79)', () => {
    const { container } = ver(base(nueveSesiones()));
    expect(screen.queryByText("Resumen y constancia")).toBeNull();
    expect(screen.getByRole("group", { name: "Período del resumen" })).toBeInTheDocument();
    expect(container.querySelector("legend")).toHaveClass("solo-lector");
    const tarjeta = container.querySelector(".evolucion-tarjeta") as Element;
    expect(tarjeta).toContainElement(container.querySelector(".constancia"));
    expect(tarjeta).toContainElement(container.querySelector(".evolucion-cifras"));
  });

  it("TST-F10-013 el período elegido se recuerda en la pestaña al volver a abrir la pantalla", () => {
    ver(base(nueveSesiones()));
    elegirPeriodo("3 meses");
    cleanup();
    ver(base(nueveSesiones()));
    expect(screen.getByRole("button", { name: "3 meses" })).toHaveAttribute("aria-pressed", "true");
  });

  it("TST-F10-013 sin almacenamiento de la pestaña la pantalla abre igual con Mes y cambiar de período no rompe", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("sin acceso");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("sin acceso");
    });
    ver(base(nueveSesiones()));
    expect(screen.getByRole("button", { name: "Mes" })).toHaveAttribute("aria-pressed", "true");
    elegirPeriodo("Semana");
    expect(screen.getByRole("button", { name: "Semana" })).toHaveAttribute("aria-pressed", "true");
  });

  it("TST-F10-014 con sesiones solo de hace 2 meses, Semana dice que no hay sesiones en este período y no un 0", () => {
    const viejas = [sesion("v1", "2026-10-05")];
    ver(base({ sesiones: viejas, series: [serie("v1", "2026-10-05", BANCA, 1)] }));
    elegirPeriodo("Semana");
    expect(screen.getByText(/No hay sesiones en este período/)).toBeInTheDocument();
    expect(screen.queryByText(/^0 sesiones/)).toBeNull();
    expect(screen.queryByText("Sesiones de fuerza")).toBeNull();
    expect(screen.queryByText("Todavía no entrenaste.")).toBeNull();
  });

  it("TST-F10-014 sin ninguna sesión en todo el historial dice 'Todavía no entrenaste' sin repetir el acceso al plan de la barra", () => {
    ver(base());
    expect(screen.getByText("Todavía no entrenaste.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Ir al plan" })).toBeNull();
    // Pedido de Mauro (2026-12-12): sin series igual se ven la figura y todos los músculos, en gris, para ubicarlos.
    const bloque = screen.getByRole("region", { name: "Series por músculo" });
    expect(within(bloque).getByRole("img", { name: "Figura del cuerpo, todavía sin series" })).toBeInTheDocument();
    expect(within(bloque).getByRole("button", { name: /^Pecho.*0 series$/ })).toBeInTheDocument();
  });

  it("TST-F10-014 sin ninguna sesión muestra la barra sin discos y qué la carga (DES-D4-07, ideas originales)", () => {
    ver(base());
    expect(screen.getAllByText("Tu primera sesión carga el primer par de discos.").length).toBeGreaterThan(0);
    const dibujo = document.querySelector(".barra-vacia-dibujo");
    expect(dibujo).toHaveAttribute("aria-hidden", "true");
    expect(dibujo?.querySelectorAll(".barra-semana-disco.cargado")).toHaveLength(0);
    expect(dibujo?.querySelectorAll(".barra-vacia-hueco")).toHaveLength(2);
  });
});

describe("constancia a todo el ancho, con el período marcado (REQ-F10-08)", () => {
  const total = (c: HTMLElement) => c.querySelector(".constancia-total");
  const rayaDelPeriodo = (c: HTMLElement) => c.querySelector(".constancia-periodo");
  const anchoDeRaya = (c: HTMLElement) => Number(rayaDelPeriodo(c)?.getAttribute("width"));
  const columnas = (c: HTMLElement) =>
    new Set([...c.querySelectorAll(".constancia-dia")].map((d) => d.getAttribute("x")));

  it("TST-F10-015 el mapa no se achica con el período: el total y la raya de abajo son del período, y no hay gráfico aparte", () => {
    const { container } = ver(base(nueveSesiones()));
    // Sin medir el ancho (jsdom) se ven 13 semanas; con cualquier período el mapa es el mismo.
    expect(columnas(container).size).toBe(13);
    expect(total(container)).toHaveTextContent("9 días entrenados en las últimas 4 semanas");
    const mes = anchoDeRaya(container);
    elegirPeriodo("3 meses");
    expect(columnas(container).size).toBe(13);
    expect(total(container)).toHaveTextContent("9 días entrenados en las últimas 13 semanas");
    expect(anchoDeRaya(container)).toBeGreaterThan(mes);
    elegirPeriodo("Semana");
    expect(columnas(container).size).toBe(13);
    expect(total(container)).toHaveTextContent("0 días entrenados en esta semana");
    expect(anchoDeRaya(container)).toBeLessThan(mes);
    expect(container.querySelector('.constancia-leyenda li[data-tipo="periodo"]')).toHaveTextContent("período elegido");
    // Sin el gráfico de barras ni su tabla (pedido de Mauro): el mapa ya lo dice.
    expect(screen.queryByText(/Sesiones por (semana|día)/)).toBeNull();
    expect(screen.queryByRole("table", { name: /Sesiones por/ })).toBeNull();
    // Los botones del período van arriba del mapa.
    const botones = container.querySelector(".evolucion-periodos") as Element;
    const mapa = container.querySelector(".constancia") as Element;
    expect(botones.compareDocumentPosition(mapa) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F10-015 con las flechas se va hacia atrás y se vuelve a hoy; una sesión vieja se puede abrir", () => {
    const vieja = sesion("vieja", "2026-06-02");
    const { container } = ver(base({ sesiones: [vieja, sesion("hoy", LUNES)], series: [] }));
    const antes = screen.getByRole("button", { name: "Semanas anteriores" });
    const despues = screen.getByRole("button", { name: "Semanas siguientes" });
    expect(despues).toBeDisabled();
    expect(container.querySelector(".constancia-rango")).toHaveTextContent("7 sep – 6 dic");
    expect(screen.queryByRole("button", { name: /2 jun/ })).toBeNull();
    fireEvent.click(antes);
    expect(container.querySelector(".constancia-rango")).toHaveTextContent("15 jun – 13 sep");
    fireEvent.click(antes);
    fireEvent.click(screen.getByRole("button", { name: /^martes 2 jun: 1 sesión$/ }));
    expect(screen.getByRole("region", { name: "Sesiones del martes 2 jun" })).toBeInTheDocument();
    // El total no cambia al moverse: es del período elegido.
    expect(total(container)).toHaveTextContent("1 día entrenado en las últimas 4 semanas");
    fireEvent.click(despues);
    fireEvent.click(despues);
    expect(despues).toBeDisabled();
    expect(container.querySelector(".constancia-rango")).toHaveTextContent("7 sep – 6 dic");
  });

  it("TST-F10-016 no se puede ir más de 12 meses atrás: la flecha se apaga y dice por qué; la pausa sigue marcada", () => {
    const pausa: Pausa = {
      id: "p",
      semanaDesde: "2026-11-16",
      semanaHasta: "2026-11-16",
      motivo: "",
      terminoAntes: false,
    };
    const { container } = ver(base({ ...nueveSesiones(), pausas: [pausa] }));
    expect([...container.querySelectorAll(".constancia-pausa")].map((f) => f.getAttribute("data-semana"))).toEqual([
      "2026-11-16",
    ]);
    expect(screen.queryByText("Se puede ver hasta 12 meses atrás.")).toBeNull();
    const antes = screen.getByRole("button", { name: "Semanas anteriores" });
    for (let i = 0; i < 10; i++) if (!(antes as HTMLButtonElement).disabled) fireEvent.click(antes);
    expect(antes).toBeDisabled();
    expect(screen.getByText("Se puede ver hasta 12 meses atrás.")).toBeInTheDocument();
    // La primera semana que se ve es la de hace 51 semanas: 52 en total con la actual.
    const dias = [...container.querySelectorAll(".constancia-dia")].map((d) => d.getAttribute("data-dia") as string);
    expect(dias[0]).toBe(sumarDias(LUNES, -51 * 7));
    // Fuera del período no hay raya ni cero en rojo.
    expect(rayaDelPeriodo(container)).toBeNull();
  });
});

describe("series por grupo (REQ-F10-09)", () => {
  const dia = sumarDias(LUNES, 1);
  const hechas = (n: number, id: string) => Array.from({ length: n }, (_x, i) => serie("s1", dia, id, i + 1));

  it("TST-F10-017 6 series de press de banca y 4 de remo dan Pecho con 6 series y Dorsales con 4", () => {
    ver(base({ sesiones: [sesion("s1", dia)], series: [...hechas(6, BANCA), ...hechas(4, REMO)] }));
    const bloque = screen.getByRole("region", { name: "Series por músculo" });
    const filas = within(bloque).getAllByRole("listitem");
    expect(filas[0]).toHaveTextContent(/Pecho.*6.*series/);
    expect(filas[1]).toHaveTextContent(/Dorsales.*4.*series/);
  });

  it("TST-F10-018 el calentamiento y las series para revisión no suman a Pecho; sin series el bloque lo dice y lista todo en 0", () => {
    const series = [
      serie("s1", dia, BANCA, 1, { calentamiento: true }),
      serie("s1", dia, BANCA, 2, { calentamiento: true }),
      serie("s1", dia, BANCA, 3, { reps: 0 }),
    ];
    ver(base({ sesiones: [sesion("s1", dia)], series }));
    const bloque = screen.getByRole("region", { name: "Series por músculo" });
    expect(within(bloque).getByText(/Todavía no hay series/)).toBeInTheDocument();
    const filas = within(bloque).getAllByRole("listitem");
    expect(filas[0]).toHaveTextContent(/^Pecho.*0 series$/);
    expect(filas.every((f) => f.hasAttribute("data-sin-series"))).toBe(true);
    expect(filas[0]?.querySelector<HTMLElement>(".evolucion-barra-relleno")?.style.width).toBe("0%");
  });
});

describe("series por grupo con el secundario a media serie (REQ-F10-09)", () => {
  const dia = sumarDias(LUNES, 1);
  const hechas = (n: number, id: string) => Array.from({ length: n }, (_x, i) => serie("s1", dia, id, i + 1));
  const bloque = () => screen.getByRole("region", { name: "Series por músculo" });

  it("TST-F10-021 6 series de press de banca dan Pecho 6, Hombros 3 y Tríceps 3, con coma decimal solo si hace falta y sin aclaración", () => {
    ver(base({ sesiones: [sesion("s1", dia)], series: hechas(6, BANCA) }));
    const filas = within(bloque()).getAllByRole("listitem");
    expect(filas[0]).toHaveTextContent(/^Pecho.*6 series$/);
    expect(filas[1]).toHaveTextContent(/^Hombros.*3 series$/);
    expect(filas[2]).toHaveTextContent(/^Tríceps.*3 series$/);
    // Después van los músculos sin series, en 0 (pedido de Mauro, 2026-12-12).
    expect(filas[3]).toHaveTextContent(/0 series$/);
    expect(filas[3]).toHaveAttribute("data-sin-series");
    // Pedido de Mauro: junto a la figura queda solo cómo elegir un músculo.
    expect(within(bloque()).queryByText(/el secundario cuenta media serie/i)).toBeNull();
    expect(within(bloque()).queryByText(/Más oscuro/)).toBeNull();
    expect(within(bloque()).getByText("Tocá un músculo de la lista para verlo en la imagen.")).toBeInTheDocument();
  });

  it("TST-F10-021 una media serie se escribe con coma decimal (4,5) y el ancho de la barra sigue al número", () => {
    const militar = idEj("Press militar de pie con barra");
    ver(base({ sesiones: [sesion("s1", dia)], series: [...hechas(3, BANCA), ...hechas(3, militar)] }));
    const filas = within(bloque()).getAllByRole("listitem");
    // Banca ×3: Pecho 3, Hombros anteriores 1,5, Tríceps 1,5. Militar ×3: Hombros anteriores 3, y a media serie Hombros
    // laterales, Tríceps, Trapecio superior y Abdominales → Hombros anteriores 4,5, Pecho 3, Tríceps 3, el resto 1,5.
    expect(filas[0]).toHaveTextContent(/^Hombros.*4,5 series$/);
    const relleno = (fila: HTMLElement) => fila.querySelector<HTMLElement>(".evolucion-barra-relleno")?.style.width;
    expect(relleno(filas[0] as HTMLElement)).toBe("100%");
    expect(relleno(filas[1] as HTMLElement)).toBe("67%");
  });

  it("TST-F10-022 el calentamiento y las series para revisión no suman a Pecho ni a sus secundarios; movilidad suma solo a Movilidad", () => {
    const series = [
      ...[1, 2, 3, 4].map((n) => serie("s1", dia, BANCA, n, { calentamiento: true })),
      ...[5, 6].map((n) => serie("s1", dia, BANCA, n, { reps: 0 })),
    ];
    ver(base({ sesiones: [sesion("s1", dia)], series }));
    expect(within(bloque()).getByText(/Todavía no hay series/)).toBeInTheDocument();
    expect(within(bloque()).getAllByRole("listitem")[0]).toHaveTextContent(/^Pecho.*0 series$/);
    cleanup();
    const dislocaciones = idEj("Dislocaciones de hombro con banda o palo");
    const movilidad = [1, 2].map((n) => serie("s1", dia, dislocaciones, n, { reps: null, segundos: 30, carga: 0 }));
    ver(base({ sesiones: [sesion("s1", dia)], series: movilidad }));
    const filas = within(bloque()).getAllByRole("listitem");
    expect(filas[0]).toHaveTextContent(/^Movilidad.*2 series$/);
    expect(filas[1]).toHaveTextContent(/0 series$/);
  });

  it("TST-F10-026 con series en el cuerpo, el bloque suma la figura y siguen las barras, sin vista de tabla", () => {
    ver(base({ sesiones: [sesion("s1", dia)], series: hechas(6, BANCA) }));
    expect(
      within(bloque()).getByRole("img", {
        name: /Pecho 6 series, Hombros 3 series \(Hombros anteriores 3\), Tríceps 3 series/,
      }),
    ).toBeInTheDocument();
    expect(within(bloque()).getByText("1 a 5 de 23")).toBeInTheDocument();
    expect(within(bloque()).queryByRole("button", { name: /tabla/i })).toBeNull();
    expect(within(bloque()).queryByRole("table")).toBeNull();
  });

  it("TST-F10-027 con series solo de movilidad la figura va sin pintar y siguen las barras", () => {
    const dislocaciones = idEj("Dislocaciones de hombro con banda o palo");
    const movilidad = [1, 2].map((n) => serie("s1", dia, dislocaciones, n, { reps: null, segundos: 30, carga: 0 }));
    ver(base({ sesiones: [sesion("s1", dia)], series: movilidad }));
    expect(within(bloque()).getByRole("img", { name: "Figura del cuerpo, todavía sin series" })).toBeInTheDocument();
    expect(within(bloque()).getAllByRole("listitem")[0]).toHaveTextContent(/^Movilidad.*2 series$/);
  });

  it("TST-F10-023 el bloque no muestra kilos por repeticiones, la palabra 'efectivas' ni una cantidad recomendada", () => {
    ver(base({ sesiones: [sesion("s1", dia)], series: [...hechas(6, BANCA), ...hechas(4, REMO)] }));
    const texto = bloque().textContent ?? "";
    expect(texto).not.toMatch(/efectiva/i);
    expect(texto).not.toMatch(/\bkg\b|\bkilos?\b|\blb\b|\breps?\b|×/i);
    expect(texto).not.toMatch(/recomend|objetivo|ideal|deberías|por semana/i);
  });
});

describe("lista de músculos de a cinco con flechas (REQ-F10-15)", () => {
  const dia = sumarDias(LUNES, 1);
  const hechas = (n: number, id: string) => Array.from({ length: n }, (_x, i) => serie("s1", dia, id, i + 1));
  const bloque = () => screen.getByRole("region", { name: "Series por músculo" });
  const nombres = () => {
    const filas = within(bloque()).getAllByRole("listitem");
    return filas.map((f) => f.querySelector(".evolucion-grupo-nombre")?.textContent);
  };

  it("TST-F10-034 con más de cinco músculos muestra cinco y las flechas pasan a los siguientes y vuelven", () => {
    ver(base({ sesiones: [sesion("s1", dia)], series: [...hechas(6, BANCA), ...hechas(4, REMO)] }));
    // Banca ×6: Pecho 6, Hombros anteriores 3, Tríceps 3. Remo ×4: Dorsales 4, Trapecio medio 2, Romboides 2, Bíceps 2.
    expect(nombres()).toEqual(["Pecho", "Dorsales", "Hombros anteriores", "Tríceps", "Trapecio medio"]);
    const antes = within(bloque()).getByRole("button", { name: "Músculos anteriores" });
    const despues = within(bloque()).getByRole("button", { name: "Músculos siguientes" });
    expect(antes).toBeDisabled();
    // Los 7 con series y los 16 músculos sin series, al final (pedido de Mauro, 2026-12-12).
    expect(within(bloque()).getByText("1 a 5 de 23")).toBeInTheDocument();
    despues.focus();
    fireEvent.click(despues);
    expect(nombres()).toEqual(["Romboides", "Bíceps", "Trapecio superior", "Infraespinoso y redondos", "Serrato"]);
    expect(within(bloque()).getByText("6 a 10 de 23")).toBeInTheDocument();
    // La barra se mide contra el músculo con más series del período, no de la página: 2 de 6.
    const primera = within(bloque()).getAllByRole("listitem")[0];
    expect(primera?.querySelector<HTMLElement>(".evolucion-barra-relleno")?.style.width).toBe("33%");
    fireEvent.click(despues);
    fireEvent.click(despues);
    fireEvent.click(despues);
    expect(within(bloque()).getByText("21 a 23 de 23")).toBeInTheDocument();
    expect(despues).toBeDisabled();
    // La flecha tocada se apaga en la punta: el foco pasa a la otra.
    expect(antes).toHaveFocus();
    for (let i = 0; i < 4; i++) fireEvent.click(antes);
    expect(nombres()[0]).toBe("Pecho");
    expect(antes).toBeDisabled();
  });

  it("TST-F10-035 los nombres son los de la figura; sin zona van después de los que tienen series, y antes de los que no", () => {
    const dislocaciones = idEj("Dislocaciones de hombro con banda o palo");
    const movilidad = [1, 2].map((n) => serie("s1", dia, dislocaciones, n, { reps: null, segundos: 30, carga: 0 }));
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series: [...hechas(6, BANCA), ...movilidad] }));
    expect(nombres()).toEqual(["Pecho", "Hombros anteriores", "Tríceps", "Movilidad", "Trapecio superior"]);
    const zonas = [...container.querySelectorAll(".mapa-cuerpo-zona")];
    const zonasDeLaFigura = new Set(zonas.map((z) => z.getAttribute("data-zona")));
    for (const n of ["Pecho", "Tríceps", "Trapecio superior"]) expect(zonasDeLaFigura).toContain(n);
  });
});

describe("el músculo elegido en la figura y en la lista (REQ-F10-16)", () => {
  const dia = sumarDias(LUNES, 1);
  const hechas = (n: number, id: string) => Array.from({ length: n }, (_x, i) => serie("s1", dia, id, i + 1));
  const bloque = () => screen.getByRole("region", { name: "Series por músculo" });
  const zonas = (c: HTMLElement, zona: string) => [...c.querySelectorAll(`.mapa-cuerpo-zona[data-zona="${zona}"]`)];
  const elegidas = (c: HTMLElement) =>
    new Set([...c.querySelectorAll(".mapa-cuerpo-zona[data-elegida]")].map((z) => z.getAttribute("data-zona")));
  const boton = (nombre: string) => within(bloque()).getByRole("button", { name: new RegExp(`^${nombre}`) });

  it("TST-F10-036 tocar un músculo en la figura lo marca en la lista y pasa a su página; tocarlo otra vez lo suelta", () => {
    const series = [...hechas(6, BANCA), ...hechas(4, REMO)];
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series }));
    // Bíceps es el séptimo: está en la segunda página.
    expect(within(bloque()).queryByRole("button", { name: /^Bíceps/ })).toBeNull();
    fireEvent.pointerUp(zonas(container, "Bíceps")[0] as Element);
    expect(boton("Bíceps")).toHaveAttribute("aria-pressed", "true");
    expect(within(bloque()).getByText("6 a 10 de 23")).toBeInTheDocument();
    // El antebrazo se pinta con el bíceps (lo acompaña): se ilumina con él.
    expect(elegidas(container)).toEqual(new Set(["Bíceps", "Antebrazo"]));
    fireEvent.pointerUp(zonas(container, "Bíceps")[0] as Element);
    expect(boton("Bíceps")).toHaveAttribute("aria-pressed", "false");
    expect(elegidas(container).size).toBe(0);
    // Un músculo sin series también se elige (pedido de Mauro, 2026-12-12): su fila en 0 y su zona iluminada.
    fireEvent.pointerUp(zonas(container, "Cuádriceps")[0] as Element);
    expect(boton("Cuádriceps")).toHaveAttribute("aria-pressed", "true");
    expect(boton("Cuádriceps")).toHaveTextContent(/0 series$/);
    expect(within(bloque()).getByText("11 a 15 de 23")).toBeInTheDocument();
    expect(elegidas(container)).toEqual(new Set(["Cuádriceps"]));
  });

  it("TST-F10-036 el tibial es un músculo propio: su fila con sus ejercicios, sin pintarse con la pantorrilla", () => {
    const talones = idEj("Elevación de talones de pie con carga");
    const puntas = idEj("Elevación de puntas con banda, sentado");
    const primero = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, talones) }));
    // Solo pantorrilla: el tibial queda sin color, pero se elige igual con su fila en 0 (pedido de Mauro, 2026-12-12).
    expect(zonas(primero.container, "Tibial").every((z) => z.getAttribute("data-nivel") === "0")).toBe(true);
    fireEvent.pointerUp(zonas(primero.container, "Tibial")[0] as Element);
    expect(boton("Tibial")).toHaveTextContent(/0 series$/);
    expect(boton("Tibial")).toHaveAttribute("aria-pressed", "true");
    expect(elegidas(primero.container)).toEqual(new Set(["Tibial"]));
    primero.unmount();
    const series = [...hechas(4, talones), ...hechas(3, puntas)];
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series }));
    expect(boton("Tibial")).toHaveTextContent(/3 series$/);
    fireEvent.pointerUp(zonas(container, "Tibial")[0] as Element);
    expect(boton("Tibial")).toHaveAttribute("aria-pressed", "true");
    expect(boton("Pantorrillas")).toHaveAttribute("aria-pressed", "false");
    expect(elegidas(container)).toEqual(new Set(["Tibial"]));
  });

  it("TST-F10-036 el flexor de cadera es un músculo propio: su fila con sus ejercicios, y la elevación colgado lo acompaña", () => {
    const colgado = idEj("Elevación de rodillas colgado de la barra");
    const banda = idEj("Elevación de rodilla de pie con banda en el tobillo");
    const nivel = (c: HTMLElement) => zonas(c, "Flexores de cadera").map((z) => z.getAttribute("data-nivel"));
    const primero = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, colgado) }));
    expect(nivel(primero.container).every((n) => n !== "0")).toBe(true);
    primero.unmount();
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(3, banda) }));
    expect(boton("Flexores de cadera")).toHaveTextContent(/3 series$/);
    expect(nivel(container).every((n) => n !== "0")).toBe(true);
    fireEvent.pointerUp(zonas(container, "Flexores de cadera")[0] as Element);
    expect(boton("Flexores de cadera")).toHaveAttribute("aria-pressed", "true");
    expect(elegidas(container)).toEqual(new Set(["Flexores de cadera"]));
  });

  it("TST-F10-026 el hombro posterior es un músculo propio: el face pull lo pinta a él y el press militar, al de adelante", () => {
    const facePull = idEj("Face pull en polea");
    const militar = idEj("Press militar de pie con barra");
    const nivel = (c: HTMLElement, zona: string) => zonas(c, zona).map((z) => z.getAttribute("data-nivel"));
    const primero = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, facePull) }));
    expect(boton("Hombros posteriores")).toHaveTextContent(/4 series$/);
    expect(nivel(primero.container, "Hombros posteriores").every((n) => n !== "0")).toBe(true);
    expect(nivel(primero.container, "Hombros anteriores")).toEqual(["0"]);
    expect(nivel(primero.container, "Hombros laterales")).toEqual(["0", "0"]);
    primero.unmount();
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, militar) }));
    expect(boton("Hombros anteriores")).toHaveTextContent(/4 series$/);
    expect(nivel(container, "Hombros anteriores")).toEqual(["3"]);
    expect(nivel(container, "Hombros posteriores")).toEqual(["0"]);
  });

  it("TST-F10-026 el deltoides lateral es un músculo propio, de frente y de espaldas: las elevaciones laterales lo pintan a él y no al anterior", () => {
    const laterales = idEj("Elevaciones laterales con mancuernas");
    const nivel = (c: HTMLElement, zona: string) => zonas(c, zona).map((z) => z.getAttribute("data-nivel"));
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, laterales) }));
    expect(boton("Hombros laterales")).toHaveTextContent(/4 series$/);
    expect(nivel(container, "Hombros laterales")).toEqual(["3", "3"]);
    expect(nivel(container, "Hombros anteriores")).toEqual(["0"]);
    expect(nivel(container, "Hombros posteriores")).toEqual(["0"]);
  });

  it("TST-F10-026 el trapecio superior se pinta de frente y de espaldas con los encogimientos, y de acompañante con el press militar", () => {
    const encogimientos = idEj("Encogimientos con barra");
    const militar = idEj("Press militar de pie con barra");
    const nivel = (c: HTMLElement, zona: string) => zonas(c, zona).map((z) => z.getAttribute("data-nivel"));
    const primero = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, encogimientos) }));
    expect(boton("Trapecio superior")).toHaveTextContent(/4 series$/);
    expect(nivel(primero.container, "Trapecio superior")).toEqual(["3", "3"]);
    primero.unmount();
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, militar) }));
    expect(boton("Trapecio superior")).toHaveTextContent(/2 series$/);
    expect(nivel(container, "Trapecio superior")).toEqual(["1", "1"]);
  });

  it("TST-F10-026 el trapecio medio, los romboides y el infraespinoso son músculos propios: cada uno se pinta con sus ejercicios", () => {
    const rotacion = idEj("Rotación externa en polea con el codo pegado al cuerpo");
    const apertura = idEj("Apertura invertida en polea");
    const retraccion = idEj("Retracción escapular en polea baja sentado");
    const nivel = (c: HTMLElement, zona: string) => zonas(c, zona).map((z) => z.getAttribute("data-nivel"));
    const primero = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, rotacion) }));
    expect(boton("Infraespinoso y redondos")).toHaveTextContent(/4 series$/);
    expect(nivel(primero.container, "Infraespinoso y redondos").every((n) => n !== "0")).toBe(true);
    expect(nivel(primero.container, "Trapecio medio")).toEqual(["0"]);
    expect(nivel(primero.container, "Romboides")).toEqual(["0"]);
    primero.unmount();
    const segundo = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, apertura) }));
    expect(boton("Trapecio medio")).toHaveTextContent(/4 series$/);
    expect(nivel(segundo.container, "Trapecio medio")).toEqual(["3"]);
    expect(nivel(segundo.container, "Romboides")).toEqual(["1"]);
    expect(nivel(segundo.container, "Infraespinoso y redondos")).toEqual(["0"]);
    segundo.unmount();
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series: hechas(4, retraccion) }));
    expect(boton("Romboides")).toHaveTextContent(/4 series$/);
    expect(nivel(container, "Romboides")).toEqual(["3"]);
    expect(nivel(container, "Trapecio medio")).toEqual(["1"]);
  });

  it("TST-F10-037 tocar un músculo en la lista lo ilumina en la figura; lo que no tiene zona no es un botón", () => {
    const dislocaciones = idEj("Dislocaciones de hombro con banda o palo");
    const movilidad = [1, 2].map((n) => serie("s1", dia, dislocaciones, n, { reps: null, segundos: 30, carga: 0 }));
    const { container } = ver(base({ sesiones: [sesion("s1", dia)], series: [...hechas(6, BANCA), ...movilidad] }));
    fireEvent.click(boton("Hombros anteriores"));
    expect(boton("Hombros anteriores")).toHaveAttribute("aria-pressed", "true");
    expect(boton("Pecho")).toHaveAttribute("aria-pressed", "false");
    expect(zonas(container, "Hombros anteriores").every((z) => z.hasAttribute("data-elegida"))).toBe(true);
    expect(elegidas(container)).toEqual(new Set(["Hombros anteriores"]));
    fireEvent.click(boton("Pecho"));
    expect(elegidas(container)).toEqual(new Set(["Pecho"]));
    fireEvent.click(boton("Pecho"));
    expect(elegidas(container).size).toBe(0);
    expect(within(bloque()).queryByRole("button", { name: /^Movilidad/ })).toBeNull();
    // Cambiar de período suelta el elegido.
    fireEvent.click(boton("Tríceps"));
    elegirPeriodo("3 meses");
    expect(elegidas(container).size).toBe(0);
  });
});

describe("sesiones de un día, sin lista aparte (REQ-F10-10)", () => {
  it("TST-F10-019 tocar el día muestra el día de la rutina, los minutos y las series sin el calentamiento; no hay Últimas sesiones", () => {
    const dia = sumarDias(LUNES, 1);
    const series = [
      serie("s1", dia, BANCA, 1, { calentamiento: true, carga: 2_000, reps: 10 }),
      serie("s1", dia, BANCA, 2),
      serie("s1", dia, BANCA, 3),
    ];
    ver(base({ sesiones: [sesion("s1", dia)], series }));
    expect(screen.queryByText("Últimas sesiones")).toBeNull();
    expect(screen.queryByRole("region", { name: "Historial reciente" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^martes 1 dic: 1 sesión$/ }));
    const detalle = screen.getByRole("region", { name: "Sesiones del martes 1 dic" });
    expect(within(detalle).getByRole("article", { name: "Empuje: 60 min · 1 ejercicio" })).toBeInTheDocument();
    expect(within(detalle).getByRole("heading", { name: "Empuje" })).toBeInTheDocument();
    expect(within(detalle).getByText("Press banca con barra")).toBeInTheDocument();
    expect([...detalle.querySelectorAll(".sesion-dia-serie")].map((li) => li.textContent)).toEqual([
      "2 series8 × 60 kg",
    ]);
    expect(detalle).not.toHaveTextContent("10 × 20 kg");
  });

  it("TST-F10-020 una sesión que se cerró sola se ve tocando su día, marcada como cortada y sin minutos; no hay lista aparte", () => {
    const s = sesion("sola", sumarDias(LUNES, 1), { cerradaSola: true, estado: "incompleta" });
    const curso = sesion("curso", sumarDias(LUNES, 1), { estado: "en curso", fin: null });
    const { container } = ver(
      base({ sesiones: [sesion("ok", LUNES), s, curso], series: [serie("sola", s.diaLogico, BANCA, 1)] }),
    );
    expect(screen.queryByText("Últimas sesiones")).toBeNull();
    expect(container.querySelector(`rect[data-dia="${s.diaLogico}"]`)).toHaveAttribute("data-tipo", "vacio");
    fireEvent.click(screen.getByRole("button", { name: /^martes 1 dic: 1 sesión cortada$/ }));
    const detalle = screen.getByRole("region", { name: "Sesiones del martes 1 dic" });
    expect(
      within(detalle).getByRole("article", { name: "Empuje, cortada: se cerró sola · 1 ejercicio" }),
    ).toBeInTheDocument();
    expect(detalle.textContent ?? "").not.toMatch(/\d+ min/);
    // La sesión en curso no figura, y las series de la cortada cuentan en las series por grupo.
    expect(within(detalle).getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Series por músculo" })).toHaveTextContent("Pecho");
  });
});

describe("la semana y la racha en Evolución (REQ-F8-10, DES-D4-36)", () => {
  const vacios: HechosSemana = { sesiones: [], series: [], planes: [plan] };
  const semanaActual = estadoSemana(LUNES, vacios, []);
  const anterior = (semana: string, estado: "cumplida" | "no cumplida") => ({
    ...semanaActual,
    semana,
    estado,
    hechas: estado === "cumplida" ? 3 : 1,
  });
  const verConSemana = (d: DatosResumen) =>
    render(
      <Router hook={memoryLocation({ path: "/evolucion" }).hook}>
        <ResumenEvolucion
          datos={d}
          semana={
            <Semana
              actual={semanaActual}
              anteriores={[anterior("2026-11-23", "cumplida"), anterior("2026-11-16", "no cumplida")]}
              racha={2}
              xpSemanal={150}
            />
          }
        />
      </Router>,
    );

  it("TST-F8-024 'Tu semana' va debajo de la constancia y antes de 'Series por músculo', con la racha y las semanas anteriores plegadas", () => {
    const { container } = verConSemana(base(nueveSesiones()));
    const tarjeta = screen.getByRole("heading", { name: "Tu semana" }).closest("section") as HTMLElement;
    const constancia = container.querySelector(".constancia") as Element;
    const series = screen.getByRole("region", { name: "Series por músculo" });
    expect(constancia.compareDocumentPosition(tarjeta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tarjeta.compareDocumentPosition(series) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(tarjeta).getByText("2 semanas")).toHaveClass("chip");
    // Las semanas anteriores están dentro de un "Semanas anteriores" cerrado; al abrirlo se leen "cumplida" y "sin cumplir".
    const resumen = within(tarjeta).getByText("Semanas anteriores", { selector: "summary" });
    const detalle = resumen.closest("details") as HTMLDetailsElement;
    expect(detalle.open).toBe(false);
    fireEvent.click(resumen);
    const filas = within(within(tarjeta).getByRole("list", { name: "Semanas anteriores" })).getAllByRole("listitem");
    expect(filas.map((f) => f.textContent)).toEqual([
      expect.stringContaining("cumplida"),
      expect.stringContaining("sin cumplir"),
    ]);
  });

  it("TST-F8-024 sin sesiones todavía, la tarjeta de la semana igual está y la pantalla no se rompe", () => {
    verConSemana(base());
    expect(screen.getByRole("heading", { name: "Tu semana" })).toBeInTheDocument();
    expect(screen.getByText(/Todavía no entrenaste/)).toBeInTheDocument();
  });
});

describe("texto de la carga por ejercicio en Evolución (REQ-F10-03, DES-F10-01)", () => {
  it("TST-F10-005 bajo el título dice el progreso y la mejor marca, y no repite el nombre del ejercicio", () => {
    const dias = ["2026-11-02", "2026-11-09", "2026-11-16"];
    const cargas = [6_000, 8_000, 7_000];
    const series = dias.map((d, i) => serie(`c${i}`, d, BANCA, 1, { carga: cargas[i] ?? 0, reps: 1 }));
    render(
      <Router hook={memoryLocation({ path: "/evolucion" }).hook}>
        <Evolucion
          datos={{
            puntajes: [],
            tests: [],
            series,
            hechos: { sesiones: [], series: [], misiones: [], planes: [], pausas: [], maxAhora: 0 },
            propios: [],
            unidad: "kg",
            ahora: HOY,
          }}
        />
      </Router>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Carga por ejercicio" }));
    const seccion = screen.getByRole("region", { name: "Carga por ejercicio" });
    const resumen = within(seccion).getByText(/^De .* en 3 sesiones\. Mejor marca: /);
    expect(resumen.tagName).toBe("P");
    expect(resumen.textContent).not.toContain("Press banca");
    expect(resumen.textContent).not.toMatch(/1rm|estimado/i);
    expect(within(seccion).getByText(/Press banca con barra: Peso máximo estimado en kg/)).toBeInTheDocument();
  });

  it("TST-F10-005 el eje de la carga muestra el 1RM en kg con coma y nunca en centésimas", () => {
    const dias = ["2026-11-02", "2026-11-09", "2026-11-16"];
    const series = dias.map((d, i) => serie(`t${i}`, d, BANCA, 1, { carga: [6_000, 8_000, 7_916][i] ?? 0, reps: 1 }));
    render(
      <Router hook={memoryLocation({ path: "/evolucion" }).hook}>
        <Evolucion
          datos={{
            puntajes: [],
            tests: [],
            series,
            hechos: { sesiones: [], series: [], misiones: [], planes: [], pausas: [], maxAhora: 0 },
            propios: [],
            unidad: "kg",
            ahora: HOY,
          }}
        />
      </Router>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Carga por ejercicio" }));
    const seccion = screen.getByRole("region", { name: "Carga por ejercicio" });
    // Máximo y mínimo del eje en kilos con coma decimal (sin ceros de más) o enteros, nunca en centésimas: el mejor 1RM es
    // 80 kg × 31 ÷ 30 = 82,66 kg.
    const grafico = within(seccion).getByRole("img", { name: /Peso máximo estimado/ });
    const eje = [...grafico.querySelectorAll("text")].map((t) => t.textContent ?? "");
    expect(eje.slice(0, 2)).toEqual(["82,66", "0"]);
    expect(eje).not.toContain("8266");
    expect(seccion.textContent).not.toMatch(/centésimas/i);
  });
});

describe("encabezado de un atributo en Evolución (REQ-F10-13, TASK-D4-58)", () => {
  it("TST-F10-028 el encabezado con su último puntaje muestra el rango con la insignia de color del tema", () => {
    const puntaje = (dia: string, p: number): PuntajeMedido => ({
      id: `movilidad:${dia}`,
      atributo: "movilidad",
      diaLogico: dia,
      fecha: 1,
      puntaje: p,
      datos: {},
    });
    render(
      <Router hook={memoryLocation({ path: "/evolucion" }).hook}>
        <Evolucion
          datos={{
            puntajes: [puntaje("2026-11-02", 55), puntaje("2026-12-01", 61)],
            tests: [],
            series: [],
            hechos: { sesiones: [], series: [], misiones: [], planes: [], pausas: [], maxAhora: 0 },
            propios: [],
            unidad: "kg",
            ahora: HOY,
          }}
        />
      </Router>,
    );
    const letra = rangoDe(61, "movilidad");
    const encabezado = screen.getByRole("button", { name: /^Movilidad/ });
    expect(encabezado).toHaveAccessibleName(`Movilidad · 61 · rango ${letra}`);
    expect(encabezado.querySelector(`.rango.rango-${letra.toLowerCase()}`)).not.toBeNull();
  });
});
