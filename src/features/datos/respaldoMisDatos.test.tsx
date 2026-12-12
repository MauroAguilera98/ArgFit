// REQ-F9-14 · TST-F9-047 · TST-F9-048 · TST-F9-050 · TST-F9-051 · TASK-D2-08
// @vitest-environment jsdom
// Mis datos y el respaldo importable (REQ-F9-14): el aviso cuando el archivo exportado pasa el tope de la importación y
// el motivo de una importación rechazada en palabras de la persona, con el código para soporte aparte.
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorImportacion, LIMITE_ARCHIVO_BYTES } from "../../data/importar";
import { NOMBRES_TABLAS } from "../../domain/tipos";
import { codigoDeSoporte, MisDatos, mensajeDeImportacion, type ServiciosDatos } from "./MisDatos";

afterEach(cleanup);

const NOMBRE = "argfit-datos-e2-2026-12-12.json";

const servicios = (o: Partial<ServiciosDatos> = {}): ServiciosDatos => ({
  exportar: vi.fn(async () => ({ estado: "hecha" as const, nombre: NOMBRE, bytes: 1_500_000 })),
  preparar: vi.fn(() => {
    throw new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "ajustesEjercicio", id: "EJ-020", campo: "cargaMinima" });
  }),
  importar: vi.fn(async () => {}),
  borrar: vi.fn(async () => {}),
  ...o,
});

const montar = (s: ServiciosDatos) => render(<MisDatos persistencia={true} servicios={s} alTerminar={vi.fn()} />);

async function exportar() {
  fireEvent.click(screen.getByRole("button", { name: "Exportar mis datos" }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Exportar" }));
  });
}

describe("aviso del archivo exportado que pasa el tope (REQ-F9-14)", () => {
  it("TST-F9-047 si el archivo exportado pesa más de 50 MB, la confirmación avisa que no se va a poder importar", async () => {
    montar(
      servicios({
        exportar: vi.fn(async () => ({ estado: "hecha" as const, nombre: NOMBRE, bytes: LIMITE_ARCHIVO_BYTES + 1 })),
      }),
    );
    await exportar();
    const tarjeta = await screen.findByRole("status");
    expect(tarjeta).toHaveTextContent("Datos exportados");
    expect(tarjeta).toHaveTextContent(/pesa más de 50 MB, lo máximo que ArgFit puede importar/);
  });

  it("TST-F9-048 con un archivo de 50 MB o menos, o sin saber cuánto pesa, la confirmación no avisa nada del tamaño", async () => {
    montar(
      servicios({
        exportar: vi.fn(async () => ({ estado: "hecha" as const, nombre: NOMBRE, bytes: LIMITE_ARCHIVO_BYTES })),
      }),
    );
    await exportar();
    expect(await screen.findByRole("status")).not.toHaveTextContent(/MB/);
    cleanup();
    montar(servicios({ exportar: vi.fn(async () => ({ estado: "hecha" as const, nombre: NOMBRE })) }));
    await exportar();
    expect(await screen.findByRole("status")).not.toHaveTextContent(/MB/);
  });
});

/** Lo que lee la persona: el mensaje sin el código para soporte del final. */
const prosa = (texto: string) => texto.slice(0, texto.indexOf("Código para soporte")).replaceAll("ArgFit", "");

describe("motivo de la importación rechazada en palabras (REQ-F9-14)", () => {
  it("TST-F9-050 un peso más liviano fuera de rango se dice en palabras, con el código para soporte al final", async () => {
    montar(servicios());
    fireEvent.change(screen.getByLabelText("Importar un archivo de ArgFit"), {
      target: { files: [new File(["{}"], "datos.json", { type: "application/json" })] },
    });
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(
      "El archivo no se puede importar. El peso más liviano de un ejercicio tiene un valor que ArgFit no guarda. No cambiamos tus datos.",
    );
    expect(alerta).toHaveTextContent("Código para soporte: ARGFIT-D2-RANGO (ajustesEjercicio.cargaMinima).");
  });

  it("TST-F9-051 ningún motivo muestra nombres internos de tablas o campos fuera del código para soporte", () => {
    const internos = /[a-z][A-Z]|"/; // camelCase (ajustesEjercicio, cargaMinima, fotoPlan…) o comillas
    const codigos = [
      "ARGFIT-D2-RANGO",
      "ARGFIT-D2-FORMA",
      "ARGFIT-D2-DUPLICADO",
      "ARGFIT-D2-REFERENCIA",
      "ARGFIT-D2-EN-CURSO",
      "ARGFIT-D2-MIGRACION-ARCHIVO",
    ] as const;
    const campos = [undefined, "cargaMinima", "fotoPlan", "chequeoZonas", "zonaDolor", "descansoSeg", "otroCampo"];
    for (const codigo of codigos)
      for (const tabla of [...NOMBRES_TABLAS, "tablaRara"])
        for (const campo of campos) {
          const e = new ErrorImportacion(codigo, { tabla, id: "x", campo });
          const texto = mensajeDeImportacion(e);
          expect(prosa(texto), `${codigo} ${tabla} ${campo}`).not.toMatch(internos);
          expect(texto).toContain("No cambiamos tus datos.");
          expect(texto).toContain(`Código para soporte: ${codigoDeSoporte(e)}.`);
        }
    // Los que ya se decían en palabras siguen igual; el tamaño, con el tope nuevo.
    expect(mensajeDeImportacion(new ErrorImportacion("ARGFIT-D2-TAMANO"))).toContain("más de 50 MB");
    expect(mensajeDeImportacion(new ErrorImportacion("ARGFIT-D2-TAMANO"))).not.toContain("10 MB");
  });
});
