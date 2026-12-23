// REQ-F1-07 · TST-F1-021 · TST-F1-130 · TASK-F1-03 · TASK-F1-21 · REQ-F1-18 · TST-F1-062 · TST-F1-064 · TASK-F1-09
// REQ-F3-09 · REQ-F3-04 · REQ-F3-03 · TST-F3-036 · TST-F3-042 · TST-F3-043 · TST-F3-044 · TST-F3-056 · TASK-F3-09 · TASK-F3-11 · DES-F3-03
// @vitest-environment jsdom
// La conexión de Mi perfil con los datos (glue): los servicios reales de la pantalla, sin mocks, sobre una base aislada.
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Link, Route, Router, Switch } from "wouter";
import { CONDICIONES } from "../catalogo/condiciones";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "../data/baseDePrueba";
import { aceptarAviso, type EstadoInicio, guardarMayorDeEdad, leerEstadoInicio, responderPerfil } from "../data/inicio";
import { MEDICIONES_MOVILIDAD, MEDICIONES_POSTURA } from "../data/tests";
import { ZONA_NINGUNA } from "../domain/puedeEntrenar";
import { RECORDATORIO_LUMBAR } from "../features/evaluacion/Resistencia";
import { reiniciarNavegacion, useRegistrarNavegacion, Volver } from "../ui/Volver";
import { tomarConfirmacion } from "./confirmacionTest";
import { EvaluacionRuta, PerfilRuta } from "./rutasEvaluacion";

let base: BaseDePrueba;
beforeEach(async () => {
  base = await abrirBaseDePrueba();
});
afterEach(async () => {
  cleanup();
  await cerrarBaseDePrueba(base);
});

describe("Mi perfil conectado a los datos (REQ-F1-07)", () => {
  it("TST-F1-021 cambiar lumbar por hombro y confirmar deja guardada hombro, no 'ninguna'", async () => {
    const { db, generacion } = base;
    await aceptarAviso(db, generacion, "1", 1);
    await guardarMayorDeEdad(db, generacion, 30, 2);
    await responderPerfil(db, generacion, { campo: "zonas", valor: ["lumbar"] });
    render(<PerfilRuta base={base} estado={await leerEstadoInicio(db)} />);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar zonas sensibles" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Hombro" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(async () => expect((await db.perfil.get("yo"))?.zonasSensibles).toEqual(["hombro"]));
    expect((await db.confirmaciones.toArray()).map((c) => c.zona)).toEqual(["lumbar"]);
  });

  it("TST-F1-130 sacar la única zona declarada y confirmar deja guardada 'ninguna'", async () => {
    const { db, generacion } = base;
    await aceptarAviso(db, generacion, "1", 1);
    await guardarMayorDeEdad(db, generacion, 30, 2);
    await responderPerfil(db, generacion, { campo: "zonas", valor: ["lumbar"] });
    render(<PerfilRuta base={base} estado={await leerEstadoInicio(db)} />);
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar zonas sensibles" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(async () => expect((await db.perfil.get("yo"))?.zonasSensibles).toEqual([ZONA_NINGUNA]));
  });
});

describe("nota de condiciones en el test de movilidad (REQ-F1-18)", () => {
  const nota = CONDICIONES.find((c) => c.id === "hiperlaxitud")?.notas.movilidad ?? "";
  async function estadoCon(condiciones: string[]) {
    const { db, generacion } = base;
    await aceptarAviso(db, generacion, "1", 1);
    await guardarMayorDeEdad(db, generacion, 30, 2);
    await responderPerfil(db, generacion, { campo: "condiciones", valor: condiciones });
    return leerEstadoInicio(db);
  }

  it("TST-F1-062 con hiperlaxitud, el test de movilidad muestra la nota de movilidad (informativa) y el de postura no", async () => {
    const estado = await estadoCon(["hiperlaxitud"]);
    const { unmount } = render(<EvaluacionRuta base={base} estado={estado} cual="movilidad" />);
    const texto = await screen.findByText(nota);
    expect(texto.closest("[role='alert']")).toBeNull();
    expect(texto).not.toHaveAttribute("role");
    unmount();
    render(<EvaluacionRuta base={base} estado={estado} cual="postura" />);
    await screen.findAllByRole("heading");
    expect(screen.queryByText(nota)).toBeNull();
  });

  it("TST-F1-064 con 'Ninguna', el test de movilidad no muestra ninguna nota de condiciones", async () => {
    render(<EvaluacionRuta base={base} estado={await estadoCon(["ninguna"])} cual="movilidad" />);
    await screen.findAllByRole("heading");
    expect(screen.queryByText(nota)).toBeNull();
  });
});

// TASK-F3-09 (DES-F3-03): las rutas de la evaluación como en `rutas.tsx` (cada una con su "Volver" y su key), sobre el
// historial de jsdom, más una pantalla de Mi perfil desde la que se abre el resultado.
function Registro() {
  useRegistrarNavegacion();
  return null;
}

function AppEvaluacion({ base: b, estado }: { base: BaseDePrueba; estado: EstadoInicio }) {
  const ruta = (cual: "movilidad" | "postura" | "resistencia" | "fuerza") => (
    <Route path={`/evaluacion/${cual}`}>
      <Volver alternativa="/evaluacion" />
      <EvaluacionRuta key={cual} base={b} estado={estado} cual={cual} />
    </Route>
  );
  return (
    <Router>
      <Registro />
      <Switch>
        <Route path="/perfil">
          <main>
            <h1>Mi perfil</h1>
            <Link href="/evaluacion">Resultado de tus tests</Link>
          </main>
        </Route>
        <Route path="/evaluacion">
          <Volver alternativa="/" />
          <EvaluacionRuta key="resultado" base={b} estado={estado} cual="resultado" />
        </Route>
        {ruta("movilidad")}
        {ruta("postura")}
        {ruta("resistencia")}
        {ruta("fuerza")}
      </Switch>
    </Router>
  );
}

describe("al terminar un test se pasa directo al resultado y 'Volver' no reabre el test (REQ-F3-09)", () => {
  async function estadoCompleto(zonas: string[] = [ZONA_NINGUNA]) {
    const { db, generacion } = base;
    await aceptarAviso(db, generacion, "1", 1);
    await guardarMayorDeEdad(db, generacion, 30, 2);
    for (const r of [
      { campo: "lugar", valor: "gimnasio" },
      { campo: "zonas", valor: zonas },
      { campo: "unidades", valor: "kg" },
    ] as const)
      await responderPerfil(db, generacion, r as never);
    return leerEstadoInicio(db);
  }

  /** Arranca en Mi perfil (la app ya navegó: hay una pantalla anterior) y abre el resultado. */
  async function desdeMiPerfil(estado: EstadoInicio, estricto = false) {
    reiniciarNavegacion();
    window.history.replaceState(null, "", "/perfil");
    const app = <AppEvaluacion base={base} estado={estado} />;
    render(estricto ? <StrictMode>{app}</StrictMode> : app);
    fireEvent.click(await screen.findByRole("link", { name: "Resultado de tus tests" }));
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
  }

  const volver = () => fireEvent.click(screen.getByRole("link", { name: /Volver/ }));

  /** La plancha cargada a mano (sin cronómetro) o cortada por dolor con el cronómetro. */
  async function hacerResistencia(porDolor: boolean) {
    fireEvent.click(await screen.findByRole("button", { name: "Hacer la prueba de resistencia" }));
    fireEvent.change(await screen.findByLabelText("Cantidad de flexiones"), { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await screen.findByRole("heading", { name: "Plancha" });
    if (porDolor) {
      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      fireEvent.click(screen.getByRole("button", { name: "Me duele la zona lumbar" }));
    } else {
      fireEvent.change(screen.getByLabelText("Segundos de plancha"), { target: { value: "26" } });
      fireEvent.click(screen.getByRole("button", { name: "Confirmar plancha" }));
    }
  }

  afterEach(() => {
    tomarConfirmacion();
    reiniciarNavegacion();
    window.history.replaceState(null, "", "/");
  });

  it("TST-F3-042 desde Mi perfil, al guardar la última medición de movilidad se ve el resultado con 'N de 10' y 'Volver' lleva a Mi perfil", async () => {
    await desdeMiPerfil(await estadoCompleto(), true);
    fireEvent.click(screen.getByRole("button", { name: "Hacer el test de movilidad" }));
    await screen.findByText(`Medición 1 de ${MEDICIONES_MOVILIDAD.length}`);
    // 2 medidas y el resto salteadas: el recorrido termina en la última pantalla.
    for (let i = 1; i <= 2; i++) {
      fireEvent.click(screen.getByRole("button", { name: /^3:/ }));
      fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
      await screen.findByText(`Medición ${i + 1} de ${MEDICIONES_MOVILIDAD.length}`);
    }
    for (let i = 3; i < MEDICIONES_MOVILIDAD.length; i++)
      fireEvent.click(screen.getByRole("button", { name: "Saltear esta" }));
    fireEvent.click(screen.getByRole("button", { name: /^3:/ }));
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    expect(screen.getByRole("status")).toHaveTextContent(`3 de ${MEDICIONES_MOVILIDAD.length} mediciones`);
    expect(screen.queryByRole("button", { name: "Ver resultado" })).toBeNull();
    expect(screen.queryByText(/Terminaste el recorrido/)).toBeNull();
    // Se guardó una sola vez y se volvió a la entrada del resultado (StrictMode no navega dos veces).
    expect(await base.db.tests.count()).toBe(1);
    expect(window.location.pathname).toBe("/evaluacion");
    volver();
    await screen.findByRole("heading", { name: "Mi perfil" });
    expect(window.location.pathname).toBe("/perfil");
  });

  it("TST-F3-042 la confirmación se muestra una sola vez: al volver al resultado sin terminar otro test ya no está", async () => {
    await desdeMiPerfil(await estadoCompleto());
    fireEvent.click(screen.getByRole("button", { name: "Hacer el chequeo de postura" }));
    for (let i = 1; i <= MEDICIONES_POSTURA.length; i++) {
      await screen.findByText(`Medición ${i} de ${MEDICIONES_POSTURA.length}`);
      fireEvent.click(screen.getByRole("button", { name: /^2:/ }));
      fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    }
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    const n = MEDICIONES_POSTURA.length;
    expect(screen.getByRole("status")).toHaveTextContent(`Chequeo de postura guardado: ${n} de ${n} mediciones.`);
    // Abre otro test y vuelve sin terminarlo: el resultado se remonta sin la confirmación vieja.
    fireEvent.click(screen.getByRole("button", { name: "Hacer el test de movilidad" }));
    await screen.findByText(`Medición 1 de ${MEDICIONES_MOVILIDAD.length}`);
    volver();
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    expect(screen.queryByText(/guardado:/)).toBeNull();
  });

  it("TST-F3-042 un chequeo retomado a medias, al guardar la última medición, pasa al resultado sin abrir otro test", async () => {
    await desdeMiPerfil(await estadoCompleto(), true);
    const n = MEDICIONES_POSTURA.length;
    fireEvent.click(screen.getByRole("button", { name: "Hacer el chequeo de postura" }));
    for (let i = 1; i < n; i++) {
      await screen.findByText(`Medición ${i} de ${n}`);
      fireEvent.click(screen.getByRole("button", { name: /^2:/ }));
      fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    }
    await screen.findByText(`Medición ${n} de ${n}`);
    // Se va sin terminar y lo retoma desde el resultado: arranca en la medición que faltaba.
    volver();
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    fireEvent.click(screen.getByRole("button", { name: /chequeo de postura/ }));
    await screen.findByText(`Medición ${n} de ${n}`);
    fireEvent.click(screen.getByRole("button", { name: /^2:/ }));
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    expect(screen.getByRole("status")).toHaveTextContent(`Chequeo de postura guardado: ${n} de ${n} mediciones.`);
    expect(screen.queryByText(/Medición 1 de/)).toBeNull();
    // Una sola fila, completa: no se abrió un test nuevo.
    const filas = await base.db.tests.toArray();
    expect(filas).toHaveLength(1);
    expect(filas[0]?.completo).toBe(true);
    volver();
    await screen.findByRole("heading", { name: "Mi perfil" });
  });

  it("TST-F3-043 la prueba de resistencia sin dolor pasa directo al resultado y, tras 'Volver', no aparece la prueba ni 'Ver resultado'", async () => {
    await desdeMiPerfil(await estadoCompleto());
    await hacerResistencia(false);
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    expect(screen.getByRole("status")).toHaveTextContent("Prueba de resistencia guardada.");
    expect(screen.queryByRole("button", { name: "Ver resultado" })).toBeNull();
    volver();
    await screen.findByRole("heading", { name: "Mi perfil" });
    expect(screen.queryByRole("heading", { name: /Plancha|Flexiones|Prueba de resistencia/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Ver resultado" })).toBeNull();
    const [guardado] = await base.db.tests.toArray();
    expect(guardado?.valores).toMatchObject({ flexiones: 30, plancha: 26 });
  });

  it("TST-F3-056 con el modo prudente la prueba de resistencia no se toma; con el visto bueno sí", async () => {
    const estado = await estadoCompleto();
    const conSi = (vistoBuenoMedico: boolean): EstadoInicio => ({
      ...estado,
      aptitudes: [
        { id: "apt-si", fecha: Date.now(), respuestas: [true, ...Array(6).fill(false)], vistoBuenoMedico },
      ] as EstadoInicio["aptitudes"],
    });
    render(<EvaluacionRuta base={base} estado={conSi(false)} cual="resistencia" />);
    expect(await screen.findByRole("note")).toHaveTextContent(/visto bueno de un médico/);
    expect(screen.queryByLabelText("Cantidad de flexiones")).toBeNull();
    cleanup();
    render(<EvaluacionRuta base={base} estado={conSi(true)} cual="resistencia" />);
    expect(await screen.findByLabelText("Cantidad de flexiones")).toBeInTheDocument();
  });

  it("TST-F3-043 abierta sin pasar por el resultado, al terminar se reemplaza la prueba por el resultado y 'Volver' lleva a la pantalla de antes", async () => {
    const estado = await estadoCompleto();
    reiniciarNavegacion();
    window.history.replaceState(null, "", "/perfil");
    render(<AppEvaluacion base={base} estado={estado} />);
    await screen.findByRole("heading", { name: "Mi perfil" });
    // Como desde Evolución: se entra a la prueba sin la marca del resultado.
    act(() => window.history.pushState(null, "", "/evaluacion/resistencia"));
    fireEvent.change(await screen.findByLabelText("Cantidad de flexiones"), { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await screen.findByRole("heading", { name: "Plancha" });
    fireEvent.change(screen.getByLabelText("Segundos de plancha"), { target: { value: "26" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar plancha" }));
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    expect(screen.getByRole("status")).toHaveTextContent("Prueba de resistencia guardada.");
    volver();
    await screen.findByRole("heading", { name: "Mi perfil" });
    expect(screen.queryByRole("heading", { name: /Plancha|Flexiones/ })).toBeNull();
  });

  it("TST-F3-044 con el corte por dolor lumbar se ve el recordatorio y 'Ver resultado'; al tocarlo, el resultado, y 'Volver' no reabre la prueba", async () => {
    await desdeMiPerfil(await estadoCompleto());
    await hacerResistencia(true);
    const recordatorio = await screen.findByRole("alert");
    expect(recordatorio).toHaveTextContent(RECORDATORIO_LUMBAR);
    // El recordatorio va antes que el resultado: la persona sigue en la prueba hasta tocar "Ver resultado".
    expect(screen.queryByRole("heading", { name: "Resultado de tus tests" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ver resultado" }));
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    expect(screen.getByRole("status")).toHaveTextContent("Prueba de resistencia guardada.");
    volver();
    await screen.findByRole("heading", { name: "Mi perfil" });
    expect(screen.queryByText(RECORDATORIO_LUMBAR)).toBeNull();
    expect(screen.queryByRole("button", { name: "Ver resultado" })).toBeNull();
  });

  it("TST-F3-036 al guardar las marcas se ve el resultado con 'Marcas guardadas.' y cada ejercicio en su fila con el 1RM y la unidad", async () => {
    await desdeMiPerfil(await estadoCompleto(), true);
    fireEvent.click(screen.getByRole("button", { name: "Cargar marcas de fuerza" }));
    fireEvent.change(await screen.findByLabelText("Peso corporal"), { target: { value: "75" } });
    fireEvent.change(screen.getByLabelText("Carga de Press banca con barra"), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText("Repeticiones de Press banca con barra"), { target: { value: "8" } });
    fireEvent.change(screen.getByLabelText(/^Carga de Prensa/), { target: { value: "150" } });
    fireEvent.change(screen.getByLabelText(/^Repeticiones de Prensa/), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar marcas" }));
    await screen.findByRole("heading", { name: "Resultado de tus tests" });
    expect(screen.getByRole("status")).toHaveTextContent("Marcas guardadas.");
    const tarjeta = screen.getByRole("region", { name: "Fuerza" });
    const banca = within(tarjeta).getByText("Press banca con barra").closest("li");
    expect(banca).toHaveTextContent("1RM estimado");
    // 80 kg × (30 + 8) ÷ 30 = 101,3 kg.
    expect(banca).toHaveTextContent("101,3");
    expect(banca).toHaveTextContent("kg");
    const prensa = within(tarjeta)
      .getByText(/^Prensa/)
      .closest("li");
    expect(prensa).toHaveTextContent("1RM estimado");
    // 150 kg × (30 + 10) ÷ 30 = 200 kg.
    expect(prensa).toHaveTextContent("200");
    expect(prensa).toHaveTextContent("kg");
    // La nota de no probar el máximo sigue a la vista junto a las marcas recién guardadas.
    expect(screen.getByText("Es una estimación a partir de tu serie: no hace falta probarla.")).toBeInTheDocument();
    expect(await base.db.tests.where("tipo").equals("fuerza").count()).toBe(1);
    volver();
    await screen.findByRole("heading", { name: "Mi perfil" });
  });
});
