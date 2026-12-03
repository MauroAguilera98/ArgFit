// REQ-F2-11 · TST-F2-024 · TST-F2-025 · TASK-D4-16 · TASK-D4-21 · REQ-F2-04 · REQ-F2-05 · TST-F2-008 · TST-F2-009 · TST-F2-010 · TST-F2-011 · TASK-F2-02
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../../catalogo/biblioteca";
import type { Ejercicio } from "../../domain/tipos";
import { Biblioteca } from "./Biblioteca";
import { buscar, crearIndice, normalizar } from "./buscar";
import { Ficha } from "./Ficha";

afterEach(cleanup);

const perfil = (zonasSensibles: string[] = []) => ({ lugar: "gimnasio", equipo: [] as string[], zonasSensibles });
const ej = (id: string): Ejercicio => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};
const indice = crearIndice(BIBLIOTECA);

describe("buscar (DES-F2-03)", () => {
  it("TST-F2-008 'jalon' sin tilde encuentra los dos jalones al pecho, también con mayúsculas y tilde", () => {
    for (const texto of ["jalon", "JALÓN", "  Jalón "]) {
      const nombres = buscar(indice, texto).map((e) => e.nombre);
      expect(nombres).toContain("Jalón al pecho en polea");
      expect(nombres).toContain("Jalón al pecho agarre neutro");
      expect(nombres.every((n) => normalizar(n).includes("jalon"))).toBe(true);
    }
  });

  it("TST-F2-009 un texto que no está en ningún nombre no devuelve nada", () => {
    expect(buscar(indice, "zzz")).toEqual([]);
  });

  it("TST-F2-008 los filtros se combinan con Y y cada resultado cumple todos", () => {
    const r = buscar(indice, "", { tipo: "fuerza", equipo: "mancuernas", patron: "empuje", musculo: "hombros" });
    expect(r.length).toBeGreaterThan(0);
    for (const e of r) {
      expect([e.tipo, e.equipo, e.patron]).toEqual(["fuerza", "mancuernas", "empuje"]);
      expect(e.musculos).toContain("hombros");
    }
    const zona = buscar(indice, "", { zona: "cadera" });
    expect(zona.length).toBeGreaterThan(0);
    expect(zona.every((e) => e.tipo === "movilidad" && e.patron === "cadera")).toBe(true);
  });

  it("TST-F2-008 buscar con toda la biblioteca tarda mucho menos de 200 ms", () => {
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) buscar(indice, "pierna", { tipo: "fuerza" });
    expect((performance.now() - t0) / 20).toBeLessThan(50);
  });
});

describe("la lista (REQ-F2-04, REQ-F2-05)", () => {
  it("TST-F2-008 al escribir 'jalon' la lista muestra los dos jalones", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "jalon" } });
    expect(screen.getByText("Jalón al pecho en polea")).toBeInTheDocument();
    expect(screen.getByText("Jalón al pecho agarre neutro")).toBeInTheDocument();
  });

  it("TST-F2-009 sin resultados dice 'No encontramos ese ejercicio' y ofrece crear uno propio", () => {
    const alCrear = vi.fn();
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={alCrear} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "zzz" } });
    expect(screen.getByText("No encontramos ese ejercicio")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Crear un ejercicio propio" }));
    expect(alCrear).toHaveBeenCalledTimes(1);
  });

  it("TST-F2-010 con zona hombro la lista marca los de carga alta para hombro con el nombre de la zona y un toque a la alternativa", () => {
    render(<Biblioteca perfil={perfil(["hombro"])} bloqueados={[]} alCrearPropio={vi.fn()} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "fondos" } });
    const item = screen.getByText("Fondos en paralelas").closest("li");
    expect(item).not.toBeNull();
    if (item === null) return;
    expect(within(item).getByText(/carga alta para hombro/i)).toBeInTheDocument();
    fireEvent.click(within(item).getByRole("button", { name: /ver alternativa/i }));
    expect(within(item).getByText(/Alternativa:/)).toBeInTheDocument();
  });

  it("TST-F2-011 sin zonas declaradas la lista no marca ningún ejercicio", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    expect(screen.queryByText(/carga alta para/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /ver alternativa/i })).toBeNull();
  });

  it("TST-F2-020 la lista no ofrece los ejercicios retirados", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} retirados={["EJ-047"]} />);
    expect(screen.queryByText("Jalón al pecho en polea")).toBeNull();
  });
});

describe("la ficha (REQ-F2-05)", () => {
  it("TST-F2-010 con zona hombro la ficha de fondos en paralelas muestra 'carga alta para hombro' y la alternativa", () => {
    render(<Ficha ejercicio={ej("EJ-032")} perfil={perfil(["hombro"])} bloqueados={[]} />);
    expect(screen.getByText(/carga alta para hombro/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /ver alternativa/i }));
    const alt = screen.getByTestId("alternativa");
    expect(alt.textContent ?? "").toMatch(/\S/);
    expect(alt.textContent ?? "").not.toContain("Fondos en paralelas");
  });

  it("TST-F2-011 sin zonas declaradas la ficha muestra las zonas que carga como dato, sin marca de alerta", () => {
    render(<Ficha ejercicio={ej("EJ-032")} perfil={perfil()} bloqueados={[]} />);
    expect(screen.getByText(/hombro, codo y muñeca/i)).toBeInTheDocument();
    expect(screen.queryByText(/carga alta para/i)).toBeNull();
    expect(screen.queryByRole("note")).toBeNull();
    expect(screen.queryByRole("button", { name: /ver alternativa/i })).toBeNull();
  });

  it("TST-F2-001 la ficha muestra los pasos, los errores y cuándo parar", () => {
    const e = ej("EJ-003");
    render(<Ficha ejercicio={e} perfil={perfil()} bloqueados={[]} />);
    for (const p of e.pasos) expect(screen.getByText(p)).toBeInTheDocument();
    expect(screen.getByText(e.cuandoParar)).toBeInTheDocument();
  });

  it("TST-F2-020 un ejercicio retirado se ve con la marca 'retirado'", () => {
    render(<Ficha ejercicio={ej("EJ-003")} perfil={perfil()} bloqueados={[]} retirado />);
    expect(screen.getByText(/retirado/i)).toBeInTheDocument();
  });
});

describe("filtro de tipo visible (REQ-F2-11)", () => {
  const ver = () =>
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} biblioteca={BIBLIOTECA} />);

  it("TST-F2-024 las cuatro opciones se ven juntas, elegir 'Movilidad' filtra y queda marcada para el lector", () => {
    ver();
    const grupo = screen.getByRole("group", { name: "Tipo" });
    const radios = within(grupo).getAllByRole("radio");
    expect(radios.map((r) => (r as HTMLInputElement).labels?.[0]?.textContent)).toEqual([
      "Todos",
      "Fuerza",
      "Movilidad",
      "Postura",
    ]);
    expect(within(grupo).getByRole("radio", { name: "Todos" })).toBeChecked();
    fireEvent.click(within(grupo).getByRole("radio", { name: "Movilidad" }));
    expect(within(grupo).getByRole("radio", { name: "Movilidad" })).toBeChecked();
    const lista = screen.getAllByRole("listitem");
    expect(lista.length).toBeGreaterThan(0);
    expect(lista.every((li) => /^.*Movilidad · /.test(li.textContent ?? ""))).toBe(true);
  });

  it("TST-F2-025 una búsqueda sin coincidencias en 'Postura' avisa y deja crear uno propio; 'Todos' vuelve la lista", () => {
    ver();
    fireEvent.click(screen.getByRole("radio", { name: "Postura" }));
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "sentadilla trasera" } });
    expect(screen.getByRole("status")).toHaveTextContent("No encontramos ese ejercicio");
    expect(screen.getByRole("button", { name: "Crear un ejercicio propio" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Todos" }));
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
  });
});

describe("grilla de tarjetas (D64)", () => {
  it("TST-F2-024 la lista es una grilla y el botón de limpiar vacía la búsqueda", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={() => {}} />);
    expect(screen.queryByRole("button", { name: "Limpiar búsqueda" })).toBeNull();
    const caja = screen.getByLabelText("Buscar ejercicio");
    fireEvent.change(caja, { target: { value: "jalon" } });
    expect(screen.getAllByRole("listitem").every((li) => li.classList.contains("tarjeta-ejercicio"))).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Limpiar búsqueda" }));
    expect(caja).toHaveValue("");
  });

  it("TST-F2-025 cada tarjeta trae su link con el nombre del ejercicio", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={() => {}} />);
    const sentadilla = ej("EJ-001");
    expect(screen.getByRole("link", { name: sentadilla.nombre })).toHaveAttribute(
      "href",
      `/biblioteca/${sentadilla.id}`,
    );
  });
});
