// REQ-F3-01 · REQ-F3-02 · TST-F3-045 · TST-F3-046 · TST-F3-047 · TASK-D4-76 · DES-D4-52
import { describe, expect, it } from "vitest";
import { GUIAS_MOVILIDAD, GUIAS_POSTURA, guiaDe } from "./guias";
import {
  claveGuia,
  guiaNuevaDe,
  type MarcaFigura,
  MEDIDAS_GUIAS,
  type PuntoImagen,
  puntosDePuntaje,
  URLS_GUIAS,
} from "./guiasNuevas";
import { ALTO_NUEVA, ANCHO_NUEVA, type RecorteNueva } from "./movimientoNuevas";

const CON_IMAGEN = [
  "movilidad:cadera",
  "movilidad:hombros",
  "movilidad:isquiotibiales",
  "movilidad:toracica",
  "postura:cabeza",
  "postura:hombros",
];
// Todas las guías de los tests (las de contorno), con la clave de medición de cada lado en movilidad.
const MEDICIONES = [
  ...Object.keys(GUIAS_MOVILIDAD).flatMap((z) => [
    ["movilidad", `${z}_izquierdo`] as const,
    ["movilidad", `${z}_derecho`] as const,
  ]),
  ...Object.keys(GUIAS_POSTURA).map((c) => ["postura", c] as const),
];

/** La ventana del recorte de una figura: [x0, y0, x1, y1] en píxeles de la imagen. */
const ventana = (
  [w, h, xl, yl, xr, yr]: RecorteNueva,
  figura: "inicio" | "final",
): [x0: number, y0: number, x1: number, y1: number] =>
  figura === "inicio" ? [xl, yl, xl + w, yl + h] : [xr, yr, xr + w, yr + h];

/** Los puntos que tienen que verse de una marca (con su margen: el radio del aro o del número). */
const extremos = (m: MarcaFigura): PuntoImagen[] =>
  m.tipo === "aro"
    ? [
        [m.centro[0] - m.radio, m.centro[1] - m.radio],
        [m.centro[0] + m.radio, m.centro[1] + m.radio],
      ]
    : m.puntos.flatMap((p) => [
        p.en,
        [p.rotulo[0], p.rotulo[1] - 12] as const,
        [p.rotulo[0], p.rotulo[1] + 12] as const,
      ]);

const grados = (desde: PuntoImagen, hasta: PuntoImagen) =>
  (Math.atan2(-(hasta[1] - desde[1]), hasta[0] - desde[0]) * 180) / Math.PI;

describe("guías de los tests con las ilustraciones nuevas (REQ-F3-01, REQ-F3-02, DES-D4-52)", () => {
  it("TST-F3-045 las 6 guías con imagen tienen imagen empaquetada, recorte y marca, y ninguna otra", () => {
    expect(Object.keys(URLS_GUIAS).sort()).toEqual(CON_IMAGEN);
    expect(Object.keys(MEDIDAS_GUIAS).sort()).toEqual(CON_IMAGEN);
    for (const [tipo, clave] of MEDICIONES) {
      const nueva = guiaNuevaDe(tipo, clave);
      expect(nueva !== undefined, clave).toBe(CON_IMAGEN.includes(claveGuia(tipo, clave)));
      // Viene con la app: dirección del empaquetado, ni de otro servidor ni leída de la caché de descargas.
      if (nueva !== undefined) expect(nueva.url, clave).not.toMatch(/^(https?:|blob:|data:)/);
    }
  });

  it("TST-F3-046 tobillos y zona lumbar no tienen imagen nueva y conservan su figura de contorno", () => {
    for (const [tipo, clave] of [
      ["movilidad", "tobillos_izquierdo"],
      ["movilidad", "tobillos_derecho"],
      ["postura", "lumbar"],
    ] as const) {
      expect(guiaNuevaDe(tipo, clave), clave).toBeUndefined();
      expect(guiaDe(tipo, clave), clave).toBeDefined();
    }
    // Una clave fuera de los tests no tiene ninguna de las dos.
    expect(guiaNuevaDe("movilidad", "codos_izq")).toBeUndefined();
  });

  it("TST-F3-045 los dos lados de una zona comparten la guía y la clave 'hombros' no se cruza entre movilidad y postura", () => {
    expect(guiaNuevaDe("movilidad", "hombros_izquierdo")).toEqual(guiaNuevaDe("movilidad", "hombros_derecho"));
    expect(guiaNuevaDe("postura", "hombros")?.url).not.toBe(guiaNuevaDe("movilidad", "hombros_izquierdo")?.url);
  });

  it("TST-F3-047 cada marca entra en la ventana de su figura y queda del lado de su figura en la columna de corte", () => {
    for (const [k, { recorte, marca }] of Object.entries(MEDIDAS_GUIAS)) {
      const [w, h, , , , , c] = recorte;
      expect(w > 0 && w <= ANCHO_NUEVA && h > 0 && h <= ALTO_NUEVA, k).toBe(true);
      for (const figura of ["inicio", "final"] as const) {
        const [x0, y0, x1, y1] = ventana(recorte, figura);
        for (const [x, y] of extremos(marca[figura])) {
          expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${k} ${figura} (${x}, ${y}) fuera de la ventana`).toBe(
            true,
          );
          expect(figura === "inicio" ? x < c : x > c, `${k} ${figura} (${x}, ${y}) del otro lado del corte`).toBe(true);
        }
      }
    }
  });

  it("TST-F3-047 hombros e isquiotibiales llevan los 4 puntos numerados con los ángulos de la guía de contorno; las demás, un aro", () => {
    for (const [k, { marca }] of Object.entries(MEDIDAS_GUIAS)) {
      const [tipo, zona = ""] = k.split(":") as ["movilidad" | "postura", string];
      const conPuntos = tipo === "movilidad" && ["hombros", "isquiotibiales"].includes(zona);
      const contorno = (guiaDe(tipo, tipo === "movilidad" ? `${zona}_izquierdo` : zona)?.equipo ?? []).flatMap((e) =>
        e.tipo === "puntaje" ? [grados(e.en, e.rotulo)] : [],
      );
      for (const figura of ["inicio", "final"] as const) {
        const m = marca[figura];
        expect(m.tipo, `${k} ${figura}`).toBe(conPuntos ? "puntajes" : "aro");
        if (m.tipo !== "puntajes") continue;
        expect(m.puntos.map((p) => p.numero)).toEqual([1, 2, 3, 4]);
        const angulos = m.puntos.map((p) => grados(m.centro, p.en));
        expect(contorno, k).toHaveLength(4);
        for (const [i, a] of angulos.entries())
          expect(Math.abs(a - (contorno[i] ?? Number.NaN)), `${k} punto ${i + 1}`).toBeLessThan(0.5);
        for (const p of m.puntos)
          expect(Math.hypot(p.en[0] - m.centro[0], p.en[1] - m.centro[1])).toBeCloseTo(m.radio, 6);
      }
      // La figura de final es la de inicio corrida a la derecha, punto por punto.
      if (marca.inicio.tipo === "puntajes" && marca.final.tipo === "puntajes") {
        const fin = marca.final;
        const dx = (fin.puntos[0]?.en[0] ?? 0) - (marca.inicio.puntos[0]?.en[0] ?? 0);
        expect(dx).toBeGreaterThan(0);
        for (const [i, p] of marca.inicio.puntos.entries()) {
          expect(fin.puntos[i]?.en[0]).toBeCloseTo(p.en[0] + dx, 6);
          expect(fin.puntos[i]?.en[1]).toBeCloseTo(p.en[1], 6);
        }
      }
    }
  });

  it("TST-F3-047 el número va sobre el radio y, si ahí no entra en la ventana (borde rechazado), a la derecha del punto", () => {
    const [afuera] = puntosDePuntaje([100, 100], 50, [90], 0);
    expect(afuera?.rotulo[0]).toBeCloseTo(100, 6);
    expect(afuera?.rotulo[1]).toBeCloseTo(22, 6);
    const [corrido] = puntosDePuntaje([100, 100], 50, [90], 30);
    expect(corrido?.rotulo[0]).toBeCloseTo(128, 6);
    expect(corrido?.rotulo[1]).toBeCloseTo(50, 6);
    const [debajo] = puntosDePuntaje([100, 100], 50, [0], 0, [1]);
    expect(debajo?.rotulo).toEqual([150, 128]);
  });
});
