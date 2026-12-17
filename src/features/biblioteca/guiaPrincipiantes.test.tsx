// REQ-F2-21 · TST-F2-080 · TST-F2-081 · TST-F2-082 · TST-F2-083 · TST-F2-084 · TST-F2-085 · TST-F2-087 · TASK-F2-23 · TASK-F2-24 · TASK-F2-25 · TASK-F2-29 · TASK-D3-23 · DES-F2-10
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Route, Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import {
  APARTADOS_GUIA,
  type ApartadoGuia,
  controlarGuia,
  TEXTO_CUANDO_PARAR,
  TEXTO_HORMIGUEO,
  TEXTO_NO_REEMPLAZA,
} from "../../catalogo/guiaPrincipiantes";
import fuente from "../../catalogo/guiaPrincipiantes.ts?raw";
import { TEXTOS_FICHA } from "../../catalogo/textosFicha";
import { CORTES_RANGO } from "../../domain/atributos";
import { hayCorteDolor, PORCENTAJE_MALA_SESION } from "../../domain/progresion/bajadas";
import { DOLOR_LEVE_SEGUNDOS } from "../../domain/progresion/sugerirCarga";
import { SALTO_SEGUNDOS, TOPE_SALTO_MINIMO, TOPE_SEGUNDOS, TOPES } from "../../domain/progresion/topes";
import type { Serie } from "../../domain/tipos";
import { PUNTOS_RANGO } from "../../ui/Rango";
import { TEXTO_RIR } from "../sesion/Serie";
import GuiaApartado, { puntosRangoFuerza } from "./GuiaApartado";
import GuiaIndice from "./GuiaIndice";

afterEach(cleanup);

/** El apartado en su dirección, como lo monta la app (con el reemplazo para un apartado que no existe). */
function abrir(id: string) {
  const { hook } = memoryLocation({ path: `/biblioteca/guia/${id}` });
  return render(
    <Router hook={hook}>
      <Route path="/biblioteca/guia/:id">
        <GuiaApartado siNoExiste={<p>No encontrada</p>} />
      </Route>
    </Router>,
  );
}

/** Todo el texto de un apartado, para buscar en sus datos sin dibujarlo. */
const textoDe = (a: ApartadoGuia): string => JSON.stringify(a);

const apartado = (id: string): ApartadoGuia => {
  const a = APARTADOS_GUIA.find((x) => x.id === id);
  if (a === undefined) throw new Error(`falta el apartado ${id}`);
  return a;
};

describe("guía para empezar (REQ-F2-21, DES-F2-10)", () => {
  it("TST-F2-080 el índice muestra Máquinas y los 6 apartados, en orden, cada uno con su enlace", () => {
    render(<GuiaIndice />);
    expect(screen.getByRole("heading", { level: 1, name: "Guía para empezar" })).toBeInTheDocument();
    const lista = screen.getByRole("list", { name: "Apartados de la guía" });
    const enlaces = within(lista).getAllByRole("link");
    expect(enlaces.map((a) => a.querySelector(".guia-indice-titulo")?.textContent)).toEqual([
      "Máquinas",
      "Palabras de la app",
      "Patrones de movimiento",
      "Primeros pasos en el gimnasio",
      "Dolor y cuándo parar",
      "Cómo sube la carga",
      "Los tests",
    ]);
    expect(enlaces.map((a) => a.getAttribute("href"))).toEqual([
      "/biblioteca/maquinas",
      "/biblioteca/guia/palabras",
      "/biblioteca/guia/patrones",
      "/biblioteca/guia/primeros-pasos",
      "/biblioteca/guia/dolor",
      "/biblioteca/guia/carga",
      "/biblioteca/guia/tests",
    ]);
    // Cada fila dice qué tiene, no solo el título, y lleva la flecha de que abre otra pantalla (TASK-F2-25).
    for (const a of enlaces) {
      expect(a.querySelector(".guia-indice-resumen")?.textContent).toMatch(/\S/);
      expect(a.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }
    // Sin texto de relleno entre el título y la lista.
    expect(screen.getByRole("main").querySelectorAll("p")).toHaveLength(0);
  });

  it("TST-F2-080 cada apartado termina con el que sigue en el índice, y el último no", () => {
    for (const [i, a] of APARTADOS_GUIA.entries()) {
      const { unmount } = abrir(a.id);
      const siguiente = APARTADOS_GUIA[i + 1];
      const pie = screen.queryByRole("navigation", { name: "Siguiente apartado" });
      if (siguiente === undefined) expect(pie).toBeNull();
      else {
        const enlace = within(pie as HTMLElement).getByRole("link");
        expect(enlace).toHaveAttribute("href", `/biblioteca/guia/${siguiente.id}`);
        expect(enlace).toHaveTextContent(`Siguiente${siguiente.titulo}`);
        // El mismo apartado no se repite como enlace dentro del texto.
        expect(
          screen.getAllByRole("link").filter((l) => l.getAttribute("href") === `/biblioteca/guia/${siguiente.id}`),
        ).toHaveLength(1);
      }
      // Cada sección en su tarjeta, y los enlaces en una fila de botones, no sueltos.
      for (const s of document.querySelectorAll("section.guia-apartado-seccion"))
        expect(s.matches(".tarjeta, .aviso-parar")).toBe(true);
      for (const l of document.querySelectorAll("section.guia-apartado-seccion a"))
        if (l.closest(".guia-ejemplos") === null) expect(l.parentElement).toHaveClass("fila-botones");
      unmount();
    }
  });

  it("TST-F2-080 Palabras agrupa los términos en tres secciones con título", () => {
    abrir("palabras");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Al entrenar",
      "La carga",
      "Tus cuidados",
    ]);
    expect(document.querySelectorAll("dt")).toHaveLength(16);
  });

  it("TST-F2-080 cada apartado se abre con su título, todo a la vista, y Palabras explica el RIR como la sesión", () => {
    for (const a of APARTADOS_GUIA) {
      const { container, unmount } = abrir(a.id);
      expect(screen.getByRole("heading", { level: 1, name: a.titulo })).toBeInTheDocument();
      // Sin plegables: lo que explica la guía no queda escondido (AF-03).
      expect(container.querySelector("details")).toBeNull();
      unmount();
    }
    abrir("palabras");
    const rir = screen.getByText("RIR", { selector: "dt" });
    const texto = rir.nextElementSibling?.textContent ?? "";
    // El mismo texto que la ayuda de la serie ("RIR son las repeticiones…"), sin la última frase, que habla de la serie.
    expect(TEXTO_RIR.startsWith(`RIR son l${texto.slice(1)}`)).toBe(true);
    expect(texto).toMatch(/en reserva/);
  });

  it("TST-F2-081 un apartado que no existe muestra la pantalla de no encontrada, no una pantalla vacía", () => {
    abrir("no-existe");
    expect(screen.getByText("No encontrada")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  it("TST-F2-082 cada patrón de fuerza tiene su término con ejemplos que abren la ficha del ejercicio", () => {
    expect(controlarGuia(BIBLIOTECA)).toEqual([]);
    abrir("patrones");
    const patrones = [...new Set(BIBLIOTECA.filter((e) => e.tipo === "fuerza").map((e) => e.patron))];
    expect(patrones.length).toBeGreaterThan(0);
    for (const p of patrones) {
      const lista = screen.getByRole("list", { name: `Ejemplos de ${p}` });
      // Los ejemplos van debajo de la explicación del patrón, que es un término con su subtítulo (TASK-F2-29).
      const termino = lista.closest("dd")?.previousElementSibling;
      expect(termino?.matches("dt.guia-termino")).toBe(true);
      expect(termino?.textContent?.toLowerCase()).toBe(p);
      const enlaces = within(lista).getAllByRole("link");
      expect(enlaces.length).toBeGreaterThan(0);
      for (const enlace of enlaces) {
        const id = enlace.getAttribute("href")?.replace("/biblioteca/", "") ?? "";
        const e = BIBLIOTECA.find((x) => x.id === id);
        expect(e?.patron).toBe(p);
        expect(enlace).toHaveTextContent(e?.nombre ?? "—");
      }
    }
  });

  it("TST-F2-083 un ejemplo que no existe, de otro patrón, o un patrón que no está, hacen fallar el control", () => {
    const malo: ApartadoGuia = {
      id: "patrones",
      titulo: "Patrones",
      resumen: "x",
      revisionProfesional: false,
      secciones: [
        {
          bloques: [
            {
              tipo: "terminos",
              items: [
                { termino: "Piernas", texto: "x", ejemplos: { patron: "piernas", ids: ["EJ-999", "EJ-040"] } },
                { termino: "Empuje", texto: "x", ejemplos: { patron: "empuje", ids: ["EJ-028"] } },
              ],
            },
          ],
        },
      ],
    };
    const problemas = controlarGuia(BIBLIOTECA, [malo]).join("\n");
    expect(problemas).toMatch(/EJ-999 no existe/);
    expect(problemas).toMatch(/EJ-040 es de "tirón", no de "piernas"/);
    expect(problemas).toMatch(/el patrón "bisagra de cadera" no está en la guía/);
    expect(problemas).not.toMatch(/EJ-028/);
    expect(controlarGuia(BIBLIOTECA, [malo, malo]).join("\n")).toMatch(/el apartado patrones está repetido/);
  });

  it("TST-F2-084 los apartados de salud son borrador y sus números son los de las reglas", () => {
    const deSalud = APARTADOS_GUIA.filter((a) => a.revisionProfesional).map((a) => a.id);
    expect(deSalud).toEqual(["patrones", "primeros-pasos", "dolor", "carga"]);
    expect(fuente).toContain("[SUPUESTO] textos borrador: revisión profesional antes del lanzamiento (PAR-45)");

    // "Dolor y cuándo parar" dice lo mismo que "Cuándo parar" en la ficha de cada ejercicio de fuerza.
    for (const e of BIBLIOTECA.filter((x) => x.tipo === "fuerza"))
      expect(TEXTOS_FICHA[e.id]?.cuandoParar, e.id).toBe(TEXTO_CUANDO_PARAR);
    const serie = (dolor: number): Serie => ({ dolor, punzante: false }) as Serie;
    expect(hayCorteDolor(serie(4))).toBe(true);
    expect(hayCorteDolor(serie(3))).toBe(false);
    const dolor = textoDe(apartado("dolor"));
    expect(dolor).toMatch(/Con dolor de 4 o más, o punzante, corta el ejercicio/);
    expect(dolor).toMatch(/Con dolor de 7 o más/);

    // "Cómo sube la carga" con los topes de PAR-32, PAR-33, PAR-36, PAR-47, D108 y D142.
    const carga = textoDe(apartado("carga"));
    expect(carga).toContain(`con RIR ${TOPES.normal.rir} o más`);
    expect(carga).toContain(`Por sesión sube hasta ${TOPES.normal.sesion / 10} %`);
    expect(carga).toContain(`puede subir hasta ${TOPE_SALTO_MINIMO.normal / 10} %`);
    expect(carga).toContain(`en la semana pasa el ${TOPES.normal.semana / 10} %`);
    expect(carga).toContain(`la carga baja un ${PORCENTAJE_MALA_SESION} %`);
    expect(carga).toContain(`suman ${SALTO_SEGUNDOS} segundos, hasta ${TOPE_SEGUNDOS}`);
    // D142, decisión de Mauro ("Hasta 3"): el dolor leve que no frena la subida por segundos es el de la regla.
    expect(carga).toContain(`dolor de más de ${DOLOR_LEVE_SEGUNDOS} ni punzante`);
    expect(carga).toContain(`un dolor leve, de 1 a ${DOLOR_LEVE_SEGUNDOS}, no lo frena`);
    expect(TOPES.estricto.sesion * 2).toBe(TOPES.normal.sesion);
    expect(TOPES.estricto.semana * 2).toBe(TOPES.normal.semana);
    expect(carga).toContain(`los topes son la mitad y para subir pide RIR ${TOPES.estricto.rir} o más`);
  });

  it("TST-F2-084 el aviso de dolor y el enlace al perfil están a la vista en su apartado", () => {
    const { container } = abrir("dolor");
    expect(screen.getByText(TEXTO_CUANDO_PARAR)).toBeVisible();
    expect(screen.getByRole("link", { name: "Ir a tu perfil" })).toHaveAttribute("href", "/perfil");
    expect(screen.getByText(/no reemplaza a un profesional de la salud/)).toBeInTheDocument();
    // Cuándo parar, el hormigueo y que la app no reemplaza a un profesional, juntos en la caja de aviso de la ficha.
    const aviso = screen.getByText(TEXTO_CUANDO_PARAR).closest(".aviso-parar");
    expect(aviso).not.toBeNull();
    expect(within(aviso as HTMLElement).getByRole("heading", { level: 2, name: "Cuándo parar" })).toBeInTheDocument();
    expect(aviso).toHaveTextContent(TEXTO_HORMIGUEO);
    expect(aviso).toHaveTextContent(TEXTO_NO_REEMPLAZA);
    expect(container.querySelector("details")).toBeNull();
  });

  it("TST-F2-087 Dolor y cuándo parar dice cuándo parar por hormigueo, después del texto de las fichas", () => {
    abrir("dolor");
    const parar = screen.getByText(TEXTO_CUANDO_PARAR);
    const hormigueo = screen.getByText(TEXTO_HORMIGUEO);
    expect(hormigueo).toBeVisible();
    expect(parar.compareDocumentPosition(hormigueo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(TEXTO_HORMIGUEO).toContain(
      "Pará si sentís hormigueo o adormecimiento que baja por un brazo o una pierna, o que no se va al descansar.",
    );
    expect(TEXTO_HORMIGUEO).toMatch(/ardor del músculo cansado es normal/);
    expect(TEXTO_HORMIGUEO).toMatch(/mano que se duerme por apretar la barra y se pasa al soltar no preocupa/);
    // Las fichas de fuerza siguen con su "Cuándo parar", sin el hormigueo.
    for (const e of BIBLIOTECA.filter((x) => x.tipo === "fuerza"))
      expect(TEXTOS_FICHA[e.id]?.cuandoParar, e.id).not.toMatch(/hormigueo/);
  });

  it("TST-F2-085 Los tests muestra cada rango con sus puntos, y los de Fuerza con sus propios cortes", () => {
    expect(puntosRangoFuerza()).toEqual({
      E: `0 a ${CORTES_RANGO.fuerza[0] - 1}`,
      D: `${CORTES_RANGO.fuerza[0]} a ${CORTES_RANGO.fuerza[1] - 1}`,
      C: `${CORTES_RANGO.fuerza[1]} a ${CORTES_RANGO.fuerza[2] - 1}`,
      B: `${CORTES_RANGO.fuerza[2]} a ${CORTES_RANGO.fuerza[3] - 1}`,
      A: `${CORTES_RANGO.fuerza[3]} a ${CORTES_RANGO.fuerza[4] - 1}`,
      S: "100",
    });
    abrir("tests");
    const tabla = screen.getByRole("table");
    const filas = within(tabla).getAllByRole("row").slice(1);
    expect(filas).toHaveLength(6);
    const fuerza = puntosRangoFuerza();
    for (const [i, r] of (["E", "D", "C", "B", "A", "S"] as const).entries()) {
      const fila = filas[i];
      if (fila === undefined) throw new Error(`falta la fila ${r}`);
      // La letra con la insignia de la app (AF-04), los puntos de PAR-21 y los de Fuerza (PAR-74).
      expect(fila.querySelector(`.rango-${r.toLowerCase()}`)).toHaveTextContent(`Rango ${r}`);
      expect(fila).toHaveTextContent(PUNTOS_RANGO[r]);
      expect(fila).toHaveTextContent(fuerza[r]);
    }
    expect(screen.getByRole("link", { name: "Ver tus tests" })).toHaveAttribute("href", "/evaluacion");
  });
});
