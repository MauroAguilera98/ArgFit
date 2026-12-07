// REQ-F2-13 · TST-F2-032 · TASK-D4-44 · DES-D4-26
// Calcula la flecha del recorrido de cada ilustración de fuente abierta (D106): compara la silueta del inicio con la del
// final y une el centro de lo que solo está al inicio con el centro de lo que solo está al final. Escribe
// `src/catalogo/flechasAbiertas.ts`. Uso: node scripts/flechas-abiertas.mjs (necesita Playwright, que ya es del proyecto).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const CARPETAS = ["src/catalogo/abiertas", "public/ilustraciones"];
const LADO = 128;
/** Por debajo de esto (en % del cuadro) el gesto no se distingue y no se dibuja flecha. */
const MINIMO = 7;

/**
 * Revisadas a ojo sobre la hoja de muestra: en estas el cálculo no representa el gesto (cae sobre el torso, queda mínima,
 * apunta de costado o el dibujo ya trae sus flechas). Sin flecha es mejor que una flecha que confunde.
 */
const SIN_FLECHA = new Set(
  [7, 11, 12, 14, 20, 23, 24, 37, 42, 43, 48, 50, 60, 61, 63, 66, 70, 77, 81, 87, 95, 98, 103, 107, 108, 154].map(
    (n) => `EJ-${String(n).padStart(3, "0")}`,
  ),
);

const pares = new Map();
for (const carpeta of CARPETAS)
  for (const archivo of readdirSync(carpeta)) {
    const m = /^(EJ-\d{3})-(inicio|final)\.svg$/.exec(archivo);
    if (m === null) continue;
    const par = pares.get(m[1]) ?? {};
    par[m[2]] = `data:image/svg+xml;base64,${readFileSync(`${carpeta}/${archivo}`).toString("base64")}`;
    pares.set(m[1], par);
  }

const navegador = await chromium.launch(
  process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
);
const pagina = await navegador.newPage();
const flechas = {};
for (const [id, par] of [...pares].sort(([a], [b]) => a.localeCompare(b))) {
  if (par.inicio === undefined || par.final === undefined || SIN_FLECHA.has(id)) continue;
  const r = await pagina.evaluate(
    async ({ inicio, final, LADO }) => {
      const tinta = async (url) => {
        const img = new Image();
        img.src = url;
        await img.decode();
        const lienzo = new OffscreenCanvas(LADO, LADO);
        const c = lienzo.getContext("2d");
        c.drawImage(img, 0, 0, LADO, LADO);
        const d = c.getImageData(0, 0, LADO, LADO).data;
        return Array.from({ length: LADO * LADO }, (_, i) => d[i * 4 + 3] > 60);
      };
      // Engorda la silueta 2 px: así el trazo que casi no se movió no cuenta como cambio.
      const gorda = (m) =>
        m.map((_, i) => {
          const x = i % LADO;
          const y = (i - x) / LADO;
          for (let dy = -2; dy <= 2; dy++)
            for (let dx = -2; dx <= 2; dx++) {
              const [u, v] = [x + dx, y + dy];
              if (u >= 0 && v >= 0 && u < LADO && v < LADO && m[v * LADO + u]) return true;
            }
          return false;
        });
      const [a, b] = [await tinta(inicio), await tinta(final)];
      const [ga, gb] = [gorda(a), gorda(b)];
      const centro = (m, otro) => {
        let [sx, sy, n] = [0, 0, 0];
        m.forEach((v, i) => {
          if (v && !otro[i]) {
            sx += i % LADO;
            sy += Math.floor(i / LADO);
            n++;
          }
        });
        return n < 12 ? undefined : [(sx / n / LADO) * 100, (sy / n / LADO) * 100, n];
      };
      let [tx, ty, tn] = [0, 0, 0];
      b.forEach((v, i) => {
        if (v) {
          tx += i % LADO;
          ty += Math.floor(i / LADO);
          tn++;
        }
      });
      return { de: centro(a, gb), a: centro(b, ga), cuerpo: [(tx / tn / LADO) * 100, (ty / tn / LADO) * 100] };
    },
    { inicio: par.inicio, final: par.final, LADO },
  );
  if (r.de === undefined || r.a === undefined) continue;
  if (Math.hypot(r.a[0] - r.de[0], r.a[1] - r.de[1]) < MINIMO) continue;
  const n = (v) => Math.round(v);
  flechas[id] = [n(r.de[0]), n(r.de[1]), n(r.a[0]), n(r.a[1]), n(r.cuerpo[0]), n(r.cuerpo[1])];
}
await navegador.close();

const filas = Object.entries(flechas)
  .map(([id, v]) => `  "${id}": [${v.join(", ")}],`)
  .join("\n");
writeFileSync(
  "src/catalogo/flechasAbiertas.ts",
  `// REQ-F2-13 · TST-F2-032 · TASK-D4-44 · DES-D4-26
// Flecha del recorrido de las ilustraciones de fuente abierta (D106). Lo genera \`node scripts/flechas-abiertas.mjs\` a
// partir de las siluetas: no se edita a mano. Cada fila: desde (x, y), hasta (x, y) y centro del cuerpo en el final, en
// porcentaje del cuadro.
export type FlechaAbierta = readonly [number, number, number, number, number, number];

export const FLECHAS_ABIERTAS: Readonly<Record<string, FlechaAbierta>> = {
${filas}
};
`,
);
console.log(`${Object.keys(flechas).length} flechas de ${pares.size} ilustraciones`);
