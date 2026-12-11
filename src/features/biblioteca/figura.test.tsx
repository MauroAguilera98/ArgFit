// REQ-F2-10 · REQ-F3-02 · TST-F2-021 · TST-F2-023 · TST-F3-004 · TASK-D4-06 · TASK-D4-26 · TASK-D4-28 · TASK-D4-30 · TASK-D4-33 · TASK-D4-34 · TASK-D4-36 · TASK-D4-37 · TASK-D4-40 · TASK-D4-44 · TASK-D4-59 · DES-D4-06 · TASK-D1-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../../catalogo/biblioteca";
import { BIBLIOTECA_COMPLETA } from "../../catalogo/bibliotecaCompleta";
import { ILUSTRACIONES } from "../../catalogo/ilustraciones";
import { ilustracionAbiertaDe } from "../../catalogo/ilustracionesAbiertas";
import { NUEVAS_INCLUIDAS } from "../../catalogo/ilustracionesNuevas";
import type { Ejercicio } from "../../domain/tipos";
import { type Pose, puntosDe, SUELO, todosLosPuntos } from "../../ui/figura/esqueleto";
import { encuadreDe, FiguraPose, flechaDe, IlustracionEjercicio, lupaDe } from "../../ui/figura/Figura";
import { ladoAfuera, trazoFlecha } from "../../ui/figura/flecha";
import css from "../../ui/tema.css?raw";
import { Ficha } from "./Ficha";
import IlustracionFicha, { lupaDe as lupaDeFicha, zonaDe } from "./IlustracionFicha";

afterEach(cleanup);

const poseBase: Pose = { cadera: [100, 73], tronco: 180, brazo: { a: [4, 4] }, pierna: { a: [0, 0] } };
// DES-D1-06: el ejercicio completo (con sus textos), como lo devolvía la biblioteca antes de separarlos.
const ej = (id: string) => ejercicioPorId(id, BIBLIOTECA_COMPLETA) as Ejercicio;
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
        ILUSTRACIONES[e.id] !== undefined || ilustracionAbiertaDe(e.id) !== undefined || e.id in NUEVAS_INCLUIDAS,
        `${e.id} quedó sin ilustración`,
      ).toBe(true);
    const propio = { ...ej("EJ-001"), id: "PROPIO-1", nombre: "Mi ejercicio propio" };
    render(<Ficha ejercicio={propio} perfil={perfil} bloqueados={[]} />);
    // Espera a que cargue el chunk de la ilustración (si hubiera una, aparecería acá).
    await import("./IlustracionFicha");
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

  it("TST-F2-021 de frente los brazos y las piernas salen de los dos lados del cuerpo, sin nariz; de costado hay nariz (TASK-D4-40)", () => {
    const frente = puntosDe({ ...poseBase, vista: "frente" });
    const costado = puntosDe(poseBase);
    expect(frente.brazo.raiz[0] - frente.brazoLejos.raiz[0]).toBeCloseTo(26, 5);
    expect(frente.pierna.raiz[0] - frente.piernaLejos.raiz[0]).toBeCloseTo(14, 5);
    expect(costado.brazo.raiz).toEqual(costado.brazoLejos.raiz);
    const dibujo = (pose: Pose) =>
      render(
        <svg aria-hidden="true">
          <FiguraPose pose={pose} />
        </svg>,
      ).container;
    expect(dibujo(poseBase).querySelectorAll('[data-marca="nariz"]')).toHaveLength(1);
    expect(dibujo({ ...poseBase, vista: "frente" }).querySelectorAll('[data-marca="nariz"]')).toHaveLength(0);
  });

  it("TST-F2-021 la flecha del recorrido sale sola del inicio al final, y no aparece en posiciones sostenidas, gestos chicos ni guías (TASK-D4-40)", () => {
    const sentadilla = ILUSTRACIONES["EJ-001"];
    const sostenida = ILUSTRACIONES["EJ-150"];
    if (sentadilla === undefined || sostenida === undefined) throw new Error("faltan EJ-001 o EJ-150");
    const flecha = flechaDe(sentadilla);
    expect(flecha?.cuerpo).toMatch(/^M[\d. -]+Q[\d. -]+$/);
    expect(flecha?.cuerpo).not.toMatch(/NaN|Infinity/);
    // Va del inicio al final: en la sentadilla la cadera baja, así que la flecha termina más abajo de donde empieza.
    const [desde, , hasta] = flecha?.puntos ?? [];
    expect(hasta?.[1]).toBeGreaterThan(desde?.[1] ?? Number.POSITIVE_INFINITY);
    // Con piso, ninguna flecha de la biblioteca queda por debajo de la línea del piso.
    for (const [id, ilu] of Object.entries(ILUSTRACIONES))
      if (ilu.suelo !== false)
        for (const [, py] of flechaDe(ilu)?.puntos ?? []) expect(py, id).toBeLessThanOrEqual(SUELO);
    expect(flechaDe(sostenida)).toBeUndefined();
    expect(flechaDe({ ...sentadilla, flecha: false })).toBeUndefined();
    expect(flechaDe({ inicio: poseBase, final: { ...poseBase, cabeza: 170 } })).toBeUndefined();
    expect(flechaDe({ ...sentadilla, equipo: [{ tipo: "aro", en: "cadera", radio: 12 }] })).toBeUndefined();
    // En la vista quieta la flecha va solo en el final; con color de marca.
    render(<IlustracionEjercicio nombre="Sentadilla" ilustracion={sentadilla} />);
    const quietas = [...screen.getByTestId("ilustracion-quieta").querySelectorAll("svg")];
    expect(quietas[0]?.querySelector('[data-marca="flecha"]')).toBeNull();
    expect(quietas[1]?.querySelector('[data-marca="flecha"] path')?.getAttribute("stroke")).toBe("var(--marca)");
  });

  it("TST-F2-021 el encuadre automático contiene las dos poses, mantiene la proporción y deja el piso a la misma altura (TASK-D4-40)", () => {
    for (const [id, ilu] of Object.entries(ILUSTRACIONES)) {
      const [x, y, w, h] = encuadreDe(ilu);
      if (ilu.encuadre !== undefined) {
        expect([x, y, w, h], id).toEqual(ilu.encuadre);
        continue;
      }
      expect(w / h, id).toBeCloseTo(1.25, 2);
      if (ilu.suelo !== false) expect(y + h, id).toBeCloseTo(SUELO + 6, 1);
      for (const pose of ilu.final === undefined ? [ilu.inicio] : [ilu.inicio, ilu.final])
        for (const [px, py] of [...todosLosPuntos(puntosDe(pose)), ...(flechaDe(ilu)?.puntos ?? [])]) {
          expect(px, `${id} x`).toBeGreaterThanOrEqual(x);
          expect(px, `${id} x`).toBeLessThanOrEqual(x + w);
          expect(py, `${id} y`).toBeGreaterThanOrEqual(y);
          expect(py, `${id} y`).toBeLessThanOrEqual(y + h);
        }
    }
    // Una figura parada llena el alto: el cuadro deja de ser el de 200 x 160 con medio recuadro vacío.
    const parado = ILUSTRACIONES["EJ-150"];
    if (parado === undefined) throw new Error("falta EJ-150");
    expect(encuadreDe(parado)[2]).toBeLessThan(200);
  });

  it("TST-F2-021 la zona que trabaja se marca con un aro en las dos poses, solo en movilidad (TASK-D4-40)", () => {
    expect(zonaDe("EJ-089")).toBe("cadera");
    expect(zonaDe("EJ-079")).toBe("hombro");
    expect(zonaDe("EJ-084")).toBe("espalda");
    expect(zonaDe("EJ-091")).toBe("muslo");
    expect(zonaDe("EJ-115")).toBe("pie");
    expect(zonaDe("EJ-149")).toBe("mano");
    expect(zonaDe("EJ-146")).toBe("cabeza");
    expect(zonaDe("EJ-001")).toBeUndefined();
    expect(zonaDe("EJ-152")).toBeUndefined();
    const figura4 = ILUSTRACIONES["EJ-089"];
    if (figura4 === undefined) throw new Error("falta EJ-089");
    render(<IlustracionEjercicio nombre="Figura 4" ilustracion={{ ...figura4, zona: "cadera" }} />);
    const quietas = [...screen.getByTestId("ilustracion-quieta").querySelectorAll("svg")];
    for (const svg of quietas) expect(svg.querySelectorAll('[data-marca="aro"]')).toHaveLength(1);
  });

  it("TST-F2-021 los gestos chicos llevan lupa: tobillos, muñecas y cuello, en vez del aro de zona (TASK-D4-44)", () => {
    expect(lupaDeFicha("EJ-115")).toBe("pie");
    expect(lupaDeFicha("EJ-149")).toBe("mano");
    expect(lupaDeFicha("EJ-146")).toBe("cabeza");
    // Negativo: una zona grande de movilidad, fuerza y postura no llevan lupa.
    expect(lupaDeFicha("EJ-089")).toBeUndefined();
    expect(lupaDeFicha("EJ-001")).toBeUndefined();
    expect(lupaDeFicha("EJ-152")).toBeUndefined();
    render(<IlustracionFicha id="EJ-115" nombre="Círculos de tobillo" />);
    const quietas = [...screen.getByTestId("ilustracion-quieta").querySelectorAll("svg")];
    expect(quietas).toHaveLength(2);
    for (const svg of quietas) {
      expect(svg.querySelectorAll('[data-marca="lupa"]')).toHaveLength(1);
      // Sin aro de zona suelto: el foco de la lupa ya marca la parte.
      expect(svg.querySelectorAll(':scope > [data-marca="aro"]')).toHaveLength(0);
      const lupa = svg.querySelector('[data-marca="lupa"]');
      for (const c of lupa?.querySelectorAll(":scope > circle[stroke]") ?? [])
        expect(c.getAttribute("stroke")).toBe("var(--marca)");
      // Adentro va la misma figura, recortada por un círculo propio de esa lupa.
      const recorte = lupa?.querySelector("clipPath")?.getAttribute("id");
      expect(recorte).toBeTruthy();
      expect(lupa?.querySelector(`[clip-path="url(#${recorte})"] [data-marca="nariz"]`)).not.toBeNull();
    }
    const ids = quietas.map((svg) => svg.querySelector("clipPath")?.getAttribute("id"));
    expect(new Set(ids).size).toBe(2);
    // Una ficha con zona grande sigue con su aro y sin lupa.
    cleanup();
    render(<IlustracionFicha id="EJ-089" nombre="Figura 4" />);
    expect(screen.getByTestId("ilustracion-quieta").querySelector('[data-marca="lupa"]')).toBeNull();
  });

  it("TST-F2-021 la lupa entra en el cuadro, no tapa la figura y agranda la parte al doble (TASK-D4-44)", () => {
    for (const id of [
      "EJ-093",
      "EJ-115",
      "EJ-116",
      "EJ-117",
      "EJ-118",
      "EJ-143",
      "EJ-144",
      "EJ-145",
      "EJ-146",
      "EJ-147",
      "EJ-148",
      "EJ-149",
      "EJ-150",
    ]) {
      const base = ILUSTRACIONES[id];
      if (base === undefined) throw new Error(`falta ${id}`);
      const parte = lupaDeFicha(id);
      if (parte === undefined) throw new Error(`${id} sin lupa`);
      const ilustracion = { ...base, lupa: parte };
      const l = lupaDe(ilustracion);
      if (l === undefined) throw new Error(`${id} sin lupa calculada`);
      const [x, y, w, h] = encuadreDe(ilustracion);
      expect(l.centro[0] - l.radio, id).toBeGreaterThanOrEqual(x);
      expect(l.centro[0] + l.radio, id).toBeLessThanOrEqual(x + w);
      expect(l.centro[1] - l.radio, id).toBeGreaterThanOrEqual(y);
      expect(l.centro[1] + l.radio, id).toBeLessThanOrEqual(y + h);
      // Agranda: como mucho al doble, y nunca achica.
      expect(l.radio / l.radioFoco, id).toBeGreaterThan(1);
      expect(l.radio / l.radioFoco, id).toBeLessThanOrEqual(2);
      // El foco contiene a la parte en las dos poses.
      const poses = base.final === undefined ? [base.inicio] : [base.inicio, base.final];
      for (const pose of poses) {
        const ps = puntosDe(pose);
        const c = parte === "pie" ? ps.pierna.extremo : parte === "mano" ? ps.brazo.punta : ps.cabeza;
        expect(Math.hypot(c[0] - l.foco[0], c[1] - l.foco[1]), id).toBeLessThanOrEqual(l.radioFoco);
        // Ningún punto de la figura queda debajo del círculo agrandado.
        for (const q of todosLosPuntos(ps))
          expect(Math.hypot(q[0] - l.centro[0], q[1] - l.centro[1]), id).toBeGreaterThan(l.radio);
      }
    }
    // Negativo: sin `lupa` no hay nada que calcular y el cuadro es el de siempre.
    const sin = ILUSTRACIONES["EJ-115"];
    if (sin === undefined) throw new Error("falta EJ-115");
    expect(lupaDe(sin)).toBeUndefined();
  });

  it("TST-F2-021 la flecha compartida va del inicio al final, corrida hacia afuera del centro, y escala con el cuadro (TASK-D4-44)", () => {
    const lado = ladoAfuera([50, 30], [50, 70], [80, 50]);
    expect(lado[0]).toBeLessThan(0);
    const t = trazoFlecha([50, 30], [50, 70], lado);
    const [p0, vertice, p1] = t.puntos as [[number, number], [number, number], [number, number]];
    expect(p0[1]).toBeLessThan(p1[1]);
    for (const q of [p0, vertice, p1]) expect(q[0]).toBeLessThan(50);
    expect(vertice[0]).toBeLessThan(p0[0]);
    // A media escala, la separación y la punta miden la mitad.
    const chica = trazoFlecha([50, 30], [50, 70], lado, 0.5);
    expect(50 - (chica.puntos[0]?.[0] ?? 0)).toBeCloseTo((50 - p0[0]) / 2, 5);
    // El centro del otro lado da vuelta la flecha.
    expect(ladoAfuera([50, 30], [50, 70], [20, 50])[0]).toBeGreaterThan(0);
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

describe("la ficha sin la figura del cuerpo (pedido de Mauro)", () => {
  it("TST-F2-001 la ficha de un ejercicio no muestra la figura del cuerpo: los músculos van en texto", () => {
    const { container } = render(<Ficha ejercicio={ej("EJ-001")} perfil={perfil} bloqueados={[]} />);
    expect(screen.queryByRole("heading", { name: "Qué trabaja" })).toBeNull();
    expect(container.querySelector(".mapa-cuerpo")).toBeNull();
    expect(screen.getByText("glúteos, lumbar")).toBeInTheDocument();
  });

  it("TST-F2-001 en fuerza, el músculo principal va destacado bajo el título y los demás como los que lo acompañan", () => {
    const { container } = render(<Ficha ejercicio={ej("EJ-001")} perfil={perfil} bloqueados={[]} />);
    const destacado = container.querySelector(".ficha-principal");
    expect(destacado).toHaveTextContent("Músculo principal Cuádriceps");
    // Va justo después del título, antes del resto de la ficha.
    expect(screen.getByRole("heading", { level: 1 }).nextElementSibling).toBe(destacado);
    expect(screen.getByText("Lo acompañan")).toBeInTheDocument();
    expect(screen.queryByText("Músculos")).toBeNull();
    expect(css).toMatch(/\.ficha-principal \{[^}]*background:/);
  });

  it("TST-F2-001 con un solo músculo no hay fila de los que acompañan, y movilidad y postura siguen con sus músculos", () => {
    const solo = BIBLIOTECA.find((e) => e.tipo === "fuerza" && e.musculos.length === 1);
    if (solo === undefined) throw new Error("sin ejercicio de un solo músculo");
    render(<Ficha ejercicio={ej(solo.id)} perfil={perfil} bloqueados={[]} />);
    expect(screen.queryByText("Lo acompañan")).toBeNull();
    cleanup();
    const movilidad = BIBLIOTECA.find((e) => e.tipo === "movilidad");
    if (movilidad === undefined) throw new Error("sin movilidad");
    const { container } = render(<Ficha ejercicio={ej(movilidad.id)} perfil={perfil} bloqueados={[]} />);
    expect(container.querySelector(".ficha-principal")).toBeNull();
    expect(screen.getByText("Músculos")).toBeInTheDocument();
  });
});
