// REQ-F8-03 · REQ-F8-06 · REQ-F8-10 · TST-F8-007 · TST-F8-008 · TST-F8-021 · TST-F8-004 · TST-F8-005 · TST-F8-024 · TST-F8-025 · TST-F8-016 · TST-F8-010 · TST-F8-028 · TST-F8-029 · TST-F8-030 · TST-F8-031 · TST-F8-032 · TASK-F8-01 · TASK-F8-02 · TASK-F8-03 · TASK-D3-10 · TASK-D3-11 · REQ-F1-10 · TST-F1-081 · TST-F1-082 · TASK-D4-49 · TASK-D4-51 · TASK-D4-53
// REQ-F9-15 · TST-F9-069 · TASK-D2-10
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { estadoSemana, type HechosSemana, racha, TEXTO_MOTIVO_PAUSA, validarPausa } from "../../domain/semana";
import { MOTIVOS_PAUSA, type Pausa, type Plan, type Serie, type Sesion } from "../../domain/tipos";
import { xpTotal } from "../../domain/xp";
import css from "../../ui/tema.css?raw";
import { Misiones } from "./Misiones";
import { Pausas } from "./Pausas";
import { Semana } from "./Semana";

afterEach(cleanup);

const local = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();
const SEMANA = "2026-11-23";
const CIERRE = local(2026, 11, 30, 5); // lunes 04:00 ya pasó
const plan = (dias: number[]): Plan => ({
  id: "p",
  desde: local(2026, 1, 1),
  versionRutinaId: "v",
  diasSemana: dias,
  movimientos: [],
});
const sesion = (id: string, dia: string, tipo: Sesion["tipo"] = "fuerza"): Sesion => ({
  id,
  tipo,
  diaLogico: dia,
  inicio: local(2026, 11, 23),
  fin: local(2026, 11, 23) + 1,
  creadaEn: 1,
  estado: "completa",
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: [{ ejercicioId: "EJ-001", series: 1, repsMin: 5, repsMax: 8 }],
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});
const serie = (sesionId: string, dia: string): Serie => ({
  id: `${sesionId}:0:EJ-001:1`,
  sesionId,
  ejercicioId: "EJ-001",
  diaLogico: dia,
  carga: 5000,
  cargaIngresada: 50,
  unidad: "kg",
  reps: 5,
  segundos: null,
  rir: 2,
  calentamiento: false,
  dolor: 0,
  punzante: false,
  zonaDolor: null,
  confirmadaEn: 1,
});
const hechos = (
  dias: number[],
  hechas: string[],
): HechosSemana & { maxAhora: number; misiones: never[]; pausas: never[] } => ({
  sesiones: hechas.map((d, i) => sesion(`s${i}`, d)),
  series: hechas.map((d, i) => serie(`s${i}`, d)),
  planes: [plan(dias)],
  misiones: [],
  pausas: [],
  maxAhora: 0,
});
const semanales = (h: ReturnType<typeof hechos>) => xpTotal(h, CIERRE).eventos.filter((e) => e.tipo === "semanal");

describe("misión semanal (REQ-F8-03)", () => {
  it("TST-F8-007 plan de 3 días y 2 sesiones: la semana queda cumplida y suma 150 XP al cerrar", () => {
    const h = hechos([1, 3, 5], [SEMANA, "2026-11-25"]);
    expect(estadoSemana(SEMANA, h, []).estado).toBe("cumplida");
    expect(semanales(h).map((e) => e.xp)).toEqual([150]);
    // Antes de cerrar la semana todavía no suma.
    expect(xpTotal(h, local(2026, 11, 29, 20)).eventos.filter((e) => e.tipo === "semanal")).toHaveLength(0);
  });

  it("TST-F8-008 plan de 4 días y 2 sesiones: no se cumple (hacían falta 3) y no suma XP", () => {
    const h = hechos([1, 2, 4, 5], [SEMANA, "2026-11-25"]);
    const e = estadoSemana(SEMANA, h, []);
    expect(e).toMatchObject({ estado: "no cumplida", minimo: 3 });
    expect(semanales(h)).toHaveLength(0);
  });

  it("TST-F8-021 una semana cumplida cuyo domingo ya sumó 250 XP igual suma los 150 completos", () => {
    const h = hechos([1, 3, 5], [SEMANA, "2026-11-25"]);
    const domingo = "2026-11-29";
    const extra = {
      ...h,
      sesiones: [...h.sesiones, sesion("mov", domingo, "movilidad")],
      misiones: Array.from({ length: 5 }, (_v, i) => ({
        id: `${domingo}:M${i}`,
        diaLogico: domingo,
        instante: local(2026, 11, 29, 12 + i),
      })) as never[],
    };
    const r = xpTotal(extra, CIERRE);
    expect(r.porDia[domingo]).toBeLessThanOrEqual(250);
    expect(r.eventos.find((e) => e.tipo === "semanal")?.xp).toBe(150);
  });

  it("TST-F8-007 la pantalla dice cuántas sesiones llevás, cuántas hacen falta y la racha, con texto", () => {
    const h = hechos([1, 3, 5], [SEMANA, "2026-11-25"]);
    const actual = estadoSemana(SEMANA, h, []);
    render(<Semana actual={actual} anteriores={[]} racha={racha([actual], [], CIERRE - 8 * 86_400_000)} />);
    expect(screen.getByRole("status")).toHaveTextContent("2 de 3");
    expect(screen.getByText(/Mínimo: 2/)).toBeInTheDocument();
    // Sin la explicación "Con N la semana queda cumplida…" (DES-D4-54, pedido de Mauro del 2026-12-17).
    expect(screen.queryByText(/queda cumplida/)).toBeNull();
  });
});

describe("semana en tarjeta (REQ-F8-10)", () => {
  const actual = () => estadoSemana(SEMANA, hechos([1, 2, 4, 5], [SEMANA, "2026-11-25"]), []);
  const anterior = (semana: string, estado: "cumplida" | "no cumplida") => ({
    ...actual(),
    semana,
    estado,
    hechas: estado === "cumplida" ? 3 : 1,
  });

  it("TST-F8-024 con 2 de 4 sesiones y mínimo de 3: barra a la mitad con la marca del mínimo, el texto, la racha en insignia y las semanas anteriores escritas", () => {
    render(
      <Semana
        actual={actual()}
        anteriores={[anterior("2026-11-16", "cumplida"), anterior("2026-11-09", "no cumplida")]}
        racha={2}
      />,
    );
    const barra = screen.getByRole("progressbar", { name: "Sesiones de la semana" });
    expect(barra).toHaveAttribute("aria-valuenow", "2");
    expect(barra).toHaveAttribute("aria-valuemax", "4");
    expect(barra.firstElementChild).toHaveStyle({ width: "50%" });
    const marca = screen.getByText(/Mínimo: 3/);
    expect(marca).toHaveStyle({ left: "75%" });
    expect(screen.getByRole("status")).toHaveTextContent("Llevás 2 de 4 sesiones");
    expect(screen.getByText("2 semanas")).toHaveClass("chip");
    // Sin "Las semanas en pausa no la cortan" (DES-D4-54, pedido de Mauro del 2026-12-17).
    expect(screen.queryByText(/en pausa no la cortan/)).toBeNull();
    // Las semanas anteriores van plegadas en "Semanas anteriores" (DES-D4-36), con un resumen de 44 px o más.
    const resumen = screen.getByText("Semanas anteriores", { selector: "summary" });
    const detalle = resumen.closest("details") as HTMLDetailsElement;
    expect(detalle.open).toBe(false);
    expect(resumen).toHaveClass("desplegable");
    expect(css).toMatch(/summary\.desplegable\s*\{[^}]*min-height:\s*(4[4-9]|[5-9]\d)px/);
    fireEvent.click(resumen);
    const filas = within(screen.getByRole("list", { name: "Semanas anteriores" })).getAllByRole("listitem");
    expect(filas).toHaveLength(2);
    expect(within(filas[0] as HTMLElement).getByText("cumplida")).toHaveClass("chip");
    expect(within(filas[1] as HTMLElement).getByText("sin cumplir")).toHaveClass("chip");
  });

  it("TST-F8-024 la racha de una sola semana se escribe en singular y sin plan no hay barra", () => {
    render(<Semana actual={{ ...actual(), planificadas: 0, hechas: 0 }} anteriores={[]} racha={1} />);
    expect(screen.getByText("1 semana")).toHaveClass("chip");
    expect(screen.queryByRole("progressbar")).toBeNull();
    // Sin semanas anteriores no hay desplegable.
    expect(screen.queryByText("Semanas anteriores")).toBeNull();
  });
});

describe("pausas en pantalla (REQ-F8-06)", () => {
  const props = (alDeclarar = vi.fn(async (_p: unknown) => undefined)) => ({
    pausas: [],
    semanaActual: "2026-11-30",
    validar: (p: Parameters<typeof validarPausa>[0]) => validarPausa(p, [], local(2026, 12, 2)),
    alDeclarar,
    alTerminarAntes: vi.fn(async () => undefined),
  });

  it("TST-F8-015 declarar una pausa de 1 semana desde esta semana la guarda", async () => {
    const p = props();
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    await vi.waitFor(() => expect(p.alDeclarar).toHaveBeenCalledTimes(1));
    expect(p.alDeclarar.mock.calls[0]?.[0]).toMatchObject({ semanaDesde: "2026-11-30", semanaHasta: "2026-11-30" });
  });

  it("TST-F8-016 una pausa que empieza en una semana pasada se rechaza con un motivo y no se guarda", () => {
    const p = { ...props(), semanaActual: "2026-11-16" };
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(p.alDeclarar).not.toHaveBeenCalled();
  });

  it("TST-F8-016 si al guardar la pausa se rechaza (cambió la semana con la pantalla abierta), se muestra el motivo", async () => {
    const motivo = "La pausa empieza en la semana actual o en una futura, no en una pasada.";
    const alDeclarar = vi.fn(async (_p: unknown) => {
      throw Object.assign(new Error("ARGFIT-F8-PAUSA"), { motivo });
    });
    render(<Pausas {...props(alDeclarar)} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(motivo);
    // El botón vuelve a quedar disponible para intentar de nuevo.
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Declarar pausa" })).toBeEnabled());
  });

  it("TST-F8-016 una pausa que pasa el tope de 4 semanas cada 8 muestra el mensaje con la semana desde la que se puede y no se guarda", () => {
    const vieja: Pausa = {
      id: "vieja",
      semanaDesde: "2026-10-26",
      semanaHasta: "2026-11-16",
      motivo: "",
      terminoAntes: false,
    };
    const p = {
      ...props(),
      pausas: [vieja],
      validar: (x: Parameters<typeof validarPausa>[0]) => validarPausa(x, [vieja], local(2026, 12, 2)),
    };
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    const alerta = screen.getByRole("alert");
    expect(alerta).toHaveTextContent(/hasta 4 semanas de pausa cada 8/);
    expect(alerta).toHaveTextContent(/desde el 2026-12-21/);
    expect(p.alDeclarar).not.toHaveBeenCalled();
  });

  it("TST-F8-015 el contador de semanas va de 1 a 4: no se puede pedir una pausa de 5", () => {
    render(<Pausas {...props()} />);
    const menos = screen.getByRole("button", { name: "Menos semanas" });
    const mas = screen.getByRole("button", { name: "Más semanas" });
    expect(menos).toBeDisabled();
    for (let i = 0; i < 6; i++) fireEvent.click(mas);
    expect(document.querySelector("output")).toHaveTextContent("4");
    expect(mas).toBeDisabled();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("TST-F8-025 una pausa que se superpone con otra: el error aparece junto a las opciones y no se guarda", () => {
    const otra: Pausa = {
      id: "otra",
      semanaDesde: "2026-12-07",
      semanaHasta: "2026-12-07",
      motivo: "",
      terminoAntes: false,
    };
    // La otra pausa la guardó otra pestaña con esta pantalla abierta: la pantalla no la muestra, pero la regla sí la ve.
    const p = {
      ...props(),
      validar: (x: Parameters<typeof validarPausa>[0]) => validarPausa(x, [otra], local(2026, 12, 2)),
    };
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("radio", { name: "La que viene" }));
    fireEvent.click(screen.getByRole("button", { name: "Más semanas" }));
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    const alerta = screen.getByRole("alert");
    expect(alerta).toHaveTextContent("otra pausa");
    expect(alerta.closest("form")).toBe(screen.getByRole("radio", { name: "La que viene" }).closest("form"));
    expect(p.alDeclarar).not.toHaveBeenCalled();
  });

  const guardada = (semanaDesde: string, semanaHasta: string): Pausa => ({
    id: `pausa-${semanaDesde}`,
    semanaDesde,
    semanaHasta,
    motivo: "",
    terminoAntes: false,
  });

  it("TST-F8-015 al declarar la pausa, la pantalla confirma con texto qué semanas quedaron en pausa", async () => {
    const p = props();
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    expect(await screen.findByText("Pausa declarada: del 2026-11-30 al 2026-11-30.")).toHaveAttribute("role", "status");
  });

  it("TST-F9-069 el motivo se elige entre opciones fijas, sin texto libre: cada una llega con su código y la lista la muestra", async () => {
    expect(MOTIVOS_PAUSA).toEqual(["", "viaje", "lesion", "enfermedad", "otro"]);
    for (const motivo of MOTIVOS_PAUSA) {
      const p = props();
      render(<Pausas {...p} />);
      const grupo = screen.getByRole("group", { name: "Motivo (opcional)" });
      expect(within(grupo).queryByRole("textbox")).toBeNull();
      expect(screen.queryByRole("textbox")).toBeNull();
      expect(
        within(grupo)
          .getAllByRole("radio")
          .map((r) => r.closest("label")?.textContent),
      ).toEqual(["Sin motivo", "Viaje", "Lesión", "Enfermedad", "Otro"]);
      // Sin tocar nada, la pausa va sin motivo.
      expect(within(grupo).getByRole("radio", { name: "Sin motivo" })).toBeChecked();
      fireEvent.click(within(grupo).getByRole("radio", { name: TEXTO_MOTIVO_PAUSA[motivo] }));
      fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
      await vi.waitFor(() => expect(p.alDeclarar).toHaveBeenCalledTimes(1));
      expect(p.alDeclarar.mock.calls[0]?.[0]).toMatchObject({ motivo });
      cleanup();
    }
    // Ya guardada, la fila dice el motivo con palabras; sin motivo no dice nada de más.
    render(<Pausas {...props()} pausas={[{ ...guardada("2026-11-30", "2026-11-30"), motivo: "lesion" }]} />);
    expect(screen.getByRole("listitem")).toHaveTextContent("Lesión");
    cleanup();
    render(<Pausas {...props()} pausas={[guardada("2026-11-30", "2026-11-30")]} />);
    expect(screen.getByRole("listitem")).not.toHaveTextContent(/Sin motivo|Viaje|Lesión|Enfermedad|Otro/);
  });

  it("TST-F8-015 declarar desde la semana de una pausa terminada antes la cambia y lo confirma", async () => {
    const terminada: Pausa = { ...guardada("2026-11-30", "2026-11-30"), terminoAntes: true };
    const p = { ...props(), pausas: [terminada] };
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Más semanas" }));
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    expect(await screen.findByText("Pausa cambiada: del 2026-11-30 al 2026-12-07.")).toHaveAttribute("role", "status");
    expect(p.alDeclarar).toHaveBeenCalledTimes(1);
  });

  it("TST-F8-028 terminar una pausa que ya corre avisa que la semana vuelve a contar y recién al confirmar la termina", async () => {
    const p = { ...props(), pausas: [guardada("2026-11-30", "2026-11-30")] };
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Terminar pausa" }));
    expect(p.alTerminarAntes).not.toHaveBeenCalled();
    const confirmar = screen.getByRole("button", { name: "Terminar la pausa" });
    expect(confirmar).toHaveFocus();
    expect(confirmar).toHaveAccessibleDescription(/esta semana vuelve a contar.*la racha se corta/);
    fireEvent.click(confirmar);
    await vi.waitFor(() => expect(p.alTerminarAntes).toHaveBeenCalledWith("pausa-2026-11-30"));
    expect(p.alTerminarAntes).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(screen.queryByRole("button", { name: "Terminar la pausa" })).toBeNull());
    expect(screen.getByRole("heading", { name: "Pausas" })).toHaveFocus();
  });

  it("TST-F8-029 'Seguir en pausa' cierra el aviso y no termina nada", () => {
    const p = { ...props(), pausas: [guardada("2026-11-23", "2026-12-07")] };
    render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Terminar pausa" }));
    fireEvent.click(screen.getByRole("button", { name: "Seguir en pausa" }));
    expect(p.alTerminarAntes).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Terminar la pausa" })).toBeNull();
    expect(screen.getByRole("button", { name: "Terminar pausa" })).toHaveFocus();
  });

  it("TST-F8-029 una pausa que ya pasó no ofrece terminarla, y una que todavía no empezó se cancela sin aviso", async () => {
    const p = { ...props(), pausas: [guardada("2026-11-09", "2026-11-16"), guardada("2026-12-07", "2026-12-14")] };
    render(<Pausas {...p} />);
    expect(screen.queryByRole("button", { name: "Terminar pausa" })).toBeNull();
    // La que ya pasó ni se lista: queda marcada en la constancia de Evolución.
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar pausa" }));
    await vi.waitFor(() => expect(p.alTerminarAntes).toHaveBeenCalledWith("pausa-2026-12-07"));
  });

  it("TST-F8-028 mientras se termina, el botón se anuncia ocupado, un segundo toque no la termina dos veces y una falla se avisa", async () => {
    let fallar: (e: Error) => void = () => undefined;
    const alTerminarAntes = vi.fn(
      () =>
        new Promise<void>((_ok, mal) => {
          fallar = mal;
        }),
    );
    render(<Pausas {...props()} pausas={[guardada("2026-11-30", "2026-11-30")]} alTerminarAntes={alTerminarAntes} />);
    fireEvent.click(screen.getByRole("button", { name: "Terminar pausa" }));
    const confirmar = screen.getByRole("button", { name: "Terminar la pausa" });
    fireEvent.click(confirmar);
    fireEvent.click(confirmar);
    expect(alTerminarAntes).toHaveBeenCalledTimes(1);
    expect(confirmar).toHaveAttribute("aria-busy", "true");
    // Con el guardado en curso, "Seguir en pausa" no cierra el aviso.
    fireEvent.click(screen.getByRole("button", { name: "Seguir en pausa" }));
    expect(screen.getByRole("button", { name: "Terminar la pausa" })).toBeInTheDocument();
    fallar(new Error("x"));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo cambiar la pausa");
    // El aviso se cierra y la persona decide de nuevo con lo que la pantalla muestre.
    expect(screen.queryByRole("button", { name: "Terminar la pausa" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Pausas" })).toHaveFocus();
    // Al volver a abrir el aviso, el error viejo no queda a la vista.
    fireEvent.click(screen.getByRole("button", { name: "Terminar pausa" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F8-010 el aviso de terminar la pausa no tiene palabras de culpa ni de urgencia", () => {
    render(<Pausas {...props()} pausas={[guardada("2026-11-30", "2026-11-30")]} />);
    fireEvent.click(screen.getByRole("button", { name: "Terminar pausa" }));
    const prohibidas = /perdiste|última oportunidad|fallaste|culpa|apurate|urgente|ya casi/i;
    expect(screen.getByText(/esta semana vuelve a contar/).textContent).not.toMatch(prohibidas);
  });

  it("TST-F8-024 el botón 'Declarar pausa' es el primario y 'Empieza' son tres opciones con una sola elegida", () => {
    render(<Pausas {...props()} />);
    expect(screen.getByRole("button", { name: "Declarar pausa" })).toHaveClass("primario");
    const grupo = screen.getByRole("group", { name: "Empieza" });
    const radios = within(grupo).getAllByRole("radio");
    expect(radios.map((r) => (r as HTMLInputElement).checked)).toEqual([true, false, false]);
    fireEvent.click(screen.getByRole("radio", { name: "En 2 semanas" }));
    expect(radios.map((r) => (r as HTMLInputElement).checked)).toEqual([false, false, true]);
  });

  it("TST-F8-030 con una pausa en curso o por empezar, debajo no hay opciones ni botón para declarar otra", () => {
    for (const vigente of [guardada("2026-11-30", "2026-11-30"), guardada("2026-12-07", "2026-12-14")]) {
      render(<Pausas {...props()} pausas={[vigente]} />);
      expect(screen.getByRole("button", { name: /^(Terminar|Cancelar) pausa$/ })).toBeInTheDocument();
      // La fila dice las fechas de lunes a domingo y el estado con texto.
      const fila = screen.getByRole("listitem");
      expect(fila).toHaveTextContent(
        vigente.semanaDesde === "2026-11-30" ? "Del 30 nov al 6 dic" : "Del 7 dic al 20 dic",
      );
      expect(within(fila).getByText(vigente.semanaDesde === "2026-11-30" ? "En curso" : "Por empezar")).toHaveClass(
        "chip",
      );
      expect(screen.queryByRole("group", { name: "Empieza" })).toBeNull();
      expect(screen.queryByRole("group", { name: "Semanas" })).toBeNull();
      expect(screen.queryByRole("group", { name: "Motivo (opcional)" })).toBeNull();
      expect(screen.queryByRole("button", { name: /Declarar/ })).toBeNull();
      cleanup();
    }
    // Sin pausas vigentes (solo una que ya pasó, o una terminada antes) el formulario se ve como siempre.
    const terminada: Pausa = { ...guardada("2026-11-30", "2026-12-07"), terminoAntes: true };
    render(<Pausas {...props()} pausas={[guardada("2026-11-09", "2026-11-16"), terminada]} />);
    expect(screen.getByRole("button", { name: "Declarar pausa" })).toBeInTheDocument();
    // Las que ya pasaron o se terminaron antes no se listan (pedido de Mauro): quedan en la constancia de Evolución.
    expect(screen.queryByRole("listitem")).toBeNull();
    expect(screen.getByText("No tenés pausas en curso ni por empezar.")).toBeInTheDocument();
  });

  it("TST-F8-032 una pausa que ya pasó y otra terminada antes no se listan, y se puede declarar una nueva", () => {
    const terminada: Pausa = { ...guardada("2026-11-30", "2026-12-07"), terminoAntes: true };
    render(<Pausas {...props()} pausas={[guardada("2026-11-09", "2026-11-16"), terminada]} />);
    expect(screen.queryByRole("listitem")).toBeNull();
    expect(screen.queryByText(/Del 9 nov/)).toBeNull();
    expect(screen.getByText("No tenés pausas en curso ni por empezar.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Declarar pausa" })).toBeInTheDocument();
  });

  it("TST-F8-031 al terminar la pausa que corre vuelven las opciones para declarar una nueva", () => {
    const corre = guardada("2026-11-23", "2026-12-07");
    const { rerender } = render(<Pausas {...props()} pausas={[corre]} />);
    expect(screen.queryByRole("button", { name: "Declarar pausa" })).toBeNull();
    rerender(<Pausas {...props()} pausas={[{ ...corre, terminoAntes: true }]} />);
    expect(screen.getByRole("group", { name: "Empieza" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Declarar pausa" })).toBeInTheDocument();
  });

  it("TST-F8-030 al declarar con éxito, el formulario se va, el foco pasa al título y la confirmación queda", async () => {
    const p = props();
    const { rerender } = render(<Pausas {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Declarar pausa" }));
    expect(await screen.findByText("Pausa declarada: del 2026-11-30 al 2026-11-30.")).toHaveAttribute("role", "status");
    expect(screen.getByRole("heading", { name: "Pausas" })).toHaveFocus();
    rerender(<Pausas {...p} pausas={[guardada("2026-11-30", "2026-11-30")]} />);
    expect(screen.queryByRole("button", { name: "Declarar pausa" })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Pausa declarada: del 2026-11-30 al 2026-11-30.");
  });
});

describe("misiones en pantalla (REQ-F8-02)", () => {
  it("TST-F8-004 las misiones se ven con su estado en texto y las de 1 toque tienen un botón", () => {
    const marcar = vi.fn(async (_id: string) => undefined);
    render(
      <Misiones
        misiones={[
          { id: "M01", cumplida: true },
          { id: "M10", cumplida: false },
        ]}
        zona={null}
        alMarcar={marcar}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Misiones de hoy/ }));
    expect(screen.getByText(/Completá la sesión de hoy/)).toHaveTextContent("cumplida (+20 XP)");
    fireEvent.click(screen.getByRole("button", { name: /Marcar como hecha: Caminá/ }));
    expect(marcar).toHaveBeenCalledWith("M10");
  });

  it("TST-F8-005 una misión cumplida no ofrece volver a marcarla", () => {
    render(<Misiones misiones={[{ id: "M10", cumplida: true }]} zona={null} alMarcar={vi.fn(async () => undefined)} />);
    fireEvent.click(screen.getByRole("button", { name: /Misiones de hoy/ }));
    expect(screen.queryByRole("button", { name: /Marcar como hecha/ })).toBeNull();
  });
});

describe("tarjetas separadas y semanas centradas (REQ-F1-10, TASK-D4-49)", () => {
  it("TST-F1-081 la tarjeta de la descarga se separa 16 px y el número de semanas va centrado entre − y +", () => {
    expect(css).toMatch(/\.descarga-tarjeta\s*\{[^}]*margin-top:\s*16px/);
    const regla = css.match(/\.pausas-tarjeta fieldset\.contador-dias\.pausa-grupo\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(regla).toMatch(/display:\s*grid/);
    expect(regla).toMatch(/justify-content:\s*center/);
    expect(regla).toMatch(/grid-template-areas:\s*"menos numero mas"\s*"menos unidad mas"/);
    expect(css).toMatch(/\.pausas-tarjeta \.contador-dias > output\s*\{[^}]*grid-area:\s*numero/);
    expect(css).toMatch(/\.pausas-tarjeta \.contador-dias > \.contador-unidad\s*\{[^}]*grid-area:\s*unidad/);
  });

  it("TST-F1-082 con 1 semana, 'Menos semanas' está apagado y el número no cambia", () => {
    render(
      <Pausas
        pausas={[]}
        semanaActual="2026-11-30"
        validar={(p) => validarPausa(p, [], local(2026, 12, 2))}
        alDeclarar={vi.fn(async () => undefined)}
        alTerminarAntes={vi.fn(async () => undefined)}
      />,
    );
    const menos = screen.getByRole("button", { name: "Menos semanas" });
    expect(menos).toBeDisabled();
    fireEvent.click(menos);
    const grupo = menos.closest("fieldset") as HTMLElement;
    expect(within(grupo).getByText("1", { selector: "output" })).toBeInTheDocument();
    expect(grupo).toHaveClass("contador-dias", "pausa-grupo");
  });
});
