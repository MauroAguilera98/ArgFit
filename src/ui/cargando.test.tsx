// REQ-F1-10 · TST-F1-027 · TST-F1-028 · TASK-D4-55 · DES-D4-38
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Cargando } from "./Cargando";
import { Emblema } from "./Emblema";
import css from "./tema.css?raw";

afterEach(cleanup);

const ESCUDO = /d="(M32 4[^"]*)"/;

/** Cuerpo de cada bloque `@media (prefers-reduced-motion: no-preference) { … }` (llaves balanceadas). */
function bloquesSinPreferencia(): string[] {
  const marca = "@media (prefers-reduced-motion: no-preference)";
  const salida: string[] = [];
  let desde = css.indexOf(marca);
  while (desde !== -1) {
    const abre = css.indexOf("{", desde);
    let nivel = 0;
    let i = abre;
    for (; i < css.length; i++) {
      if (css[i] === "{") nivel++;
      if (css[i] === "}") nivel--;
      if (nivel === 0) break;
    }
    salida.push(css.slice(abre + 1, i));
    desde = css.indexOf(marca, i);
  }
  return salida;
}

const sinMedia = () => {
  let resto = css;
  for (const b of bloquesSinPreferencia()) resto = resto.replace(b, "");
  return resto;
};

const reglasCargando = () => css.match(/[^{}]*\.cargando[^{}]*\{[^}]*\}/g) ?? [];

describe("Cargando", () => {
  it("TST-F1-027 es un aviso role=status con el texto exacto, el dibujo oculto y sin h1", () => {
    const { container } = render(<Cargando />);
    expect(screen.getByRole("status")).toHaveTextContent(/^Cargando…$/);
    expect(container.querySelector("main.cargando")).not.toBeNull();
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    // El dibujo no entra en el nombre accesible del aviso.
    for (const svg of container.querySelectorAll("svg")) expect(svg.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("TST-F1-027 el dibujo usa el mismo escudo que el Emblema", () => {
    const { container: a } = render(<Cargando />);
    const { container: b } = render(<Emblema />);
    const escudo = b.innerHTML.match(ESCUDO)?.[1];
    expect(escudo).toBeTruthy();
    expect(a.innerHTML).toContain(escudo);
  });

  it("TST-F1-027 el Emblema común no cambia: sin clase en la pesa", () => {
    const { container } = render(<Emblema />);
    expect(container.querySelector("g")?.hasAttribute("class")).toBe(false);
  });
});

describe("Cargando en tema.css", () => {
  it("TST-F1-028 las animaciones del aviso están solo con movimiento permitido", () => {
    const bloques = bloquesSinPreferencia().join("\n");
    expect(bloques).toMatch(/\.cargando[^{]*\{[^}]*animation:/);
    expect(bloques).toMatch(/@keyframes cargando-/);
    // Negativo: fuera del media, ninguna regla del aviso ni sus keyframes animan.
    const fuera = sinMedia();
    expect(fuera).not.toMatch(/@keyframes cargando-/);
    for (const regla of fuera.match(/[^{}]*\.cargando[^{}]*\{[^}]*\}/g) ?? []) expect(regla).not.toMatch(/animation/);
  });

  it("TST-F1-028 con reducir movimiento el aro no se dibuja y el aviso es visible de entrada", () => {
    const fuera = sinMedia();
    expect(fuera).toMatch(/\.cargando-aro\s*\{[^}]*display:\s*none/);
    const bloque = fuera.match(/\.cargando-contenido\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(bloque).not.toMatch(/opacity:\s*0/);
    // El fundido parte de opacidad 0 solo dentro del media, con 150 ms de espera.
    const dentro = bloquesSinPreferencia().join("\n");
    expect(dentro).toMatch(/opacity:\s*0/);
    expect(dentro).toMatch(/animation-delay:\s*150ms/);
    expect(dentro).toMatch(/\.cargando-aro\s*\{[^}]*display:\s*(block|inline)/);
  });

  it("TST-F1-028 los keyframes nuevos solo tocan transform y opacity, y las reglas no llevan colores fijos", () => {
    for (const k of css.match(/@keyframes cargando-[\s\S]*?\}\s*\}/g) ?? []) {
      const props = [...k.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
      for (const p of props) expect(["transform", "opacity"]).toContain(p);
    }
    expect(css).toMatch(/@keyframes cargando-pesa/);
    expect(css).toMatch(/@keyframes cargando-aro/);
    expect(css).toMatch(/@keyframes cargando-entra/);
    const reglas = [
      ...reglasCargando(),
      ...bloquesSinPreferencia().flatMap((b) => b.match(/[^{}]*\.cargando[^{}]*\{[^}]*\}/g) ?? []),
    ];
    expect(reglas.length).toBeGreaterThan(3);
    for (const r of reglas) expect(r).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
});
