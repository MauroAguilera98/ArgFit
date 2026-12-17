// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-112 · TST-F1-113 · TST-F1-122 · TASK-F1-17 · TASK-F1-19 · DES-F1-11 · REQ-F2-21 · TST-F2-086 · TASK-F2-23
// Recorrido de bienvenida (ADR 0009): cada paso marca su elemento real, a la vista, en el teléfono y en la compu; los
// pasos de Mis rutinas y de la Biblioteca abren esas pantallas (TASK-F1-19).
import { expect, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

// Sin la marca de visto que los demás e2e traen de la config.
test.use({ storageState: { cookies: [], origins: [] } });

const OBJETIVOS: Record<string, string[] | null> = {
  bienvenida: null,
  semana: ["semana"],
  hoy: ["hoy"],
  rutinas: ["rutinas"],
  crear: ["crear-rutina"],
  libro: ["libro"],
  progreso: ["/evolucion", "/personaje"],
  ajustes: ["/mis-datos"],
};

const PASOS_E2E = ["bienvenida", "semana", "hoy", "rutinas", "crear", "libro", "progreso", "ajustes"];

type Caja = { x: number; y: number; width: number; height: number };
type Medida = { hueco: Caja | null; objetivo: Caja | null; aLaVista: boolean };

/** La caja del hueco y la que junta los objetivos del paso (más el margen de 6 px), medidas en la página. */
async function medir(page: Page, paso: string): Promise<Medida> {
  return page.evaluate(
    ({ paso, objetivo }) => {
      const caja = (r: DOMRect) => ({ x: r.left, y: r.top, width: r.width, height: r.height });
      const h = document.querySelector(`[data-recorrido-hueco="${paso}"]`);
      const hueco = h === null ? null : caja(h.getBoundingClientRect());
      if (objetivo === null) return { hueco, objetivo: null, aLaVista: true };
      const rects = objetivo.map((v) => document.querySelector(`[data-recorrido="${v}"]`)?.getBoundingClientRect());
      if (rects.some((r) => r === undefined)) return { hueco: null, objetivo: null, aLaVista: false };
      const rs = rects as DOMRect[];
      const top = Math.min(...rs.map((r) => r.top)) - 6;
      const left = Math.min(...rs.map((r) => r.left)) - 6;
      const right = Math.max(...rs.map((r) => r.right)) + 6;
      const bottom = Math.max(...rs.map((r) => r.bottom)) + 6;
      return {
        hueco,
        objetivo: { x: left, y: top, width: right - left, height: bottom - top },
        // El elemento está dentro de la pantalla (no tapado por estar fuera de la vista).
        aLaVista: top + 6 >= 0 && bottom - 6 <= window.innerHeight && left + 6 >= 0 && right - 6 <= window.innerWidth,
      };
    },
    { paso, objetivo: OBJETIVOS[paso] ?? null },
  );
}

/** Recorre todos los pasos con "Siguiente" y comprueba en cada uno que el hueco coincide con su elemento. */
async function recorrerTodo(page: Page): Promise<string[]> {
  const dialogo = page.getByRole("dialog");
  const vistos: string[] = [];
  for (let n = 0; n < 10; n++) {
    await expect(dialogo).toBeVisible();
    const paso = (await dialogo.getAttribute("data-paso")) ?? "";
    expect(Object.keys(OBJETIVOS)).toContain(paso);
    await expect(dialogo).toBeFocused();
    if (OBJETIVOS[paso] !== null) {
      await expect
        .poll(async () => {
          const m = await medir(page, paso);
          if (m.hueco === null || m.objetivo === null || !m.aLaVista) return "sin hueco o fuera de la vista";
          const lejos = (["x", "y", "width", "height"] as const).filter(
            (k) => Math.abs((m.hueco as Caja)[k] - (m.objetivo as Caja)[k]) > 1,
          );
          return lejos.length === 0 ? "coincide" : `no coincide en ${lejos.join(", ")}`;
        })
        .toBe("coincide");
      // La burbuja no tapa el elemento que señala.
      const burbuja = await dialogo.boundingBox();
      const m = await medir(page, paso);
      if (burbuja !== null && m.objetivo !== null) {
        const o = m.objetivo;
        const seCruzan =
          burbuja.y < o.y + o.height &&
          burbuja.y + burbuja.height > o.y &&
          burbuja.x < o.x + o.width &&
          burbuja.x + burbuja.width > o.x;
        expect(seCruzan).toBe(false);
      }
    }
    vistos.push(paso);
    const listo = page.getByRole("button", { name: "Listo" });
    if (await listo.isVisible()) {
      await listo.click();
      break;
    }
    await page.getByRole("button", { name: "Siguiente" }).click();
  }
  await expect(dialogo).toHaveCount(0);
  return vistos;
}

test("TST-F1-109 TST-F1-112 en el teléfono, al elegir el primer plan cada paso señala su elemento y al terminar no vuelve", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await expect(page.getByRole("dialog")).toContainText("Paso 1 de 8");
  // Mientras está abierto, tocar la pantalla de abajo no hace nada: la pestaña Biblioteca no navega.
  const pestana = await page.locator('[data-recorrido="/biblioteca"]').boundingBox();
  if (pestana !== null) await page.mouse.click(pestana.x + pestana.width / 2, pestana.y + pestana.height / 2);
  await expect(page).toHaveURL(/\/$/);
  expect(await recorrerTodo(page)).toEqual(PASOS_E2E);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tu plan" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: /Sesión de hoy/ })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("TST-F1-110 TST-F1-113 Saltear lo cierra para siempre y Ver el recorrido en Ajustes lo vuelve a abrir", async ({
  page,
}) => {
  await llegarAlPlan(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Saltear" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: /Sesión de hoy/ })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Ajustes" }).click();
  await page.getByRole("button", { name: "Ver el recorrido" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("dialog")).toContainText("Paso 1 de 8");
  await page.getByRole("button", { name: "Saltear" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("TST-F1-112 en la compu, con la navegación a la izquierda, cada paso también señala su elemento", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await llegarAlPlan(page);
  expect(await recorrerTodo(page)).toEqual(PASOS_E2E);
});

test("TST-F2-086 en el último paso, Ver Primeros pasos lo cierra y abre ese apartado de la guía", async ({ page }) => {
  await llegarAlPlan(page);
  const dialogo = page.getByRole("dialog");
  await expect(dialogo).toContainText("Paso 1 de 8");
  for (let i = 1; i < 8; i++) {
    await expect(page.getByRole("button", { name: "Ver Primeros pasos" })).toHaveCount(0);
    await page.getByRole("button", { name: "Siguiente" }).click();
    await expect(dialogo).toContainText(`Paso ${i + 1} de 8`);
  }
  await page.getByRole("button", { name: "Ver Primeros pasos" }).click();
  await expect(page).toHaveURL(/\/biblioteca\/guia\/primeros-pasos$/);
  await expect(page.getByRole("heading", { level: 1, name: "Primeros pasos en el gimnasio" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // "Volver" vuelve a donde estaba la persona, Tu plan, y el recorrido ya visto no se abre otra vez.
  await page.getByRole("link", { name: /Volver/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Tu plan" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("TST-F1-122 abre Mis rutinas y la Biblioteca sin sumar al historial; Saltear vuelve a Tu plan", async ({
  page,
}) => {
  await llegarAlPlan(page);
  const dialogo = page.getByRole("dialog");
  for (let i = 1; i <= 4; i++) await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(dialogo).toHaveAttribute("data-paso", "crear");
  await expect(page).toHaveURL(/\/plan\/rutinas$/);
  await expect(dialogo.getByRole("listitem")).toHaveCount(4);
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(dialogo).toHaveAttribute("data-paso", "libro");
  await expect(page).toHaveURL(/\/biblioteca$/);
  await page.getByRole("button", { name: "Saltear" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tu plan" })).toBeFocused();
  // Atrás del navegador no vuelve a la Biblioteca ni a Mis rutinas: los pasos reemplazaron la entrada.
  await page.goBack();
  await expect(page).not.toHaveURL(/\/(biblioteca|plan\/rutinas)$/);
});
