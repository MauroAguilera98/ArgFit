// REQ-F9-01 · TST-F9-078 · TASK-F9-11
// REQ-F9-14 · TST-F9-047 · TST-F9-048 · TST-F9-050 · TST-F9-051 · TST-F9-052 · TASK-D2-08
// REQ-F9-15 · TST-F9-073 · TASK-D2-10
// @vitest-environment jsdom
// Mis datos y el respaldo importable (REQ-F9-14): el aviso cuando el archivo exportado pasa el tope de la importación y
// el motivo de una importación rechazada en palabras de la persona, con el código para soporte aparte.
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorImportacion, LIMITE_ARCHIVO_BYTES } from "../../data/importar";
import { NOMBRES_TABLAS } from "../../domain/tipos";
import {
  CODIGOS_CON_DATO,
  CONCORDANCIA_DE_DATO,
  codigoDeSoporte,
  MisDatos,
  mensajeDeImportacion,
  type ServiciosDatos,
} from "./MisDatos";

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

  it("TST-F9-078 si el archivo no se podría restaurar, la confirmación avisa y pide no borrar los datos", async () => {
    const resultado = { estado: "hecha" as const, nombre: NOMBRE, bytes: 10 };
    montar(servicios({ exportar: vi.fn(async () => ({ ...resultado, restaurable: false })) }));
    await exportar();
    expect(await screen.findByRole("status")).toHaveTextContent(/no lo podría restaurar.*no borres los datos/);
    cleanup();
    montar(servicios({ exportar: vi.fn(async () => ({ ...resultado, restaurable: true })) }));
    await exportar();
    expect(await screen.findByRole("status")).not.toHaveTextContent(/restaurar/);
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

/** Género y número de cada dato que se dice en palabras, escritos a mano (no salen del código que se prueba). */
const ESPERADO: Readonly<Record<string, "ms" | "fs" | "mp" | "fp">> = {
  meta: "fs",
  perfil: "fp",
  aptitud: "ms",
  confirmaciones: "ms",
  bloqueos: "ms",
  ejerciciosPropios: "ms",
  ajustesEjercicio: "ms",
  rutinas: "fs",
  versionesRutina: "fs",
  plan: "ms",
  sesiones: "fs",
  series: "fs",
  tests: "ms",
  misionesDia: "fp",
  misiones: "fs",
  puntajesMedidos: "mp",
  pausas: "fs",
  "ajustesEjercicio.cargaMinima": "ms",
  "ajustesEjercicio.paso": "ms",
  "ejerciciosPropios.paso": "ms",
  "versionesRutina.ejercicios": "fp",
  "versionesRutina.descansoSeg": "ms",
  "sesiones.fotoPlan": "fp",
  "sesiones.chequeoZonas": "ms",
  "series.carga": "ms",
  "series.reps": "fp",
  "series.segundos": "mp",
  "series.rir": "fp",
  "series.dolor": "ms",
  "series.zonaDolor": "fs",
  "tests.pesoCorporal": "ms",
  "perfil.edad": "fs",
  "perfil.mayorDeEdad": "fs",
  "pausas.motivo": "ms",
  "perfil.avisoAceptado": "ms",
  "perfil.diasPorSemana": "mp",
  "perfil.minutosPorSesion": "mp",
  "perfil.equipo": "ms",
};

/** Cómo se dice cada problema en cada género y número, escrito a mano. */
const FORMAS: Readonly<Record<string, Readonly<Record<"ms" | "fs" | "mp" | "fp", string>>>> = {
  "ARGFIT-D2-RANGO": {
    ms: "tiene un valor que ArgFit no guarda",
    fs: "tiene un valor que ArgFit no guarda",
    mp: "tienen un valor que ArgFit no guarda",
    fp: "tienen un valor que ArgFit no guarda",
  },
  "ARGFIT-D2-FORMA": {
    ms: "está incompleto o tiene un dato de otro tipo",
    fs: "está incompleta o tiene un dato de otro tipo",
    mp: "están incompletos o tienen un dato de otro tipo",
    fp: "están incompletas o tienen un dato de otro tipo",
  },
  "ARGFIT-D2-DUPLICADO": { ms: "está repetido", fs: "está repetida", mp: "están repetidos", fp: "están repetidas" },
  "ARGFIT-D2-REFERENCIA": {
    ms: "menciona algo que no está en el archivo",
    fs: "menciona algo que no está en el archivo",
    mp: "mencionan algo que no está en el archivo",
    fp: "mencionan algo que no está en el archivo",
  },
  "ARGFIT-D2-MIGRACION-ARCHIVO": {
    ms: "no se pudo pasar a esta versión de ArgFit",
    fs: "no se pudo pasar a esta versión de ArgFit",
    mp: "no se pudieron pasar a esta versión de ArgFit",
    fp: "no se pudieron pasar a esta versión de ArgFit",
  },
  // Un código sin problema propio cae en "no reconoce", que también concuerda.
  "ARGFIT-D2-OTRO": {
    ms: "tiene un dato que ArgFit no reconoce",
    fs: "tiene un dato que ArgFit no reconoce",
    mp: "tienen un dato que ArgFit no reconoce",
    fp: "tienen un dato que ArgFit no reconoce",
  },
};

describe("el motivo concuerda en género y número con el dato (REQ-F9-14)", () => {
  it("TST-F9-052 cada dato en palabras con cada motivo dice el problema en su género y número", () => {
    // La tabla de arriba cubre todos los datos y todos los códigos: uno nuevo sin su concordancia hace fallar el test.
    expect(Object.keys(CONCORDANCIA_DE_DATO).sort()).toEqual(Object.keys(ESPERADO).sort());
    expect([...CODIGOS_CON_DATO].sort()).toEqual(
      Object.keys(FORMAS)
        .filter((c) => c !== "ARGFIT-D2-OTRO")
        .sort(),
    );
    let combinaciones = 0;
    for (const [clave, forma] of Object.entries(ESPERADO)) {
      const [tabla, campo] = clave.split(".");
      expect(CONCORDANCIA_DE_DATO[clave], clave).toEqual({ genero: forma[0], plural: forma[1] === "p" });
      for (const [codigo, formas] of Object.entries(FORMAS)) {
        const texto = mensajeDeImportacion(new ErrorImportacion(codigo as never, { tabla, id: "x", campo }));
        expect(texto, `${clave} ${codigo}`).toContain(` ${formas[forma]}. No cambiamos tus datos.`);
        for (const otra of Object.values(formas).filter((f) => f !== formas[forma]))
          expect(texto, `${clave} ${codigo}`).not.toContain(` ${otra}.`);
        combinaciones++;
      }
    }
    expect(combinaciones).toBe(Object.keys(ESPERADO).length * Object.keys(FORMAS).length);
    const de = (codigo: string, tabla: string, campo?: string) =>
      mensajeDeImportacion(new ErrorImportacion(codigo as never, { tabla, id: "x", campo }));
    expect(de("ARGFIT-D2-DUPLICADO", "sesiones")).toContain("Una sesión está repetida.");
    // D146 (TST-F9-073): la marca y el motivo de una pausa se dicen en palabras, sin el valor del archivo.
    expect(de("ARGFIT-D2-FORMA", "perfil", "mayorDeEdad")).toContain("La marca de mayor de edad de tu perfil");
    expect(de("ARGFIT-D2-RANGO", "pausas", "motivo")).toContain("El motivo de una pausa");
    expect(de("ARGFIT-D2-RANGO", "perfil", "edad")).toContain("Tu edad");
    expect(de("ARGFIT-D2-FORMA", "series")).toContain("Una serie está incompleta o tiene un dato de otro tipo.");
    expect(de("ARGFIT-D2-DUPLICADO", "misionesDia")).toContain("Las misiones de un día están repetidas.");
    expect(de("ARGFIT-D2-MIGRACION-ARCHIVO", "puntajesMedidos")).toContain(
      "Los puntajes no se pudieron pasar a esta versión de ArgFit.",
    );
  });

  it("TST-F9-052 más de una sesión en curso es un problema del archivo: se dice del archivo, no de una sesión", () => {
    const texto = mensajeDeImportacion(new ErrorImportacion("ARGFIT-D2-EN-CURSO", { tabla: "sesiones", id: "s-2" }));
    expect(texto).toBe(
      "El archivo no se puede importar. El archivo trae más de una sesión en curso. No cambiamos tus datos. Código para soporte: ARGFIT-D2-EN-CURSO (sesiones).",
    );
    expect(texto).not.toContain("Una sesión trae");
  });
});

describe("el código para soporte solo dice nombres de la app (REQ-F9-14)", () => {
  it('TST-F9-051 una tabla que no es del esquema se dice "tabla desconocida", sin el texto del archivo', () => {
    const largo = "x".repeat(100_000);
    for (const tabla of [largo, "inventada", "constructor", "__proto__", "toString"]) {
      const e = new ErrorImportacion("ARGFIT-D2-FORMA", { tabla, campo: largo });
      expect(codigoDeSoporte(e), tabla.slice(0, 20)).toBe("ARGFIT-D2-FORMA (tabla desconocida)");
      const texto = mensajeDeImportacion(e);
      expect(texto).not.toContain("xxx");
      expect(texto).toContain("Tiene un dato que ArgFit no reconoce.");
      expect(texto.length).toBeLessThan(200);
    }
    // Un campo que no es un identificador corto tampoco va; la tabla del esquema, sí.
    expect(codigoDeSoporte(new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "series", campo: largo }))).toBe(
      "ARGFIT-D2-RANGO (series)",
    );
    expect(codigoDeSoporte(new ErrorImportacion("ARGFIT-D2-RANGO", { tabla: "series", campo: "reps" }))).toBe(
      "ARGFIT-D2-RANGO (series.reps)",
    );
  });
});
