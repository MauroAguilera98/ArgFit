// REQ-F1-15 · TST-F1-039 · TST-F1-040 · TASK-F5-06 · DES-D1-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Link, Route, Router, Switch } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { AnuncioDeRuta } from "./AnuncioDeRuta";

afterEach(() => {
  cleanup();
  document.title = "";
});

/** Un título que aparece más tarde, como el de una pantalla que espera sus datos. */
function Tarde() {
  const [lista, setLista] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setLista(true), 150);
    return () => window.clearTimeout(t);
  }, []);
  return <main>{lista ? <h1>Evolución</h1> : <p>Cargando…</p>}</main>;
}

/** Una pantalla que al abrirse lleva el foco a su campo (como el buscador). */
function ConCampo() {
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => campo.current?.focus(), []);
  return (
    <main>
      <h1>Buscar</h1>
      <input ref={campo} aria-label="Buscar ejercicio" />
    </main>
  );
}

/** Una pantalla que se baja aparte: tarda 150 ms en llegar. */
const Diferida = lazy(
  () =>
    new Promise<{ default: () => React.JSX.Element }>((resolver) =>
      setTimeout(
        () =>
          resolver({
            default: () => (
              <main>
                <h1>Logros</h1>
              </main>
            ),
          }),
        150,
      ),
    ),
);

/** Como la app: un solo `Suspense` para todas las rutas, que deja oculta la pantalla anterior mientras baja la nueva. */
function AppDiferida() {
  const { hook } = memoryLocation({ path: "/" });
  return (
    <Router hook={hook}>
      <Suspense
        fallback={
          <main>
            <p role="status">Cargando…</p>
          </main>
        }
      >
        <Switch>
          <Route path="/">
            <main>
              <h1>Tu plan</h1>
            </main>
          </Route>
          <Route path="/logros">
            <Diferida />
          </Route>
        </Switch>
      </Suspense>
      <nav aria-label="Principal">
        <Link href="/logros">Ir a Logros</Link>
      </nav>
      <AnuncioDeRuta />
    </Router>
  );
}

function App({ path = "/" }: { path?: string }) {
  const { hook } = memoryLocation({ path });
  return (
    <Router hook={hook}>
      <header>
        <Link href="/">Plan</Link>
      </header>
      <Switch>
        <Route path="/">
          <main>
            <h1>Tu plan</h1>
            <Link href="/sin-titulo">Sin título</Link>
          </main>
        </Route>
        <Route path="/biblioteca">
          <main>
            <h1>Biblioteca</h1>
            <button type="button">Filtrar</button>
          </main>
        </Route>
        <Route path="/evolucion" component={Tarde} />
        <Route path="/buscar" component={ConCampo} />
        <Route path="/sin-titulo">
          <main>
            <p>Nada</p>
          </main>
        </Route>
      </Switch>
      <nav aria-label="Principal">
        <Link href="/biblioteca">Ir a Biblioteca</Link>
        <Link href="/evolucion">Ir a Evolución</Link>
        <Link href="/buscar">Ir a Buscar</Link>
      </nav>
      <AnuncioDeRuta />
    </Router>
  );
}

/** Toca un link de la navegación como lo haría la persona: con el foco en él. */
const ir = (nombre: string) => {
  const link = screen.getByRole("link", { name: nombre });
  link.focus();
  fireEvent.click(link);
};

describe("cambio de pantalla anunciado (REQ-F1-15)", () => {
  it("TST-F1-039 al pasar de una pantalla a otra el foco queda en el título nuevo y la pestaña nombra la pantalla", async () => {
    render(<App />);
    // En la primera carga el título de la pestaña se pone, pero el foco no se mueve.
    await waitFor(() => expect(document.title).toBe("Tu plan · ArgFit"));
    expect(document.body).toHaveFocus();
    ir("Ir a Biblioteca");
    const h1 = await screen.findByRole("heading", { level: 1, name: "Biblioteca" });
    await waitFor(() => expect(h1).toHaveFocus());
    expect(h1).toHaveAttribute("tabindex", "-1");
    expect(document.title).toBe("Biblioteca · ArgFit");
    // Volver con el link del encabezado también lleva el foco al título.
    ir("Plan");
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Tu plan" })).toHaveFocus());
    expect(document.title).toBe("Tu plan · ArgFit");
  });

  it("TST-F1-039 un título que aparece después (datos o pantalla que se baja) recibe el foco en menos de 1 s", async () => {
    render(<App />);
    const antes = Date.now();
    ir("Ir a Evolución");
    const h1 = await screen.findByRole("heading", { level: 1, name: "Evolución" });
    await waitFor(() => expect(h1).toHaveFocus());
    expect(Date.now() - antes).toBeLessThan(1000);
    expect(document.title).toBe("Evolución · ArgFit");
  });

  it("TST-F1-039 una pantalla que se baja aparte: el título oculto de la anterior no cuenta y el foco llega al nuevo", async () => {
    render(<AppDiferida />);
    await waitFor(() => expect(document.title).toBe("Tu plan · ArgFit"));
    ir("Ir a Logros");
    // Mientras baja, la pantalla anterior sigue en el documento pero oculta: ni el título ni el foco la toman.
    expect(await screen.findByRole("status")).toHaveTextContent("Cargando…");
    expect(document.title).toBe("Tu plan · ArgFit");
    const h1 = await screen.findByRole("heading", { level: 1, name: "Logros" });
    await waitFor(() => expect(h1).toHaveFocus());
    expect(document.title).toBe("Logros · ArgFit");
  });

  it("TST-F1-039 sin título en 1 s la pestaña queda como 'ArgFit' y el foco no se inventa un destino", async () => {
    render(<App />);
    await waitFor(() => expect(document.title).toBe("Tu plan · ArgFit"));
    ir("Sin título");
    await act(() => new Promise((r) => setTimeout(r, 1100)));
    expect(document.title).toBe("ArgFit");
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  it("TST-F1-040 una pantalla que enfoca su campo al abrirse lo conserva; el título de la pestaña igual se actualiza", async () => {
    render(<App />);
    ir("Ir a Buscar");
    const campo = await screen.findByLabelText("Buscar ejercicio");
    await waitFor(() => expect(document.title).toBe("Buscar · ArgFit"));
    // Se le da tiempo de sobra al anuncio: el foco sigue en el campo y no pasa al título.
    await act(() => new Promise((r) => setTimeout(r, 50)));
    expect(campo).toHaveFocus();
    expect(screen.getByRole("heading", { level: 1, name: "Buscar" })).not.toHaveFocus();
  });

  it("TST-F1-040 abrir directo en una pantalla que enfoca su campo tampoco le roba el foco", async () => {
    render(<App path="/buscar" />);
    await waitFor(() => expect(document.title).toBe("Buscar · ArgFit"));
    expect(screen.getByLabelText("Buscar ejercicio")).toHaveFocus();
  });
});
