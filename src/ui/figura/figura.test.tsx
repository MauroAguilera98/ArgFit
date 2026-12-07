// REQ-F2-10 · TST-F2-021 · TST-F2-023 · TASK-D4-06 · TASK-D4-26 · TASK-D4-28 · DES-D4-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { ILUSTRACIONES } from "../../catalogo/ilustraciones";
import type { Ejercicio } from "../../domain/tipos";
import { Ficha } from "../../features/biblioteca/Ficha";
import css from "../tema.css?raw";
import { IlustracionEjercicio } from "./Figura";

afterEach(cleanup);

const ej = (id: string) => ejercicioPorId(id) as Ejercicio;
const perfil = { lugar: "gimnasio", equipo: [] as string[], zonasSensibles: [] as string[] };

describe("ilustración de cada ejercicio (REQ-F2-10)", () => {
  it("TST-F2-021 la ficha de la sentadilla trasera muestra la ilustración y el lector anuncia el nombre y las dos posiciones", async () => {
    render(<Ficha ejercicio={ej("EJ-001")} perfil={perfil} bloqueados={[]} />);
    const img = await screen.findByRole("img", { name: /Sentadilla trasera con barra/ });
    expect(img.getAttribute("aria-label")).toMatch(/inicio/);
    expect(img.getAttribute("aria-label")).toMatch(/final/);
    // Los dibujos de adentro no se anuncian de nuevo.
    for (const svg of img.querySelectorAll("svg")) expect(svg.getAttribute("aria-hidden")).toBe("true");
  });

  it("TST-F2-021 un ejercicio sin ilustración todavía muestra la ficha igual, sin imagen ni error (negativo)", async () => {
    // La sentadilla a cajón no tiene ilustración propia ni de fuente abierta (D99 sumó la de EJ-002 y EJ-003).
    const sin = ["EJ-004", "EJ-030"].find((id) => ILUSTRACIONES[id] === undefined) ?? "EJ-004";
    render(<Ficha ejercicio={ej(sin)} perfil={perfil} bloqueados={[]} />);
    // Espera a que cargue el chunk de la ilustración (si hubiera una, aparecería acá).
    await import("../../features/biblioteca/IlustracionFicha");
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(ej(sin).nombre);
  });

  it("TST-F2-021 el aviso de carga alta sigue antes que la ilustración", async () => {
    render(<Ficha ejercicio={ej("EJ-001")} perfil={{ ...perfil, zonasSensibles: ["lumbar"] }} bloqueados={[]} />);
    const img = await screen.findByRole("img");
    const aviso = screen.getByRole("note");
    expect(aviso.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F2-023 con reducir movimiento, las dos posiciones quedan quietas una al lado de la otra con su rótulo", () => {
    const ilu = ILUSTRACIONES["EJ-001"];
    if (ilu === undefined) throw new Error("falta EJ-001");
    render(<IlustracionEjercicio nombre="Sentadilla trasera con barra" ilustracion={ilu} />);
    const quieta = screen.getByTestId("ilustracion-quieta");
    expect(within(quieta).getByText("Inicio")).toBeInTheDocument();
    expect(within(quieta).getByText("Final")).toBeInTheDocument();
    expect(quieta.querySelectorAll("svg")).toHaveLength(2);
    // La hoja oculta la versión animada y muestra la quieta solo cuando el dispositivo lo pide.
    const bloque = css.match(
      /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.ilustracion-animada\s*\{([^}]*)\}\s*\.ilustracion-quieta\s*\{([^}]*)\}/,
    );
    expect(bloque?.[1]).toMatch(/display:\s*none/);
    expect(bloque?.[2]).toMatch(/display:\s*grid/);
    expect(css).toMatch(/\.ilustracion-quieta\s*\{[^}]*display:\s*none/);
  });

  it("TST-F2-023 una posición sostenida se ve sola, sin alternar (borde)", () => {
    const ilu = ILUSTRACIONES["EJ-058"];
    if (ilu === undefined) throw new Error("falta EJ-058");
    render(<IlustracionEjercicio nombre="Plancha frontal" ilustracion={ilu} />);
    expect(screen.getByRole("img", { name: /posición a sostener/ })).toBeInTheDocument();
    expect(screen.queryByTestId("ilustracion-quieta")).toBeNull();
  });

  it("TST-F2-021 la figura es de contorno: línea del color del texto y relleno de la superficie, así sigue al tema claro y al oscuro", () => {
    const ilu = ILUSTRACIONES["EJ-125"];
    if (ilu === undefined) throw new Error("falta EJ-125");
    const { container } = render(<IlustracionEjercicio nombre="Estocada con brazos arriba" ilustracion={ilu} />);
    expect(
      screen.getByRole("img", { name: "Estocada con brazos arriba: posición de inicio y posición final" }),
    ).toBeInTheDocument();
    const formas = [...container.querySelectorAll('[fill="var(--superficie)"]')];
    expect(formas.length).toBeGreaterThan(10);
    for (const f of formas) expect(f.getAttribute("stroke")).toBe("var(--texto)");
    // Ningún número inválido en los trazos.
    for (const camino of container.querySelectorAll("path"))
      expect(camino.getAttribute("d")).not.toMatch(/NaN|Infinity/);
  });

  it("TST-F2-021 la ficha de un ejercicio de la primera tanda de movilidad muestra su ilustración propia, sin crédito de terceros", async () => {
    render(<Ficha ejercicio={ej("EJ-135")} perfil={perfil} bloqueados={[]} />);
    const img = await screen.findByRole("img", { name: /Bisagra activa con manos en la pared/ });
    expect(img.querySelectorAll("svg").length).toBeGreaterThan(0);
    expect(screen.queryByText(/CC BY-SA/)).toBeNull();
  });
});
