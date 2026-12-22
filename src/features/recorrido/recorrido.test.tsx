// REQ-F1-23 · TST-F1-109 · TST-F1-110 · TST-F1-111 · TST-F1-112 · TST-F1-113 · TST-F1-114 · TST-F1-122 · TST-F1-123 · TASK-F1-17 · TASK-F1-19 · DES-F1-11 · REQ-F2-21 · TST-F2-086 · TASK-F2-23
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router, useLocation } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { apartadoPorId, rutaApartado } from "../../catalogo/guiaPrincipiantes";
import { MisDatos, type ServiciosDatos } from "../datos/MisDatos";
import { cerrarRecorrido } from "./abierto";
import { ESPERA_OBJETIVO_MS } from "./Recorrido";
import { RecorridoAbierto } from "./RecorridoAbierto";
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
function Cajas({ cajas, valores }: { cajas: Record<string, Caja | null>; valores: readonly string[] }) {
  return valores
    .filter((v) => v in cajas)
    .map((valor) => (
      <div
        key={valor}
        data-recorrido={valor}
        ref={(el) => {
          if (el === null) return;
          const c = cajas[valor] ?? { top: 0, left: 0, width: 0, height: 0 };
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
    ));
}

const TODAS: Record<string, Caja | null> = {
  semana: { top: 80, left: 16, width: 380, height: 40 },
  hoy: { top: 140, left: 16, width: 380, height: 200 },
  rutinas: { top: 64, left: 120, width: 110, height: 44 },
  "crear-rutina": { top: 300, left: 16, width: 380, height: 48 },
  libro: { top: 70, left: 340, width: 44, height: 44 },
  "/biblioteca": { top: 780, left: 82, width: 66, height: 64 },
  "/evolucion": { top: 780, left: 148, width: 66, height: 64 },
  "/personaje": { top: 780, left: 214, width: 66, height: 64 },
  "/mis-datos": { top: 780, left: 280, width: 66, height: 64 },
};

/** Las pantallas que recorre el recorrido, con sus elementos marcados, y la navegación de abajo en todas. */
function App({
  cajas,
  hayPlan = true,
  sesiones = 0,
}: {
  cajas: Record<string, Caja | null>;
  hayPlan?: boolean | undefined;
  sesiones?: number | undefined;
}) {
  const [ruta] = useLocation();
  let pantalla = (
    <main>
      <h1>Otra pantalla</h1>
    </main>
  );
  if (ruta === "/")
    pantalla = (
      <>
        <main>
          <h1>Tu plan</h1>
          <Cajas cajas={cajas} valores={["rutinas", "semana", "hoy"]} />
        </main>
        <RecorridoDelPlan hayPlan={hayPlan} sesiones={sesiones} />
      </>
    );
  if (ruta === "/plan/rutinas")
    pantalla = (
      <main>
        <h1>Mis rutinas</h1>
        <Cajas cajas={cajas} valores={["rutinas", "crear-rutina"]} />
      </main>
    );
  if (ruta === "/biblioteca")
    pantalla = (
      <main>
        <h1>Biblioteca</h1>
        <Cajas cajas={cajas} valores={["libro"]} />
      </main>
    );
  return (
    <>
      {pantalla}
      <nav>
        <Cajas cajas={cajas} valores={["/biblioteca", "/evolucion", "/personaje", "/mis-datos"]} />
      </nav>
      <RecorridoAbierto />
    </>
  );
}

function montar(
  props: { cajas?: Record<string, Caja | null>; hayPlan?: boolean | undefined; sesiones?: number | undefined } = {},
) {
  const lugar = memoryLocation({ path: "/", record: true });
  const r = render(
    <Router hook={lugar.hook}>
      <App cajas={props.cajas ?? TODAS} hayPlan={props.hayPlan} sesiones={props.sesiones} />
    </Router>,
  );
  return { ...r, lugar };
}

beforeEach(() => {
  localStorage.clear();
  olvidarPedidoDeRecorrido();
  cerrarRecorrido();
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 860 });
});
afterEach(() => {
  cleanup();
  act(() => cerrarRecorrido());
  vi.restoreAllMocks();
});

/** El diálogo a la vista (mientras espera el elemento de otra pantalla queda oculto y no cuenta). */
const dialogo = () => screen.queryByRole("dialog", { name: /.+/ });
/** Espera a que la burbuja muestre el paso `id` (los pasos de otra pantalla esperan a que su elemento aparezca). */
const enPaso = async (id: string) => {
  const d = await screen.findByRole("dialog", { name: /.+/ });
  expect(d).toHaveAttribute("data-paso", id);
  return d;
};
const siguiente = () => fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));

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
  it("TST-F1-109: recorre los pasos con Siguiente y Atrás, termina con Listo, queda visto y el foco vuelve al título", async () => {
    montar();
    const titulos: string[] = [];
    for (let i = 0; i < PASOS.length; i++) {
      const d = await enPaso(PASOS[i]?.id ?? "");
      expect(screen.getByText(`Paso ${i + 1} de ${PASOS.length}`)).toBeInTheDocument();
      titulos.push(screen.getByRole("heading", { level: 2 }).textContent ?? "");
      expect(d).toHaveFocus();
      if (i === 1) {
        fireEvent.click(screen.getByRole("button", { name: "Atrás" }));
        await enPaso(PASOS[0]?.id ?? "");
        expect(screen.getByText(`Paso 1 de ${PASOS.length}`)).toBeInTheDocument();
        siguiente();
        await enPaso(PASOS[1]?.id ?? "");
      }
      if (i < PASOS.length - 1) siguiente();
    }
    expect(titulos).toEqual(PASOS.map((p) => p.titulo));
    expect(screen.queryByRole("button", { name: "Saltear" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(dialogo()).toBeNull();
    expect(recorridoVisto()).toBe(true);
    expect(await screen.findByRole("heading", { level: 1, name: "Tu plan" })).toHaveFocus();
  });

  it("TST-F1-110: Saltear en el primer paso lo cierra y lo marca visto; Escape no lo cierra y no vuelve a salir solo", async () => {
    const { unmount } = montar();
    await enPaso("bienvenida");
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
    montar();
    expect(dialogo()).toBeNull();
    expect(document.querySelector(".recorrido-fondo")).toBeNull();
  });

  it("TST-F1-111: con sesiones hechas (un respaldo importado) o sin plan no aparece; al elegir el plan, sí", async () => {
    const { rerender, lugar } = montar({ hayPlan: false });
    expect(dialogo()).toBeNull();
    rerender(
      <Router hook={lugar.hook}>
        <App cajas={TODAS} hayPlan sesiones={0} />
      </Router>,
    );
    await enPaso("bienvenida");
    cleanup();
    act(() => cerrarRecorrido());
    localStorage.clear();
    montar({ sesiones: 4 });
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
    montar();
    expect(dialogo()).toBeNull();
  });

  it("TST-F1-112: cada paso marca su elemento; el que no está a la vista se saltea y la cuenta lo descuenta", async () => {
    montar({ cajas: { ...TODAS, semana: null } });
    const total = PASOS.length - 1;
    await enPaso("bienvenida");
    expect(screen.getByText(`Paso 1 de ${total}`)).toBeInTheDocument();
    expect(document.querySelector("[data-recorrido-hueco]")).toBeNull();
    siguiente();
    // Sin la barra de la semana, el segundo paso es la tarjeta de hoy.
    const d = await enPaso("hoy");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("La sesión de hoy");
    const hueco = document.querySelector<HTMLElement>('[data-recorrido-hueco="hoy"]');
    expect(hueco).not.toBeNull();
    expect(hueco?.style.top).toBe("134px");
    expect(hueco?.style.height).toBe("212px");
    // La tarjeta está en la mitad de arriba: la burbuja va abajo de ella.
    expect(d.style.top).toBe(`${134 + 212 + 12}px`);
    for (const id of ["rutinas", "crear", "libro"]) {
      siguiente();
      await enPaso(id);
    }
    siguiente();
    const abajo = await enPaso("progreso");
    // Evolución y Mi perfil: un solo hueco que junta las dos pestañas, con la burbuja arriba.
    const juntas = document.querySelector<HTMLElement>('[data-recorrido-hueco="progreso"]');
    expect(juntas?.style.left).toBe("142px");
    expect(juntas?.style.width).toBe(`${132 + 12}px`);
    expect(abajo.style.bottom).toBe(`${860 - 774 + 12}px`);
  });

  it("TST-F1-113: Ver el recorrido en Ajustes lo pide y el Plan lo abre aunque ya se vio; al cerrarlo se olvida el pedido", async () => {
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
    montar({ sesiones: 20 });
    await enPaso("bienvenida");
    fireEvent.click(screen.getByRole("button", { name: "Saltear" }));
    expect(recorridoPedido()).toBe(false);
  });

  it("TST-F1-113: sin alVerRecorrido, Ajustes no muestra la tarjeta del recorrido", () => {
    render(<MisDatos persistencia={true} servicios={{} as ServiciosDatos} alTerminar={() => undefined} />);
    expect(screen.queryByRole("button", { name: "Ver el recorrido" })).toBeNull();
  });

  it("TST-F1-114: Borrar todo vacía el almacenamiento local, la marca se va con él y el recorrido vuelve con el plan nuevo", async () => {
    marcarRecorridoVisto();
    expect(recorridoVisto()).toBe(true);
    // Borrar todo limpia localStorage y sessionStorage enteros (DES-D2-04): la marca no está en la base ni en el respaldo.
    localStorage.clear();
    expect(recorridoVisto()).toBe(false);
    montar();
    await enPaso("bienvenida");
  });
});

describe("Recorrido por Mis rutinas y la Biblioteca (REQ-F1-23, TASK-F1-19)", () => {
  it("TST-F1-122: abre Mis rutinas y la Biblioteca sin sumar al historial, marca cómo crear una rutina y el libro; al cerrar vuelve a Tu plan", async () => {
    const { lugar } = montar();
    await enPaso("bienvenida");
    siguiente();
    await enPaso("semana");
    siguiente();
    await enPaso("hoy");
    siguiente();
    // "Mis rutinas" se marca en la barra de secciones de Tu plan.
    await enPaso("rutinas");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Tu plan");
    expect(document.querySelector('[data-recorrido-hueco="rutinas"]')).not.toBeNull();
    siguiente();
    // El botón de crear, en Mis rutinas, con los pasos para armar una.
    await enPaso("crear");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Mis rutinas");
    expect(document.querySelector('[data-recorrido-hueco="crear"]')).not.toBeNull();
    const pasos = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(pasos).toHaveLength(4);
    expect(pasos[0]).toMatch(/gimnasio o casa/);
    expect(pasos[2]).toMatch(/llegan con ejercicios/);
    expect(pasos[3]).toMatch(/Guardar rutina/);
    siguiente();
    // El libro de la guía, en la Biblioteca.
    await enPaso("libro");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Biblioteca");
    expect(document.querySelector('[data-recorrido-hueco="libro"]')).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Atrás" }));
    await enPaso("crear");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Mis rutinas");
    fireEvent.click(screen.getByRole("button", { name: "Saltear" }));
    expect(dialogo()).toBeNull();
    expect(await screen.findByRole("heading", { level: 1, name: "Tu plan" })).toHaveFocus();
    // Los pasos cambian de pantalla reemplazando la entrada: "Volver" del teléfono no pasa por ellos.
    expect(lugar.history).toEqual(["/"]);
  });

  it("TST-F1-123: el avance se ve como una barra por paso y N/M (el lector oye Paso N de M); sin el elemento de otra pantalla, la burbuja va al centro", async () => {
    montar({ cajas: { ...TODAS, libro: null } });
    const d = await enPaso("bienvenida");
    const barras = Array.from(d.querySelectorAll(".recorrido-avance > span")).map((b) => b.getAttribute("data-estado"));
    expect(barras).toEqual(["actual", ...PASOS.slice(1).map(() => "falta")]);
    expect(d.querySelector(".recorrido-cabeza")).toHaveAttribute("aria-hidden", "true");
    expect(d.querySelector(".recorrido-numero")).toHaveTextContent(`1/${PASOS.length}`);
    expect(screen.getByText(`Paso 1 de ${PASOS.length}`)).toHaveClass("solo-lector");
    for (const id of ["semana", "hoy", "rutinas", "crear"]) {
      siguiente();
      await enPaso(id);
    }
    const ahora = d.ownerDocument.querySelector<HTMLElement>('[data-paso="crear"]');
    const estados = Array.from(ahora?.querySelectorAll(".recorrido-avance > span") ?? []).map((b) =>
      b.getAttribute("data-estado"),
    );
    expect(estados.slice(0, 5)).toEqual(["hecho", "hecho", "hecho", "hecho", "actual"]);
    // El libro no aparece: pasado el tiempo de espera, la burbuja se muestra igual, al centro y sin hueco.
    const inicio = Date.now();
    siguiente();
    expect(dialogo()).toBeNull();
    vi.spyOn(Date, "now").mockReturnValue(inicio + ESPERA_OBJETIVO_MS + 1);
    const centro = await enPaso("libro");
    expect(centro).toHaveClass("recorrido-burbuja-centro");
    expect(document.querySelector("[data-recorrido-hueco]")).toBeNull();
  });
});

describe("Ver Primeros pasos al final del recorrido (REQ-F2-21)", () => {
  it("TST-F2-086: solo en el último paso; lo cierra como Listo y abre Primeros pasos de la guía", async () => {
    expect(RUTA_PRIMEROS_PASOS).toBe(rutaApartado("primeros-pasos"));
    expect(apartadoPorId("primeros-pasos")?.titulo).toBe("Primeros pasos en el gimnasio");
    const { lugar } = montar();
    for (let i = 0; i < PASOS.length - 1; i++) {
      await enPaso(PASOS[i]?.id ?? "");
      expect(screen.queryByRole("button", { name: "Ver Primeros pasos" })).toBeNull();
      siguiente();
    }
    await enPaso(PASOS[PASOS.length - 1]?.id ?? "");
    const botones = screen.getAllByRole("button").map((b) => b.textContent);
    expect(botones).toEqual(["Ver Primeros pasos", "Atrás", "Listo"]);
    fireEvent.click(screen.getByRole("button", { name: "Ver Primeros pasos" }));
    expect(dialogo()).toBeNull();
    expect(recorridoVisto()).toBe(true);
    // Tu plan queda detrás de la guía: "Volver" lleva ahí.
    expect(lugar.history).toEqual(["/", RUTA_PRIMEROS_PASOS]);
  });
});
