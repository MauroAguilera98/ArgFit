// REQ-F9-15 · TST-F9-067 · TST-F9-069 · TST-F9-072 · TST-F9-073 · TST-F9-074 · TASK-D2-10
// Datos mínimos (D146): la edad exacta y el motivo de pausa como texto libre no se guardan en ninguna tabla, no viajan en
// la exportación y no entran al importar. Los respaldos de antes se convierten igual que la migración 3.
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { AVISO_VERSION } from "../catalogo/aviso";
import { semanaDe } from "../domain/tiempo";
import { MOTIVOS_PAUSA } from "../domain/tipos";
import type { CanalLike } from "./candado";
import { type ArgFitDb, crearDb, leerGeneracion } from "./db";
import { exportarDatos } from "./exportar";
import { ErrorImportacion, importarDatos, prepararImportacion } from "./importar";
import { aceptarAviso, guardarMayorDeEdad } from "./inicio";
import type { ArchivoDatos } from "./migraciones";
import { guardarPausa } from "./progreso";

const crudos = import.meta.glob("./migraciones/fixtures/e*.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const fixture = (n: number): ArchivoDatos => {
  const texto = crudos[`./migraciones/fixtures/e${n}.json`];
  if (texto === undefined) throw new Error(`falta el fixture e${n}.json`);
  return JSON.parse(texto) as ArchivoDatos;
};

/** La primera fila de una tabla del archivo, para leerla o cambiarla en el test. */
const primera = (a: ArchivoDatos, tabla: "perfil" | "pausas"): Record<string, unknown> => {
  const fila = a.datos[tabla]?.[0];
  if (fila === undefined) throw new Error(`el archivo no tiene ${tabla}`);
  return fila as Record<string, unknown>;
};

/** Un día de la semana siguiente al último hecho de los fixtures (2026-11-30): la importación no los ve del futuro. */
const AHORA = new Date(2026, 11, 2, 15, 30).getTime();

const bases: ArgFitDb[] = [];
const nuevaBase = async (): Promise<ArgFitDb> => {
  const b = crearDb(`argfit-minimos-${crypto.randomUUID()}`);
  await b.open();
  bases.push(b);
  return b;
};
afterEach(async () => {
  for (const b of bases.splice(0)) {
    b.close();
    await b.delete();
  }
});

const entorno = () => ({
  canal: (): CanalLike => ({ enviar: () => undefined, alRecibir: () => undefined, cerrar: () => undefined }),
});

async function importar(db: ArgFitDb, texto: string): Promise<void> {
  await importarDatos(db, await leerGeneracion(db), prepararImportacion(texto, { ahora: AHORA }), AHORA, entorno());
}

/** Todas las tablas de la base, como texto: para buscar un dato en cualquier fila. */
async function todoComoTexto(db: ArgFitDb): Promise<string> {
  const r: Record<string, unknown[]> = {};
  for (const t of db.tables) r[t.name] = await t.toArray();
  return JSON.stringify(r);
}

/** El archivo que exporta la app, ya parseado, y su texto. */
async function exportar(db: ArgFitDb): Promise<{ texto: string; archivo: ArchivoDatos }> {
  let texto = "";
  await exportarDatos(db, await leerGeneracion(db), AHORA, async (a) => {
    texto = a.texto;
    return "hecha";
  });
  return { texto, archivo: JSON.parse(texto) as ArchivoDatos };
}

/** El error de la importación, o null si entró. */
function errorAlPreparar(texto: string): ErrorImportacion | null {
  try {
    prepararImportacion(texto, { ahora: AHORA });
    return null;
  } catch (e) {
    return e as ErrorImportacion;
  }
}

describe("la edad exacta no se guarda (D146, REQ-F9-15)", () => {
  it("TST-F9-067 con una edad de 18 a 100 se guarda solo la marca de mayor de edad; el número no está en ninguna tabla ni en el archivo", async () => {
    const db = await nuevaBase();
    await aceptarAviso(db, 0, AVISO_VERSION, AHORA);
    await guardarMayorDeEdad(db, 0, 47, AHORA);
    const perfil = await db.perfil.get("yo");
    expect(perfil?.mayorDeEdad).toBe(true);
    expect(perfil).not.toHaveProperty("edad");
    expect(await todoComoTexto(db)).not.toMatch(/"edad"|\b47\b/);
    const { texto, archivo } = await exportar(db);
    expect(texto).not.toMatch(/"edad"|\b47\b/);
    expect(primera(archivo, "perfil").mayorDeEdad).toBe(true);
  });

  it("TST-F9-067 confirmar la edad sobre un perfil que todavía tuviera el número lo saca y deja solo la marca", async () => {
    const db = await nuevaBase();
    await aceptarAviso(db, 0, AVISO_VERSION, AHORA);
    await guardarMayorDeEdad(db, 0, 30, AHORA);
    const perfil = await db.perfil.get("yo");
    await db.perfil.put({ ...(perfil as object), edad: 52 } as never); // una fila vieja, fuera del tipo
    await guardarMayorDeEdad(db, 0, 33, AHORA);
    expect(await db.perfil.get("yo")).not.toHaveProperty("edad");
    expect(await todoComoTexto(db)).not.toMatch(/\b(52|33)\b/);
  });

  it("TST-F9-068 con 17, 0, 101, 25,5 o sin número no se guarda nada; con un perfil ya creado, la marca sigue igual", async () => {
    const db = await nuevaBase();
    await aceptarAviso(db, 0, AVISO_VERSION, AHORA);
    for (const edad of [17, 0, 101, 25.5, Number.NaN]) {
      await expect(guardarMayorDeEdad(db, 0, edad, AHORA)).rejects.toThrow("ARGFIT-F1-EDAD");
    }
    expect(await db.perfil.count()).toBe(0);
    await guardarMayorDeEdad(db, 0, 18, AHORA);
    const antes = await db.perfil.get("yo");
    await expect(guardarMayorDeEdad(db, 0, 16, AHORA)).rejects.toThrow("ARGFIT-F1-EDAD");
    expect(await db.perfil.get("yo")).toEqual(antes);
  });
});

describe("el motivo de una pausa es una opción, nunca texto libre (D146, REQ-F8-06)", () => {
  it("TST-F9-069 con cada opción se guarda solo su código, y sin motivo queda vacío", async () => {
    const db = await nuevaBase();
    const lunes = semanaDe(AHORA);
    for (const motivo of MOTIVOS_PAUSA) {
      await guardarPausa(db, 0, { id: `pausa-${lunes}`, semanaDesde: lunes, semanaHasta: lunes, motivo }, AHORA);
      expect((await db.pausas.toArray()).map((p) => p.motivo)).toEqual([motivo]);
    }
  });

  it("TST-F9-069 un motivo que no es una de las opciones no se guarda", async () => {
    const db = await nuevaBase();
    const lunes = semanaDe(AHORA);
    for (const motivo of ["Vacaciones en la costa", "Viaje", "lesión", " otro"]) {
      const p = { id: `pausa-${lunes}`, semanaDesde: lunes, semanaHasta: lunes, motivo } as never;
      await expect(guardarPausa(db, 0, p, AHORA)).rejects.toThrow("ARGFIT-F8-MOTIVO");
    }
    expect(await db.pausas.count()).toBe(0);
  });
});

describe("importar y exportar sin la edad ni texto libre (D146, REQ-F9-15)", () => {
  it("TST-F9-072 un respaldo del esquema 2 (edad y motivo en texto) entra convertido como la migración: marca sin número y 'otro' sin el texto", async () => {
    const db = await nuevaBase();
    await importar(db, JSON.stringify(fixture(2)));
    const perfil = await db.perfil.get("yo");
    expect(perfil?.mayorDeEdad).toBe(true);
    expect(perfil).not.toHaveProperty("edad");
    expect((await db.pausas.toArray()).map((p) => p.motivo)).toEqual(["otro"]);
    const todo = await todoComoTexto(db);
    expect(todo).not.toContain('"edad"');
    expect(todo).not.toContain("Gripe");
    // El resto del perfil, como en el archivo.
    const { edad: _edad, ...resto } = primera(fixture(2), "perfil");
    expect(perfil).toEqual({ ...resto, mayorDeEdad: true });
  });

  it("TST-F9-072 un respaldo del esquema 1 también entra convertido (pasa por las migraciones 2 y 3)", async () => {
    const db = await nuevaBase();
    await importar(db, JSON.stringify(fixture(1)));
    expect((await db.perfil.get("yo"))?.mayorDeEdad).toBe(true);
    const todo = await todoComoTexto(db);
    expect(todo).not.toContain('"edad"');
    expect(todo).not.toContain("Gripe");
    expect((await db.pausas.toArray()).map((p) => p.motivo)).toEqual(["otro"]);
  });

  it("TST-F9-072 TST-F9-074 un respaldo nuevo (con la marca y el código) entra igual, y lo que se exporta vuelve a entrar sin la edad ni texto libre", async () => {
    const db = await nuevaBase();
    const e3 = fixture(3);
    await importar(db, JSON.stringify(e3));
    expect(await db.perfil.get("yo")).toEqual(e3.datos.perfil?.[0]);
    expect((await db.pausas.toArray()).map((p) => p.motivo)).toEqual(["enfermedad"]);
    const { texto, archivo } = await exportar(db);
    expect(archivo.esquema).toBe(3);
    expect(texto).not.toContain('"edad"');
    for (const p of archivo.datos.pausas as { motivo: string }[]) expect(MOTIVOS_PAUSA).toContain(p.motivo);
    const otra = await nuevaBase();
    await importar(otra, texto);
    expect(await otra.perfil.toArray()).toEqual(await db.perfil.toArray());
    expect(await otra.pausas.toArray()).toEqual(await db.pausas.toArray());
  });

  it("TST-F9-074 lo exportado después de migrar una base vieja tampoco tiene la edad ni el texto libre", async () => {
    const db = await nuevaBase();
    await importar(db, JSON.stringify(fixture(2)));
    const { texto, archivo } = await exportar(db);
    expect(texto).not.toContain('"edad"');
    expect(texto).not.toContain("Gripe");
    expect(primera(archivo, "perfil").mayorDeEdad).toBe(true);
  });

  it("TST-F9-073 un respaldo del esquema 3 con la edad, sin la marca, con la marca en falso o con un motivo libre se rechaza entero y dice qué campo", () => {
    const casos: [string, (a: ArchivoDatos) => void, string, string, string][] = [
      ["con la edad", (a) => Object.assign(primera(a, "perfil"), { edad: 30 }), "ARGFIT-D2-RANGO", "perfil", "edad"],
      ["sin la marca", (a) => delete primera(a, "perfil").mayorDeEdad, "ARGFIT-D2-FORMA", "perfil", "mayorDeEdad"],
      [
        "con la marca en falso",
        (a) => Object.assign(primera(a, "perfil"), { mayorDeEdad: false }),
        "ARGFIT-D2-FORMA",
        "perfil",
        "mayorDeEdad",
      ],
      [
        "con un motivo libre",
        (a) => Object.assign(primera(a, "pausas"), { motivo: "Me fui a la costa" }),
        "ARGFIT-D2-RANGO",
        "pausas",
        "motivo",
      ],
      [
        "con un motivo con mayúscula",
        (a) => Object.assign(primera(a, "pausas"), { motivo: "Viaje" }),
        "ARGFIT-D2-RANGO",
        "pausas",
        "motivo",
      ],
    ];
    for (const [nombre, cambiar, codigo, tabla, campo] of casos) {
      const a = fixture(3);
      cambiar(a);
      const error = errorAlPreparar(JSON.stringify(a));
      expect(error, nombre).toBeInstanceOf(ErrorImportacion);
      expect(error, nombre).toMatchObject({ codigo, tabla, campo });
      // Sin el valor del archivo.
      expect(error?.message, nombre).not.toMatch(/\b30\b|costa/);
    }
  });

  it("TST-F9-073 un respaldo del esquema 2 con una edad fuera de 18 a 100 se sigue rechazando por la edad", () => {
    for (const edad of [17, 101, 25.5]) {
      const a = fixture(2);
      primera(a, "perfil").edad = edad;
      expect(errorAlPreparar(JSON.stringify(a)), String(edad)).toMatchObject({
        codigo: "ARGFIT-D2-RANGO",
        tabla: "perfil",
        campo: "edad",
      });
    }
  });
});
