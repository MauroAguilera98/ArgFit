// REQ-F4-38 · TST-F4-155 · TST-F4-156 · DES-F4-07 · TASK-F4-34
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { DESLIZAR_PX, Preguntas, type Tarjeta } from "./Preguntas";

afterEach(cleanup);

/** Tres preguntas; la segunda sin respuesta hasta tocar "Responder". */
function Pantalla({ desde = 0 }: { desde?: number }) {
  const [actual, setActual] = useState(desde);
  const [respondida, setRespondida] = useState(false);
  const tarjetas: Tarjeta[] = [
    { id: "a", pregunta: "Primera", respondida: true, contenido: <p>Uno</p> },
    {
      id: "b",
      pregunta: "Segunda",
      respondida,
      contenido: (
        <button type="button" aria-pressed={respondida} onClick={() => setRespondida(true)}>
          Responder
        </button>
      ),
    },
    { id: "c", pregunta: "Tercera", respondida: true, contenido: <p>Tres</p> },
  ];
  return <Preguntas tarjetas={tarjetas} actual={actual} alIr={setActual} />;
}

const tarjeta = () => screen.getByRole("group");
function deslizar(dx: number, dy = 0) {
  const el = tarjeta();
  fireEvent.touchStart(el, { touches: [{ clientX: 200, clientY: 300 }] });
  fireEvent.touchEnd(el, { changedTouches: [{ clientX: 200 + dx, clientY: 300 + dy }] });
}

describe("preguntas de a una por tarjeta (REQ-F4-38)", () => {
  it("TST-F4-155 las flechas y el dedo van y vuelven, y la respuesta elegida sigue marcada", () => {
    render(<Pantalla />);
    expect(tarjeta()).toHaveAccessibleName("Primera");
    expect(screen.queryByRole("button", { name: "Anterior" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(tarjeta()).toHaveAccessibleName("Segunda");
    // El foco va a la tarjeta nueva: el lector oye la pregunta.
    expect(tarjeta()).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Responder" }));
    deslizar(-DESLIZAR_PX);
    expect(tarjeta()).toHaveAccessibleName("Tercera");
    // A la derecha, la anterior, con lo elegido marcado.
    deslizar(DESLIZAR_PX + 20);
    expect(tarjeta()).toHaveAccessibleName("Segunda");
    expect(screen.getByRole("button", { name: "Responder" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(tarjeta()).toHaveAccessibleName("Primera");
  });

  it("TST-F4-156 sin respuesta no se pasa a la siguiente, ni antes de la primera, ni con un gesto corto o de arriba a abajo", () => {
    render(<Pantalla desde={1} />);
    expect(tarjeta()).toHaveAccessibleName("Segunda");
    // Sin respuesta: no hay flecha a la siguiente y deslizar no avanza.
    expect(screen.queryByRole("button", { name: "Siguiente" })).toBeNull();
    deslizar(-200);
    expect(tarjeta()).toHaveAccessibleName("Segunda");
    // Un gesto corto o más vertical que horizontal no cambia de tarjeta.
    deslizar(DESLIZAR_PX - 1);
    expect(tarjeta()).toHaveAccessibleName("Segunda");
    deslizar(80, 120);
    expect(tarjeta()).toHaveAccessibleName("Segunda");
    deslizar(DESLIZAR_PX);
    expect(tarjeta()).toHaveAccessibleName("Primera");
    // En la primera no hay anterior.
    deslizar(200);
    expect(tarjeta()).toHaveAccessibleName("Primera");
    expect(screen.queryByRole("button", { name: "Anterior" })).toBeNull();
  });
});
