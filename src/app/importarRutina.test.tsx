// REQ-F4-31 · TST-F4-104 · TST-F4-105 · TST-F4-106 · TST-F4-107 · TASK-F4-23 · DES-F4-11 · TASK-D4-61 · TASK-D4-73
// @vitest-environment jsdom
// "Importar rutina": la pantalla (revisar, motivos con "Cambiar por…" elegido o "Dejar el original", afuera y días vacíos)
// y la ruta real sobre una base aislada (se guarda sin volverse el plan activo; lo pausado por dolor se desbloquea antes).
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { AVISO_VERSION } from "../catalogo/aviso";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { EstadoInicio } from "../data/inicio";
import { guardarRutina, leerBloqueados, leerRutinasPropias, leerRutinaVigente } from "../data/rutinas";
import { diasPropuestos } from "../domain/dias";
import type { PerfilImportar } from "../domain/importarRutina";
import { CONFIRMACION_DESBLOQUEO } from "../domain/progresion/dolor";
import { MENSAJE_ERROR_GUARDAR } from "../domain/puedeEntrenar";
import { type DiaRutina, MOTIVO_BLOQUEADO } from "../domain/rutinaPropia";
import { rutinaATexto } from "../domain/rutinaTexto";
import type { EjercicioDeRutina, Perfil } from "../domain/tipos";
import { ImportarRutina, type RutinaParaGuardar } from "../features/plan/ImportarRutina";
import { ImportarRutinaRuta } from "./rutasPlan";

afterEach(cleanup);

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
const unDia = (...ids: string[]) =>
  rutinaATexto({ nombre: "Pegada", dias: [{ nombre: "Día 1", ejercicios: ids.map((id) => ej(id)) }] });

const GIMNASIO: PerfilImportar = { lugar: "gimnasio", equipo: [], zonasSensibles: ["ninguna"] };

function montar(o: { perfil?: PerfilImportar; bloqueados?: string[]; nombres?: string[] } = {}) {
  const alGuardar = vi.fn(async (_r: RutinaParaGuardar) => undefined);
  render(
    <Router hook={memoryLocation({ path: "/plan/rutinas/importar" }).hook}>
      <ImportarRutina
        perfil={o.perfil ?? GIMNASIO}
        bloqueados={o.bloqueados ?? []}
        nombresExistentes={o.nombres ?? []}
        alGuardar={alGuardar}
      />
    </Router>,
  );
  return alGuardar;
}

const pegarYRevisar = (texto: string) => {
  fireEvent.change(screen.getByLabelText("Texto de la rutina"), { target: { value: texto } });
  fireEvent.click(screen.getByRole("button", { name: "Revisar" }));
};
const guardar = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Guardar rutina" }));
  });
};

describe("la pantalla de importar (REQ-F4-31, DES-F4-11)", () => {
  it("TST-F4-104 muestra la rutina día por día antes de guardar y guarda la misma, sin preguntas", async () => {
    const alGuardar = montar();
    pegarYRevisar(rutinaATexto(TORSO_Y_PIERNA));
    expect(alGuardar).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 2, name: "Torso y pierna" })).toHaveFocus();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(4);
    expect(screen.queryByRole("radio")).toBeNull();
    await guardar();
    expect(alGuardar).toHaveBeenCalledWith({ nombre: "Torso y pierna", dias: TORSO_Y_PIERNA.dias, desbloquear: [] });
  });

  it("TST-F4-104 la pantalla no lleva 'Cancelar' al pie: se sale con 'Volver' de arriba (TASK-D4-61)", () => {
    montar();
    expect(screen.queryByRole("link", { name: "Cancelar" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancelar" })).toBeNull();
    expect(screen.getByRole("button", { name: "Revisar" })).toBeInTheDocument();
  });

  it("TST-F4-104 con un nombre repetido se guarda con ' (importada)' y lo dice", async () => {
    const alGuardar = montar({ nombres: ["Torso y pierna"] });
    pegarYRevisar(rutinaATexto(TORSO_Y_PIERNA));
    expect(screen.getByRole("heading", { level: 2, name: "Torso y pierna (importada)" })).toBeInTheDocument();
    await guardar();
    expect(alGuardar.mock.calls[0]?.[0].nombre).toBe("Torso y pierna (importada)");
  });

  it("TST-F4-105 'hola', un texto cortado sin días o 11 series dicen qué está mal y no guardan nada", () => {
    const alGuardar = montar();
    for (const malo of [
      "hola",
      "ArgFit · rutina v1\nTorso y pierna\n",
      rutinaATexto(TORSO_Y_PIERNA).replace("4 × 6-10", "11 × 6-10"),
    ]) {
      pegarYRevisar(malo);
      expect(screen.getByRole("alert")).toHaveTextContent(/No se guardó nada/);
      expect(screen.queryByRole("button", { name: "Guardar rutina" })).toBeNull();
    }
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F1-041 el error del texto queda atado al cuadro y 'Revisar' apagado sigue a la vista con su motivo (PV-16, PV-18)", () => {
    montar();
    const cuadro = screen.getByLabelText("Texto de la rutina");
    const revisar = screen.getByRole("button", { name: "Revisar" });
    expect(revisar).toHaveAttribute("aria-disabled", "true");
    expect(revisar).toHaveAccessibleDescription("Pegá el texto de la rutina para revisarlo.");
    fireEvent.click(revisar);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(cuadro).toHaveAttribute("aria-invalid", "false");
    pegarYRevisar("hola");
    expect(screen.getByRole("alert")).toHaveTextContent(/No se guardó nada/);
    expect(cuadro).toHaveAttribute("aria-invalid", "true");
    expect(cuadro).toHaveAccessibleDescription(/No se guardó nada/);
    expect(screen.getByRole("button", { name: "Revisar" })).not.toHaveAttribute("aria-disabled");
    expect(screen.queryByText("Pegá el texto de la rutina para revisarlo.")).toBeNull();
  });

  it("TST-F4-106 lumbar y peso muerto: el motivo, 'Cambiar por <alternativa>' elegido y 'Dejar el original'", async () => {
    const perfil: PerfilImportar = { lugar: "gimnasio", equipo: [], zonasSensibles: ["lumbar"] };
    const alGuardar = montar({ perfil });
    pegarYRevisar(unDia("EJ-015", "EJ-025"));
    const grupo = screen.getByRole("group", { name: /Peso muerto convencional con barra/ });
    expect(grupo).toHaveTextContent(/carga mucho la zona lumbar, que marcaste como sensible/i);
    const cambiar = within(grupo).getByRole("radio", { name: /^Cambiar por / });
    const dejar = within(grupo).getByRole("radio", { name: /^Dejar el original/ });
    expect(cambiar).toBeChecked();
    expect(dejar).not.toBeChecked();
    const alternativa = (cambiar.closest("label")?.textContent ?? "").replace("Cambiar por ", "");
    await guardar();
    const cambiada = alGuardar.mock.calls[0]?.[0].dias[0]?.ejercicios.map((e) => e.ejercicioId) ?? [];
    expect(cambiada).not.toContain("EJ-015");
    expect(ejercicioPorId(cambiada[0] ?? "")?.nombre).toBe(alternativa);
    expect(ejercicioPorId(cambiada[0] ?? "")?.cargaAltaPara).not.toContain("lumbar");

    fireEvent.click(dejar);
    expect(dejar).toBeChecked();
    expect(cambiar).not.toBeChecked();
    await guardar();
    expect(alGuardar.mock.calls[1]?.[0].dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-015", "EJ-025"]);
  });

  it("TST-F4-106 pausado por dolor: si se deja, dice que pasa por el desbloqueo y lo pide al guardar", async () => {
    const alGuardar = montar({ bloqueados: ["EJ-025"] });
    pegarYRevisar(unDia("EJ-025"));
    const grupo = screen.getByRole("group", { name: /Press banca con barra/ });
    expect(grupo).toHaveTextContent(/dolor/);
    expect(grupo).toHaveTextContent(MOTIVO_BLOQUEADO);
    fireEvent.click(within(grupo).getByRole("radio", { name: /^Dejar el original/ }));
    await guardar();
    expect(alGuardar.mock.calls[0]?.[0].desbloquear).toEqual(["EJ-025"]);
  });

  it("TST-F4-106 pausado por dolor sin alternativa: 'Quitarlo de la rutina' elegido; 'Dejar el original' muestra el aviso de desbloqueo", async () => {
    // Todo pausado menos la sentadilla: el press banca no tiene alternativa.
    const alGuardar = montar({ bloqueados: BIBLIOTECA.filter((e) => e.id !== "EJ-001").map((e) => e.id) });
    pegarYRevisar(unDia("EJ-025", "EJ-001"));
    const grupo = screen.getByRole("group", { name: /Press banca con barra/ });
    expect(grupo).toHaveTextContent(/No hay una alternativa/);
    expect(within(grupo).queryByRole("radio", { name: /^Cambiar por/ })).toBeNull();
    const quitar = within(grupo).getByRole("radio", { name: /^Quitarlo de la rutina/ });
    const dejar = within(grupo).getByRole("radio", { name: /^Dejar el original/ });
    expect(quitar).toBeChecked();
    expect(dejar).not.toBeChecked();
    await guardar();
    expect(alGuardar.mock.calls[0]?.[0]).toMatchObject({ desbloquear: [] });
    expect(alGuardar.mock.calls[0]?.[0].dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-001"]);

    fireEvent.click(dejar);
    expect(dejar).toBeChecked();
    expect(quitar).not.toBeChecked();
    expect(grupo).toHaveTextContent(MOTIVO_BLOQUEADO);
    await guardar();
    expect(alGuardar.mock.calls[1]?.[0].desbloquear).toEqual(["EJ-025"]);
    expect(alGuardar.mock.calls[1]?.[0].dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-025", "EJ-001"]);
  });

  it("TST-F4-107 si quitar el pausado deja el día vacío, dice cuál y no deja guardar hasta que se elige dejarlo", () => {
    const alGuardar = montar({ bloqueados: BIBLIOTECA.filter((e) => e.id !== "EJ-001").map((e) => e.id) });
    pegarYRevisar(unDia("EJ-025"));
    expect(screen.getByRole("alert")).toHaveTextContent(/Día 1 quedó sin ejercicios/);
    expect(screen.getByRole("button", { name: "Guardar rutina" })).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: /^Dejar el original/ }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("button", { name: "Guardar rutina" })).toBeEnabled();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("TST-F4-104 un doble toque en 'Guardar rutina' guarda una sola vez", async () => {
    let terminar: () => void = () => undefined;
    const alGuardar = vi.fn(
      (_r: RutinaParaGuardar) =>
        new Promise<void>((ok) => {
          terminar = ok;
        }),
    );
    render(
      <Router hook={memoryLocation({ path: "/plan/rutinas/importar" }).hook}>
        <ImportarRutina perfil={GIMNASIO} bloqueados={[]} nombresExistentes={[]} alGuardar={alGuardar} />
      </Router>,
    );
    pegarYRevisar(rutinaATexto(TORSO_Y_PIERNA));
    const boton = screen.getByRole("button", { name: "Guardar rutina" });
    // Los dos toques entran antes de que React vuelva a pintar el botón deshabilitado.
    act(() => {
      boton.click();
      boton.click();
    });
    await act(async () => {
      terminar();
    });
    expect(alGuardar).toHaveBeenCalledTimes(1);
  });

  it("TST-F4-107 nombra los ejercicios que quedan afuera, dice qué día quedó vacío y no deja guardar", () => {
    const alGuardar = montar();
    pegarYRevisar(
      "ArgFit · rutina v1\nMía\nDía 1 · Raros\n- Remo en mi máquina · 3 × 8-12 · 60 s [propio]\n- Inventado · 3 × 8-12 · 60 s [EJ-999]\nDía 2 · Bien\n- Press banca con barra · 3 × 8-12 · 60 s [EJ-025]\n",
    );
    const nota = screen.getByRole("note");
    expect(nota).toHaveTextContent("Remo en mi máquina");
    expect(nota).toHaveTextContent("Inventado");
    expect(screen.getByRole("alert")).toHaveTextContent(/Raros quedó sin ejercicios/);
    expect(screen.getByRole("button", { name: "Guardar rutina" })).toBeDisabled();
    expect(alGuardar).not.toHaveBeenCalled();
  });
});

describe("la ruta de importar con la base (REQ-F4-31)", () => {
  const perfil: Perfil = {
    id: "yo",
    avisoAceptado: { version: AVISO_VERSION, fecha: 1 },
    mayorDeEdad: true,
    objetivo: "fuerza",
    experiencia: "intermedio",
    lugar: "gimnasio",
    equipo: [],
    diasPorSemana: 3,
    minutosPorSesion: 60,
    trabajoSentado: false,
    zonasSensibles: ["ninguna"],
    condiciones: ["ninguna"],
    horaEntrenamiento: "",
    sexo: "hombre",
    unidades: "kg",
  };
  const estado: EstadoInicio = { aviso: null, perfil, aptitudes: [], respondidas: [], recomendacionVista: null };
  let base: BaseDePrueba | null = null;
  afterEach(async () => {
    if (base !== null) await cerrarBaseDePrueba(base);
    base = null;
  });

  async function conPlanActivo(b: BaseDePrueba) {
    const dias = [{ nombre: "A", ejercicios: [ej("EJ-001"), ej("EJ-039")] }];
    await guardarRutina(b.db, b.generacion, {
      rutina: { id: "r-activa", nombre: "Torso y pierna", origen: "propia" },
      versionId: "v-activa",
      planId: "p-activa",
      dias,
      diasSemana: diasPropuestos(1),
      ahora: 1_000,
    });
  }

  function montarRuta(b: BaseDePrueba) {
    const ubicacion = memoryLocation({ path: "/plan/rutinas/importar", record: true });
    render(
      <Router hook={ubicacion.hook}>
        <ImportarRutinaRuta base={b} estado={estado} />
      </Router>,
    );
    return ubicacion;
  }

  it("TST-F4-104 la rutina importada queda en Mis rutinas con los mismos días y el plan activo sigue siendo el de antes", async () => {
    base = await abrirBaseDePrueba();
    await conPlanActivo(base);
    const antes = await leerRutinaVigente(base.db);
    const ubicacion = montarRuta(base);
    await screen.findByLabelText("Texto de la rutina");
    pegarYRevisar(rutinaATexto(TORSO_Y_PIERNA));
    await guardar();
    await waitFor(() => expect(ubicacion.history?.at(-1)).toBe("/plan/rutinas"));
    const guardadas = await leerRutinasPropias(base.db);
    const nueva = guardadas.find((g) => g.rutina.id !== "r-activa");
    // Ya había una "Torso y pierna": la importada suma " (importada)".
    expect(nueva?.rutina.nombre).toBe("Torso y pierna (importada)");
    expect(nueva?.version.dias).toEqual(TORSO_Y_PIERNA.dias);
    expect(nueva?.activa).toBe(false);
    const despues = await leerRutinaVigente(base.db);
    expect(despues?.plan).toEqual(antes?.plan);
    expect(despues?.rutina.id).toBe("r-activa");
  });

  it("TST-F4-104 sin ningún plan todavía, la importada tampoco se vuelve el plan activo", async () => {
    const b = await abrirBaseDePrueba();
    base = b;
    montarRuta(b);
    await screen.findByLabelText("Texto de la rutina");
    pegarYRevisar(rutinaATexto(TORSO_Y_PIERNA));
    await guardar();
    await waitFor(async () => expect(await leerRutinasPropias(b.db)).toHaveLength(1));
    expect(await b.db.plan.count()).toBe(0);
  });

  it("TST-F4-106 si el guardado falla no queda escrito nada: ni la rutina ni el desbloqueo", async () => {
    const b = await abrirBaseDePrueba();
    base = b;
    await b.db.bloqueos.put({ id: "b1", ejercicioId: "EJ-025", fecha: 500 });
    montarRuta(b);
    await screen.findByLabelText("Texto de la rutina");
    pegarYRevisar(unDia("EJ-025", "EJ-001"));
    const grupo = await screen.findByRole("group", { name: /Press banca con barra/ });
    fireEvent.click(within(grupo).getByRole("radio", { name: /^Dejar el original/ }));
    // Mientras se revisaba, otra pestaña pausó la sentadilla: el guardado se rechaza después del desbloqueo.
    await b.db.bloqueos.put({ id: "b2", ejercicioId: "EJ-001", fecha: 600 });
    await guardar();
    expect(await screen.findByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(await leerRutinasPropias(b.db)).toHaveLength(0);
    expect(await b.db.versionesRutina.count()).toBe(0);
    expect(await b.db.confirmaciones.count()).toBe(0);
    expect((await leerBloqueados(b.db)).sort()).toEqual(["EJ-001", "EJ-025"]);
  });

  it("TST-F4-106 guardarRutina con desbloqueos: los escribe con la rutina, o ninguno si la rutina no entra", async () => {
    const b = await abrirBaseDePrueba();
    base = b;
    await b.db.bloqueos.bulkPut([
      { id: "b1", ejercicioId: "EJ-025", fecha: 500 },
      { id: "b2", ejercicioId: "EJ-001", fecha: 500 },
    ]);
    const entrada = (dias: DiaRutina[]) => ({
      rutina: { id: "r-imp", nombre: "Pegada", origen: "propia" as const },
      versionId: "v-imp",
      planId: "p-imp",
      dias,
      diasSemana: diasPropuestos(1),
      ahora: 1_000,
      activar: false,
      desbloquear: ["EJ-025"],
    });
    await expect(
      guardarRutina(b.db, b.generacion, entrada([{ nombre: "D", ejercicios: [ej("EJ-025"), ej("EJ-001")] }])),
    ).rejects.toThrow("ARGFIT-F4-BLOQUEADO");
    expect(await b.db.confirmaciones.count()).toBe(0);
    expect(await b.db.rutinas.count()).toBe(0);
    await guardarRutina(b.db, b.generacion, entrada([{ nombre: "D", ejercicios: [ej("EJ-025")] }]));
    expect(await leerBloqueados(b.db)).toEqual(["EJ-001"]);
    // El mismo formato que `desbloquearEjercicio`: id determinista, sin zona, con la hora del guardado.
    expect(await b.db.confirmaciones.toArray()).toEqual([
      {
        id: `${CONFIRMACION_DESBLOQUEO}:EJ-025`,
        tipo: CONFIRMACION_DESBLOQUEO,
        ejercicioId: "EJ-025",
        zona: null,
        fecha: 1_000,
      },
    ]);
  });

  it("TST-F4-106 dejar un ejercicio pausado por dolor lo desbloquea, como en el creador, y la rutina se guarda", async () => {
    const b = await abrirBaseDePrueba();
    base = b;
    await b.db.bloqueos.put({ id: "b1", ejercicioId: "EJ-025", fecha: 500 });
    expect(await leerBloqueados(b.db)).toEqual(["EJ-025"]);
    montarRuta(b);
    await screen.findByLabelText("Texto de la rutina");
    pegarYRevisar(unDia("EJ-025", "EJ-001"));
    const grupo = await screen.findByRole("group", { name: /Press banca con barra/ });
    fireEvent.click(within(grupo).getByRole("radio", { name: /^Dejar el original/ }));
    await guardar();
    await waitFor(async () => expect(await leerRutinasPropias(b.db)).toHaveLength(1));
    expect(await leerBloqueados(b.db)).toEqual([]);
    const [guardada] = await leerRutinasPropias(b.db);
    expect(guardada?.version.dias[0]?.ejercicios.map((e) => e.ejercicioId)).toEqual(["EJ-025", "EJ-001"]);
  });
});
