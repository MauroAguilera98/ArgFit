// REQ-F9-01 · REQ-F9-02 · TST-F9-001 · TST-F9-002 · TST-F9-003 · TST-F9-004 · TST-F9-005 · TST-F9-006 · TASK-D2-04
// @vitest-environment jsdom
// Pantalla Mis datos: exportar e importar desde la pantalla. Las reglas del archivo se prueban en
// `data/exportar-importar.test.ts`; acá solo lo que muestra y pide la pantalla (DES-D1-02).
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LIMITE_ARCHIVO_BYTES, prepararImportacion } from "../../data/importar";
import type { ArchivoDatos } from "../../data/migraciones";
import { MisDatos, type ServiciosDatos } from "./MisDatos";

const crudos = import.meta.glob("../../data/migraciones/fixtures/e1.json", {
  query: "?raw",
  import: "default",
  eager: true,
});
const FIXTURE = Object.values(crudos)[0] as string;
const clonar = (): ArchivoDatos => structuredClone(JSON.parse(FIXTURE) as ArchivoDatos);
const AHORA = new Date(2026, 11, 2, 15, 30).getTime();

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("pantalla Mis datos (DES-D2-04)", () => {
  const servicios = (o: Partial<ServiciosDatos> = {}): ServiciosDatos => ({
    exportar: vi.fn().mockResolvedValue("hecha"),
    preparar: prepararImportacion,
    importar: vi.fn().mockResolvedValue(undefined),
    borrar: vi.fn().mockResolvedValue(undefined),
    ...o,
  });
  const montar = (s: ServiciosDatos, extra: { hayEnCurso?: boolean } = {}) => {
    const alTerminar = vi.fn();
    render(createElement(MisDatos, { persistencia: true, servicios: s, alTerminar, ...extra }));
    return alTerminar;
  };
  const elegir = (texto: string) => {
    const entrada = screen.getByLabelText("Importar un archivo de ArgFit");
    fireEvent.change(entrada, { target: { files: [new File([texto], "datos.json", { type: "application/json" })] } });
  };

  it("TST-F9-001 desde Mis datos exportar son 2 toques (con el del menú, 3): el botón y 'Exportar' del aviso de datos de salud", async () => {
    const s = servicios();
    montar(s);
    fireEvent.click(screen.getByRole("button", { name: "Exportar mis datos" }));
    expect(screen.getByRole("alertdialog")).toHaveTextContent(/datos de salud/);
    expect(s.exportar).not.toHaveBeenCalled(); // el archivo no se arma hasta aceptar el aviso
    fireEvent.click(screen.getByRole("button", { name: "Exportar" }));
    await vi.waitFor(() => expect(s.exportar).toHaveBeenCalledTimes(1));
  });

  it("TST-F9-002 al cancelar en el aviso de datos de salud no se genera ningún archivo", () => {
    const s = servicios();
    montar(s);
    fireEvent.click(screen.getByRole("button", { name: "Exportar mis datos" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(s.exportar).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("TST-F9-004 un archivo cortado a la mitad muestra 'incompleto' y no ofrece reemplazar", async () => {
    const s = servicios();
    montar(s);
    elegir(FIXTURE.slice(0, FIXTURE.length / 2));
    expect(await screen.findByRole("alert")).toHaveTextContent(/incompleto/);
    expect(screen.queryByRole("button", { name: "Reemplazar mis datos" })).toBeNull();
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-005 un archivo de una versión más nueva dice que hay que actualizar la app", async () => {
    const s = servicios();
    montar(s);
    elegir(JSON.stringify({ ...clonar(), esquema: 9 }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/versión más nueva/);
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-004 un archivo de más de 10 MB se descarta sin leerlo y dice que es demasiado grande", async () => {
    const s = servicios();
    montar(s);
    const grande = new File(["{}"], "datos.json", { type: "application/json" });
    Object.defineProperty(grande, "size", { value: LIMITE_ARCHIVO_BYTES + 1 });
    const leer = vi.spyOn(grande, "text");
    fireEvent.change(screen.getByLabelText("Importar un archivo de ArgFit"), { target: { files: [grande] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/demasiado grande/);
    expect(leer).not.toHaveBeenCalled();
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-004 un dato de fecha futura se rechaza con un mensaje que lo dice, sin el valor", async () => {
    const s = servicios({ preparar: (t) => prepararImportacion(t, { ahora: AHORA }) });
    montar(s);
    const a = clonar();
    (a.datos.tests as { fecha: number }[]).forEach((t) => {
      t.fecha = AHORA + 5 * 86_400_000;
    });
    elegir(JSON.stringify(a));
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(/fecha futura/);
    expect(alerta).not.toHaveTextContent(String(AHORA + 5 * 86_400_000));
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-004 un dato fuera de rango dice en qué tabla y campo, sin el valor", async () => {
    const a = clonar();
    (a.datos.series?.[0] as { dolor: number }).dolor = 11;
    montar(servicios());
    elegir(JSON.stringify(a));
    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent(/series/);
    expect(aviso).toHaveTextContent(/dolor/);
    expect(aviso.textContent).not.toMatch(/\b11\b/);
  });

  it("TST-F9-003 un archivo válido pide confirmar que reemplaza todo, avisa de la sesión en curso, y cancelar no importa", async () => {
    const s = servicios();
    montar(s, { hayEnCurso: true });
    elegir(FIXTURE);
    const dialogo = await screen.findByRole("alertdialog");
    expect(dialogo).toHaveTextContent(/reemplaza todos tus datos/);
    expect(dialogo).toHaveTextContent(/sesión en curso/);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(s.importar).not.toHaveBeenCalled();
  });

  it("TST-F9-003 al confirmar se importa una sola vez aunque se toque varias veces, y la app se recarga", async () => {
    const s = servicios();
    const alTerminar = montar(s);
    elegir(FIXTURE);
    const boton = await screen.findByRole("button", { name: "Reemplazar mis datos" });
    for (let i = 0; i < 3; i++) fireEvent.click(boton);
    await vi.waitFor(() => expect(alTerminar).toHaveBeenCalledTimes(1));
    expect(s.importar).toHaveBeenCalledTimes(1);
  });

  it("TST-F9-006 si el reemplazo falla, lo dice, no recarga y los datos siguen como estaban", async () => {
    const s = servicios({ importar: vi.fn().mockRejectedValue(new Error("falla")) });
    const alTerminar = montar(s);
    elegir(FIXTURE);
    fireEvent.click(await screen.findByRole("button", { name: "Reemplazar mis datos" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/No cambiamos tus datos/);
    expect(alTerminar).not.toHaveBeenCalled();
  });
});
