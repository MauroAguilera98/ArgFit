// REQ-F1-10 · TST-F1-027 · TASK-D4-24 · DES-D4-05
// El ícono de la pantalla de inicio es el emblema (PNG sólido, sin transparencia) y Safari lo encuentra.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const leer = (ruta: string) => readFileSync(new URL(`../../${ruta}`, import.meta.url));

/** Lado y tipo de color del PNG, leídos del encabezado IHDR (tipo 2 = RGB, 6 = RGB con transparencia). */
function encabezadoPng(ruta: string) {
  const b = leer(ruta);
  expect(b.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return { ancho: b.readUInt32BE(16), alto: b.readUInt32BE(20), colorType: b[25] };
}

describe("ícono de la app (D67)", () => {
  it("TST-F1-027 index.html apunta el apple-touch-icon a un PNG que existe", () => {
    const html = leer("index.html").toString();
    const href = /<link\s+rel="apple-touch-icon"\s+href="\/([^"]+)"/.exec(html)?.[1];
    expect(href).toBeDefined();
    expect(href).toMatch(/\.png$/);
    expect(() => leer(`public/${href}`)).not.toThrow();
  });

  it("TST-F1-027 los PNG son cuadrados, del tamaño que dicen y sin transparencia", () => {
    for (const [archivo, lado] of [
      ["apple-touch-icon.png", 180],
      ["icon-192.png", 192],
      ["icon-512.png", 512],
    ] as const) {
      const { ancho, alto, colorType } = encabezadoPng(`public/${archivo}`);
      expect([ancho, alto]).toEqual([lado, lado]);
      expect(colorType).toBe(2);
    }
  });

  it("TST-F1-027 el manifiesto trae los PNG de 192 y 512 y una versión maskable", () => {
    const config = leer("vite.config.ts").toString();
    for (const dato of ["icon-192.png", "icon-512.png", 'purpose: "maskable"']) expect(config).toContain(dato);
  });
});
