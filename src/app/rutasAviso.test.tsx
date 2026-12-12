// REQ-F7-12 · TST-F7-056 · TASK-D2-07
// @vitest-environment jsdom
// El aviso de festejo no tapa una sesión en curso (REQ-F7-12) tampoco cuando los hechos ya están leídos en la caché que
// comparten las pantallas (DES-D1-07): mientras no se sabe si hay una sesión en curso, el aviso no se muestra ni un instante.
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { type ArgFitDb, crearDb, leerGeneracion } from "../data/db";
import { hechosEnCache, leerHechosConCache } from "../data/lecturaHechos";
import type { Serie, Sesion } from "../domain/tipos";
import { AvisoDeProgreso } from "./rutasAviso";

const DIA = 86_400_000;
const AHORA = Date.now();
const EJERCICIOS = ["press-banca", "sentadilla", "remo", "peso-muerto"] as const;

const diaDe = (t: number) => {
  const f = new Date(t);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
};

const sesionDe = (id: string, inicio: number, estado: Sesion["estado"]): Sesion => ({
  id,
  tipo: "fuerza",
  diaLogico: diaDe(inicio),
  inicio,
  fin: estado === "en curso" ? null : inicio + 3_600_000,
  creadaEn: inicio,
  estado,
  versionRutinaId: null,
  diaDeRutina: null,
  fotoPlan: EJERCICIOS.map((ejercicioId) => ({ ejercicioId, series: 5, repsMin: 6, repsMax: 10 })),
  marcasHecho: [],
  chequeoZonas: [],
  cerradaSola: false,
  cargadaDespues: false,
});

const serieDe = (sesion: Sesion, i: number): Serie => {
  const ejercicioId = EJERCICIOS[Math.floor(i / 5) % EJERCICIOS.length] ?? "press-banca";
  return {
    id: `${sesion.id}:${Math.floor(i / 5)}:${ejercicioId}:${(i % 5) + 1}`,
    sesionId: sesion.id,
    ejercicioId,
    diaLogico: sesion.diaLogico,
    carga: 6000,
    cargaIngresada: 60,
    unidad: "kg",
    reps: 8,
    segundos: null,
    rir: 2,
    calentamiento: false,
    dolor: 0,
    punzante: false,
    zonaDolor: null,
    confirmadaEn: sesion.inicio + i * 90_000,
  };
};

let db: ArgFitDb;
let base: { db: ArgFitDb; generacion: number };
let observador: MutationObserver;
/** Cada vez que el aviso entró al documento, aunque haya salido enseguida. */
let apariciones: number;

const esAviso = (n: Node) =>
  n instanceof Element && (n.matches('[role="dialog"]') || n.querySelector('[role="dialog"]') !== null);

beforeEach(async () => {
  db = crearDb(`argfit-test-${crypto.randomUUID()}`);
  await db.open();
  // Tres semanas de entrenamiento terminadas (sube de nivel y hay logros sin avisar) y una sesión en curso hoy.
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  for (let n = 0; n < 9; n++) {
    const s = sesionDe(`ses-${n}`, AHORA - (2 + n * 2) * DIA, "completa");
    sesiones.push(s);
    for (let i = 0; i < 20; i++) series.push(serieDe(s, i));
  }
  sesiones.push(sesionDe("en-curso", AHORA - 600_000, "en curso"));
  await db.sesiones.bulkPut(sesiones);
  await db.series.bulkPut(series);
  base = { db, generacion: await leerGeneracion(db) };
  apariciones = 0;
  observador = new MutationObserver((cambios) => {
    for (const c of cambios) for (const n of c.addedNodes) if (esAviso(n)) apariciones++;
  });
  observador.observe(document.body, { childList: true, subtree: true });
});

afterEach(async () => {
  observador.disconnect();
  cleanup();
  db.close();
  await db.delete();
});

describe("aviso de festejo con la caché de hechos cargada (DES-D1-07)", () => {
  it("TST-F7-056 con una sesión en curso y los hechos ya leídos, el aviso no aparece en ningún momento", async () => {
    // Otra pantalla ya leyó los hechos: están en la caché y se entregan sin esperar.
    await leerHechosConCache(db, base.generacion);
    expect(hechosEnCache(db, base.generacion)).toBeDefined();

    render(<AvisoDeProgreso base={base} />);
    // El aviso espera 2,5 s al abrir la app; se deja pasar ese tiempo y lo que tarden las consultas.
    await new Promise((r) => setTimeout(r, 3500));
    expect(apariciones).toBe(0);
    expect(screen.queryByRole("dialog")).toBeNull();

    // Control: al terminar la sesión el aviso sí aparece (los datos alcanzan para festejar).
    await db.sesiones.update("en-curso", { estado: "completa", fin: AHORA });
    await waitFor(() => expect(screen.getByText("¡Buen trabajo!")).toBeInTheDocument(), { timeout: 3000 });
    expect(apariciones).toBe(1);
  }, 10_000);
});
