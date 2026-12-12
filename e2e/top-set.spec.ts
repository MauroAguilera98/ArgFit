// REQ-F6-01 · REQ-F6-03 · TST-F6-092 · TST-F6-098 · TASK-D3-17
// D141 en el navegador: con una sesión anterior de top set (100 kg) y back-off (85 kg), la sesión siguiente precarga el top
// set con su propia sugerencia (102,5 kg) sin el aviso del tope semanal, y la back-off con la de las livianas (87,5 kg).
import { expect, type Page, test } from "@playwright/test";
import { BIBLIOTECA } from "../src/catalogo/biblioteca";
import { sesionDeHoy } from "../src/domain/dias";
import { diaLogico } from "../src/domain/tiempo";
import type { Plan, Serie, Sesion, VersionRutina } from "../src/domain/tipos";
import { HOY, leerFilas, llegarAlPlan, sembrar } from "./datos-generados";

test.use({ viewport: { width: 360, height: 740 } });

/**
 * El primer ejercicio con barra y paso de 2,5 kg de la sesión de hoy en el plan elegido. Se lee de la base y no se fija un
 * id: el día de la rutina que toca hoy depende del día de la semana de HOY y de la plantilla.
 */
async function ejercicioDeHoy(page: Page): Promise<{ id: string; nombre: string }> {
  const planes = (await leerFilas(page, "plan")) as unknown as Plan[];
  const plan = [...planes].sort((a, b) => b.desde - a.desde)[0];
  if (plan === undefined) throw new Error("ARGFIT-E2E-SIN-PLAN");
  const versiones = (await leerFilas(page, "versionesRutina")) as unknown as VersionRutina[];
  const version = versiones.find((v) => v.id === plan.versionRutinaId);
  const hoy = sesionDeHoy(HOY.getTime(), plan);
  const dia = hoy === null ? undefined : version?.dias[hoy.indice];
  const ficha = dia?.ejercicios
    .map((e) => BIBLIOTECA.find((b) => b.id === e.ejercicioId))
    .find((b) => b?.equipo === "barra" && b.paso === 250);
  if (ficha === undefined) throw new Error("ARGFIT-E2E-SIN-BARRA-HOY");
  return { id: ficha.id, nombre: ficha.nombre };
}

/** La sesión del viernes anterior: top set de 100 kg × 15 con RIR 2 y dos back-off de 85 kg × 12 con RIR 3. */
function sesionConTopSet(ejercicio: string): { sesiones: Sesion[]; series: Serie[] } {
  const inicio = new Date(HOY.getFullYear(), HOY.getMonth(), HOY.getDate() - 5, 18, 0, 0).getTime();
  const id = "ses-top-set";
  const dia = diaLogico(inicio);
  const cargas = [10_000, 8500, 8500];
  return {
    sesiones: [
      {
        id,
        tipo: "fuerza",
        diaLogico: dia,
        inicio,
        fin: inicio + 3_600_000,
        creadaEn: inicio,
        estado: "completa",
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: ejercicio, series: 3, repsMin: 6, repsMax: 10 }],
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
      },
    ],
    // 15 reps en el top set y 12 en las back-off: llegan al tope y no quedan debajo del mínimo con el rango de la rutina.
    series: cargas.map((carga, i) => ({
      id: `${id}:0:${ejercicio}:${i + 1}`,
      sesionId: id,
      ejercicioId: ejercicio,
      diaLogico: dia,
      carga,
      cargaIngresada: carga / 100,
      unidad: "kg",
      reps: i === 0 ? 15 : 12,
      segundos: null,
      rir: i === 0 ? 2 : 3,
      calentamiento: false,
      dolor: 0,
      punzante: false,
      zonaDolor: null,
      confirmadaEn: inicio + (i + 1) * 60_000,
    })),
  };
}

const literal = (texto: string): RegExp => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

/** La sesión abre en el calentamiento (TST-F5-078): se saltea y se va al ejercicio desde la lista de ejercicios. */
async function irAlEjercicio(page: Page, nombre: string): Promise<void> {
  await expect(page.getByRole("heading", { name: "Sesión de fuerza" })).toBeVisible();
  const saltear = page.getByRole("button", { name: "Saltear el calentamiento" });
  if ((await saltear.count()) > 0) await saltear.click();
  const progreso = page.getByRole("region", { name: "Progreso de la sesión" });
  await progreso.getByText("Ver todos los ejercicios").click();
  await progreso.getByRole("button", { name: literal(nombre) }).click();
  await expect(page.getByRole("heading", { level: 2, name: literal(nombre) })).toBeVisible();
}

test("TST-F6-098 TST-F6-092 el top set viene con 102,5 kg y se guarda sin aviso; la back-off viene con 87,5 kg", async ({
  page,
}) => {
  await llegarAlPlan(page);
  const ejercicio = await ejercicioDeHoy(page);
  await sembrar(page, sesionConTopSet(ejercicio.id));
  await page.reload();
  await page.getByRole("link", { name: "Empezar sesión" }).click();
  await irAlEjercicio(page, ejercicio.nombre);
  const tarjeta = page
    .locator("section.tarjeta")
    .filter({ has: page.getByRole("heading", { name: literal(ejercicio.nombre) }) });
  const carga = tarjeta.getByLabel(/^Carga/);
  await expect(carga).toHaveValue("102,5");
  await tarjeta.getByRole("button", { name: "RIR 2", exact: true }).click();
  await tarjeta.getByRole("button", { name: "Hecha" }).click();
  // Sin el aviso del tope semanal: el tope del top set sale de 100 kg (110 kg), no de 85 kg (93,5 kg).
  await expect(tarjeta.getByText(/^Serie 1: 102,5 kg/)).toBeVisible();
  await expect(page.getByRole("alertdialog", { name: "Carga sobre el tope semanal" })).toHaveCount(0);
  await expect
    .poll(async () =>
      (await leerFilas(page, "series"))
        .filter((s) => s.sesionId !== "ses-top-set" && s.ejercicioId === ejercicio.id)
        .map((s) => s.carga),
    )
    .toEqual([10_250]);
  expect(await leerFilas(page, "confirmaciones")).toEqual([]);
  await page.getByRole("button", { name: "Saltear descanso" }).click();
  // La serie 2 es una back-off: viene con la carga de las livianas, no con la de la serie anterior.
  await expect(tarjeta.getByLabel(/^Carga/)).toHaveValue("87,5");
});
