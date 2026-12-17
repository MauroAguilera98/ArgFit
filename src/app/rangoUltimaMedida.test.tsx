// REQ-F7-09 · REQ-F7-07 · REQ-F7-12 · REQ-F7-15 · TST-F7-057 · TST-F7-058 · TST-F7-059 · TASK-F7-07
// @vitest-environment jsdom
// D153: el rango que muestra el personaje (lista y radar) es el de la medida más reciente, también hacia abajo, con la
// base real: los tests se guardan con `guardarMedicion`, que escribe los puntajes medidos, y el personaje sale de la
// proyección. Volver a un rango ya festejado no repite el festejo.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import { leerHechos } from "../data/progreso";
import { PERSONAJE } from "../data/proyecciones";
import { guardarMedicion, MEDICIONES_MOVILIDAD, MEDICIONES_POSTURA } from "../data/tests";
import { festejoPendiente, fusionarMarca, marcaDe } from "../domain/personaje";
import { Personaje } from "../features/personaje/Personaje";
import { fraccionRadar } from "../ui/Radar";

let db: ArgFitDb;
let gen: number;
beforeEach(async () => {
  db = crearDb(`argfit-rango-${crypto.randomUUID()}`);
  await db.open();
  gen = await leerGeneracion(db);
});
afterEach(async () => {
  cleanup();
  db.close();
  await db.delete();
});

const hora = (dia: number, h: number) => new Date(2026, 11, dia, h).getTime();

type Tipo = "movilidad" | "postura" | "resistencia";
/** Un test completo con un valor alto (`alto`) o bajo; da los puntajes de `PUNTAJES`. */
async function test(id: string, tipo: Tipo, alto: boolean, ahora: number) {
  const valores: [string, number][] =
    tipo === "movilidad"
      ? MEDICIONES_MOVILIDAD.map((k) => [k, alto ? 3 : 0])
      : tipo === "postura"
        ? MEDICIONES_POSTURA.map((k) => [k, alto ? 2 : 0])
        : [
            ["flexiones", alto ? 26 : 0],
            ["plancha", alto ? 120 : 0],
          ];
  for (const [clave, valor] of valores) await guardarMedicion(db, gen, { testId: id, tipo, clave, valor, ahora });
}
const PUNTAJES: Record<Tipo, { alto: number; rangoAlto: string }> = {
  movilidad: { alto: 75, rangoAlto: "A" },
  postura: { alto: 66, rangoAlto: "B" },
  resistencia: { alto: 65, rangoAlto: "B" },
};
const NOMBRE: Record<Tipo, string> = { movilidad: "Movilidad", postura: "Postura", resistencia: "Resistencia" };

async function personaje(ahora: number) {
  return PERSONAJE.calcular(await leerHechos(db), ahora);
}
const atributo = (p: Awaited<ReturnType<typeof personaje>>, tipo: Tipo) => p.atributos.find((a) => a.atributo === tipo);

/** Lo que dibuja el radar para un eje: la letra de la pastilla y la distancia del punto al centro, como fracción. */
function radar(nombre: string) {
  const punto = document.querySelector(`[data-eje="${nombre}"]`);
  const cx = Number(punto?.getAttribute("cx"));
  const cy = Number(punto?.getAttribute("cy"));
  const centro = { x: 170, y: 140 };
  const pastilla = [...document.querySelectorAll(".radar-pastilla")].find(
    (g) => g.parentElement?.querySelector(".radar-nombre")?.textContent === nombre,
  );
  return {
    fraccion: Math.round((Math.hypot(cx - centro.x, cy - centro.y) / 84) * 100) / 100,
    letra: pastilla?.querySelector(".radar-rango")?.textContent ?? null,
  };
}

describe("el rango sigue a la medida más reciente (D153)", () => {
  for (const tipo of ["movilidad", "postura", "resistencia"] as const) {
    it(`TST-F7-057 ${tipo}: un test más bajo al otro día baja el puntaje, el rango, el punto y la letra del radar`, async () => {
      await test("a", tipo, true, hora(16, 12));
      let p = await personaje(hora(16, 13));
      expect(atributo(p, tipo)).toMatchObject({ puntaje: PUNTAJES[tipo].alto, rango: PUNTAJES[tipo].rangoAlto });

      await test("b", tipo, false, hora(17, 12));
      p = await personaje(hora(17, 13));
      expect(atributo(p, tipo)).toMatchObject({ puntaje: 0, rango: "E" });
      render(<Personaje personaje={p} />);
      expect(radar(NOMBRE[tipo])).toEqual({ fraccion: 0, letra: "E" });
      const renglon = screen.getByText(NOMBRE[tipo], { selector: "li > strong" }).closest("li");
      expect(renglon?.textContent).toMatch(/^\S+: 0 de 100, rango E/);
    });

    it(`TST-F7-058 ${tipo}: dos tests el mismo día muestran el último, no el más alto`, async () => {
      await test("a", tipo, true, hora(17, 9));
      await test("b", tipo, false, hora(17, 12));
      const p = await personaje(hora(17, 13));
      expect(atributo(p, tipo)).toMatchObject({ puntaje: 0, rango: "E" });
      render(<Personaje personaje={p} />);
      expect(radar(NOMBRE[tipo])).toEqual({ fraccion: 0, letra: "E" });

      // Y al revés: el último del día es el alto.
      await test("c", tipo, true, hora(17, 15));
      const q = await personaje(hora(17, 16));
      expect(atributo(q, tipo)).toMatchObject({ puntaje: PUNTAJES[tipo].alto, rango: PUNTAJES[tipo].rangoAlto });
      expect(fraccionRadar(atributo(q, tipo)?.puntaje ?? null)).toBe(PUNTAJES[tipo].alto / 100);
    });
  }

  it("TST-F7-059 bajar de B a E y volver a B no repite el festejo", async () => {
    await test("a", "resistencia", true, hora(15, 12));
    const subida = marcaDe(await personaje(hora(15, 13)));
    expect(festejoPendiente(subida, { nivel: 1, rangos: {} })?.rangos).toEqual([
      { atributo: "resistencia", rango: "B" },
    ]);
    let guardada = fusionarMarca(subida, { nivel: 1, rangos: {} });

    await test("b", "resistencia", false, hora(16, 12));
    const baja = marcaDe(await personaje(hora(16, 13)));
    expect(baja.rangos.resistencia).toBe("E");
    expect(festejoPendiente(baja, guardada)).toBeNull();
    guardada = fusionarMarca(baja, guardada);
    expect(guardada.rangos.resistencia).toBe("B");

    await test("c", "resistencia", true, hora(17, 12));
    const vuelta = marcaDe(await personaje(hora(17, 13)));
    expect(vuelta.rangos.resistencia).toBe("B");
    expect(festejoPendiente(vuelta, guardada)).toBeNull();
  });
});
