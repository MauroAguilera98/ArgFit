// REQ-F9-07 · TST-F9-016 · TASK-D1-01
import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";

// Todo el código de producción de src/ (los tests quedan afuera), leído como texto.
const fuentes = import.meta.glob(["/src/**/*.{ts,tsx}", "!/src/**/*.test.{ts,tsx}"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// DES-D1-05: la app no llama a la red desde su código.
const APIS_DE_RED = ["fetch", "XMLHttpRequest", "sendBeacon", "WebSocket", "EventSource"];

function llamadasDeRed(texto: string): string[] {
  return APIS_DE_RED.filter((api) => new RegExp(`\\b${api}\\b`).test(texto));
}

function directivasCsp(html: string): Map<string, string[]> {
  const meta = html.match(/<meta[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/i)?.[0] ?? "";
  const contenido = meta.match(/content="([^"]*)"/i)?.[1] ?? "";
  const directivas = new Map<string, string[]>();
  for (const parte of contenido.split(";")) {
    const [nombre, ...valores] = parte.trim().split(/\s+/);
    if (nombre) directivas.set(nombre, valores);
  }
  return directivas;
}

describe("sin red (REQ-F9-07, DES-D1-05)", () => {
  it("TST-F9-016 el detector encuentra cada API de red en un texto de ejemplo", () => {
    for (const api of APIS_DE_RED) expect(llamadasDeRed(`const x = ${api}("https://ejemplo.test");`)).toContain(api);
    expect(llamadasDeRed("const total = series.length;")).toEqual([]);
  });

  it("TST-F9-016 el código de src/ no usa fetch, XMLHttpRequest, sendBeacon, WebSocket ni EventSource", () => {
    const archivos = Object.keys(fuentes);
    expect(archivos.length).toBeGreaterThan(0);
    const encontrados = archivos.flatMap((archivo) =>
      llamadasDeRed(fuentes[archivo] ?? "").map((api) => `${archivo}: ${api}`),
    );
    expect(encontrados).toEqual([]);
  });

  it("TST-F9-016 la CSP del HTML limita todo al propio origen", () => {
    const csp = directivasCsp(indexHtml);
    expect(csp.get("default-src")).toEqual(["'self'"]);
    expect(csp.get("connect-src")).toEqual(["'self'"]);
    expect(csp.get("img-src")).toEqual(["'self'", "data:", "blob:"]);
    expect(csp.get("form-action")).toEqual(["'self'"]);
    expect(csp.get("base-uri")).toEqual(["'self'"]);
  });

  it("TST-F9-016 la CSP no permite scripts en línea, eval ni hosts de terceros", () => {
    const csp = directivasCsp(indexHtml);
    expect(csp.size).toBeGreaterThan(0);
    for (const [directiva, valores] of csp) {
      for (const valor of valores) {
        expect(valor, `${directiva} ${valor}`).not.toMatch(/unsafe-(inline|eval)|^\*$|^https?:|\./);
      }
    }
  });

  it("TST-F9-016 el HTML no carga scripts, estilos ni fuentes de otro origen", () => {
    const externos = [...indexHtml.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
      .map((m) => m[1] ?? "")
      .filter((url) => /^(https?:)?\/\//.test(url));
    expect(externos).toEqual([]);
  });
});
