// REQ-F3-03 · REQ-F3-04 · TST-F3-006 · TST-F3-007 · TST-F3-008 · TST-F3-009 · TST-F3-010 · TST-F3-011 · TST-F3-012 · TST-F3-029 · TST-F3-030 · TST-F3-031 · TST-F3-032 · TASK-F3-02 · TASK-F3-07 · REQ-F5-21 · TST-F5-055 · TASK-F5-10 · TST-F5-066 · TASK-F5-14 · REQ-F1-17 · TST-F1-058 · TASK-F1-08 · TST-F3-036 · TASK-D4-57 · TST-F3-041 · TASK-D4-58 · TASK-D4-64 · TASK-D4-74 · TST-F3-048 · TST-F3-049 · TST-F3-050 · TASK-F3-10 · TST-F3-053 · TST-F3-054 · TST-F3-055 · TASK-F3-11 · TST-F3-058 · TASK-F5-32
// REQ-F3-09 · TST-F3-043 · TST-F3-044 · TASK-F3-09 · TST-F3-051 · TASK-D3-15 · DES-F3-02
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../../catalogo/biblioteca";
import { conTextos } from "../../catalogo/textosFicha";
import {
  EJERCICIOS_BASE,
  type MarcaCargada,
  MENSAJE_RANGO_FLEXIONES,
  MENSAJE_RANGO_PLANCHA,
  MENSAJE_REPS_MARCA,
  marcasPedibles,
  unRMEstimado,
} from "../../data/tests";
import type { Unidad } from "../../domain/tipos";
import css from "../../ui/tema.css?raw";
import {
  AYUDA_BARRA_TOTAL,
  AYUDA_LASTRE,
  AYUDA_POR_MANCUERNA,
  AYUDA_REPS,
  MarcasFuerza,
  MENSAJE_CARGA,
  MENSAJE_FALTA_CARGA,
  MENSAJE_FALTAN_REPS,
  MENSAJE_LASTRE,
  MENSAJE_SIN_MARCAS,
  mensajePeso,
  porMancuerna,
  resultadoMarca,
  unRMTexto,
  validarMarcas,
} from "./MarcasFuerza";
import { PlanchaTramos, TRAMOS, tramosDe } from "./PlanchaTramos";
import {
  AVISO_FLEXIONES,
  AVISO_PLANCHA,
  altoEtiqueta,
  bloqueTapado,
  pareFijo,
  RECORDATORIO_LUMBAR,
  Resistencia,
  zonaVisible,
} from "./Resistencia";
import { Resultado } from "./Resultado";

afterEach(cleanup);

/** El cuerpo de la primera regla de tema.css cuyo selector es exactamente `selector`. */
const reglaCss = (selector: string): string => {
  const escapado = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = css.match(new RegExp(`(?:^|\\n)${escapado}\\s*\\{([^}]*)\\}`));
  if (!m?.[1]) throw new Error(`Sin la regla ${selector}`);
  return m[1];
};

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

/** La persona scrollea: jsdom no mueve `scrollY` solo, así que se fija a mano y se avisa el scroll. */
const scrollearA = (y: number, avisar = true) => {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true, writable: true });
  if (avisar) act(() => void window.dispatchEvent(new Event("scroll")));
};

/**
 * REQ-F3-09: al guardar bien, las marcas pasan directo al resultado. Espera que la pantalla siga (una sola vez) y deja a la
 * vista el resultado con lo que guardó, como lo escribe `guardarMarcas`: el 1RM estimado de cada marca y el peso corporal.
 */
async function alResultado(alGuardar: Mock, alTerminar: Mock, unidades: Unidad, confirmacion: string | null = null) {
  await waitFor(() => expect(alTerminar).toHaveBeenCalledOnce());
  const guardado = alGuardar.mock.lastCall?.[0] as { marcas: MarcaCargada[]; pesoCorporal: number } | undefined;
  if (guardado === undefined) throw new Error("No se guardó nada");
  // El guardado va antes de seguir: si fallara, la pantalla no tiene que irse.
  expect(alGuardar.mock.invocationCallOrder[0]).toBeLessThan(alTerminar.mock.invocationCallOrder[0] ?? 0);
  const valores = Object.fromEntries(
    guardado.marcas.map((m) => [m.clave, unRMEstimado(m.cargaCentesimas, m.reps) ?? Number.NaN]),
  );
  cleanup();
  const ahora = new Date(2026, 11, 8, 12).getTime();
  render(
    <Resultado
      tests={[{ id: "f1", tipo: "fuerza", fecha: ahora, valores, completo: true, pesoCorporal: guardado.pesoCorporal }]}
      ahoraEf={ahora}
      descartadoEn={null}
      propuestas={[]}
      unidades={unidades}
      confirmacion={confirmacion}
      alRehacer={vi.fn()}
      alDescartarRetest={vi.fn()}
      alAceptar={vi.fn()}
      alRechazar={vi.fn()}
    />,
  );
}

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

describe("la prueba de resistencia y la salud (REQ-F3-03, D154)", () => {
  const props = () => ({ alMedir: vi.fn(), alTerminar: vi.fn(), alPosponer: vi.fn() });

  it("TST-F3-053 las consignas no piden el máximo", () => {
    render(<Resistencia zonasSensibles={[]} {...props()} />);
    expect(screen.getByText(/te quedan 1 o 2: no hace falta llegar al límite/)).toBeInTheDocument();
    expect(screen.queryByText(/que puedas/)).toBeNull();
    cleanup();
    render(<Resistencia zonasSensibles={[]} flexionesGuardadas={3} {...props()} />);
    expect(screen.getByText(/sin aguantar la respiración/)).toBeInTheDocument();
  });

  it("TST-F3-054 con la zona lumbar a cuidar, o la plancha en pausa, avisa y deja postergarla con las flexiones guardadas", () => {
    for (const caso of [{ zonasSensibles: ["lumbar"] }, { zonasSensibles: [], pausados: ["EJ-058"] }]) {
      const p = props();
      render(<Resistencia flexionesGuardadas={8} {...caso} {...p} />);
      expect(screen.getByRole("note")).toHaveTextContent(AVISO_PLANCHA);
      expect(screen.queryByRole("button", { name: "Empezar" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Dejarla para después" }));
      expect(p.alPosponer).toHaveBeenCalledTimes(1);
      expect(p.alMedir).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Hacerla igual" }));
      expect(screen.getByRole("button", { name: "Empezar" })).toBeInTheDocument();
      cleanup();
    }
    render(<Resistencia zonasSensibles={[]} pausados={["EJ-029"]} {...props()} />);
    expect(screen.getByRole("note")).toHaveTextContent(AVISO_FLEXIONES);
  });

  it("TST-F3-055 'Paré' en el primer segundo no guarda 0: la plancha sigue; 'Me duele' vale siempre", async () => {
    const { reloj, avanzar } = relojFalso();
    const p = props();
    render(<Resistencia zonasSensibles={[]} flexionesGuardadas={0} reloj={reloj} {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    avanzar(400);
    fireEvent.click(screen.getByRole("button", { name: "Paré" }));
    expect(p.alMedir).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Me duele la zona lumbar" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Me duele la zona lumbar" }));
    await waitFor(() => expect(p.alMedir).toHaveBeenCalledWith("plancha", 0, false));
  });

  it("TST-F3-058 con preparación, el tiempo empieza 5 segundos después de 'Empezar' y no cuenta los de acomodarse", async () => {
    vi.useFakeTimers();
    try {
      const { reloj, avanzar } = relojFalso();
      const p = props();
      render(<Resistencia zonasSensibles={[]} flexionesGuardadas={0} preparacion={5} reloj={reloj} {...p} />);
      const pasar = (ms: number) =>
        act(() => {
          avanzar(ms);
          vi.advanceTimersByTime(ms);
        });
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      expect(screen.getByText("Acomodate: empieza en 5 segundos.")).toBeInTheDocument();
      pasar(3_000);
      fireEvent.click(screen.getByRole("button", { name: "Paré" }));
      expect(p.alMedir).not.toHaveBeenCalled();
      pasar(2_000);
      expect(screen.getByText("Empezó.")).toBeInTheDocument();
      pasar(20_000);
      await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Paré" })));
      expect(p.alMedir).toHaveBeenCalledWith("plancha", 20, false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("TST-F3-055 mientras corre la plancha la pantalla queda encendida", async () => {
    const soltar = vi.fn(async () => {});
    const request = vi.fn(async () => ({ released: false, release: soltar }));
    Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request } });
    try {
      const { reloj, avanzar } = relojFalso();
      render(<Resistencia zonasSensibles={[]} flexionesGuardadas={0} reloj={reloj} {...props()} />);
      expect(request).not.toHaveBeenCalled();
      await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Empezar" })));
      expect(request).toHaveBeenCalledWith("screen");
      avanzar(5_000);
      await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Paré" })));
      expect(soltar).toHaveBeenCalled();
    } finally {
      Reflect.deleteProperty(navigator, "wakeLock");
    }
  });
});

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
        alTerminar={vi.fn()}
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
        alTerminar={vi.fn()}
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
    render(
      <MarcasFuerza pedibles={pedibles} unidades="kg" alGuardar={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />,
    );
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

  it("TST-F3-006 TST-F3-043 sin zonas declaradas, 20 flexiones y 90 s de plancha quedan guardados y la medida da 50", async () => {
    const { reloj, avanzar } = relojFalso();
    const alMedir = vi.fn();
    const alTerminar = vi.fn();
    render(
      <Resistencia
        zonasSensibles={["ninguna"]}
        alMedir={alMedir}
        alTerminar={alTerminar}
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
    // REQ-F3-09: sin dolor, al guardar la plancha sigue solo al resultado, una vez y sin la pantalla de "Listo".
    await waitFor(() => expect(alTerminar).toHaveBeenCalledOnce());
    expect(screen.queryByRole("button", { name: "Ver resultado" })).toBeNull();
    expect(alMedir).toHaveBeenCalledWith("flexiones", 20, false);
    expect(alMedir).toHaveBeenCalledWith("plancha", 90, false);
  });

  it("TST-F3-007 TST-F3-044 a los 45 s, 'me duele la zona lumbar' detiene el cronómetro, guarda 45 s y recuerda consultar si el dolor sigue", async () => {
    const { reloj, avanzar } = relojFalso();
    const alMedir = vi.fn();
    const alTerminar = vi.fn();
    render(
      <Resistencia
        zonasSensibles={[]}
        flexionesGuardadas={20}
        alMedir={alMedir}
        alTerminar={alTerminar}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    avanzar(45_000);
    fireEvent.click(screen.getByRole("button", { name: "Me duele la zona lumbar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(RECORDATORIO_LUMBAR);
    expect(alMedir).toHaveBeenCalledWith("plancha", 45, false);
    // El cronómetro quedó detenido: aunque pase el tiempo, no cambia ni se guarda de nuevo.
    avanzar(30_000);
    expect(alMedir).toHaveBeenCalledTimes(1);
    // REQ-F3-09: con el corte lumbar no se pasa solo al resultado; primero el recordatorio, y al tocar "Ver resultado".
    expect(alTerminar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Ver resultado" }));
    expect(alTerminar).toHaveBeenCalledOnce();
  });

  it("TST-F3-044 si el guardado del corte por dolor lumbar falla y la plancha se confirma después a mano, igual se ve el recordatorio antes del resultado", async () => {
    const { reloj, avanzar } = relojFalso();
    const alMedir = vi.fn().mockRejectedValueOnce(new Error("falla")).mockResolvedValue(undefined);
    const alTerminar = vi.fn();
    render(
      <Resistencia
        zonasSensibles={[]}
        flexionesGuardadas={20}
        alMedir={alMedir}
        alTerminar={alTerminar}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    avanzar(30_000);
    fireEvent.click(screen.getByRole("button", { name: "Me duele la zona lumbar" }));
    await waitFor(() => expect(alMedir).toHaveBeenCalledTimes(1));
    fireEvent.change(await screen.findByLabelText("Segundos de plancha"), { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar plancha" }));
    await waitFor(() => expect(alMedir).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(RECORDATORIO_LUMBAR)).toBeInTheDocument();
    expect(alTerminar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Ver resultado" }));
    expect(alTerminar).toHaveBeenCalledOnce();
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
    // TASK-D4-74 · DES-D4-50: el botón grande de abajo, con su regla en tema.css; termina arriba de la barra de pestañas
    // y del borde seguro, y su borde de arriba queda en la mitad de la pantalla.
    expect(pare).toHaveClass("plancha-pare");
    const regla = reglaCss(".plancha-pare");
    expect(regla).toMatch(/position:\s*fixed/);
    expect(regla).toMatch(/bottom:\s*calc\(var\(--alto-nav\)\s*\+\s*env\(safe-area-inset-bottom/);
    expect(regla).toMatch(/height:\s*calc\(50vh\s*-\s*var\(--alto-nav\)\s*-\s*env\(safe-area-inset-bottom/);
    for (const b of screen.getAllByRole("button"))
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });

  it("TST-F3-007 al tocar 'Empezar', el tiempo y 'Me duele la zona lumbar' se llevan arriba y el foco va al bloque, no a un botón", () => {
    const { reloj } = relojFalso();
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    try {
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
      expect(scroll).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      const tiempo = screen.getByRole("timer");
      const meDuele = screen.getByRole("button", { name: "Me duele la zona lumbar" });
      const bloque = tiempo.parentElement as HTMLElement;
      // El bloque tiene solo el tiempo y "Me duele la zona lumbar", en ese orden y juntos.
      expect(bloque.contains(meDuele)).toBe(true);
      expect(Array.from(bloque.children)).toEqual([tiempo, meDuele]);
      expect(bloque.contains(screen.getByRole("button", { name: "Paré" }))).toBe(false);
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(scroll.mock.contexts[0]).toBe(bloque);
      expect(scroll.mock.calls[0]?.[0]).toMatchObject({ block: "start", behavior: "instant" });
      // Foco en el bloque (programable, fuera del orden de Tab): un Enter no dispara "Paré" ni "Me duele".
      expect(document.activeElement).toBe(bloque);
      expect(bloque).toHaveAttribute("tabindex", "-1");
      expect(document.activeElement?.tagName).not.toBe("BUTTON");
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it("TST-F3-007 si la ventana cambia de tamaño o se gira y el bloque quedó tapado, vuelve arriba sin mover el foco; si sigue a la vista o la persona subió a leer, no se mueve; al terminar deja de escuchar", () => {
    const { reloj, avanzar } = relojFalso();
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    try {
      const { container, unmount } = render(
        <Resistencia
          zonasSensibles={[]}
          flexionesGuardadas={0}
          alMedir={vi.fn()}
          alTerminar={vi.fn()}
          alPosponer={vi.fn()}
          reloj={reloj}
        />,
      );
      const main = container.querySelector("main") as HTMLElement;
      // Antes de empezar, un cambio de tamaño no mueve nada.
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(scroll).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      const bloque = screen.getByRole("timer").parentElement as HTMLElement;
      // La pantalla deja medido el alto del bloque para que tema.css limite "Paré".
      expect(main.style.getPropertyValue("--alto-plancha-curso")).toMatch(/^\d+px$/);
      expect(scroll).toHaveBeenCalledTimes(1);
      const enfocar = vi.spyOn(bloque, "focus");
      // El bloque, dentro de la ventana de jsdom (768 px de alto) o fuera de ella.
      const ubicar = (top: number) =>
        vi
          .spyOn(bloque, "getBoundingClientRect")
          .mockReturnValue(DOMRect.fromRect({ x: 0, y: top, width: 300, height: 120 }));
      ubicar(100);
      // Sigue completo y a la vista: un cambio de tamaño no mueve el scroll.
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(scroll).toHaveBeenCalledTimes(1);
      // Al girar, quedó fuera de la ventana: vuelve arriba, sin animación y sin mover el foco.
      ubicar(700);
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(scroll).toHaveBeenCalledTimes(2);
      expect(scroll.mock.contexts[1]).toBe(bloque);
      expect(scroll.mock.calls[1]?.[0]).toMatchObject({ block: "start", behavior: "instant" });
      expect(enfocar).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(bloque);
      // La persona subió a leer (el bloque quedó abajo, fuera de la ventana): aparece la barra del navegador y no se la
      // devuelve al bloque.
      ubicar(900);
      scrollearA(50);
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(scroll).toHaveBeenCalledTimes(2);
      // Vuelve a bajar hasta el bloque: desde ahí, un cambio que lo tapa sí lo trae de vuelta.
      ubicar(100);
      scrollearA(800);
      ubicar(700);
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(scroll).toHaveBeenCalledTimes(3);
      // Al cortar, se dejan de escuchar los cambios de tamaño y se quita la medida.
      avanzar(1_500);
      fireEvent.click(screen.getByRole("button", { name: "Paré" }));
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(scroll).toHaveBeenCalledTimes(3);
      expect(main.style.getPropertyValue("--alto-plancha-curso")).toBe("");
      unmount();
    } finally {
      Element.prototype.scrollIntoView = original;
      scrollearA(0, false);
    }
  });

  it("TST-F3-007 'Paré' va fijo solo si el lugar que le deja el bloque llega a su mínimo táctil", () => {
    expect(pareFijo(200, 44)).toBe(true);
    expect(pareFijo(44, 44)).toBe(true);
    // El borde rechazado: un píxel menos que el mínimo y va en la página.
    expect(pareFijo(43, 44)).toBe(false);
    expect(pareFijo(-20, 44)).toBe(false);
    // Sin medidas (sin CSS) no cambia de modo.
    expect(pareFijo(Number.NaN, Number.NaN)).toBe(true);
  });

  it("TST-F3-007 con letra grande, 'Paré' va fijo solo si además entra su palabra entera (PV-11)", () => {
    // Raíz de 32 px en 360×320: el lugar (65 px) pasa los 44 px pero no lo que pide la palabra (98 px).
    expect(pareFijo(65, 44, 98)).toBe(false);
    // El borde: justo lo que pide la palabra va fijo; medio píxel menos, en la página.
    expect(pareFijo(98, 44, 98)).toBe(true);
    expect(pareFijo(97.5, 44, 98)).toBe(false);
    // Una palabra más chica que el mínimo táctil no baja el mínimo.
    expect(pareFijo(43, 44, 30)).toBe(false);
    // Sin la medida de la palabra (sin CSS), manda el mínimo táctil.
    expect(pareFijo(44, 44, Number.NaN)).toBe(true);
  });

  it("TST-F3-007 el alto que pide la palabra de 'Paré' es la línea, el relleno y el borde", () => {
    const base = {
      fontSize: "64px",
      lineHeight: "70.4px",
      paddingTop: "8px",
      paddingBottom: "8px",
      borderTopWidth: "1.5px",
      borderBottomWidth: "1.5px",
    };
    expect(altoEtiqueta(base)).toBeCloseTo(89.4);
    // Interlineado `normal`: se supone holgado (más que la letra sola), nunca menos.
    expect(altoEtiqueta({ ...base, lineHeight: "normal" })).toBeGreaterThan(64 + 19);
    // Sin CSS (valores vacíos) no suma nada que no se sepa.
    expect(
      altoEtiqueta({
        fontSize: "",
        lineHeight: "",
        paddingTop: "",
        paddingBottom: "",
        borderTopWidth: "",
        borderBottomWidth: "",
      }),
    ).toBe(0);
  });

  it("TST-F3-007 el bloque está tapado si sale de la zona visible o si 'Paré' fijo lo pisa", () => {
    const vista = { arriba: 72, abajo: 568 };
    expect(bloqueTapado({ top: 72, bottom: 191 }, vista, { top: 320, bottom: 575 })).toBe(false);
    // Debajo del encabezado, arriba de la barra: medio píxel de redondeo y no más.
    expect(bloqueTapado({ top: 71.6, bottom: 568.4 }, vista, null)).toBe(false);
    expect(bloqueTapado({ top: 71, bottom: 191 }, vista, null)).toBe(true);
    expect(bloqueTapado({ top: 500, bottom: 569 }, vista, null)).toBe(true);
    // "Paré" fijo arriba del borde de abajo del bloque lo pisa; en la página (null) no cuenta.
    expect(bloqueTapado({ top: 72, bottom: 191 }, vista, { top: 190, bottom: 234 })).toBe(true);
    expect(bloqueTapado({ top: 72, bottom: 191 }, vista, null)).toBe(false);
    // Contra "Paré" no hay tolerancia (revisión crítica): una fracción de píxel de "Me duele" debajo de "Paré" responde como
    // "Paré". Se redondea a favor de "Me duele"; justo en el borde, o con aire, no está tapado.
    expect(bloqueTapado({ top: 72, bottom: 234.28 }, vista, { top: 234, bottom: 400 })).toBe(true);
    expect(bloqueTapado({ top: 72, bottom: 234.06 }, vista, { top: 234, bottom: 400 })).toBe(true);
    expect(bloqueTapado({ top: 72, bottom: 234 }, vista, { top: 233.9, bottom: 400 })).toBe(true);
    expect(bloqueTapado({ top: 72, bottom: 234 }, vista, { top: 234, bottom: 400 })).toBe(false);
    expect(bloqueTapado({ top: 72, bottom: 233.6 }, vista, { top: 234, bottom: 400 })).toBe(false);
    expect(bloqueTapado({ top: 72, bottom: 218.28 }, vista, { top: 234, bottom: 400 })).toBe(false);
  });

  it("TST-F3-007 si no hay lugar para 'Paré' fijo de 44 px, va en la página justo después de 'Me duele' y vuelve a fijo si hay lugar", () => {
    const { reloj } = relojFalso();
    const leer = window.getComputedStyle;
    // El lugar que resuelve tema.css para "Paré" fijo (su `max-height`), que la pantalla compara con su `min-height`.
    let libre = "30px";
    const espia = vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
      const estilo = leer(el, pseudo);
      if (!(el instanceof HTMLElement) || !el.classList.contains("plancha-pare")) return estilo;
      return new Proxy(estilo, {
        get: (t, k) => {
          if (k === "maxHeight") return libre;
          if (k === "minHeight") return "44px";
          // Lo que pide la palabra: 50 + 8 + 8 = 66 px, más que el mínimo táctil.
          if (k === "lineHeight") return "50px";
          if (k === "paddingTop" || k === "paddingBottom") return "8px";
          const v: unknown = Reflect.get(t, k);
          return typeof v === "function" ? v.bind(t) : v;
        },
      });
    });
    try {
      const { container } = render(
        <Resistencia
          zonasSensibles={[]}
          flexionesGuardadas={0}
          alMedir={vi.fn()}
          alTerminar={vi.fn()}
          alPosponer={vi.fn()}
          reloj={reloj}
        />,
      );
      const main = container.querySelector("main") as HTMLElement;
      expect(main.dataset.pare).toBeUndefined();
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      expect(main.dataset.pare).toBe("flujo");
      // Orden de foco: el tiempo, "Me duele" y "Paré", que sigue al bloque.
      const bloque = screen.getByRole("timer").parentElement as HTMLElement;
      expect(bloque.nextElementSibling).toBe(screen.getByRole("button", { name: "Paré" }));
      antesQue(
        screen.getByRole("button", { name: "Me duele la zona lumbar" }),
        screen.getByRole("button", { name: "Paré" }),
      );
      // Al agrandar la ventana vuelve a haber lugar: "Paré" vuelve a ir fijo.
      libre = "120px";
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(main.dataset.pare).toBeUndefined();
      libre = "43px";
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(main.dataset.pare).toBe("flujo");
      // Pasa los 44 px pero no entra la palabra entera (66 px): sigue en la página; con 66 px vuelve a fijo.
      libre = "65px";
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(main.dataset.pare).toBe("flujo");
      libre = "66px";
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(main.dataset.pare).toBeUndefined();
      // Al cortar, el modo se quita.
      fireEvent.click(screen.getByRole("button", { name: "Paré" }));
      expect(main.dataset.pare).toBeUndefined();
    } finally {
      espia.mockRestore();
    }
  });

  it("TST-F3-007 mientras corre la plancha la barra de pestañas se oculta y vuelve al cortar con 'Paré', con 'Me duele', al desmontar o si guardar falla", async () => {
    const raiz = document.documentElement;
    const { reloj, avanzar } = relojFalso();
    const montar = (alMedir: () => void | Promise<void> = vi.fn()) =>
      render(
        <Resistencia
          zonasSensibles={[]}
          flexionesGuardadas={0}
          alMedir={alMedir}
          alTerminar={vi.fn()}
          alPosponer={vi.fn()}
          reloj={reloj}
        />,
      );
    // Con un encabezado en la página, su alto medido queda para tema.css mientras corre la plancha.
    const encabezado = document.createElement("header");
    encabezado.className = "encabezado";
    vi.spyOn(encabezado, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 360, height: 97.2 }),
    );
    document.body.prepend(encabezado);
    try {
      // "Paré".
      let vista = montar();
      expect(raiz.dataset.plancha).toBeUndefined();
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      expect(raiz.dataset.plancha).toBe("curso");
      expect(raiz.style.getPropertyValue("--alto-encabezado-medido")).toBe("98px");
      avanzar(1_500);
      fireEvent.click(screen.getByRole("button", { name: "Paré" }));
      expect(raiz.dataset.plancha).toBeUndefined();
      expect(raiz.style.getPropertyValue("--alto-encabezado-medido")).toBe("");
      vista.unmount();
      // "Me duele la zona lumbar".
      vista = montar();
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      expect(raiz.dataset.plancha).toBe("curso");
      fireEvent.click(screen.getByRole("button", { name: "Me duele la zona lumbar" }));
      expect(raiz.dataset.plancha).toBeUndefined();
      vista.unmount();
      // Desmontar con la plancha en curso (cambiar de pantalla o un error que desmonta la pantalla).
      vista = montar();
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      expect(raiz.dataset.plancha).toBe("curso");
      vista.unmount();
      expect(raiz.dataset.plancha).toBeUndefined();
      // Guardar falla: la plancha ya no corre, la barra vuelve y el aviso queda a la vista.
      vista = montar(() => Promise.reject(new Error("sin lugar")));
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      avanzar(1_500);
      fireEvent.click(screen.getByRole("button", { name: "Paré" }));
      expect(await screen.findByRole("alert")).toBeInTheDocument();
      expect(raiz.dataset.plancha).toBeUndefined();
      vista.unmount();
    } finally {
      encabezado.remove();
    }
  });

  it("TST-F3-007 tema.css oculta la barra de abajo durante la plancha y nada reserva su alto; en escritorio la de la izquierda queda", () => {
    const bloque = css.match(/@media not all and \(min-width: 960px\) \{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(bloque).toMatch(/html\[data-plancha="curso"\] \.nav-inferior\s*\{\s*display:\s*none;/);
    expect(bloque).toMatch(/html\[data-plancha="curso"\]\s*\{[^}]*--alto-nav:\s*0px;[^}]*--borde-nav:\s*0px;/);
    // Abajo no hay barra durante la plancha en ningún ancho (en escritorio va a la izquierda): el margen de abajo solo deja
    // el borde seguro y aire, también con 960 px o más (revisión crítica: con 72 px, en una ventana baja de escritorio el
    // bloque llevado arriba se daba por tapado y dejaba de volver).
    expect(reglaCss('html[data-plancha="curso"]')).toMatch(
      /scroll-padding-bottom:\s*calc\(8px \+ env\(safe-area-inset-bottom, 0px\)\)/,
    );
    expect(css).not.toMatch(/data-plancha="curso"\][^{]*\{[^}]*scroll-padding-bottom:\s*calc\(72px/);
    // Lo que tapa arriba sale del encabezado medido, sin bajar del margen de siempre.
    expect(reglaCss('html[data-plancha="curso"]')).toMatch(
      /--margen-scroll-arriba:\s*max\(\s*calc\(72px \+ env\(safe-area-inset-top, 0px\)\),\s*calc\(var\(--alto-encabezado-medido, 0px\) \+ 8px\)\s*\)/,
    );
    // Fuera de ese bloque, ninguna regla oculta la navegación (en escritorio sigue a la izquierda).
    expect(css.replace(bloque, "")).not.toMatch(/data-plancha[^{]*\.nav-inferior/);
  });

  it("TST-F3-007 la zona visible se mide: debajo del encabezado real y arriba de la barra solo si está abajo y a la vista", () => {
    const margen = { arriba: 72, abajo: 8 };
    // Encabezado de 97 px (letra grande): manda sobre el margen.
    expect(zonaVisible(640, margen, { top: 0, bottom: 97 }, null)).toEqual({ arriba: 97, abajo: 632 });
    // Encabezado más chico que el margen: queda el margen.
    expect(zonaVisible(640, margen, { top: 0, bottom: 64 }, null).arriba).toBe(72);
    // Barra de abajo a la vista (alta con letra grande): el piso es su borde de arriba.
    expect(zonaVisible(640, margen, null, { top: 543, bottom: 640 }).abajo).toBe(543);
    // Barra oculta (caja vacía) o a la izquierda (escritorio, arranca arriba): no cuenta.
    expect(zonaVisible(640, margen, null, { top: 0, bottom: 0 }).abajo).toBe(632);
    expect(zonaVisible(768, margen, null, { top: 0, bottom: 768 }).abajo).toBe(760);
  });

  it("TST-F3-007 si la página cambia de alto (termina de cargar el dibujo) y el bloque quedó tapado, vuelve arriba; si la persona subió a leer, no; al cortar se deja de observar", () => {
    const { reloj, avanzar } = relojFalso();
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    const avisos: Array<() => void> = [];
    const observados: Element[] = [];
    const desconectar = vi.fn();
    class ObservadorFalso {
      constructor(cb: () => void) {
        avisos.push(cb);
      }
      observe(el: Element) {
        observados.push(el);
      }
      unobserve() {}
      disconnect = desconectar;
    }
    vi.stubGlobal("ResizeObserver", ObservadorFalso);
    const cuadro = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    try {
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
      expect(avisos).toHaveLength(0);
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      const bloque = screen.getByRole("timer").parentElement as HTMLElement;
      expect(avisos).toHaveLength(1);
      expect(observados).toEqual([document.body, bloque]);
      expect(scroll).toHaveBeenCalledTimes(1);
      const ubicar = (top: number) =>
        vi
          .spyOn(bloque, "getBoundingClientRect")
          .mockReturnValue(DOMRect.fromRect({ x: 0, y: top, width: 300, height: 120 }));
      const avisar = () => act(() => avisos[0]?.());
      // El scroll que deja la pantalla al llevar el bloque arriba llega un cuadro después, con el dibujo ya cargado y el
      // bloque corrido: no cuenta como que la persona subió a leer.
      ubicar(412);
      act(() => void window.dispatchEvent(new Event("scroll")));
      ubicar(700);
      avisar();
      expect(scroll).toHaveBeenCalledTimes(2);
      expect(scroll.mock.contexts[1]).toBe(bloque);
      expect(scroll.mock.calls[1]?.[0]).toMatchObject({ block: "start", behavior: "instant" });
      expect(document.activeElement).toBe(bloque);
      // Sigue a la vista: un cambio de alto no lo mueve.
      ubicar(100);
      avisar();
      expect(scroll).toHaveBeenCalledTimes(2);
      // La persona subió a leer: un cambio de alto no la devuelve al bloque.
      ubicar(900);
      scrollearA(30);
      avisar();
      expect(scroll).toHaveBeenCalledTimes(2);
      // Al cortar, se deja de observar.
      avanzar(1_500);
      fireEvent.click(screen.getByRole("button", { name: "Paré" }));
      expect(desconectar).toHaveBeenCalledTimes(1);
    } finally {
      cuadro.mockRestore();
      vi.unstubAllGlobals();
      Element.prototype.scrollIntoView = original;
      scrollearA(0, false);
    }
  });

  it("TST-F3-007 un cambio de tamaño no apaga ni prende la vuelta arriba: sin la persona lo reintenta sin bucle, y si subió a leer no la devuelve aunque siga subiendo después del cambio", () => {
    const { reloj } = relojFalso();
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    try {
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
      const bloque = screen.getByRole("timer").parentElement as HTMLElement;
      const pare = screen.getByRole("button", { name: "Paré" });
      expect(scroll).toHaveBeenCalledTimes(1);
      // "Paré" fijo de la mitad de la ventana de jsdom (768 px) para abajo.
      pare.style.position = "fixed";
      vi.spyOn(pare, "getBoundingClientRect").mockReturnValue(
        DOMRect.fromRect({ x: 0, y: 384, width: 300, height: 384 }),
      );
      const ubicar = (top: number) =>
        vi
          .spyOn(bloque, "getBoundingClientRect")
          .mockReturnValue(DOMRect.fromRect({ x: 0, y: top, width: 300, height: 120 }));
      const cambiarTamano = () => act(() => void window.dispatchEvent(new Event("resize")));
      // Un cambio de tamaño deja el bloque debajo de "Paré" y llevarlo arriba no alcanza (el scroll ya no da más): sigue
      // tapado. No es la persona que se fue: el próximo cambio lo vuelve a intentar. Y sin bucle: un intento por cambio, y el
      // aviso de scroll que deja la pantalla (misma posición) no dispara otro.
      ubicar(300);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(2);
      scrollearA(0);
      expect(scroll).toHaveBeenCalledTimes(2);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(3);
      // Una fracción de píxel debajo de "Paré" (termina en 384,28) también es tapado: vuelve arriba.
      ubicar(264.28);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(4);
      expect(scroll.mock.contexts[3]).toBe(bloque);
      expect(scroll.mock.calls[3]?.[0]).toMatchObject({ block: "start", behavior: "instant" });
      // Ya arriba. La persona sube 60 px y el bloque queda debajo de "Paré": subió a leer. La ventana cambia de alto (la
      // barra del navegador que aparece al subir) y, un cuadro después, la inercia la sube 30 px más: nada la devuelve.
      ubicar(100);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(4);
      ubicar(330);
      scrollearA(-60);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(4);
      ubicar(360);
      scrollearA(-90);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(4);
      // Una ventana más alta deja el bloque a la vista un momento y vuelve al alto de antes: el cambio de tamaño no es la
      // persona que volvió, así que tampoco la mueve.
      ubicar(200);
      cambiarTamano();
      ubicar(360);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(4);
      // Fuera de la ventana (subió al principio), lo mismo.
      ubicar(900);
      scrollearA(-500);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(4);
      // Vuelve ella al bloque con su scroll: la vuelta arriba se prende de nuevo y un cambio que lo tapa lo lleva arriba.
      ubicar(100);
      scrollearA(0);
      ubicar(300);
      cambiarTamano();
      expect(scroll).toHaveBeenCalledTimes(5);
      expect(scroll.mock.contexts[4]).toBe(bloque);
    } finally {
      Element.prototype.scrollIntoView = original;
      scrollearA(0, false);
    }
  });

  it("TST-F3-007 al desmontar con la plancha en curso, deja de escuchar los cambios de tamaño", () => {
    const { reloj } = relojFalso();
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    const quitar = vi.spyOn(window, "removeEventListener");
    try {
      const { unmount } = render(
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
      unmount();
      expect(quitar.mock.calls.some(([tipo]) => tipo === "resize")).toBe(true);
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(scroll).toHaveBeenCalledTimes(1);
    } finally {
      quitar.mockRestore();
      Element.prototype.scrollIntoView = original;
    }
  });

  it("TST-F3-007 en una pantalla baja, 'Paré' no sube más que hasta dejar a la vista el tiempo y 'Me duele', sin bajar de 44 px", () => {
    // tema.css: el tope sale de la ventana menos la barra, el encabezado, el bloque medido y el relleno de la pantalla.
    const libre =
      /--plancha-libre:\s*calc\(\s*100dvh\s*-\s*var\(--alto-nav\)\s*-\s*env\(safe-area-inset-bottom, 0px\)\s*-\s*var\(--margen-scroll-arriba\)\s*-\s*var\(--alto-plancha-curso, 0px\)\s*-\s*16px\s*\)/;
    expect(css).toMatch(libre);
    expect(reglaCss(".plancha-pare")).toMatch(/max-height:\s*calc\(var\(--plancha-libre\)\s*-\s*var\(--borde-nav\)\)/);
    expect(reglaCss(".plancha-pare")).toMatch(/min-height:\s*44px/);
    expect(reglaCss(".plancha-espacio")).toMatch(/max-height:\s*var\(--plancha-libre\)/);
    expect(reglaCss("html")).toMatch(/scroll-padding-top:\s*var\(--margen-scroll-arriba\)/);
  });

  it("TST-F3-007 con la plancha en curso, el contenido deja el margen justo para que 'Paré' no tape el tiempo ni 'Me duele la zona lumbar'", () => {
    const { reloj } = relojFalso();
    const { container } = render(
      <Resistencia
        zonasSensibles={[]}
        flexionesGuardadas={0}
        alMedir={vi.fn()}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
        reloj={reloj}
      />,
    );
    expect(container.querySelector(".plancha-espacio")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    const main = container.querySelector("main");
    expect(main?.style.paddingBottom).toBe("16px");
    // El hueco va al final del contenido, después del tiempo y de "Me duele la zona lumbar".
    const espacio = container.querySelector(".plancha-espacio");
    expect(espacio).not.toBeNull();
    expect(espacio).toHaveAttribute("aria-hidden", "true");
    expect(main?.lastElementChild).toBe(espacio);
    antesQue(screen.getByRole("timer"), espacio as HTMLElement);
    antesQue(screen.getByRole("button", { name: "Me duele la zona lumbar" }), espacio as HTMLElement);
    // Hueco + relleno de la pantalla + relleno del cuerpo (barra y borde seguro) = la mitad de la pantalla + 16 px.
    expect(reglaCss(".plancha-espacio")).toMatch(
      /height:\s*calc\(50vh\s*-\s*var\(--alto-nav\)\s*-\s*env\(safe-area-inset-bottom, 0px\)\)/,
    );
    expect(css).toMatch(/body\s*\{[^}]*padding-bottom:\s*calc\(var\(--alto-nav\)\s*\+\s*env\(safe-area-inset-bottom/);
  });

  it("TST-F3-007 el cronómetro de la plancha usa numerales tabulares desde su clase, sin tamaño en línea", () => {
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
    const tiempo = screen.getByRole("timer");
    expect(tiempo).toHaveClass("plancha-tiempo");
    expect(tiempo.getAttribute("style")).toBeNull();
    expect(reglaCss(".plancha-tiempo")).toMatch(/font-variant-numeric:\s*tabular-nums/);
    expect(reglaCss(".descanso-tiempo output")).toMatch(/font-variant-numeric:\s*tabular-nums/);
  });

  it("TST-F3-009 antes de empezar, 'Empezar', el campo de segundos y 'Confirmar plancha' van en filas de botones, y el error queda atado al campo", async () => {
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
    const empezar = screen.getByRole("button", { name: "Empezar" });
    const confirmar = screen.getByRole("button", { name: "Confirmar plancha" });
    expect(empezar.closest(".fila-botones")).not.toBeNull();
    expect(confirmar.closest(".fila-botones")).not.toBeNull();
    const campo = screen.getByLabelText("Segundos de plancha");
    expect(campo).not.toHaveAttribute("aria-invalid");
    fireEvent.change(campo, { target: { value: "700" } });
    fireEvent.click(confirmar);
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(MENSAJE_RANGO_PLANCHA);
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo.getAttribute("aria-describedby")).toBe(alerta.id);
    fireEvent.change(campo, { target: { value: "60" } });
    fireEvent.click(confirmar);
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(campo).not.toHaveAttribute("aria-invalid");
  });

  it("TST-F3-009 en las flexiones, el error de rango queda atado al campo de la cantidad", async () => {
    render(<Resistencia zonasSensibles={[]} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const campo = screen.getByLabelText("Cantidad de flexiones");
    expect(campo).not.toHaveAttribute("aria-invalid");
    fireEvent.change(campo, { target: { value: "150" } });
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(MENSAJE_RANGO_FLEXIONES);
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo.getAttribute("aria-describedby")).toBe(alerta.id);
  });

  it("TST-F3-007 debajo del cronómetro se enciende un tramo cada 10 s y al completar el minuto la fila vuelve a empezar", () => {
    expect(TRAMOS).toBe(6);
    expect(tramosDe(0)).toEqual({ encendidos: 0, minutos: 0 });
    expect(tramosDe(9)).toEqual({ encendidos: 0, minutos: 0 });
    expect(tramosDe(10)).toEqual({ encendidos: 1, minutos: 0 });
    expect(tramosDe(59)).toEqual({ encendidos: 5, minutos: 0 });
    expect(tramosDe(60)).toEqual({ encendidos: 0, minutos: 1 });
    expect(tramosDe(135)).toEqual({ encendidos: 1, minutos: 2 });
    expect(tramosDe(Number.NaN)).toEqual({ encendidos: 0, minutos: 0 });
    const { container, rerender } = render(<PlanchaTramos segundos={34} />);
    const fila = container.querySelector(".plancha-tramos");
    expect(fila).toHaveAttribute("aria-hidden", "true");
    expect(fila).not.toHaveAttribute("data-vuelta");
    expect(container.querySelectorAll(".plancha-tramo")).toHaveLength(6);
    expect(container.querySelectorAll(".plancha-tramo.encendido")).toHaveLength(3);
    rerender(<PlanchaTramos segundos={61} />);
    expect(container.querySelector(".plancha-tramos")).toHaveAttribute("data-vuelta", "true");
    expect(container.querySelectorAll(".plancha-tramo.encendido")).toHaveLength(0);
  });

  it("TST-F3-007 con la plancha corriendo los tramos siguen al cronómetro, dentro del tiempo y sin cambiar lo que dice", async () => {
    vi.useFakeTimers();
    try {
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
      const bloque = () => screen.getByRole("timer");
      expect(bloque()?.querySelectorAll(".plancha-tramo.encendido")).toHaveLength(0);
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      avanzar(25_000);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(250);
      });
      expect(screen.getByRole("timer")).toHaveTextContent(/^25 s$/);
      expect(bloque()?.querySelectorAll(".plancha-tramo.encendido")).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("TST-F3-007 los tramos son bajos y se encienden solo con transform y opacity, con movimiento permitido", () => {
    expect(reglaCss(".plancha-tramo")).toMatch(/height: 6px/);
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: no-preference\) \{\s*\.plancha-tramo\.encendido:last-of-type::after,[^{]*\{\s*animation: plancha-tramo-enciende/,
    );
    for (const nombre of ["plancha-tramo-enciende", "plancha-vuelta"]) {
      const pasos = new RegExp(`@keyframes ${nombre} \\{([\\s\\S]*?)\\n\\}`).exec(css)?.[1] ?? "";
      expect(pasos).toMatch(/transform/);
      expect(pasos).not.toMatch(/width|height|top|left|margin/);
    }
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
    const alTerminar = vi.fn();
    render(
      <Resistencia
        zonasSensibles={["hombro"]}
        alMedir={alMedir}
        alTerminar={alTerminar}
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
    // REQ-F3-09: al guardar la plancha sigue solo al resultado; las flexiones salteadas no se guardaron.
    await waitFor(() => expect(alTerminar).toHaveBeenCalledOnce());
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

/**
 * TASK-F3-10: el texto de error que va debajo de un campo de las marcas, atado por `aria-describedby`. Falla si el campo
 * no está marcado (`aria-invalid`) o no tiene su texto.
 */
function errorDe(campo: HTMLElement): HTMLElement {
  expect(campo).toHaveAttribute("aria-invalid", "true");
  const id = (campo.getAttribute("aria-describedby") ?? "").split(" ").find((x) => x.startsWith("marcas-error-"));
  const el = id === undefined ? null : document.getElementById(id);
  if (el === null) throw new Error("El campo no tiene su texto de error atado");
  return el;
}

describe("marcas de fuerza (REQ-F3-04)", () => {
  it("TST-F3-010 el 1RM de 80 kg × 8 es 101,33 kg y se muestra con un decimal", () => {
    expect(unRMEstimado(8000, 8)).toBe(10133);
    expect(unRMTexto(10133)).toBe("101,3");
  });

  it("TST-F3-010 la pantalla guarda el 1RM y lo muestra con un decimal", async () => {
    const alGuardar = vi.fn();
    const alTerminar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alTerminar={alTerminar}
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
    // REQ-F3-09: el 1RM se ve en la tarjeta de Fuerza del resultado, adonde se pasa al guardar.
    await alResultado(alGuardar, alTerminar, "kg");
    const fila = (await screen.findByText(/1RM estimado/)).closest("li");
    expect(fila).toHaveTextContent("101,3");
    expect(fila).toHaveTextContent("kg");
  });

  it("TST-F3-010 con unidades en libras, el 1RM y el mensaje de peso corporal se muestran en lb", async () => {
    const alGuardar = vi.fn();
    const alTerminar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="lb"
        alGuardar={alGuardar}
        alTerminar={alTerminar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "20" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "176" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    // TASK-F3-10: el resumen va junto al botón y el mensaje del peso, debajo de su campo.
    await screen.findByRole("alert");
    const alerta = errorDe(screen.getByLabelText("Peso corporal"));
    expect(alerta).toHaveTextContent("lb");
    expect(alerta).not.toHaveTextContent("kg");
    expect(alGuardar).not.toHaveBeenCalled();
    expect(alTerminar).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "165" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await alResultado(alGuardar, alTerminar, "lb");
    const hecho = (await screen.findByText(/1RM estimado/)).closest("li");
    expect(hecho).toHaveTextContent("lb");
    expect(hecho).not.toHaveTextContent("kg");
    // 176 lb = 79,83 kg; × (30 + 8) ÷ 30 = 101,12 kg = 222,9 lb.
    expect(hecho).toHaveTextContent("222,");
  });

  it("TST-F3-036 al guardar se pasa al resultado, que muestra 'Marcas guardadas.' y cada ejercicio en su fila con el valor y la unidad", async () => {
    const alGuardar = vi.fn();
    const alTerminar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alTerminar={alTerminar}
        alPosponer={vi.fn()}
      />,
    );
    // Antes de cargar nada, la pantalla ya dice que no hace falta probar el máximo: lo estima la app.
    expect(screen.getByText(/No hace falta probar un máximo/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    // Ya no hay una pantalla propia de "Marcas guardadas.": la confirmación va arriba del resultado.
    await waitFor(() => expect(alTerminar).toHaveBeenCalledOnce());
    expect(screen.queryByRole("status")).toBeNull();
    await alResultado(alGuardar, alTerminar, "kg", "Marcas guardadas.");
    expect(screen.getByRole("status")).toHaveTextContent("Marcas guardadas.");
    const fila = screen.getByText("Sentadilla trasera con barra").closest("li");
    expect(fila).toHaveTextContent("1RM estimado");
    expect(fila).toHaveTextContent("101,3");
    expect(fila).toHaveTextContent("kg");
  });

  it("TST-F3-036 si guardar falla, la pantalla avisa y no pasa al resultado", async () => {
    const alTerminar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "sentadilla", ejercicioId: "EJ-001" }]}
        unidades="kg"
        alGuardar={vi.fn().mockRejectedValue(new Error("falla"))}
        alTerminar={alTerminar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(alTerminar).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Guardar marcas" })).toBeEnabled();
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
        alTerminar={vi.fn()}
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
        alTerminar={vi.fn()}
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
        alTerminar={vi.fn()}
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
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText(/^Carga de/), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de/), { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await screen.findByRole("alert");
    expect(errorDe(screen.getByLabelText(/^Repeticiones de/))).toHaveTextContent(MENSAJE_REPS_MARCA);
    // La pantalla explica qué hacer con más de 10: sumar peso hasta quedar en el rango.
    expect(screen.getByText(AYUDA_REPS)).toBeInTheDocument();
    expect(alGuardar).not.toHaveBeenCalled();
    expect(unRMEstimado(8000, 12)).toBeNull();
    expect(unRMEstimado(8000, 0)).toBeNull();
  });

  it("TST-F3-011 TST-F3-032 cada error queda atado a su campo (repeticiones, peso corporal o lastre) y se va al corregirlo", async () => {
    render(
      <MarcasFuerza
        pedibles={[
          { clave: "sentadilla", ejercicioId: "EJ-001" },
          { clave: "dominada", ejercicioId: "EJ-044" },
        ]}
        unidades="kg"
        alGuardar={vi.fn()}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    const guardar = () => fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    const peso = screen.getByLabelText("Peso corporal");
    const reps = screen.getByLabelText(/^Repeticiones de Sentadilla/);
    const lastre = screen.getByLabelText("Lastre de Dominadas");
    // TASK-F3-10: cada error va en su texto debajo del campo, atado por aria-describedby; el resumen va junto al botón.
    const atado = (campo: HTMLElement, texto: string) => {
      expect(screen.getByRole("alert")).toHaveTextContent("Revisá el dato marcado en rojo.");
      expect(errorDe(campo)).toHaveTextContent(texto);
      for (const otro of [peso, reps, lastre].filter((c) => c !== campo))
        expect(otro).not.toHaveAttribute("aria-invalid");
    };
    for (const c of [peso, reps, lastre]) expect(c).not.toHaveAttribute("aria-invalid");
    fireEvent.change(peso, { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText(/^Carga de Sentadilla/), { target: { value: "80" } });
    fireEvent.change(reps, { target: { value: "12" } });
    guardar();
    await screen.findByRole("alert");
    atado(reps, MENSAJE_REPS_MARCA);
    fireEvent.change(reps, { target: { value: "8" } });
    fireEvent.change(lastre, { target: { value: "cinco" } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "10" } });
    guardar();
    await waitFor(() => expect(lastre).toHaveAttribute("aria-invalid", "true"));
    atado(lastre, MENSAJE_LASTRE);
    // La ayuda del lastre sigue asociada al campo junto con el error.
    expect(lastre).toHaveAccessibleDescription(new RegExp(AYUDA_LASTRE.replace(/\./g, "\\.")));
    fireEvent.change(lastre, { target: { value: "5" } });
    fireEvent.change(peso, { target: { value: "10" } });
    guardar();
    await waitFor(() => expect(peso).toHaveAttribute("aria-invalid", "true"));
    atado(peso, "El peso corporal va de");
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
  function dominadas(lastre: string | null, alGuardar = vi.fn(), alTerminar = vi.fn()) {
    render(
      <MarcasFuerza
        pedibles={[{ clave: "dominada", ejercicioId: "EJ-044" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alTerminar={alTerminar}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "67" } });
    if (lastre !== null) fireEvent.change(screen.getByLabelText("Lastre de Dominadas"), { target: { value: lastre } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    return { alGuardar, alTerminar };
  }

  it("TST-F3-029 67 kg y 5 kg de lastre × 10: se ve el lastre con el total al lado y se guarda peso corporal + lastre", async () => {
    const { alGuardar, alTerminar } = dominadas("5");
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({
        marcas: [{ clave: "dominada", cargaCentesimas: 7200, reps: 10 }],
        pesoCorporal: 67,
      }),
    );
    await alResultado(alGuardar, alTerminar, "kg");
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
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    expect(AYUDA_LASTRE).toBe("Solo el peso que te colgás. Tu peso corporal lo suma la app.");
    expect(screen.getByLabelText("Lastre de Dominadas")).toHaveAccessibleDescription(AYUDA_LASTRE);
  });

  it("TST-F3-030 sin lastre × 10 con 67 kg: 22,3 kg de lastre y 89,3 kg contando el peso corporal", async () => {
    const { alGuardar, alTerminar } = dominadas(null);
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({
        marcas: [{ clave: "dominada", cargaCentesimas: 6700, reps: 10 }],
        pesoCorporal: 67,
      }),
    );
    await alResultado(alGuardar, alTerminar, "kg");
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
    const alTerminar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[
          { clave: "remo-con-apoyo", ejercicioId: "EJ-040" },
          { clave: "sentadilla", ejercicioId: "EJ-001" },
        ]}
        unidades="kg"
        alGuardar={alGuardar}
        alTerminar={alTerminar}
        alPosponer={vi.fn()}
      />,
    );
    const remo = screen.getByLabelText(/^Carga por mancuerna de /);
    expect(remo).toHaveAccessibleDescription(AYUDA_POR_MANCUERNA);
    expect(AYUDA_POR_MANCUERNA).toBe("Anotá el peso de una sola mancuerna, no la suma de las dos.");
    expect(screen.getByText("Carga por mancuerna (kg)")).toBeInTheDocument();
    // La sentadilla con barra sigue con "Carga", sin "por mancuerna": lleva la etiqueta de barra (TST-F3-051, D138), no la
    // de mancuerna ni la de lastre.
    const sentadilla = screen.getByLabelText("Carga de Sentadilla trasera con barra");
    expect(sentadilla).toHaveAccessibleDescription(AYUDA_BARRA_TOTAL);
    expect(sentadilla).not.toHaveAccessibleDescription(AYUDA_POR_MANCUERNA);
    expect(sentadilla).not.toHaveAccessibleDescription(AYUDA_LASTRE);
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
    await alResultado(alGuardar, alTerminar, "kg");
    const filaRemo = (await screen.findByText("1RM estimado 26,6 kg por mancuerna")).closest("li");
    expect(filaRemo?.querySelector(".marcas-fila-valor")).toHaveTextContent(/^26,6\s*kg$/);
  });

  it("TST-F3-031 en lb el rótulo dice Carga por mancuerna (lb)", () => {
    render(
      <MarcasFuerza
        pedibles={[{ clave: "remo-con-apoyo", ejercicioId: "EJ-040" }]}
        unidades="lb"
        alGuardar={vi.fn()}
        alTerminar={vi.fn()}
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
    const { alGuardar, alTerminar } = dominadas("cinco");
    await screen.findByRole("alert");
    expect(errorDe(screen.getByLabelText("Lastre de Dominadas"))).toHaveTextContent(MENSAJE_LASTRE);
    expect(alGuardar).not.toHaveBeenCalled();
    expect(alTerminar).not.toHaveBeenCalled();
  });

  it("TST-F3-032 las dominadas sin un peso corporal válido se explican y no se guardan", async () => {
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={[{ clave: "dominada", ejercicioId: "EJ-044" }]}
        unidades="kg"
        alGuardar={alGuardar}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Peso corporal"), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText("Lastre de Dominadas"), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Dominadas"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await screen.findByRole("alert");
    expect(errorDe(screen.getByLabelText("Peso corporal"))).toHaveTextContent("El peso corporal va de");
    expect(alGuardar).not.toHaveBeenCalled();
  });
});

describe("faltantes al guardar las marcas (REQ-F3-04, TASK-F3-10)", () => {
  const PEDIBLES = [
    { clave: "sentadilla", ejercicioId: "EJ-001" },
    { clave: "press-banca", ejercicioId: "EJ-025" },
    { clave: "dominada", ejercicioId: "EJ-044" },
  ];
  let scroll: Mock;
  beforeEach(() => {
    scroll = vi.fn();
    // jsdom no tiene scrollIntoView: se espía para ver adónde lleva la pantalla.
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      writable: true,
      value: scroll,
    });
  });
  afterEach(() => {
    delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    vi.unstubAllGlobals();
  });

  function abrir(alGuardar = vi.fn()) {
    render(
      <MarcasFuerza
        pedibles={PEDIBLES}
        unidades="kg"
        alGuardar={alGuardar}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    const escribir = (etiqueta: string | RegExp, valor: string) =>
      fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
    const guardar = () => fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    const campos = () => ({
      peso: screen.getByLabelText("Peso corporal"),
      cargaSentadilla: screen.getByLabelText(/^Carga de Sentadilla/),
      repsSentadilla: screen.getByLabelText(/^Repeticiones de Sentadilla/),
      cargaPress: screen.getByLabelText(/^Carga de Press banca/),
      repsPress: screen.getByLabelText(/^Repeticiones de Press banca/),
      lastre: screen.getByLabelText("Lastre de Dominadas"),
      repsDominadas: screen.getByLabelText("Repeticiones de Dominadas"),
    });
    return { alGuardar, escribir, guardar, campos };
  }

  /** Solo los campos dados están marcados en rojo; el resto, no. */
  function soloMarcados(todos: Record<string, HTMLElement>, marcados: HTMLElement[]) {
    for (const c of Object.values(todos)) {
      if (marcados.includes(c)) expect(c).toHaveAttribute("aria-invalid", "true");
      else expect(c).not.toHaveAttribute("aria-invalid");
    }
  }

  it("TST-F3-048 carga sin repeticiones y repeticiones sin carga: los dos campos en rojo con su texto, la pantalla va al primero y no se guarda", async () => {
    const { alGuardar, escribir, guardar, campos } = abrir();
    escribir("Peso corporal", "75");
    escribir(/^Carga de Sentadilla/, "80");
    escribir(/^Repeticiones de Press banca/, "8");
    guardar();
    const c = campos();
    expect(await screen.findByRole("alert")).toHaveTextContent("Revisá los 2 datos marcados en rojo.");
    soloMarcados(c, [c.repsSentadilla, c.cargaPress]);
    const textoReps = errorDe(c.repsSentadilla);
    const textoCarga = errorDe(c.cargaPress);
    expect(textoReps).toHaveTextContent(MENSAJE_FALTAN_REPS);
    expect(textoCarga).toHaveTextContent(MENSAJE_FALTA_CARGA);
    // Cada texto va debajo de su campo (después en el orden del documento).
    expect(c.repsSentadilla.compareDocumentPosition(textoReps) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(c.cargaPress.compareDocumentPosition(textoCarga) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // La pantalla y el foco van a las repeticiones de la sentadilla, el primero contando desde arriba.
    await waitFor(() => expect(c.repsSentadilla).toHaveFocus());
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.mock.contexts[0]).toBe(c.repsSentadilla);
    expect(scroll).toHaveBeenCalledWith({ block: "center", behavior: "smooth" });
    expect(alGuardar).not.toHaveBeenCalled();
    // Tocar "Guardar marcas" otra vez vuelve a llevar al primero, aunque el foco se haya ido.
    c.peso.focus();
    guardar();
    await waitFor(() => expect(c.repsSentadilla).toHaveFocus());
    expect(scroll).toHaveBeenCalledTimes(2);
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F3-048 si la persona pidió reducir el movimiento, la pantalla va al campo sin animación", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((q: string) => ({ matches: q === "(prefers-reduced-motion: reduce)", media: q })),
    );
    const { escribir, guardar, campos } = abrir();
    escribir("Peso corporal", "75");
    escribir(/^Carga de Sentadilla/, "80");
    guardar();
    await waitFor(() => expect(campos().repsSentadilla).toHaveFocus());
    expect(scroll).toHaveBeenCalledWith({ block: "center", behavior: "auto" });
  });

  it("TST-F3-049 sin peso corporal y una marca a medias: los dos en rojo, la pantalla al peso, los vacíos sin marcar y cada marca se va al escribir", async () => {
    const { alGuardar, escribir, guardar, campos } = abrir();
    escribir(/^Carga de Press banca/, "60");
    guardar();
    const c = campos();
    expect(await screen.findByRole("alert")).toHaveTextContent("Revisá los 2 datos marcados en rojo.");
    soloMarcados(c, [c.peso, c.repsPress]);
    expect(errorDe(c.peso)).toHaveTextContent(mensajePeso("kg"));
    expect(errorDe(c.repsPress)).toHaveTextContent(MENSAJE_FALTAN_REPS);
    await waitFor(() => expect(c.peso).toHaveFocus());
    expect(scroll.mock.contexts[0]).toBe(c.peso);
    // Al escribir en el peso, su marca se va y la de las repeticiones sigue; el resumen se actualiza.
    escribir("Peso corporal", "75");
    soloMarcados(c, [c.repsPress]);
    expect(c.peso).not.toHaveAccessibleDescription(/.+/);
    expect(screen.getByRole("alert")).toHaveTextContent("Revisá el dato marcado en rojo.");
    escribir(/^Repeticiones de Press banca/, "8");
    soloMarcados(c, []);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F3-050 con peso válido y ningún ejercicio cargado: explica que hace falta una marca, nada en rojo, la pantalla al primer ejercicio y no guarda", async () => {
    const { alGuardar, escribir, guardar, campos } = abrir();
    escribir("Peso corporal", "75");
    guardar();
    const c = campos();
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_SIN_MARCAS);
    expect(screen.getByRole("alert")).not.toHaveTextContent("marcado en rojo");
    soloMarcados(c, []);
    expect(document.querySelector(".error-campo")).toBeNull();
    await waitFor(() => expect(c.cargaSentadilla).toHaveFocus());
    expect(scroll.mock.contexts[0]).toBe(c.cargaSentadilla);
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F3-048 validarMarcas marca todos los campos a la vez, en el orden de la pantalla, y un valor mal escrito conserva su mensaje", () => {
    const v = validarMarcas({
      pedibles: PEDIBLES,
      cargas: { sentadilla: "abc", "press-banca": "", dominada: "x" },
      reps: { sentadilla: "12", "press-banca": "8", dominada: "" },
      peso: "",
      unidades: "kg",
    });
    expect(v.errores).toEqual({
      peso: mensajePeso("kg"),
      "carga-sentadilla": MENSAJE_CARGA,
      "reps-sentadilla": MENSAJE_REPS_MARCA,
      "carga-press-banca": MENSAJE_FALTA_CARGA,
      "carga-dominada": MENSAJE_LASTRE,
      "reps-dominada": MENSAJE_FALTAN_REPS,
    });
    expect(v.orden).toEqual([
      "peso",
      "carga-sentadilla",
      "reps-sentadilla",
      "carga-press-banca",
      "carga-dominada",
      "reps-dominada",
    ]);
    expect(v.marcas).toEqual([]);
    expect(v.general).toBeNull();
    // El lastre vacío de las dominadas no es un faltante; un ejercicio sin ningún dato tampoco.
    const solo = validarMarcas({
      pedibles: PEDIBLES,
      cargas: {},
      reps: { dominada: "10" },
      peso: "67",
      unidades: "kg",
    });
    expect(solo.errores).toEqual({});
    expect(solo.marcas).toEqual([{ clave: "dominada", cargaCentesimas: 6700, reps: 10 }]);
  });

  it("TST-F3-048 con todo bien escrito se guardan las mismas marcas y el mismo peso corporal que antes (lastre, mancuerna y barra)", async () => {
    const pedibles = [
      { clave: "sentadilla", ejercicioId: "EJ-001" },
      { clave: "remo-con-apoyo", ejercicioId: "EJ-040" },
      { clave: "dominada", ejercicioId: "EJ-044" },
    ];
    const esperado = {
      marcas: [
        { clave: "sentadilla", cargaCentesimas: 8000, reps: 8 },
        { clave: "remo-con-apoyo", cargaCentesimas: 2000, reps: 10 },
        { clave: "dominada", cargaCentesimas: 7200, reps: 10 },
      ],
      pesoCorporal: 67,
    };
    const v = validarMarcas({
      pedibles,
      cargas: { sentadilla: "80", "remo-con-apoyo": "20", dominada: "5" },
      reps: { sentadilla: "8", "remo-con-apoyo": "10", dominada: "10" },
      peso: "67",
      unidades: "kg",
    });
    expect({ marcas: v.marcas, pesoCorporal: v.pesoKg }).toEqual(esperado);
    expect(v.errores).toEqual({});
    expect(v.orden).toEqual([]);
    expect(v.general).toBeNull();
    const alGuardar = vi.fn();
    render(
      <MarcasFuerza
        pedibles={pedibles}
        unidades="kg"
        alGuardar={alGuardar}
        alTerminar={vi.fn()}
        alPosponer={vi.fn()}
      />,
    );
    const escribir = (etiqueta: string | RegExp, valor: string) =>
      fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
    escribir("Peso corporal", "67");
    escribir(/^Carga de Sentadilla/, "80");
    escribir(/^Repeticiones de Sentadilla/, "8");
    escribir(/^Carga por mancuerna de /, "20");
    escribir(/^Repeticiones de Remo/, "10");
    escribir("Lastre de Dominadas", "5");
    escribir("Repeticiones de Dominadas", "10");
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledWith(esperado));
    expect(alGuardar).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(scroll).not.toHaveBeenCalled();
  });

  it("TST-F3-048 tema.css pinta de rojo el borde de todo campo con aria-invalid, sin cambiar su grosor", () => {
    // El selector repite los :not de la regla base de los campos: si no, pierde en especificidad y el borde queda gris.
    const regla = css.match(
      /input\[aria-invalid="true"\]:not\(\[type="radio"\]\):not\(\[type="checkbox"\]\):not\(\[type="range"\]\)[^{]*\{([^}]*)\}/,
    );
    expect(regla?.[1]).toMatch(/border-color:\s*var\(--peligro\)/);
    expect(regla?.[1]).not.toMatch(/border(-width)?:\s*\d/);
    expect(css).toMatch(/\.error-campo\s*\{[^}]*color:\s*var\(--peligro\)/);
  });
});
