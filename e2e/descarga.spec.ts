// REQ-F6-17 · TST-F6-066 · TST-F6-067 · TASK-D4-71 · DES-D4-48
// La semana de descarga en un solo lugar: se empieza a mano en "Pausas y descarga", ahí queda una línea de texto (sin enlace) y
// la tarjeta en curso, con la explicación plegada, está en el plan. A 360 px, sin scroll horizontal.
import { expect, type Page, test } from "@playwright/test";
import { llegarAlPlan } from "./datos-generados";

test.use({ viewport: { width: 360, height: 800 } });

const sinScrollHorizontal = async (page: Page) => {
  const [ancho, ventana] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho).toBeLessThanOrEqual(ventana ?? 0);
};

test("TST-F6-067 y TST-F6-066 se empieza a mano en 'Pausas y descarga', ahí queda la línea y en el plan la tarjeta con la explicación plegada", async ({
  page,
}) => {
  await llegarAlPlan(page);
  // Sin propuesta ni descarga, el plan no tiene tarjeta de descarga.
  await expect(page.getByRole("region", { name: /descarga/i })).toHaveCount(0);

  await page.getByRole("link", { name: "Pausas y descarga" }).click();
  const tarjeta = page.getByRole("region", { name: "Semana de descarga" });
  await expect(tarjeta.getByText("Podés empezarla cuando quieras, solo en la semana actual.")).toBeVisible();
  const resumenPausas = tarjeta.getByText("¿Qué es la semana de descarga?");
  await expect(resumenPausas).toBeVisible();
  await expect(tarjeta.locator("details")).not.toHaveAttribute("open");
  await sinScrollHorizontal(page);
  // Sin sesiones de fuerza en la semana, un toque la empieza (D121).
  await tarjeta.getByRole("button", { name: "Empezar la semana de descarga" }).click();

  // En "Pausas y descarga" queda la línea, sin botones ni la tarjeta en curso.
  const linea = page.getByRole("region", { name: "Semana de descarga" });
  await expect(linea).toContainText("La descarga de esta semana se ve en tu plan.");
  // DES-D4-48: la línea se anuncia al lector de pantalla al aparecer.
  await expect(linea.getByRole("status")).toHaveText("La descarga de esta semana se ve en tu plan.");
  await expect(page.getByRole("region", { name: "Estás en semana de descarga" })).toHaveCount(0);
  await expect(linea.getByRole("button")).toHaveCount(0);
  await expect(linea.getByRole("link")).toHaveCount(0);
  await sinScrollHorizontal(page);

  // La línea es texto sin enlace: al plan se va por la barra de secciones, donde está la tarjeta en curso con el plegable cerrado.
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Plan", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Sesión de hoy/ })).toBeVisible();
  const enCurso = page.getByRole("region", { name: "Estás en semana de descarga" });
  await expect(enCurso).toBeVisible();
  const plegable = enCurso.locator("details");
  await expect(plegable).not.toHaveAttribute("open");
  const explicacion = enCurso.getByText(
    "Esta semana cada ejercicio de fuerza va con la mitad de las series, el mismo peso y el mismo rango.",
  );
  await expect(explicacion).toBeHidden();
  await sinScrollHorizontal(page);
  await enCurso.getByText("¿Qué es la semana de descarga?").click();
  await expect(plegable).toHaveAttribute("open");
  await expect(explicacion).toBeVisible();
  await expect(
    enCurso.getByText("Termina sola al cerrar la semana y después vuelven las series de tu rutina."),
  ).toBeVisible();
  await sinScrollHorizontal(page);

  // Cancelada antes de entrenar, el plan no tiene tarjeta y "Pausas y descarga" vuelve a ofrecer empezarla.
  await enCurso.getByRole("button", { name: "Cancelar la descarga" }).click();
  await expect(page.getByRole("region", { name: /descarga/i })).toHaveCount(0);
  await page.getByRole("link", { name: "Pausas y descarga" }).click();
  await expect(
    page
      .getByRole("region", { name: "Semana de descarga" })
      .getByRole("button", { name: "Empezar la semana de descarga" }),
  ).toBeVisible();
});
