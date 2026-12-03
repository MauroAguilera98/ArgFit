// REQ-F1-10 · TST-F1-027 · TASK-D4-24 · DES-D4-05
// El ícono de la pantalla de inicio es el emblema (PNG sólido, sin transparencia) y Safari lo encuentra.
import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import apple from "../../public/apple-touch-icon.png?inline";
import icono192 from "../../public/icon-192.png?inline";
import icono512 from "../../public/icon-512.png?inline";
import maskable from "../../public/icon-maskable-512.png?inline";
import config from "../../vite.config.ts?raw";

/** Lado y tipo de color del PNG, leídos del encabezado IHDR (tipo 2 = RGB, 6 = RGB con transparencia). */
function encabezadoPng(dataUri: string) {
  const b = Uint8Array.from(atob(dataUri.slice(dataUri.indexOf(",") + 1)), (c) => c.charCodeAt(0));
  const v = new DataView(b.buffer);
  const firma = [...b.slice(0, 8)].map((x) => x.toString(16).padStart(2, "0")).join("");
  return { firma, ancho: v.getUint32(16), alto: v.getUint32(20), colorType: b[25] };
}

describe("ícono de la app (D67)", () => {
  it("TST-F1-027 index.html apunta el apple-touch-icon a un PNG", () => {
    const href = /<link\s+rel="apple-touch-icon"\s+href="\/([^"]+)"/.exec(indexHtml)?.[1];
    expect(href).toBe("apple-touch-icon.png");
  });

  it("TST-F1-027 los PNG son cuadrados, del tamaño que dicen y sin transparencia", () => {
    for (const [png, lado] of [
      [apple, 180],
      [icono192, 192],
      [icono512, 512],
      [maskable, 512],
    ] as const) {
      const { firma, ancho, alto, colorType } = encabezadoPng(png);
      expect(firma).toBe("89504e470d0a1a0a");
      expect([ancho, alto]).toEqual([lado, lado]);
      expect(colorType).toBe(2);
    }
  });

  it("TST-F1-027 el manifiesto trae los PNG de 192 y 512 y una versión maskable", () => {
    for (const dato of ["icon-192.png", "icon-512.png", "icon-maskable-512.png", 'purpose: "maskable"'])
      expect(config).toContain(dato);
  });
});
