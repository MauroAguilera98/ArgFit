// REQ-F2-10 · REQ-F3-02 · TST-F2-021 · TST-F2-023 · TST-F3-004 · TASK-D4-06 · TASK-D4-26 · TASK-D4-28 · TASK-D4-30 · TASK-D4-33 · TASK-D4-34 · TASK-D4-36 · TASK-D4-37 · DES-D4-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../../catalogo/biblioteca";
import { ILUSTRACIONES } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { APARTE } from "../../catalogo/ilustracionesAparte";
import type { Ejercicio } from "../../domain/tipos";
import { Ficha } from "../../features/biblioteca/Ficha";
import css from "../tema.css?raw";
import { IlustracionEjercicio } from "./Figura";

afterEach(cleanup);

const ej = (id: string) => ejercicioPorId(id) as Ejercicio;
const perfil = { lugar: "gimnasio", equipo: [] as string[], zonasSensibles: [] as string[] };

const puntosDeMarca = (svg: Element | undefined) => [
  svg?.querySelector('[data-marca="puntaje"] circle')?.getAttribute("fill"),
  svg?.querySelector('[data-marca="puntaje"] text')?.getAttribute("fill"),
];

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
    // Desde la séptima tanda (TASK-D4-36) toda la biblioteca tiene alguna ilustración: el caso que queda sin dibujo
    // es el de un ejercicio que no está en la biblioteca, como los propios.
    for (const e of BIBLIOTECA)
      expect(
        ILUSTRACIONES[e.id] !== undefined || ilustracionAbiertaDe(e.id) !== undefined || e.id in APARTE,
        `${e.id} quedó sin ilustración`,
      ).toBe(true);
    const propio = { ...ej("EJ-001"), id: "PROPIO-1", nombre: "Mi ejercicio propio" };
    render(<Ficha ejercicio={propio} perfil={perfil} bloqueados={[]} />);
    // Espera a que cargue el chunk de la ilustración (si hubiera una, aparecería acá).
    await import("../../features/biblioteca/IlustracionFicha");
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(propio.nombre);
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

  it("TST-F2-021 la banda, la tabla y la plataforma se dibujan con el color del equipo y siguen a la figura", () => {
    const prensa = ILUSTRACIONES["EJ-006"];
    const curl = ILUSTRACIONES["EJ-075"];
    if (prensa === undefined || curl === undefined) throw new Error("faltan EJ-006 o EJ-075");
    const { container, unmount } = render(<IlustracionEjercicio nombre="Prensa de piernas" ilustracion={prensa} />);
    const quietas = [...screen.getByTestId("ilustracion-quieta").querySelectorAll("svg")];
    // Respaldo, asiento y plataforma en cada posición; la plataforma cambia de lugar con el pie.
    const piezas = (svg: Element) =>
      [...svg.querySelectorAll('path[stroke="var(--acento)"]')].map((p) => p.getAttribute("d"));
    expect(piezas(quietas[0] as Element)).toHaveLength(3);
    expect(piezas(quietas[1] as Element)).toHaveLength(3);
    expect(piezas(quietas[0] as Element)[2]).not.toBe(piezas(quietas[1] as Element)[2]);
    expect(piezas(quietas[0] as Element).slice(0, 2)).toEqual(piezas(quietas[1] as Element).slice(0, 2));
    // La plataforma va sobre el riel: se corre, pero no cambia de ángulo entre el inicio y el final (TASK-D4-37).
    const inclinacion = (d: string | null) => {
      const [x1, y1, x2, y2] = (d ?? "").match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
      return Math.atan2((y2 ?? 0) - (y1 ?? 0), (x2 ?? 0) - (x1 ?? 0));
    };
    expect(inclinacion(piezas(quietas[0] as Element)[2] ?? null)).toBeCloseTo(
      inclinacion(piezas(quietas[1] as Element)[2] ?? null),
      3,
    );
    for (const camino of container.querySelectorAll("path"))
      expect(camino.getAttribute("d")).not.toMatch(/NaN|Infinity/);
    unmount();
    render(<IlustracionEjercicio nombre="Curl femoral con banda" ilustracion={curl} />);
    const bandas = [...screen.getByTestId("ilustracion-quieta").querySelectorAll("path[stroke-dasharray]")];
    expect(bandas).toHaveLength(2);
    // La banda sale del mismo ancla y termina en el tobillo, que se mueve.
    const [a, b] = bandas.map((p) => p.getAttribute("d") ?? "");
    expect(a?.split(" L")[0]).toBe(b?.split(" L")[0]);
    expect(a).not.toBe(b);
  });

  it("TST-F2-021 el palo en la espalda se dibuja con el color del equipo y acompaña la inclinación del tronco", () => {
    const bisagra = ILUSTRACIONES["EJ-111"];
    if (bisagra === undefined) throw new Error("falta EJ-111");
    const { container } = render(
      <IlustracionEjercicio nombre="Bisagra con palo en la espalda" ilustracion={bisagra} />,
    );
    const palos = [...screen.getByTestId("ilustracion-quieta").querySelectorAll('path[stroke="var(--acento)"]')].map(
      (p) => p.getAttribute("d") ?? "",
    );
    expect(palos).toHaveLength(2);
    expect(palos[0]).not.toBe(palos[1]);
    for (const camino of container.querySelectorAll("path"))
      expect(camino.getAttribute("d")).not.toMatch(/NaN|Infinity/);
  });

  it("TST-F3-004 el aro de las guías acompaña a la figura y el punto de puntaje lleva su número (D104)", () => {
    const pose = { cadera: [72, 73], tronco: 180, brazo: { a: [2, 2] }, pierna: { a: [0, 0] } } as const;
    const { container } = render(
      <IlustracionEjercicio
        nombre="Imagen guía"
        ilustracion={{
          inicio: { ...pose, cabeza: 154 },
          final: { ...pose, cabeza: 190 },
          equipo: [
            { tipo: "aro", en: "cabeza", radio: 12 },
            { tipo: "puntaje", en: [120, 30], rotulo: [129, 30], numero: 3 },
          ],
        }}
      />,
    );
    const quietas = [...screen.getByTestId("ilustracion-quieta").querySelectorAll("svg")];
    const aros = quietas.map((svg) => svg.querySelector('circle[data-marca="aro"]'));
    // Un aro por posición, fino y sin relleno, en un lugar distinto porque la cabeza se movió.
    expect(aros[0]?.getAttribute("fill")).toBe("none");
    // Color propio de la marca (amarillo en el tema oscuro), distinto del de las líneas de la figura.
    expect(aros[0]?.getAttribute("stroke")).toBe("var(--marca)");
    expect(puntosDeMarca(quietas[0])).toEqual(["var(--marca)", "var(--marca)"]);
    expect(Number(aros[0]?.getAttribute("stroke-width"))).toBeLessThan(2);
    expect(Number(aros[0]?.getAttribute("cx"))).toBeGreaterThan(Number(aros[1]?.getAttribute("cx")));
    // El punto de puntaje queda quieto y trae su número.
    const puntos = quietas.map((svg) => svg.querySelector('[data-marca="puntaje"]'));
    expect(puntos[0]?.querySelector("text")?.textContent).toBe("3");
    expect(puntos[0]?.querySelector("circle")?.getAttribute("cx")).toBe(
      puntos[1]?.querySelector("circle")?.getAttribute("cx"),
    );
    for (const c of container.querySelectorAll("circle")) expect(c.getAttribute("cx")).not.toMatch(/NaN/);
  });
});
