// REQ-F3-03 · REQ-F3-04 · TST-F3-006 · TST-F3-007 · TST-F3-008 · TST-F3-009 · TST-F3-010 · TST-F3-011 · TST-F3-012 · TST-F3-029 · TST-F3-030 · TST-F3-031 · TST-F3-032 · TASK-F3-02 · TASK-F3-07 · REQ-F5-21 · TST-F5-055 · TASK-F5-10 · TST-F5-066 · TASK-F5-14 · REQ-F1-17 · TST-F1-058 · TASK-F1-08 · TST-F3-036 · TASK-D4-57 · TST-F3-041 · TASK-D4-58 · TASK-D4-64
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../../catalogo/biblioteca";
import { conTextos } from "../../catalogo/textosFicha";
import {
  EJERCICIOS_BASE,
  MENSAJE_RANGO_FLEXIONES,
  MENSAJE_RANGO_PLANCHA,
  MENSAJE_REPS_MARCA,
  marcasPedibles,
  unRMEstimado,
} from "../../data/tests";
import {
  AYUDA_LASTRE,
  AYUDA_POR_MANCUERNA,
  AYUDA_REPS,
  MarcasFuerza,
  MENSAJE_LASTRE,
  porMancuerna,
  resultadoMarca,
  unRMTexto,
} from "./MarcasFuerza";
import { AVISO_FLEXIONES, RECORDATORIO_LUMBAR, Resistencia } from "./Resistencia";

afterEach(cleanup);

/** El texto de "Cuándo parar" del catálogo (no copiado). */
const cuandoParar = (id: string): string => {
  const base = ejercicioPorId(id);
  if (base === undefined) throw new Error(`Sin ficha: ${id}`);
  return conTextos(base).cuandoParar;
};

/** TST-F3-040: el aviso está una sola vez, fuera de todo plegable, y "Cómo se hace" sigue cerrado. Devuelve el aviso. */
const pararALaVista = (id: string, dentro: HTMLElement = document.body): HTMLElement => {
  const texto = cuandoParar(id);
  expect(texto.trim().length).toBeGreaterThan(0);
  const nodos = within(dentro).getAllByText(texto);
  expect(nodos).toHaveLength(1);
  const aviso = nodos[0] as HTMLElement;
  expect(aviso.closest("details")).toBeNull();
  for (const r of within(dentro).getAllByText("Cómo se hace")) expect(r.closest("details")).not.toHaveAttribute("open");
  return aviso;
};

/** El aviso va antes en el documento que el control con que se carga o se sigue la prueba. */
const antesQue = (aviso: HTMLElement, control: HTMLElement) =>
  expect(aviso.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

/** Reloj de prueba: avanza solo cuando se lo pido. */
const relojFalso = () => {
  let t = 1_000;
  return {
    reloj: () => t,
    avanzar: (ms: number) => {
      t += ms;
    },
  };
};

describe("flexiones y plancha (REQ-F3-03)", () => {
  it("TST-F5-055 las flexiones, la plancha y cada marca de fuerza muestran cómo se hacen", () => {
    const base = { alMedir: vi.fn(), alTerminar: vi.fn(), alPosponer: vi.fn() };
    const r = render(<Resistencia zonasSensibles={[]} {...base} />);
    expect(screen.getByText("Cómo se hace")).toBeInTheDocument();
    // TST-F5-066 y DES-D4-41: los plegables arrancan siempre cerrados, también en la prueba.
    expect(screen.getByText("Cómo se hace").closest("details")).not.toHaveAttribute("open");
    r.unmount();
    const p = render(<Resistencia zonasSensibles={[]} flexionesGuardadas={10} {...base} />);
    expect(screen.getByText("Cómo se hace")).toBeInTheDocument();
    p.unmount();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="kg"
        alGuardar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    expect(screen.getByText("Cómo se hace")).toBeInTheDocument();
  });

  it("TST-F3-041 en las marcas de fuerza cada 'Cómo se hace' arranca cerrado y se abre con un clic", () => {
    render(
      <MarcasFuerza
        pedibles={[
          { clave: "sentadilla", ejercicioId: "EJ-001" },
          { clave: "dominada", ejercicioId: "EJ-044" },
        ]}
        unidades="kg"
        alGuardar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    const resumenes = screen.getAllByText("Cómo se hace");
    expect(resumenes).toHaveLength(2);
    for (const r of resumenes) {
      const detalle = r.closest("details");
      expect(detalle).not.toBeNull();
      expect(detalle).not.toHaveAttribute("open");
      fireEvent.click(r);
      expect(detalle).toHaveAttribute("open");
    }
  });

  it("TST-F3-041 en las marcas de fuerza, Cuándo parar se lee una sola vez arriba de la lista, fuera de 'Cómo se hace' cerrado", () => {
    const pedibles = [
      { clave: "sentadilla", ejercicioId: "EJ-001" },
      { clave: "dominada", ejercicioId: "EJ-044" },
    ];
    render(<MarcasFuerza pedibles={pedibles} unidades="kg" alGuardar={vi.fn()} alPosponer={vi.fn()} />);
    expect(screen.getAllByText("Cómo se hace")).toHaveLength(2);
    const lista = screen
      .getAllByRole("list")
      .find((l) => l.contains(screen.getAllByText("Cómo se hace")[0] as HTMLElement));
    if (lista === undefined) throw new Error("Sin la lista de ejercicios");
    for (const p of pedibles) {
      const ejercicio = BIBLIOTECA.find((e) => e.id === p.ejercicioId);
      if (ejercicio === undefined) throw new Error(`Sin ejercicio: ${p.ejercicioId}`);
      const fila = screen.getByText(ejercicio.nombre, { selector: "strong" }).closest("li");
      if (fila === null) throw new Error(`Sin fila: ${p.ejercicioId}`);
      // El texto de cada ejercicio está a la vista, fuera de todo plegable, antes de la lista y no dentro de su fila.
      const avisos = screen.getAllByText(cuandoParar(p.ejercicioId));
      expect(avisos.length).toBeGreaterThan(0);
      for (const aviso of avisos) {
        expect(aviso.closest("details")).toBeNull();
        expect(fila.contains(aviso)).toBe(false);
        antesQue(aviso, lista);
      }
      expect(within(fila).queryByText("Cuándo parar")).toBeNull();
    }
    expect(screen.getAllByText("Cuándo parar")).toHaveLength(1);
  });

  it("TST-F3-040 en la prueba de flexiones, Cuándo parar está a la vista fuera del plegable cerrado y antes del conteo", () => {
    render(<Resistencia zonasSensibles={[]} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const aviso = pararALaVista("EJ-029");
    antesQue(aviso, screen.getByLabelText("Cantidad de flexiones"));
    antesQue(aviso, screen.getByRole("button", { name: "Seguir" }));
  });

  it("TST-F3-040 en la plancha, Cuándo parar está a la vista antes de empezar y con el cronómetro corriendo", () => {
    const { reloj, avanzar } = relojFalso();
    render(
      <Resistencia
        zonasSensibles={[]}
        flexionesGuardadas={10}
        alMedir={vi.fn()}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    const antes = pararALaVista("EJ-058");
    const empezar = screen.getByRole("button", { name: "Empezar" });
    antesQue(antes, empezar);
    fireEvent.click(empezar);
    avanzar(5_000);
    const corriendo = pararALaVista("EJ-058");
    antesQue(corriendo, screen.getByRole("button", { name: "Paré" }));
    antesQue(corriendo, screen.getByRole("button", { name: "Me duele la zona lumbar" }));
  });

  it("TST-F3-006 sin zonas declaradas, 20 flexiones y 90 s de plancha quedan guardados y la medida da 50", async () => {
    const { reloj, avanzar } = relojFalso();
    const alMedir = vi.fn();
    render(
      <Resistencia
        zonasSensibles={["ninguna"]}
        alMedir={alMedir}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    fireEvent.change(screen.getByLabelText("Cantidad de flexiones"), { target: { value: "20" } });
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await screen.findByRole("heading", { name: "Plancha" });
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    avanzar(90_000);
    fireEvent.click(screen.getByRole("button", { name: "Paré" }));
    await screen.findByText(/Listo: plancha de 90 s/);
    expect(alMedir).toHaveBeenCalledWith("flexiones", 20, false);
    expect(alMedir).toHaveBeenCalledWith("plancha", 90, false);
  });

  it("TST-F3-007 a los 45 s, 'me duele la zona lumbar' detiene el cronómetro, guarda 45 s y recuerda consultar si el dolor sigue", async () => {
    const { reloj, avanzar } = relojFalso();
    const alMedir = vi.fn();
    render(
      <Resistencia
        zonasSensibles={[]}
        flexionesGuardadas={20}
        alMedir={alMedir}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    avanzar(45_000);
    fireEvent.click(screen.getByRole("button", { name: "Me duele la zona lumbar" }));
    await screen.findByText(RECORDATORIO_LUMBAR);
    expect(alMedir).toHaveBeenCalledWith("plancha", 45, false);
    // El cronómetro quedó detenido: aunque pase el tiempo, no cambia ni se guarda de nuevo.
    avanzar(30_000);
    expect(alMedir).toHaveBeenCalledTimes(1);
  });

  it("TST-F3-007 el botón 'Paré' ocupa la mitad inferior de la pantalla y todos los botones miden 44 px o más", () => {
    const { reloj } = relojFalso();
    render(
      <Resistencia
        zonasSensibles={[]}
        flexionesGuardadas={0}
        alMedir={vi.fn()}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    const pare = screen.getByRole("button", { name: "Paré" });
    expect(pare.style.height).toBe("50vh");
    expect(pare.style.position).toBe("fixed");
    expect(pare.style.bottom).toBe("0px");
    for (const b of screen.getAllByRole("button"))
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });

  it("TST-F3-009 la plancha para sola al llegar a 600 s y guarda 600", async () => {
    vi.useFakeTimers();
    try {
      const { reloj, avanzar } = relojFalso();
      const alMedir = vi.fn();
      render(
        <Resistencia
          zonasSensibles={[]}
          flexionesGuardadas={10}
          alMedir={alMedir}
          alTerminar={vi.fn()}
          alPosponer={vi.fn()}
          reloj={reloj}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      avanzar(700_000);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(250);
      });
      expect(alMedir).toHaveBeenCalledWith("plancha", 600, false);
      expect(alMedir).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("TST-F3-008 con zona hombro declarada ve el aviso y la opción de saltear; si saltea, la medida usa solo la plancha", async () => {
    const { reloj, avanzar } = relojFalso();
    const alMedir = vi.fn();
    render(
      <Resistencia
        zonasSensibles={["hombro"]}
        alMedir={alMedir}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    expect(screen.getByText(AVISO_FLEXIONES)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hacerla igual" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Saltear" }));
    fireEvent.click(await screen.findByRole("button", { name: "Empezar" }));
    avanzar(90_000);
    fireEvent.click(screen.getByRole("button", { name: "Paré" }));
    await screen.findByText(/flexiones salteadas/);
    expect(alMedir).toHaveBeenCalledTimes(1);
    expect(alMedir).toHaveBeenCalledWith("plancha", 90, true);
  });

  it("TST-F3-008 TST-F1-058 con el codo o con la muñeca (por separado) el aviso también aparece; sin esas zonas no", () => {
    const { reloj } = relojFalso();
    for (const zona of ["codo", "muñeca"]) {
      const { unmount } = render(
        <Resistencia
          zonasSensibles={[zona]}
          alMedir={vi.fn()}
          alTerminar={vi.fn()}
          alPosponer={vi.fn()}
          reloj={reloj}
        />,
      );
      expect(screen.getByText(AVISO_FLEXIONES)).toBeInTheDocument();
      expect(AVISO_FLEXIONES).toContain(zona);
      unmount();
    }
    render(
      <Resistencia
        zonasSensibles={["lumbar", "rodilla"]}
        alMedir={vi.fn()}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    expect(screen.queryByText(AVISO_FLEXIONES)).toBeNull();
  });

  it("TST-F3-009 150 flexiones o 700 s de plancha se rechazan mostrando el rango válido y no se guardan", async () => {
    const alMedir = vi.fn();
    render(<Resistencia zonasSensibles={[]} alMedir={alMedir} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Cantidad de flexiones"), { target: { value: "150" } });
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_RANGO_FLEXIONES);
    expect(alMedir).not.toHaveBeenCalled();
    cleanup();
    render(
      <Resistencia
        zonasSensibles={[]}
        flexionesGuardadas={5}
        alMedir={alMedir}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Segundos de plancha"), { target: { value: "700" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar plancha" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_RANGO_PLANCHA);
    expect(alMedir).not.toHaveBeenCalled();
  });
});

describe("marcas de fuerza (REQ-F3-04)", () => {
  it("TST-F3-010 el 1RM de 80 kg × 8 es 101,33 kg y se muestra con un decimal", () => {
    expect(unRMEstimado(8000, 8)).toBe(10133);
    expect(unRMTexto(10133)).toBe("101,3");
  });

  it("TST-F3-010 la pantalla guarda el 1RM y lo muestra con un decimal", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({
        marcas: [{ clave: "sentadilla", cargaCentesimas: 8000, reps: 8 }],
        pesoCorporal: 75,
      }),
    );
    const fila = (await screen.findByText(/1RM estimado/)).closest("li");
    expect(fila).toHaveTextContent("101,3");
    expect(fila).toHaveTextContent("kg");
  });

  it("TST-F3-010 con unidades en libras, el 1RM y el mensaje de peso corporal se muestran en lb", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="lb"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "20" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "176" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("lb");
    expect(alerta).not.toHaveTextContent("kg");
    expect(alGuardar).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "165" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    const hecho = (await screen.findByText(/1RM estimado/)).closest("li");
    expect(hecho).toHaveTextContent("lb");
    expect(hecho).not.toHaveTextContent("kg");
    // 176 lb = 79,83 kg; × (30 + 8) ÷ 30 = 101,12 kg = 222,9 lb.
    expect(hecho).toHaveTextContent("222,");
  });

  it("TST-F3-036 las marcas guardadas muestran cada ejercicio en su fila con el valor y la unidad, y el aviso 'Marcas guardadas.'", async () => {
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="kg"
        alGuardar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Marcas guardadas.");
    const fila = screen.getByText("Sentadilla trasera con barra").closest("li");
    expect(fila).toHaveTextContent("1RM estimado");
    expect(fila).toHaveTextContent("101,3");
    expect(fila).toHaveTextContent("kg");
    expect(screen.getByText(/no hace falta probarla/)).toBeInTheDocument();
  });

  it("TST-F3-010 la dominada sin lastre guarda con el peso corporal como carga, y con lastre los suma (PAR-25)", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[
          { clave: "dominada", ejercicioId: "EJ-044" },
          { clave: "sentadilla", ejercicioId: "EJ-001" },
        ]}
        unidades="kg"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({
        marcas: [{ clave: "dominada", cargaCentesimas: 7500, reps: 10 }],
        pesoCorporal: 75,
      }),
    );
    cleanup();
    const conLastre = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "dominada", ejercicioId: "EJ-044" }]}
        unidades="kg"
        alGuardar={conLastre}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText("Lastre de Dominadas"), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await waitFor(() =>
      expect(conLastre).toHaveBeenCalledWith({
        marcas: [{ clave: "dominada", cargaCentesimas: 8500, reps: 5 }],
        pesoCorporal: 75,
      }),
    );
  });

  it("TST-F3-010 la dominada sin peso corporal válido no se guarda", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "dominada", ejercicioId: "EJ-044" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F3-011 80 kg × 12 se rechaza explicando que solo vale de 1 a 10 repeticiones y no se guarda", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_REPS_MARCA);
    // La pantalla explica qué hacer con más de 10: sumar peso hasta quedar en el rango.
    expect(screen.getByText(AYUDA_REPS)).toBeInTheDocument();
    expect(alGuardar).not.toHaveBeenCalled();
    expect(unRMEstimado(8000, 12)).toBeNull();
    expect(unRMEstimado(8000, 0)).toBeNull();
  });

  it("TST-F3-012 con zona lumbar no se pide sentadilla trasera ni peso muerto convencional y se ofrecen prensa e hip thrust", () => {
    const claves = marcasPedibles({ lugar: "gimnasio", equipo: [], zonasSensibles: ["lumbar"] }, []).map(
      (m) => m.clave,
    );
    expect(claves).not.toContain("sentadilla");
    expect(claves).not.toContain("peso-muerto");
    expect(claves).toContain("prensa");
    expect(claves).toContain("hip-thrust");
    // Sin zonas se piden los 8 ejercicios base, y ninguna marca sin repeticiones de 1 a 10 se acepta como máximo.
    expect(marcasPedibles({ lugar: "gimnasio", equipo: [], zonasSensibles: ["ninguna"] }, [])).toHaveLength(8);
  });

  it("TST-F3-012 en casa solo con mancuernas no se piden ejercicios de gimnasio y un ejercicio bloqueado no se pide", () => {
    const casa = marcasPedibles({ lugar: "casa", equipo: ["mancuernas"], zonasSensibles: ["ninguna"] }, []);
    expect(casa.map((m) => m.clave)).not.toContain("prensa");
    const bloqueado = marcasPedibles({ lugar: "gimnasio", equipo: [], zonasSensibles: ["ninguna"] }, ["EJ-025"]);
    expect(bloqueado.map((m) => m.clave)).not.toContain("press-banca");
  });
});

describe("dominadas y mancuernas en las marcas (REQ-F3-04, D132)", () => {
  /** Carga las dominadas (y opcionalmente el lastre) con 67 kg de peso corporal y guarda. */
  function dominadas(lastre: string | null, alGuardar = vi.fn()) {
    render(
      <MarcasFuerza
        pedibles={[{ clave: "dominada", ejercicioId: "EJ-044" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "67" } });
    if (lastre !== null) fireEvent.change(screen.getByLabelText("Lastre de Dominadas"), { target: { value: lastre } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    return alGuardar;
  }

  it("TST-F3-029 67 kg y 5 kg de lastre × 10: se ve el lastre con el total al lado y se guarda peso corporal + lastre", async () => {
    const alGuardar = dominadas("5");
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({
        marcas: [{ clave: "dominada", cargaCentesimas: 7200, reps: 10 }],
        pesoCorporal: 67,
      }),
    );
    // 72 kg × 40 ÷ 30 = 96 kg; lastre = 96 − 67 = 29 kg.
    // DES-D4-40: la frase de D132 es la leyenda de la fila de "Dominadas" y el número grande es el lastre, no el total.
    const fila = (
      await screen.findByText("1RM estimado con 29 kg de lastre (96 kg contando tu peso corporal)")
    ).closest("li");
    expect(fila).toHaveTextContent(/^Dominadas/);
    expect(fila?.querySelector(".marcas-fila-valor")).toHaveTextContent(/^29\s*kg$/);
    expect(screen.queryByText(/1RM estimado 96 kg/)).not.toBeInTheDocument();
  });

  it("TST-F3-029 el campo del lastre aclara que el peso corporal lo suma la app, asociado al campo", () => {
    render(
      <MarcasFuerza
        pedibles={[{ clave: "dominada", ejercicioId: "EJ-044" }]}
        unidades="kg"
        alGuardar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    expect(AYUDA_LASTRE).toBe("Solo el peso que te colgás. Tu peso corporal lo suma la app.");
    expect(screen.getByLabelText("Lastre de Dominadas")).toHaveAccessibleDescription(AYUDA_LASTRE);
  });

  it("TST-F3-030 sin lastre × 10 con 67 kg: 22,3 kg de lastre y 89,3 kg contando el peso corporal", async () => {
    const alGuardar = dominadas(null);
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({
        marcas: [{ clave: "dominada", cargaCentesimas: 6700, reps: 10 }],
        pesoCorporal: 67,
      }),
    );
    const fila = (
      await screen.findByText("1RM estimado con 22,3 kg de lastre (89,3 kg contando tu peso corporal)")
    ).closest("li");
    expect(fila).toHaveTextContent(/^Dominadas/);
    expect(fila?.querySelector(".marcas-fila-valor")).toHaveTextContent(/^22,3\s*kg$/);
  });

  it("TST-F3-030 resultadoMarca: dominadas, mancuernas y el resto, en kg", () => {
    expect(
      resultadoMarca({ clave: "dominada", ejercicioId: "EJ-044", rm: 9600, pesoCorporalKg: 67, unidades: "kg" }),
    ).toBe("1RM estimado con 29 kg de lastre (96 kg contando tu peso corporal)");
    expect(
      resultadoMarca({ clave: "dominada", ejercicioId: "EJ-044", rm: 8933, pesoCorporalKg: 67, unidades: "kg" }),
    ).toBe("1RM estimado con 22,3 kg de lastre (89,3 kg contando tu peso corporal)");
    expect(
      resultadoMarca({ clave: "remo-con-apoyo", ejercicioId: "EJ-040", rm: 2666, pesoCorporalKg: 67, unidades: "kg" }),
    ).toBe("1RM estimado 26,6 kg por mancuerna");
    expect(
      resultadoMarca({ clave: "sentadilla", ejercicioId: "EJ-001", rm: 10133, pesoCorporalKg: 75, unidades: "kg" }),
    ).toBe("1RM estimado 101,3 kg");
  });

  it("TST-F3-030 resultadoMarca en lb: el lastre y el total se pasan a libras", () => {
    // 29 kg = 63,93 lb → 63,9; 96 kg = 211,64 lb → 211,6.
    expect(
      resultadoMarca({ clave: "dominada", ejercicioId: "EJ-044", rm: 9600, pesoCorporalKg: 67, unidades: "lb" }),
    ).toBe("1RM estimado con 63,9 lb de lastre (211,6 lb contando tu peso corporal)");
    // 26,66 kg = 58,77 lb → 58,7.
    expect(
      resultadoMarca({ clave: "remo-con-apoyo", ejercicioId: "EJ-040", rm: 2666, pesoCorporalKg: 67, unidades: "lb" }),
    ).toBe("1RM estimado 58,7 lb por mancuerna");
  });

  it("TST-F3-030 el lastre nunca se muestra negativo: si el 1RM queda por debajo del peso corporal, muestra 0", () => {
    expect(
      resultadoMarca({ clave: "dominada", ejercicioId: "EJ-044", rm: 6000, pesoCorporalKg: 67, unidades: "kg" }),
    ).toBe("1RM estimado con 0 kg de lastre (60 kg contando tu peso corporal)");
    expect(
      resultadoMarca({ clave: "dominada", ejercicioId: "EJ-044", rm: 6000, pesoCorporalKg: 67, unidades: "lb" }),
    ).toMatch(/^1RM estimado con 0 lb de lastre/);
  });

  it("TST-F3-031 el remo con mancuernas pide y muestra la carga por mancuerna; los de barra siguen diciendo Carga", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[
          { clave: "remo-con-apoyo", ejercicioId: "EJ-040" },
          { clave: "sentadilla", ejercicioId: "EJ-001" },
        ]}
        unidades="kg"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    const remo = screen.getByLabelText(/^Carga por mancuerna de /);
    expect(remo).toHaveAccessibleDescription(AYUDA_POR_MANCUERNA);
    expect(AYUDA_POR_MANCUERNA).toBe("Anotá el peso de una sola mancuerna, no la suma de las dos.");
    expect(screen.getByText("Carga por mancuerna (kg)")).toBeInTheDocument();
    // La sentadilla con barra sigue con "Carga", sin "por mancuerna" ni ayuda.
    const sentadilla = screen.getByLabelText("Carga de Sentadilla trasera con barra");
    expect(sentadilla).not.toHaveAccessibleDescription();
    expect(screen.getAllByText(/por mancuerna/)).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "67" } });
    fireEvent.change(remo, { target: { value: "20" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de .*mancuerna/i), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({
        marcas: [{ clave: "remo-con-apoyo", cargaCentesimas: 2000, reps: 10 }],
        pesoCorporal: 67,
      }),
    );
    const filaRemo = (await screen.findByText("1RM estimado 26,6 kg por mancuerna")).closest("li");
    expect(filaRemo?.querySelector(".marcas-fila-valor")).toHaveTextContent(/^26,6\s*kg$/);
  });

  it("TST-F3-031 en lb el rótulo dice Carga por mancuerna (lb)", () => {
    render(
      <MarcasFuerza
        pedibles={[{ clave: "remo-con-apoyo", ejercicioId: "EJ-040" }]}
        unidades="lb"
        alGuardar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    expect(screen.getByText("Carga por mancuerna (lb)")).toBeInTheDocument();
  });

  it("TST-F3-031 de los ejercicios base, el único con dos mancuernas es el remo con apoyo (EJ-040)", () => {
    const conMancuernas = Object.values(EJERCICIOS_BASE).filter(
      (id) => BIBLIOTECA.find((e) => e.id === id)?.equipo === "mancuernas",
    );
    expect(conMancuernas).toEqual(["EJ-040"]);
    expect(Object.values(EJERCICIOS_BASE).filter((id) => porMancuerna(id))).toEqual(["EJ-040"]);
    expect(porMancuerna("EJ-NO-EXISTE")).toBe(false);
  });

  it("TST-F3-032 un lastre que no es un número se explica y no se guarda", async () => {
    const alGuardar = dominadas("cinco");
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_LASTRE);
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F3-032 las dominadas sin un peso corporal válido se explican y no se guardan", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "dominada", ejercicioId: "EJ-044" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText("Lastre de Dominadas"), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("El peso corporal va de");
    expect(alGuardar).not.toHaveBeenCalled();
  });
});
