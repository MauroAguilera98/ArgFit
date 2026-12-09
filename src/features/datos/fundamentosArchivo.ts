// REQ-F9-12 · TST-F9-032 · TST-F9-033 · TASK-F9-07 · TASK-D1-06
// Arma el archivo de fundamentos que se descarga desde "Sobre la app" (D111): una página HTML sola, sin scripts ni
// pedidos de red, con el porqué de cada decisión, las buenas prácticas, para qué está cada ejercicio y las fuentes.
// Se arma en el dispositivo con los datos de la app, así nunca queda atrás de la biblioteca.
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { BUENAS_PRACTICAS, DECISIONES, FUENTES, LIMITES, POR_QUE_PATRON } from "../../catalogo/fundamentos";
import type { Ejercicio, EjercicioBase } from "../../domain/tipos";

export const NOMBRE_ARCHIVO_FUNDAMENTOS = "argfit-fundamentos.html";

const ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const texto = (t: string): string => t.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
const mayuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

const TITULO_TIPO: Readonly<Record<Ejercicio["tipo"], string>> = {
  fuerza: "Fuerza",
  movilidad: "Movilidad",
  postura: "Postura",
};

/** Una línea por ejercicio: qué trabaja, con qué, para qué nivel y qué zona pide cuidado. */
function lineaEjercicio(e: EjercicioBase): string {
  const partes = [`trabaja ${e.musculos.join(", ")}`, `equipo: ${e.equipo}`, `nivel ${e.nivel}`];
  if (e.cargaAltaPara.length > 0) {
    partes.push(`pide cuidado si tenés sensible: ${e.cargaAltaPara.join(", ")} (la app lo evita o propone otro)`);
  }
  return `<li><strong>${texto(e.nombre)}</strong>: ${texto(partes.join("; "))}.</li>`;
}

function seccionEjercicios(biblioteca: readonly EjercicioBase[]): string {
  const bloques: string[] = [];
  for (const tipo of ["fuerza", "movilidad", "postura"] as const) {
    const delTipo = biblioteca.filter((e) => e.tipo === tipo);
    if (delTipo.length === 0) continue;
    bloques.push(`<h3>${TITULO_TIPO[tipo]}</h3>`);
    const patrones = [...new Set(delTipo.map((e) => e.patron))];
    for (const patron of patrones) {
      bloques.push(`<h4>${texto(mayuscula(patron))}</h4>`);
      const porQue = POR_QUE_PATRON[patron];
      if (porQue !== undefined) bloques.push(`<p>${texto(porQue)}</p>`);
      bloques.push(
        `<ul>${delTipo
          .filter((e) => e.patron === patron)
          .map(lineaEjercicio)
          .join("")}</ul>`,
      );
    }
  }
  return bloques.join("\n");
}

/** El documento completo. Puro: misma biblioteca y versión, mismo texto. */
export function armarFundamentos(version: string, biblioteca: readonly EjercicioBase[] = BIBLIOTECA): string {
  const decisiones = DECISIONES.map(
    (d) =>
      `<h3>${texto(d.titulo)}</h3><p><strong>Qué hace la app.</strong> ${texto(d.que)}</p><p><strong>Por qué.</strong> ${texto(d.porQue)}</p>${
        d.fuentes === undefined ? "" : `<p class="fuente">Fuentes: ${texto(d.fuentes)}.</p>`
      }`,
  ).join("\n");
  const fuentes = FUENTES.map(
    (f) =>
      `<li><strong>${texto(f.tema)}.</strong> ${texto(f.cita)} (${texto(f.url)}).${f.nota === undefined ? "" : ` ${texto(f.nota)}`}</li>`,
  ).join("");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ArgFit: fundamentos</title>
<style>
body{font-family:system-ui,sans-serif;line-height:1.5;max-width:44rem;margin:0 auto;padding:1rem;color:#14213d;background:#fff}
h1,h2,h3,h4{line-height:1.2}h2{border-top:1px solid #c9d1dc;padding-top:1rem;margin-top:2rem}
.aviso{border:1px solid #14213d;border-radius:8px;padding:.75rem}.fuente{font-size:.9rem}li{margin:.3rem 0}
</style>
</head>
<body>
<h1>ArgFit: por qué la app hace lo que hace</h1>
<p>Versión de la app: ${texto(version)}.</p>
<p class="aviso"><strong>Importante.</strong> Este resumen explica los criterios de la app. No es una indicación médica ni reemplaza a un profesional que te conozca. Si tenés dolor, una lesión o una condición de salud, consultá antes de entrenar.</p>
<h2>El porqué de cada decisión</h2>
${decisiones}
<h2>Buenas prácticas y temas a tener en cuenta</h2>
<ul>${BUENAS_PRACTICAS.map((b) => `<li>${texto(b)}</li>`).join("")}</ul>
<h2>Para qué está cada ejercicio</h2>
<p>Los ${biblioteca.length} ejercicios de la biblioteca, por tipo y por grupo. En la ficha de cada uno están los pasos, los errores comunes y cuándo parar.</p>
${seccionEjercicios(biblioteca)}
<h2>Fuentes</h2>
<ul>${fuentes}</ul>
<h2>Límites</h2>
<ul>${LIMITES.map((l) => `<li>${texto(l)}</li>`).join("")}</ul>
</body>
</html>
`;
}

/** Descarga el archivo en el dispositivo. No sale nada a la red: el contenido se arma acá. */
export function descargarFundamentos(version: string): void {
  const archivo = new Blob([armarFundamentos(version)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = NOMBRE_ARCHIVO_FUNDAMENTOS;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
