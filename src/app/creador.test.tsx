// REQ-F4-22 · TST-F4-142 · TASK-F4-32 · TST-F4-061 · TST-F4-141 · TASK-F4-31 · TASK-D4-60 · TASK-D4-61 · TASK-D4-73 · TASK-D4-78 · REQ-F4-38 · TST-F4-154 · TST-F4-155 · TST-F4-157 · TASK-F4-34
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TASK-F4-30
// REQ-F4-35 · TST-F4-126 · TST-F4-127 · TST-F4-128 · REQ-F4-34 · TST-F4-120 · TST-F4-121 · TST-F4-122 · TST-F4-123 · TST-F4-124 · TST-F4-125 · TASK-F4-27 · REQ-F4-33 · TST-F4-115 · TST-F4-116 · TST-F4-117 · TST-F4-118 · TST-F4-119 · TASK-F4-26
// REQ-F4-30 · TST-F4-102 · TASK-F4-22 · REQ-F1-10 · TST-F1-078 · TST-F4-110 · TASK-D4-48 · TASK-D4-50
// REQ-F4-20 · TST-F4-159 · TST-F4-160 · TST-F4-161 · TASK-D3-28 · TST-F4-056 · TST-F4-057 · TST-F4-153 · TASK-F4-33 · TASK-F4-21
// REQ-F4-23 · TST-F4-146 · TST-F4-147 · TASK-D4-69
// REQ-F4-03 · REQ-F4-06 · REQ-F4-19 · REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-084 · TST-F4-091 · TST-F4-005 · TST-F4-054 · TST-F4-055 · TST-F4-056 · TST-F4-057 · TST-F4-058 · TST-F4-059 · TST-F4-060 · TST-F4-061 · TST-F4-062 · TST-F4-063 · TST-F4-064 · TST-F4-065 · TST-F4-066 · TST-F4-067 · TST-F4-068 · TST-F4-069 · TASK-F4-10 · TASK-F4-11 · REQ-F2-03 · TST-F2-028 · TASK-F2-05 · TASK-F2-14 · REQ-F4-25 · TST-F4-080 · TST-F4-081 · TST-F4-082 · TST-F4-083 · TASK-F4-13 · REQ-F1-18 · TST-F1-062 · TASK-F1-09 · REQ-F4-27 · TST-F4-093 · TST-F4-095 · TST-F4-096 · TASK-F4-17
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route, Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { DIAS, HUECOS } from "../catalogo/plantillas";
import { abrirBaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { EstadoInicio } from "../data/inicio";
import { eliminarRutina, guardarRutina, leerRutinaVigente } from "../data/rutinas";
import { DIVISIONES } from "../domain/creadorRutina";
import { diasPropuestos } from "../domain/dias";
import { gruposDeEjercicio, parteDelCuerpo } from "../domain/gruposMusculares";
import { MENSAJE_ERROR_GUARDAR } from "../domain/puedeEntrenar";
import type { DiaRutina } from "../domain/rutinaPropia";
import type { EjercicioDeRutina, EjercicioPropio } from "../domain/tipos";
import { buscar, crearIndice, propioComoFicha } from "../features/biblioteca/buscar";
import { irAPregunta, PREGUNTA_DONDE, PREGUNTA_EMPEZAR, RESPUESTAS } from "../features/plan/creador/irAPregunta";
import {
  ErrorEmpezar,
  MisRutinas,
  type RutinaDeLaLista,
  rutaEditar,
  TEXTO_ELIMINAR,
  TEXTO_ELIMINAR_ACTIVA,
  TEXTO_SESION_HOY,
  TEXTO_YA_NO_EXISTE,
} from "../features/plan/MisRutinas";
import { RutinaPropia } from "../features/plan/RutinaPropia";
import css from "../ui/tema.css?inline";
import { MisRutinasRuta, RutinaPropiaRuta, TEXTO_RUTINA_ELIMINADA } from "./rutasPlan";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  // REQ-F4-37: el borrador de una prueba no pasa a la siguiente.
  sessionStorage.clear();
});

const ej = (ejercicioId: string): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
});
/** El nombre del ejercicio de una fila del día: el botón que despliega la imagen, o el texto si es propio. */
const nombreDeFila = (fila: HTMLElement): string | undefined =>
  fila.querySelector(".imagen-ejercicio-nombre span, .imagen-ejercicio-texto")?.textContent ?? undefined;
const idDe = (nombre: string): string => {
  const f = BIBLIOTECA.find((e) => e.nombre === nombre);
  if (f === undefined) throw new Error(`falta ${nombre}`);
  return f.id;
};
const dia = (nombre: string, ids: string[] = []): DiaRutina => ({ nombre, ejercicios: ids.map(ej) });
const FUERZA = BIBLIOTECA.filter((e) => e.tipo === "fuerza").map((e) => e.id);
const perfil = {
  lugar: "gimnasio" as const,
  equipo: [] as string[],
  experiencia: "intermedio" as const,
  diasPorSemana: 3,
  minutosPorSesion: 120,
  zonasSensibles: ["ninguna"],
};

type Opciones = {
  inicial?: { nombre: string; dias: DiaRutina[] };
  bloqueados?: string[];
  alGuardar?: () => void;
  alDesbloquear?: () => void;
  propios?: EjercicioPropio[];
  perfil?: Parameters<typeof RutinaPropia>[0]["perfil"];
  azar?: () => number;
  refuerzoInicial?: boolean;
};
const montar = (o: Opciones = {}) =>
  render(
    <Router hook={memoryLocation({ path: "/plan/rutina" }).hook}>
      <RutinaPropia
        perfil={o.perfil ?? perfil}
        {...(o.azar === undefined ? {} : { azar: o.azar })}
        {...(o.refuerzoInicial === undefined ? {} : { refuerzoInicial: o.refuerzoInicial })}
        bloqueados={o.bloqueados ?? []}
        confirmaciones={[]}
        propios={o.propios ?? []}
        {...(o.inicial === undefined ? {} : { inicial: o.inicial })}
        alGuardar={o.alGuardar ?? vi.fn()}
        alDesbloquear={o.alDesbloquear ?? vi.fn()}
      />
    </Router>,
  );
const elegir = (division: string) => {
  irAPregunta(PREGUNTA_EMPEZAR);
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${division}`) }));
};
const tocarLugar = (nombre: string) => {
  irAPregunta(PREGUNTA_DONDE);
  fireEvent.click(screen.getByRole("button", { name: nombre }));
};
const secciones = () => screen.getAllByRole("region", { name: /^Día \d+$/ });
const nombresDeDias = () =>
  secciones().map((s) => (within(s).getByLabelText("Nombre del día") as HTMLInputElement).value);
const filas = (seccion: HTMLElement) => within(seccion).queryAllByRole("listitem");
const abrirPanel = (n: number) =>
  fireEvent.click(within(secciones()[n - 1] as HTMLElement).getByRole("button", { name: "Añadir ejercicios" }));
const panel = () => screen.getByRole("dialog");
/** Lo que haría la persona para ver los ejercicios de los días plegados (REQ-F4-35): tocar "Ejercicios (N)" de cada uno. */
const desplegarDias = () => {
  for (const b of screen.queryAllByRole("button", { name: /^Ejercicios \(\d+\)$/ }))
    if (b.getAttribute("aria-expanded") === "false") fireEvent.click(b);
};
/** "Ya elegidos" del panel; arranca cerrado (REQ-F4-22). */
const recuadroElegidos = () =>
  within(panel())
    .getByText(/^Ya elegidos/)
    .closest("details") as HTMLDetailsElement;
/** Lo que hace la persona al tocar el título del recuadro: jsdom no cambia `open` con el clic, así que se lo cambia y se avisa. */
const alternarElegidos = () => {
  const d = recuadroElegidos();
  d.open = !d.open;
  fireEvent(d, new Event("toggle"));
};
const anadir = (nombre: string) => fireEvent.click(within(panel()).getByRole("button", { name: `Añadir ${nombre}` }));
/** Todos los ejercicios a la vista en los días. */
const totalDeFilas = () => secciones().reduce((n, s) => n + filas(s).length, 0);
/** Vacía el día n quitando sus ejercicios de a uno, como haría la persona: la división llega prearmada (REQ-F4-20). */
const vaciarDia = (n: number) => {
  const seccion = () => secciones()[n - 1] as HTMLElement;
  const cuenta = within(seccion()).queryByRole("button", { name: /^Ejercicios \(\d+\)$/ });
  if (cuenta?.getAttribute("aria-expanded") === "false") fireEvent.click(cuenta);
  for (;;) {
    const quitar = within(seccion()).queryAllByRole("button", { name: /^Quitar (?!el día )/ })[0];
    if (quitar === undefined) return;
    fireEvent.click(quitar);
  }
};

describe("crear desde una división o personalizada (REQ-F4-20)", () => {
  it("TST-F4-056 'Empuje, tirón y pierna' crea 3 días con su nombre, prearmados con ejercicios, y dice que es una forma de organizar la semana", () => {
    const alGuardar = vi.fn();
    montar({ alGuardar });
    expect(screen.queryAllByRole("region", { name: /^Día \d+$/ })).toHaveLength(0);
    irAPregunta(PREGUNTA_EMPEZAR);
    expect(screen.getByText(/forma de organizar la semana, no una indicación profesional/)).toBeInTheDocument();
    elegir("Empuje, tirón y pierna");
    expect(nombresDeDias()).toEqual(["Empuje", "Tirón", "Pierna"]);
    // Llegan plegados con su cuenta (REQ-F4-35); al desplegarlos, cada día tiene ejercicios.
    for (const s of secciones())
      expect(within(s).getByRole("button", { name: /^Ejercicios \(\d+\)$/ })).toHaveAttribute("aria-expanded", "false");
    desplegarDias();
    for (const s of secciones()) expect(filas(s).length).toBeGreaterThan(0);
    expect(screen.queryByText(/sin ejercicios posibles/)).toBeNull();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-056 las 4 opciones son las divisiones de PAR-58 y 'Personalizado' crea 1 día", () => {
    montar();
    irAPregunta(PREGUNTA_EMPEZAR);
    // "Armar al azar" (REQ-F4-27) va en el mismo grupo, aparte de las divisiones.
    const grupo = screen.getByRole("group", { name: "¿Cómo querés empezar?" });
    const opciones = within(grupo)
      .getAllByRole("button")
      .filter((b) => b.textContent !== "Armar al azar");
    expect(opciones).toHaveLength(DIVISIONES.length);
    expect(opciones.map((o) => o.textContent)).toEqual(DIVISIONES.map((d) => d.nombre));
    expect(within(grupo).getAllByRole("button")).toHaveLength(DIVISIONES.length + 1);
    elegir("Personalizado");
    expect(secciones()).toHaveLength(1);
    expect(secciones()[0]).toHaveTextContent("Sin ejercicios todavía.");
  });

  it("TST-F4-160 a un principiante no le ofrece 'Empuje, tirón y pierna': cada músculo una sola vez por semana", () => {
    montar({ perfil: { ...perfil, experiencia: "principiante" } });
    irAPregunta(PREGUNTA_EMPEZAR);
    expect(screen.queryByRole("button", { name: /^Empuje, tirón y pierna/ })).toBeNull();
    for (const d of ["Cuerpo completo", "Torso y pierna", "Personalizado"])
      expect(screen.getByRole("button", { name: new RegExp(`^${d}`) })).toBeInTheDocument();
  });

  it("TST-F4-159 tocar la misma división no hace nada, pero si cambió el lugar pregunta y la vuelve a armar para ese lugar", () => {
    montar({ azar: () => 0 });
    elegir("Torso y pierna");
    desplegarDias();
    const deGimnasio = secciones().map((s) => filas(s).map((f) => nombreDeFila(f)));
    elegir("Torso y pierna");
    expect(screen.queryByRole("alertdialog")).toBeNull();

    tocarLugar("Casa");
    elegir("Torso y pierna");
    const aviso = screen.getByRole("alertdialog", { name: "Volver a armar" });
    expect(aviso).toHaveTextContent(/Con Torso y pierna se reemplazan \d+ ejercicios/);
    fireEvent.click(within(aviso).getByRole("button", { name: "Volver a armar" }));
    desplegarDias();
    const deCasa = secciones().map((s) => filas(s).map((f) => nombreDeFila(f)));
    expect(deCasa).not.toEqual(deGimnasio);
    for (const nombre of deCasa.flat())
      expect(BIBLIOTECA.find((e) => e.nombre === nombre)?.lugar, nombre).not.toBe("gimnasio");
    // Ya armada para casa: otra vez no hace nada.
    elegir("Torso y pierna");
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("TST-F4-161 al cambiar de división el nombre que puso la app cambia con ella, y el que escribió la persona queda", () => {
    montar({ azar: () => 0 });
    elegir("Torso y pierna");
    expect(screen.getByLabelText("Nombre de la rutina")).toHaveValue("Torso y pierna");
    elegir("Cuerpo completo");
    fireEvent.click(screen.getByRole("button", { name: "Cambiar de división" }));
    expect(screen.getByLabelText("Nombre de la rutina")).toHaveValue("Cuerpo completo");
    fireEvent.change(screen.getByLabelText("Nombre de la rutina"), { target: { value: "La mía" } });
    elegir("Torso y pierna");
    fireEvent.click(screen.getByRole("button", { name: "Cambiar de división" }));
    expect(screen.getByLabelText("Nombre de la rutina")).toHaveValue("La mía");
  });

  it("TST-F4-091 las tarjetas de división no dicen cuántos días tienen", () => {
    montar();
    irAPregunta(PREGUNTA_EMPEZAR);
    const opciones = within(screen.getByRole("group", { name: "¿Cómo querés empezar?" })).getAllByRole("button");
    for (const o of opciones) expect(o).not.toHaveTextContent(/\d+ días?/);
    expect(screen.getByRole("button", { name: /^Empuje, tirón y pierna/ })).toBeInTheDocument();
  });

  it("TST-F4-057 cambiar de división con ejercicios cargados avisa cuántos se reemplazan y pide confirmar; si cancela, sigue igual", () => {
    montar({ azar: () => 0 });
    elegir("Torso y pierna");
    desplegarDias();
    const antes = totalDeFilas();
    const nombresAntes = secciones().map((s) => filas(s).map((f) => nombreDeFila(f)));
    expect(antes).toBeGreaterThan(0);

    elegir("Empuje, tirón y pierna");
    expect(screen.getByRole("alertdialog", { name: "Cambiar de división" })).toHaveTextContent(
      `se reemplazan ${antes} ejercicios`,
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(nombresDeDias()).toEqual(["Torso A", "Pierna A", "Torso B", "Pierna B"]);
    expect(secciones().map((s) => filas(s).map((f) => nombreDeFila(f)))).toEqual(nombresAntes);

    elegir("Empuje, tirón y pierna");
    fireEvent.click(screen.getByRole("button", { name: "Cambiar de división" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(nombresDeDias()).toEqual(["Empuje", "Tirón", "Pierna"]);
    desplegarDias();
    for (const s of secciones()) expect(filas(s).length).toBeGreaterThan(0);
  });

  it("TST-F4-057 si se suman ejercicios después del aviso, el aviso se cierra y al volver a elegir cuenta los ejercicios de ahora", () => {
    montar({ azar: () => 0 });
    elegir("Torso y pierna");
    desplegarDias();
    const antes = totalDeFilas();
    elegir("Empuje, tirón y pierna");
    expect(screen.getByRole("alertdialog", { name: "Cambiar de división" })).toHaveTextContent(`${antes} ejercicios`);

    abrirPanel(4);
    fireEvent.click(within(panel()).getAllByRole("button", { name: /^Añadir / })[0] as HTMLElement);
    expect(screen.queryByRole("alertdialog", { name: "Cambiar de división" })).toBeNull();
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    expect(secciones()).toHaveLength(4);

    elegir("Empuje, tirón y pierna");
    expect(screen.getByRole("alertdialog", { name: "Cambiar de división" })).toHaveTextContent(
      `${antes + 1} ejercicios`,
    );
    fireEvent.click(screen.getByRole("button", { name: "Cambiar de división" }));
    expect(secciones()).toHaveLength(3);
  });

  it("TST-F4-057 sin ejercicios cargados, cambiar de división no pregunta y arma la nueva", () => {
    montar({ azar: () => 0 });
    elegir("Personalizado");
    elegir("Torso y pierna");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(nombresDeDias()).toEqual(["Torso A", "Pierna A", "Torso B", "Pierna B"]);
    desplegarDias();
    for (const s of secciones()) expect(filas(s).length).toBeGreaterThan(0);
  });

  it("TST-F4-153 con todos los candidatos de Tirón bloqueados, Tirón queda vacío y a la vista, el anuncio lo dice y la rutina no se guarda", () => {
    const alGuardar = vi.fn();
    const tiron = DIAS.PULL_A;
    const bloqueados = [...tiron.obligatorios, ...tiron.opcionales].flatMap((o) => [...HUECOS[o.hueco].candidatos]);
    montar({ bloqueados, alGuardar });
    elegir("Empuje, tirón y pierna");
    expect(nombresDeDias()).toEqual(["Empuje", "Tirón", "Pierna"]);
    expect(secciones()[1]).toHaveTextContent("Sin ejercicios todavía.");
    desplegarDias();
    expect(filas(secciones()[0] as HTMLElement).length).toBeGreaterThan(0);
    expect(filas(secciones()[2] as HTMLElement).length).toBeGreaterThan(0);
    expect(
      screen
        .getByText(/1 día quedó sin ejercicios posibles con tu equipo, tu nivel, tus zonas declaradas y tus bloqueos/)
        .closest('[role="status"]'),
    ).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-153 un lugar obligatorio sin candidatos en un día con otros ejercicios se nombra debajo del anuncio", () => {
    montar({ bloqueados: [...HUECOS.BIS_A.candidatos] });
    elegir("Empuje, tirón y pierna");
    const anuncio = screen.getByText("No hay un ejercicio posible para:").closest('[role="status"]') as HTMLElement;
    expect(within(anuncio).getByText(`Pierna: ${HUECOS.BIS_A.nombre}`)).toBeInTheDocument();
    expect(within(anuncio).queryByText(/Rutina al azar/)).toBeNull();
  });
});

describe("días con nombre y grupos musculares (REQ-F4-21)", () => {
  const empuje = () => ({
    nombre: "Mi rutina",
    dias: [dia("Empuje", [idDe("Press banca con barra"), idDe("Press militar de pie con barra")])],
  });

  it("TST-F4-058 el día Empuje muestra Pecho y Hombros como principales y al duplicarlo aparece 'Empuje (copia)' con los mismos ejercicios", () => {
    montar({ inicial: empuje() });
    desplegarDias();
    expect(secciones()[0]).toHaveTextContent(/Principales:\s*Pecho, Hombros/);
    fireEvent.click(screen.getByRole("button", { name: "Duplicar el día Empuje" }));
    expect(nombresDeDias()).toEqual(["Empuje", "Empuje (copia)"]);
    expect(filas(secciones()[1] as HTMLElement)).toHaveLength(2);
    expect(secciones()[1]).toHaveTextContent(/Principales:\s*Pecho, Hombros/);
  });

  it("TST-F4-058 cada día se puede subir, bajar y renombrar; los extremos no se mueven", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"]), dia("B", ["EJ-006"])] } });
    expect(screen.getByRole("button", { name: "Subir el día A" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Bajar el día B" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Bajar el día A" }));
    expect(nombresDeDias()).toEqual(["B", "A"]);
    fireEvent.change(within(secciones()[0] as HTMLElement).getByLabelText("Nombre del día"), {
      target: { value: "Nuevo" },
    });
    expect(nombresDeDias()).toEqual(["Nuevo", "A"]);
  });

  it("TST-F4-058 un ejercicio se sube, baja y quita dentro de su día", () => {
    const [a, b] = [idDe("Press banca con barra"), idDe("Sentadilla goblet con mancuerna")];
    montar({ inicial: { nombre: "R", dias: [dia("A", [a, b])] } });
    desplegarDias();
    const nombres = () => filas(secciones()[0] as HTMLElement).map((f) => nombreDeFila(f));
    expect(nombres()).toEqual(["Press banca con barra", "Sentadilla goblet con mancuerna"]);
    fireEvent.click(screen.getByRole("button", { name: "Bajar Press banca con barra" }));
    expect(nombres()).toEqual(["Sentadilla goblet con mancuerna", "Press banca con barra"]);
    fireEvent.click(screen.getByRole("button", { name: "Quitar Sentadilla goblet con mancuerna" }));
    expect(nombres()).toEqual(["Press banca con barra"]);
  });

  it("TST-F4-059 con 6 días agregar y duplicar quedan deshabilitados con el motivo y quitar un día con ejercicios pide confirmar", () => {
    const seis = Array.from({ length: 6 }, (_x, i) => dia(`D${i + 1}`, i === 2 ? FUERZA.slice(0, 3) : ["EJ-001"]));
    montar({ inicial: { nombre: "R", dias: seis } });
    const agregar = screen.getByRole("button", { name: "Agregar un día" });
    const duplicar = screen.getByRole("button", { name: "Duplicar el día D3" });
    expect(agregar).toBeDisabled();
    expect(duplicar).toBeDisabled();
    expect(agregar).toHaveAccessibleDescription(/al menos 1 día de descanso/);
    expect(duplicar).toHaveAccessibleDescription(/al menos 1 día de descanso/);
    expect(secciones()).toHaveLength(6);

    fireEvent.click(screen.getByRole("button", { name: "Quitar el día D3" }));
    expect(screen.getByRole("alertdialog", { name: "Quitar el día" })).toHaveTextContent(/3 ejercicios/);
    expect(secciones()).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(secciones()).toHaveLength(6);

    fireEvent.click(screen.getByRole("button", { name: "Quitar el día D3" }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Quitar el día" }));
    expect(nombresDeDias()).toEqual(["D1", "D2", "D4", "D5", "D6"]);
    expect(screen.getByRole("button", { name: "Agregar un día" })).toBeEnabled();
  });

  it("TST-F4-059 un día sin ejercicios se quita sin preguntar y el único día que queda no se puede quitar", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"]), dia("Vacío")] } });
    fireEvent.click(screen.getByRole("button", { name: "Quitar el día Vacío" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(nombresDeDias()).toEqual(["A"]);
    expect(screen.getByRole("button", { name: "Quitar el día A" })).toBeDisabled();
  });
});

describe("confirmaciones dentro de la tarjeta (AF-06, DES-D4-50)", () => {
  it("TST-F1-041 la confirmación de quitar un día abre con el foco en Cancelar, que va primero, y sus dos botones van en una fila", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"]), dia("B", ["EJ-006"])] } });
    fireEvent.click(screen.getByRole("button", { name: "Quitar el día B" }));
    const aviso = screen.getByRole("alertdialog", { name: "Quitar el día" });
    const botones = within(aviso).getAllByRole("button");
    expect(botones.map((b) => b.textContent)).toEqual(["Cancelar", "Quitar el día"]);
    expect(botones[0]).toHaveFocus();
    expect(botones[0]?.parentElement).toHaveClass("fila-botones");
    expect(botones[1]?.parentElement).toBe(botones[0]?.parentElement);
  });

  it("TST-F1-041 la confirmación de cambiar de división abre con el foco en Cancelar, que va primero", () => {
    montar();
    elegir("Torso y pierna");
    elegir("Empuje, tirón y pierna");
    const botones = within(screen.getByRole("alertdialog", { name: "Cambiar de división" })).getAllByRole("button");
    expect(botones[0]).toHaveTextContent("Cancelar");
    expect(botones[0]).toHaveFocus();
  });

  it("TST-F1-041 el campo de series es de texto con teclado numérico y sigue guardando el número", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"])] } });
    desplegarDias();
    const series = screen.getAllByLabelText("Series")[0] as HTMLInputElement;
    expect(series).toHaveAttribute("type", "text");
    expect(series).toHaveAttribute("inputmode", "numeric");
    fireEvent.change(series, { target: { value: "5" } });
    expect(series).toHaveValue("5");
    fireEvent.change(series, { target: { value: "abc" } });
    expect(series).toHaveValue("5");
  });
});

describe("añadir ejercicios sin salir del creador (REQ-F4-22)", () => {
  const abrirPierna = () => {
    montar();
    elegir("Empuje, tirón y pierna");
    vaciarDia(3);
    abrirPanel(3);
  };

  it("TST-F4-060 el panel abre con el filtro de grupos del día, suma dos ejercicios en orden y queda abierto en el mismo día", () => {
    abrirPierna();
    expect(panel()).toHaveAccessibleName("Añadiendo a Pierna");
    expect(within(panel()).getByRole("button", { name: "Cuádriceps" })).toHaveAttribute("aria-pressed", "true");
    expect(within(panel()).getByRole("button", { name: "Pecho" })).toHaveAttribute("aria-pressed", "false");

    fireEvent.change(within(panel()).getByLabelText("Buscar ejercicio"), { target: { value: "sentadilla" } });
    const nombres = within(panel())
      .getAllByRole("button", { name: /^Añadir Sentadilla/ })
      .map((b) => (b.getAttribute("aria-label") ?? "").replace("Añadir ", ""));
    expect(nombres.length).toBeGreaterThanOrEqual(2);
    anadir(nombres[0] as string);
    anadir(nombres[1] as string);

    const fila = filas(secciones()[2] as HTMLElement).map((f) => nombreDeFila(f));
    expect(fila).toEqual([nombres[0], nombres[1]]);
    expect(panel()).toBeInTheDocument();
    expect(within(panel()).getByRole("status")).toHaveTextContent("Sumado a Pierna");
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(0);
  });

  it("TST-F4-060 el ejercicio entra con los valores iniciales de la rutina propia y la fila del día se puede editar", () => {
    abrirPierna();
    anadir("Sentadilla goblet con mancuerna");
    const fila = filas(secciones()[2] as HTMLElement)[0] as HTMLElement;
    expect((within(fila).getByLabelText("Series") as HTMLInputElement).value).toBe("3");
    expect((within(fila).getByLabelText("Reps mín.") as HTMLInputElement).value).toBe("8");
    expect((within(fila).getByLabelText("Reps máx.") as HTMLInputElement).value).toBe("12");
    expect((within(fila).getByLabelText("Descanso (s)") as HTMLInputElement).value).toBe("60");
    fireEvent.change(within(fila).getByLabelText("Series"), { target: { value: "4" } });
    expect((within(fila).getByLabelText("Series") as HTMLInputElement).value).toBe("4");
  });

  it("TST-F4-060 un ejercicio propio por tiempo pide segundos y no repeticiones y figura como 'Ejercicio propio'", () => {
    const propio: EjercicioPropio = {
      id: "propio-plancha",
      nombre: "Mi plancha lateral",
      tipo: "fuerza",
      patron: "core",
      equipo: "peso corporal",
      modo: "segundos",
      paso: 0,
      zonasCargaAlta: ["ninguna"],
    };
    montar({ propios: [propio] });
    elegir("Personalizado");
    abrirPanel(1);
    fireEvent.change(within(panel()).getByLabelText("Buscar ejercicio"), { target: { value: "plancha lateral" } });
    expect(within(panel()).getByText("Ejercicio propio")).toBeInTheDocument();
    anadir("Mi plancha lateral");
    const fila = filas(secciones()[0] as HTMLElement)[0] as HTMLElement;
    expect(within(fila).getByLabelText("Segundos mín.")).toBeInTheDocument();
    expect(within(fila).queryByLabelText("Reps mín.")).toBeNull();
  });

  it("TST-F4-060 el botón dice 'Añadido' un momento y después el ejercicio pasa a 'Ya elegidos'", () => {
    vi.useFakeTimers();
    abrirPierna();
    const boton = within(panel()).getByRole("button", { name: "Añadir Sentadilla goblet con mancuerna" });
    fireEvent.click(boton);
    expect(boton).toHaveTextContent("Añadido");
    expect(boton).toBeDisabled();
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(within(panel()).queryByRole("button", { name: /^Añad.* Sentadilla goblet con mancuerna$/ })).toBeNull();
    expect(within(panel()).getByText("Ya elegidos (1)")).toBeInTheDocument();
  });

  it("TST-F4-061 el ejercicio que el día ya tiene no está en la lista general y aparece en 'Ya elegidos (1)', donde se puede quitar", () => {
    const goblet = "Sentadilla goblet con mancuerna";
    montar({ inicial: { nombre: "R", dias: [dia("Pierna", [idDe(goblet)])] } });
    abrirPanel(1);
    expect(within(panel()).queryByRole("button", { name: `Añadir ${goblet}` })).toBeNull();
    const elegidos = within(panel()).getByText("Ya elegidos (1)").closest("details") as HTMLDetailsElement;
    expect(elegidos).toHaveClass("creador-elegidos");
    expect(within(elegidos).getByText("Ya elegidos (1)")).toHaveClass("desplegable");
    expect(elegidos.open).toBe(false);
    alternarElegidos();
    expect(elegidos.open).toBe(true);
    expect(within(elegidos).getByText(goblet)).toBeInTheDocument();
    fireEvent.click(within(elegidos).getByRole("button", { name: `Quitar ${goblet}` }));
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(0);
    expect(within(panel()).getByText("Ya elegidos (0)").closest("details")).not.toHaveAttribute("open");
    expect(within(panel()).getByRole("button", { name: `Añadir ${goblet}` })).toBeInTheDocument();
  });

  it("TST-F4-141 'Ya elegidos (2)' arranca cerrado, al añadir otro sigue cerrado y, si la persona lo abre, sigue abierto al añadir o quitar", () => {
    const [elegido1, elegido2, otro1, otro2] = BIBLIOTECA.filter((e) => e.tipo === "fuerza").slice(0, 4);
    if (elegido1 === undefined || elegido2 === undefined || otro1 === undefined || otro2 === undefined)
      throw new Error("faltan ejercicios de fuerza");
    montar({ inicial: { nombre: "R", dias: [dia("Pierna", [elegido1.id, elegido2.id])] } });
    abrirPanel(1);
    expect(recuadroElegidos()).toHaveTextContent("Ya elegidos (2)");
    expect(recuadroElegidos().open).toBe(false);
    // Añadir otro no lo abre.
    anadir(otro1.nombre);
    expect(recuadroElegidos()).toHaveTextContent("Ya elegidos (3)");
    expect(recuadroElegidos().open).toBe(false);
    // Una vez abierto, añadir y quitar no lo cierran.
    alternarElegidos();
    expect(recuadroElegidos().open).toBe(true);
    anadir(otro2.nombre);
    expect(recuadroElegidos()).toHaveTextContent("Ya elegidos (4)");
    expect(recuadroElegidos().open).toBe(true);
    fireEvent.click(within(recuadroElegidos()).getByRole("button", { name: `Quitar ${otro2.nombre}` }));
    expect(recuadroElegidos()).toHaveTextContent("Ya elegidos (3)");
    expect(recuadroElegidos().open).toBe(true);
  });

  it("TST-F4-141 el recuadro vuelve a arrancar cerrado cada vez que se abre el panel, y con 0 elegidos queda cerrado", () => {
    const goblet = idDe("Sentadilla goblet con mancuerna");
    montar({ inicial: { nombre: "R", dias: [dia("Pierna", [goblet]), dia("Tirón")] } });
    abrirPanel(1);
    alternarElegidos();
    expect(recuadroElegidos().open).toBe(true);
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    abrirPanel(1);
    expect(recuadroElegidos().open).toBe(false);
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    abrirPanel(2);
    expect(recuadroElegidos()).toHaveTextContent("Ya elegidos (0)");
    expect(recuadroElegidos().open).toBe(false);
    // Aunque la persona lo toque sin elegidos, queda cerrado, y al añadir el primero tampoco se abre.
    alternarElegidos();
    expect(recuadroElegidos().open).toBe(false);
    anadir(BIBLIOTECA.filter((e) => e.tipo === "fuerza")[0]?.nombre ?? "");
    expect(recuadroElegidos()).toHaveTextContent("Ya elegidos (1)");
    expect(recuadroElegidos().open).toBe(false);
  });

  it("TST-F4-061 quitar desde 'Ya elegidos' saca una sola aparición cuando el ejercicio está repetido", () => {
    const goblet = idDe("Sentadilla goblet con mancuerna");
    montar({ inicial: { nombre: "R", dias: [dia("Pierna", [goblet, goblet])] } });
    desplegarDias();
    abrirPanel(1);
    const elegidos = within(panel())
      .getByText(/^Ya elegidos/)
      .closest("details") as HTMLElement;
    fireEvent.click(within(elegidos).getByRole("button", { name: /^Quitar Sentadilla goblet/ }));
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(1);
  });

  it("TST-F4-060 un ejercicio bloqueado por dolor pasa por el desbloqueo: sin confirmar no se suma, con confirmar sí", async () => {
    const bloqueado = idDe("Sentadilla goblet con mancuerna");
    const alDesbloquear = vi.fn().mockResolvedValue(undefined);
    montar({ inicial: { nombre: "R", dias: [dia("Pierna", ["EJ-025"])] }, bloqueados: [bloqueado], alDesbloquear });
    desplegarDias();
    abrirPanel(1);
    anadir("Sentadilla goblet con mancuerna");
    expect(screen.getByRole("alertdialog", { name: "Desbloquear el ejercicio" })).toHaveTextContent(
      /bloqueado por dolor/,
    );
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(1);
    anadir("Sentadilla goblet con mancuerna");
    fireEvent.click(within(panel()).getByRole("button", { name: "Desbloquear y sumar" }));
    await waitFor(() => expect(alDesbloquear).toHaveBeenCalledWith(bloqueado));
    await waitFor(() => expect(filas(secciones()[0] as HTMLElement)).toHaveLength(2));
  });

  it("TST-F4-060 un error al añadir (más de 30 ejercicios en el día) se ve adentro del panel abierto", () => {
    montar({
      inicial: {
        nombre: "R",
        dias: [
          dia(
            "A",
            Array.from({ length: 30 }, () => "EJ-001"),
          ),
        ],
      },
    });
    desplegarDias();
    abrirPanel(1);
    anadir("Sentadilla goblet con mancuerna");
    expect(within(panel()).getByRole("alert")).toHaveTextContent(/hasta 30 ejercicios/);
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(30);
  });

  it("TST-F4-060 'Listo' cierra el panel y devuelve el foco al botón del día; Escape también", () => {
    abrirPierna();
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getAllByRole("button", { name: "Añadir ejercicios" })[2]).toHaveFocus();
    abrirPanel(1);
    fireEvent.keyDown(panel(), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("TST-F4-060 el filtro por grupo deja solo ejercicios de ese grupo principal y deja afuera a los propios", () => {
    const propio = propioComoFicha({
      id: "propio-1",
      nombre: "Mi sentadilla",
      tipo: "fuerza",
      patron: "piernas",
      equipo: "peso corporal",
      modo: "reps",
      paso: 0,
      zonasCargaAlta: ["ninguna"],
    });
    const indice = crearIndice([...BIBLIOTECA, propio]);
    const pecho = buscar(indice, "", { grupos: ["Pecho"] });
    expect(pecho.length).toBeGreaterThan(0);
    for (const e of pecho) expect(gruposDeEjercicio(e).principal).toBe("Pecho");
    const piernas = buscar(indice, "sentadilla", { grupos: ["Cuádriceps"] });
    expect(piernas.some((e) => e.id === "propio-1")).toBe(false);
    expect(buscar(indice, "sentadilla").some((e) => e.id === "propio-1")).toBe(true);
    expect(buscar(indice, "", { grupos: [] })).toHaveLength(indice.length);
    const movilidad = buscar(indice, "", { tipo: "movilidad", grupos: ["Movilidad"] });
    expect(movilidad.length).toBeGreaterThan(0);
  });
});

describe("resumen fijo y guardar (REQ-F4-23)", () => {
  const quince = () => {
    const ids = FUERZA.slice(0, 5);
    return { nombre: "Mi rutina", dias: [dia("A", ids), dia("B", ids), dia("C", ids)] };
  };

  it("TST-F4-062 el resumen fijo dice los días, los ejercicios y los grupos, y al guardar entrega lo armado sin dibujar la confirmación en el creador", async () => {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    montar({ inicial: quince(), alGuardar });
    const resumen = screen.getByRole("region", { name: "Resumen de la rutina" });
    expect(resumen).toHaveTextContent(/3 días · 15 ejercicios · \d+ grupos?/);
    fireEvent.click(within(resumen).getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    // REQ-F4-36: también va la respuesta al refuerzo de postura que se ve (sin valor inicial, "No").
    expect(alGuardar).toHaveBeenCalledWith({ nombre: "Mi rutina", dias: quince().dias, refuerzoPostura: false });
    // DES-D4-46: la ventana "Rutina guardada" la dibuja Mis rutinas, no el creador (que ya no queda en una pantalla vacía).
    expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull();
    expect(screen.getByRole("button", { name: "Guardar rutina" })).toBeInTheDocument();
  });

  it("TST-F4-062 el resumen sigue el armado: sumar un ejercicio cambia la cuenta", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"])] } });
    const resumen = screen.getByRole("region", { name: "Resumen de la rutina" });
    expect(resumen).toHaveTextContent(/1 día · 1 ejercicio · 1 grupo/);
    abrirPanel(1);
    anadir("Press banca con barra");
    expect(resumen).toHaveTextContent(/1 día · 2 ejercicios · 2 grupos/);
  });

  it("TST-F4-084 el título de una ventana queda arriba, sin el hueco del margen del título ni el relleno de la pantalla", () => {
    // TASK-D4-60: el título de la ventana arrancaba con el margen de los títulos (y el relleno del creador) sobre el relleno de la ventana.
    expect(css).toMatch(/\.ventana\s*>\s*:first-child[^{]*\{[^}]*margin-top:\s*0/);
    expect(css).toMatch(/\.ventana\s+\.creador-confirmacion\s*\{[^}]*padding:\s*0/);
  });

  it("TST-F4-084 los accesos de texto largo parten en dos líneas con el texto centrado", () => {
    expect(css).toMatch(/\.boton-enlace\s*\{[^}]*text-align:\s*center/);
  });

  it("TST-F4-063 sin nombre y con un día vacío marca el error junto al nombre y junto al día, lleva el foco al nombre y no guarda", async () => {
    const alGuardar = vi.fn();
    montar({ alGuardar });
    elegir("Personalizado");
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    const nombre = screen.getByLabelText("Nombre de la rutina");
    await waitFor(() => expect(nombre).toHaveFocus());
    expect(nombre).toHaveAttribute("aria-invalid", "true");
    expect(nombre).toHaveAccessibleDescription(/El nombre va de 1 a 60 letras/);
    const dia1 = secciones()[0] as HTMLElement;
    expect(within(dia1).getByRole("alert")).toHaveTextContent(/al menos 1 ejercicio/);
    expect(alGuardar).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: "Ir a mi plan" })).toBeNull();
  });

  it("TST-F4-063 con el nombre puesto el foco va al primer día vacío y los errores se van al corregirlos", async () => {
    const alGuardar = vi.fn();
    montar({ alGuardar });
    elegir("Empuje, tirón y pierna");
    for (const n of [1, 2, 3]) vaciarDia(n);
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() =>
      expect(within(secciones()[0] as HTMLElement).getByRole("button", { name: "Añadir ejercicios" })).toHaveFocus(),
    );
    expect(secciones().every((s) => within(s).queryByRole("alert") !== null)).toBe(true);
    abrirPanel(1);
    anadir("Press banca con barra");
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    expect(within(secciones()[0] as HTMLElement).queryByRole("alert")).toBeNull();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-063 un valor fuera de rango no se guarda: el error queda junto a la fila y el foco va a ese campo", async () => {
    const alGuardar = vi.fn();
    const mala = { ...ej("EJ-001"), series: 0 };
    montar({ inicial: { nombre: "R", dias: [{ nombre: "A", ejercicios: [mala] }] }, alGuardar });
    desplegarDias();
    const fila = filas(secciones()[0] as HTMLElement)[0] as HTMLElement;
    expect(within(fila).getByRole("alert")).toHaveTextContent(/series van de 1 a 10/);
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(within(fila).getByLabelText("Series")).toHaveFocus());
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-063 un nombre de día vacío se marca junto a ese día", async () => {
    montar({ inicial: { nombre: "R", dias: [dia("", ["EJ-001"])] } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    const campo = within(secciones()[0] as HTMLElement).getByLabelText("Nombre del día");
    await waitFor(() => expect(campo).toHaveFocus());
    expect(within(secciones()[0] as HTMLElement).getByRole("alert")).toHaveTextContent(/1 a 30 letras/);
  });

  it("TST-F4-063 si el guardado falla se avisa y no se confirma", async () => {
    montar({ inicial: quince(), alGuardar: vi.fn().mockRejectedValue(new Error("x")) });
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar rutina" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull();
  });
});

describe("la ventana Rutina guardada sobre Mis rutinas (REQ-F4-23, DES-D4-46)", () => {
  const lista: RutinaDeLaLista[] = [
    { id: "r-nueva", nombre: "Recién guardada", dias: [dia("A", FUERZA.slice(0, 2))], activa: false },
  ];
  const montarGuardada = (activa: boolean) => {
    const alAceptarGuardada = vi.fn();
    const alSeguirEditando = vi.fn();
    const alEmpezar = vi.fn();
    render(
      <Router hook={memoryLocation({ path: "/plan/rutinas" }).hook}>
        <MisRutinas
          rutinas={lista}
          alEmpezar={alEmpezar}
          alDuplicar={vi.fn()}
          alEliminar={vi.fn()}
          guardada={{ id: "r-nueva", activa }}
          alAceptarGuardada={alAceptarGuardada}
          alSeguirEditando={alSeguirEditando}
        />
      </Router>,
    );
    return { alAceptarGuardada, alSeguirEditando, alEmpezar };
  };

  it("TST-F4-084 es una ventana modal con el título, el foco adentro y Tab que no sale, con la lista de Mis rutinas detrás", async () => {
    montarGuardada(true);
    const ventana = await screen.findByRole("dialog", { name: "Rutina guardada" });
    expect(ventana).toHaveAttribute("aria-modal", "true");
    expect(within(ventana).getByRole("heading", { level: 1, name: "Rutina guardada" })).toBeInTheDocument();
    await waitFor(() => expect(ventana).toHaveFocus());
    // Detrás sigue la pantalla, con la rutina recién guardada en la lista.
    expect(screen.getByRole("heading", { level: 1, name: "Mis rutinas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Recién guardada" })).toBeInTheDocument();
    const ultimo = within(ventana).getByRole("button", { name: "Aceptar" });
    ultimo.focus();
    fireEvent.keyDown(ultimo, { key: "Tab" });
    expect(ventana.contains(document.activeElement)).toBe(true);
  });

  it("TST-F4-084 dice si quedó como plan activo o si el plan activo no cambió, con la misma línea de estado de siempre", () => {
    montarGuardada(true);
    expect(screen.getByRole("status")).toHaveTextContent("Listo: es tu plan activo desde la próxima sesión.");
    cleanup();
    montarGuardada(false);
    expect(screen.getByRole("status")).toHaveTextContent("Listo: se guardó. Tu plan activo no cambió.");
  });

  it("TST-F4-084 lleva dos botones parejos a la derecha: 'Seguir editando' secundario y 'Aceptar' principal", () => {
    montarGuardada(false);
    const ventana = screen.getByRole("dialog", { name: "Rutina guardada" });
    const seguir = within(ventana).getByRole("button", { name: "Seguir editando" });
    const aceptar = within(ventana).getByRole("button", { name: "Aceptar" });
    expect(seguir.parentElement).toHaveClass("ventana-acciones-derecha");
    expect(aceptar.parentElement).toBe(seguir.parentElement);
    expect(seguir.parentElement?.children).toHaveLength(2);
    expect(seguir).not.toHaveClass("primario");
    expect(aceptar).toHaveClass("primario");
    expect(seguir.compareDocumentPosition(aceptar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F4-147 no ofrece 'Volver a Mis rutinas', 'Ir a mi plan' ni 'Empezar esta rutina' y no empieza nada", () => {
    const { alEmpezar } = montarGuardada(false);
    const ventana = screen.getByRole("dialog", { name: "Rutina guardada" });
    for (const nombre of ["Volver a Mis rutinas", "Ir a mi plan", "Volver a mi plan", "Empezar esta rutina"]) {
      expect(within(ventana).queryByRole("link", { name: nombre })).toBeNull();
      expect(within(ventana).queryByRole("button", { name: nombre })).toBeNull();
    }
    expect(within(ventana).getAllByRole("button")).toHaveLength(2);
    expect(within(ventana).queryAllByRole("link")).toHaveLength(0);
    expect(alEmpezar).not.toHaveBeenCalled();
  });

  it("TST-F4-146 'Seguir editando' pide el editor de esa misma rutina", () => {
    const { alSeguirEditando, alAceptarGuardada } = montarGuardada(false);
    fireEvent.click(screen.getByRole("button", { name: "Seguir editando" }));
    expect(alSeguirEditando).toHaveBeenCalledWith("r-nueva");
    expect(alAceptarGuardada).not.toHaveBeenCalled();
  });

  it("TST-F4-146 'Aceptar' y Escape cierran la ventana y dejan el foco en el título de Mis rutinas", async () => {
    const { alAceptarGuardada } = montarGuardada(true);
    fireEvent.click(screen.getByRole("button", { name: "Aceptar" }));
    expect(alAceptarGuardada).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Mis rutinas" })).toHaveFocus());
    fireEvent.keyDown(document, { key: "Escape" });
    expect(alAceptarGuardada).toHaveBeenCalledTimes(2);
  });
});

describe("Mis rutinas (REQ-F4-19)", () => {
  const rutinas: RutinaDeLaLista[] = [
    {
      id: "r-torso",
      nombre: "Torso y pierna",
      dias: [0, 1, 2, 3].map((i) => dia(`T${i}`, FUERZA.slice(0, 2))),
      activa: true,
    },
    {
      id: "r-completo",
      nombre: "Cuerpo completo",
      dias: [0, 1, 2].map((i) => dia(`C${i}`, FUERZA.slice(0, 2))),
      activa: false,
    },
  ];
  const ver = (
    lista: RutinaDeLaLista[],
    alEmpezar = vi.fn().mockResolvedValue(undefined),
    bloqueados: string[] = [],
    alDuplicar = vi.fn(async (id: string) => `${lista.find((r) => r.id === id)?.nombre} (copia)`),
    alEliminar = vi.fn().mockResolvedValue(undefined),
  ) => {
    render(
      <Router hook={memoryLocation({ path: "/plan/rutinas" }).hook}>
        <MisRutinas
          rutinas={lista}
          alEmpezar={alEmpezar}
          alDuplicar={alDuplicar}
          alEliminar={alEliminar}
          bloqueados={bloqueados}
        />
      </Router>,
    );
    return alEmpezar;
  };

  it("TST-F4-054 cada tarjeta trae nombre, días y grupos, la activa va marcada sin 'Empezar' y 'Editar' lleva a su rutina", () => {
    ver(rutinas);
    const tarjetas = screen.getAllByRole("listitem");
    expect(tarjetas).toHaveLength(2);
    expect(tarjetas[0]).toHaveTextContent("Torso y pierna");
    expect(tarjetas[0]).toHaveTextContent(/4 días por semana/);
    expect(tarjetas[1]).toHaveTextContent(/3 días por semana/);
    expect(within(tarjetas[0] as HTMLElement).getByText("Plan activo")).toBeInTheDocument();
    expect(within(tarjetas[1] as HTMLElement).queryByText("Plan activo")).toBeNull();
    expect(within(tarjetas[0] as HTMLElement).queryByRole("button", { name: /Empezar/ })).toBeNull();
    expect(
      within(tarjetas[1] as HTMLElement).getByRole("button", { name: "Empezar Cuerpo completo" }),
    ).toBeInTheDocument();
    for (const [i, r] of rutinas.entries()) {
      expect(within(tarjetas[i] as HTMLElement).getByRole("link", { name: `Editar ${r.nombre}` })).toHaveAttribute(
        "href",
        rutaEditar(r.id),
      );
    }
  });

  it("TST-F4-054 la tarjeta muestra hasta 3 grupos principales", () => {
    const muchos = [dia("A", FUERZA.slice(0, 40))];
    ver([{ id: "r", nombre: "Muchos", dias: muchos, activa: false }]);
    const texto = screen.getByRole("listitem").textContent ?? "";
    const grupos = texto.split("por semana · ")[1]?.split("Editar")[0] ?? "";
    expect(grupos.split(", ").length).toBeLessThanOrEqual(3);
    expect(grupos.length).toBeGreaterThan(0);
  });

  it("TST-F4-054 'Empezar' en 'Cuerpo completo' avisa a quien guarda con su id y confirma que rige desde la próxima sesión", async () => {
    const alEmpezar = ver(rutinas);
    fireEvent.click(screen.getByRole("button", { name: "Empezar Cuerpo completo" }));
    await waitFor(() => expect(alEmpezar).toHaveBeenCalledWith("r-completo"));
    expect(await screen.findByRole("status")).toHaveTextContent(
      /Cuerpo completo es tu plan activo desde la próxima sesión/,
    );
  });

  it("TST-F4-054 si empezar falla se avisa y no se confirma", async () => {
    ver(rutinas, vi.fn().mockRejectedValue(new Error("x")));
    fireEvent.click(screen.getByRole("button", { name: "Empezar Cuerpo completo" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("TST-F4-054 la tarjeta avisa cuántos ejercicios están pausados por dolor y que en la sesión se cambian por una alternativa", () => {
    const ids = FUERZA.slice(0, 3);
    ver([{ id: "r", nombre: "Con dolor", dias: [dia("A", [...ids, ids[0] as string])], activa: false }], undefined, [
      ids[0] as string,
      ids[1] as string,
    ]);
    expect(screen.getByRole("note")).toHaveTextContent(
      "2 ejercicios pausados por dolor: en la sesión se cambian por una alternativa",
    );
    cleanup();
    ver([{ id: "r", nombre: "Sin dolor", dias: [dia("A", ids)], activa: false }], undefined, ["EJ-999"]);
    expect(screen.queryByRole("note")).toBeNull();
  });

  it("TST-F4-110 con una sesión de hoy, 'Empezar' lo dice en una ventana con 'Aceptar' y no confirma", async () => {
    ver(rutinas, vi.fn().mockRejectedValue(new ErrorEmpezar(TEXTO_SESION_HOY)));
    fireEvent.click(screen.getByRole("button", { name: "Empezar Cuerpo completo" }));
    // Pedido de Mauro (DES-D4-34): el aviso va en una ventana emergente con "Aceptar", no en una línea al pie.
    const ventana = await screen.findByRole("dialog", { name: "Todavía no" });
    expect(ventana).toHaveTextContent("Podés empezarla mañana: hoy ya entrenaste con tu plan actual");
    expect(screen.queryByRole("alert")).toBeNull();
    // "Aceptar" va a la derecha de la ventana (pedido de Mauro, TASK-D4-50).
    expect(within(ventana).getByRole("button", { name: "Aceptar" }).parentElement).toHaveClass(
      "ventana-acciones-derecha",
    );
    expect(css).toMatch(/\.ventana \.ventana-acciones-derecha\s*\{[^}]*justify-content:\s*flex-end/);
    fireEvent.click(within(ventana).getByRole("button", { name: "Aceptar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "Mis rutinas" })).toHaveFocus();
  });

  it("TST-F4-055 sin rutinas propias ve 'Crear mi primera rutina' y ninguna tarjeta inventada", () => {
    ver([]);
    expect(screen.getByRole("link", { name: "Crear mi primera rutina" })).toHaveAttribute("href", "/plan/rutina");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /Empezar/ })).toBeNull();
  });

  it("TST-F4-055 sin rutinas el estado vacío va dentro de una tarjeta con sus dos botones en la fila común (TASK-D4-61)", () => {
    ver([]);
    const tarjeta = screen.getByRole("region", { name: "Sin rutinas" });
    expect(tarjeta).toHaveClass("tarjeta");
    const crear = screen.getByRole("link", { name: "Crear mi primera rutina" });
    expect(tarjeta).toContainElement(crear);
    expect(tarjeta).toContainElement(screen.getByRole("link", { name: "Importar rutina" }));
    expect(crear.parentElement).toHaveClass("fila-botones");
  });

  it("TST-F1-078 'Crear rutina' e 'Importar rutina' van en la misma fila, con rutinas o sin ninguna", () => {
    for (const lista of [[], rutinas]) {
      ver(lista);
      const crear = screen.getByRole("link", { name: /^Crear (mi primera|otra) rutina$/ });
      const importar = screen.getByRole("link", { name: "Importar rutina" });
      expect(crear.parentElement).toBe(importar.parentElement);
      expect(crear.parentElement).toHaveClass("fila-botones");
      cleanup();
    }
  });
});

describe("menú de la tarjeta: duplicar y eliminar (REQ-F4-25)", () => {
  const rutinas: RutinaDeLaLista[] = [
    {
      id: "r-torso",
      nombre: "Torso y pierna",
      dias: [0, 1, 2, 3].map((i) => dia(`T${i}`, FUERZA.slice(i, i + (i < 2 ? 2 : 1)))),
      activa: true,
    },
    {
      id: "r-completo",
      nombre: "Cuerpo completo",
      dias: [0, 1, 2].map((i) => dia(`C${i}`, FUERZA.slice(0, 2))),
      activa: false,
    },
  ];
  type Manejadores = {
    alDuplicar?: (id: string) => Promise<string>;
    alEliminar?: (id: string) => Promise<void>;
  };
  const montarMenu = (m: Manejadores = {}) => {
    const alDuplicar = vi.fn(
      m.alDuplicar ?? (async (id: string) => `${rutinas.find((r) => r.id === id)?.nombre} (copia)`),
    );
    const alEliminar = vi.fn(m.alEliminar ?? (async () => undefined));
    const alEmpezar = vi.fn().mockResolvedValue(undefined);
    render(
      <Router hook={memoryLocation({ path: "/plan/rutinas" }).hook}>
        <MisRutinas rutinas={rutinas} alEmpezar={alEmpezar} alDuplicar={alDuplicar} alEliminar={alEliminar} />
      </Router>,
    );
    return { alDuplicar, alEliminar, alEmpezar };
  };
  const botonMenu = (nombre: string) => screen.getByRole("button", { name: `Más acciones de ${nombre}` });
  const abrirMenu = (nombre: string) => {
    fireEvent.click(botonMenu(nombre));
    return screen.getByRole("menu", { name: `Acciones de ${nombre}` });
  };

  it("TST-F4-080 'Duplicar' pide la copia de esa rutina, anuncia 'Se creó <nombre> (copia)' y no la vuelve activa", async () => {
    const { alDuplicar, alEmpezar } = montarMenu();
    const boton = botonMenu("Torso y pierna");
    expect(boton).toHaveAttribute("aria-haspopup", "menu");
    expect(boton).toHaveAttribute("aria-expanded", "false");
    const menu = abrirMenu("Torso y pierna");
    expect(boton).toHaveAttribute("aria-expanded", "true");
    expect(within(menu).getByRole("menuitem", { name: "Duplicar" })).toHaveFocus();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Duplicar" }));
    await waitFor(() => expect(alDuplicar).toHaveBeenCalledWith("r-torso"));
    expect(await screen.findByRole("status")).toHaveTextContent("Se creó Torso y pierna (copia)");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(boton).toHaveFocus();
    expect(alEmpezar).not.toHaveBeenCalled();
  });

  it("TST-F4-080 si duplicar falla se avisa con el mensaje de guardado y no se anuncia ninguna copia", async () => {
    montarMenu({ alDuplicar: async () => Promise.reject(new Error("x")) });
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Duplicar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
  });

  it("TST-F4-081 el menú de la rutina activa trae 'Duplicar' y no 'Eliminar'; el de otra trae los dos", () => {
    montarMenu();
    const activa = abrirMenu("Torso y pierna");
    // "Exportar" va en el menú de toda rutina (REQ-F4-30, TASK-F4-22).
    expect(
      within(activa)
        .getAllByRole("menuitem")
        .map((b) => b.textContent),
    ).toEqual(["Duplicar", "Exportar"]);
    fireEvent.click(botonMenu("Torso y pierna"));
    expect(screen.queryByRole("menu")).toBeNull();
    const otra = abrirMenu("Cuerpo completo");
    expect(
      within(otra)
        .getAllByRole("menuitem")
        .map((b) => b.textContent),
    ).toEqual(["Duplicar", "Exportar", "Eliminar"]);
  });

  it("TST-F4-081 Escape cierra el menú y devuelve el foco a su botón; las flechas recorren las opciones", () => {
    montarMenu();
    const menu = abrirMenu("Cuerpo completo");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(within(menu).getByRole("menuitem", { name: "Exportar" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(within(menu).getByRole("menuitem", { name: "Eliminar" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(within(menu).getByRole("menuitem", { name: "Duplicar" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(botonMenu("Cuerpo completo")).toHaveFocus();
    expect(botonMenu("Cuerpo completo")).toHaveAttribute("aria-expanded", "false");
  });

  it("TST-F4-082 'Eliminar' pide confirmación con Cancelar enfocado; al confirmar elimina esa rutina y el foco vuelve al título", async () => {
    const { alEliminar } = montarMenu();
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    const aviso = screen.getByRole("alertdialog", { name: "¿Eliminar Cuerpo completo?" });
    expect(aviso).toHaveTextContent(TEXTO_ELIMINAR);
    expect(within(aviso).getByRole("button", { name: "Cancelar" })).toHaveFocus();
    expect(alEliminar).not.toHaveBeenCalled();
    const confirmar = within(aviso).getByRole("button", { name: "Eliminar rutina" });
    expect(confirmar).toHaveClass("peligro");
    fireEvent.click(confirmar);
    await waitFor(() => expect(alEliminar).toHaveBeenCalledWith("r-completo"));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(screen.getByRole("heading", { level: 1, name: "Mis rutinas" })).toHaveFocus();
    expect(alEliminar).toHaveBeenCalledTimes(1);
  });

  it("TST-F4-082 si eliminar falla se avisa con el mensaje de guardado y el aviso sigue abierto", async () => {
    montarMenu({ alEliminar: async () => Promise.reject(new Error("x")) });
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar rutina" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("TST-F4-083 'Cancelar' (o Escape) cierra el aviso sin eliminar nada y la rutina sigue en la lista", () => {
    const { alEliminar } = montarMenu();
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(botonMenu("Cuerpo completo")).toHaveFocus();
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(alEliminar).not.toHaveBeenCalled();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("TST-F4-081 el botón de más acciones mide al menos 44 px y 'Eliminar' del menú usa el color de peligro", () => {
    // Con la hoja de estilos de la app puesta, lo que se mide es el estilo calculado de los botones de verdad.
    const hoja = document.createElement("style");
    hoja.textContent = css;
    document.head.append(hoja);
    try {
      montarMenu();
      const boton = botonMenu("Cuerpo completo");
      expect(Number.parseFloat(getComputedStyle(boton).minHeight)).toBeGreaterThanOrEqual(44);
      expect(Number.parseFloat(getComputedStyle(boton).minWidth)).toBeGreaterThanOrEqual(44);
      const menu = abrirMenu("Cuerpo completo");
      const muestra = document.createElement("span");
      muestra.style.color = "var(--peligro)";
      document.body.append(muestra);
      const peligro = getComputedStyle(muestra).color;
      muestra.remove();
      expect(peligro).not.toBe("");
      expect(getComputedStyle(within(menu).getByRole("menuitem", { name: "Eliminar" })).color).toBe(peligro);
      expect(getComputedStyle(within(menu).getByRole("menuitem", { name: "Duplicar" })).color).not.toBe(peligro);
    } finally {
      hoja.remove();
    }
  });

  it("TST-F4-082 con el aviso abierto el resto de la pantalla queda inerte, también 'Empezar' de esa misma rutina", () => {
    montarMenu();
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    const aviso = screen.getByRole("alertdialog");
    expect(aviso.closest("[inert]")).toBeNull();
    // `getByRole` no ve lo inerte: se buscan los controles por el DOM.
    const empezar = document.querySelector('button[aria-label="Empezar Cuerpo completo"]');
    expect(empezar?.closest("[inert]")).not.toBeNull();
    for (const control of document.querySelectorAll("main a, main button"))
      if (!aviso.contains(control)) expect(control.closest("[inert]")).not.toBeNull();
    fireEvent.click(within(aviso).getByRole("button", { name: "Cancelar" }));
    expect(document.querySelector("[inert]")).toBeNull();
  });

  it("TST-F4-082 mientras se elimina, 'Cancelar' queda deshabilitado y Escape no cierra el aviso", async () => {
    let terminar: () => void = () => undefined;
    const { alEliminar } = montarMenu({
      alEliminar: () =>
        new Promise<void>((ok) => {
          terminar = ok;
        }),
    });
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar rutina" }));
    const aviso = screen.getByRole("alertdialog");
    expect(within(aviso).getByRole("button", { name: "Cancelar" })).toBeDisabled();
    expect(document.activeElement).not.toBe(document.body);
    fireEvent.keyDown(aviso, { key: "Escape" });
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => terminar());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(alEliminar).toHaveBeenCalledTimes(1);
  });

  it("TST-F4-081 si al confirmar la rutina ya es el plan activo, lo dice, cierra el aviso y el foco vuelve a su botón", async () => {
    montarMenu({ alEliminar: async () => Promise.reject(new RangeError("ARGFIT-F4-RUTINA-ACTIVA")) });
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar rutina" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(TEXTO_ELIMINAR_ACTIVA);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    // El foco vuelve en un efecto posterior al aviso: se espera, no se lee en el mismo instante.
    await waitFor(() => expect(botonMenu("Cuerpo completo")).toHaveFocus());
  });

  it("TST-F4-082 si al confirmar la rutina ya no existe, lo dice y cierra el aviso", async () => {
    montarMenu({ alEliminar: async () => Promise.reject(new RangeError("ARGFIT-F4-RUTINA-ELIMINADA")) });
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar rutina" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(TEXTO_YA_NO_EXISTE);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
  });

  it("TST-F4-082 si otra pestaña elimina la rutina con el aviso abierto, el aviso se cierra, lo dice y el foco va al título", () => {
    const props = {
      alEmpezar: vi.fn(),
      alDuplicar: vi.fn(async () => "x"),
      alEliminar: vi.fn(async () => undefined),
    };
    const { rerender } = render(
      <Router hook={memoryLocation({ path: "/plan/rutinas" }).hook}>
        <MisRutinas rutinas={rutinas} {...props} />
      </Router>,
    );
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    rerender(
      <Router hook={memoryLocation({ path: "/plan/rutinas" }).hook}>
        <MisRutinas rutinas={rutinas.filter((r) => r.id !== "r-completo")} {...props} />
      </Router>,
    );
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(TEXTO_YA_NO_EXISTE);
    expect(screen.getByRole("heading", { level: 1, name: "Mis rutinas" })).toHaveFocus();
    expect(document.querySelector("[inert]")).toBeNull();
    expect(props.alEliminar).not.toHaveBeenCalled();
  });

  it("TST-F4-082 un doble clic real (dos clics antes de que la pantalla se vuelva a pintar) escribe una sola vez", async () => {
    const pendiente = () => new Promise<never>(() => undefined);
    /** Los clics de un doble clic del navegador, sin que React pinte entre uno y otro. */
    const dobleClic = (el: HTMLElement) =>
      act(() => {
        el.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
        el.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 2 }));
        el.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, detail: 2 }));
      });
    const eliminar = montarMenu({ alEliminar: pendiente });
    fireEvent.click(within(abrirMenu("Cuerpo completo")).getByRole("menuitem", { name: "Eliminar" }));
    dobleClic(screen.getByRole("button", { name: "Eliminar rutina" }));
    expect(eliminar.alEliminar).toHaveBeenCalledTimes(1);
    cleanup();

    const duplicar = montarMenu({ alDuplicar: pendiente });
    dobleClic(within(abrirMenu("Torso y pierna")).getByRole("menuitem", { name: "Duplicar" }));
    expect(duplicar.alDuplicar).toHaveBeenCalledTimes(1);
    cleanup();

    const empezar = montarMenu();
    empezar.alEmpezar.mockImplementation(pendiente);
    dobleClic(screen.getByRole("button", { name: "Empezar Cuerpo completo" }));
    expect(empezar.alEmpezar).toHaveBeenCalledTimes(1);
  });
});

describe("editar una rutina que otra pestaña eliminó (REQ-F4-25)", () => {
  const perfilCompleto: NonNullable<EstadoInicio["perfil"]> = {
    id: "yo",
    avisoAceptado: { version: "1", fecha: Date.now() - 30 * 86_400_000 },
    mayorDeEdad: true,
    objetivo: "fuerza",
    sexo: "hombre",
    trabajoSentado: false,
    unidades: "kg",
    // `perfil` ya trae `diasPorSemana: 3`.
    ...perfil,
    equipo: [],
    zonasSensibles: ["ninguna"],
    condiciones: ["ninguna"],
    horaEntrenamiento: "",
  };
  const estado: EstadoInicio = {
    aviso: null,
    perfil: perfilCompleto,
    aptitudes: [],
    respondidas: [],
    recomendacionVista: null,
  };
  const dias = [dia("A", FUERZA.slice(0, 2)), dia("B", FUERZA.slice(2, 4))];
  /** "Otra" guardada primero y "Activa" después (queda como plan activo); el editor se abre con `?id=r-otra`. */
  const abrirEditor = async () => {
    const base = await abrirBaseDePrueba();
    const ahora = Date.now() - 86_400_000;
    for (const [i, id] of ["r-otra", "r-activa"].entries())
      await guardarRutina(base.db, base.generacion, {
        rutina: { id, nombre: id === "r-otra" ? "Otra" : "Activa", origen: "propia" },
        versionId: `v-${id}`,
        planId: `p-${id}`,
        dias,
        diasSemana: diasPropuestos(dias.length),
        ahora: ahora + i,
      });
    render(
      <Router hook={memoryLocation({ path: "/plan/rutina?id=r-otra" }).hook}>
        <RutinaPropiaRuta base={base} estado={estado} />
      </Router>,
    );
    await screen.findByRole("button", { name: "Guardar rutina" });
    return base;
  };
  /** Borra la fila como otra pestaña, por fuera de esta conexión: la lista de esta pestaña todavía no se entera. */
  const borrarDesdeOtraPestana = (nombre: string, rutinaId: string) =>
    new Promise<void>((ok, falla) => {
      const pedido = indexedDB.open(nombre);
      pedido.onerror = () => falla(pedido.error);
      pedido.onsuccess = () => {
        const conexion = pedido.result;
        const tx = conexion.transaction("rutinas", "readwrite");
        tx.objectStore("rutinas").delete(rutinaId);
        tx.oncomplete = () => {
          conexion.close();
          ok();
        };
        tx.onerror = () => falla(tx.error);
      };
    });

  it("TST-F4-082 al guardar, si la rutina ya no existe, el editor lo dice y no la recrea ni la vuelve el plan activo", async () => {
    const base = await abrirEditor();
    try {
      const planes = await base.db.plan.toArray();
      await borrarDesdeOtraPestana(base.db.name, "r-otra");
      fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(TEXTO_RUTINA_ELIMINADA);
      expect(screen.getByRole("link", { name: "Volver a Mis rutinas" })).toHaveAttribute("href", "/plan/rutinas");
      expect(screen.queryByRole("button", { name: "Guardar rutina" })).toBeNull();
      expect(await base.db.rutinas.get("r-otra")).toBeUndefined();
      expect(await base.db.plan.toArray()).toEqual(planes);
      expect((await leerRutinaVigente(base.db))?.rutina.id).toBe("r-activa");
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-082 si la lista deja de traer la rutina que se edita, el editor dice que ya no existe", async () => {
    const base = await abrirEditor();
    try {
      await eliminarRutina(base.db, base.generacion, "r-otra");
      expect(await screen.findByRole("alert")).toHaveTextContent(TEXTO_RUTINA_ELIMINADA);
      expect(screen.queryByRole("button", { name: "Guardar rutina" })).toBeNull();
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });
});

describe("acciones con íconos, partes del cuerpo y avisos (REQ-F4-06, REQ-F4-21, REQ-F4-22)", () => {
  const tres = () => [idDe("Press banca con barra"), idDe("Sentadilla goblet con mancuerna"), "EJ-001"];
  const filaDe = (n: number) => filas(secciones()[0] as HTMLElement)[n] as HTMLElement;

  it("TST-F4-064 la fila de un ejercicio tiene subir, bajar y quitar como botones de ícono con nombre accesible, en una fila centrada", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", tres())] } });
    desplegarDias();
    const nombre = nombreDeFila(filaDe(1)) ?? "";
    const acciones = within(filaDe(1)).getByRole("button", { name: `Subir ${nombre}` }).parentElement as HTMLElement;
    expect(acciones).toHaveClass("creador-ejercicio-acciones");
    expect(
      within(acciones)
        .getAllByRole("button")
        .map((b) => b.getAttribute("aria-label")),
    ).toEqual([`Subir ${nombre}`, `Bajar ${nombre}`, `Quitar ${nombre}`]);
    for (const b of within(acciones).getAllByRole("button")) {
      expect(b.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      expect(b.textContent).toBe("");
    }
    const regla = css.match(/\.creador-ejercicio-acciones\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(regla).toMatch(/justify-content:\s*center/);
    expect(regla).toMatch(/gap:\s*16px/);
    expect(css).toMatch(/\.creador-icono\s*\{[^}]*width:\s*44px[^}]*height:\s*44px/);
    expect(within(acciones).getByRole("button", { name: `Quitar ${nombre}` })).toHaveClass("peligro");
  });

  it("TST-F4-064 los botones del día (subir, bajar y quitar) también son íconos con su nombre accesible", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"]), dia("B", ["EJ-006"])] } });
    const seccion = secciones()[0] as HTMLElement;
    for (const n of ["Subir el día A", "Bajar el día A", "Quitar el día A"]) {
      const b = within(seccion).getByRole("button", { name: n });
      expect(b.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      expect(b.textContent).toBe("");
    }
    expect(css).toMatch(/\.creador-dia-acciones[^{]*\{[^}]*justify-content:\s*center/);
  });

  it("TST-F4-065 la flecha hacia arriba del primero y la flecha hacia abajo del último están deshabilitadas", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", tres())] } });
    desplegarDias();
    const nombreDe = (n: number) => nombreDeFila(filaDe(n)) ?? "";
    expect(within(filaDe(0)).getByRole("button", { name: `Subir ${nombreDe(0)}` })).toBeDisabled();
    expect(within(filaDe(0)).getByRole("button", { name: `Bajar ${nombreDe(0)}` })).toBeEnabled();
    expect(within(filaDe(2)).getByRole("button", { name: `Bajar ${nombreDe(2)}` })).toBeDisabled();
    expect(within(filaDe(2)).getByRole("button", { name: `Subir ${nombreDe(2)}` })).toBeEnabled();
  });

  const unoDe = (tipo: "movilidad" | "postura", patron?: string) => {
    const e = BIBLIOTECA.find((x) => x.tipo === tipo && (patron === undefined || x.patron === patron));
    if (e === undefined) throw new Error(`falta un ejercicio de ${tipo}`);
    return e;
  };

  it("TST-F4-066 en el panel, movilidad dice 'Movilidad · <zona>' y postura 'Postura · <músculo>', y la fila del día también", () => {
    const cadera = unoDe("movilidad", "cadera");
    const postura = unoDe("postura");
    montar();
    elegir("Personalizado");
    abrirPanel(1);
    fireEvent.change(within(panel()).getByLabelText("Tipo"), { target: { value: "movilidad" } });
    const filaCadera = within(panel()).getByText(cadera.nombre).closest("li") as HTMLElement;
    expect(filaCadera).toHaveTextContent(`Movilidad · ${parteDelCuerpo(cadera)}`);
    expect(filaCadera).toHaveTextContent("Movilidad · Cadera");
    fireEvent.change(within(panel()).getByLabelText("Tipo"), { target: { value: "postura" } });
    const filaPostura = within(panel()).getByText(postura.nombre).closest("li") as HTMLElement;
    expect(filaPostura).toHaveTextContent(`Postura · ${parteDelCuerpo(postura)}`);
    anadir(postura.nombre);
    expect(filaDe(0)).toHaveTextContent(`Postura · ${parteDelCuerpo(postura)}`);
    expect(filaDe(0)).not.toHaveTextContent(/^Movilidad$/);
  });

  it("TST-F4-067 los grupos del panel no incluyen 'Movilidad' y el tipo 'Movilidad' sigue en el filtro de tipo", () => {
    montar();
    elegir("Personalizado");
    abrirPanel(1);
    const chips = within(within(panel()).getByRole("group", { name: "Grupo muscular" })).getAllByRole("button");
    expect(chips.length).toBeGreaterThan(0);
    expect(chips.map((c) => c.textContent)).not.toContain("Movilidad");
    expect(
      within(within(panel()).getByLabelText("Tipo")).getByRole("option", { name: "Movilidad" }),
    ).toBeInTheDocument();
  });

  const cinco = () =>
    ["empuje", "tirón", "piernas", "bisagra de cadera", "core"].map((p) => {
      const e = BIBLIOTECA.find((x) => x.tipo === "fuerza" && x.patron === p);
      if (e === undefined) throw new Error(`falta un ejercicio de ${p}`);
      return e.id;
    });

  it("TST-F4-068 cada aviso 'A tu semana le falta …' empieza con el triángulo de atención y el texto sigue ahí", () => {
    const sinBisagra = cinco().filter((id) => BIBLIOTECA.find((e) => e.id === id)?.patron !== "bisagra de cadera");
    montar({ inicial: { nombre: "R", dias: [dia("A", sinBisagra)] } });
    const avisos = within(screen.getByRole("region", { name: "Patrones que faltan" })).getAllByRole("status");
    expect(avisos).toHaveLength(1);
    const aviso = avisos[0] as HTMLElement;
    expect(aviso.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(aviso.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(aviso).toHaveTextContent("A tu semana le falta bisagra de cadera");
  });

  it("TST-F4-164 con los 5 patrones cubiertos avisa en una línea los músculos sin ejercicios; si falta un patrón, dice solo el patrón", () => {
    const base = ["EJ-001", "EJ-015", "EJ-025", "EJ-039", "EJ-044", "EJ-060"];
    montar({ inicial: { nombre: "R", dias: [dia("A", base)] } });
    expect(screen.getByText("Sin ejercicios en la semana: pantorrillas.")).toBeInTheDocument();
    cleanup();
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001", "EJ-025", "EJ-039"])] } });
    expect(screen.getAllByText(/A tu semana le falta/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/^Sin ejercicios en la semana/)).toBeNull();
  });

  it("TST-F4-069 con los 5 patrones no aparece ningún aviso ni triángulo de atención", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", cinco())] } });
    expect(screen.queryByRole("region", { name: "Patrones que faltan" })).toBeNull();
    expect(screen.queryByText(/A tu semana le falta/)).toBeNull();
  });
});

describe("marca de nivel en el creador (REQ-F2-03, D76)", () => {
  it("TST-F2-028 una principiante ve la alternativa sugerida intermedia con la marca 'Intermedio' amarilla", () => {
    // Biblioteca real: en casa con barra de dominadas y el hombro declarado, la alternativa de las dominadas con lastre
    // es la de su mismo patrón (TASK-F2-14): las dominadas, de nivel intermedio. Sin bloqueos.
    expect(BIBLIOTECA.find((e) => e.id === "EJ-044")?.nivel).toBe("intermedio");
    render(
      <Router hook={memoryLocation({ path: "/plan/rutina" }).hook}>
        <RutinaPropia
          perfil={{
            ...perfil,
            lugar: "casa",
            equipo: ["barra de dominadas"],
            experiencia: "principiante",
            zonasSensibles: ["hombro"],
          }}
          bloqueados={[]}
          confirmaciones={[]}
          propios={[]}
          inicial={{ nombre: "Mi rutina", dias: [dia("A", ["EJ-045"])] }}
          alGuardar={vi.fn()}
          alDesbloquear={vi.fn()}
        />
      </Router>,
    );
    desplegarDias();
    const nota = screen.getAllByRole("note").find((n) => /Alternativa sugerida/.test(n.textContent ?? ""));
    if (nota === undefined) throw new Error("falta la alternativa sugerida");
    expect(nota).toHaveTextContent(
      `Alternativa sugerida: ${BIBLIOTECA.find((e) => e.id === "EJ-044")?.nombre ?? "?"}.`,
    );
    expect(within(nota).getByText("Intermedio")).toHaveClass("marca-nivel", "marca-nivel-amarillo");
  });
});

describe("rutina al azar (REQ-F4-27)", () => {
  const perfil093 = {
    ...perfil,
    experiencia: "intermedio" as const,
    diasPorSemana: 4,
    minutosPorSesion: 45,
    zonasSensibles: ["lumbar"],
  };
  /** Secuencia fija de tiradas, de 0 inclusive a 1 exclusive. */
  const secuencia = () => {
    let i = 0;
    return () => {
      i += 1;
      return (((i * 0.618034) % 1) + 1) % 1;
    };
  };
  const armarAlAzar = () => {
    irAPregunta(PREGUNTA_EMPEZAR);
    fireEvent.click(screen.getByRole("button", { name: "Armar al azar" }));
    desplegarDias();
  };
  const idsDeLaPantalla = () =>
    secciones().flatMap((s) =>
      filas(s).map((f) =>
        idDe(f.querySelector(".imagen-ejercicio-nombre span, .imagen-ejercicio-texto")?.textContent ?? ""),
      ),
    );

  it("TST-F4-093 gimnasio, intermedio, 4 días, 45 min y lumbar: 'Armar al azar' llena 4 días con ejercicios, sin carga alta lumbar, y no guarda nada", () => {
    const alGuardar = vi.fn();
    montar({ perfil: perfil093, azar: secuencia(), alGuardar });
    irAPregunta(PREGUNTA_EMPEZAR);
    expect(
      screen.getByText(
        "Se arma con tus días, tu nivel, tu equipo y tus zonas declaradas. Podés cambiar lo que quieras antes de guardar.",
      ),
    ).toBeInTheDocument();
    armarAlAzar();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(secciones()).toHaveLength(4);
    for (const s of secciones()) expect(filas(s).length).toBeGreaterThan(0);
    for (const id of idsDeLaPantalla())
      expect(BIBLIOTECA.find((e) => e.id === id)?.cargaAltaPara).not.toContain("lumbar");
    expect(screen.getByText("Rutina al azar armada: 4 días.").closest('[role="status"]')).not.toBeNull();
    expect(screen.getByLabelText("Nombre de la rutina")).toHaveValue("Rutina al azar");
    // La división queda sin marcar.
    irAPregunta(PREGUNTA_EMPEZAR);
    for (const d of DIVISIONES)
      expect(screen.getByRole("button", { name: new RegExp(`^${d.nombre}`) })).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByText(/A tu semana le falta/)).toBeNull();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-093 'Guardar rutina' guarda la rutina al azar tal como se ve", async () => {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    montar({ perfil: perfil093, azar: secuencia(), alGuardar });
    armarAlAzar();
    const enPantalla = idsDeLaPantalla();
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    const guardada = alGuardar.mock.calls[0]?.[0] as { nombre: string; dias: DiaRutina[] };
    expect(guardada.nombre).toBe("Rutina al azar");
    expect(guardada.dias).toHaveLength(4);
    expect(guardada.dias.flatMap((d) => d.ejercicios.map((e) => e.ejercicioId))).toEqual(enPantalla);
  });

  it("TST-F4-093 un nombre ya escrito no se pisa", () => {
    montar({ perfil: perfil093, azar: secuencia() });
    fireEvent.change(screen.getByLabelText("Nombre de la rutina"), { target: { value: "Mi semana" } });
    armarAlAzar();
    expect(screen.getByLabelText("Nombre de la rutina")).toHaveValue("Mi semana");
  });

  it("TST-F4-095 con 2 ejercicios cargados avisa que se reemplazan 2 y pide confirmar; si cancela, todo sigue igual", () => {
    montar({ perfil: perfil093, azar: secuencia() });
    elegir("Personalizado");
    abrirPanel(1);
    anadir("Sentadilla goblet con mancuerna");
    anadir("Sentadilla trasera con barra");
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    const antes = idsDeLaPantalla();
    expect(antes).toHaveLength(2);

    armarAlAzar();
    const aviso = screen.getByRole("alertdialog", { name: "Reemplazar la rutina" });
    expect(aviso).toHaveTextContent("Se reemplazan 2 ejercicios de la rutina que estás armando.");
    fireEvent.click(within(aviso).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(secciones()).toHaveLength(1);
    expect(idsDeLaPantalla()).toEqual(antes);
    expect(screen.queryByText(/Rutina al azar armada/)).toBeNull();

    armarAlAzar();
    fireEvent.click(
      within(screen.getByRole("alertdialog", { name: "Reemplazar la rutina" })).getByRole("button", {
        name: "Reemplazar y armar",
      }),
    );
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(secciones()).toHaveLength(4);
    expect(screen.getByText("Rutina al azar armada: 4 días.")).toBeInTheDocument();
  });

  it("TST-F4-096 un día sin ningún candidato queda a la vista y vacío, el anuncio lo dice y la rutina no se guarda", () => {
    const alGuardar = vi.fn();
    montar({
      perfil: {
        ...perfil,
        lugar: "casa" as const,
        equipo: ["barra de dominadas"],
        experiencia: "principiante" as const,
        diasPorSemana: 5,
      },
      bloqueados: ["EJ-038", "EJ-029"],
      azar: secuencia(),
      alGuardar,
    });
    armarAlAzar();
    expect(secciones()).toHaveLength(5);
    const vacios = secciones().filter((s) => filas(s).length === 0).length;
    expect(vacios).toBeGreaterThan(0);
    expect(
      screen
        .getByText(/sin ejercicios posibles con tu equipo, tu nivel, tus zonas declaradas y tus bloqueos/)
        .closest('[role="status"]'),
    ).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-096 un lugar obligatorio sin candidatos en un día con otros ejercicios se nombra debajo del anuncio", () => {
    montar({
      perfil: { ...perfil093, diasPorSemana: 6 },
      bloqueados: [...HUECOS.PIE_B.candidatos],
      azar: secuencia(),
    });
    armarAlAzar();
    expect(secciones()).toHaveLength(6);
    for (const id of idsDeLaPantalla()) expect(HUECOS.PIE_B.candidatos).not.toContain(id);
    expect(screen.getByText("Piernas B: Piernas principal B").closest('[role="status"]')).not.toBeNull();
  });

  it("TST-F4-096 con los días del perfil sin responder (0) o importados fuera de rango (7), arma 3 días en vez de no hacer nada", () => {
    for (const diasPorSemana of [0, 7]) {
      const { unmount } = montar({ perfil: { ...perfil093, diasPorSemana }, azar: secuencia() });
      armarAlAzar();
      expect(secciones()).toHaveLength(3);
      expect(screen.getByText("Rutina al azar armada: 3 días.")).toBeInTheDocument();
      unmount();
    }
  });

  it("TST-F4-095 pedirla con otro aviso abierto (cambio de división) deja un solo aviso, y elegir una división cierra el de reemplazo", () => {
    montar({ perfil: perfil093, azar: secuencia() });
    armarAlAzar();
    elegir("Empuje, tirón y pierna");
    expect(screen.getByRole("alertdialog", { name: "Cambiar de división" })).toBeInTheDocument();
    armarAlAzar();
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
    expect(screen.getByRole("alertdialog", { name: "Reemplazar la rutina" })).toBeInTheDocument();
    elegir("Empuje, tirón y pierna");
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
    expect(screen.getByRole("alertdialog", { name: "Cambiar de división" })).toBeInTheDocument();
  });

  it("TST-F4-095 volver a pedirla con ejercicios cargados pregunta de nuevo con todos los de la rutina y arma otra", () => {
    montar({ perfil: perfil093, azar: secuencia() });
    armarAlAzar();
    const total = idsDeLaPantalla().length;
    armarAlAzar();
    const aviso = screen.getByRole("alertdialog", { name: "Reemplazar la rutina" });
    expect(aviso).toHaveTextContent(`Se reemplazan ${total} ejercicios`);
    fireEvent.click(within(aviso).getByRole("button", { name: "Reemplazar y armar" }));
    desplegarDias();
    expect(secciones()).toHaveLength(4);
    for (const s of secciones()) expect(filas(s).length).toBeGreaterThan(0);
  });

  it("TST-F4-095 si la cuenta cambió antes de confirmar, el aviso se cierra y al volver a pedirla cuenta los de ahora", () => {
    montar({ perfil: perfil093, azar: secuencia() });
    elegir("Personalizado");
    abrirPanel(1);
    anadir("Sentadilla goblet con mancuerna");
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    armarAlAzar();
    expect(screen.getByRole("alertdialog", { name: "Reemplazar la rutina" })).toHaveTextContent(
      "Se reemplaza 1 ejercicio de la rutina que estás armando.",
    );
    abrirPanel(1);
    anadir("Sentadilla trasera con barra");
    expect(screen.queryByRole("alertdialog", { name: "Reemplazar la rutina" })).toBeNull();
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    armarAlAzar();
    expect(screen.getByRole("alertdialog", { name: "Reemplazar la rutina" })).toHaveTextContent(
      "Se reemplazan 2 ejercicios",
    );
  });

  it("TST-F4-093 al editar una rutina guardada no aparece 'Armar al azar'", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"])] } });
    expect(screen.queryByRole("button", { name: "Armar al azar" })).toBeNull();
  });

  it("TST-F4-093 el botón 'Armar al azar' mide al menos 44 px de alto", () => {
    const hoja = document.createElement("style");
    hoja.textContent = css;
    document.head.appendChild(hoja);
    try {
      montar();
      irAPregunta(PREGUNTA_EMPEZAR);
      const boton = screen.getByRole("button", { name: "Armar al azar" });
      expect(Number.parseFloat(getComputedStyle(boton).minHeight)).toBeGreaterThanOrEqual(44);
    } finally {
      hoja.remove();
    }
  });
});

describe("lugar y equipo de la rutina (REQ-F4-33)", () => {
  const casaConBandas = { ...perfil, lugar: "casa" as const, equipo: ["bandas"] };
  const marcado = (nombre: string) => {
    irAPregunta(PREGUNTA_DONDE);
    return screen.getByRole("button", { name: nombre }).getAttribute("aria-pressed");
  };
  const nombresDelPanel = () =>
    within(panel())
      .queryAllByRole("listitem")
      .map((li) => nombreDeFila(li) ?? "");
  const botonesAnadir = () =>
    within(panel())
      .getAllByRole("button", { name: /^Añadir / })
      .map((b) => b.getAttribute("aria-label"));

  it("TST-F4-115 con gimnasio en el perfil abre con 'Gimnasio' marcado y ofrece barra; 'Casa' sin equipo filtra a peso corporal y lo dice; 'Mancuernas' suma las de mancuernas", () => {
    montar();
    elegir("Personalizado");
    expect(marcado("Gimnasio")).toBe("true");
    expect(marcado("Casa")).toBe("false");
    expect(screen.queryByRole("group", { name: "Equipo en casa" })).toBeNull();
    abrirPanel(1);
    expect(within(panel()).getByText("Ejercicios para hacer en el gimnasio.")).toBeInTheDocument();
    expect(within(panel()).getByRole("button", { name: "Añadir Press banca con barra" })).toBeInTheDocument();
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));

    tocarLugar("Casa");
    expect(screen.getByText("Sin equipo marcado se usan solo ejercicios de peso corporal.")).toBeInTheDocument();
    abrirPanel(1);
    expect(within(panel()).getByText("Ejercicios para hacer en casa sin equipo.")).toBeInTheDocument();
    expect(within(panel()).queryByRole("button", { name: "Añadir Press banca con barra" })).toBeNull();
    expect(botonesAnadir().length).toBeGreaterThan(0);
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));

    tocarLugar("Mancuernas");
    abrirPanel(1);
    const ofrecidos = botonesAnadir();
    expect(within(panel()).getByText("Ejercicios para hacer en casa con mancuernas.")).toBeInTheDocument();
    const conMancuernas = BIBLIOTECA.filter((e) => e.equipo === "mancuernas" && e.lugar !== "gimnasio");
    expect(conMancuernas.length).toBeGreaterThan(0);
    expect(ofrecidos).toContain(`Añadir ${conMancuernas[0]?.nombre}`);
    for (const e of BIBLIOTECA.filter((x) => ["barra", "máquina", "polea"].includes(x.equipo)))
      expect(ofrecidos).not.toContain(`Añadir ${e.nombre}`);
  });

  it("TST-F4-116 con 'Casa' y 'Mancuernas' marcados, 50 tiradas de 'Armar al azar' no traen ejercicio de barra, máquina, polea, bandas ni barra de dominadas", () => {
    const prohibidos = new Set(
      BIBLIOTECA.filter((e) => ["barra", "máquina", "polea", "bandas", "barra de dominadas"].includes(e.equipo)).map(
        (e) => e.id,
      ),
    );
    const alGuardar = vi.fn();
    let i = 0;
    const azar = () => {
      i += 1;
      return (((i * 0.618034) % 1) + 1) % 1;
    };
    montar({ perfil: { ...perfil, diasPorSemana: 4 }, azar, alGuardar });
    tocarLugar("Casa");
    tocarLugar("Mancuernas");
    // Los botones se buscan por su texto y no por rol: `getByRole` arma el árbol de accesibilidad de toda la pantalla en
    // cada llamada y, con unas 9 llamadas en cada una de las 50 vueltas, se llevaba más de la mitad del test (en la CI
    // pasó los 30 s). Los nombres accesibles de estos botones ya los prueban TST-F4-093, TST-F4-095 y TST-F4-127.
    const botones = (texto: RegExp) =>
      [...document.querySelectorAll("button")].filter((b) =>
        texto.test(b.getAttribute("aria-label") ?? b.textContent.trim()),
      );
    irAPregunta(PREGUNTA_EMPEZAR);
    for (let n = 0; n < 50; n++) {
      // Después de armar se pasa al resumen; su fila "Cómo empezar" vuelve a la pregunta.
      const volver = botones(/^Cambiar Cómo empezar/);
      if (volver[0] !== undefined) fireEvent.click(volver[0]);
      const armar = botones(/^Armar al azar$/);
      expect(armar).toHaveLength(1);
      fireEvent.click(armar[0] as HTMLElement);
      const reemplazo = botones(/^Reemplazar y armar$/);
      expect(reemplazo.length).toBeLessThanOrEqual(1);
      if (reemplazo[0] !== undefined) fireEvent.click(reemplazo[0]);
      const plegados = botones(/^Ejercicios \(\d+\)$/);
      expect(plegados.length).toBeGreaterThan(0);
      for (const b of plegados) if (b.getAttribute("aria-expanded") === "false") fireEvent.click(b);
      const ids = [...document.querySelectorAll('section[aria-label^="Día "] li')].map((f) =>
        idDe(f.querySelector(".imagen-ejercicio-nombre span, .imagen-ejercicio-texto")?.textContent ?? ""),
      );
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(prohibidos.has(id)).toBe(false);
      expect(document.body.textContent).not.toMatch(/No se puede hacer/);
    }
    // Nada se guarda ni toca el perfil: el de la prueba sigue diciendo "gimnasio".
    expect(alGuardar).not.toHaveBeenCalled();
    expect(perfil.lugar).toBe("gimnasio");
  }, 30_000);

  it("TST-F4-117 con casa y bandas en el perfil abre con 'Casa' y 'Bandas' marcados y sin barra, mancuernas, máquina ni polea; 'Gimnasio' ofrece todo", () => {
    montar({ perfil: casaConBandas });
    elegir("Personalizado");
    expect(marcado("Casa")).toBe("true");
    expect(marcado("Bandas")).toBe("true");
    expect(marcado("Mancuernas")).toBe("false");
    abrirPanel(1);
    expect(within(panel()).getByText("Ejercicios para hacer en casa con bandas.")).toBeInTheDocument();
    const ofrecidos = nombresDelPanel();
    expect(ofrecidos.length).toBeGreaterThan(0);
    for (const e of BIBLIOTECA.filter((x) => ["barra", "mancuernas", "máquina", "polea"].includes(x.equipo)))
      expect(ofrecidos).not.toContain(e.nombre);
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));

    tocarLugar("Gimnasio");
    abrirPanel(1);
    expect(within(panel()).getByText("Ejercicios para hacer en el gimnasio.")).toBeInTheDocument();
    expect(within(panel()).getByText(`${BIBLIOTECA.length} ejercicios`)).toBeInTheDocument();
  });

  it("TST-F4-117 pasar de 'Casa' a 'Gimnasio' y volver conserva el equipo marcado", () => {
    montar();
    tocarLugar("Casa");
    tocarLugar("Bandas");
    tocarLugar("Gimnasio");
    tocarLugar("Casa");
    expect(marcado("Bandas")).toBe("true");
  });

  it("TST-F4-118 el press de banca cargado sigue al marcar 'Casa' con mancuernas, con el aviso; al volver a 'Gimnasio' el aviso se va y la rutina se puede guardar", async () => {
    const alGuardar = vi.fn();
    montar({ inicial: { nombre: "R", dias: [dia("Push", ["EJ-001"])] }, alGuardar });
    desplegarDias();
    expect(BIBLIOTECA.find((e) => e.id === "EJ-001")?.equipo).toBe("barra");
    expect(screen.queryByText(/No se puede hacer/)).toBeNull();
    tocarLugar("Casa");
    tocarLugar("Mancuernas");
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(1);
    expect(screen.getByText("No se puede hacer en casa con mancuernas.")).toBeInTheDocument();
    tocarLugar("Gimnasio");
    expect(screen.queryByText(/No se puede hacer/)).toBeNull();
    tocarLugar("Casa");
    expect(screen.getByText("No se puede hacer en casa con mancuernas.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    // Lo que se guarda es la rutina: sin lugar ni equipo (y con la respuesta al refuerzo de postura, REQ-F4-36).
    expect(alGuardar).toHaveBeenCalledWith({ nombre: "R", dias: [dia("Push", ["EJ-001"])], refuerzoPostura: false });
  });

  it("TST-F4-119 con 'Casa' sin equipo el ejercicio propio sigue en la lista, la carga alta para lumbar sigue marcada y el bloqueado sigue pidiendo confirmación", () => {
    const propio: EjercicioPropio = {
      id: "propio-mio",
      nombre: "Mi ejercicio propio",
      tipo: "fuerza",
      patron: "core",
      equipo: "peso corporal",
      modo: "reps",
      paso: 0,
      zonasCargaAlta: ["ninguna"],
    };
    const lumbar = BIBLIOTECA.find((e) => e.equipo === "peso corporal" && e.cargaAltaPara.includes("lumbar"));
    const otro = BIBLIOTECA.find(
      (e) => e.equipo === "peso corporal" && e.tipo === "fuerza" && !e.cargaAltaPara.includes("lumbar"),
    );
    expect(lumbar).toBeDefined();
    expect(otro).toBeDefined();
    montar({
      perfil: { ...perfil, zonasSensibles: ["lumbar"] },
      propios: [propio],
      bloqueados: [otro?.id ?? ""],
    });
    elegir("Personalizado");
    tocarLugar("Casa");
    abrirPanel(1);
    expect(within(panel()).getByRole("button", { name: "Añadir Mi ejercicio propio" })).toBeInTheDocument();
    const filaLumbar = within(panel())
      .getByRole("button", { name: `Añadir ${lumbar?.nombre}` })
      .closest("li");
    expect(filaLumbar).toHaveTextContent("Carga alta para lumbar");
    const filaBloqueada = within(panel())
      .getByRole("button", { name: `Añadir ${otro?.nombre}` })
      .closest("li");
    expect(filaBloqueada).toHaveTextContent("Bloqueado por dolor");
    fireEvent.click(within(panel()).getByRole("button", { name: `Añadir ${otro?.nombre}` }));
    expect(screen.getByRole("alertdialog", { name: "Desbloquear el ejercicio" })).toBeInTheDocument();
  });

  it("TST-F4-117 los botones de lugar y de equipo miden al menos 44 px de alto", () => {
    const hoja = document.createElement("style");
    hoja.textContent = css;
    document.head.appendChild(hoja);
    try {
      montar({ perfil: casaConBandas });
      for (const n of ["Gimnasio", "Casa", "Bandas"])
        expect(
          Number.parseFloat(getComputedStyle(screen.getByRole("button", { name: n })).minHeight),
        ).toBeGreaterThanOrEqual(44);
    } finally {
      hoja.remove();
    }
  });

  it("TST-F4-120 la nota del perfil se va al tocar 'Gimnasio' o 'Casa' (aunque ya estuviera marcado) y no vuelve", () => {
    montar();
    const nota = () => screen.queryByText(/Arranca con lo que dice tu perfil/);
    expect(nota()).not.toBeNull();
    tocarLugar("Gimnasio");
    expect(nota()).toBeNull();
    tocarLugar("Casa");
    tocarLugar("Gimnasio");
    expect(nota()).toBeNull();
  });

  it("TST-F4-120 el equipo de casa va en una grilla de 2 columnas iguales con la separación del tema", () => {
    const hoja = document.createElement("style");
    hoja.textContent = css;
    document.head.appendChild(hoja);
    try {
      montar({ perfil: casaConBandas });
      const grupo = screen.getByRole("group", { name: "Equipo en casa" });
      expect(getComputedStyle(grupo).display).toBe("grid");
      expect(getComputedStyle(grupo).gridTemplateColumns).toMatch(/^repeat\(2, minmax\(0(px)?, 1fr\)\)$/);
      const chips = [...grupo.querySelectorAll("button")];
      expect(chips.map((b) => b.textContent)).toEqual([
        "Sin equipo",
        "Mancuernas",
        "Bandas",
        "Barra de dominadas",
        "Máquina multiuso",
        "Banco o cajón firme",
      ]);
    } finally {
      hoja.remove();
    }
  });

  it("TST-F4-122 el nombre del ejercicio del día abre y cierra su ilustración sin cambiar series ni descanso, y mover o quitar la cierra", async () => {
    montar({
      inicial: {
        nombre: "R",
        dias: [dia("Push", [idDe("Press banca con barra"), idDe("Sentadilla trasera con barra")])],
      },
    });
    desplegarDias();
    const nombre = screen.getByRole("button", { name: /^Press banca con barra$/ });
    expect(nombre).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: /^Ilustración de/ })).toBeNull();
    fireEvent.click(nombre);
    expect(await screen.findByRole("region", { name: "Ilustración de Press banca con barra" })).toBeInTheDocument();
    expect(screen.getAllByLabelText("Series")[0]).toHaveValue("3");
    fireEvent.click(screen.getByRole("button", { name: "Bajar Press banca con barra" }));
    expect(screen.queryByRole("region", { name: /^Ilustración de/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Press banca con barra$/ }));
    expect(await screen.findByRole("region", { name: "Ilustración de Press banca con barra" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Press banca con barra$/ }));
    expect(screen.queryByRole("region", { name: /^Ilustración de/ })).toBeNull();
  });

  it("TST-F4-123 el ejercicio propio del día no ofrece desplegable", () => {
    const propio: EjercicioPropio = {
      id: "PR-1",
      nombre: "Mi ejercicio propio",
      tipo: "fuerza",
      equipo: "peso corporal",
      paso: 0,
      patron: "core",
      modo: "reps",
      zonasCargaAlta: ["ninguna"],
    } as unknown as EjercicioPropio;
    montar({ propios: [propio], inicial: { nombre: "R", dias: [dia("Push", ["PR-1"])] } });
    desplegarDias();
    expect(screen.queryByRole("button", { name: /^Mi ejercicio propio$/ })).toBeNull();
    expect(screen.getByText("Mi ejercicio propio", { selector: "strong" })).toBeInTheDocument();
  });

  it("TST-F4-124 el grupo muscular va en la fila del nombre, a la derecha, también con la imagen abierta", async () => {
    montar({ inicial: { nombre: "R", dias: [dia("Push", [idDe("Press banca con barra")])] } });
    desplegarDias();
    const fila = filas(secciones()[0] as HTMLElement)[0] as HTMLElement;
    const raiz = fila.querySelector(".imagen-ejercicio") as HTMLElement;
    const grupo = fila.querySelector(".imagen-ejercicio-lateral .creador-ejercicio-grupo");
    expect(grupo).toHaveTextContent("Pecho");
    expect(raiz.children[0]).toHaveClass("imagen-ejercicio-nombre");
    expect(raiz.children[1]).toContainElement(grupo as HTMLElement);
    fireEvent.click(screen.getByRole("button", { name: /^Press banca con barra$/ }));
    await screen.findByRole("region", { name: "Ilustración de Press banca con barra" });
    expect(raiz.children[1]).toContainElement(grupo as HTMLElement);
  });

  it("TST-F4-125 'Cambiar ejercicio' ofrece solo lo que se puede hacer en casa sin equipo, más el que ya está puesto; el select no ensancha la fila", () => {
    const hoja = document.createElement("style");
    hoja.textContent = css;
    document.head.appendChild(hoja);
    try {
      montar({ inicial: { nombre: "R", dias: [dia("Push", [idDe("Press banca con barra")])] } });
      desplegarDias();
      tocarLugar("Casa");
      const select = screen.getAllByLabelText("Ejercicio")[0] as HTMLSelectElement;
      const nombres = [...select.options].map((o) => o.textContent);
      expect(nombres).toContain("Press banca con barra");
      expect(nombres).not.toContain("Sentadilla trasera con barra");
      for (const o of [...select.options].filter((o) => o.value !== idDe("Press banca con barra")))
        expect(BIBLIOTECA.find((b) => b.id === o.value)?.equipo).toBe("peso corporal");
      expect(getComputedStyle(select).width).toBe("100%");
      expect(getComputedStyle(select).maxWidth).toBe("100%");
      expect(getComputedStyle(select.closest("label") as HTMLElement).display).toBe("grid");
    } finally {
      hoja.remove();
    }
  });
});

describe("ejercicios de cada día plegables (REQ-F4-35)", () => {
  const cuenta = (n: number) => new RegExp(`^Ejercicios \\(${n}\\)$`);
  const trio = () => [idDe("Press banca con barra"), idDe("Sentadilla goblet con mancuerna"), "EJ-001"];

  it("TST-F4-126 al editar, cada día arranca plegado con su cuenta; se despliega de a uno y guardar sin tocar nada guarda los 6 ejercicios", async () => {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    montar({ inicial: { nombre: "R", dias: [dia("A", trio()), dia("B", trio())] }, alGuardar });
    const botones = screen.getAllByRole("button", { name: cuenta(3) });
    expect(botones).toHaveLength(2);
    for (const b of botones) expect(b).toHaveAttribute("aria-expanded", "false");
    for (const s of secciones()) {
      expect(filas(s)).toHaveLength(0);
      expect(within(s).getByRole("button", { name: "Añadir ejercicios" })).toBeInTheDocument();
      expect(s).toHaveTextContent(/Principales:/);
    }
    expect(screen.getByRole("button", { name: "Subir el día B" })).toBeInTheDocument();
    fireEvent.click(botones[0] as HTMLElement);
    expect(botones[0]).toHaveAttribute("aria-expanded", "true");
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(3);
    expect(filas(secciones()[1] as HTMLElement)).toHaveLength(0);
    fireEvent.click(botones[0] as HTMLElement);
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    const guardada = alGuardar.mock.calls[0]?.[0] as { dias: DiaRutina[] };
    expect(guardada.dias).toHaveLength(2);
    expect(guardada.dias.flatMap((d) => d.ejercicios)).toHaveLength(6);
  });

  it("TST-F4-126 un día plegado con un ejercicio de carga alta para una zona declarada dice que hay un aviso", () => {
    montar({
      perfil: { ...perfil, zonasSensibles: ["lumbar"] },
      inicial: { nombre: "R", dias: [dia("A", ["EJ-001", "EJ-039"])] },
    });
    const seccion = secciones()[0] as HTMLElement;
    const n = seccion.textContent?.match(/(\d+) ejercicios? con aviso/)?.[1];
    expect(Number(n)).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole("button", { name: cuenta(2) }));
    expect(seccion).not.toHaveTextContent(/con aviso/);
    expect(within(seccion).getAllByText(/Carga alta para lumbar/).length).toBe(Number(n));
  });

  it("TST-F4-127 un día nuevo muestra 'Ejercicios (2)' desplegado al añadir 2 y 'Armar al azar' deja plegados los días con su cuenta", () => {
    montar();
    elegir("Personalizado");
    expect(screen.queryByRole("button", { name: /^Ejercicios \(/ })).toBeNull();
    expect(secciones()[0]).toHaveTextContent("Sin ejercicios todavía.");
    abrirPanel(1);
    anadir("Press banca con barra");
    anadir("Sentadilla goblet con mancuerna");
    fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
    const boton = screen.getByRole("button", { name: cuenta(2) });
    expect(boton).toHaveAttribute("aria-expanded", "true");
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(2);
    irAPregunta(PREGUNTA_EMPEZAR);
    fireEvent.click(screen.getByRole("button", { name: "Armar al azar" }));
    fireEvent.click(screen.getByRole("button", { name: "Reemplazar y armar" }));
    const conEjercicios = secciones().filter(
      (s) => within(s).queryByRole("button", { name: /^Ejercicios \(/ }) !== null,
    );
    expect(conEjercicios.length).toBeGreaterThan(0);
    for (const s of conEjercicios) {
      expect(within(s).getByRole("button", { name: /^Ejercicios \(\d+\)$/ })).toHaveAttribute("aria-expanded", "false");
      expect(filas(s)).toHaveLength(0);
    }
  });

  it("TST-F4-128 guardar con un ejercicio inválido en un día plegado no guarda, despliega ese día y lleva el foco al campo", async () => {
    const alGuardar = vi.fn();
    const mala = { ...ej("EJ-001"), series: 0 };
    montar({
      inicial: { nombre: "R", dias: [dia("A", trio()), { nombre: "B", ejercicios: [mala] }] },
      alGuardar,
    });
    expect(screen.getAllByRole("button", { name: /^Ejercicios \(\d+\)$/ })).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    const segundo = secciones()[1] as HTMLElement;
    await waitFor(() => expect(within(segundo).getByLabelText("Series")).toHaveFocus());
    expect(within(segundo).getByRole("button", { name: cuenta(1) })).toHaveAttribute("aria-expanded", "true");
    expect(within(segundo).getByRole("alert")).toHaveTextContent(/series van de 1 a 10/);
    expect(within(secciones()[0] as HTMLElement).getByRole("button", { name: cuenta(3) })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-126 subir, bajar, duplicar y quitar un día mueve el estado de plegado con el día", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", trio()), dia("B", trio())] } });
    fireEvent.click(within(secciones()[0] as HTMLElement).getByRole("button", { name: cuenta(3) }));
    fireEvent.click(screen.getByRole("button", { name: "Bajar el día A" }));
    expect(nombresDeDias()).toEqual(["B", "A"]);
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(0);
    expect(filas(secciones()[1] as HTMLElement)).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Duplicar el día A" }));
    expect(nombresDeDias()).toEqual(["B", "A", "A (copia)"]);
    expect(filas(secciones()[2] as HTMLElement)).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Quitar el día B" }));
    fireEvent.click(screen.getByRole("button", { name: "Quitar el día" }));
    expect(nombresDeDias()).toEqual(["A", "A (copia)"]);
    expect(filas(secciones()[0] as HTMLElement)).toHaveLength(3);
  });
});

describe("pregunta del refuerzo de postura en el creador (REQ-F4-36, DES-F4-15)", () => {
  const PREGUNTA = "¿Querés sumar un refuerzo de postura?";
  const grupo = () => {
    irAPregunta(PREGUNTA);
    return screen.getByRole("group", { name: PREGUNTA });
  };
  const marcado = (n: string) => within(grupo()).getByRole("button", { name: n }).getAttribute("aria-pressed");
  const NOTA =
    "Son 3 ejercicios cortos (unos 3 minutos) para la espalda alta, el cuello y los hombros, después de los estiramientos. En cada sesión lo podés saltear.";

  it.each([
    ["creando", undefined],
    ["editando", { nombre: "R", dias: [dia("A", ["EJ-001"])] }],
  ] as const)(
    "TST-F4-138 %s, la pregunta es la tarjeta que sigue a '¿Dónde vas a hacer esta rutina?', con 'Sí, sumarlo', 'No' y la nota",
    (t, inicial) => {
      montar(inicial === undefined ? {} : { inicial: { nombre: inicial.nombre, dias: [...inicial.dias] } });
      // Las tarjetas van de a una (REQ-F4-38): la del lugar, después esta y después la que sigue.
      irAPregunta(PREGUNTA_DONDE);
      fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
      const grupoALaVista = screen.getByRole("group", { name: PREGUNTA });
      const botones = within(grupoALaVista).getAllByRole("button");
      expect(botones.map((b) => b.textContent)).toEqual(["Sí, sumarlo", "No"]);
      expect(within(grupoALaVista).getByText(NOTA)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
      expect(screen.getByRole("group", { name: t === "creando" ? PREGUNTA_EMPEZAR : RESPUESTAS })).toBeInTheDocument();
    },
  );

  it.each([
    [true, "true", "false"],
    [false, "false", "true"],
  ] as const)(
    "TST-F4-138 arranca con el valor inicial (%s) y siempre hay una de las dos marcada",
    (inicial, si, no) => {
      montar({ refuerzoInicial: inicial });
      expect(marcado("Sí, sumarlo")).toBe(si);
      expect(marcado("No")).toBe(no);
      fireEvent.click(within(grupo()).getByRole("button", { name: "No" }));
      expect([marcado("Sí, sumarlo"), marcado("No")]).toEqual(["false", "true"]);
      fireEvent.click(within(grupo()).getByRole("button", { name: "No" }));
      expect([marcado("Sí, sumarlo"), marcado("No")]).toEqual(["false", "true"]);
      fireEvent.click(within(grupo()).getByRole("button", { name: "Sí, sumarlo" }));
      expect([marcado("Sí, sumarlo"), marcado("No")]).toEqual(["true", "false"]);
    },
  );

  it.each([true, false])(
    "TST-F4-138 guardar sin tocar la pregunta guarda la respuesta que se ve (%s)",
    async (inicial) => {
      const alGuardar = vi.fn().mockResolvedValue(undefined);
      montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"])] }, refuerzoInicial: inicial, alGuardar });
      fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
      await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
      expect(alGuardar.mock.calls[0]?.[0]).toMatchObject({ refuerzoPostura: inicial });
    },
  );

  it("TST-F4-135 responder 'Sí, sumarlo' guarda el sí", async () => {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"])] }, refuerzoInicial: false, alGuardar });
    fireEvent.click(within(grupo()).getByRole("button", { name: "Sí, sumarlo" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    expect(alGuardar.mock.calls[0]?.[0]).toMatchObject({ refuerzoPostura: true });
  });

  it("TST-F4-136 responder 'No' guarda el no", async () => {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"])] }, refuerzoInicial: true, alGuardar });
    fireEvent.click(within(grupo()).getByRole("button", { name: "No" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    expect(alGuardar.mock.calls[0]?.[0]).toMatchObject({ refuerzoPostura: false });
  });

  it("TST-F4-138 'Armar al azar' y cambiar de división no cambian la respuesta", () => {
    montar({ refuerzoInicial: false, azar: () => 0.3 });
    fireEvent.click(within(grupo()).getByRole("button", { name: "Sí, sumarlo" }));
    irAPregunta(PREGUNTA_EMPEZAR);
    fireEvent.click(screen.getByRole("button", { name: "Armar al azar" }));
    const reemplazo = screen.queryByRole("button", { name: "Reemplazar y armar" });
    if (reemplazo !== null) fireEvent.click(reemplazo);
    expect(marcado("Sí, sumarlo")).toBe("true");
    elegir("Personalizado");
    const cambiar = screen.queryByRole("button", { name: "Cambiar de división" });
    if (cambiar !== null) fireEvent.click(cambiar);
    expect(marcado("Sí, sumarlo")).toBe("true");
    expect(marcado("No")).toBe("false");
  });

  it("TST-F4-138 los dos botones van en una grilla pareja de 2 columnas, de al menos 44 px, como 'Gimnasio' y 'Casa'", () => {
    const hoja = document.createElement("style");
    hoja.textContent = css;
    document.head.appendChild(hoja);
    try {
      montar();
      // Cada pregunta tiene su tarjeta (REQ-F4-38): primero se miden las del lugar y después estas.
      irAPregunta(PREGUNTA_DONDE);
      const gimnasio = screen.getByRole("button", { name: "Gimnasio" });
      const delLugar = getComputedStyle(gimnasio.parentElement as HTMLElement);
      const lugar = { columnas: delLugar.gridTemplateColumns, gap: delLugar.gap };
      const padding = getComputedStyle(gimnasio).padding;
      const opciones = getComputedStyle(
        within(grupo()).getByRole("button", { name: "No" }).parentElement as HTMLElement,
      );
      expect(opciones.display).toBe("grid");
      expect(opciones.gridTemplateColumns).toMatch(/^repeat\(2, minmax\(0(px)?, 1fr\)\)$/);
      expect(opciones.gridTemplateColumns).toBe(lugar.columnas);
      expect(opciones.gap).toBe(lugar.gap);
      for (const n of ["Sí, sumarlo", "No"]) {
        const b = within(grupo()).getByRole("button", { name: n });
        expect(Number.parseFloat(getComputedStyle(b).minHeight)).toBeGreaterThanOrEqual(44);
        expect(getComputedStyle(b).padding).toBe(padding);
      }
    } finally {
      hoja.remove();
    }
  });
});

describe("valor inicial de la pregunta del refuerzo desde la ruta (REQ-F4-36, DES-F4-15)", () => {
  const perfilCompleto = (trabajoSentado: boolean): NonNullable<EstadoInicio["perfil"]> => ({
    id: "yo",
    avisoAceptado: { version: "1", fecha: Date.now() - 30 * 86_400_000 },
    mayorDeEdad: true,
    objetivo: "fuerza",
    sexo: "hombre",
    trabajoSentado,
    unidades: "kg",
    ...perfil,
    equipo: [],
    zonasSensibles: ["ninguna"],
    condiciones: ["ninguna"],
    horaEntrenamiento: "",
  });
  const estadoCon = (trabajoSentado: boolean): EstadoInicio => ({
    aviso: null,
    perfil: perfilCompleto(trabajoSentado),
    aptitudes: [],
    respondidas: [],
    recomendacionVista: null,
  });
  const PREGUNTA = "¿Querés sumar un refuerzo de postura?";
  const marcado = async (n: string) => {
    await screen.findByRole("button", { name: "Guardar rutina" });
    irAPregunta(PREGUNTA);
    return within(screen.getByRole("group", { name: PREGUNTA }))
      .getByRole("button", { name: n })
      .getAttribute("aria-pressed");
  };
  const dias = [dia("A", FUERZA.slice(0, 2))];
  const abrir = async (path: string, trabajoSentado: boolean, refuerzo?: boolean) => {
    const base = await abrirBaseDePrueba();
    if (path.includes("?id="))
      await guardarRutina(base.db, base.generacion, {
        rutina: { id: "r1", nombre: "Mía", origen: "propia" },
        versionId: "v-r1",
        planId: "p-r1",
        dias,
        diasSemana: diasPropuestos(1),
        ahora: Date.now() - 86_400_000,
        ...(refuerzo === undefined ? {} : { refuerzoPostura: refuerzo }),
      });
    render(flujo(base, estadoCon(trabajoSentado), path));
    await screen.findByRole("button", { name: "Guardar rutina" });
    return base;
  };
  /**
   * El creador y Mis rutinas con la ubicación real del navegador (jsdom): el aviso "Rutina guardada" viaja en el estado del
   * historial (DES-D4-46), que la ubicación en memoria no tiene.
   */
  const flujo = (base: Awaited<ReturnType<typeof abrirBaseDePrueba>>, estado: EstadoInicio, path: string) => {
    window.history.replaceState(null, "", path);
    return (
      <Router>
        <Route path="/plan/rutina">
          <RutinaPropiaRuta base={base} estado={estado} />
        </Route>
        <Route path="/plan/rutinas">
          <MisRutinasRuta base={base} />
        </Route>
      </Router>
    );
  };
  const ultimaVersion = async (base: Awaited<ReturnType<typeof abrirBaseDePrueba>>) => {
    const vs = (await base.db.versionesRutina.where("rutinaId").equals("r1").toArray()).sort(
      (a, b) => a.creadaEn - b.creadaEn,
    );
    return vs[vs.length - 1];
  };

  it.each([
    [true, "true"],
    [false, "false"],
  ] as const)(
    "TST-F4-138 una rutina nueva con trabajo sentado %s y sin test de postura arranca con 'Sí, sumarlo' en %s",
    async (sentado, si) => {
      const base = await abrir("/plan/rutina", sentado);
      try {
        expect(await marcado("Sí, sumarlo")).toBe(si);
      } finally {
        cleanup();
        await cerrarBaseDePrueba(base);
      }
    },
  );

  it("TST-F4-138 al editar una rutina guardada con sí arranca en sí aunque no haya trabajo sentado, y guardarla sin tocar conserva el sí", async () => {
    const base = await abrir("/plan/rutina?id=r1", false, true);
    try {
      expect(await marcado("Sí, sumarlo")).toBe("true");
      fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
      await screen.findByText(/Rutina guardada/);
      const v = await ultimaVersion(base);
      expect(v?.id).not.toBe("v-r1");
      expect(v?.refuerzoPostura).toBe(true);
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-138 al editar una rutina guardada con no arranca en no aunque haya trabajo sentado", async () => {
    const base = await abrir("/plan/rutina?id=r1", true, false);
    try {
      expect(await marcado("No")).toBe("true");
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it.each([
    [true, true],
    [false, false],
  ] as const)(
    "TST-F4-137 una rutina vieja sin elección (trabajo sentado %s) arranca con la regla anterior y la versión nueva guarda lo que se veía",
    async (sentado, esperado) => {
      const base = await abrir("/plan/rutina?id=r1", sentado);
      try {
        expect(await marcado(esperado ? "Sí, sumarlo" : "No")).toBe("true");
        fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
        await screen.findByText(/Rutina guardada/);
        // La versión vieja sigue sin elección; la nueva tiene la respuesta que se veía.
        const vieja = await base.db.versionesRutina.get("v-r1");
        expect(vieja !== undefined && "refuerzoPostura" in vieja).toBe(false);
        expect((await ultimaVersion(base))?.refuerzoPostura).toBe(esperado);
      } finally {
        cleanup();
        await cerrarBaseDePrueba(base);
      }
    },
  );

  it("TST-F4-136 crear una rutina con 'No' y trabajo sentado guarda el no en la versión del plan activo", async () => {
    const base = await abrir("/plan/rutina", true);
    try {
      expect(await marcado("Sí, sumarlo")).toBe("true");
      fireEvent.change(screen.getByRole("textbox", { name: "Nombre de la rutina" }), { target: { value: "Nueva" } });
      elegir("Personalizado");
      abrirPanel(1);
      anadir(BIBLIOTECA.find((e) => e.id === FUERZA[0])?.nombre ?? "");
      fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
      irAPregunta(PREGUNTA);
      fireEvent.click(within(screen.getByRole("group", { name: PREGUNTA })).getByRole("button", { name: "No" }));
      fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
      await screen.findByText(/Rutina guardada/);
      expect((await leerRutinaVigente(base.db))?.version.refuerzoPostura).toBe(false);
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });
  /** "Otra" (la que se edita) guardada primero y "Activa" después, que queda como plan activo. */
  const abrirDos = async () => {
    const base = await abrirBaseDePrueba();
    const ahora = Date.now() - 86_400_000;
    const dosDias = [dia("A", FUERZA.slice(0, 2)), dia("B", FUERZA.slice(2, 4))];
    for (const [i, id] of ["r-otra", "r-activa"].entries())
      await guardarRutina(base.db, base.generacion, {
        rutina: { id, nombre: id === "r-otra" ? "Otra" : "Activa", origen: "propia" },
        versionId: `v-${id}`,
        planId: `p-${id}`,
        dias: dosDias,
        diasSemana: diasPropuestos(dosDias.length),
        ahora: ahora + i,
      });
    render(flujo(base, estadoCon(false), "/plan/rutina?id=r-otra"));
    await screen.findByRole("button", { name: "Guardar rutina" });
    return base;
  };
  const guardarYVerVentana = async () => {
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    return screen.findByRole("dialog", { name: "Rutina guardada" });
  };

  it("TST-F4-147 al guardar otra rutina, la ventana está sobre Mis rutinas con la lista detrás, sin los tres botones, y el plan activo no cambió", async () => {
    const base = await abrirDos();
    try {
      const ventana = await guardarYVerVentana();
      expect(window.location.pathname).toBe("/plan/rutinas");
      expect(screen.getByRole("heading", { level: 1, name: "Mis rutinas" })).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 2, name: "Otra" })).toBeInTheDocument();
      expect(within(ventana).getByRole("status")).toHaveTextContent("Listo: se guardó. Tu plan activo no cambió.");
      for (const nombre of ["Volver a Mis rutinas", "Ir a mi plan", "Empezar esta rutina"])
        expect(within(ventana).queryByText(nombre)).toBeNull();
      expect(
        within(ventana)
          .getAllByRole("button")
          .map((b) => b.textContent),
      ).toEqual(["Seguir editando", "Aceptar"]);
      expect((await leerRutinaVigente(base.db))?.rutina.id).toBe("r-activa");
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-147 una rutina nueva queda como plan activo y la ventana lo dice", async () => {
    const base = await abrir("/plan/rutina", false);
    try {
      fireEvent.change(screen.getByRole("textbox", { name: "Nombre de la rutina" }), { target: { value: "Nueva" } });
      elegir("Personalizado");
      abrirPanel(1);
      anadir(BIBLIOTECA.find((e) => e.id === FUERZA[0])?.nombre ?? "");
      fireEvent.click(within(panel()).getByRole("button", { name: "Listo" }));
      const ventana = await guardarYVerVentana();
      expect(within(ventana).getByRole("status")).toHaveTextContent(
        "Listo: es tu plan activo desde la próxima sesión.",
      );
      expect((await leerRutinaVigente(base.db))?.rutina.nombre).toBe("Nueva");
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-146 'Seguir editando' vuelve al editor de esa rutina con su nombre, sus días y sus ejercicios guardados", async () => {
    const base = await abrirDos();
    try {
      const ventana = await guardarYVerVentana();
      fireEvent.click(within(ventana).getByRole("button", { name: "Seguir editando" }));
      await screen.findByRole("button", { name: "Guardar rutina" });
      expect(window.location.pathname + window.location.search).toBe("/plan/rutina?id=r-otra");
      expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull();
      expect(screen.getByRole("textbox", { name: "Nombre de la rutina" })).toHaveValue("Otra");
      expect(nombresDeDias()).toEqual(["A", "B"]);
      desplegarDias();
      expect(secciones().map((x) => filas(x).length)).toEqual([2, 2]);
      // Atrás no devuelve la ventana: el estado se limpió antes de ir al editor.
      expect(window.history.state).toBeNull();
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-146 'Aceptar' cierra la ventana y queda en Mis rutinas con la rutina en la lista y el foco en el título", async () => {
    const base = await abrirDos();
    try {
      const ventana = await guardarYVerVentana();
      fireEvent.click(within(ventana).getByRole("button", { name: "Aceptar" }));
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull());
      expect(window.location.pathname).toBe("/plan/rutinas");
      expect(screen.getByRole("heading", { level: 2, name: "Otra" })).toBeInTheDocument();
      await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Mis rutinas" })).toHaveFocus());
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-147 cerrada la ventana, al volver a montar Mis rutinas (recargar o volver atrás) no reaparece", async () => {
    const base = await abrirDos();
    try {
      fireEvent.click(within(await guardarYVerVentana()).getByRole("button", { name: "Aceptar" }));
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull());
      expect(window.history.state).toBeNull();
      cleanup();
      render(
        <Router>
          <Route path="/plan/rutinas">
            <MisRutinasRuta base={base} />
          </Route>
        </Router>,
      );
      expect(await screen.findByRole("heading", { level: 2, name: "Otra" })).toBeInTheDocument();
      expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull();
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-147 con la ventana abierta, el estado del historial ya no trae la rutina guardada y al recargar no reaparece", async () => {
    const base = await abrirDos();
    try {
      await guardarYVerVentana();
      // Leído el aviso, el estado del historial se limpia aunque la ventana siga abierta.
      await waitFor(() => expect(window.history.state).toBeNull());
      // La ventana sigue abierta: el aviso quedó en el estado local.
      expect(screen.getByRole("dialog", { name: "Rutina guardada" })).toBeInTheDocument();
      // Recargar: se vuelve a montar sin cerrar la ventana.
      cleanup();
      render(
        <Router>
          <Route path="/plan/rutinas">
            <MisRutinasRuta base={base} />
          </Route>
        </Router>,
      );
      expect(await screen.findByRole("heading", { level: 2, name: "Otra" })).toBeInTheDocument();
      expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull();
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });

  it("TST-F4-147 si guardar falla, el error queda en el creador y no se va a Mis rutinas", async () => {
    const base = await abrirDos();
    try {
      await base.db.rutinas.delete("r-otra");
      fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
      expect(await screen.findByRole("alert")).toBeInTheDocument();
      expect(window.location.pathname).toBe("/plan/rutina");
      expect(screen.queryByRole("dialog", { name: "Rutina guardada" })).toBeNull();
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });
});

describe("las preguntas del creador de a una por tarjeta (REQ-F4-38, DES-F4-07)", () => {
  const aLaVista = () => document.querySelector(".preguntas-pregunta")?.textContent;
  const avance = () =>
    [...document.querySelectorAll(".preguntas-avance-paso")].map((s) => s.getAttribute("data-estado"));
  const respuestas = () =>
    within(screen.getByRole("group", { name: RESPUESTAS }))
      .getAllByRole("button")
      .map((b) => b.getAttribute("aria-label"));
  const marcadoEn = (nombre: string | RegExp) =>
    screen.getByRole("button", { name: nombre }).getAttribute("aria-pressed");

  it("TST-F4-154 creando, Gimnasio, No y Torso y pierna van de a una tarjeta hasta el resumen con las tres respuestas y arman los días", () => {
    montar();
    expect(aLaVista()).toBe(PREGUNTA_DONDE);
    expect(avance()).toEqual(["actual", "pendiente", "pendiente", "pendiente"]);
    expect(screen.queryByRole("group", { name: PREGUNTA_EMPEZAR })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Gimnasio" }));
    expect(aLaVista()).toBe("¿Querés sumar un refuerzo de postura?");
    expect(avance()).toEqual(["hecho", "actual", "pendiente", "pendiente"]);
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(aLaVista()).toBe(PREGUNTA_EMPEZAR);
    fireEvent.click(screen.getByRole("button", { name: /^Torso y pierna/ }));
    expect(aLaVista()).toBe(RESPUESTAS);
    expect(avance()).toEqual(["hecho", "hecho", "hecho", "actual"]);
    expect(respuestas()).toEqual([
      "Cambiar Dónde: Gimnasio",
      "Cambiar Refuerzo de postura: No",
      "Cambiar Cómo empezar: Torso y pierna",
    ]);
    expect(nombresDeDias()).toEqual(["Torso A", "Pierna A", "Torso B", "Pierna B"]);
    // La tarjeta nueva toma el foco, para que el lector oiga la pregunta.
    expect(screen.getByRole("group", { name: RESPUESTAS })).toHaveFocus();
  });

  it("TST-F4-155 volver con la flecha deja marcada la respuesta, y tocar una respuesta del resumen lleva a su pregunta y vuelve al resumen", () => {
    montar();
    fireEvent.click(screen.getByRole("button", { name: "Gimnasio" }));
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.click(screen.getByRole("button", { name: /^Torso y pierna/ }));
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(aLaVista()).toBe(PREGUNTA_EMPEZAR);
    expect(marcadoEn(/^Torso y pierna/)).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(marcadoEn("No")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(aLaVista()).toBe(RESPUESTAS);

    fireEvent.click(screen.getByRole("button", { name: "Cambiar Refuerzo de postura: No" }));
    expect(aLaVista()).toBe("¿Querés sumar un refuerzo de postura?");
    expect(marcadoEn("No")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Sí, sumarlo" }));
    // Vuelve al resumen y no a "¿Cómo querés empezar?": la división ya estaba elegida y no se rearma.
    expect(aLaVista()).toBe(RESPUESTAS);
    expect(respuestas()).toContain("Cambiar Refuerzo de postura: Sí");
    expect(nombresDeDias()).toEqual(["Torso A", "Pierna A", "Torso B", "Pierna B"]);
  });

  it("TST-F4-157 editando arranca en el resumen sin 'Cómo empezar', y 'Casa' se queda en su tarjeta mostrando el equipo", () => {
    montar({ inicial: { nombre: "R", dias: [dia("A", ["EJ-001"])] } });
    expect(aLaVista()).toBe(RESPUESTAS);
    expect(avance()).toEqual(["hecho", "hecho", "actual"]);
    expect(respuestas()).toEqual(["Cambiar Dónde: Gimnasio", expect.stringMatching(/^Cambiar Refuerzo de postura: /)]);
    expect(screen.queryByRole("button", { name: "Siguiente" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar Dónde: Gimnasio" }));
    fireEvent.click(screen.getByRole("button", { name: "Casa" }));
    expect(aLaVista()).toBe(PREGUNTA_DONDE);
    fireEvent.click(screen.getByRole("button", { name: "Mancuernas" }));
    expect(screen.getByRole("group", { name: "Equipo en casa" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(aLaVista()).toBe("¿Querés sumar un refuerzo de postura?");
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(respuestas()[0]).toBe("Cambiar Dónde: Casa con mancuernas");
  });
});
