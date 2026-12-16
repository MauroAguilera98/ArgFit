// REQ-F6-01 · REQ-F6-03 · REQ-F6-15 · TST-F6-092 · TST-F6-093 · TST-F6-098 · TST-F6-099 · TASK-D3-17
// D141 de punta a punta, con la base de verdad: una sesión con top set y back-off da, en la sesión siguiente, la serie del
// top set precargada con su propia sugerencia, las back-off con la suya, las aproximaciones desde el top set, el aviso del
// tope semanal con el tope de cada tipo de serie y, al terminar, el resumen con la línea del top set.
// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA } from "../catalogo/biblioteca";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import type { Candado } from "../data/candado";
import type { EstadoInicio } from "../data/inicio";
import { idDeSerie } from "../data/series";
import { empezarSesion } from "../data/sesiones";
import { seriesDeAproximacion } from "../domain/aproximacion";
import { diaLogico } from "../domain/tiempo";
import type { Ejercicio, Serie } from "../domain/tipos";
import { Resumen } from "../features/sesion/Resumen";
import { cargaSugeridaComoTexto } from "../features/sesion/Serie";
import { Sesion as PantallaSesion } from "../features/sesion/Sesion";
import { armarFichas, conHistoria, leerEntorno } from "./sesion/cargarSesion";
import { crearServiciosSesion } from "./sesion/servicios";

afterEach(cleanup);

/** Miércoles 2/12/2026 al mediodía; la sesión con top set fue el viernes 27/11 (semana anterior). */
const HOY = new Date(2026, 11, 2, 12, 0).getTime();
const VIERNES = new Date(2026, 10, 27, 18, 0).getTime();
const SENTADILLA = BIBLIOTECA.find((e) => e.id === "EJ-001") as Ejercicio;

type Perfil = NonNullable<EstadoInicio["perfil"]>;
const perfil: Perfil = {
  id: "yo",
  avisoAceptado: { version: "1", fecha: HOY },
  mayorDeEdad: true,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 60,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
  sexo: "hombre",
  unidades: "kg",
};
const item = { ejercicioId: SENTADILLA.id, posicion: 0, series: 3, repsMin: 6, repsMax: 10, descansoSeg: 90 };

let base: BaseDePrueba;
let db: BaseDePrueba["db"];
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(HOY);
  base = await abrirBaseDePrueba();
  db = base.db;
});
afterEach(async () => {
  vi.useRealTimers();
  await cerrarBaseDePrueba(base);
});

/** La sesión del viernes: top set de 100 kg × 10 con RIR 2 y dos back-off de 85 kg × 8 con RIR 3 (rango 6 a 10). */
async function sesionConTopSet(cargas: readonly [number, number, number] = [10_000, 8500, 8500]) {
  const id = "ses-vie";
  const dia = diaLogico(VIERNES);
  await db.sesiones.put({
    id,
    tipo: "fuerza",
    diaLogico: dia,
    inicio: VIERNES,
    fin: VIERNES + 3_600_000,
    creadaEn: VIERNES,
    estado: "completa",
    versionRutinaId: null,
    diaDeRutina: null,
    fotoPlan: [{ ejercicioId: SENTADILLA.id, series: 3, repsMin: 6, repsMax: 10 }],
    marcasHecho: [],
    chequeoZonas: [],
    cerradaSola: false,
    cargadaDespues: false,
  });
  await db.series.bulkPut(
    cargas.map(
      (carga, i): Serie => ({
        id: idDeSerie(id, 0, SENTADILLA.id, i + 1),
        sesionId: id,
        ejercicioId: SENTADILLA.id,
        diaLogico: dia,
        carga,
        cargaIngresada: carga / 100,
        unidad: "kg",
        reps: carga === Math.max(...cargas) ? 10 : 8,
        segundos: null,
        rir: carga === Math.max(...cargas) ? 2 : 3,
        calentamiento: false,
        dolor: 0,
        punzante: false,
        zonaDolor: null,
        confirmadaEn: VIERNES + (i + 1) * 60_000,
      }),
    ),
  );
}

/** Abre la sesión de hoy con las fichas que arma la app desde la base y devuelve los servicios de verdad. */
async function abrirHoy() {
  const entorno = { perfil, aptitudes: [] };
  const [ficha] = armarFichas(await conHistoria(db, await leerEntorno(db, HOY), [SENTADILLA.id]), entorno, [item], HOY);
  if (ficha === undefined) throw new Error("sin ficha");
  let dueno = true;
  const candado: Candado = {
    tomar: async () => true,
    seguirAqui: async () => true,
    soltar: () => {
      dueno = false;
    },
    esDueno: () => dueno,
    estado: () => (dueno ? "dueno" : "libre"),
    alCambiar: () => () => undefined,
    cerrar: () => undefined,
  };
  const { sesion } = await empezarSesion(
    { db, generacion: base.generacion, candado },
    {
      id: "ses-hoy",
      tipo: "fuerza",
      ahora: HOY,
      versionRutinaId: null,
      diaDeRutina: null,
      fotoPlan: [{ ejercicioId: SENTADILLA.id, series: 3, repsMin: 6, repsMax: 10 }],
      chequeoZonas: [],
    },
  );
  const servicios = crearServiciosSesion({
    base,
    candado,
    entorno,
    sesion,
    plan: [item],
    ejercicios: (await leerEntorno(db, HOY)).fichas,
    alDeclarar: async () => undefined,
  });
  render(
    <PantallaSesion
      datos={{
        sesion,
        series: [],
        fichas: [ficha],
        unidad: "kg",
        duena: true,
        seriesAproximacion: true,
        experiencia: "intermedio",
      }}
      servicios={servicios}
    />,
  );
  return { ficha, servicios };
}

const carga = () => screen.getByLabelText(/^Carga/) as HTMLInputElement;
const escribirCarga = (valor: string) => fireEvent.change(carga(), { target: { value: valor } });
const hecha = () => fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
const guardadas = () => db.series.where("sesionId").equals("ses-hoy").toArray();

describe("D141 en la sesión siguiente: precarga, aproximaciones y aviso por tipo de serie (REQ-F6-01, REQ-F6-03)", () => {
  it("TST-F6-098 la serie del top set viene con 102,5 kg, las back-off con 87,5 kg y las aproximaciones salen de 102,5 kg", async () => {
    await sesionConTopSet();
    const { ficha } = await abrirHoy();
    expect(ficha.sugerencia.carga).toBe(8750);
    expect(ficha.sugerencia.topSet?.carga).toBe(10_250);
    // Aproximaciones: desde la carga de la primera serie, que es la del top set.
    const lineas = within(screen.getByRole("region", { name: "Series de aproximación (opcional)" }))
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    const esperadas = seriesDeAproximacion(10_250, ficha.cargaMinima ?? SENTADILLA.cargaMinima, ficha.paso).map(
      (s) => `${s.reps} repeticiones con ${cargaSugeridaComoTexto(s.carga, "kg")} kg`,
    );
    expect(esperadas.length).toBeGreaterThan(0);
    expect(lineas).toEqual(esperadas);
    // Serie 1 (top set): 102,5 kg sin aviso.
    expect(carga()).toHaveValue("102,5");
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    hecha();
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(async () => expect((await guardadas()).map((s) => s.carga)).toEqual([10_250]));
    expect(await db.confirmaciones.toArray()).toEqual([]);
    // Serie 2 (back-off): cambia de tipo, así que viene con la carga de las livianas y no con la de la serie anterior.
    expect(carga()).toHaveValue("87,5");
    escribirCarga("86");
    hecha();
    await screen.findByRole("form", { name: "Serie 3 de 3" });
    // Serie 3 (back-off, mismo tipo que la 2): repite la anterior, como siempre.
    expect(carga()).toHaveValue("86");
  });

  it("TST-F6-092 repetir el top set anterior (100 kg) en su serie no avisa del tope semanal; en una back-off, 100 kg sí", async () => {
    await sesionConTopSet();
    await abrirHoy();
    escribirCarga("100");
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    hecha();
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    // La back-off tiene el tope de las livianas: 85 kg + 10 % = 93,5 kg.
    escribirCarga("100");
    hecha();
    expect(await screen.findByRole("alertdialog", { name: "Carga sobre el tope semanal" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar la carga" }));
    expect((await guardadas()).map((s) => s.carga)).toEqual([10_000]);
  });

  it("TST-F6-093 el top set sobre su propio tope semanal (110 kg sobre 100 kg) avisa y pide confirmar", async () => {
    await sesionConTopSet();
    await abrirHoy();
    escribirCarga("110");
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    hecha();
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    cleanup();
    await db.series.where("sesionId").equals("ses-hoy").delete();
    await db.sesiones.delete("ses-hoy");
    await abrirHoy();
    escribirCarga("110,5");
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    hecha();
    expect(await screen.findByRole("alertdialog", { name: "Carga sobre el tope semanal" })).toBeInTheDocument();
    expect(await guardadas()).toEqual([]);
  });

  it("TST-F6-098 pirámide (80, 90 y 100 kg): la serie 1 viene con la carga de las livianas y la 3, la del top set, con la suya; la del medio avisa sobre 88 kg", async () => {
    await sesionConTopSet([8000, 9000, 10_000]);
    const { ficha } = await abrirHoy();
    expect(ficha.sugerencia.topSet?.series).toEqual([3]);
    // La de 90 kg llegó a 8 reps, pero las livianas no necesitan el tope: suben las livianas y el top set (D139).
    expect(carga()).toHaveValue("82,5");
    fireEvent.click(screen.getByRole("button", { name: "RIR 3" }));
    hecha();
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    // D141 (Mauro, "Okey a las tres"): La serie del medio no es del top set: tiene el tope de las livianas (80 kg + 10 % = 88 kg), como
    // antes de D141, así que 92,5 kg piden confirmar. Lo decide Mauro.
    escribirCarga("92,5");
    hecha();
    fireEvent.click(await screen.findByRole("button", { name: "Confirmar y guardar" }));
    await screen.findByRole("form", { name: "Serie 3 de 3" });
    expect(carga()).toHaveValue("102,5");
  });

  it("TST-F6-094 con series rectas la precarga es la de siempre: la sugerencia en la serie 1 y la anterior en las demás", async () => {
    await sesionConTopSet([10_000, 10_000, 10_000]);
    const { ficha } = await abrirHoy();
    expect("topSet" in ficha.sugerencia).toBe(false);
    expect(carga()).toHaveValue("102,5");
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    escribirCarga("101");
    hecha();
    await screen.findByRole("form", { name: "Serie 2 de 3" });
    expect(carga()).toHaveValue("101");
  });
});

describe("D141 en el resumen al terminar (REQ-F6-15)", () => {
  it("TST-F6-099 'Próximas cargas' dice la carga de las livianas y, aparte, la del top set con su motivo", async () => {
    await sesionConTopSet();
    const { servicios } = await abrirHoy();
    // Hoy: top set de 102,5 × 10 con RIR 2 y back-off de 87,5 × 8 con RIR 3.
    fireEvent.click(screen.getByRole("button", { name: "RIR 2" }));
    hecha();
    for (const n of [2, 3]) {
      await screen.findByRole("form", { name: `Serie ${n} de 3` });
      fireEvent.change(screen.getByLabelText(/^Repeticiones/), { target: { value: "8" } });
      fireEvent.click(screen.getByRole("button", { name: "RIR 3" }));
      hecha();
    }
    await waitFor(async () => expect((await guardadas()).map((s) => s.carga)).toEqual([10_250, 8750, 8750]));
    const resumen = await servicios.terminar();
    expect(resumen.proximas).toEqual([
      expect.objectContaining({
        carga: "90 kg",
        topSet: "Top set: 105 kg, +2,5 kg sobre el de la última sesión (102,5 kg).",
      }),
    ]);
    cleanup();
    render(<Resumen datos={resumen} />);
    const fila = screen.getAllByRole("listitem").find((li) => li.className.includes("tarjeta"));
    expect(fila).toHaveTextContent("Top set: 105 kg, +2,5 kg sobre el de la última sesión (102,5 kg).");
    expect(fila).toHaveTextContent(/^.*: 90 kg/);
  });
});
