// REQ-F4-37 · TST-F4-149 · TST-F4-150 · REQ-F4-23 · TST-F4-151 · TST-F4-152 · DES-F4-07 · TASK-D4-78 · TASK-F4-34
// Hallazgo A14 de la auditoría de pantallas: el borrador de la rutina a medio armar y los errores del creador junto a
// su campo, sin ventanas del sistema.
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { AVISO_VERSION } from "../catalogo/aviso";
import { abrirBaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { EstadoInicio } from "../data/inicio";
import { guardarRutina } from "../data/rutinas";
import { diasPropuestos } from "../domain/dias";
import type { DiaRutina } from "../domain/rutinaPropia";
import type { EjercicioDeRutina } from "../domain/tipos";
import { CLAVE_BORRADOR } from "../features/plan/borradorRutina";
import { irAPregunta, PREGUNTA_EMPEZAR, PREGUNTA_REFUERZO } from "../features/plan/creador/irAPregunta";
import { RutinaPropia } from "../features/plan/RutinaPropia";
import { RutinaPropiaRuta } from "./rutasPlan";

let alerta: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  // jsdom no trae `alert`: se lo define para poder comprobar que el creador nunca lo usa.
  if (typeof window.alert !== "function") window.alert = () => undefined;
  alerta = vi.spyOn(window, "alert").mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

const ej = (ejercicioId: string, cambios: Partial<EjercicioDeRutina> = {}): EjercicioDeRutina => ({
  ejercicioId,
  series: 3,
  repsMin: 8,
  repsMax: 12,
  descansoSeg: 60,
  ...cambios,
});
const perfil = {
  lugar: "gimnasio" as const,
  equipo: [] as string[],
  experiencia: "intermedio" as const,
  diasPorSemana: 3,
  minutosPorSesion: 120,
  zonasSensibles: ["ninguna"],
};
type Opciones = {
  clave?: string;
  inicial?: { nombre: string; dias: DiaRutina[] };
  bloqueados?: string[];
  alGuardar?: () => void | Promise<void>;
};
const montar = (o: Opciones = {}) =>
  render(
    <Router hook={memoryLocation({ path: "/plan/rutina" }).hook}>
      <RutinaPropia
        perfil={perfil}
        bloqueados={o.bloqueados ?? []}
        confirmaciones={[]}
        {...(o.clave === undefined ? {} : { claveBorrador: o.clave })}
        {...(o.inicial === undefined ? {} : { inicial: o.inicial })}
        alGuardar={o.alGuardar ?? vi.fn()}
        alDesbloquear={vi.fn()}
      />
    </Router>,
  );
const secciones = () => screen.queryAllByRole("region", { name: /^Día \d+$/ });
const nombreRutina = () => screen.getByLabelText("Nombre de la rutina") as HTMLInputElement;
const anadirAlDia = (n: number, nombre: string) => {
  fireEvent.click(within(secciones()[n - 1] as HTMLElement).getByRole("button", { name: "Añadir ejercicios" }));
  const panel = screen.getByRole("dialog");
  fireEvent.click(within(panel).getByRole("button", { name: `Añadir ${nombre}` }));
  fireEvent.click(within(panel).getByRole("button", { name: "Listo" }));
};
const AVISO = "Seguís con la rutina que estabas armando.";
const marcado = (texto: string) => {
  irAPregunta(PREGUNTA_REFUERZO);
  return (
    screen.getByRole("group", { name: PREGUNTA_REFUERZO }).querySelector(`button[aria-pressed="true"]`)?.textContent ===
    texto
  );
};
const personalizado = () => {
  irAPregunta(PREGUNTA_EMPEZAR);
  return screen.getByRole("button", { name: /^Personalizado/ });
};

describe("borrador de la rutina a medio armar (REQ-F4-37)", () => {
  /** Arma "Mi semana" con Personalizado, un ejercicio en el día 1 y el refuerzo en "Sí, sumarlo", sin guardar. */
  const armar = () => {
    fireEvent.click(personalizado());
    fireEvent.change(nombreRutina(), { target: { value: "Mi semana" } });
    anadirAlDia(1, "Press banca con barra");
    irAPregunta(PREGUNTA_REFUERZO);
    fireEvent.click(screen.getByRole("button", { name: "Sí, sumarlo" }));
  };

  it("TST-F4-149 al salir y volver (o al recargar) la rutina nueva sigue como la dejó, con el aviso", () => {
    montar({ clave: "nueva" });
    expect(marcado("No")).toBe(true);
    armar();
    cleanup();
    montar({ clave: "nueva" });
    expect(screen.getByText(AVISO)).toBeInTheDocument();
    expect(nombreRutina().value).toBe("Mi semana");
    expect(secciones()).toHaveLength(1);
    expect(within(secciones()[0] as HTMLElement).getAllByRole("listitem")).toHaveLength(1);
    expect(
      within(secciones()[0] as HTMLElement).getByRole("group", { name: "Valores de Press banca con barra" }),
    ).toBeInTheDocument();
    expect(marcado("Sí, sumarlo")).toBe(true);
    expect(personalizado()).toHaveAttribute("aria-pressed", "true");
  });

  it("TST-F4-149 'Descartar los cambios' deja el creador como arrancó, sin el aviso, y al volver sigue así", async () => {
    montar({ clave: "nueva" });
    armar();
    cleanup();
    montar({ clave: "nueva" });
    fireEvent.click(screen.getByRole("button", { name: "Descartar los cambios" }));
    expect(screen.queryByText(AVISO)).toBeNull();
    expect(nombreRutina().value).toBe("");
    expect(secciones()).toHaveLength(0);
    await waitFor(() => expect(nombreRutina()).toHaveFocus());
    expect(marcado("No")).toBe(true);
    cleanup();
    montar({ clave: "nueva" });
    expect(screen.queryByText(AVISO)).toBeNull();
    expect(secciones()).toHaveLength(0);
  });

  it("TST-F4-149 abrir sin tocar nada no deja borrador ni aviso", () => {
    montar({ clave: "nueva" });
    expect(sessionStorage.getItem(CLAVE_BORRADOR)).toBeNull();
    cleanup();
    montar({ clave: "nueva" });
    expect(screen.queryByText(AVISO)).toBeNull();
  });

  it("TST-F4-150 al guardar el borrador se borra: la rutina nueva vuelve a arrancar vacía", async () => {
    const alGuardar = vi.fn().mockResolvedValue(undefined);
    montar({ clave: "nueva", alGuardar });
    fireEvent.click(personalizado());
    fireEvent.change(nombreRutina(), { target: { value: "Mía" } });
    anadirAlDia(1, "Press banca con barra");
    expect(sessionStorage.getItem(CLAVE_BORRADOR)).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(sessionStorage.getItem(CLAVE_BORRADOR)).toBeNull());
    cleanup();
    montar({ clave: "nueva" });
    expect(screen.queryByText(AVISO)).toBeNull();
    expect(nombreRutina().value).toBe("");
  });

  it("TST-F4-150 si el guardado falla, el borrador queda para no perder lo armado", async () => {
    const alGuardar = vi.fn().mockRejectedValue(new Error("x"));
    montar({ clave: "nueva", alGuardar });
    fireEvent.click(personalizado());
    fireEvent.change(nombreRutina(), { target: { value: "Mía" } });
    anadirAlDia(1, "Press banca con barra");
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
    cleanup();
    montar({ clave: "nueva" });
    expect(nombreRutina().value).toBe("Mía");
  });

  it("TST-F4-150 un borrador ilegible, o el de otra versión de la rutina que se edita, no se usa", () => {
    const inicial = { nombre: "Guardada", dias: [{ nombre: "A", ejercicios: [ej("EJ-001")] }] };
    sessionStorage.setItem(CLAVE_BORRADOR, "{roto");
    montar({ clave: "editar:r1:v1", inicial });
    expect(nombreRutina().value).toBe("Guardada");
    fireEvent.change(nombreRutina(), { target: { value: "Cambiada" } });
    cleanup();
    // La rutina se volvió a guardar (otra versión): lo guardado manda.
    montar({ clave: "editar:r1:v2", inicial });
    expect(screen.queryByText(AVISO)).toBeNull();
    expect(nombreRutina().value).toBe("Guardada");
    cleanup();
    // La misma versión sí lo recupera.
    montar({ clave: "editar:r1:v1", inicial });
    expect(nombreRutina().value).toBe("Cambiada");
    expect(screen.getByText(AVISO)).toBeInTheDocument();
  });

  it("TST-F4-149 la pantalla de la ruta guarda el borrador de la rutina nueva y lo recupera al volver a abrirla", async () => {
    const base = await abrirBaseDePrueba();
    try {
      const estado: EstadoInicio = {
        aviso: null,
        perfil: {
          id: "yo",
          avisoAceptado: { version: AVISO_VERSION, fecha: Date.now() - 30 * 86_400_000 },
          mayorDeEdad: true,
          objetivo: "fuerza",
          sexo: "hombre",
          trabajoSentado: false,
          unidades: "kg",
          ...perfil,
          condiciones: ["ninguna"],
          horaEntrenamiento: "",
        },
        aptitudes: [],
        respondidas: [],
        recomendacionVista: null,
      };
      const abrir = (path: string) =>
        render(
          <Router hook={memoryLocation({ path }).hook}>
            <RutinaPropiaRuta base={base} estado={estado} />
          </Router>,
        );
      abrir("/plan/rutina");
      await screen.findByRole("button", { name: "Guardar rutina" });
      fireEvent.change(nombreRutina(), { target: { value: "A medias" } });
      cleanup();
      abrir("/plan/rutina");
      await screen.findByRole("button", { name: "Guardar rutina" });
      expect(nombreRutina().value).toBe("A medias");
      expect(screen.getByText(AVISO)).toBeInTheDocument();
      cleanup();
      // Editar una rutina guardada no usa el borrador de la nueva.
      await guardarRutina(base.db, base.generacion, {
        rutina: { id: "r1", nombre: "Mía", origen: "propia" },
        versionId: "v-r1",
        planId: "p-r1",
        dias: [{ nombre: "A", ejercicios: [ej("EJ-001")] }],
        diasSemana: diasPropuestos(1),
        ahora: Date.now() - 86_400_000,
      });
      abrir("/plan/rutina?id=r1");
      await screen.findByRole("button", { name: "Guardar rutina" });
      expect(nombreRutina().value).toBe("Mía");
      expect(screen.queryByText(AVISO)).toBeNull();
    } finally {
      cleanup();
      await cerrarBaseDePrueba(base);
    }
  });
});

describe("errores del creador junto a su campo (REQ-F4-23)", () => {
  it("TST-F4-151 un bloqueado por dolor que frena el guardado se dice junto a ese ejercicio, en su día desplegado, sin ventanas", async () => {
    const alGuardar = vi.fn();
    montar({
      inicial: {
        nombre: "R",
        dias: [
          { nombre: "A", ejercicios: [ej("EJ-001")] },
          { nombre: "B", ejercicios: [ej("EJ-002"), ej("EJ-025")] },
        ],
      },
      bloqueados: ["EJ-025"],
      alGuardar,
    });
    const dia2 = secciones()[1] as HTMLElement;
    // Al editar, los días con ejercicios arrancan plegados (REQ-F4-35).
    expect(within(dia2).queryAllByRole("listitem")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    const filas = within(dia2).getAllByRole("listitem");
    expect(filas).toHaveLength(2);
    const motivo = within(filas[1] as HTMLElement).getByRole("alert");
    expect(motivo).toHaveTextContent(/está bloqueado por dolor: cambialo o quitalo para guardar la rutina\./);
    await waitFor(() => expect(motivo).toHaveFocus());
    // No se repite abajo, en el resumen, ni en una ventana del sistema.
    expect(within(screen.getByRole("region", { name: "Resumen de la rutina" })).queryByRole("alert")).toBeNull();
    expect(alerta).not.toHaveBeenCalled();
    expect(alGuardar).not.toHaveBeenCalled();
    // Quitar el bloqueado deja guardar.
    fireEvent.click(within(filas[1] as HTMLElement).getByRole("button", { name: /^Quitar / }));
    expect(within(dia2).queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(alGuardar).toHaveBeenCalledTimes(1));
  });

  it("TST-F4-152 marca solo el campo que está mal, con su motivo atado, y el foco va a cada campo en orden de pantalla", async () => {
    const alGuardar = vi.fn();
    montar({
      inicial: {
        nombre: "R",
        dias: [
          { nombre: "", ejercicios: [ej("EJ-001")] },
          { nombre: "B", ejercicios: [ej("EJ-002", { repsMax: 200 })] },
        ],
      },
      alGuardar,
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    const nombreDia = within(secciones()[0] as HTMLElement).getByLabelText("Nombre del día");
    await waitFor(() => expect(nombreDia).toHaveFocus());
    expect(nombreDia).toHaveAttribute("aria-invalid", "true");
    expect(nombreDia).toHaveAccessibleDescription(/El nombre del día va de 1 a 30 letras\./);
    const fila = within(secciones()[1] as HTMLElement).getByRole("listitem");
    const grupo = within(fila).getByRole("group", { name: /^Valores de / });
    const maximo = within(grupo).getByLabelText("Reps máx.");
    expect(maximo).toHaveAttribute("aria-invalid", "true");
    expect(maximo).toHaveAccessibleDescription(/El máximo de repeticiones va de 8 \(el mínimo\) a 100\./);
    for (const etiqueta of ["Series", "Reps mín.", "Descanso (s)"]) {
      const campo = within(grupo).getByLabelText(etiqueta);
      expect(campo).toHaveAttribute("aria-invalid", "false");
      expect(campo).not.toHaveAccessibleDescription(/máximo/);
    }
    fireEvent.change(nombreDia, { target: { value: "A" } });
    expect(nombreDia).toHaveAttribute("aria-invalid", "false");
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    await waitFor(() => expect(maximo).toHaveFocus());
    expect(alerta).not.toHaveBeenCalled();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-152 un día sin ejercicios ata su motivo a 'Añadir ejercicios'", async () => {
    montar({ inicial: { nombre: "R", dias: [{ nombre: "A", ejercicios: [] }] } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
    const anadir = within(secciones()[0] as HTMLElement).getByRole("button", { name: "Añadir ejercicios" });
    await waitFor(() => expect(anadir).toHaveFocus());
    expect(anadir).toHaveAccessibleDescription("Este día necesita al menos 1 ejercicio.");
  });
});
