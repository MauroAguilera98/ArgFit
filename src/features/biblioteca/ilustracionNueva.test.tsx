// REQ-F2-18 · TST-F2-052 · TST-F2-060 · TST-F2-061 · TST-F2-062 · TASK-D4-66 · TASK-D4-67 · DES-D4-42
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MOVIMIENTO_NUEVAS, type RecorteNueva, recorteNuevaDe } from "../../catalogo/movimientoNuevas";
import css from "../../ui/tema.css?raw";
import { CapasNueva, IlustracionNueva, MARCO_FICHA, MARCO_TARJETA } from "./IlustracionNueva";

const TRASERA = "Sentadilla trasera con barra"; // EJ-001: [164, 458, 188, 106, 486, 106, 417]
const COLGARSE = "Colgarse de la barra (suspensión pasiva)"; // EJ-098: sin recorte
const AVISO = "Las ilustraciones pueden tener errores";
const URL_IMG = "blob:prueba/EJ-001.webp";

/** Un `matchMedia` de mentira: `reducir` dice si el dispositivo pide reducir el movimiento. */
function pedirReducir(reducir: boolean) {
  const oyentes = new Set<() => void>();
  const consulta = {
    get matches() {
      return reducir;
    },
    addEventListener: (_: string, f: () => void) => oyentes.add(f),
    removeEventListener: (_: string, f: () => void) => oyentes.delete(f),
  };
  vi.stubGlobal("matchMedia", (q: string) => (q.includes("prefers-reduced-motion") ? consulta : { matches: false }));
  return {
    cambiar: (nuevo: boolean) => {
      reducir = nuevo;
      for (const f of oyentes) f();
    },
  };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const capas = (c: ParentNode) => [...c.querySelectorAll<HTMLImageElement>("img")];

describe("movimiento de la ilustración nueva (REQ-F2-18, DES-D4-42)", () => {
  it("TST-F2-060 con movimiento son dos capas de la misma imagen, cada una corrida a su figura y recortada en la columna de corte", () => {
    pedirReducir(false);
    const { container } = render(
      <IlustracionNueva id="EJ-001" nombre={TRASERA} url={URL_IMG} alFallar={() => undefined} urlReporte={null} />,
    );
    const [inicio, final] = capas(container) as [HTMLImageElement, HTMLImageElement];
    expect(capas(container)).toHaveLength(2);
    expect(inicio.getAttribute("src")).toBe(URL_IMG);
    expect(final.getAttribute("src")).toBe(URL_IMG);
    // [w, h, xl, yl, xr, yr, c] = [164, 458, 188, 106, 486, 106, 417]
    expect(Number.parseFloat(inicio.style.width)).toBeCloseTo(487.8049, 2);
    expect(Number.parseFloat(inicio.style.height)).toBeCloseTo(131.0044, 2);
    expect(Number.parseFloat(inicio.style.left)).toBeCloseTo(-114.6341, 2);
    expect(Number.parseFloat(inicio.style.top)).toBeCloseTo(-23.1441, 2);
    expect(inicio.style.clipPath.replaceAll("0px", "0")).toBe("inset(0 47.875% 0 0)");
    expect(Number.parseFloat(final.style.width)).toBeCloseTo(487.8049, 2);
    expect(Number.parseFloat(final.style.height)).toBeCloseTo(131.0044, 2);
    expect(Number.parseFloat(final.style.left)).toBeCloseTo(-296.3415, 2);
    expect(Number.parseFloat(final.style.top)).toBeCloseTo(-23.1441, 2);
    expect(final.style.clipPath.replaceAll("0px", "0")).toBe("inset(0 0 0 52.125%)");
    // Alternan con el fundido de siempre (un ciclo, inicio y final en contrafase).
    expect(inicio).toHaveClass("fig-a");
    expect(final).toHaveClass("fig-b");
    // Ninguna capa es la imagen entera, ni se ven las dos figuras a la vez en una sola capa.
    for (const capa of [inicio, final]) {
      expect(capa.style.width).not.toBe("100%");
      expect(capa.style.clipPath).not.toBe("");
      expect(capa).not.toHaveAttribute("width");
    }
    // La ventana tiene la proporción del recorte y entra entera en el recuadro.
    const ventana = screen.getByTestId("nueva-ventana");
    expect(ventana.style.aspectRatio.replace(/\s/g, "")).toBe("164/458");
    expect(ventana.style.height).toBe("100%");
    expect(ventana.style.width).toBe(`${Math.round((164 / 458 / MARCO_FICHA) * 100 * 1e4) / 1e4}%`);
    expect(screen.getByText(AVISO, { exact: false })).toBeInTheDocument();
  });

  it("TST-F2-060 si una columna sola no separa las figuras (remo invertido), el corte va en escalón y cada capa deja ver solo su figura", () => {
    pedirReducir(false);
    const { container } = render(
      <IlustracionNueva
        id="EJ-065"
        nombre="Remo invertido en barra baja"
        url={URL_IMG}
        alFallar={() => undefined}
        urlReporte={null}
      />,
    );
    const [inicio, final] = capas(container);
    if (inicio === undefined || final === undefined) throw new Error("faltan las capas");
    // [418, 384, 40, 120, 381, 120, 400, 330, 500]: columna 400 (50 %) hasta la fila 330 (55 %) y columna 500 (62,5 %) debajo.
    expect(inicio.style.clipPath.replaceAll("0px", "0")).toBe(
      "polygon(0 0, 50% 0, 50% 55%, 62.5% 55%, 62.5% 100%, 0 100%)",
    );
    expect(final.style.clipPath.replaceAll("0px", "0")).toBe(
      "polygon(50% 0, 100% 0, 100% 100%, 62.5% 100%, 62.5% 55%, 50% 55%)",
    );
    expect(Number.parseFloat(inicio.style.left)).toBeCloseTo((-40 / 418) * 100, 2);
    expect(Number.parseFloat(final.style.left)).toBeCloseTo((-381 / 418) * 100, 2);
  });

  it("TST-F2-052 con movimiento el texto alternativo es uno solo y nombra el ejercicio y las dos posiciones", () => {
    pedirReducir(false);
    const { container } = render(
      <IlustracionNueva id="EJ-001" nombre={TRASERA} url={URL_IMG} alFallar={() => undefined} urlReporte={null} />,
    );
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByRole("img", { name: `${TRASERA}: posición de inicio y posición final` })).toBe(
      container.querySelector("figure"),
    );
    // Las dos capas son decorativas: el nombre lo da el contenedor.
    for (const capa of capas(container)) expect(capa).toHaveAttribute("alt", "");
  });

  it("TST-F2-060 la ventana entra entera: se limita por el ancho si es más ancha que el recuadro y por el alto si es más angosta, en la ficha y en la tarjeta", () => {
    const porProporcion = Object.entries(MOVIMIENTO_NUEVAS).sort(([, a], [, b]) => a[0] / a[1] - b[0] / b[1]);
    const angosta = (porProporcion[0] as [string, RecorteNueva])[1];
    const ancha = (porProporcion[porProporcion.length - 1] as [string, RecorteNueva])[1];
    expect(angosta[0] / angosta[1]).toBeCloseTo(0.26, 2);
    expect(ancha[0] / ancha[1]).toBeCloseTo(3.09, 2);
    for (const marco of [MARCO_FICHA, MARCO_TARJETA]) {
      const medidas = (recorte: RecorteNueva) => {
        const { container } = render(
          <CapasNueva url={URL_IMG} recorte={recorte} marco={marco} alFallar={() => undefined} />,
        );
        const { width, height } = (container.querySelector(".nueva-ventana") as HTMLElement).style;
        cleanup();
        return { ancho: Number.parseFloat(width), alto: Number.parseFloat(height) };
      };
      // La ventana angosta se apoya en el alto del recuadro; la ancha, en el ancho. Ninguna lo pasa y las dos conservan su proporción.
      for (const [recorte, apoyo] of [
        [angosta, "alto"],
        [ancha, "ancho"],
      ] as const) {
        const { ancho, alto } = medidas(recorte);
        expect(apoyo === "alto" ? alto : ancho).toBe(100);
        expect(Math.max(ancho, alto)).toBeLessThanOrEqual(100);
        expect((ancho * marco) / alto).toBeCloseTo(recorte[0] / recorte[1], 2);
      }
    }
  });

  it("TST-F2-061 si el dispositivo pide reducir el movimiento hay una sola imagen entera, sin capas, con el texto de lado a lado", () => {
    pedirReducir(true);
    const { container } = render(
      <IlustracionNueva id="EJ-001" nombre={TRASERA} url={URL_IMG} alFallar={() => undefined} urlReporte={null} />,
    );
    expect(capas(container)).toHaveLength(1);
    const img = screen.getByRole("img", {
      name: `${TRASERA}: posición de inicio a la izquierda y posición final a la derecha`,
    });
    expect(img).toHaveAttribute("src", URL_IMG);
    expect(img).toHaveAttribute("width", "800");
    expect(img).toHaveAttribute("height", "600");
    expect(container.querySelector(".nueva-ventana, .nueva-capa, .fig-a, .fig-b")).toBeNull();
    expect(img).not.toHaveAttribute("style");
  });

  it("TST-F2-061 si la persona cambia el ajuste con la pantalla abierta, la ilustración cambia sola", () => {
    const ajuste = pedirReducir(false);
    const { container } = render(
      <IlustracionNueva id="EJ-001" nombre={TRASERA} url={URL_IMG} alFallar={() => undefined} urlReporte={null} />,
    );
    expect(capas(container)).toHaveLength(2);
    act(() => ajuste.cambiar(true));
    expect(capas(container)).toHaveLength(1);
    act(() => ajuste.cambiar(false));
    expect(capas(container)).toHaveLength(2);
  });

  it("TST-F2-062 un ejercicio sin recorte (colgarse de la barra) se ve quieto y entero aunque no se pida reducir el movimiento", () => {
    pedirReducir(false);
    const { container } = render(
      <IlustracionNueva id="EJ-098" nombre={COLGARSE} url="/x.webp" alFallar={() => undefined} urlReporte={null} />,
    );
    expect(recorteNuevaDe("EJ-098")).toBeUndefined();
    expect(capas(container)).toHaveLength(1);
    expect(
      screen.getByRole("img", { name: `${COLGARSE}: posición de inicio a la izquierda y posición final a la derecha` }),
    ).toHaveAttribute("src", "/x.webp");
    expect(container.querySelector(".nueva-ventana, .fig-a, .fig-b")).toBeNull();
  });

  it("TST-F2-060 sin matchMedia en el navegador se muestra con movimiento", () => {
    const { container } = render(
      <IlustracionNueva id="EJ-001" nombre={TRASERA} url={URL_IMG} alFallar={() => undefined} urlReporte={null} />,
    );
    expect(typeof window.matchMedia).not.toBe("function");
    expect(capas(container)).toHaveLength(2);
  });

  it("TST-F2-054 si cualquiera de las dos capas no carga avisa para mostrar el dibujo de antes", () => {
    pedirReducir(false);
    const alFallar = vi.fn();
    const { container } = render(
      <IlustracionNueva id="EJ-001" nombre={TRASERA} url={URL_IMG} alFallar={alFallar} urlReporte={null} />,
    );
    fireEvent.error(capas(container)[1] as HTMLImageElement);
    expect(alFallar).toHaveBeenCalledTimes(1);
  });

  it("TST-F2-060 el CSS alterna las capas con el mismo fundido de siempre y la ventana no deforma ni se sale del recuadro", () => {
    // El mismo ciclo que los dibujos de siempre: 2,4 s (1,2 s por posición).
    expect(css).toMatch(/\.fig-a\s*\{\s*animation:\s*fig-a 2\.4s ease-in-out infinite/);
    expect(css).toMatch(/\.fig-b\s*\{\s*animation:\s*fig-b 2\.4s ease-in-out infinite/);
    expect(css).toMatch(/\.nueva-ventana\s*\{[^}]*overflow:\s*hidden/);
    expect(css).toMatch(/\.nueva-ventana\s*\{[^}]*background:\s*#eeedf2/);
    expect(css).toMatch(/\.nueva-capa\s*\{[^}]*max-width:\s*none/);
    expect(css).toMatch(/\.ilustracion-nueva-animada\s*\{[^}]*aspect-ratio:\s*4 \/ 3/);
  });
});
