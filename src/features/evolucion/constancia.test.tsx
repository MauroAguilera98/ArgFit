// REQ-F10-10 · TST-F10-033 · TASK-F10-10 · TASK-D4-73
// REQ-F10-14 · TST-F10-030 · TST-F10-031 · TASK-F10-08 · DES-F10-07 · TASK-F10-09
// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04 · TST-F10-032 · TASK-D4-48
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { constancia } from "../../domain/evolucion";
import type { Serie, Sesion } from "../../domain/tipos";
import css from "../../ui/tema.css?raw";
import { anchoMapa, Constancia, PASO, semanasQueEntran } from "./Constancia";
import { agruparSeries } from "./DetalleSesion";
import { type DatosResumen, ResumenEvolucion } from "./ResumenEvolucion";

afterEach(cleanup);

const VIERNES = new Date(2026, 11, 4, 12).getTime();
const sesion = (id: string, dia: string, tipo: Sesion["tipo"] = "fuerza"): Sesion => ({
  id,
  tipo,
  diaLogico: dia,
  inicio: 1,
  fin: 2,
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});

describe("mapa de constancia (REQ-F10-11, DES-F10-04)", () => {
  it("TST-F10-032 una semana en pausa lleva su franja detrás de los días, la leyenda y el texto para el lector", () => {
    const pausa = {
      id: "p",
      semanaDesde: "2026-11-16",
      semanaHasta: "2026-11-16",
      motivo: "" as const,
      terminoAntes: false,
    };
    const datos = constancia([], VIERNES, undefined, [pausa]);
    const { container } = render(<Constancia datos={datos} sesionesDelDia={() => []} propios={[]} />);
    const franjas = [...container.querySelectorAll(".constancia-pausa")];
    expect(franjas.map((f) => f.getAttribute("data-semana"))).toEqual(["2026-11-16"]);
    expect(container.querySelector('.constancia-leyenda li[data-tipo="pausa"]')).toHaveTextContent("semana en pausa");
    expect(screen.getByText("Semana del 16 nov (en pausa): sin sesiones")).toBeInTheDocument();
  });

  it("TST-F10-032 sin pausas no hay franjas ni ítem de pausa en la leyenda", () => {
    const { container } = render(<Constancia datos={constancia([], VIERNES)} sesionesDelDia={() => []} propios={[]} />);
    expect(container.querySelector(".constancia-pausa")).toBeNull();
    expect(container.querySelector('.constancia-leyenda li[data-tipo="pausa"]')).toBeNull();
  });

  it("TST-F10-024 los días de movilidad o postura suman un punto además del tono, y la leyenda lo muestra (PV-30)", () => {
    const datos = constancia([sesion("a", "2026-12-02"), sesion("m", "2026-11-24", "movilidad")], VIERNES);
    const { container } = render(<Constancia datos={datos} sesionesDelDia={() => []} propios={[]} />);
    expect([...container.querySelectorAll(".constancia-marca")].map((c) => c.getAttribute("data-marca"))).toEqual([
      "2026-11-24",
    ]);
    expect(container.querySelector('.constancia-leyenda li[data-tipo="movilidad"]')).toHaveTextContent(
      "movilidad o postura",
    );
  });

  it("TST-F10-024 las flechas y la cruz del mapa son íconos, no signos, y los botones conservan su nombre (PV-04)", () => {
    const datos = constancia([sesion("a", "2026-12-02")], VIERNES);
    render(
      <Constancia
        datos={datos}
        navegar={{ antes: () => undefined, despues: null }}
        sesionesDelDia={() => []}
        propios={[]}
      />,
    );
    const antes = screen.getByRole("button", { name: "Semanas anteriores" });
    expect(antes.querySelector("svg")).not.toBeNull();
    expect(antes.textContent).toBe(" Antes");
    expect(screen.getByRole("button", { name: "Semanas siguientes" }).textContent).not.toMatch(/[←→]/);
    fireEvent.click(screen.getByRole("button", { name: /^miércoles 2 dic: 1 sesión$/ }));
    const cerrar = screen.getByRole("button", { name: "Cerrar el día" });
    expect(cerrar.querySelector("svg")).not.toBeNull();
    expect(cerrar.textContent).toBe("");
  });

  it("TST-F10-024 13 columnas por 7 filas, los días pintados por tipo, hoy marcado y el total en texto", () => {
    const datos = constancia(
      [
        sesion("a", "2026-11-30"),
        sesion("b", "2026-12-02"),
        sesion("c", "2026-12-04"),
        sesion("m", "2026-11-24", "movilidad"),
      ],
      VIERNES,
    );
    const { container } = render(<Constancia datos={datos} sesionesDelDia={() => []} propios={[]} />);
    const dias = [...container.querySelectorAll(".constancia-dia")];
    expect(dias).toHaveLength(91);
    expect(new Set(dias.map((d) => d.getAttribute("x"))).size).toBe(13);
    expect(new Set(dias.map((d) => d.getAttribute("y"))).size).toBe(7);
    const tipoDe = (dia: string) => container.querySelector(`[data-dia="${dia}"]`)?.getAttribute("data-tipo");
    expect(tipoDe("2026-11-30")).toBe("fuerza");
    expect(tipoDe("2026-11-24")).toBe("movilidad");
    expect(tipoDe("2026-12-01")).toBe("vacio");
    expect(dias.filter((d) => d.getAttribute("data-tipo") === "fuerza")).toHaveLength(3);
    expect(dias.filter((d) => d.getAttribute("data-hoy") === "si").map((d) => d.getAttribute("data-dia"))).toEqual([
      "2026-12-04",
    ]);
    expect(screen.getByRole("heading", { name: "Tu constancia" })).toBeInTheDocument();
    // Sin total escrito arriba del mapa (DES-D4-54, pedido de Mauro): la cuenta queda para el lector de pantalla.
    expect(container.querySelector(".constancia-total")).toBeNull();
    expect(container.querySelector(".constancia")).not.toHaveTextContent(/entrenados? en/);
    expect(
      screen.getByRole("img", { name: "Mapa de constancia: 7 sep – 6 dic, 4 días entrenados" }),
    ).toBeInTheDocument();
    // El lector de pantalla oye cada semana con sesiones, y la leyenda dice qué es cada color.
    expect(screen.getByText("Semana del 30 nov: 3 días de fuerza")).toBeInTheDocument();
    expect(screen.getByText("Semana del 23 nov: 1 día de movilidad")).toBeInTheDocument();
    expect(container.querySelector(".constancia-leyenda")).toHaveTextContent("fuerzamovilidad o posturahoy");
  });

  it("TST-F10-025 los días que no llegaron van como futuro y con un solo día lo dice en singular", () => {
    const { container } = render(
      <Constancia datos={constancia([sesion("a", "2026-12-02")], VIERNES)} sesionesDelDia={() => []} propios={[]} />,
    );
    const futuros = [...container.querySelectorAll('[data-tipo="futuro"]')].map((d) => d.getAttribute("data-dia"));
    expect(futuros).toEqual(["2026-12-05", "2026-12-06"]);
    expect(container.querySelector(".constancia-mapa")?.getAttribute("aria-label")).toMatch(/, 1 día entrenado$/);
  });
});

describe("ver un día de la constancia (REQ-F10-14, DES-F10-07)", () => {
  const serie = (sesionId: string, dia: string, ejercicioId: string, n: number): Serie => ({
    id: `${sesionId}:0:${ejercicioId}:${n}`,
    sesionId,
    ejercicioId,
    diaLogico: dia,
    carga: 6_000,
    cargaIngresada: 60,
    unidad: "kg",
    reps: 8,
    segundos: null,
    rir: 2,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: n,
  });
  const MIN = 60_000;
  const conHora = (s: Sesion, minutos: number): Sesion => ({ ...s, inicio: 0, fin: minutos * MIN });
  const datos = (sesiones: Sesion[], series: Serie[]): DatosResumen => ({
    sesiones,
    series,
    planes: [],
    pausas: [],
    versiones: [],
    propios: [],
    unidad: "kg",
    ahoraEf: VIERNES,
  });
  const ver = (d: DatosResumen) =>
    render(
      <Router hook={memoryLocation({ path: "/evolucion" }).hook}>
        <ResumenEvolucion datos={d} />
      </Router>,
    );
  const detalle = () => screen.queryByRole("region", { name: /^Sesiones del/ });
  const dia = (fecha: RegExp) => screen.getByRole("button", { name: fecha });

  beforeEach(() => sessionStorage.clear());

  it("TST-F10-030 lunes de fuerza y martes de movilidad: tocar cada uno muestra su sesión y tocar el martes otra vez cierra", () => {
    ver(
      datos(
        [conHora(sesion("lun", "2026-11-30"), 45), conHora(sesion("mar", "2026-12-01", "movilidad"), 20)],
        [
          serie("lun", "2026-11-30", "EJ-001", 1),
          serie("lun", "2026-11-30", "EJ-001", 2),
          serie("mar", "2026-12-01", "EJ-081", 1),
        ],
      ),
    );
    expect(detalle()).toBeNull();
    const lunes = dia(/^lunes 30 nov: 1 sesión$/);
    expect(lunes).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(lunes);
    expect(lunes).toHaveAttribute("aria-pressed", "true");
    const abierto = detalle() as HTMLElement;
    expect(
      within(abierto as HTMLElement).getByRole("article", { name: "Fuerza: 45 min · 1 ejercicio" }),
    ).toBeInTheDocument();
    expect(within(abierto).getByText("Sentadilla trasera con barra")).toBeInTheDocument();
    expect([...abierto.querySelectorAll(".sesion-dia-serie")].map((li) => li.textContent)).toEqual([
      "2 series8 × 60 kg",
    ]);
    // Sin XP por sesión (D60).
    expect(abierto).not.toHaveTextContent(/XP/);

    const martes = dia(/^martes 1 dic: 1 sesión$/);
    fireEvent.click(martes);
    expect(lunes).toHaveAttribute("aria-pressed", "false");
    expect(martes).toHaveAttribute("aria-pressed", "true");
    expect(
      within(detalle() as HTMLElement).getByRole("article", { name: "Movilidad: 20 min · 1 ejercicio" }),
    ).toBeInTheDocument();
    expect(detalle()).not.toHaveTextContent("Sentadilla trasera con barra");

    fireEvent.click(martes);
    expect(detalle()).toBeNull();
    expect(martes).toHaveAttribute("aria-pressed", "false");
  });

  it("TST-F10-030 un día con dos sesiones completas lo dice y muestra las dos; al cambiar de período el detalle se cierra", () => {
    ver(
      datos(
        [conHora(sesion("a", "2026-11-10"), 30), conHora(sesion("b", "2026-11-10", "postura"), 15)],
        [serie("a", "2026-11-10", "EJ-001", 1)],
      ),
    );
    fireEvent.click(dia(/^martes 10 nov: 2 sesiones$/));
    expect(
      within(detalle() as HTMLElement).getByRole("article", { name: "Fuerza: 30 min · 1 ejercicio" }),
    ).toBeInTheDocument();
    expect(
      within(detalle() as HTMLElement).getByRole("article", { name: "Postura: 15 min · 0 ejercicios" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Semana" }));
    expect(screen.getByRole("button", { name: "Semana" })).toHaveAttribute("aria-pressed", "true");
    expect(detalle()).toBeNull();
    // El mapa no se achica: el día sigue a la vista y se puede volver a abrir.
    fireEvent.click(dia(/^martes 10 nov: 2 sesiones$/));
    expect(
      within(detalle() as HTMLElement).getByRole("article", { name: "Postura: 15 min · 0 ejercicios" }),
    ).toBeInTheDocument();
  });

  it("TST-F10-031 los días sin sesión y los que no llegaron no son botones ni abren nada", () => {
    const { container } = ver(datos([sesion("a", "2026-12-02")], []));
    const botones = [...container.querySelectorAll(".constancia-toque")].map((b) => b.getAttribute("data-dia"));
    expect(botones).toEqual(["2026-12-02"]);
    for (const fecha of ["2026-12-01", "2026-12-05"]) {
      const cuadrado = container.querySelector(`rect[data-dia="${fecha}"]`) as Element;
      expect(cuadrado.closest("button")).toBeNull();
      expect(cuadrado).not.toHaveAttribute("role");
      expect(cuadrado).not.toHaveAttribute("tabindex");
      fireEvent.click(cuadrado);
      expect(detalle()).toBeNull();
    }
    expect(screen.queryByRole("button", { name: /sábado 5 dic|lunes 30 nov/ })).toBeNull();
    expect(container.querySelector(".constancia-cortada")).toBeNull();
    expect(container.querySelector('.constancia-leyenda li[data-tipo="cortada"]')).toBeNull();
  });

  it("TST-F10-031 un día con solo una sesión cortada no se pinta como entrenado, lleva la marca y al tocarlo dice 'cortada'", () => {
    const { container } = ver(
      datos(
        [sesion("a", "2026-12-02"), { ...conHora(sesion("i", "2026-12-03"), 20), estado: "incompleta" }],
        [serie("i", "2026-12-03", "EJ-001", 1)],
      ),
    );
    expect(container.querySelector('rect[data-dia="2026-12-03"]')).toHaveAttribute("data-tipo", "vacio");
    expect([...container.querySelectorAll(".constancia-cortada")].map((l) => l.getAttribute("data-dia"))).toEqual([
      "2026-12-03",
    ]);
    expect(container.querySelector('.constancia-leyenda li[data-tipo="cortada"]')).toHaveTextContent("sesión cortada");
    expect(container.querySelector(".constancia-mapa")?.getAttribute("aria-label")).toMatch(/, 1 día entrenado$/);
    fireEvent.click(dia(/^jueves 3 dic: 1 sesión cortada$/));
    expect(
      within(detalle() as HTMLElement).getByRole("article", { name: "Fuerza, cortada: 20 min · 1 ejercicio" }),
    ).toBeInTheDocument();
    expect(detalle()).toHaveTextContent("8 × 60 kg");
  });

  it("TST-F10-031 un día con una completa y una cortada dice las dos y marca solo la cortada", () => {
    ver(
      datos(
        [
          conHora(sesion("a", "2026-12-02"), 45),
          { ...conHora(sesion("i", "2026-12-02", "movilidad"), 5), estado: "incompleta" },
        ],
        [],
      ),
    );
    fireEvent.click(dia(/^miércoles 2 dic: 1 sesión, 1 cortada$/));
    const tarjetas = within(detalle() as HTMLElement)
      .getAllByRole("article")
      .map((t) => t.getAttribute("aria-label"));
    expect(tarjetas).toEqual(["Fuerza: 45 min · 0 ejercicios", "Movilidad, cortada: 5 min · 0 ejercicios"]);
    expect(within(detalle() as HTMLElement).getByText("Cortada")).toBeInTheDocument();
  });

  it("TST-F10-030 cada día que se puede tocar mide 24 px o más de lado, también a 360 px de ancho", () => {
    // A 360 px el mapa ocupa el ancho menos 16 px de margen de cada lado y entran las semanas que caben; un PASO entero es
    // el lado del botón.
    const ancho = 360 - 2 * 16;
    const ladoA360 = (ancho * PASO) / anchoMapa(semanasQueEntran(ancho));
    expect(semanasQueEntran(ancho)).toBe(11);
    expect(ladoA360).toBeGreaterThanOrEqual(24);
    const regla = /\.constancia-toque\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(regla).toMatch(/min-width:\s*24px/);
    expect(regla).toMatch(/min-height:\s*24px/);
  });
});

describe("detalle del día en tarjetas (REQ-F10-10, TASK-F10-10)", () => {
  it("TST-F10-033 las series iguales seguidas van juntas y las distintas aparte, en el orden en que se hicieron", () => {
    expect(agruparSeries(["8 × 60 kg", "8 × 60 kg", "6 × 60 kg", "8 × 60 kg"])).toEqual([
      { texto: "8 × 60 kg", veces: 2, desde: 0 },
      { texto: "6 × 60 kg", veces: 1, desde: 2 },
      { texto: "8 × 60 kg", veces: 1, desde: 3 },
    ]);
    expect(agruparSeries([])).toEqual([]);
  });

  it("TST-F10-033 la tarjeta muestra el tipo, el nombre del día, la duración y los ejercicios; la ✕ cierra el día", () => {
    const s: Sesion = { ...sesion("a", "2026-12-02"), inicio: 0, fin: 50 * 60_000 };
    render(
      <Constancia
        datos={constancia([s], VIERNES)}
        sesionesDelDia={() => [
          {
            id: "a",
            fecha: "2026-12-02",
            tipo: "fuerza",
            nombreDia: "Piernas",
            minutos: 50,
            cerradaSola: false,
            cortada: false,
            ejercicios: 1,
            detalle: [{ ejercicioId: "EJ-001", series: ["8 × 60 kg", "8 × 60 kg", "6 × 60 kg"] }],
          },
        ]}
        propios={[]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /^miércoles 2 dic/ }));
    const tarjeta = screen.getByRole("article", { name: "Piernas: 50 min · 1 ejercicio" });
    expect(within(tarjeta).getByText("Fuerza")).toBeInTheDocument();
    expect(within(tarjeta).getByRole("heading", { name: "Piernas" })).toBeInTheDocument();
    expect(within(tarjeta).getByText("50 min")).toBeInTheDocument();
    expect(within(tarjeta).getByText("3 series")).toBeInTheDocument();
    const series = within(tarjeta)
      .getAllByRole("listitem")
      .filter((li) => li.classList.contains("sesion-dia-serie"))
      .map((li) => li.textContent);
    expect(series).toEqual(["2 series8 × 60 kg", "6 × 60 kg"]);
    expect(within(tarjeta).queryByText("Cortada")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar el día" }));
    expect(screen.queryByRole("region", { name: /^Sesiones del/ })).toBeNull();
  });
});
