// REQ-F9-10 · TST-F9-077 · TASK-F9-10
// REQ-F9-10 · TST-F9-022 · TST-F9-023 · TASK-F9-03
import { describe, expect, it } from "vitest";
import ci from "../../.github/workflows/ci.yml?raw";
import publicar from "../../.github/workflows/publicar-prueba.yml?raw";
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

describe("solo se publica lo que ya pasó la CI (REQ-F9-10)", () => {
  it("TST-F9-077 antes de tocar el token, la publicación exige un commit de main con los cuatro checks en verde, e2e incluida", () => {
    const control = publicar.indexOf("compare/main...$GITHUB_SHA");
    expect(control).toBeGreaterThan(0);
    expect(control).toBeLessThan(publicar.indexOf("npm ci"));
    expect(control).toBeLessThan(publicar.indexOf("secrets.CLOUDFLARE_API_TOKEN"));
    expect(publicar).toContain("checks: read");
    // Los nombres son los de los jobs de la CI: si uno cambia, la publicación no se frenaría por ese.
    const jobs = [...ci.matchAll(/^ {4}name: (.+)$/gm)].map((m) => m[1]);
    expect(jobs).toHaveLength(4);
    for (const job of jobs) expect(publicar).toContain(`"${job}"`);
  });
});
