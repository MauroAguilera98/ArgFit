// REQ-F2-06 · REQ-F2-07 · TST-F2-012 · TST-F2-013 · TST-F2-014 · TST-F2-015 · TST-F2-016 · TASK-F2-03 · REQ-F5-16 · TST-F5-044 · TASK-F5-06 · TST-F2-040 · TST-F2-041 · TASK-D4-52 · TASK-D1-06 · TASK-D4-61 · TASK-D4-73 · REQ-F6-14 · TST-F6-075 · TASK-D3-15 · DES-D4-53
// REQ-F2-07 · TST-F2-078 · TST-F2-079 · TASK-D4-78
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA_COMPLETA } from "../../catalogo/bibliotecaCompleta";
import { ejercicioCarga, parsearKg, pasoDe, validarCargaMinima, validarPaso } from "../../data/ajustes";
import { sugerirCarga } from "../../domain/progresion/sugerirCarga";
import { esModoEstricto } from "../../domain/progresion/zonas";
import { MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import type { AjusteEjercicio, ContextoCarga, Ejercicio, EjercicioPropio } from "../../domain/tipos";
import { Biblioteca } from "./Biblioteca";
import { propioComoFicha } from "./buscar";
import { EjercicioPropioForm } from "./EjercicioPropio";
import { Ficha, PasoEquipo, TEXTO_BARRA_SOLA } from "./Ficha";

afterEach(cleanup);

// DES-D1-06: el ejercicio completo, con sus textos, como lo devolvía la biblioteca antes de separarlos.
const ej = (id: string): Ejercicio => {
  const e = BIBLIOTECA_COMPLETA.find((x) => x.id === id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

const contexto = (zonas: string[] = []): ContextoCarga => ({
  zonasDeclaradas: zonas,
  modoPrudente: false,
  patrones: {},
  desbloqueos: [],
  experiencia: "intermedio",
  sexo: "hombre",
  pesoCorporal: 75,
  marca1RM: null,
  rutina: null,
});
const AHORA = new Date(2026, 11, 2, 12, 0).getTime();

describe("paso y carga mínima del equipo (REQ-F2-06)", () => {
  it("TST-F2-013 un paso de 0 o de 10 kg se rechaza y dice el rango válido; también uno que no va de a 0,25", () => {
    for (const malo of [0, 10, 0.1, 5.25, -1, Number.NaN]) {
      const r = validarPaso(malo);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.motivo).toMatch(/0,25.*5/);
    }
    expect(validarPaso(0.25)).toEqual({ ok: true, centesimas: 25 });
    expect(validarPaso(5)).toEqual({ ok: true, centesimas: 500 });
    expect(validarCargaMinima(501).ok).toBe(false);
    expect(validarCargaMinima(-1).ok).toBe(false);
    expect(validarCargaMinima(20)).toEqual({ ok: true, centesimas: 2000 });
  });

  it("TST-F2-013 el texto con coma o con punto se lee igual y lo que no es un número da null", () => {
    expect(parsearKg("1,25")).toBe(1.25);
    expect(parsearKg("0.5")).toBe(0.5);
    expect(parsearKg("")).toBeNull();
    expect(parsearKg("1e2")).toBeNull();
    expect(parsearKg("abc")).toBeNull();
  });

  it("TST-F2-012 un ejercicio por repeticiones o por segundos no lleva paso en kg", () => {
    expect(ejercicioCarga(ej("EJ-029"), null).modo).toBe("reps");
    const ajuste: AjusteEjercicio = { ejercicioId: "EJ-029", paso: 50, cargaMinima: null };
    expect(pasoDe(ej("EJ-029"), ajuste)).toBe(0);
  });

  it("TST-F2-013 'Guardar mi equipo' ocupa el ancho de los selectores y los dos grupos de 'Ejercicio nuevo' comparten estilo de grupo (TASK-D4-61)", () => {
    const { unmount } = render(<PasoEquipo ejercicio={ej("EJ-025")} ajuste={null} alGuardar={vi.fn()} />);
    expect(screen.getByRole("button", { name: /guardar mi equipo/i })).toHaveClass("tu-equipo-guardar");
    unmount();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={vi.fn()} />);
    const medida = screen.getByRole("group", { name: "Cómo se mide" });
    const zonas = screen.getByRole("group", { name: /Carga mucho alguna de estas zonas/ });
    expect(medida).toHaveClass("grupo-campos");
    expect(zonas).toHaveClass("grupo-campos");
  });

  it("TST-F2-013 los select reservan 36 px a la derecha para la flecha del tema, sin que el relleno en línea la tape (TASK-D4-61)", () => {
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={vi.fn()} />);
    const selects = document.querySelectorAll("select");
    expect(selects.length).toBeGreaterThan(0);
    for (const s of selects) expect((s as HTMLElement).style.padding).toBe("8px 36px 8px 12px");
  });

  it("TST-F2-013 en la ficha, un paso de 10 kg no se guarda y se ve el rango; uno válido se guarda", async () => {
    const alGuardar = vi.fn();
    render(<PasoEquipo ejercicio={ej("EJ-025")} ajuste={null} alGuardar={alGuardar} />);
    const campo = screen.getByLabelText(/^salto de peso/i);
    fireEvent.change(campo, { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    expect(alGuardar).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/0,25.*5/);
    fireEvent.change(campo, { target: { value: "0,5" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledWith({ ejercicioId: "EJ-025", paso: 50, cargaMinima: null }));
  });

  it("TST-F2-013 el error de la ficha queda atado al campo que falló, y se va al corregirlo (PV-18)", () => {
    render(<PasoEquipo ejercicio={ej("EJ-025")} ajuste={null} alGuardar={vi.fn()} />);
    const paso = screen.getByLabelText(/^salto de peso/i);
    const minima = screen.getByLabelText(/^peso más liviano/i);
    expect(paso).toHaveAttribute("aria-invalid", "false");
    fireEvent.change(paso, { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    expect(paso).toHaveAttribute("aria-invalid", "true");
    expect(paso).toHaveAccessibleDescription(/0,25.*5/);
    expect(minima).toHaveAttribute("aria-invalid", "false");
    fireEvent.change(paso, { target: { value: "0,5" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    expect(paso).toHaveAttribute("aria-invalid", "false");
  });

  it("TST-F2-013 al guardar bien dice 'Guardado'; si falla, muestra el error genérico, y mientras guarda un segundo toque no guarda otra vez", async () => {
    let soltar: () => void = () => undefined;
    const alGuardar = vi
      .fn<() => Promise<void>>()
      .mockImplementationOnce(() => new Promise<void>((ok) => (soltar = ok)))
      .mockRejectedValueOnce(new Error("falla"))
      .mockResolvedValue(undefined);
    render(<PasoEquipo ejercicio={ej("EJ-025")} ajuste={null} alGuardar={alGuardar} />);
    const guardar = () => screen.getByRole("button", { name: /guardar mi equipo/i });
    expect(screen.queryByRole("status")).toBeNull();
    fireEvent.click(guardar());
    fireEvent.click(guardar());
    await waitFor(() => expect(guardar()).toHaveAttribute("aria-busy", "true"));
    expect(alGuardar).toHaveBeenCalledTimes(1);
    soltar();
    expect(await screen.findByRole("status")).toHaveTextContent("Guardado");
    expect(guardar()).not.toHaveAttribute("aria-busy", "true");
    // Segundo intento: falla, sin "Guardado" y con el aviso de siempre.
    fireEvent.click(guardar());
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(screen.queryByRole("status")).toBeNull();
    // Tercer intento: sale bien y el error se va.
    fireEvent.click(guardar());
    expect(await screen.findByRole("status")).toHaveTextContent("Guardado");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F2-012 los botones del paso miden 44 px como mínimo y suben y bajan de a 0,25 kg", () => {
    render(<PasoEquipo ejercicio={ej("EJ-025")} ajuste={null} alGuardar={vi.fn()} />);
    abrirEquipo();
    const mas = screen.getByRole("button", { name: /subir el salto de peso/i });
    const menos = screen.getByRole("button", { name: /bajar el salto de peso/i });
    for (const b of [mas, menos]) expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    fireEvent.click(mas);
    expect(screen.getByLabelText(/^salto de peso/i)).toHaveValue("1,5");
    fireEvent.click(menos);
    fireEvent.click(menos);
    expect(screen.getByLabelText(/^salto de peso/i)).toHaveValue("1");
  });
});

/** "Salto de peso" y "Peso más liviano" arrancan plegados (DES-D4-35): los abre para usar sus botones. */
const abrirEquipo = () => {
  for (const nombre of [/^salto de peso( ·|$)/i, /^peso más liviano( ·|$)/i]) {
    const b = screen.getByRole("button", { name: nombre });
    if (b.getAttribute("aria-expanded") !== "true") fireEvent.click(b);
  }
};

describe("tu equipo explicado en palabras simples (REQ-F2-06)", () => {
  it("TST-F2-040 cada campo dice qué es con un ejemplo, y el peso más liviano sube y baja de a un salto de peso", () => {
    render(<PasoEquipo ejercicio={ej("EJ-001")} ajuste={null} alGuardar={vi.fn()} />);
    // Plegados de entrada, con el valor en el encabezado.
    const encabezado = screen.getByRole("button", { name: "Salto de peso · 2,5 kg" });
    expect(encabezado).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: /^peso más liviano · .+ kg$/i })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("button", { name: "Subir el salto de peso" })).toBeNull();
    abrirEquipo();
    // Abierto, el encabezado dice solo el nombre: el valor está en el campo.
    expect(encabezado).toHaveAttribute("aria-expanded", "true");
    expect(encabezado).toHaveAccessibleName("Salto de peso");
    const salto = screen.getByLabelText("Salto de peso (kg)");
    const liviano = screen.getByLabelText("Peso más liviano (kg)");
    expect(salto).toHaveAccessibleDescription(/lo menos que podés sumar de una vez/i);
    expect(salto).toHaveAccessibleDescription(/1,25 kg/);
    expect(liviano).toHaveAccessibleDescription(/la barra sola/i);
    expect(liviano).toHaveAccessibleDescription(/nunca te propone menos/i);
    expect(screen.queryByText(/aumento de peso|carga mínima/i)).toBeNull();
    fireEvent.change(salto, { target: { value: "2,5" } });
    fireEvent.change(liviano, { target: { value: "20" } });
    fireEvent.click(screen.getByRole("button", { name: "Subir el peso más liviano" }));
    expect(liviano).toHaveValue("22,5");
    fireEvent.click(screen.getByRole("button", { name: "Bajar el peso más liviano" }));
    fireEvent.click(screen.getByRole("button", { name: "Bajar el peso más liviano" }));
    expect(liviano).toHaveValue("17,5");
    for (const nombre of ["Subir el peso más liviano", "Bajar el peso más liviano"]) {
      expect(Number.parseInt(screen.getByRole("button", { name: nombre }).style.minHeight, 10)).toBeGreaterThanOrEqual(
        44,
      );
    }
  });

  it("TST-F2-041 el peso más liviano no baja de 0 con el botón y uno fuera de rango se rechaza con el rango en palabras simples", async () => {
    const alGuardar = vi.fn();
    render(<PasoEquipo ejercicio={ej("EJ-001")} ajuste={null} alGuardar={alGuardar} />);
    abrirEquipo();
    const liviano = screen.getByLabelText("Peso más liviano (kg)");
    fireEvent.change(liviano, { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Bajar el peso más liviano" }));
    expect(liviano).toHaveValue("0");
    fireEvent.change(liviano, { target: { value: "600" } });
    // Plegado y con un valor fuera de rango: al guardar se abre para mostrar el campo con el error.
    fireEvent.click(screen.getByRole("button", { name: "Peso más liviano" }));
    expect(screen.getByRole("button", { name: "Peso más liviano · 600 kg" })).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(screen.getByRole("button", { name: "Guardar mi equipo" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("El peso más liviano va de 0 a 500 kg, de a 0,25.");
    expect(screen.getByRole("button", { name: "Peso más liviano" })).toHaveAttribute("aria-expanded", "true");
    expect(alGuardar).not.toHaveBeenCalled();
  });
});

describe("peso más liviano de un ejercicio con barra (REQ-F6-14, DES-F2-04, D138)", () => {
  const prefs = (barra: number) => ({
    unidades: "kg" as const,
    barraDiscos: { unidad: "kg" as const, barra, discos: [2500, 125] },
  });

  it("TST-F6-075 con la barra de Preferencias en 15 kg, la ficha del press militar muestra 15 kg y sin cambios no guarda un ajuste", async () => {
    const alGuardar = vi.fn();
    render(<PasoEquipo ejercicio={ej("EJ-034")} ajuste={null} alGuardar={alGuardar} preferencias={prefs(1500)} />);
    expect(screen.getByRole("button", { name: "Peso más liviano · 15 kg" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({ ejercicioId: "EJ-034", paso: null, cargaMinima: null }),
    );
  });

  it("TST-F6-075 si la persona fija 10 kg se guarda el ajuste; sin preferencias vale la barra de 20 kg", async () => {
    const alGuardar = vi.fn();
    render(<PasoEquipo ejercicio={ej("EJ-034")} ajuste={null} alGuardar={alGuardar} />);
    expect(screen.getByRole("button", { name: "Peso más liviano · 20 kg" })).toBeInTheDocument();
    abrirEquipo();
    fireEvent.change(screen.getByLabelText("Peso más liviano (kg)"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({ ejercicioId: "EJ-034", paso: null, cargaMinima: 1000 }),
    );
  });

  it("TST-F6-075 con la barra en 45 lb se ve en kg (20,41) y guardar sin tocarla no da error ni guarda un ajuste", async () => {
    const alGuardar = vi.fn();
    const lb = { unidades: "lb" as const, barraDiscos: { unidad: "lb" as const, barra: 4500, discos: [4500] } };
    render(<PasoEquipo ejercicio={ej("EJ-025")} ajuste={null} alGuardar={alGuardar} preferencias={lb} />);
    expect(screen.getByRole("button", { name: "Peso más liviano · 20,41 kg" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({ ejercicioId: "EJ-025", paso: null, cargaMinima: null }),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F6-075 el peso más liviano de un ejercicio con barra lleva la etiqueta 'La barra sola' con el ícono de barra (DES-D4-53)", () => {
    render(<PasoEquipo ejercicio={ej("EJ-034")} ajuste={null} alGuardar={vi.fn()} preferencias={prefs(1500)} />);
    abrirEquipo();
    const etiqueta = screen.getByText(TEXTO_BARRA_SOLA);
    expect(etiqueta).toHaveClass("etiqueta-peso");
    expect(etiqueta.querySelector("svg")).toHaveAttribute("data-icono", "barra");
    expect(screen.getByLabelText("Peso más liviano (kg)")).toHaveAccessibleDescription(/La barra sola/);
    cleanup();
    // Con un peso más liviano propio, o sin barra, no la lleva.
    render(
      <PasoEquipo
        ejercicio={ej("EJ-034")}
        ajuste={{ ejercicioId: "EJ-034", paso: null, cargaMinima: 1000 }}
        alGuardar={vi.fn()}
      />,
    );
    abrirEquipo();
    expect(screen.queryByText(TEXTO_BARRA_SOLA)).toBeNull();
    cleanup();
    render(<PasoEquipo ejercicio={ej("EJ-003")} ajuste={null} alGuardar={vi.fn()} />);
    abrirEquipo();
    expect(screen.queryByText(TEXTO_BARRA_SOLA)).toBeNull();
  });

  it("TST-F6-075 un ejercicio sin barra sigue mostrando el de su ficha", () => {
    render(<PasoEquipo ejercicio={ej("EJ-003")} ajuste={null} alGuardar={vi.fn()} preferencias={prefs(1500)} />);
    expect(ej("EJ-003").equipo).not.toBe("barra");
    expect(
      screen.getByRole("button", {
        name: `Peso más liviano · ${String(ej("EJ-003").cargaMinima / 100).replace(".", ",")} kg`,
      }),
    ).toBeInTheDocument();
  });
});

describe("aumento de peso al cambiar de ficha (REQ-F2-06)", () => {
  it("TST-F2-012 al pasar de una ficha a otra, el aumento de peso que se ve y se guarda es el del ejercicio nuevo", async () => {
    const alGuardar = vi.fn();
    const perfil = { lugar: "gimnasio", equipo: [] as string[], zonasSensibles: [] as string[] };
    const ajusteEj001: AjusteEjercicio = { ejercicioId: "EJ-001", paso: 100, cargaMinima: null };
    const { rerender } = render(
      <Ficha ejercicio={ej("EJ-001")} perfil={perfil} bloqueados={[]} ajuste={{ actual: ajusteEj001, alGuardar }} />,
    );
    expect(screen.getByLabelText(/^salto de peso/i)).toHaveValue("1");
    rerender(<Ficha ejercicio={ej("EJ-003")} perfil={perfil} bloqueados={[]} ajuste={{ actual: null, alGuardar }} />);
    expect(screen.getByLabelText(/^salto de peso/i)).toHaveValue("2");
    fireEvent.click(screen.getByRole("button", { name: /guardar mi equipo/i }));
    await waitFor(() =>
      expect(alGuardar).toHaveBeenCalledWith({ ejercicioId: "EJ-003", paso: null, cargaMinima: null }),
    );
  });
});

describe("ejercicio propio (REQ-F2-07)", () => {
  const rellenar = (nombre: string) => {
    fireEvent.change(screen.getByLabelText(/^nombre/i), { target: { value: nombre } });
    fireEvent.change(screen.getByLabelText(/^tipo/i), { target: { value: "fuerza" } });
    fireEvent.change(screen.getByLabelText(/patrón o zona/i), { target: { value: "tirón" } });
    fireEvent.change(screen.getByLabelText(/^equipo/i), { target: { value: "máquina" } });
    fireEvent.click(screen.getByLabelText(/repeticiones/i));
    fireEvent.change(screen.getByLabelText(/^salto de peso/i), { target: { value: "2,5" } });
  };

  it("TST-F2-014 sin zonas declaradas, crea 'Remo en máquina Hammer' con zonas 'ninguna' y queda listo para una rutina y para registrar series", async () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    rellenar("Remo en máquina Hammer");
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    const propio = alGuardar.mock.calls[0]?.[0] as EjercicioPropio;
    expect(propio).toMatchObject({
      nombre: "Remo en máquina Hammer",
      patron: "tirón",
      equipo: "máquina",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["ninguna"],
    });
    expect(propio.id).toMatch(/^P-/);
    // Después se puede buscar y registrar con las reglas de carga, como uno de la biblioteca ("ninguna" no es una zona).
    const carga = ejercicioCarga(propioComoFicha(propio), null);
    expect(carga).toMatchObject({ id: propio.id, modo: "kg", paso: 250, cargaAltaPara: [] });
    expect(sugerirCarga(carga, { sesiones: [], series: [] }, contexto(), AHORA).regla).toBe("primera-vez");
  });

  it("TST-F2-014 si el guardado falla, se avisa con un alerta y el formulario sigue usable para reintentar", async () => {
    const alGuardar = vi.fn().mockRejectedValueOnce(new Error("falla de prueba")).mockResolvedValueOnce(undefined);
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    rellenar("Remo en máquina Hammer");
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    // Los datos siguen cargados y "Guardar" vuelve a intentar con el mismo ejercicio (mismo id: no se duplica).
    expect(screen.getByLabelText(/^nombre/i)).toHaveValue("Remo en máquina Hammer");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(2));
    const [primero, segundo] = alGuardar.mock.calls.map((c) => c[0] as EjercicioPropio);
    expect(segundo?.id).toBe(primero?.id);
    await waitFor(() => expect(screen.queryByText(MENSAJE_ERROR_GUARDAR)).not.toBeInTheDocument());
  });

  it("TST-F5-044 mientras el guardado no terminó, 'Guardar' se anuncia ocupado y un segundo toque no guarda dos veces", async () => {
    let terminar: () => void = () => undefined;
    const alGuardar = vi.fn(
      () =>
        new Promise<void>((resolver) => {
          terminar = resolver;
        }),
    );
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    rellenar("Remo en máquina Hammer");
    fireEvent.click(screen.getByLabelText("Ninguna"));
    const guardar = screen.getByRole("button", { name: "Guardar" });
    guardar.focus();
    fireEvent.click(guardar);
    fireEvent.click(guardar);
    await waitFor(() => expect(guardar).toHaveAttribute("aria-busy", "true"));
    expect(guardar).toHaveAttribute("aria-disabled", "true");
    // Sigue enfocable (no `disabled`): el foco no se pierde mientras guarda.
    expect(guardar).not.toBeDisabled();
    expect(guardar).toHaveFocus();
    fireEvent.click(guardar);
    expect(alGuardar).toHaveBeenCalledTimes(1);
    terminar();
    await waitFor(() => expect(guardar).not.toHaveAttribute("aria-busy", "true"));
    expect(guardar).not.toHaveAttribute("aria-disabled", "true");
    expect(alGuardar).toHaveBeenCalledTimes(1);
  });

  it("TST-F2-015 sin responder la pregunta de zonas no se guarda, se señala la pregunta y el foco va ahí", () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    rellenar("Remo en máquina Hammer");
    // Nada preseleccionado: ni una zona ni "Ninguna".
    for (const c of screen.getAllByRole("checkbox")) expect(c).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar).not.toHaveBeenCalled();
    expect(screen.getByText("Falta responder")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /carga mucho alguna de estas zonas/i })).toHaveFocus();
  });

  it("TST-F2-015 cada error queda atado a su campo con aria-invalid y aria-describedby (PV-18)", () => {
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={vi.fn()} />);
    // TST-F2-079: el salto de peso solo se pide con carga externa (con peso corporal, el de arranque, no está).
    fireEvent.change(screen.getByLabelText(/^equipo/i), { target: { value: "máquina" } });
    const nombre = screen.getByLabelText(/^nombre/i);
    expect(nombre).toHaveAttribute("aria-invalid", "false");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(nombre).toHaveAttribute("aria-invalid", "true");
    expect(nombre).toHaveAccessibleDescription("Falta responder");
    const paso = screen.getByLabelText(/^salto de peso/i);
    expect(paso).toHaveAttribute("aria-invalid", "true");
    expect(paso).toHaveAccessibleDescription(/Falta responder/);
    expect(screen.getByRole("group", { name: /carga mucho alguna de estas zonas/i })).toHaveAccessibleDescription(
      "Falta responder",
    );
    rellenar("Remo en máquina Hammer");
    fireEvent.change(screen.getByLabelText(/^salto de peso/i), { target: { value: "9" } });
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByLabelText(/^nombre/i)).toHaveAttribute("aria-invalid", "false");
    const pasoMal = screen.getByLabelText(/^salto de peso/i);
    expect(pasoMal).toHaveAttribute("aria-invalid", "true");
    expect(pasoMal).toHaveAccessibleDescription(/.*0,25.*5/);
  });

  it("TST-F2-015 destildar la última zona deja la pregunta sin responder: no queda 'Ninguna' marcada y no se guarda", () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    rellenar("Remo en máquina Hammer");
    fireEvent.click(screen.getByLabelText("lumbar"));
    fireEvent.click(screen.getByLabelText("lumbar"));
    expect(screen.getByLabelText("lumbar")).not.toBeChecked();
    expect(screen.getByLabelText("Ninguna")).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar).not.toHaveBeenCalled();
    expect(screen.getAllByText("Falta responder")).toHaveLength(1);
  });

  it("TST-F2-015 destildar 'Ninguna' también deja la pregunta sin responder", () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    rellenar("Remo en máquina Hammer");
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByLabelText("Ninguna"));
    expect(screen.getByLabelText("Ninguna")).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F2-012 un propio por repeticiones: con equipo que lleva carga va en kg con su paso; con peso corporal, en reps sin carga; por segundos, en segundos", () => {
    const base: EjercicioPropio = {
      id: "P-m",
      nombre: "X",
      tipo: "fuerza",
      patron: "tirón",
      equipo: "máquina",
      modo: "reps",
      paso: 250,
      zonasCargaAlta: ["lumbar"],
    };
    expect(propioComoFicha(base)).toMatchObject({ paso: 250, cargaMinima: 250, cargaAltaPara: ["lumbar"] });
    expect(propioComoFicha({ ...base, equipo: "mancuernas" })).toMatchObject({ paso: 250 });
    expect(propioComoFicha({ ...base, equipo: "peso corporal" })).toMatchObject({ paso: "reps", cargaMinima: 0 });
    expect(propioComoFicha({ ...base, modo: "segundos" })).toMatchObject({ paso: "segundos", cargaMinima: 0 });
    expect(propioComoFicha({ ...base, modo: "segundos", equipo: "peso corporal" })).toMatchObject({ paso: "segundos" });
  });

  it("TST-F2-015 'Ninguna' y las zonas se excluyen entre sí, y sin nombre tampoco se guarda", () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    fireEvent.click(screen.getByLabelText("lumbar"));
    fireEvent.click(screen.getByLabelText("rodilla"));
    fireEvent.click(screen.getByLabelText("Ninguna"));
    expect(screen.getByLabelText("lumbar")).not.toBeChecked();
    expect(screen.getByLabelText("rodilla")).not.toBeChecked();
    fireEvent.click(screen.getByLabelText("lumbar"));
    expect(screen.getByLabelText("Ninguna")).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar).not.toHaveBeenCalled();
    expect(screen.getAllByText("Falta responder").length).toBeGreaterThan(0);
  });

  it("TST-F2-015 el nombre va de 1 a 60 caracteres", () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    rellenar("x".repeat(61));
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/60/);
  });

  it("TST-F2-016 con zona lumbar, 'Peso muerto sumo' marcado como lumbar queda marcado y usa los topes estrictos de REQ-F6-09", async () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={["lumbar"]} alGuardar={alGuardar} />);
    rellenar("Peso muerto sumo");
    fireEvent.click(screen.getByLabelText("lumbar"));
    expect(screen.getByRole("status")).toHaveTextContent(/lumbar/);
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    const propio = alGuardar.mock.calls[0]?.[0] as EjercicioPropio;
    expect(propio.zonasCargaAlta).toEqual(["lumbar"]);
    const carga = ejercicioCarga(propioComoFicha(propio), null);
    expect(esModoEstricto(carga, { zonasDeclaradas: ["lumbar"], modoPrudente: false, desbloqueos: [] }, AHORA)).toEqual(
      {
        estricto: true,
        motivos: ["zona"],
      },
    );
    // En la lista aparece marcado con el nombre de la zona.
    cleanup();
    render(
      <Biblioteca
        perfil={{ lugar: "gimnasio", equipo: [], zonasSensibles: ["lumbar"] }}
        bloqueados={[]}
        alCrearPropio={vi.fn()}
        propios={[propio]}
      />,
    );
    const marca = screen.getByText("Peso muerto sumo").closest("li");
    expect(marca).toHaveTextContent(/carga alta para lumbar/i);
  });
});

describe("la unidad del ejercicio propio (REQ-F2-07, hallazgo A3)", () => {
  const perfil = { lugar: "gimnasio", equipo: [] as string[], zonasSensibles: [] as string[] };
  /** Todo el texto visible, más las etiquetas de los campos ocultas a la vista. */
  const textoDe = (el: HTMLElement) => el.textContent ?? "";

  it("TST-F2-078 con peso corporal y por segundos no hay salto de peso ni kg, se guarda sin escribirlo y su ficha no habla de kg", async () => {
    const alGuardar = vi.fn();
    const { container, unmount } = render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    fireEvent.change(screen.getByLabelText(/^nombre/i), { target: { value: "Plancha con toalla" } });
    fireEvent.click(screen.getByLabelText(/segundos/i));
    expect(screen.queryByLabelText(/^salto de peso/i)).toBeNull();
    expect(textoDe(container)).not.toMatch(/\bkg\b/);
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Falta responder")).toBeNull();
    const propio = alGuardar.mock.calls[0]?.[0] as EjercicioPropio;
    expect(propio).toMatchObject({ nombre: "Plancha con toalla", equipo: "peso corporal", modo: "segundos" });
    // [SUPUESTO] sin carga externa se guarda 2,5 kg, un dato válido para la importación que las reglas no leen.
    expect(propio.paso).toBe(250);
    expect(validarPaso(propio.paso / 100).ok).toBe(true);
    unmount();
    const ficha = render(
      <Ficha
        ejercicio={propioComoFicha(propio)}
        perfil={perfil}
        bloqueados={[]}
        ajuste={{ actual: null, alGuardar }}
      />,
    );
    expect(screen.getByText("sumando segundos")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tu equipo" })).toBeNull();
    expect(textoDe(ficha.container)).not.toMatch(/\bkg\b/);
  });

  it("TST-F2-078 con mancuernas por segundos tampoco pide el salto, y lo que se escribió antes y es válido se guarda tal cual", async () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    fireEvent.change(screen.getByLabelText(/^nombre/i), { target: { value: "Farmer hold" } });
    fireEvent.change(screen.getByLabelText(/^equipo/i), { target: { value: "mancuernas" } });
    fireEvent.change(screen.getByLabelText(/^salto de peso/i), { target: { value: "1" } });
    fireEvent.click(screen.getByLabelText(/segundos/i));
    expect(screen.queryByLabelText(/^salto de peso/i)).toBeNull();
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    expect(alGuardar.mock.calls[0]?.[0]).toMatchObject({ equipo: "mancuernas", modo: "segundos", paso: 100 });
  });

  it("TST-F2-079 con mancuernas por repeticiones el salto se pide y sin él no se guarda; con peso corporal deja de pedirse", async () => {
    const alGuardar = vi.fn();
    render(<EjercicioPropioForm zonasDeclaradas={[]} alGuardar={alGuardar} />);
    fireEvent.change(screen.getByLabelText(/^nombre/i), { target: { value: "Remo con mancuerna" } });
    fireEvent.change(screen.getByLabelText(/^equipo/i), { target: { value: "mancuernas" } });
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar).not.toHaveBeenCalled();
    const salto = screen.getByLabelText(/^salto de peso \(kg\)/i);
    expect(salto).toHaveAttribute("aria-invalid", "true");
    expect(salto).toHaveAccessibleDescription(/Falta responder/);
    expect(salto).toHaveFocus();
    // Un dato que no corresponde no queda pendiente: con peso corporal el campo se va y el ejercicio se guarda.
    fireEvent.change(screen.getByLabelText(/^equipo/i), { target: { value: "peso corporal" } });
    expect(screen.queryByLabelText(/^salto de peso/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    expect(alGuardar.mock.calls[0]?.[0]).toMatchObject({ equipo: "peso corporal", modo: "reps", paso: 250 });
  });
});
