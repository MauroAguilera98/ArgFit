// REQ-F9-10 · TST-F9-022 · TST-F9-023 · TASK-F9-03
import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import headers from "../../public/_headers?raw";
import robots from "../../public/robots.txt?raw";

describe("sitio no indexado durante el grupo de prueba (REQ-F9-10)", () => {
  it("TST-F9-022: la página y todas las respuestas piden no indexar", () => {
    expect(indexHtml).toMatch(/<meta\s+name="robots"\s+content="[^"]*noindex[^"]*"/i);
    expect(headers).toMatch(/^\/\*\s*$/m);
    expect(headers).toMatch(/^\s+X-Robots-Tag:\s*[^\n]*noindex/m);
  });

  it("TST-F9-023: robots.txt cierra todo el sitio y no abre ninguna ruta", () => {
    expect(robots).toMatch(/^User-agent:\s*\*\s*$/m);
    expect(robots).toMatch(/^Disallow:\s*\/\s*$/m);
    expect(robots).not.toMatch(/^Allow:/im);
  });
});
