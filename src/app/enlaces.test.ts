// REQ-F1-10 · TST-F1-075 · TASK-D4-48
import { describe, expect, it } from "vitest";

// DES-D4-34: un acceso suelto se ve como botón (`.boton-enlace` o el estilo `boton`), no como enlace azul. Se controla
// leyendo cada `<Link` de src/ (sin los tests); solo quedan como enlace los que van dentro de una frase y las barras.
const fuentes = import.meta.glob("/src/**/*.tsx", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

/** Enlaces que van dentro de una frase (se reconocen por un pedazo de su href) o son una barra de navegación: siguen como enlace a propósito. */
const DENTRO_DE_UNA_FRASE: readonly { archivo: string; href: string }[] = [
  { archivo: "/src/features/biblioteca/Ficha.tsx", href: "/biblioteca/$" },
  { archivo: "/src/features/biblioteca/Biblioteca.tsx", href: "/biblioteca/$" },
  { archivo: "/src/features/sesion/Sesion.tsx", href: '"/perfil"' },
  { archivo: "/src/features/inicio/Aptitud.tsx", href: '"/perfil"' },
  { archivo: "/src/features/evaluacion/Resistencia.tsx", href: '"/perfil"' },
  { archivo: "/src/app/rutasSesion.tsx", href: '"/sesion/movilidad"' },
];
const BARRAS = ["/src/app/Navegacion.tsx", "/src/app/SubNavegacion.tsx"];

function enlacesSueltos(): string[] {
  const salida: string[] = [];
  for (const [archivo, texto] of Object.entries(fuentes)) {
    if (archivo.endsWith(".test.tsx") || BARRAS.includes(archivo)) continue;
    for (const m of texto.matchAll(/<Link\b([^>]*)>/g)) {
      const atributos = m[1] ?? "";
      if (/className=(?:"|\{)[^>]*\b(boton-enlace|primario|atajo|aviso-enlace|tarjeta-nombre)\b/.test(atributos))
        continue;
      if (/style=\{\{\s*\.\.\.boton\b/.test(atributos)) continue;
      const href = /href=(\{`[^`]*`\}|"[^"]*"|\{[^}]*\})/.exec(atributos)?.[1] ?? "";
      if (DENTRO_DE_UNA_FRASE.some((d) => d.archivo === archivo && href.includes(d.href))) continue;
      salida.push(`${archivo}: <Link${atributos}>`);
    }
  }
  return salida;
}

describe("accesos sueltos como botón (REQ-F1-10, DES-D4-34)", () => {
  it("TST-F1-075 ningún acceso suelto queda como enlace azul: todos usan el estilo de botón", () => {
    expect(Object.keys(fuentes).length).toBeGreaterThan(50);
    expect(enlacesSueltos()).toEqual([]);
  });
});
