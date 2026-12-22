// REQ-F3-03 · TST-F3-057 · TASK-F5-31
// REQ-F3-01 · REQ-F3-02 · REQ-F3-05 · REQ-F3-07 · REQ-F3-06 · REQ-F3-08 · REQ-F3-09 · TST-F3-025 · TST-F3-026 · TST-F3-001 · TST-F3-002 · TST-F3-003 · TST-F3-004 · TST-F3-005 · TST-F3-013 · TST-F3-014 · TST-F3-018 · TST-F3-019 · TST-F3-015 · TST-F3-017 · TST-F3-020 · TST-F3-021 · TST-F3-022 · TST-F3-023 · TST-F3-024 · TASK-F3-01 · TASK-F3-03 · TASK-F3-04 · TASK-D4-10 · TASK-D4-33 · TASK-D4-34 · TST-F3-027 · TASK-F3-05 · TASK-F3-06 · TST-F3-034 · TST-F3-035 · TST-F3-036 · TASK-D4-57 · TST-F3-037 · TST-F3-038 · TST-F3-039 · TASK-D4-58 · TASK-D4-61 · REQ-F3-04 · TST-F3-041 · TASK-D4-64
// TST-F3-042 · TASK-F3-09 · TST-F3-045 · TST-F3-046 · TST-F3-047 · TASK-D4-76 · DES-D4-52 · TST-F3-051 · TST-F3-052 · TASK-D3-15 · DES-D4-53 · DES-F3-03
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ejercicioPorId, nombreDe } from "../../catalogo/biblioteca";
import { GUIAS_MOVILIDAD, GUIAS_POSTURA, guiaDe, OBJETIVOS_POSTURA } from "../../catalogo/guias";
import { guiaNuevaDe } from "../../catalogo/guiasNuevas";
import { conTextos } from "../../catalogo/textosFicha";
import {
  EJERCICIOS_BASE,
  type MarcaPedible,
  MEDICIONES_MOVILIDAD,
  MEDICIONES_POSTURA,
  PRUEBAS_MOVILIDAD,
  PRUEBAS_POSTURA,
} from "../../data/tests";
import { AVISO_SIN_TEST, armarCalentamiento } from "../../domain/calentamiento";
import type { TestFisico } from "../../domain/tipos";
import css from "../../ui/tema.css?inline";
import { GuiaTest } from "./GuiaTest";
import {
  AvisoPararMarcas,
  AYUDA_BARRA_TOTAL,
  AYUDA_LASTRE,
  AYUDA_PESO,
  AYUDA_POR_MANCUERNA,
  agruparCuandoParar,
  MarcasFuerza,
} from "./MarcasFuerza";
import { estrenoDe, Resultado, TEXTO_CERO_FLEXIONES } from "./Resultado";
import { MENSAJE_ELEGIR, NOTA_DEL_TEST, TestMovilidad } from "./TestMovilidad";
import { TestPostura } from "./TestPostura";

afterEach(cleanup);

const T0 = new Date(2026, 10, 2, 12, 0).getTime();

describe("pantallas del recorrido (REQ-F3-01, REQ-F3-05)", () => {
  const conLados = (n: number): TestFisico => ({
    id: "m1",
    tipo: "movilidad",
    fecha: T0,
    valores: Object.fromEntries(MEDICIONES_MOVILIDAD.slice(0, n).map((k) => [k, 2])),
    completo: false,
    pesoCorporal: null,
  });

  it("TST-F3-018 con 6 de 10 mediciones guardadas, la pantalla retoma en la séptima", () => {
    render(<TestMovilidad test={conLados(6)} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    expect(screen.getByText(/Medición 7 de 10/)).toBeInTheDocument();
  });

  it("TST-F3-002 en isquiotibiales derecho, avanzar sin elegir pide elegir un puntaje o saltear y no avanza", () => {
    // Las mediciones 1 a 7 (hasta isquiotibiales izquierdo) están hechas: la 8 es isquiotibiales derecho.
    const alMedir = vi.fn();
    render(<TestMovilidad test={conLados(7)} alMedir={alMedir} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    expect(screen.getByRole("heading", { name: /Isquiotibiales, lado derecho/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ELEGIR);
    expect(alMedir).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: /Isquiotibiales, lado derecho/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Saltear esta" })).toBeInTheDocument();
  });

  it("TST-F3-002 'Saltear esta' y 'Seguir' van en la fila común con el principal a la derecha y 'Terminar después' debajo (TASK-D4-61)", () => {
    render(<TestMovilidad test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const seguir = screen.getByRole("button", { name: "Seguir" });
    const saltear = screen.getByRole("button", { name: "Saltear esta" });
    const fila = seguir.parentElement as HTMLElement;
    expect(fila).toHaveClass("fila-botones");
    expect(saltear.parentElement).toBe(fila);
    expect(fila.lastElementChild).toBe(seguir);
    const despues = screen.getByRole("button", { name: "Terminar después" });
    expect(fila.contains(despues)).toBe(false);
    expect(fila.compareDocumentPosition(despues) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("TST-F3-002 cada pantalla recuerda parar ante dolor, tiene 5 puntajes y botones de 44 px", () => {
    render(<TestMovilidad test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    expect(screen.getByText(/Si duele, pará y marcá hasta donde llegaste/)).toBeInTheDocument();
    const puntajes = screen.getAllByRole("button", { pressed: false });
    expect(puntajes).toHaveLength(5);
    // Los puntajes toman su alto mínimo de la hoja de estilos (D83); el resto, del estilo compartido.
    expect(css).toMatch(/\.medicion-puntaje \{[^}]*min-height: 44px/);
    for (const b of screen.getAllByRole("button")) {
      if (b.classList.contains("medicion-puntaje")) continue;
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    }
  });

  it("TST-F3-027 el test de movilidad dice cómo medir sin compensar y el chequeo de postura aclara que no es un diagnóstico", () => {
    render(<TestMovilidad test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    expect(screen.getByText(NOTA_DEL_TEST.movilidad)).toBeInTheDocument();
    expect(NOTA_DEL_TEST.movilidad).toMatch(/sin compensar/);
    cleanup();
    render(<TestPostura test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    expect(screen.getByText(NOTA_DEL_TEST.postura)).toBeInTheDocument();
    expect(NOTA_DEL_TEST.postura).toMatch(/ni es un diagnóstico/);
    cleanup();
    // Cada consigna de movilidad nombra al menos una compensación a evitar.
    for (const p of PRUEBAS_MOVILIDAD) expect(p.consigna, p.clave).toMatch(/ sin | ni /);
  });

  it("TST-F3-001 cada una de las 10 mediciones de movilidad muestra su imagen guía, con la consigna como nombre", () => {
    for (let n = 0; n < MEDICIONES_MOVILIDAD.length; n++) {
      const clave = MEDICIONES_MOVILIDAD[n] as string;
      expect(guiaDe("movilidad", clave), clave).toBeDefined();
      render(<TestMovilidad test={conLados(n)} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
      const consigna = PRUEBAS_MOVILIDAD[n]?.consigna ?? "";
      const guias = screen.getAllByRole("img");
      expect(guias).toHaveLength(1);
      expect(guias[0]?.getAttribute("aria-label")).toContain(`Imagen guía: ${consigna}`);
      expect(guias[0]?.querySelector("svg")).not.toBeNull();
      // La marca se dibuja de verdad, y la leyenda de los puntos solo aparece donde hay puntos.
      const conPuntos = /^(hombros|isquiotibiales)_/.test(clave);
      expect(
        guias[0]?.querySelector(conPuntos ? '[data-marca="puntaje"]' : '[data-marca="aro"]'),
        clave,
      ).not.toBeNull();
      expect(screen.queryByText(/Cada punto marca dónde empieza el puntaje/) !== null, clave).toBe(conPuntos);
      expect(screen.queryByText("Qué mide:")).toBeNull();
      for (const camino of guias[0]?.querySelectorAll("path") ?? [])
        expect(camino.getAttribute("d")).not.toMatch(/NaN|Infinity/);
      cleanup();
    }
    // Los dos lados de una zona comparten la guía.
    expect(guiaDe("movilidad", "hombros_izq")).toBe(guiaDe("movilidad", "hombros_der"));
    // D104: hombros e isquiotibiales traen un punto por puntaje, numerados de 1 a 4; las demás, un aro.
    for (const clave of MEDICIONES_MOVILIDAD) {
      const equipo = guiaDe("movilidad", clave)?.equipo ?? [];
      const numeros = equipo.flatMap((e) => (e.tipo === "puntaje" ? [e.numero] : []));
      const aros = equipo.filter((e) => e.tipo === "aro");
      if (/^(hombros|isquiotibiales)_/.test(clave)) {
        expect(numeros, clave).toEqual([1, 2, 3, 4]);
        expect(aros, clave).toHaveLength(0);
      } else {
        expect(numeros, clave).toEqual([]);
        expect(aros, clave).toHaveLength(1);
      }
    }
    expect(guiaDe("movilidad", "codos_izq")).toBeUndefined();
  });

  it("TST-F3-004 cada uno de los 3 ítems de postura muestra su imagen guía contra la pared", () => {
    for (let n = 0; n < MEDICIONES_POSTURA.length; n++) {
      const test: TestFisico = {
        id: "p1",
        tipo: "postura",
        fecha: T0,
        valores: Object.fromEntries(MEDICIONES_POSTURA.slice(0, n).map((k) => [k, 2])),
        completo: false,
        pesoCorporal: null,
      };
      const guia = guiaDe("postura", MEDICIONES_POSTURA[n] as string);
      expect(
        guia?.equipo?.some((e) => e.tipo === "pared"),
        MEDICIONES_POSTURA[n],
      ).toBe(true);
      render(<TestPostura test={test} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
      expect(screen.getByRole("img").getAttribute("aria-label")).toContain(
        `Imagen guía: ${PRUEBAS_POSTURA[n]?.consigna ?? ""}`,
      );
      // D104: un aro sobre lo que hay que mirar, y debajo qué mide el ítem y qué se busca ver.
      expect(
        guia?.equipo?.filter((e) => e.tipo === "aro"),
        MEDICIONES_POSTURA[n],
      ).toHaveLength(1);
      expect(screen.getByRole("img").querySelector('[data-marca="aro"]')).not.toBeNull();
      const objetivo = OBJETIVOS_POSTURA[MEDICIONES_POSTURA[n] as string];
      expect(objetivo, MEDICIONES_POSTURA[n]).toBeDefined();
      expect(screen.getByText("Qué mide:").parentElement).toHaveTextContent(objetivo?.mide ?? "?");
      expect(screen.getByText("Qué buscás ver:").parentElement).toHaveTextContent(objetivo?.buscas ?? "?");
      expect(screen.queryByText(/Cada punto marca/)).toBeNull();
      cleanup();
    }
    // La clave "hombros" existe en los dos tests y no se cruzan.
    expect(guiaDe("postura", "hombros")).not.toBe(guiaDe("movilidad", "hombros_izq"));
  });

  it("TST-F3-004 la postura se mide con 3 pantallas de 0 a 3", () => {
    render(<TestPostura test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    expect(screen.getByText(/Medición 1 de 3/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(4);
  });

  it("TST-F3-004 respondiendo 2, 1 y 3 se guardan cabeza, hombros y zona lumbar, y no se pregunta por la pelvis", async () => {
    const alMedir = vi.fn();
    const alTerminar = vi.fn();
    const valores: Record<string, number> = {};
    const conValores = (): TestFisico => ({
      id: "p1",
      tipo: "postura",
      fecha: T0,
      valores: { ...valores },
      completo: false,
      pesoCorporal: null,
    });
    const { rerender } = render(
      <TestPostura test={null} alMedir={alMedir} alTerminar={alTerminar} alPosponer={vi.fn()} />,
    );
    for (const [clave, valor] of [
      ["cabeza", 2],
      ["hombros", 1],
      ["lumbar", 3],
    ] as const) {
      expect(screen.queryByRole("heading", { name: /Pelvis/i })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${valor}:`) }));
      fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
      await waitFor(() => expect(alMedir).toHaveBeenLastCalledWith(clave, valor));
      valores[clave] = valor;
      rerender(<TestPostura test={conValores()} alMedir={alMedir} alTerminar={alTerminar} alPosponer={vi.fn()} />);
    }
    expect(alMedir.mock.calls).toEqual([
      ["cabeza", 2],
      ["hombros", 1],
      ["lumbar", 3],
    ]);
    // REQ-F3-09: al guardar la última sigue solo al resultado con 3 de 3 guardadas (la confirmación la muestra el resultado).
    expect(alTerminar).toHaveBeenCalledOnce();
    expect(alTerminar).toHaveBeenCalledWith({ hechas: 3, total: 3 });
    // Un rerender con el test ya completo no vuelve a avisar (no navega dos veces).
    rerender(<TestPostura test={conValores()} alMedir={alMedir} alTerminar={alTerminar} alPosponer={vi.fn()} />);
    expect(alTerminar).toHaveBeenCalledOnce();
    expect(screen.queryByText(/pelvis/i)).toBeNull();
  });

  it("TST-F3-025 en la medición 7 de 10 hay una barra 7 sobre 10 y los puntajes son botones de 44 px que quedan marcados al tocarlos", () => {
    render(<TestMovilidad test={conLados(6)} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const barra = screen.getByRole("progressbar");
    expect(barra).toHaveAttribute("aria-valuenow", "7");
    expect(barra).toHaveAttribute("aria-valuemax", "10");
    expect(screen.getByText(/Medición 7 de 10/)).toBeInTheDocument();
    const puntaje = screen.getByRole("button", { name: /^2:/ });
    expect(puntaje).toHaveClass("medicion-puntaje");
    expect(css).toMatch(/\.medicion-puntaje \{[^}]*min-height: 44px/);
    expect(puntaje).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(puntaje);
    expect(puntaje).toHaveAttribute("aria-pressed", "true");
  });

  it("TST-F3-025 en iPhone un toque marca el puntaje: tocar no cambia estilos de hover y la guía animada nunca llega a opacidad 0", () => {
    // Bug del grupo de prueba (2026-12-11): en iPhone, a veces había que tocar dos veces. Safari retiene el clic si al tocar
    // (el toque hace de hover) ve contenido que aparece: el hover de los botones y las capas de la guía que vuelven de 0.
    const sinMedia = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, "");
    expect(sinMedia).not.toMatch(/^button[^{,]*:hover/m);
    const soloMouse = css.match(/@media \(hover: hover\) \{((?:[^{}]*\{[^}]*\})*)\s*\}/)?.[1] ?? "";
    expect(soloMouse).toMatch(/button:hover:not\(:disabled\) \{/);
    for (const nombre of ["fig-a", "fig-b"]) {
      const cuadros = css.match(new RegExp(`@keyframes ${nombre} \\{((?:[^{}]*\\{[^}]*\\})*)\\s*\\}`))?.[1] ?? "";
      const opacidades = [...cuadros.matchAll(/opacity: ([\d.]+)/g)].map((m) => Number(m[1]));
      expect(opacidades.length).toBeGreaterThan(0);
      expect(Math.min(...opacidades)).toBeGreaterThan(0);
      expect(Math.min(...opacidades)).toBeLessThan(0.01);
    }
  });

  it("TST-F3-026 sin elegir puntaje, Seguir avisa, no guarda y la barra no avanza", () => {
    const alMedir = vi.fn();
    render(<TestMovilidad test={conLados(6)} alMedir={alMedir} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ELEGIR);
    expect(alMedir).not.toHaveBeenCalled();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "7");
  });

  it("TST-F3-002 elegir un puntaje y tocar Seguir guarda esa medición con ese valor", async () => {
    const alMedir = vi.fn().mockResolvedValue(undefined);
    render(<TestMovilidad test={null} alMedir={alMedir} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /^3:/ }));
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await waitFor(() => expect(alMedir).toHaveBeenCalledWith("hombros_izquierdo", 3));
  });

  it("TST-F3-013 se puede saltear una pantalla o terminar después y seguir sin hacer el test", () => {
    const alPosponer = vi.fn();
    render(<TestMovilidad test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={alPosponer} />);
    fireEvent.click(screen.getByRole("button", { name: "Saltear esta" }));
    expect(screen.getByText(/Medición 2 de 10/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Terminar después" }));
    expect(alPosponer).toHaveBeenCalledOnce();
  });

  it("TST-F3-013 TST-F3-042 si se saltean todas el recorrido termina y pasa solo al resultado, sin escribir nada", () => {
    const alTerminar = vi.fn();
    const alMedir = vi.fn();
    render(
      <StrictMode>
        <TestPostura test={null} alMedir={alMedir} alTerminar={alTerminar} alPosponer={vi.fn()} />
      </StrictMode>,
    );
    for (let i = 0; i < MEDICIONES_POSTURA.length; i++)
      fireEvent.click(screen.getByRole("button", { name: "Saltear esta" }));
    // Una sola vez aunque StrictMode corra los efectos dos veces, y sin la pantalla vieja con su botón.
    expect(alTerminar).toHaveBeenCalledOnce();
    expect(alTerminar).toHaveBeenCalledWith({ hechas: 0, total: MEDICIONES_POSTURA.length });
    expect(screen.queryByRole("button", { name: "Ver resultado" })).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(alMedir).not.toHaveBeenCalled();
  });

  it("TST-F3-014 sin test de movilidad, el calentamiento es general, dice que falta el test y no inventa una zona débil", () => {
    const c = armarCalentamiento(
      { lugar: "gimnasio", equipo: [], experiencia: "intermedio", minutosPorSesion: 45, zonasSensibles: ["ninguna"] },
      [],
      [],
    );
    expect(c.general).toBe(true);
    expect(c.aviso).toBe(AVISO_SIN_TEST);
    expect(c.zonas).toEqual([]);
  });
});

describe("guías de los tests con las ilustraciones nuevas (REQ-F3-01, REQ-F3-02, DES-D4-52)", () => {
  afterEach(() => vi.unstubAllGlobals());
  const conMovilidad = (n: number): TestFisico => ({
    id: "m1",
    tipo: "movilidad",
    fecha: T0,
    valores: Object.fromEntries(MEDICIONES_MOVILIDAD.slice(0, n).map((k) => [k, 2])),
    completo: false,
    pesoCorporal: null,
  });
  const pedirReducir = (reducir: boolean) =>
    vi.stubGlobal("matchMedia", (q: string) => ({
      matches: reducir && q.includes("prefers-reduced-motion"),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
  /** Los centros de los puntos de puntaje dibujados, con su número. */
  const puntosDibujados = (raiz: Element) =>
    [...raiz.querySelectorAll('[data-marca="puntaje"]')].map((g) => ({
      x: Number(g.querySelector("circle")?.getAttribute("cx")),
      y: Number(g.querySelector("circle")?.getAttribute("cy")),
      numero: g.querySelector("text")?.textContent,
    }));

  it("TST-F3-045 en la medición 'Cabeza' del chequeo de postura se ve la ilustración nueva, con el aro sobre la cabeza en cada figura", () => {
    expect(MEDICIONES_POSTURA[0]).toBe("cabeza");
    const nueva = guiaNuevaDe("postura", "cabeza");
    expect(nueva).toBeDefined();
    render(<TestPostura test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const guia = screen.getByRole("img");
    expect(guia.getAttribute("aria-label")).toContain(`Imagen guía: ${PRUEBAS_POSTURA[0]?.consigna ?? "?"}`);
    expect(guia).toHaveClass("ilustracion-nueva");
    // Dos capas de la misma imagen empaquetada (viene con la app), sin el aviso de errores de las ilustraciones nuevas.
    const imagenes = [...guia.querySelectorAll("img")];
    expect(imagenes).toHaveLength(2);
    for (const img of imagenes) expect(img.getAttribute("src")).toBe(nueva?.url);
    expect(screen.queryByText(/pueden tener errores/)).toBeNull();
    // Cada capa lleva su aro, en el lugar medido de su figura, y se anima con ella.
    for (const [figura, clase] of [
      ["inicio", "fig-a"],
      ["final", "fig-b"],
    ] as const) {
      const capa = guia.querySelector(`[data-figura="${figura}"]`);
      expect(capa, figura).toHaveClass(clase);
      const aros = capa?.querySelectorAll('[data-marca="aro"]') ?? [];
      expect(aros, figura).toHaveLength(1);
      const marca = nueva?.marca[figura];
      expect(marca?.tipo).toBe("aro");
      if (marca?.tipo === "aro") {
        expect(Number(aros[0]?.getAttribute("cx"))).toBe(marca.centro[0]);
        expect(Number(aros[0]?.getAttribute("cy"))).toBe(marca.centro[1]);
      }
      expect(aros[0]?.getAttribute("stroke")).toBe("var(--marca-imagen)");
    }
    // La marca sobre la imagen usa un color que no cambia con el tema (el fondo de la imagen es claro en los dos).
    expect(css).toMatch(/--marca-imagen: #1e5fa8;/);
    expect(css.match(/--marca-imagen:/g)).toHaveLength(1);
  });

  it("TST-F3-045 tobillos, que ya tiene imagen nueva, la muestra con un aro por figura", () => {
    const n = MEDICIONES_MOVILIDAD.findIndex((k) => k.startsWith("tobillos_"));
    expect(n).toBeGreaterThan(-1);
    render(<TestMovilidad test={conMovilidad(n)} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const guia = screen.getByRole("img");
    expect(guia).toHaveClass("ilustracion-nueva");
    expect(guia.querySelectorAll("img").length).toBeGreaterThan(0);
    expect(guia.querySelectorAll('[data-marca="aro"]')).toHaveLength(2);
  });

  it("TST-F3-046 la figura de contorno de respaldo de cada una de las 8 guías se dibuja entera, con su marca y sin valores rotos", () => {
    const guias = [
      ...Object.entries(GUIAS_MOVILIDAD).map(([z, g]) => ["movilidad", z, g] as const),
      ...Object.entries(GUIAS_POSTURA).map(([i, g]) => ["postura", i, g] as const),
    ];
    expect(guias).toHaveLength(8);
    for (const [tipo, zona, guia] of guias) {
      // Una clave sin imagen nueva fuerza el respaldo con la guía de esa zona.
      const { unmount } = render(
        <GuiaTest tipo={tipo} clave="sin-imagen" nombre={`Imagen guía: ${zona}`} guia={guia} />,
      );
      const figura = screen.getByRole("img");
      expect(figura, zona).toHaveClass("ilustracion");
      const trazos = [...figura.querySelectorAll("path, line, circle, ellipse, rect, polyline, polygon")];
      expect(trazos.length, zona).toBeGreaterThan(0);
      for (const t of trazos)
        for (const at of t.getAttributeNames())
          expect(t.getAttribute(at) ?? "", `${zona} ${t.tagName} ${at}`).not.toMatch(/NaN|undefined|Infinity/);
      expect(figura.querySelector("[data-marca]"), zona).not.toBeNull();
      unmount();
    }
  });

  it("TST-F3-045 el aro de la imagen lleva un halo del fondo debajo, para leerse sobre la pared o el pelo", () => {
    const clave = PRUEBAS_POSTURA[0]?.clave ?? "";
    render(<GuiaTest tipo="postura" clave={clave} nombre="Imagen guía: cabeza" guia={undefined} />);
    const figura = screen.getByRole("img");
    for (const capa of figura.querySelectorAll(".guia-nueva-capa")) {
      const halo = capa.querySelector('[data-halo="aro"]');
      const aro = capa.querySelector('[data-marca="aro"]');
      expect(halo).not.toBeNull();
      expect(halo?.getAttribute("stroke")).toBe("var(--fondo-imagen)");
      expect(Number(halo?.getAttribute("stroke-width"))).toBeGreaterThan(Number(aro?.getAttribute("stroke-width")));
      // El halo va debajo: antes que el aro en el SVG.
      expect(halo?.compareDocumentPosition(aro as Element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    }
  });

  it("TST-F3-046 una guía sin imagen nueva muestra la figura de contorno con su aro y ninguna imagen", () => {
    const clave = MEDICIONES_MOVILIDAD.find((k) => k.startsWith("tobillos_")) ?? "";
    const guia = guiaDe("movilidad", clave);
    expect(guia).toBeDefined();
    // "codos" no tiene imagen nueva: la guía cae en el contorno que se le pasa.
    expect(guiaNuevaDe("movilidad", "codos_izquierdo")).toBeUndefined();
    render(<GuiaTest tipo="movilidad" clave="codos_izquierdo" nombre="Imagen guía: prueba" guia={guia} />);
    const figura = screen.getByRole("img");
    expect(figura).toHaveClass("ilustracion");
    expect(figura).not.toHaveClass("ilustracion-nueva");
    expect(figura.querySelector('[data-marca="aro"]')).not.toBeNull();
    expect(document.querySelector("img")).toBeNull();
  });

  it("TST-F3-046 si la imagen nueva no carga se cambia a la figura de contorno: nunca imagen rota ni recuadro vacío", () => {
    render(<TestMovilidad test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const antes = screen.getByRole("img");
    expect(antes).toHaveClass("ilustracion-nueva");
    const capa = antes.querySelector("img");
    expect(capa).not.toBeNull();
    fireEvent.error(capa as HTMLImageElement);
    const despues = screen.getByRole("img");
    expect(despues).toHaveClass("ilustracion");
    expect(despues.getAttribute("aria-label")).toContain(`Imagen guía: ${PRUEBAS_MOVILIDAD[0]?.consigna ?? "?"}`);
    expect(document.querySelector("img")).toBeNull();
    expect(document.querySelector(".ilustracion-nueva")).toBeNull();
    // La figura de contorno conserva sus puntos de puntaje, del 1 al 4.
    const numeros = new Set(puntosDibujados(despues).map((p) => p.numero));
    expect([...numeros].sort()).toEqual(["1", "2", "3", "4"]);
  });

  it("TST-F3-047 con 'reducir movimiento', hombros muestra la imagen entera y quieta con los 4 puntos numerados en las dos figuras", () => {
    pedirReducir(true);
    const clave = MEDICIONES_MOVILIDAD[0] ?? "";
    expect(clave.startsWith("hombros_")).toBe(true);
    render(<TestMovilidad test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const guia = screen.getByRole("img");
    expect(guia).toHaveClass("ilustracion-nueva");
    // Una sola imagen, sin recorte ni fundido.
    const imagenes = guia.querySelectorAll("img");
    expect(imagenes).toHaveLength(1);
    expect(guia.querySelector(".fig-a, .fig-b, [data-testid='nueva-ventana']")).toBeNull();
    expect((imagenes[0] as HTMLImageElement).style.clipPath).toBe("");
    // Ocho puntos: 1 a 4 sobre la figura de inicio (izquierda) y 1 a 4 sobre la de final (derecha).
    const puntos = puntosDibujados(guia);
    expect(puntos).toHaveLength(8);
    const [, , , , , , corte] = guiaNuevaDe("movilidad", clave)?.recorte ?? [];
    const izquierda = puntos.filter((p) => p.x < (corte ?? 0));
    const derecha = puntos.filter((p) => p.x > (corte ?? 0));
    expect(izquierda.map((p) => p.numero)).toEqual(["1", "2", "3", "4"]);
    expect(derecha.map((p) => p.numero)).toEqual(["1", "2", "3", "4"]);
    for (const p of puntos) expect(Number.isFinite(p.x) && Number.isFinite(p.y), JSON.stringify(p)).toBe(true);
    expect(screen.getByText(/Cada punto marca dónde empieza el puntaje/)).toBeInTheDocument();
  });

  it("TST-F3-047 con movimiento, cada capa lleva solo los puntos de su figura (el borde: nunca los 8 en una capa)", () => {
    pedirReducir(false);
    render(<TestMovilidad test={null} alMedir={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />);
    const guia = screen.getByRole("img");
    for (const figura of ["inicio", "final"]) {
      const capa = guia.querySelector(`[data-figura="${figura}"]`) as HTMLElement;
      expect(capa.style.clipPath, figura).not.toBe("");
      expect(
        puntosDibujados(capa).map((p) => p.numero),
        figura,
      ).toEqual(["1", "2", "3", "4"]);
    }
  });
});

describe("pantalla de resultado (REQ-F3-09, REQ-F3-06, REQ-F3-08)", () => {
  const AHORA = new Date(2026, 11, 2, 12, 0).getTime();
  const test = (
    id: string,
    tipo: TestFisico["tipo"],
    fecha: number,
    valores: Record<string, number>,
    completo = true,
  ): TestFisico => ({
    id,
    tipo,
    fecha,
    valores,
    completo,
    pesoCorporal: null,
  });
  const lados = (zonas: number[], derecho: number[] = zonas): Record<string, number> => {
    const claves = ["hombros", "toracica", "cadera", "isquiotibiales", "tobillos"];
    return Object.fromEntries(
      claves.flatMap((z, i) => [
        [`${z}_izquierdo`, zonas[i] ?? 0],
        [`${z}_derecho`, derecho[i] ?? 0],
      ]),
    );
  };
  const props = (tests: TestFisico[], extra: Partial<Parameters<typeof Resultado>[0]> = {}) => ({
    tests,
    ahoraEf: AHORA,
    descartadoEn: null,
    propuestas: [],
    unidades: "kg" as const,
    alRehacer: vi.fn(),
    alDescartarRetest: vi.fn(),
    alAceptar: vi.fn(),
    alRechazar: vi.fn(),
    ...extra,
  });

  it("TST-F3-022 con zonas 2, 3, 1, 2, 3 ve global 55 y las zonas 50, 75, 25, 50 y 75 con su rango en texto, los días al re-test y la opción de rehacer", () => {
    const alRehacer = vi.fn();
    render(<Resultado {...props([test("m1", "movilidad", AHORA, lados([2, 3, 1, 2, 3]))], { alRehacer })} />);
    const fila = (nombre: RegExp) => screen.getByText(nombre).closest("li");
    expect(fila(/Movilidad \(global\)/)).toHaveTextContent("55");
    expect(fila(/Movilidad \(global\)/)).toHaveTextContent(/rango C/i);
    expect(fila(/^Hombros/)).toHaveTextContent("50");
    expect(fila(/^Hombros/)).toHaveTextContent("rango C");
    expect(fila(/Columna torácica/)).toHaveTextContent("75");
    expect(fila(/Columna torácica/)).toHaveTextContent("rango A");
    expect(fila(/^Cadera/)).toHaveTextContent("25");
    expect(fila(/^Cadera/)).toHaveTextContent("rango D");
    expect(fila(/Isquiotibiales/)).toHaveTextContent("50");
    expect(fila(/Tobillos/)).toHaveTextContent("75");
    // D134: ni "primer test" ni "antes N" en el resultado.
    expect(screen.queryByText(/primer test/)).toBeNull();
    expect(screen.queryByText(/antes \d/)).toBeNull();
    expect(screen.getByText(/Próximo test sugerido en 28 días/)).toBeInTheDocument();
    // Con 28 días por delante no hay sugerencia: la opción de rehacer es el botón de la tarjeta.
    expect(screen.queryByRole("button", { name: "Rehacer ahora" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Rehacer el test de movilidad" }));
    expect(alRehacer).toHaveBeenCalledWith("movilidad");
  });

  it("TST-F3-057 con 0 flexiones dice por dónde empezar, y con 1 o con las flexiones salteadas no", () => {
    const con = (valores: Record<string, number>) =>
      render(<Resultado {...props([test("r1", "resistencia", AHORA, valores)])} />);
    const { unmount } = con({ flexiones: 0, plancha: 40 });
    expect(screen.getByText(TEXTO_CERO_FLEXIONES)).toBeInTheDocument();
    unmount();
    const otra = con({ flexiones: 1, plancha: 40 });
    expect(screen.queryByText(TEXTO_CERO_FLEXIONES)).toBeNull();
    otra.unmount();
    con({ plancha: 40 });
    expect(screen.queryByText(TEXTO_CERO_FLEXIONES)).toBeNull();
  });

  it("TST-F3-023 con la postura salteada, postura figura como sin medir y no como 0", () => {
    render(
      <Resultado
        {...props([
          test("m1", "movilidad", AHORA, lados([2, 3, 1, 2, 3])),
          test("p1", "postura", AHORA, { cabeza: 2 }, false),
        ])}
      />,
    );
    const fila = screen
      .getAllByText(/^Postura$/)
      .map((e) => e.closest("li"))
      .find((li) => li !== null);
    expect(fila).toHaveTextContent("Sin medir");
    expect(fila).not.toHaveTextContent(/\b0\b/);
  });

  it("TST-F3-024 hombros con 4 de un lado y 2 del otro figura con 50 y la marca de asimetría", () => {
    render(<Resultado {...props([test("m1", "movilidad", AHORA, lados([2, 3, 1, 2, 3], [4, 3, 1, 2, 3]))])} />);
    const fila = screen.getByText(/^Hombros/).closest("li");
    expect(fila).toHaveTextContent("50");
    expect(fila).toHaveTextContent("rango C");
    expect(fila).toHaveTextContent("Asimetría entre lados");
  });

  it("TST-F3-015 con un test de hace 28 días ve la sugerencia de re-test sin puntajes anteriores; descartar no bloquea nada y rehacer ahora abre el test de movilidad", () => {
    const hace = AHORA - 28 * 86_400_000;
    const alDescartarRetest = vi.fn();
    const alRehacer = vi.fn();
    render(
      <Resultado
        {...props(
          [
            test("m1", "movilidad", hace, lados([2, 3, 1, 2, 3])),
            test("m0", "movilidad", hace - 60 * 86_400_000, lados([1, 1, 1, 1, 1])),
          ],
          { alDescartarRetest, alRehacer },
        )}
      />,
    );
    expect(screen.getByText(/Pasaron 4 semanas/)).toBeInTheDocument();
    expect(screen.queryByText(/antes \d/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Rehacer ahora" }));
    expect(alRehacer).toHaveBeenCalledWith("movilidad");
    fireEvent.click(screen.getByRole("button", { name: "Ahora no" }));
    expect(alDescartarRetest).toHaveBeenCalledOnce();
  });

  it("TST-F3-034 cada test tiene su tarjeta con puntaje, rango en texto, fecha escrita y un solo botón", () => {
    const FECHA = new Date(2026, 11, 8, 12).getTime();
    const AHORA_8 = FECHA + 86_400_000;
    const previo = FECHA - 60 * 86_400_000;
    render(
      <Resultado
        {...props(
          [
            test("m1", "movilidad", FECHA, lados([2, 3, 1, 2, 3])),
            test("m0", "movilidad", previo, lados([1, 1, 1, 1, 1])),
            test("p1", "postura", FECHA, { cabeza: 3, hombros: 3, lumbar: 3 }),
          ],
          { ahoraEf: AHORA_8 },
        )}
      />,
    );
    const mov = screen.getByRole("region", { name: "Movilidad" });
    expect(mov).toHaveTextContent("8 dic 2026");
    expect(mov).toHaveTextContent("55");
    expect(mov).toHaveTextContent(/rango C/i);
    expect(mov).not.toHaveTextContent(/antes/);
    expect(within(mov).getAllByRole("button")).toHaveLength(1);
    const pos = screen.getByRole("region", { name: "Postura" });
    expect(pos).toHaveTextContent("8 dic 2026");
    expect(pos).not.toHaveTextContent(/primer test/);
    expect(within(pos).getAllByRole("button")).toHaveLength(1);
    expect(within(pos).getByRole("button", { name: "Rehacer el chequeo de postura" })).toBeInTheDocument();
    const res = screen.getByRole("region", { name: "Resistencia" });
    expect(res).toHaveTextContent("Sin medir");
    expect(within(res).getAllByRole("button")).toHaveLength(1);
    const fuerza = screen.getByRole("region", { name: "Fuerza" });
    expect(fuerza).toHaveTextContent("Opcional");
    expect(within(fuerza).getByRole("button", { name: "Cargar marcas de fuerza" })).toBeInTheDocument();
  });

  it("TST-F3-037 con dos tests de movilidad (anterior 25, último 55) se ve 55 y no hay 'antes' ni 'primer test'", () => {
    const FECHA = new Date(2026, 11, 8, 12).getTime();
    render(
      <Resultado
        {...props(
          [
            test("m1", "movilidad", FECHA, lados([2, 3, 1, 2, 3])),
            test("m0", "movilidad", FECHA - 60 * 86_400_000, lados([1, 1, 1, 1, 1])),
          ],
          { ahoraEf: FECHA + 86_400_000 },
        )}
      />,
    );
    expect(screen.getByRole("region", { name: "Movilidad" })).toHaveTextContent("55");
    expect(screen.queryByText(/antes/i)).toBeNull();
    expect(screen.queryByText(/primer test/i)).toBeNull();
  });

  const fuerza = (
    id: string,
    fecha: number,
    valores: Record<string, number>,
    pesoCorporal: number | null,
  ): TestFisico => ({
    id,
    tipo: "fuerza",
    fecha,
    valores,
    completo: true,
    pesoCorporal,
  });

  it("TST-F3-038 con tests de fuerza, la tarjeta muestra la fecha del último y sus marcas, y el botón vuelve a cargar", () => {
    const alRehacer = vi.fn();
    const F1 = new Date(2026, 10, 1, 12).getTime();
    const F2 = new Date(2026, 11, 8, 12).getTime();
    render(
      <Resultado
        {...props(
          [fuerza("f2", F2, { sentadilla: 10130, dominada: 12000 }, 75), fuerza("f1", F1, { sentadilla: 7000 }, 75)],
          { alRehacer, ahoraEf: F2 + 86_400_000 },
        )}
      />,
    );
    const tarjeta = screen.getByRole("region", { name: "Fuerza" });
    expect(tarjeta).toHaveTextContent("8 dic 2026");
    expect(tarjeta).not.toHaveTextContent("Opcional");
    expect(tarjeta).toHaveTextContent(nombreDe("EJ-001") ?? "?");
    expect(tarjeta).toHaveTextContent("101,3");
    expect(tarjeta).not.toHaveTextContent("70");
    expect(tarjeta).toHaveTextContent(/1RM estimado con 45 kg de lastre/);
    // TASK-F3-09: las marcas recién guardadas se ven acá, así que la nota de no probar el máximo va con ellas.
    expect(tarjeta).toHaveTextContent("Es una estimación a partir de tu serie: no hace falta probarla.");
    expect(within(tarjeta).queryByRole("button", { name: "Cargar marcas de fuerza" })).toBeNull();
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Actualizar marcas de fuerza" }));
    expect(alRehacer).toHaveBeenCalledWith("fuerza");
  });

  it("TST-F3-039 sin tests de fuerza queda el chip Opcional y el botón de cargar; una clave sin nombre no se muestra y sin peso corporal la dominada es una marca común", () => {
    const alRehacer = vi.fn();
    const { unmount } = render(<Resultado {...props([], { alRehacer })} />);
    const vacia = screen.getByRole("region", { name: "Fuerza" });
    expect(vacia).toHaveTextContent("Opcional");
    fireEvent.click(within(vacia).getByRole("button", { name: "Cargar marcas de fuerza" }));
    expect(alRehacer).toHaveBeenCalledWith("fuerza");
    unmount();
    const F = new Date(2026, 11, 8, 12).getTime();
    render(
      <Resultado
        {...props([fuerza("f1", F, { dominada: 12000, "clave-rara": 9000 }, null)], { ahoraEf: F + 86_400_000 })}
      />,
    );
    const tarjeta = screen.getByRole("region", { name: "Fuerza" });
    expect(tarjeta).toHaveTextContent("120");
    expect(tarjeta).not.toHaveTextContent(/lastre/);
    expect(tarjeta).not.toHaveTextContent("clave-rara");
    expect(within(tarjeta).getAllByRole("listitem")).toHaveLength(1);
  });

  it("TST-F3-035 faltan 27 días: se lee el próximo test sin botón de rehacer ahora y los puntos de cada rango salen una sola vez, plegados", () => {
    const hace = AHORA - 1 * 86_400_000;
    render(<Resultado {...props([test("m1", "movilidad", hace, lados([2, 3, 1, 2, 3]))])} />);
    expect(screen.getByText("Próximo test sugerido en 27 días.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Rehacer ahora" })).toBeNull();
    const detalle = screen.getByText("Qué significa cada rango").closest("details");
    expect(detalle).not.toBeNull();
    expect(detalle).not.toHaveAttribute("open");
    for (const puntos of ["0 a 19", "20 a 39", "40 a 59", "60 a 74", "75 a 89", "90 a 100"]) {
      const todos = screen.getAllByText(puntos);
      expect(todos).toHaveLength(1);
      expect(detalle).toContainElement(todos[0] ?? null);
    }
  });

  it("TST-F3-035 con el test de hace 29 días y la sugerencia descartada se lee 'Ya podés rehacer tus tests.' sin botón", () => {
    const hace = AHORA - 29 * 86_400_000;
    render(
      <Resultado {...props([test("m1", "movilidad", hace, lados([2, 3, 1, 2, 3]))], { descartadoEn: "2026-11-30" })} />,
    );
    expect(screen.getByText("Ya podés rehacer tus tests.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Rehacer ahora" })).toBeNull();
  });

  it("TST-F3-017 con la sugerencia descartada esta semana no se muestra", () => {
    const hace = AHORA - 40 * 86_400_000;
    render(
      <Resultado {...props([test("m1", "movilidad", hace, lados([2, 3, 1, 2, 3]))], { descartadoEn: "2026-11-30" })} />,
    );
    expect(screen.queryByText(/Pasaron 4 semanas/)).toBeNull();
  });

  it("TST-F3-020 el test nuevo muestra 'Esto cambia en tu plan' con la propuesta del calentamiento y la rutina no cambia sola", () => {
    const alAceptar = vi.fn();
    const alRechazar = vi.fn();
    render(
      <Resultado
        {...props([test("m1", "movilidad", AHORA, lados([0, 3, 3, 3, 3]))], {
          propuestas: [{ id: "calentamiento:hombros|toracica", tipo: "calentamiento", a: ["hombros", "toracica"] }],
          alAceptar,
          alRechazar,
        })}
      />,
    );
    expect(screen.getByRole("heading", { name: "Esto cambia en tu plan" })).toBeInTheDocument();
    expect(alAceptar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Rechazar" }));
    expect(alRechazar).toHaveBeenCalledOnce();
    expect(alAceptar).not.toHaveBeenCalled();
  });

  it("TST-F3-042 al llegar recién guardado se estrena solo la tarjeta del test nuevo; abriendo el resultado de otro modo, ninguna", () => {
    const viejo = test("m1", "movilidad", AHORA - 86_400_000, lados([2, 3, 1, 2, 3]));
    const nuevo = test("p1", "postura", AHORA, { cabeza: 3, hombros: 3, lumbar: 3 });
    expect(estrenoDe([viejo, nuevo], "Chequeo de postura guardado: 3 de 3 mediciones.")).toBe("postura");
    expect(estrenoDe([viejo, nuevo], null)).toBeNull();
    expect(estrenoDe([viejo, nuevo], "Chequeo de postura sin mediciones: no se guardó ninguna.")).toBeNull();
    expect(estrenoDe([viejo, { ...nuevo, tipo: "fuerza" }], "Marcas guardadas.")).toBeNull();
    const { container } = render(
      <Resultado {...props([viejo, nuevo], { confirmacion: "Chequeo de postura guardado: 3 de 3 mediciones." })} />,
    );
    const pos = screen.getByRole("region", { name: "Postura" });
    expect(pos.querySelector(".resultado-principal")).toHaveAttribute("data-estreno", "true");
    expect(pos.querySelector(".resultado-barra")).toHaveAttribute("data-estreno", "true");
    // El número que cuenta es solo dibujo: el lector lee el puntaje final.
    expect(pos.querySelector(".resultado-numero")).toHaveAttribute("aria-hidden", "true");
    expect(pos.querySelector(".resultado-principal .solo-lector")?.textContent).toMatch(/^\d+$/);
    const mov = screen.getByRole("region", { name: "Movilidad" });
    expect(mov.querySelector(".resultado-principal")).not.toHaveAttribute("data-estreno");
    expect(container.querySelectorAll("[data-estreno]")).toHaveLength(2);
  });

  it("TST-F3-042 la barra se llena y la insignia cae como sello solo con transform y opacity, con movimiento permitido", () => {
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: no-preference\) \{\s*\.resultado-barra\[data-estreno\] > span \{[^}]*animation: resultado-llena/,
    );
    expect(css).toMatch(/\.resultado-principal\[data-estreno\] \.resultado-sello \{[^}]*animation: resultado-sella/);
    for (const nombre of ["resultado-llena", "resultado-sella"]) {
      const pasos = new RegExp(`@keyframes ${nombre} \\{([\\s\\S]*?)\\n\\}`).exec(css)?.[1] ?? "";
      expect(pasos).toMatch(/transform/);
      expect(pasos).not.toMatch(/width|height|top|left|margin/);
    }
  });
});

describe("marcas de fuerza: Cuándo parar una sola vez arriba (REQ-F3-04, TASK-D4-64)", () => {
  /** El texto del catálogo, sin copiarlo. */
  const pararDe = (id: string): string => {
    const base = ejercicioPorId(id);
    if (base === undefined) throw new Error(`Sin ficha: ${id}`);
    return conTextos(base).cuandoParar;
  };
  const TODOS: MarcaPedible[] = Object.entries(EJERCICIOS_BASE).map(([clave, ejercicioId]) => ({ clave, ejercicioId }));

  it("TST-F3-041 agruparCuandoParar: textos iguales quedan una vez, uno distinto suma otro grupo con su nombre", () => {
    const a = "Texto A";
    const b = "Texto B";
    expect(
      agruparCuandoParar([
        { nombre: "Sentadilla", texto: a },
        { nombre: "Peso muerto", texto: a },
      ]),
    ).toEqual([{ nombres: ["Sentadilla", "Peso muerto"], texto: a }]);
    const dos = agruparCuandoParar([
      { nombre: "Sentadilla", texto: a },
      { nombre: "Dominadas", texto: b },
      { nombre: "Peso muerto", texto: a },
    ]);
    expect(dos).toEqual([
      { nombres: ["Sentadilla", "Peso muerto"], texto: a },
      { nombres: ["Dominadas"], texto: b },
    ]);
    expect(agruparCuandoParar([])).toEqual([]);
  });

  it("TST-F3-041 ningún texto del catálogo se pierde ni se edita al agrupar", () => {
    const items = TODOS.map((p) => ({ nombre: p.clave, texto: pararDe(p.ejercicioId) }));
    const grupos = agruparCuandoParar(items);
    const distintos = new Set(items.map((i) => i.texto));
    expect(grupos.map((g) => g.texto).sort()).toEqual([...distintos].sort());
    // Cada ejercicio figura en el grupo de su texto, exactamente una vez.
    for (const i of items) {
      expect(grupos.filter((g) => g.nombres.includes(i.nombre))).toEqual([expect.objectContaining({ texto: i.texto })]);
    }
  });

  it("TST-F3-041 el aviso está una sola vez arriba de la lista, a la vista y con el texto de cada ejercicio pedible", () => {
    const { container } = render(
      <MarcasFuerza pedibles={TODOS} unidades="kg" alGuardar={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />,
    );
    const titulos = screen.getAllByText("Cuándo parar");
    expect(titulos).toHaveLength(1);
    const aviso = (titulos[0] as HTMLElement).closest(".aviso-parar");
    if (!(aviso instanceof HTMLElement)) throw new Error("Sin caja de aviso");
    // A la vista: fuera de todo plegable.
    expect(aviso.closest("details")).toBeNull();
    // Antes del primer ejercicio en el documento.
    const primero = container.querySelector("li");
    if (primero === null) throw new Error("Sin ejercicios");
    expect(aviso.compareDocumentPosition(primero) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Cada texto del catálogo se lee entero en el aviso, y no se repite en ningún otro lado de la pantalla.
    for (const p of TODOS) {
      const texto = pararDe(p.ejercicioId);
      expect(texto.trim().length).toBeGreaterThan(0);
      expect(aviso.textContent).toContain(texto);
      const nodos = screen.getAllByText((_, el) => el?.tagName === "P" && (el.textContent ?? "").includes(texto));
      expect(nodos).toHaveLength(1);
      expect(aviso.contains(nodos[0] ?? null)).toBe(true);
    }
    // Hoy todos los textos son iguales: va el texto solo, sin nombres delante.
    expect(new Set(TODOS.map((p) => pararDe(p.ejercicioId))).size).toBe(1);
    expect(within(aviso).queryByText((_, el) => el?.tagName === "STRONG")).toBeNull();
  });

  it("TST-F3-041 con varios textos distintos, cada uno aparece entero una sola vez con los nombres de sus ejercicios delante", () => {
    const grupos = agruparCuandoParar([
      { nombre: "Sentadilla", texto: "Texto A del catálogo." },
      { nombre: "Dominadas", texto: "Texto B del catálogo." },
      { nombre: "Peso muerto", texto: "Texto A del catálogo." },
    ]);
    expect(grupos).toHaveLength(2);
    const { container } = render(<AvisoPararMarcas grupos={grupos} />);
    const aviso = container.querySelector(".aviso-parar");
    if (!(aviso instanceof HTMLElement)) throw new Error("Sin caja de aviso");
    expect(within(aviso).getAllByText("Cuándo parar")).toHaveLength(1);
    for (const g of grupos) {
      const parrafos = Array.from(aviso.querySelectorAll("p")).filter((p) => (p.textContent ?? "").includes(g.texto));
      expect(parrafos).toHaveLength(1);
      const [p] = parrafos;
      if (p === undefined) throw new Error("Sin párrafo");
      const nombres = p.querySelector("strong");
      if (nombres === null) throw new Error("Sin nombres delante");
      // Los nombres van antes del texto y son los de sus ejercicios.
      expect((p.textContent ?? "").indexOf(nombres.textContent ?? "")).toBe(0);
      for (const n of g.nombres) expect(nombres.textContent).toContain(n);
      // El texto no se repite en otro párrafo.
      expect((aviso.textContent ?? "").split(g.texto)).toHaveLength(2);
    }
  });

  it("TST-F3-041 cada 'Cómo se hace' arranca cerrado, sin el aviso adentro, y se abre con un toque", () => {
    render(
      <MarcasFuerza pedibles={TODOS} unidades="kg" alGuardar={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />,
    );
    const resumenes = screen.getAllByText("Cómo se hace");
    expect(resumenes).toHaveLength(TODOS.length);
    for (const r of resumenes) {
      const detalle = r.closest("details");
      if (detalle === null) throw new Error("Sin plegable");
      expect(detalle).not.toHaveAttribute("open");
      expect(detalle.querySelector(".aviso-parar")).toBeNull();
      fireEvent.click(r);
      expect(detalle).toHaveAttribute("open");
    }
  });
});

describe("marcas de fuerza: la carga de barra es el total (REQ-F3-04, D138)", () => {
  const TODOS: MarcaPedible[] = Object.entries(EJERCICIOS_BASE).map(([clave, ejercicioId]) => ({ clave, ejercicioId }));
  const pantallaMarcas = () =>
    render(
      <MarcasFuerza pedibles={TODOS} unidades="kg" alGuardar={vi.fn()} alTerminar={vi.fn()} alPosponer={vi.fn()} />,
    );

  it("TST-F3-051 en sentadilla, peso muerto, press banca y press militar con barra el campo de carga dice que es el total", () => {
    pantallaMarcas();
    expect(AYUDA_BARRA_TOTAL).toBe("Anotá el total: barra más discos.");
    for (const clave of ["sentadilla", "peso-muerto", "press-banca", "press-militar"]) {
      const id = EJERCICIOS_BASE[clave] ?? "";
      expect(ejercicioPorId(id)?.equipo).toBe("barra");
      const campo = screen.getByLabelText(`Carga de ${nombreDe(id)}`);
      expect(campo).toHaveAccessibleDescription(AYUDA_BARRA_TOTAL);
    }
  });

  it("TST-F3-052 las dominadas y los ejercicios con mancuernas o máquina no dicen 'barra más discos'", () => {
    pantallaMarcas();
    const dominada = screen.getByLabelText(/^Lastre de /);
    expect(dominada).toHaveAccessibleDescription(AYUDA_LASTRE);
    const remo = screen.getByLabelText(/^Carga por mancuerna de /);
    expect(remo).toHaveAccessibleDescription(AYUDA_POR_MANCUERNA);
    const prensa = screen.getByLabelText(`Carga de ${nombreDe(EJERCICIOS_BASE.prensa ?? "")}`);
    expect(prensa).not.toHaveAccessibleDescription(AYUDA_BARRA_TOTAL);
    // Solo los ejercicios con barra la muestran.
    const conBarra = TODOS.filter((p) => ejercicioPorId(p.ejercicioId)?.equipo === "barra").length;
    expect(screen.getAllByText(AYUDA_BARRA_TOTAL)).toHaveLength(conBarra);
  });

  it("TST-F3-051 las tres ayudas (barra, mancuerna y lastre) van en la etiqueta con ícono de DES-D4-53", () => {
    pantallaMarcas();
    const iconos: [string, string][] = [
      [AYUDA_BARRA_TOTAL, "barra"],
      [AYUDA_POR_MANCUERNA, "mancuerna"],
      [AYUDA_LASTRE, "lastre"],
    ];
    for (const [texto, icono] of iconos) {
      const [el] = screen.getAllByText(texto);
      expect(el, texto).toHaveClass("etiqueta-peso");
      expect(el?.querySelector("svg"), texto).toHaveAttribute("data-icono", icono);
      expect(el?.querySelector("svg"), texto).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("TST-F3-051 el peso corporal va en su tarjeta con balanza, su ayuda a la vista y la unidad al lado", () => {
    pantallaMarcas();
    const campo = screen.getByLabelText("Peso corporal");
    const tarjeta = campo.closest(".peso-corporal");
    expect(tarjeta).not.toBeNull();
    expect(tarjeta?.querySelector("svg")).toHaveAttribute("data-icono", "balanza");
    expect(tarjeta?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(campo).toHaveClass("peso-corporal-campo");
    expect(tarjeta).toHaveTextContent(AYUDA_PESO);
    expect(campo.parentElement?.querySelector(".peso-corporal-unidad")).toHaveTextContent("kg");
  });
});
