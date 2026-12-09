// REQ-F4-25 · TST-F4-129 · TST-F4-130 · TST-F4-131 · TASK-F4-28 · DES-D4-18
import { describe, expect, it } from "vitest";
import { AIRE_MENU, PISO_ALTO_MENU, SEPARACION_MENU, ubicarMenu } from "./menuALaVista";

// Zona libre de ejemplo: de 120 (bajo la barra de secciones) a 600 (sobre las pestañas).
const zona = { limiteArriba: 120, limiteAbajo: 600 };

describe("ubicarMenu (DES-D4-18)", () => {
  it("las constantes son las del diseño: 4 px del botón y 8 px de aire", () => {
    expect(SEPARACION_MENU).toBe(4);
    expect(AIRE_MENU).toBe(8);
    expect(PISO_ALTO_MENU).toBe(44);
  });

  it("TST-F4-129 si no entra abajo y sí arriba, se abre hacia arriba sin tope", () => {
    // Lugar abajo = 600 - 8 - (540 + 4) = 48; lugar arriba = (500 - 4) - (120 + 8) = 368.
    expect(ubicarMenu({ botonArriba: 500, botonAbajo: 540, altoMenu: 130, ...zona })).toEqual({
      lado: "arriba",
      altoMaximo: null,
    });
  });

  it("TST-F4-130 si entra abajo, se abre hacia abajo sin tope aunque también entre arriba", () => {
    // Lugar abajo = 600 - 8 - (340 + 4) = 248; lugar arriba = (300 - 4) - 128 = 168.
    expect(ubicarMenu({ botonArriba: 300, botonAbajo: 340, altoMenu: 130, ...zona })).toEqual({
      lado: "abajo",
      altoMaximo: null,
    });
    // Con la tarjeta arriba de todo entra abajo y arriba no hay lugar.
    expect(ubicarMenu({ botonArriba: 130, botonAbajo: 170, altoMenu: 130, ...zona }).lado).toBe("abajo");
  });

  it("TST-F4-130 el borde exacto abajo entra: un alto igual al lugar disponible no lleva tope", () => {
    // Lugar abajo = 600 - 8 - (340 + 4) = 248.
    expect(ubicarMenu({ botonArriba: 300, botonAbajo: 340, altoMenu: 248, ...zona })).toEqual({
      lado: "abajo",
      altoMaximo: null,
    });
  });

  it("TST-F4-129 el borde exacto arriba entra: un alto igual al lugar disponible va arriba sin tope", () => {
    // Lugar abajo = 600 - 8 - (540 + 4) = 48; lugar arriba = (500 - 4) - 128 = 368.
    expect(ubicarMenu({ botonArriba: 500, botonAbajo: 540, altoMenu: 368, ...zona })).toEqual({
      lado: "arriba",
      altoMaximo: null,
    });
    // Un píxel más ya no entra de ningún lado: va arriba (más lugar) con tope.
    expect(ubicarMenu({ botonArriba: 500, botonAbajo: 540, altoMenu: 369, ...zona })).toEqual({
      lado: "arriba",
      altoMaximo: 368,
    });
  });

  it("TST-F4-131 si no entra de ningún lado, va hacia donde hay más lugar con ese lugar como tope", () => {
    // Zona chica: 120 a 300. Botón al medio-abajo: lugar abajo = 300 - 8 - (230 + 4) = 58; arriba = (190 - 4) - 128 = 58.
    // Más lugar abajo: botón arriba.
    expect(
      ubicarMenu({ botonArriba: 130, botonAbajo: 170, altoMenu: 300, limiteArriba: 120, limiteAbajo: 300 }),
    ).toEqual({
      lado: "abajo",
      altoMaximo: 118,
    });
    // Más lugar arriba: botón abajo.
    expect(
      ubicarMenu({ botonArriba: 230, botonAbajo: 270, altoMenu: 300, limiteArriba: 120, limiteAbajo: 300 }),
    ).toEqual({
      lado: "arriba",
      altoMaximo: 98,
    });
  });

  it("TST-F4-131 con el mismo lugar de los dos lados, gana abajo", () => {
    const r = ubicarMenu({ botonArriba: 232, botonAbajo: 272, altoMenu: 500, limiteArriba: 100, limiteAbajo: 400 });
    // arriba = (232 - 4) - 108 = 120; abajo = 400 - 8 - 276 = 116 -> arriba.
    expect(r).toEqual({ lado: "arriba", altoMaximo: 120 });
    const empate = ubicarMenu({
      botonArriba: 228,
      botonAbajo: 272,
      altoMenu: 500,
      limiteArriba: 100,
      limiteAbajo: 400,
    });
    // arriba = 224 - 108 = 116; abajo = 116.
    expect(empate).toEqual({ lado: "abajo", altoMaximo: 116 });
  });

  it("TST-F4-131 el tope nunca baja de 44 px ni queda negativo", () => {
    expect(
      ubicarMenu({ botonArriba: 130, botonAbajo: 170, altoMenu: 300, limiteArriba: 120, limiteAbajo: 180 }),
    ).toEqual({
      lado: "abajo",
      altoMaximo: PISO_ALTO_MENU,
    });
    const r = ubicarMenu({ botonArriba: 50, botonAbajo: 90, altoMenu: 300, limiteArriba: 120, limiteAbajo: 100 });
    expect(r.altoMaximo).toBe(PISO_ALTO_MENU);
  });
});
