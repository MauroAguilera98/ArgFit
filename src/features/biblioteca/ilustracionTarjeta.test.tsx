// REQ-F2-18 · TST-F2-090 · TASK-D4-85
// REQ-F2-14 · REQ-F2-18 · TST-F2-058 · TST-F2-059 · TST-F2-060 · TST-F2-061 · TASK-D4-65 · TASK-D4-66 · DES-D4-42
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RUTAS_APARTE, rutaAparte } from "../../catalogo/ilustracionesAparte";
import { NUEVAS_INCLUIDAS } from "../../catalogo/ilustracionesNuevas";
import { DescargaIlustraciones } from "./DescargaIlustraciones";
import { olvidarIlustracionesLeidas } from "./descargaIlustraciones";
import IlustracionTarjeta from "./IlustracionTarjeta";

const TRASERA = "Sentadilla trasera con barra"; // EJ-001
const FRONTAL = "Sentadilla frontal con barra"; // EJ-002
const COLGARSE = "Colgarse de la barra (suspensión pasiva)"; // EJ-098
const ORIGEN = "http://localhost";
const AVISO = "Las ilustraciones pueden tener errores";

/** Una caché de mentira: cuenta cuántas veces se miran las direcciones y qué archivos se leen. `puerta` demora las lecturas. */
function cacheFalsa(
  opciones: { descargadas?: boolean; tipo?: string; puerta?: Promise<void>; menos?: readonly string[] } = {},
) {
  const guardado = new Map<string, string>();
  if (opciones.descargadas === true)
    for (const ruta of RUTAS_APARTE)
      if (opciones.menos?.includes(ruta) !== true) guardado.set(ruta, opciones.tipo ?? "image/webp");
  const registro = { listados: 0, lecturas: [] as string[], pedidos: [] as string[] };
  const cache = {
    keys: async () => {
      registro.listados += 1;
      return [...guardado.keys()].map((ruta) => ({ url: ORIGEN + ruta }));
    },
    match: async (ruta: string) => {
      registro.lecturas.push(ruta);
      await opciones.puerta;
      const tipo = guardado.get(ruta);
      return tipo === undefined ? undefined : { blob: async () => ({ ruta, type: tipo }) };
    },
    delete: async (pedido: { url: string }) => guardado.delete(new URL(pedido.url).pathname),
    addAll: async (rutas: string[]) => {
      registro.pedidos.push(...rutas);
      for (const ruta of rutas) guardado.set(ruta, "image/webp");
    },
  };
  vi.stubGlobal("caches", { open: async () => cache });
  return registro;
}

/** Un IntersectionObserver de mentira: la prueba decide cuándo una tarjeta "se acerca". */
function observadorFalso() {
  const observados: { elemento: Element; avisar: () => void; margen: string | undefined }[] = [];
  class Falso {
    constructor(
      private readonly alCambiar: IntersectionObserverCallback,
      private readonly opciones?: IntersectionObserverInit,
    ) {}
    observe(elemento: Element) {
      observados.push({
        elemento,
        margen: this.opciones?.rootMargin,
        avisar: () =>
          this.alCambiar([{ isIntersecting: true, target: elemento } as IntersectionObserverEntry], this as never),
      });
    }
    disconnect() {}
    unobserve() {}
  }
  vi.stubGlobal("IntersectionObserver", Falso);
  return observados;
}

const esperar = () => new Promise((listo) => setTimeout(listo, 20));
const imagenes = (c: HTMLElement) => [...c.querySelectorAll("img")];

beforeEach(() => {
  olvidarIlustracionesLeidas();
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: (b: { ruta: string }) => `blob:prueba${b.ruta}` }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ilustración nueva en la tarjeta de la Biblioteca (REQ-F2-18, DES-D4-42)", () => {
  it("TST-F2-058 con las ilustraciones descargadas la tarjeta de la sentadilla trasera muestra la nueva entera y no el dibujo de antes", async () => {
    const red = cacheFalsa({ descargadas: true });
    const pedir = vi.fn();
    vi.stubGlobal("fetch", pedir);
    const { container } = render(<IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />);
    await vi.waitFor(() => expect(imagenes(container)).toHaveLength(2));
    // Las dos capas (inicio y final) son la misma imagen, desde una dirección local y no de la red.
    for (const img of imagenes(container)) {
      expect(img.getAttribute("src")).toBe("blob:prueba/ilustraciones/EJ-001.webp");
      expect(img.getAttribute("src")).not.toMatch(/^\/ilustraciones\//);
      // Decorativa: el nombre ya está en la tarjeta. Sin texto alternativo y sin el aviso de errores.
      expect(img).toHaveAttribute("alt", "");
    }
    expect(container.querySelector(".nueva-ventana")).not.toBeNull();
    expect(container.querySelector(".tarjeta-imagen")).toHaveAttribute("aria-hidden", "true");
    expect(container).not.toHaveTextContent(AVISO);
    expect(container.querySelector("figure")).toBeNull();
    // Sobre el fondo claro de la propia imagen y sin el dibujo de antes.
    expect(container.querySelector(".tarjeta-imagen")).toHaveClass("tarjeta-imagen-nueva");
    expect(container.querySelector(".abierta-dibujo, svg")).toBeNull();
    expect(red.pedidos).toEqual([]);
    expect(pedir).not.toHaveBeenCalled();
  });

  it("TST-F2-090 si se rehizo una ilustración, las demás se siguen viendo, el recuadro ofrece solo esa y al bajarla aparece", async () => {
    // Quien tenía todo descargado antes de rehacer EJ-174: la versión nueva es otro archivo y es la única que falta.
    const red = cacheFalsa({ descargadas: true, menos: [rutaAparte("EJ-174")] });
    const { container } = render(
      <>
        <DescargaIlustraciones urlReporte={null} />
        <IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />
        <IlustracionTarjeta id="EJ-174" nombre="Rehecha" tipo="fuerza" />
      </>,
    );
    expect(await screen.findByText(/^Hay 1 ilustración más para descargar/)).toBeInTheDocument();
    const [trasera, rehecha] = [...container.querySelectorAll<HTMLElement>(".tarjeta-imagen")];
    await vi.waitFor(() => expect(imagenes(trasera as HTMLElement)).toHaveLength(2));
    expect(imagenes(rehecha as HTMLElement)).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Descargar ilustraciones" }));
    await vi.waitFor(() => expect(imagenes(rehecha as HTMLElement).length).toBeGreaterThan(0));
    expect(imagenes(rehecha as HTMLElement)[0]?.getAttribute("src")).toBe("blob:prueba/ilustraciones/EJ-174-2.webp");
    expect(red.pedidos).toEqual(["/ilustraciones/EJ-174-2.webp"]);
  });

  it("TST-F2-059 sin descargar la tarjeta de la sentadilla trasera muestra el dibujo de siempre y la de colgarse de la barra, la incluida, sin pedir nada (negativo)", async () => {
    const red = cacheFalsa();
    const pedir = vi.fn();
    vi.stubGlobal("fetch", pedir);
    const { container } = render(
      <>
        <IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />
        <IlustracionTarjeta id="EJ-098" nombre={COLGARSE} tipo="fuerza" />
      </>,
    );
    const tarjetas = [...container.querySelectorAll<HTMLElement>(".tarjeta-imagen")];
    // La incluida está desde el primer momento, del empaquetado.
    const colgarse = imagenes(tarjetas[1] as HTMLElement);
    expect(colgarse).toHaveLength(1);
    expect(colgarse[0]?.getAttribute("src")).toBe(NUEVAS_INCLUIDAS["EJ-098"]);
    expect(colgarse[0]).toHaveAttribute("alt", "");
    // La de la sentadilla muestra lo de hoy, y no un recuadro vacío.
    await vi.waitFor(() => expect((tarjetas[0] as HTMLElement).querySelector(".abierta-dibujo")).not.toBeNull());
    expect(imagenes(tarjetas[0] as HTMLElement)).toHaveLength(0);
    expect(tarjetas[0]).not.toHaveClass("tarjeta-imagen-nueva");
    expect(container).not.toHaveTextContent(AVISO);
    expect(red.lecturas).toEqual([]);
    expect(red.pedidos).toEqual([]);
    expect(pedir).not.toHaveBeenCalled();
  });

  it("TST-F2-059 en un navegador sin caché la tarjeta muestra el dibujo de siempre desde el primer momento (negativo)", () => {
    const { container } = render(<IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />);
    expect(container.querySelector(".abierta-dibujo")).not.toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  it("TST-F2-058 con la descarga hecha, mientras lee la caché la tarjeta deja el recuadro claro y no muestra el dibujo de antes", async () => {
    let abrir: () => void = () => undefined;
    cacheFalsa({ descargadas: true, puerta: new Promise<void>((listo) => (abrir = listo)) });
    const { container } = render(<IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />);
    const recuadro = container.querySelector(".tarjeta-imagen") as HTMLElement;
    // Mientras se comprueba y se lee: ni el dibujo de antes ni una imagen todavía.
    await vi.waitFor(() => expect(recuadro).toHaveClass("tarjeta-imagen-nueva"));
    await esperar();
    expect(recuadro).toHaveClass("tarjeta-imagen-nueva");
    expect(recuadro.querySelector(".abierta-dibujo, svg, img")).toBeNull();
    expect(recuadro).toBeEmptyDOMElement();
    await act(async () => abrir());
    await vi.waitFor(() => expect(imagenes(container)).toHaveLength(2));
    expect(container.querySelector(".abierta-dibujo")).toBeNull();
  });

  it("TST-F2-058 si el archivo guardado no es una imagen la tarjeta muestra el dibujo de antes (negativo)", async () => {
    cacheFalsa({ descargadas: true, tipo: "text/html" });
    const { container } = render(<IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />);
    await vi.waitFor(() => expect(container.querySelector(".abierta-dibujo")).not.toBeNull());
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".tarjeta-imagen")).not.toHaveClass("tarjeta-imagen-nueva");
  });

  it("TST-F2-058 si la imagen no carga la tarjeta muestra el dibujo de antes y no una imagen rota (negativo)", async () => {
    cacheFalsa({ descargadas: true });
    const { container } = render(<IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />);
    await vi.waitFor(() => expect(imagenes(container)).toHaveLength(2));
    fireEvent.error(imagenes(container)[0] as HTMLImageElement);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".abierta-dibujo")).not.toBeNull();
  });

  it("TST-F2-059 una nueva incluida que no carga deja el dibujo de hoy y no una imagen rota (negativo)", () => {
    cacheFalsa();
    const { container } = render(<IlustracionTarjeta id="EJ-098" nombre={COLGARSE} tipo="fuerza" />);
    fireEvent.error(imagenes(container)[0] as HTMLImageElement);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".tarjeta-imagen")).toBeInTheDocument();
  });

  it("TST-F2-058 una tarjeta fuera de pantalla no lee la caché hasta que se acerca, y entre todas solo se mira una vez qué hay descargado", async () => {
    const red = cacheFalsa({ descargadas: true });
    const observados = observadorFalso();
    const { container } = render(
      <>
        <IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />
        <IlustracionTarjeta id="EJ-002" nombre={FRONTAL} tipo="fuerza" />
        <IlustracionTarjeta id="EJ-003" nombre="Sentadilla goblet" tipo="fuerza" />
      </>,
    );
    await esperar();
    // Sin leer ningún archivo ni mostrar el dibujo de antes; las direcciones se miraron una sola vez para las tres.
    expect(red.lecturas).toEqual([]);
    expect(red.listados).toBe(1);
    expect(imagenes(container)).toHaveLength(0);
    expect(container.querySelector(".abierta-dibujo")).toBeNull();
    expect(observados).toHaveLength(3);
    expect(observados.every((o) => (o.margen ?? "").endsWith("px"))).toBe(true);

    // Se acerca la primera: lee solo la suya.
    await act(async () => observados[0]?.avisar());
    await vi.waitFor(() => expect(imagenes(container)).toHaveLength(2));
    expect(red.lecturas).toEqual(["/ilustraciones/EJ-001.webp"]);
    expect(imagenes(container)[0]).toHaveAttribute("src", "blob:prueba/ilustraciones/EJ-001.webp");
  });

  it("TST-F2-061 si el dispositivo pide reducir el movimiento la tarjeta muestra una sola imagen entera, sin capas (negativo)", async () => {
    vi.stubGlobal("matchMedia", (consulta: string) => ({
      matches: consulta.includes("prefers-reduced-motion: reduce"),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    cacheFalsa({ descargadas: true });
    const { container } = render(<IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />);
    await vi.waitFor(() => expect(imagenes(container)).toHaveLength(1));
    expect(imagenes(container)[0]).toHaveAttribute("alt", "");
    expect(imagenes(container)[0]).not.toHaveAttribute("style");
    expect(container.querySelector(".nueva-ventana, .fig-a, .fig-b")).toBeNull();
  });

  it("TST-F2-058 al terminar 'Descargar ilustraciones' las tarjetas a la vista pasan solas a la imagen nueva", async () => {
    const red = cacheFalsa();
    const { container } = render(
      <>
        <DescargaIlustraciones urlReporte={null} />
        <IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />
      </>,
    );
    const tarjeta = container.querySelector(".tarjeta-imagen") as HTMLElement;
    await vi.waitFor(() => expect(tarjeta.querySelector(".abierta-dibujo")).not.toBeNull());
    expect(red.lecturas).toEqual([]);
    const recuadro = await screen.findByRole("region", { name: "Ilustraciones para descargar" });
    fireEvent.click(within(recuadro).getByRole("button", { name: "Descargar ilustraciones" }));
    await screen.findByRole("status");
    await vi.waitFor(() => expect(imagenes(tarjeta)).toHaveLength(2));
    for (const img of imagenes(tarjeta)) expect(img).toHaveAttribute("src", "blob:prueba/ilustraciones/EJ-001.webp");
    expect(tarjeta.querySelector(".abierta-dibujo")).toBeNull();
    // Los pedidos son los de la descarga que la persona tocó; la tarjeta no pide nada más.
    expect(red.pedidos).toEqual([...RUTAS_APARTE]);
  });
});
