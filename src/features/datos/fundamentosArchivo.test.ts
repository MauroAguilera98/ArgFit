// REQ-F9-12 · TST-F9-033 · TASK-F9-07
import { describe, expect, it } from "vitest";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { BUENAS_PRACTICAS, DECISIONES, FUENTES, LIMITES, POR_QUE_PATRON } from "../../catalogo/fundamentos";
import type { Ejercicio } from "../../domain/tipos";
import { armarFundamentos } from "./fundamentosArchivo";

const sinEtiquetas = (html: string) => html.replace(/<[^>]+>/g, " ");

describe("archivo de fundamentos (REQ-F9-12, D111)", () => {
  it("TST-F9-033 explica cada decisión, las buenas prácticas, cada ejercicio de la biblioteca, las fuentes y los límites", () => {
    const html = armarFundamentos("prueba-v3");
    const plano = sinEtiquetas(html)
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    expect(plano).toContain("prueba-v3");
    expect(plano).toMatch(/no es una indicación médica/i);
    for (const d of DECISIONES) {
      expect(plano).toContain(d.titulo);
      expect(plano).toContain(d.porQue);
    }
    for (const b of BUENAS_PRACTICAS) expect(plano).toContain(b);
    for (const e of BIBLIOTECA) expect(plano).toContain(e.nombre);
    for (const f of FUENTES) expect(plano).toContain(f.cita);
    for (const l of LIMITES) expect(plano).toContain(l);
    // Cada grupo de ejercicios de la biblioteca tiene su porqué.
    for (const patron of new Set(BIBLIOTECA.map((e) => e.patron))) expect(POR_QUE_PATRON[patron]).toBeTruthy();
  });

  it("TST-F9-033 el archivo es una página sola: sin scripts, sin recursos externos y con el texto escapado", () => {
    const primero = BIBLIOTECA[0] as Ejercicio; // la biblioteca tiene 211 fichas
    const raro: Ejercicio = { ...primero, nombre: '<script>alert("x")</script> & "comillas"' };
    const html = armarFundamentos('<img src=x onerror="y">', [raro]);
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/<img/i);
    expect(html).not.toMatch(/<[^>]*\s(src|href)=/i);
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&amp; &quot;comillas&quot;");
  });

  it("TST-F9-033 la misma versión y biblioteca dan el mismo archivo", () => {
    expect(armarFundamentos("v1")).toBe(armarFundamentos("v1"));
  });
});
