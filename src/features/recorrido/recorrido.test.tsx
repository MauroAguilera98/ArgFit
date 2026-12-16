// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-111 · TST-F1-112 · TST-F1-113 · TST-F1-114 · TASK-F1-17 · DES-F1-11 · REQ-F2-21 · TST-F2-086 · TASK-F2-23
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { apartadoPorId, rutaApartado } from "../../catalogo/guiaPrincipiantes";
import { MisDatos, type ServiciosDatos } from "../datos/MisDatos";
import { RecorridoDelPlan } from "./RecorridoDelPlan";
import {
  debeMostrarRecorrido,
  marcarRecorridoVisto,
  olvidarPedidoDeRecorrido,
  PASOS,
  pedirRecorrido,
  RUTA_PRIMEROS_PASOS,
  recorridoPedido,
  recorridoVisto,
} from "./recorrido";

type Caja = { top: number; left: number; width: number; height: number };

/** jsdom no mide: cada objetivo trae su caja a mano. Sin caja (o con ancho 0), el objetivo "no ocupa lugar". */
function Pantalla({ cajas }: { cajas: Record<string, Caja | null> }) {
  return (
    <main>
      <h1>Tu plan</h1>
      {Object.entries(cajas).map(([valor, caja]) => (
        <div
          key={valor}
          data-recorrido={valor}
          ref={(el) => {
            if (el === null) return;
            const c = caja ?? { top: 0, left: 0, width: 0, height: 0 };
            el.getBoundingClientRect = () =>
              ({
                ...c,
                x: c.left,
                y: c.top,
                right: c.left + c.width,
                bottom: c.top + c.height,
                toJSON: () => c,
              }) as DOMRect;
          }}
        />
      ))}
    </main>
  );
}

const TODAS: Record<string, Caja> = {
  semana: { top: 80, left: 16, width: 380, height: 40 },
  hoy: { top: 140, left: 16, width: 380, height: 200 },
  "/biblioteca": { top: 780, left: 82, width: 66, height: 64 },
  "/evolucion": { top: 780, left: 148, width: 66, height: 64 },
  "/personaje": { top: 780, left: 214, width: 66, height: 64 },
  "/mis-datos": { top: 780, left: 280, width: 66, height: 64 },
};

beforeEach(() => {
  localStorage.clear();
  olvidarPedidoDeRecorrido();
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 860 });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const dialogo = () => screen.queryByRole("dialog", { name: /.+/ });

describe("debeMostrarRecorrido (REQ-F1-23)", () => {
  it("TST-F1-109: con plan, sin sesiones y sin verlo, se muestra; TST-F1-113: pedido desde Ajustes, se muestra aunque ya se vio", () => {
    expect(debeMostrarRecorrido({ hayPlan: true, sesiones: 0, visto: false, pedido: false })).toBe(true);
    expect(debeMostrarRecorrido({ hayPlan: true, sesiones: 12, visto: true, pedido: true })).toBe(true);
  });

  it("TST-F1-111: no se muestra sin plan, con sesiones, ya visto, sin almacenamiento o con las sesiones sin leer", () => {
    expect(debeMostrarRecorrido({ hayPlan: false, sesiones: 0, visto: false, pedido: false })).toBe(false);
    expect(debeMostrarRecorrido({ hayPlan: false, sesiones: 0, visto: false, pedido: true })).toBe(false);
    expect(debeMostrarRecorrido({ hayPlan: true, sesiones: 3, visto: false, pedido: false })).toBe(false);
    expect(debeMostrarRecorrido({ hayPlan: true, sesiones: 0, visto: true, pedido: false })).toBe(false);
    expect(debeMostrarRecorrido({ hayPlan: true, sesiones: 0, visto: null, pedido: false })).toBe(false);
    expect(debeMostrarRecorrido({ hayPlan: true, sesiones: null, visto: false, pedido: false })).toBe(false);
  });
});

describe("Recorrido en Tu plan (REQ-F1-23)", () => {
  it("TST-F1-109: recorre los seis pasos con Siguiente y Atrás, termina con Listo, queda visto y el foco vuelve al título", () => {
    render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </>,
    );
    const titulos: string[] = [];
    for (let i = 0; i < PASOS.length; i++) {
      expect(screen.getByText(`Paso ${i + 1} de ${PASOS.length}`)).toBeInTheDocument();
      titulos.push(screen.getByRole("heading", { level: 2 }).textContent ?? "");
      expect(dialogo()).toHaveFocus();
      if (i === 1) {
        fireEvent.click(screen.getByRole("button", { name: "Atrás" }));
        expect(screen.getByText(`Paso 1 de ${PASOS.length}`)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
      }
      if (i < PASOS.length - 1) fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    }
    expect(titulos).toEqual(PASOS.map((p) => p.titulo));
    expect(screen.queryByRole("button", { name: "Saltear" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(dialogo()).toBeNull();
    expect(recorridoVisto()).toBe(true);
    expect(screen.getByRole("heading", { level: 1, name: "Tu plan" })).toHaveFocus();
  });

  it("TST-F1-110: Saltear en el primer paso lo cierra y lo marca visto; Escape no lo cierra y no vuelve a salir solo", () => {
    const { unmount } = render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </>,
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(dialogo()).not.toBeNull();
    // Tocar la capa, fuera de la burbuja, no la cierra ni le saca el foco.
    const capa = document.querySelector(".recorrido-fondo");
    expect(capa).not.toBeNull();
    if (capa !== null) expect(fireEvent.mouseDown(capa)).toBe(false);
    expect(dialogo()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Saltear" }));
    expect(dialogo()).toBeNull();
    expect(recorridoVisto()).toBe(true);
    unmount();
    render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </>,
    );
    expect(dialogo()).toBeNull();
  });

  it("TST-F1-111: con sesiones hechas (un respaldo importado) o sin plan no aparece; al elegir el plan, sí", () => {
    const { rerender } = render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan={false} sesiones={0} />
      </>,
    );
    expect(dialogo()).toBeNull();
    rerender(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </>,
    );
    expect(dialogo()).not.toBeNull();
    cleanup();
    localStorage.clear();
    render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={4} />
      </>,
    );
    expect(dialogo()).toBeNull();
    expect(recorridoVisto()).toBe(false);
  });

  it("TST-F1-111: si el almacenamiento falla, no se muestra solo y marcarlo no rompe nada", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(recorridoVisto()).toBeNull();
    expect(() => marcarRecorridoVisto()).not.toThrow();
    render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </>,
    );
    expect(dialogo()).toBeNull();
  });

  it("TST-F1-112: cada paso marca su elemento; el que no está a la vista se saltea y la cuenta lo descuenta", () => {
    render(
      <>
        <Pantalla cajas={{ ...TODAS, semana: null }} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </>,
    );
    const total = PASOS.length - 1;
    expect(screen.getByText(`Paso 1 de ${total}`)).toBeInTheDocument();
    expect(document.querySelector("[data-recorrido-hueco]")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    // Sin la barra de la semana, el segundo paso es la tarjeta de hoy.
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("La sesión de hoy");
    const hueco = document.querySelector<HTMLElement>('[data-recorrido-hueco="hoy"]');
    expect(hueco).not.toBeNull();
    expect(hueco?.style.top).toBe("134px");
    expect(hueco?.style.height).toBe("212px");
    // La tarjeta está en la mitad de arriba: la burbuja va abajo de ella.
    expect(dialogo()?.style.top).toBe(`${134 + 212 + 12}px`);
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    // Evolución y Mi perfil: un solo hueco que junta las dos pestañas, con la burbuja arriba.
    const juntas = document.querySelector<HTMLElement>('[data-recorrido-hueco="progreso"]');
    expect(juntas?.style.left).toBe("142px");
    expect(juntas?.style.width).toBe(`${132 + 12}px`);
    expect(dialogo()?.style.bottom).toBe(`${860 - 774 + 12}px`);
  });

  it("TST-F1-113: Ver el recorrido en Ajustes lo pide y el Plan lo abre aunque ya se vio; al cerrarlo se olvida el pedido", () => {
    marcarRecorridoVisto();
    const alVerRecorrido = vi.fn(() => pedirRecorrido());
    render(
      <MisDatos
        persistencia={true}
        servicios={{} as ServiciosDatos}
        alTerminar={() => undefined}
        alVerRecorrido={alVerRecorrido}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ver el recorrido" }));
    expect(alVerRecorrido).toHaveBeenCalledTimes(1);
    expect(recorridoPedido()).toBe(true);
    cleanup();
    render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={20} />
      </>,
    );
    expect(dialogo()).not.toBeNull();
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Saltear" }));
    });
    expect(recorridoPedido()).toBe(false);
  });

  it("TST-F1-113: sin alVerRecorrido, Ajustes no muestra la tarjeta del recorrido", () => {
    render(<MisDatos persistencia={true} servicios={{} as ServiciosDatos} alTerminar={() => undefined} />);
    expect(screen.queryByRole("button", { name: "Ver el recorrido" })).toBeNull();
  });

  it("TST-F1-114: Borrar todo vacía el almacenamiento local, la marca se va con él y el recorrido vuelve con el plan nuevo", () => {
    marcarRecorridoVisto();
    expect(recorridoVisto()).toBe(true);
    // Borrar todo limpia localStorage y sessionStorage enteros (DES-D2-04): la marca no está en la base ni en el respaldo.
    localStorage.clear();
    expect(recorridoVisto()).toBe(false);
    render(
      <>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </>,
    );
    expect(dialogo()).not.toBeNull();
  });
});

describe("Ver Primeros pasos al final del recorrido (REQ-F2-21)", () => {
  it("TST-F2-086: solo en el último paso; lo cierra como Listo y abre Primeros pasos de la guía", () => {
    expect(RUTA_PRIMEROS_PASOS).toBe(rutaApartado("primeros-pasos"));
    expect(apartadoPorId("primeros-pasos")?.titulo).toBe("Primeros pasos en el gimnasio");
    const lugar = memoryLocation({ path: "/", record: true });
    render(
      <Router hook={lugar.hook}>
        <Pantalla cajas={TODAS} />
        <RecorridoDelPlan hayPlan sesiones={0} />
      </Router>,
    );
    for (let i = 0; i < PASOS.length - 1; i++) {
      expect(screen.queryByRole("button", { name: "Ver Primeros pasos" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    }
    const botones = screen.getAllByRole("button").map((b) => b.textContent);
    expect(botones.slice(-2)).toEqual(["Ver Primeros pasos", "Listo"]);
    fireEvent.click(screen.getByRole("button", { name: "Ver Primeros pasos" }));
    expect(dialogo()).toBeNull();
    expect(recorridoVisto()).toBe(true);
    expect(lugar.history.at(-1)).toBe(RUTA_PRIMEROS_PASOS);
  });
});
