// REQ-F2-14 · REQ-F2-18 · TST-F2-035 · TST-F2-036 · TST-F2-037 · TST-F2-052 · TST-F2-053 · TST-F2-054 · TST-F2-055 · TST-F2-056 · TST-F2-057 · TST-F2-058 · TASK-D4-27 · TASK-D4-59 · TASK-D4-65 · TASK-D4-80 · DES-D4-27 · DES-D4-42
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { IDS_APARTE, PESO_APARTE_KB, RUTAS_APARTE, SIN_NUEVA_TODAVIA } from "../../catalogo/ilustracionesAparte";
import { NUEVAS_INCLUIDAS } from "../../catalogo/ilustracionesNuevas";
import { AvisoIlustraciones } from "./AvisoIlustraciones";
import { DescargaIlustraciones } from "./DescargaIlustraciones";
import { CACHE_ILUSTRACIONES, olvidarIlustracionesLeidas, pesoLegible } from "./descargaIlustraciones";
import IlustracionFicha from "./IlustracionFicha";
import { IlustracionNueva } from "./IlustracionNueva";
import IlustracionTarjeta from "./IlustracionTarjeta";

const CREDITO = "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0";
const TRASERA = "Sentadilla trasera con barra"; // EJ-001
const FRONTAL = "Sentadilla frontal con barra"; // EJ-002
const COLGARSE = "Colgarse de la barra (suspensión pasiva)"; // EJ-098
const ORIGEN = "http://localhost";
// Quieta y entera (EJ-098 no tiene recorte, o se pide reducir el movimiento) y con movimiento (la mayoría).
const alt = (nombre: string) => `${nombre}: posición de inicio a la izquierda y posición final a la derecha`;
const altMov = (nombre: string) => `${nombre}: posición de inicio y posición final`;
const AVISO = "Las ilustraciones pueden tener errores. Si un dibujo no coincide con los pasos, valen los pasos.";
const AVISO_CON_FORMULARIO = `${AVISO} Si encontrás un error, avisanos con 'Reportar un problema'.`;

/** Una caché de mentira con lo justo: `addAll` entra completa o no entra, como la del navegador. */
function cacheFalsa(red: (ruta: string) => boolean) {
  const guardado = new Map<string, string>();
  const pedidos: string[] = [];
  const cache = {
    keys: async () => [...guardado.keys()].map((ruta) => ({ url: ORIGEN + ruta })),
    match: async (ruta: string) => {
      const tipo = guardado.get(ruta);
      return tipo === undefined ? undefined : { blob: async () => ({ ruta, type: tipo }) };
    },
    delete: async (pedido: { url: string }) => guardado.delete(new URL(pedido.url).pathname),
    addAll: async (rutas: string[]) => {
      pedidos.push(...rutas);
      if (!rutas.every(red)) throw new TypeError("Failed to fetch");
      for (const ruta of rutas) guardado.set(ruta, "image/webp");
    },
  };
  const abiertas: string[] = [];
  vi.stubGlobal("caches", {
    open: async (nombre: string) => {
      abiertas.push(nombre);
      return cache;
    },
  });
  return { guardado, pedidos, abiertas };
}

const todoDescargado = (guardado: Map<string, string>, tipo = "image/webp") => {
  for (const ruta of RUTAS_APARTE) guardado.set(ruta, tipo);
};
const esperar = () => new Promise((listo) => setTimeout(listo, 20));

beforeEach(() => {
  olvidarIlustracionesLeidas();
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: (b: { ruta: string }) => `blob:prueba${b.ruta}` }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ilustraciones que se descargan aparte (REQ-F2-14)", () => {
  it("TST-F2-035 al tocar Descargar ilustraciones se bajan las 241 juntas y la ficha de la sentadilla frontal muestra la nueva", async () => {
    const { pedidos, abiertas } = cacheFalsa(() => true);
    render(
      <>
        <DescargaIlustraciones urlReporte={null} />
        <IlustracionFicha id="EJ-002" nombre={FRONTAL} />
      </>,
    );
    const recuadro = await screen.findByRole("region", { name: "Ilustraciones para descargar" });
    // 0 pedidos de red antes de tocar el botón, y la ficha todavía muestra el dibujo de siempre.
    expect(recuadro).toHaveTextContent("Hay 241 ilustraciones más para descargar (4,8 MB).");
    expect(document.querySelector(".ilustracion-nueva")).toBeNull();
    expect(pedidos).toEqual([]);

    fireEvent.click(within(recuadro).getByRole("button", { name: "Descargar ilustraciones" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Ilustraciones descargadas.");
    expect(screen.queryByRole("button", { name: "Descargar ilustraciones" })).toBeNull();
    // Todo o nada: una sola operación con las 241 direcciones de la lista, una por ejercicio.
    expect(pedidos).toEqual([...RUTAS_APARTE]);
    expect(pedidos).toHaveLength(241);
    expect(new Set(abiertas)).toEqual(new Set([CACHE_ILUSTRACIONES]));

    // La ficha abierta se entera sola de la descarga y la muestra desde una dirección local.
    const img = await screen.findByRole("img", { name: altMov(FRONTAL) });
    expect([...img.querySelectorAll("img")].map((c) => c.getAttribute("src"))).toEqual(
      Array(2).fill("blob:prueba/ilustraciones/EJ-002.webp"),
    );
    expect(screen.queryByText(CREDITO)).toBeNull();
  });

  it("TST-F2-035 con todo descargado el recuadro no aparece y la tarjeta de la Biblioteca muestra la nueva, sin pedir nada", async () => {
    const { guardado, pedidos } = cacheFalsa(() => true);
    todoDescargado(guardado);
    const { container } = render(
      <>
        <DescargaIlustraciones urlReporte={null} />
        <IlustracionTarjeta id="EJ-001" nombre={TRASERA} tipo="fuerza" />
      </>,
    );
    await esperar();
    expect(screen.queryByRole("button", { name: "Descargar ilustraciones" })).toBeNull();
    // TST-F2-058: la tarjeta muestra la imagen nueva (decorativa, sin texto alternativo) y no el dibujo de antes.
    expect(container.querySelector("img")).toHaveAttribute("src", "blob:prueba/ilustraciones/EJ-001.webp");
    expect(container.querySelector(".abierta-dibujo")).toBeNull();
    expect(pedidos).toEqual([]);
  });

  it("TST-F2-035 a quien tenía el paquete anterior le vuelve a aparecer el recuadro y al terminar se borra lo que ya no está en el catálogo", async () => {
    const { guardado } = cacheFalsa(() => true);
    guardado.set("/ilustraciones/EJ-098-inicio.svg", "image/svg+xml");
    guardado.set("/ilustraciones/EJ-098-final.svg", "image/svg+xml");
    render(<DescargaIlustraciones urlReporte={null} />);
    fireEvent.click(await screen.findByRole("button", { name: "Descargar ilustraciones" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Ilustraciones descargadas.");
    expect([...guardado.keys()].sort()).toEqual([...RUTAS_APARTE].sort());
  });

  it("TST-F2-036 sin descargar, la ficha de la sentadilla frontal muestra el dibujo incluido y no pide nada (negativo)", async () => {
    const { pedidos } = cacheFalsa(() => true);
    const pedir = vi.fn();
    vi.stubGlobal("fetch", pedir);
    render(<IlustracionFicha id="EJ-002" nombre={FRONTAL} />);
    expect(await screen.findByRole("img", { name: `${FRONTAL}: posición de inicio y posición final` })).toBeVisible();
    expect(screen.getByText(CREDITO)).toBeInTheDocument();
    expect(document.querySelector(".ilustracion-nueva")).toBeNull();
    await esperar();
    expect(pedidos).toEqual([]);
    expect(pedir).not.toHaveBeenCalled();
  });

  it("TST-F2-053 sin descargar, la sentadilla trasera muestra el dibujo de siempre con su crédito y no pide nada (negativo)", async () => {
    const { pedidos } = cacheFalsa(() => true);
    render(<IlustracionFicha id="EJ-001" nombre={TRASERA} />);
    expect(await screen.findByRole("img", { name: `${TRASERA}: posición de inicio y posición final` })).toBeVisible();
    expect(screen.getByText(CREDITO)).toBeInTheDocument();
    expect(document.querySelector(".ilustracion-nueva")).toBeNull();
    await esperar();
    expect(pedidos).toEqual([]);
  });

  it("TST-F2-052 con las ilustraciones descargadas, la sentadilla trasera muestra la imagen nueva (en el mismo lugar, dos posiciones) y su aviso, y no el dibujo de antes", async () => {
    const { guardado } = cacheFalsa(() => true);
    todoDescargado(guardado);
    render(<IlustracionFicha id="EJ-001" nombre={TRASERA} />);
    const img = await screen.findByRole("img", { name: altMov(TRASERA) });
    // Un solo texto alternativo; las dos capas son la misma imagen local, sin el dibujo anterior y sin su crédito.
    expect(screen.getAllByRole("img")).toHaveLength(1);
    const capas = [...img.querySelectorAll("img")];
    expect(capas.map((c) => c.getAttribute("src"))).toEqual(Array(2).fill("blob:prueba/ilustraciones/EJ-001.webp"));
    expect(screen.queryByTestId("ilustracion-quieta")).toBeNull();
    expect(screen.queryByText(CREDITO)).toBeNull();
    // Debajo de la imagen, el aviso de errores.
    expect(img.closest("figure")?.nextElementSibling).toHaveTextContent(AVISO);
  });

  it("TST-F2-052 con las ilustraciones descargadas no se ve ni un instante el dibujo de antes antes de la nueva", async () => {
    const { guardado } = cacheFalsa(() => true);
    todoDescargado(guardado);
    const { container } = render(<IlustracionFicha id="EJ-001" nombre={TRASERA} />);
    // Mientras se mira la caché no hay nada a la vista: ni el dibujo de antes ni un recuadro vacío.
    expect(container).toBeEmptyDOMElement();
    await screen.findByRole("img", { name: altMov(TRASERA) });
    expect(container.querySelector(".abierta-dibujo")).toBeNull();
  });

  it("TST-F2-054 si la de la sentadilla trasera quedó guardada con un contenido que no es una imagen se ve el dibujo de antes (negativo)", async () => {
    const { guardado } = cacheFalsa(() => true);
    todoDescargado(guardado, "text/html");
    render(<IlustracionFicha id="EJ-001" nombre={TRASERA} />);
    expect(await screen.findByRole("img", { name: `${TRASERA}: posición de inicio y posición final` })).toBeVisible();
    expect(screen.getByText(CREDITO)).toBeInTheDocument();
    expect(document.querySelector(".ilustracion-nueva")).toBeNull();
    expect(document.querySelector("img")).toBeNull();
  });

  it("TST-F2-054 una imagen que no se puede leer (no es un WebP válido) no deja una imagen rota: vuelve el dibujo de antes (negativo)", async () => {
    const { guardado } = cacheFalsa(() => true);
    todoDescargado(guardado);
    render(<IlustracionFicha id="EJ-001" nombre={TRASERA} />);
    const nueva = await screen.findByRole("img", { name: altMov(TRASERA) });
    fireEvent.error(nueva.querySelector("img") as HTMLImageElement);
    expect(await screen.findByRole("img", { name: `${TRASERA}: posición de inicio y posición final` })).toBeVisible();
    expect(screen.getByText(CREDITO)).toBeInTheDocument();
    expect(document.querySelector(".ilustracion-nueva")).toBeNull();
    expect(document.querySelector("img")).toBeNull();
  });

  it("TST-F2-054 una nueva incluida que no carga no deja un recuadro vacío ni una imagen rota (negativo)", async () => {
    cacheFalsa(() => true);
    const { container } = render(<IlustracionFicha id="EJ-098" nombre={COLGARSE} />);
    fireEvent.error(await screen.findByRole("img", { name: alt(COLGARSE) }));
    expect(container).toBeEmptyDOMElement();
  });

  it("TST-F2-035 al pasar de un ejercicio a otro no queda a la vista la imagen del anterior", async () => {
    const { guardado } = cacheFalsa(() => true);
    todoDescargado(guardado);
    const { container, rerender } = render(<IlustracionFicha id="EJ-001" nombre={TRASERA} />);
    await screen.findByRole("img", { name: altMov(TRASERA) });
    rerender(<IlustracionFicha id="EJ-002" nombre={FRONTAL} />);
    expect(container.innerHTML).not.toContain("EJ-001");
    expect(await screen.findByRole("img", { name: altMov(FRONTAL) })).toBeInTheDocument();
  });

  it("TST-F2-037 si la descarga falla avisa, no deja nada a medias y se puede reintentar (negativo)", async () => {
    let conexion = false;
    const { guardado, pedidos } = cacheFalsa(() => conexion);
    render(
      <>
        <DescargaIlustraciones urlReporte={null} />
        <IlustracionFicha id="EJ-001" nombre={TRASERA} />
      </>,
    );
    const boton = await screen.findByRole("button", { name: "Descargar ilustraciones" });
    fireEvent.click(boton);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron descargar. Revisá tu conexión y probá de nuevo.",
    );
    expect(guardado.size).toBe(0);
    expect(document.querySelector(".ilustracion-nueva")).toBeNull();

    // Vuelve la conexión: el mismo botón sirve.
    conexion = true;
    expect(boton).toBeEnabled();
    fireEvent.click(boton);
    expect(await screen.findByRole("status")).toHaveTextContent("Ilustraciones descargadas.");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(pedidos).toHaveLength(RUTAS_APARTE.length * 2);
    expect(await screen.findByRole("img", { name: altMov(TRASERA) })).toBeInTheDocument();
  });

  it("TST-F2-037 en un navegador sin caché el recuadro no se muestra (negativo)", async () => {
    render(<DescargaIlustraciones urlReporte={null} />);
    await esperar();
    expect(screen.queryByRole("button", { name: "Descargar ilustraciones" })).toBeNull();
  });
});

describe("ilustraciones nuevas (REQ-F2-18, DES-D4-42)", () => {
  it("TST-F2-057 recién instalada, sin descargar y sin caché, la ficha de colgarse de la barra muestra la nueva incluida con su aviso", async () => {
    render(<IlustracionFicha id="EJ-098" nombre={COLGARSE} />);
    const img = await screen.findByRole("img", { name: alt(COLGARSE) });
    // Viene del empaquetado, no de la caché de la descarga.
    expect(img.getAttribute("src")).toBe(NUEVAS_INCLUIDAS["EJ-098"]);
    expect(img.getAttribute("src")).not.toMatch(/^blob:/);
    expect(img.closest("figure")?.nextElementSibling).toHaveTextContent(AVISO);
  });

  it("TST-F2-057 ningún ejercicio de la biblioteca queda sin ilustración nueva, salvo los sumados después que la esperan: 14 incluidas y 241 en la descarga", () => {
    for (const e of BIBLIOTECA)
      expect(
        e.id in NUEVAS_INCLUIDAS || IDS_APARTE.includes(e.id) || SIN_NUEVA_TODAVIA.includes(e.id),
        `${e.id} sin ilustración nueva`,
      ).toBe(true);
    expect(Object.keys(NUEVAS_INCLUIDAS)).toHaveLength(14);
    expect(IDS_APARTE).toHaveLength(241);
  });

  it("TST-F2-055 el recuadro de la Biblioteca dice cuántas son y cuánto pesan, y trae el aviso de errores", async () => {
    cacheFalsa(() => true);
    render(<DescargaIlustraciones urlReporte={null} />);
    const recuadro = await screen.findByRole("region", { name: "Ilustraciones para descargar" });
    expect(recuadro).toHaveTextContent(`Hay ${IDS_APARTE.length} ilustraciones más para descargar`);
    expect(recuadro).toHaveTextContent(`(${pesoLegible(PESO_APARTE_KB)})`);
    expect(recuadro).toHaveTextContent(AVISO);
  });

  it("TST-F2-055 el peso se dice en KB hasta 999 y en MB con un decimal y coma desde 1.000 KB, y sale del peso real", () => {
    expect(pesoLegible(357)).toBe("357 KB");
    expect(pesoLegible(999)).toBe("999 KB");
    expect(pesoLegible(1000)).toBe("1,0 MB");
    expect(pesoLegible(3202)).toBe("3,1 MB");
    expect(pesoLegible(PESO_APARTE_KB)).toBe("4,8 MB");
  });

  it("TST-F2-056 sin formulario de reportes el aviso no nombra 'Reportar un problema' ni muestra un enlace (negativo)", async () => {
    const { guardado } = cacheFalsa(() => true);
    todoDescargado(guardado);
    render(<IlustracionFicha id="EJ-001" nombre={TRASERA} />);
    const img = await screen.findByRole("img", { name: altMov(TRASERA) });
    const aviso = img.closest("figure")?.nextElementSibling;
    expect(aviso).toHaveTextContent(AVISO);
    expect(aviso?.textContent).toBe(AVISO);
    expect(screen.queryByText(/Reportar un problema/)).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("TST-F2-056 con formulario el aviso suma la última oración y un enlace al mismo formulario, en otra pestaña y sin datos", () => {
    const { container } = render(<AvisoIlustraciones urlReporte="https://forms.gle/abc" />);
    expect(container.textContent).toBe(AVISO_CON_FORMULARIO);
    const enlace = screen.getByRole("link", { name: "Reportar un problema" });
    expect(enlace).toHaveAttribute("href", "https://forms.gle/abc");
    expect(enlace).toHaveAttribute("target", "_blank");
    expect(enlace.getAttribute("rel")?.split(" ")).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
    cleanup();
    const { container: sin } = render(<AvisoIlustraciones urlReporte={null} />);
    expect(sin.textContent).toBe(AVISO);
  });

  it("TST-F2-056 la imagen nueva y el recuadro de la descarga usan el mismo aviso con el formulario del build", async () => {
    render(
      <IlustracionNueva
        id="EJ-098"
        nombre={COLGARSE}
        url="/x.webp"
        alFallar={() => undefined}
        urlReporte="https://forms.gle/abc"
      />,
    );
    expect(screen.getByRole("img", { name: alt(COLGARSE) })).toHaveAttribute("src", "/x.webp");
    expect(screen.getByRole("link", { name: "Reportar un problema" })).toHaveAttribute("href", "https://forms.gle/abc");
    cleanup();
    cacheFalsa(() => true);
    render(<DescargaIlustraciones urlReporte="https://forms.gle/abc" />);
    const recuadro = await screen.findByRole("region", { name: "Ilustraciones para descargar" });
    expect(within(recuadro).getByRole("link", { name: "Reportar un problema" })).toHaveAttribute(
      "href",
      "https://forms.gle/abc",
    );
  });

  it("TST-F2-052 la imagen nueva quieta es una sola imagen 4:3 de 800 por 600, sin animación, flecha ni lupa", async () => {
    render(
      <IlustracionNueva id="EJ-098" nombre={COLGARSE} url="/x.webp" alFallar={() => undefined} urlReporte={null} />,
    );
    const img = screen.getByRole("img", { name: alt(COLGARSE) });
    expect(img).toHaveAttribute("width", "800");
    expect(img).toHaveAttribute("height", "600");
    expect(document.querySelectorAll("img")).toHaveLength(1);
    expect(document.querySelector(".ilustracion-animada, .abierta-flecha, .lupa")).toBeNull();
    await waitFor(() => expect(img).toBeVisible());
  });
});
