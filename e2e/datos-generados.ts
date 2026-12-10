// REQ-F5-15 · REQ-F5-16 · TST-F5-031 · TST-F5-032 · TST-F5-033 · TASK-F5-03 · REQ-F1-05 · TST-F1-046 · TASK-F1-05 · REQ-F1-18 · REQ-F1-19 · TST-F1-013 · TASK-F1-09 · TST-F1-089 · TASK-F1-12 · TST-F1-101 · TASK-F1-15
// Apoyo de los e2e de la sesión: el inicio hasta tener un plan y un generador de 1 año de datos (200 sesiones y 5.000 series,
// PAR-61 y PAR-67) que se escribe directo en IndexedDB, sin red. Los datos son inventados y no tienen nada de una persona real.
import { expect, type Locator, type Page } from "@playwright/test";
import { diaLogico } from "../src/domain/tiempo";
import type { Serie, Sesion } from "../src/domain/tipos";

/** Un miércoles al mediodía: con 3 días por semana (lunes, miércoles y viernes) hoy toca sesión. */
export const HOY = new Date(2026, 11, 2, 12, 0, 0);

const NOMBRE_BASE = "argfit";
/** Ejercicios de la rutina de hoy en las plantillas de 3 días: los mismos de los datos generados, así hay historial. */
const EJERCICIOS = ["EJ-001", "EJ-025", "EJ-039", "EJ-006", "EJ-015"] as const;

export type Opciones = { zonas?: string[] };

/** El "N de M" de la pregunta a la vista; vacío fuera del cuestionario (no espera a que aparezca). */
const pasoActual = async (page: Page) => (await page.locator(".progreso-pregunta p").allTextContents()).join();

/**
 * Toca "Continuar" o "Saltear" una sola vez y espera a que cambie la pregunta. En zonas y condiciones con "Ninguna" de
 * entrada el toque no cuenta durante ESPERA_ENTRE_PREGUNTAS_MS desde que se ven, ni mientras llega lo recién guardado
 * (DES-F1-08): el botón lo marca con `data-espera` y se espera a que lo quite. Sin reintentos: cada toque es un clic.
 */
export async function avanzar(page: Page, boton: Locator): Promise<void> {
  const antes = await pasoActual(page);
  await expect(boton).not.toHaveAttribute("data-espera", "true");
  await boton.click();
  await expect.poll(() => pasoActual(page)).not.toBe(antes);
}

/** Acepta el aviso, completa el perfil (fuerza, intermedio, gimnasio, 3 días) y elige el primer plan. */
export async function llegarAlPlan(page: Page, { zonas = [] }: Opciones = {}): Promise<void> {
  await page.clock.install({ time: HOY });
  await page.goto("/");
  await page.getByRole("button", { name: "Acepto" }).click();
  await page.getByLabel("Tu edad").fill("30");
  await page.getByRole("button", { name: "Seguir" }).click();
  // TASK-F1-15: el sexo va antes de la aptitud; con "Prefiero no decirlo" la aptitud tiene las 7 preguntas.
  await page.getByLabel(/^Prefiero no decirlo/).check();
  await avanzar(page, page.getByRole("button", { name: "Continuar" }));
  for (let i = 1; i <= 7; i++) {
    await page
      .getByRole("group", { name: new RegExp(`^${i}\\. `) })
      .getByLabel("No", { exact: true })
      .check();
  }
  await page.getByRole("button", { name: "Seguir" }).click();
  // DES-D4-16: cada pregunta se elige con una tarjeta y se guarda con "Continuar".
  const continuar = () => avanzar(page, page.getByRole("button", { name: "Continuar" }));
  const elegir = async (nombre: string | RegExp) => {
    await page.getByLabel(nombre, { exact: true }).check();
    await continuar();
  };
  for (const nombre of [/^Fuerza/, /^Intermedio/, "Gimnasio", "3"]) await elegir(nombre);
  // D115: el horario es opcional.
  await avanzar(page, page.getByRole("button", { name: "Saltear" }));
  for (const nombre of ["45 minutos", "No"]) await elegir(nombre);
  // D129: "Ninguna" viene marcada; marcar una zona la desmarca sola.
  for (const zona of zonas) await page.getByLabel(new RegExp(`^${zona}$`, "i")).check();
  await expect(page.getByLabel("Ninguna", { exact: true })).toBeChecked({ checked: zonas.length === 0 });
  await continuar();
  // D114: condiciones con respuesta explícita ("Ninguna" también está en zonas: se espera la pregunta); viene marcada.
  await expect(page.getByRole("heading", { name: /alguna de estas condiciones/i })).toBeVisible();
  await expect(page.getByLabel("Ninguna", { exact: true })).toBeChecked();
  await continuar();
  // Las unidades arrancan en kg.
  await continuar();
  await page.getByRole("button", { name: "Confirmar y ver mi plan" }).click();
  await expect(page.getByRole("heading", { name: "Tu plan" })).toBeVisible();
  await page.getByRole("button", { name: "Usar este plan" }).click();
  await expect(page.getByRole("heading", { name: /Sesión de hoy/ })).toBeVisible();
}

/** Sesiones de fuerza de 1 año hacia atrás desde ayer: 200 sesiones de 25 series (5 ejercicios × 5), con cargas que suben. */
export function generarAnio(ahora: Date = HOY): { sesiones: Sesion[]; series: Serie[] } {
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  for (let n = 0; n < 200; n++) {
    // Cada 1,8 días hacia atrás: 200 sesiones en 360 días.
    const dias = 1 + Math.floor(n * 1.8);
    const inicio = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - dias, 18, 0, 0).getTime();
    const id = `ses-gen-${String(n).padStart(3, "0")}`;
    const dia = diaLogico(inicio);
    sesiones.push({
      id,
      tipo: "fuerza",
      diaLogico: dia,
      inicio,
      fin: inicio + 3_600_000,
      creadaEn: inicio,
      estado: "completa",
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: EJERCICIOS.map((ejercicioId) => ({ ejercicioId, series: 5, repsMin: 6, repsMax: 10 })),
      marcasHecho: [],
      chequeoZonas: [],
      cerradaSola: false,
      cargadaDespues: false,
    });
    EJERCICIOS.forEach((ejercicioId, posicion) => {
      for (let numero = 1; numero <= 5; numero++) {
        // 40 kg al principio del año y 2,5 kg más cada 20 sesiones: números enteros, en centésimas de kg.
        const carga = 4000 + Math.floor((199 - n) / 20) * 250;
        series.push({
          id: `${id}:${posicion}:${ejercicioId}:${numero}`,
          sesionId: id,
          ejercicioId,
          diaLogico: dia,
          carga,
          cargaIngresada: carga / 100,
          unidad: "kg",
          reps: 8,
          segundos: null,
          rir: 2,
          calentamiento: false,
          dolor: 0,
          punzante: false,
          zonaDolor: null,
          confirmadaEn: inicio + posicion * 600_000 + numero * 90_000,
        });
      }
    });
  }
  return { sesiones, series };
}

/** Escribe sesiones y series directo en IndexedDB (la app ya creó la base). Con los datos de una persona de mentira. */
export async function sembrar(page: Page, datos: { sesiones: Sesion[]; series: Serie[] }): Promise<void> {
  await page.evaluate(
    ({ nombre, sesiones, series }) =>
      new Promise<void>((ok, fallo) => {
        const abrir = indexedDB.open(nombre);
        abrir.onerror = () => fallo(new Error("ARGFIT-E2E-ABRIR"));
        abrir.onsuccess = () => {
          const db = abrir.result;
          const tx = db.transaction(["sesiones", "series"], "readwrite");
          for (const s of sesiones) tx.objectStore("sesiones").put(s);
          for (const s of series) tx.objectStore("series").put(s);
          tx.oncomplete = () => {
            db.close();
            ok();
          };
          tx.onerror = () => fallo(new Error("ARGFIT-E2E-ESCRIBIR"));
        };
      }),
    { nombre: NOMBRE_BASE, ...datos },
  );
}

/** Las filas de una tabla de IndexedDB tal como están guardadas ahora (para comprobar lo que la app escribió). */
export async function leerFilas(page: Page, tabla: string): Promise<Record<string, unknown>[]> {
  return page.evaluate(
    ({ nombre, almacen }) =>
      new Promise<Record<string, unknown>[]>((ok, fallo) => {
        const abrir = indexedDB.open(nombre);
        abrir.onerror = () => fallo(new Error("ARGFIT-E2E-ABRIR"));
        abrir.onsuccess = () => {
          const db = abrir.result;
          const pedido = db.transaction(almacen, "readonly").objectStore(almacen).getAll();
          pedido.onerror = () => fallo(new Error("ARGFIT-E2E-LEER"));
          pedido.onsuccess = () => {
            db.close();
            ok(pedido.result as Record<string, unknown>[]);
          };
        };
      }),
    { nombre: NOMBRE_BASE, almacen: tabla },
  );
}
