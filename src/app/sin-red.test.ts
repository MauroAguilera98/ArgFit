// REQ-F9-07 · TST-F9-016 · TASK-D1-01 · TASK-D1-08 · DES-D1-05
import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import cabecerasPublicadas from "../../public/_headers?raw";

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
  return directivasDe(meta.match(/content="([^"]*)"/i)?.[1] ?? "");
}

/** Las cabeceras del bloque `/*` de `public/_headers`, con el nombre en minúsculas (TASK-D1-08). */
function cabecerasDeTodo(texto: string): Map<string, string> {
  const cabeceras = new Map<string, string>();
  let enTodo = false;
  for (const linea of texto.split(/\r?\n/)) {
    if (linea.trim() === "" || linea.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(linea)) {
      enTodo = linea.trim() === "/*";
      continue;
    }
    const [nombre = "", ...valor] = linea.split(":");
    if (enTodo) cabeceras.set(nombre.trim().toLowerCase(), valor.join(":").trim());
  }
  return cabeceras;
}

function directivasDe(contenido: string): Map<string, string[]> {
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

  it("TST-F9-016 todas las respuestas publicadas llevan la CSP del HTML más frame-ancestors 'none', sin unsafe ni hosts de terceros", () => {
    const cabeceras = cabecerasDeTodo(cabecerasPublicadas);
    const csp = directivasDe(cabeceras.get("content-security-policy") ?? "");
    // La misma política que el <meta>, directiva por directiva: la cabecera no afloja nada.
    for (const [directiva, valores] of directivasCsp(indexHtml)) expect(csp.get(directiva), directiva).toEqual(valores);
    // Lo que el <meta> no puede decir: ninguna otra página muestra la app dentro de un marco.
    expect(csp.get("frame-ancestors")).toEqual(["'none'"]);
    for (const [directiva, valores] of csp) {
      for (const valor of valores) {
        expect(valor, `${directiva} ${valor}`).not.toMatch(/unsafe-(inline|eval)|^\*$|^https?:|\./);
      }
    }
  });

  it("TST-F9-016 todas las respuestas publicadas piden no enmarcar, no adivinar el tipo y no mandar la dirección de origen", () => {
    const cabeceras = cabecerasDeTodo(cabecerasPublicadas);
    expect(cabeceras.get("x-frame-options")).toBe("DENY");
    expect(cabeceras.get("x-content-type-options")).toBe("nosniff");
    expect(cabeceras.get("referrer-policy")).toBe("no-referrer");
    // Sin cámara, micrófono, ubicación ni pagos; la pantalla encendida y compartir el archivo exportado siguen permitidos.
    const permisos = cabeceras.get("permissions-policy") ?? "";
    for (const api of ["camera", "microphone", "geolocation", "payment", "usb"])
      expect(permisos).toContain(`${api}=()`);
    expect(permisos).not.toMatch(/screen-wake-lock|web-share/);
  });

  it("TST-F9-016 el detector de cabeceras lee solo el bloque de todas las rutas", () => {
    const cabeceras = cabecerasDeTodo(
      ["# comentario", "/sw.js", "  Cache-Control: no-cache", "/*", "  X-Frame-Options: DENY", "  A: b: c"].join("\n"),
    );
    expect([...cabeceras]).toEqual([
      ["x-frame-options", "DENY"],
      ["a", "b: c"],
    ]);
  });

  it("TST-F9-016 el HTML no carga scripts, estilos ni fuentes de otro origen", () => {
    const externos = [...indexHtml.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
      .map((m) => m[1] ?? "")
      .filter((url) => /^(https?:)?\/\//.test(url));
    expect(externos).toEqual([]);
  });
});
