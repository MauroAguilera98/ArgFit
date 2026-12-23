// REQ-F2-06 · TST-F2-093 · TASK-D3-28
// REQ-F2-01 · REQ-F5-21 · TST-F2-001 · TST-F2-002 · TST-F5-055 · TASK-D1-06
import { describe, expect, it } from "vitest";
import type { Ejercicio, EjercicioBase } from "../domain/tipos";
import { BIBLIOTECA } from "./biblioteca";
import { BIBLIOTECA_COMPLETA } from "./bibliotecaCompleta";
import { conTextos, TEXTOS_FICHA } from "./textosFicha";

/**
 * Congelado de los textos de la ficha (pasos, errores y cuándo parar): SHA-256 de `JSON.stringify(BIBLIOTECA_COMPLETA)`,
 * con las claves de cada ejercicio en el orden del literal de antes de TASK-D1-06 (los campos base y al final `pasos`,
 * `errores` y `cuandoParar`, que es el orden en que `conTextos` los suma). Se calculó sobre la biblioteca de antes de
 * separar los textos. Si este test falla, cambió un texto de la ficha (incluido el de seguridad "Cuándo parar") o un
 * campo del catálogo: revisalo a propósito y, solo si el cambio es el buscado, reemplazá la constante por el valor que
 * muestra el `expect` fallido (es el SHA-256 nuevo).
 */
// D154 (TASK-F2-30): cambia a propósito por las etiquetas de carga alta de EJ-034, 189, 190, 191 y 242; los textos, iguales.
// D143 (TASK-D3-19): cambia a propósito por el `paso` de EJ-058, EJ-059 y EJ-195 ("reps" → "segundos"); los textos, iguales.
// D154 (TASK-D3-28): cambia a propósito por los topes del rack en EJ-001, 235 y 249 y por el `paso` por tiempo de EJ-063 y EJ-203 a 206.
// D156 (TASK-F2-32): cambia a propósito por dos ejercicios nuevos, EJ-256 y EJ-257; los otros 255, iguales.
// D156 (TASK-F4-35): cambia a propósito por el nivel de EJ-017 ("intermedio" → "principiante"); los textos, iguales.
// D156 (TASK-F2-33): cambia a propósito por los músculos de 7 ejercicios, los topes del rack en EJ-002 y EJ-016 y el paso 1 de EJ-015.
// D162 (TASK-D3-33): cambia a propósito por el último paso de EJ-230 (las puntas, no los talones, vienen hacia vos).
// D164 (TASK-F2-34): cambia a propósito por ocho ejercicios nuevos, EJ-258 a EJ-265; los otros 257, iguales.
const HASH_CATALOGO = "4ef4b0faeb0d92b9648818f558aec66581b8fabc17af3361b71b4740093e94f8";

/** SHA-256 en hexadecimal con Web Crypto (el proyecto no tiene los tipos de Node para `node:crypto`). */
async function sha256(texto: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function completo(i: number): Ejercicio {
  const e = BIBLIOTECA_COMPLETA[i];
  if (e === undefined) throw new Error(`falta el ejercicio ${i}`);
  return e;
}

function base(i: number): EjercicioBase {
  const e = BIBLIOTECA[i];
  if (e === undefined) throw new Error(`falta el ejercicio ${i}`);
  return e;
}

describe("textos de la ficha en un módulo aparte (DES-D1-06)", () => {
  it("TST-F2-001 hay textos para cada ejercicio de la biblioteca: mismos ids, en el mismo orden, ni falta ni sobra", () => {
    expect(Object.keys(TEXTOS_FICHA)).toEqual(BIBLIOTECA.map((e) => e.id));
  });

  it("TST-F2-001 la biblioteca del arranque no trae pasos, errores ni cuándo parar", () => {
    for (const e of BIBLIOTECA) {
      for (const campo of ["pasos", "errores", "cuandoParar"]) expect(Object.hasOwn(e, campo)).toBe(false);
    }
  });

  it("TST-F2-001 conTextos devuelve tal cual un ejercicio que ya trae sus textos", () => {
    const e = completo(0);
    const propio: Ejercicio = { ...e, id: "P-1", pasos: [], errores: [], cuandoParar: "Pará si duele 4 o punzante." };
    expect(conTextos(e)).toBe(e);
    expect(conTextos(propio)).toBe(propio);
  });

  it("TST-F2-001 conTextos suma los textos del catálogo a un ejercicio base", () => {
    const b = base(3);
    const textos = TEXTOS_FICHA[b.id];
    expect(textos).toBeDefined();
    const e = conTextos(b);
    expect(e.pasos).toEqual(textos?.pasos);
    expect(e.errores).toEqual(textos?.errores);
    expect(e.cuandoParar).toBe(textos?.cuandoParar);
    expect(e.nombre).toBe(b.nombre);
  });

  it("TST-F2-002 conTextos no arma una ficha sin 'Cuándo parar': con un id sin textos tira un error", () => {
    const sinTextos: EjercicioBase = { ...base(0), id: "EJ-999" };
    expect(() => conTextos(sinTextos)).toThrow(/ARGFIT-F2-TEXTOS/);
  });

  it("TST-F2-001 'Cómo se hace' tiene todos los pasos, cortos: 3 a 5, de 60 caracteres o menos, sin repetir", () => {
    for (const [id, t] of Object.entries(TEXTOS_FICHA)) {
      expect(t.pasos.length, id).toBeGreaterThanOrEqual(3);
      expect(t.pasos.length, id).toBeLessThanOrEqual(5);
      for (const p of t.pasos) expect(p.length, `${id}: ${p}`).toBeLessThanOrEqual(60);
      expect(new Set([...t.pasos, ...t.errores]).size, id).toBe(t.pasos.length + t.errores.length);
    }
  });

  it("TST-F2-093 los presses acostados, las sentadillas y los buenos días con barra piden los topes del rack o a alguien que asista", () => {
    for (const id of ["EJ-001", "EJ-002", "EJ-016", "EJ-025", "EJ-235", "EJ-249"]) {
      expect(TEXTOS_FICHA[id]?.pasos[0], id).toMatch(/^Topes del rack puestos/);
      expect(
        TEXTOS_FICHA[id]?.errores.some((e) => /Entrenar solo sin los topes del rack/.test(e)),
        id,
      ).toBe(true);
    }
  });

  it("TST-F5-055 los textos de la ficha y de la referencia son los mismos de antes, letra por letra (hash congelado)", async () => {
    expect(BIBLIOTECA_COMPLETA).toHaveLength(BIBLIOTECA.length);
    expect(await sha256(JSON.stringify(BIBLIOTECA_COMPLETA))).toBe(HASH_CATALOGO);
  });
});
