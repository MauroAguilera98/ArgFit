// REQ-F2-14 · TST-F2-035 · TST-F2-036 · TST-F2-037 · TASK-D4-27 · DES-D4-27
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PESO_APARTE_KB, RUTAS_APARTE } from "../../catalogo/ilustracionesAparte";
import { DescargaIlustraciones } from "./DescargaIlustraciones";
import { CACHE_ILUSTRACIONES, olvidarIlustracionesLeidas } from "./descargaIlustraciones";
import IlustracionFicha from "./IlustracionFicha";
import IlustracionTarjeta from "./IlustracionTarjeta";

const CREDITO = "Ilustración: Everkinetic y Bryl Lim, CC BY-SA 4.0";
const COLGARSE = "Colgarse de la barra (suspensión pasiva)";
const ORIGEN = "http://localhost";

/** Una caché de mentira con lo justo: `addAll` entra completa o no entra, como la del navegador. */
function cacheFalsa(red: (ruta: string) => boolean) {
  const guardado = new Map<string, string>();
  const pedidos: string[] = [];
  const cache = {
    keys: async () => [...guardado.keys()].map((ruta) => ({ url: ORIGEN + ruta })),
    match: async (ruta: string) => {
      const cuerpo = guardado.get(ruta);
      return cuerpo === undefined ? undefined : { blob: async () => ({ ruta, type: cuerpo }) };
    },
    addAll: async (rutas: string[]) => {
      pedidos.push(...rutas);
      if (!rutas.every(red)) throw new TypeError("Failed to fetch");
      for (const ruta of rutas) guardado.set(ruta, "image/svg+xml");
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

beforeEach(() => {
  olvidarIlustracionesLeidas();
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: (b: { ruta: string }) => `blob:prueba${b.ruta}` }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ilustraciones que se descargan aparte (REQ-F2-14)", () => {
  it("TST-F2-035 al tocar Descargar ilustraciones se bajan todas juntas y la ficha muestra inicio y final con el crédito", async () => {
    const { pedidos, abiertas } = cacheFalsa(() => true);
    render(
      <>
        <DescargaIlustraciones />
        <IlustracionFicha id="EJ-098" nombre={COLGARSE} />
      </>,
    );
    const recuadro = await screen.findByRole("region", { name: "Ilustraciones para descargar" });
    expect(recuadro).toHaveTextContent(
      `Hay ${RUTAS_APARTE.length / 2} ilustraciones más para descargar (${PESO_APARTE_KB} KB).`,
    );
    expect(screen.queryByRole("img")).toBeNull();
    expect(pedidos).toEqual([]);

    fireEvent.click(within(recuadro).getByRole("button", { name: "Descargar ilustraciones" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Ilustraciones descargadas.");
    expect(screen.queryByRole("button", { name: "Descargar ilustraciones" })).toBeNull();
    expect(pedidos).toEqual([...RUTAS_APARTE]);
    expect(new Set(abiertas)).toEqual(new Set([CACHE_ILUSTRACIONES]));

    // La ficha abierta se entera sola de la descarga.
    const img = await screen.findByRole("img", { name: `${COLGARSE}: posición de inicio y posición final` });
    const dibujos = [...within(img).getByTestId("ilustracion-quieta").querySelectorAll<HTMLElement>(".abierta-dibujo")];
    expect(dibujos.map((d) => d.style.maskImage)).toEqual([
      'url("blob:prueba/ilustraciones/EJ-098-inicio.svg")',
      'url("blob:prueba/ilustraciones/EJ-098-final.svg")',
    ]);
    expect(screen.getByText(CREDITO)).toBeInTheDocument();
  });

  it("TST-F2-035 con todo descargado el recuadro no aparece y la tarjeta de la Biblioteca muestra el dibujo", async () => {
    const { guardado, pedidos } = cacheFalsa(() => true);
    for (const ruta of RUTAS_APARTE) guardado.set(ruta, "image/svg+xml");
    const { container } = render(
      <>
        <DescargaIlustraciones />
        <IlustracionTarjeta id="EJ-098" nombre={COLGARSE} tipo="movilidad" />
      </>,
    );
    await waitFor(() => expect(container.querySelectorAll(".abierta-dibujo")).toHaveLength(1));
    expect(screen.queryByRole("button", { name: "Descargar ilustraciones" })).toBeNull();
    expect(pedidos).toEqual([]);
  });

  it("TST-F2-036 sin descargar, la ficha no muestra ilustración y no pide nada (negativo)", async () => {
    const { pedidos } = cacheFalsa(() => true);
    const pedir = vi.fn();
    vi.stubGlobal("fetch", pedir);
    const { container } = render(<IlustracionFicha id="EJ-098" nombre={COLGARSE} />);
    await new Promise((listo) => setTimeout(listo, 20));
    expect(container).toBeEmptyDOMElement();
    expect(pedidos).toEqual([]);
    expect(pedir).not.toHaveBeenCalled();
  });

  it("TST-F2-036 con una sola posición guardada no se muestra una ilustración a medias (negativo)", async () => {
    const { guardado } = cacheFalsa(() => true);
    guardado.set("/ilustraciones/EJ-098-inicio.svg", "image/svg+xml");
    const { container } = render(<IlustracionFicha id="EJ-098" nombre={COLGARSE} />);
    await new Promise((listo) => setTimeout(listo, 20));
    expect(container).toBeEmptyDOMElement();
  });

  it("TST-F2-036 si lo guardado no es un dibujo (el servidor contestó una página) no se muestra (negativo)", async () => {
    const { guardado } = cacheFalsa(() => true);
    for (const ruta of RUTAS_APARTE) guardado.set(ruta, "text/html");
    const { container } = render(<IlustracionFicha id="EJ-098" nombre={COLGARSE} />);
    await new Promise((listo) => setTimeout(listo, 20));
    expect(container).toBeEmptyDOMElement();
  });

  it("TST-F2-035 al pasar de un ejercicio a otro no queda a la vista el dibujo del anterior", async () => {
    const { guardado } = cacheFalsa(() => true);
    for (const ruta of RUTAS_APARTE) guardado.set(ruta, "image/svg+xml");
    const { container, rerender } = render(<IlustracionFicha id="EJ-098" nombre={COLGARSE} />);
    await screen.findByRole("img", { name: /Colgarse de la barra/ });
    rerender(<IlustracionFicha id="EJ-106" nombre="Estocada profunda con rotación de tronco" />);
    expect(container.innerHTML).not.toContain("EJ-098");
    expect(await screen.findByRole("img", { name: /Estocada profunda/ })).toBeInTheDocument();
  });

  it("TST-F2-037 si la descarga falla avisa, no deja nada a medias y se puede reintentar (negativo)", async () => {
    let conexion = false;
    const { guardado, pedidos } = cacheFalsa(() => conexion);
    render(
      <>
        <DescargaIlustraciones />
        <IlustracionFicha id="EJ-098" nombre={COLGARSE} />
      </>,
    );
    const boton = await screen.findByRole("button", { name: "Descargar ilustraciones" });
    fireEvent.click(boton);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudieron descargar. Revisá tu conexión y probá de nuevo.",
    );
    expect(guardado.size).toBe(0);
    expect(screen.queryByRole("img")).toBeNull();

    // Vuelve la conexión: el mismo botón sirve.
    conexion = true;
    expect(boton).toBeEnabled();
    fireEvent.click(boton);
    expect(await screen.findByRole("status")).toHaveTextContent("Ilustraciones descargadas.");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(pedidos).toHaveLength(RUTAS_APARTE.length * 2);
    expect(await screen.findByRole("img", { name: /Colgarse de la barra/ })).toBeInTheDocument();
  });

  it("TST-F2-037 en un navegador sin caché el recuadro no se muestra (negativo)", async () => {
    render(<DescargaIlustraciones />);
    await new Promise((listo) => setTimeout(listo, 20));
    expect(screen.queryByRole("button", { name: "Descargar ilustraciones" })).toBeNull();
  });
});
