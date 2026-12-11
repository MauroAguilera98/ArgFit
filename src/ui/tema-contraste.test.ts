// REQ-F7-10 · TST-F7-040 · TASK-F7-03 · DES-D4-15 · REQ-F2-03 · TST-F2-028 · TASK-F2-05 · TASK-D4-34 · REQ-F3-09 · TST-F3-034 · TASK-D4-57 · TASK-D4-58 · TST-F1-099 · TST-F1-100 · TASK-D4-72 · DES-D4-49 · TASK-D4-73 · TASK-D4-75
// REQ-F1-10 · REQ-F1-13 · TST-F1-027 · TASK-D4-01 · TASK-D4-12 · TST-F4-072 · TST-F4-073 · TASK-F4-12 · DES-D4-01
// Contraste AA (PAR-64) de los tokens de tema.css, en claro y oscuro. Lee la hoja: si alguien cambia un color, el test lo ve.
import { describe, expect, it } from "vitest";
import css from "./tema.css?raw";

function tokensDe(bloque: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const m of bloque.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)) {
    const [, nombre, valor] = m;
    if (nombre && valor) tokens[nombre] = valor.toLowerCase();
  }
  return tokens;
}

function bloque(selector: RegExp): string {
  const m = css.match(selector);
  if (!m?.[1]) throw new Error(`falta el bloque ${selector}`);
  return m[1];
}

const claro = tokensDe(bloque(/^:root\s*\{([^}]*)\}/m));
const oscuroForzado = tokensDe(bloque(/:root\[data-tema="oscuro"\]\s*\{([^}]*)\}/));
const oscuroMedia = tokensDe(bloque(/:root:not\(\[data-tema="claro"\]\)\s*\{([^}]*)\}/));

function luminancia(hex: string): number {
  const canal = (i: number) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

function contraste(a: string, b: string): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

// [frente, fondo, mínimo]
const PARES: [string, string, number][] = [
  ["texto", "fondo", 4.5],
  ["texto", "superficie", 4.5],
  ["texto", "superficie-2", 4.5],
  ["texto-suave", "fondo", 4.5],
  ["texto-suave", "superficie", 4.5],
  ["texto-tenue", "fondo", 4.5],
  ["texto-tenue", "superficie", 4.5],
  ["sobre-acento", "acento", 4.5],
  ["sobre-primario", "primario", 4.5],
  ["acento", "fondo", 4.5],
  ["acento", "superficie", 4.5],
  ["borde", "superficie", 3],
  ["peligro", "superficie", 4.5],
  ["peligro", "fondo", 4.5],
  ["cuidado", "superficie", 4.5],
  ["bien", "superficie", 4.5],
  // La marca de las guías de los tests (DES-D4-06) sobre la tarjeta de la ilustración.
  ["marca", "superficie", 4.5],
  // TASK-D4-75: la etiqueta "Sesión completa" del resumen, en verde sobre la tarjeta.
  ["exito", "superficie", 4.5],
];

// TST-F4-072: la semana compacta, "hecho" en verde y "pasó" en rojo; la letra gris de los demás días ya está arriba y
// el borde de hoy (--texto) se apoya en la tarjeta (--superficie).
const PARES_SEMANA: [string, string, number][] = [
  ["sobre-exito", "exito", 4.5],
  ["sobre-peligro", "peligro", 4.5],
  ["texto", "superficie", 4.5],
];

describe("TST-F1-027 contraste AA de los tokens", () => {
  it("TST-F1-027 el oscuro forzado y el oscuro del dispositivo usan los mismos colores", () => {
    expect(oscuroMedia).toEqual(oscuroForzado);
  });

  for (const [nombre, tokens] of [
    ["claro", claro],
    ["oscuro", oscuroForzado],
  ] as const) {
    it(`TST-F1-027 tema ${nombre}: cada par cumple AA`, () => {
      const fallas: string[] = [];
      for (const [frente, fondo, minimo] of PARES) {
        const a = tokens[frente];
        const b = tokens[fondo];
        if (!a || !b) {
          fallas.push(`falta --${frente} o --${fondo}`);
          continue;
        }
        const c = contraste(a, b);
        if (c < minimo) fallas.push(`--${frente} sobre --${fondo}: ${c.toFixed(2)} < ${minimo}`);
      }
      expect(fallas).toEqual([]);
    });
  }

  for (const [nombre, tokens] of [
    ["claro", claro],
    ["oscuro", oscuroForzado],
  ] as const) {
    it(`TST-F4-072 tema ${nombre}: "hecho" y "pasó" de la semana cumplen 4,5:1 y el borde de hoy se ve`, () => {
      const fallas: string[] = [];
      for (const [frente, fondo, minimo] of PARES_SEMANA) {
        const a = tokens[frente];
        const b = tokens[fondo];
        if (!a || !b) {
          fallas.push(`falta --${frente} o --${fondo}`);
          continue;
        }
        const c = contraste(a, b);
        if (c < minimo) fallas.push(`--${frente} sobre --${fondo}: ${c.toFixed(2)} < ${minimo}`);
      }
      expect(fallas).toEqual([]);
    });
  }

  for (const [nombre, tokens] of [
    ["claro", claro],
    ["oscuro", oscuroForzado],
  ] as const) {
    it(`TST-F7-040 tema ${nombre}: --texto-tenue es más claro que --texto-suave y se lee (4,5:1) sobre la tarjeta y el fondo`, () => {
      const tenue = tokens["texto-tenue"];
      const suave = tokens["texto-suave"];
      expect(tenue).toBeDefined();
      expect(suave).toBeDefined();
      if (!tenue || !suave) return;
      expect(luminancia(tenue)).toBeGreaterThan(luminancia(suave));
      for (const fondo of ["superficie", "fondo"]) {
        const f = tokens[fondo];
        expect(f).toBeDefined();
        if (f) expect(contraste(tenue, f)).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  // TST-F2-028 (D76): la marca de nivel lee su texto y su fondo de la hoja, así un cambio de token o de regla se ve acá.
  for (const [nombre, tokens] of [
    ["claro", claro],
    ["oscuro", oscuroForzado],
  ] as const) {
    it(`TST-F2-028 tema ${nombre}: la marca de nivel amarilla y la roja cumplen 4,5:1`, () => {
      const fallas: string[] = [];
      for (const tono of ["amarillo", "rojo"]) {
        const regla = bloque(new RegExp(`\\.marca-nivel-${tono}\\s*\\{([^}]*)\\}`));
        const fondo = regla.match(/background:\s*var\(--([\w-]+)\)/)?.[1];
        const frente = regla.match(/(?:^|;|\s)color:\s*var\(--([\w-]+)\)/)?.[1];
        const a = frente === undefined ? undefined : tokens[frente];
        const b = fondo === undefined ? undefined : tokens[fondo];
        if (!a || !b) {
          fallas.push(`.marca-nivel-${tono}: falta el color o el fondo (--${frente} sobre --${fondo})`);
          continue;
        }
        const c = contraste(a, b);
        if (c < 4.5) fallas.push(`.marca-nivel-${tono}: --${frente} sobre --${fondo}: ${c.toFixed(2)} < 4.5`);
      }
      expect(fallas).toEqual([]);
    });
  }

  it("TST-F7-040 un gris demasiado claro sobre la tarjeta blanca se detecta como contraste insuficiente (borde rechazado)", () => {
    expect(contraste("#9aa3b0", "#ffffff")).toBeLessThan(4.5);
  });

  it("TST-F4-073 un texto claro sobre verde claro se detecta como contraste insuficiente (borde rechazado)", () => {
    expect(contraste("#ffffff", "#6fd69a")).toBeLessThan(4.5);
  });

  it("TST-F1-027 el borde de un control con poco contraste se detecta (borde rechazado)", () => {
    expect(contraste("#e5e7eb", "#ffffff")).toBeLessThan(3);
  });
});

// TST-F3-034 (DES-D4-40): cada insignia de rango, texto sobre su fondo, en claro y en oscuro.
const PARES_RANGO: [string, string, number][] = ["e", "d", "c", "b", "a", "s"].map((r) => [
  `rango-${r}-texto`,
  `rango-${r}-fondo`,
  4.5,
]);

describe("TST-F3-034 contraste de las insignias de rango", () => {
  for (const [nombre, tokens] of [
    ["claro", claro],
    ["oscuro", oscuroForzado],
    ["oscuro del dispositivo", oscuroMedia],
  ] as const) {
    it(`TST-F3-034 tema ${nombre}: los seis rangos cumplen 4,5:1`, () => {
      const fallas: string[] = [];
      for (const [frente, fondo, minimo] of PARES_RANGO) {
        const a = tokens[frente];
        const b = tokens[fondo];
        if (!a || !b) {
          fallas.push(`falta --${frente} o --${fondo}`);
          continue;
        }
        const c = contraste(a, b);
        if (c < minimo) fallas.push(`--${frente} sobre --${fondo}: ${c.toFixed(2)} < ${minimo}`);
      }
      expect(fallas).toEqual([]);
    });
  }

  // DES-D4-41: la barra de cada rango toma su color de --rango-x-barra y se ve (3:1) sobre la tarjeta.
  for (const [nombre, tokens] of [
    ["claro", claro],
    ["oscuro", oscuroForzado],
    ["oscuro del dispositivo", oscuroMedia],
  ] as const) {
    it(`TST-F3-034 tema ${nombre}: la barra de cada rango existe y se ve sobre la tarjeta (3:1)`, () => {
      const fallas: string[] = [];
      for (const r of ["e", "d", "c", "b", "a", "s"]) {
        const barra = tokens[`rango-${r}-barra`];
        const sup = tokens.superficie;
        if (!barra || !sup) fallas.push(`falta --rango-${r}-barra o --superficie`);
        else if (contraste(barra, sup) < 3) fallas.push(`--rango-${r}-barra: ${contraste(barra, sup).toFixed(2)} < 3`);
      }
      expect(fallas).toEqual([]);
    });
  }

  it("TST-F3-034 la S es dorada y la E gris en los dos temas (DES-D4-41)", () => {
    for (const t of [claro, oscuroForzado, oscuroMedia]) expect(t["rango-s-fondo"]).toBe("#f2b705");
    expect(claro["rango-e-fondo"]).toBe("#e1e5eb");
    expect(oscuroForzado["rango-e-fondo"]).toBe("#2b3648");
  });

  it("TST-F3-034 la pastilla del radar usa el par medido de cada rango (fondo y texto), sin colores sueltos (AF-04)", () => {
    for (const r of ["e", "d", "c", "b", "a", "s"]) {
      expect(css).toMatch(new RegExp(`\\.radar-pastilla-${r} rect \\{\\s*fill: var\\(--rango-${r}-fondo\\);`));
      expect(css).toMatch(new RegExp(`\\.radar-pastilla-${r} text \\{\\s*fill: var\\(--rango-${r}-texto\\);`));
    }
  });

  it("TST-F3-034 un texto de rango sin contraste se detecta (borde rechazado)", () => {
    expect(contraste("#fef9c3", "#fde68a")).toBeLessThan(4.5);
  });
});
