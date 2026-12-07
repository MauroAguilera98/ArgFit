// REQ-F4-18 · TST-F4-047 · TST-F4-072 · TST-F4-073 · TASK-D4-38 · DES-D4-30
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { EstadoDia } from "../../domain/dias";
import { ANCHO_CAMINO, altoCamino, Camino, type ParadaCamino, puntosCamino, trazoCamino, X_ROTULO } from "./Camino";

afterEach(cleanup);

const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const semana = (estados: EstadoDia[], hoy: number): ParadaCamino[] =>
  estados.map((estado, i) => ({
    clave: `d${i}`,
    letra: "LMXJVSD"[i] ?? "",
    dia: DIAS[i] ?? "",
    que: estado === "descanso" ? "Libre" : `Sesión ${i}`,
    tipo: estado === "descanso" ? "libre" : "fuerza",
    estado,
    estadoCorto: estado === "hecha" ? "hecho" : estado === "ya pasó" ? "pasó" : "",
    esHoy: i === hoy,
  }));

describe("camino de la semana (REQ-F4-18, DES-D4-30)", () => {
  it("TST-F4-047 siete paradas en orden, de arriba hacia abajo y dentro del dibujo", () => {
    const puntos = puntosCamino(7);
    expect(puntos).toHaveLength(7);
    puntos.forEach(([x, y], i) => {
      expect(x).toBeGreaterThan(28);
      expect(x).toBeLessThan(ANCHO_CAMINO);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(altoCamino(7));
      const previo = puntos[i - 1];
      if (previo !== undefined) {
        expect(y).toBeGreaterThan(previo[1]);
        // Zigzag: cada parada se corre de lado respecto de la anterior y deja lugar al rótulo.
        expect(Math.abs(x - previo[0])).toBeGreaterThanOrEqual(30);
        expect(x + 28).toBeLessThanOrEqual(X_ROTULO);
      }
    });
    expect(trazoCamino(puntos).match(/C/g)).toHaveLength(6);
    expect(trazoCamino(puntos)).not.toMatch(/NaN|undefined/);
  });

  it("TST-F4-072 hoy lleva aria-current, el tramo recorrido llega hasta hoy y cada parada dice su estado completo", () => {
    const { container } = render(
      <Camino paradas={semana(["hecha", "ya pasó", "hoy", "pendiente", "pendiente", "descanso", "descanso"], 2)} />,
    );
    const paradas = screen.getAllByRole("listitem");
    expect(paradas).toHaveLength(7);
    expect(paradas.filter((p) => p.hasAttribute("aria-current"))).toHaveLength(1);
    expect(screen.getByLabelText("miércoles: hoy")).toHaveAttribute("aria-current", "date");
    expect(screen.getByLabelText("lunes: hecha")).toHaveTextContent(/hecho$/);
    expect(screen.getByLabelText("martes: ya pasó")).toHaveTextContent(/pasó$/);
    expect(screen.getByLabelText("sábado: descanso")).toHaveAttribute("data-tipo", "libre");
    // El recorrido une el lunes con hoy: dos curvas.
    expect(container.querySelector(".camino-recorrido")?.getAttribute("d")?.match(/C/g)).toHaveLength(2);
  });

  it("TST-F4-073 con hoy en lunes no hay tramo recorrido y un día hecho que es hoy lo dice en su nombre", () => {
    const { container } = render(
      <Camino
        paradas={semana(["hecha", "pendiente", "pendiente", "descanso", "descanso", "descanso", "descanso"], 0)}
      />,
    );
    expect(container.querySelector(".camino-recorrido")).toBeNull();
    expect(screen.getByLabelText("lunes: hecha (hoy)")).toHaveAttribute("aria-current", "date");
    expect(render(<Camino paradas={[]} />).container.querySelectorAll("li")).toHaveLength(0);
  });
});
