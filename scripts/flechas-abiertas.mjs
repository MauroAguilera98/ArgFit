// REQ-F2-13 · TST-F2-032 · TASK-D4-44 · TASK-D4-45 · DES-D4-26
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

/**
 * Cargadas a mano (Mauro, 2026-12-07: "Sí, dibujalas"), mirando cada dibujo sobre una grilla: desde (x, y), hasta (x, y)
 * y un punto del cuerpo del que la flecha se aleja, en porcentaje del cuadro. Pisan al cálculo. Quedan sin flecha las
 * que no tienen un recorrido que mostrar: el paseo del granjero (EJ-078, camina hacia quien mira), dos posiciones que
 * se sostienen (EJ-081 y EJ-098), los círculos de hombro (EJ-095, el dibujo ya trae sus flechas) y la postura del niño
 * con desplazamiento (EJ-103, sus dos cuadros están dibujados desde ángulos distintos).
 */
const A_MANO = {
  "EJ-003": [72, 35, 72, 58, 50, 50],
  "EJ-005": [78, 35, 78, 58, 55, 50],
  "EJ-007": [82, 30, 82, 52, 60, 50],
  "EJ-010": [25, 62, 25, 38, 38, 50],
  "EJ-011": [24, 90, 22, 70, 45, 70],
  "EJ-012": [68, 50, 68, 36, 52, 45],
  "EJ-013": [30, 50, 30, 36, 50, 45],
  "EJ-014": [42, 42, 27, 42, 40, 60],
  "EJ-017": [80, 40, 80, 62, 55, 50],
  "EJ-020": [42, 50, 42, 38, 60, 55],
  "EJ-023": [55, 86, 30, 86, 45, 60],
  "EJ-024": [30, 75, 10, 58, 50, 45],
  "EJ-037": [70, 62, 80, 42, 50, 45],
  "EJ-042": [62, 42, 42, 42, 50, 60],
  "EJ-043": [60, 26, 42, 26, 40, 50],
  "EJ-045": [78, 60, 78, 35, 48, 50],
  "EJ-047": [72, 14, 72, 36, 50, 40],
  "EJ-048": [72, 14, 72, 34, 55, 40],
  "EJ-049": [72, 14, 56, 14, 55, 40],
  "EJ-050": [68, 30, 52, 30, 60, 10],
  "EJ-056": [62, 42, 62, 62, 45, 50],
  "EJ-060": [30, 28, 12, 40, 40, 60],
  "EJ-061": [72, 60, 92, 46, 70, 30],
  "EJ-062": [32, 24, 14, 24, 30, 50],
  "EJ-063": [50, 66, 52, 84, 40, 75],
  "EJ-066": [72, 58, 88, 40, 50, 40],
  "EJ-070": [88, 44, 89, 30, 60, 40],
  "EJ-077": [34, 28, 24, 50, 50, 45],
  "EJ-087": [22, 40, 36, 44, 50, 10],
  "EJ-094": [12, 74, 12, 90, 30, 85],
  "EJ-106": [20, 35, 26, 10, 45, 40],
  "EJ-107": [14, 52, 14, 64, 50, 60],
  "EJ-108": [28, 78, 14, 56, 45, 50],
  "EJ-154": [14, 34, 20, 20, 50, 40],
  "EJ-158": [60, 16, 82, 16, 50, 40],
};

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
Object.assign(flechas, A_MANO);

const filas = Object.entries(flechas)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([id, v]) => `  "${id}": [${v.join(", ")}],`)
  .join("\n");
writeFileSync(
  "src/catalogo/flechasAbiertas.ts",
  `// REQ-F2-13 · TST-F2-032 · TASK-D4-44 · TASK-D4-45 · DES-D4-26
// Flecha del recorrido de las ilustraciones de fuente abierta (D106). Lo genera \`node scripts/flechas-abiertas.mjs\` a
// partir de las siluetas y de las cargadas a mano que lleva el script: no se edita acá. Cada fila: desde (x, y), hasta (x, y) y centro del cuerpo en el final, en
// porcentaje del cuadro.
export type FlechaAbierta = readonly [number, number, number, number, number, number];

export const FLECHAS_ABIERTAS: Readonly<Record<string, FlechaAbierta>> = {
${filas}
};
`,
);
console.log(`${Object.keys(flechas).length} flechas de ${pares.size} ilustraciones`);
