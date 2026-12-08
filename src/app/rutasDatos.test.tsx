// REQ-F1-10 · TST-F1-071 · TASK-D4-47 · REQ-F9-05 · TST-F9-037 · TST-F9-038 · TASK-D4-53 · DES-D4-36
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { AvisosDeDatos } from "./rutas";
import { MisDatosRuta } from "./rutasDatos";
import { EvolucionRuta, SemanaRuta } from "./rutasProgreso";

let base: BaseDePrueba;
beforeEach(async () => {
  base = await abrirBaseDePrueba();
});
afterEach(async () => {
  cleanup();
  await cerrarBaseDePrueba(base);
});

describe("Mis datos sin salidas repetidas al pie (REQ-F1-10)", () => {
  it("TST-F1-071 Mis datos no termina con 'Volver al inicio': la barra de pestañas ya lleva al plan", async () => {
    render(<MisDatosRuta base={base} />);
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Volver al inicio" })).toBeNull();
  });
});

describe("un solo aviso de exportar (REQ-F9-05, DES-D4-36)", () => {
  const DIA = 86_400_000;
  const sinGarantia = () => base.db.meta.put({ clave: "persistencia", valor: { concedida: false, avisoVisto: false } });
  const conGarantia = () => base.db.meta.put({ clave: "persistencia", valor: { concedida: true, avisoVisto: false } });
  const exportoHace = (dias: number) =>
    base.db.meta.put({ clave: "ultimaExportacion", valor: Date.now() - dias * DIA });

  it("TST-F9-037 con los dos avisos a la vez se ve 1 solo, con 'Exportar mis datos' y 'Descartar'; descartar apaga los dos", async () => {
    await sinGarantia();
    await exportoHace(31);
    render(<AvisosDeDatos base={base} />);
    expect(
      await screen.findByText(
        "Hace tiempo que no exportás tus datos, y tu navegador puede borrarlos por su cuenta. Exportá una copia para no perderlos.",
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Exportar mis datos" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Exportar ahora" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Entendido" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
    // El recordatorio no vuelve por 7 días y el aviso del almacenamiento queda visto.
    const hasta = (await base.db.meta.get("recordatorioExportarHasta"))?.valor as number;
    expect(hasta - Date.now()).toBeGreaterThan(6 * DIA);
    expect((await base.db.meta.get("persistencia"))?.valor).toEqual({ concedida: false, avisoVisto: true });
  });

  it("TST-F9-038 si solo corresponde el recordatorio, o solo el del almacenamiento, se ve ese aviso solo con su texto de siempre", async () => {
    await conGarantia();
    await exportoHace(31);
    const { unmount } = render(<AvisosDeDatos base={base} />);
    expect(await screen.findByText(/^Hace tiempo que no exportás tus datos\. Una copia te cuida/)).toBeInTheDocument();
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Exportar ahora" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Descartar" })).toBeInTheDocument();
    unmount();
    await base.db.meta.delete("ultimaExportacion");
    await sinGarantia();
    render(<AvisosDeDatos base={base} />);
    expect(
      await screen.findByText(/^Tu navegador puede borrar los datos de ArgFit por su cuenta\./),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Exportar mis datos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entendido" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Descartar" })).toBeNull();
  });
});

describe("cada cosa en su pantalla (REQ-F8-10, DES-D4-36)", () => {
  it("TST-F8-024 'Pausas y descarga' no muestra la semana, la racha ni las semanas anteriores y sigue con la descarga, y Evolución sí trae 'Tu semana'", async () => {
    const { unmount } = render(<SemanaRuta base={base} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Pausas y descarga" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tu semana" })).toBeNull();
    expect(screen.queryByText("Racha")).toBeNull();
    expect(screen.queryByText("Semanas anteriores")).toBeNull();
    expect(screen.getByRole("region", { name: /descarga/i })).toBeInTheDocument();
    unmount();
    render(<EvolucionRuta base={base} />);
    expect(await screen.findByRole("heading", { level: 1, name: "Tu evolución" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Tu semana" })).toBeInTheDocument();
    expect(screen.getByText("Racha")).toBeInTheDocument();
  });
});
