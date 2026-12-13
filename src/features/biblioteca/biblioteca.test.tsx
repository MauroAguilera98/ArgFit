// REQ-F2-04 · TST-F2-063 · TST-F2-064 · TASK-F2-17 · TST-F2-068 · TASK-F2-19 · REQ-F2-11 · TST-F2-071 · TASK-F2-22
// REQ-F2-17 · TST-F2-050 · TST-F2-051 · TASK-F2-16 · DES-F2-07
// REQ-F2-16 · TST-F2-042 · TST-F2-043 · TASK-F2-13 · TASK-F2-12 · DES-F2-06 · REQ-F2-15 · TST-F2-038 · TST-F2-039 · TASK-F2-08 · DES-F2-05 · REQ-F1-17 · REQ-F1-18 · TST-F1-058 · TST-F1-062 · TST-F1-064 · TST-F1-065 · TASK-F1-08 · TASK-F1-09 · TASK-D1-06 · TST-F2-048 · TST-F2-049 · TASK-F2-15
// REQ-F2-11 · TST-F2-024 · TST-F2-025 · TASK-D4-16 · TASK-D4-21 · REQ-F2-04 · REQ-F2-05 · TST-F2-008 · TST-F2-009 · TST-F2-010 · TST-F2-011 · TASK-F2-02 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · REQ-F2-12 · TST-F2-030 · TST-F2-031 · TASK-F2-06
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../../catalogo/biblioteca";
import { BIBLIOTECA_COMPLETA } from "../../catalogo/bibliotecaCompleta";
import { CONDICIONES } from "../../catalogo/condiciones";
import { TEXTOS_FICHA } from "../../catalogo/textosFicha";
import type { Ejercicio, EjercicioBase, EjercicioPropio } from "../../domain/tipos";
import { Biblioteca, filtrosActivos } from "./Biblioteca";
import { ajustarFiltros, buscar, crearIndice, normalizar, opcionesDeFiltros, propioComoFicha } from "./buscar";
import { borrarBusqueda, escribirBusqueda, reiniciarBusquedaBiblioteca } from "./busquedaBiblioteca";
import { Ficha } from "./Ficha";
import { partesDeEjercicio } from "./partesDelCuerpo";

// La búsqueda vive en un módulo (DES-F2-07): se reinicia para que un test no herede los filtros del anterior.
afterEach(() => {
  cleanup();
  reiniciarBusquedaBiblioteca();
});

const perfil = (zonasSensibles: string[] = []) => ({ lugar: "gimnasio", equipo: [] as string[], zonasSensibles });
// DES-D1-06: el ejercicio completo, con sus textos, como lo devolvía la biblioteca antes de separarlos.
const ej = (id: string): Ejercicio => {
  const e = BIBLIOTECA_COMPLETA.find((x) => x.id === id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};
const indice = crearIndice(BIBLIOTECA);

describe("buscar (DES-F2-03)", () => {
  it("TST-F2-008 'jalon' sin tilde encuentra los dos jalones al pecho, también con mayúsculas y tilde", () => {
    for (const texto of ["jalon", "JALÓN", "  Jalón "]) {
      const nombres = buscar(indice, texto).map((e) => e.nombre);
      expect(nombres).toContain("Jalón al pecho en polea");
      expect(nombres).toContain("Jalón al pecho agarre neutro");
      expect(nombres.every((n) => normalizar(n).includes("jalon"))).toBe(true);
    }
  });

  it("TST-F2-009 un texto que no está en ningún nombre no devuelve nada", () => {
    expect(buscar(indice, "zzz")).toEqual([]);
  });

  it("TST-F2-008 los filtros se combinan con Y y cada resultado cumple todos", () => {
    const r = buscar(indice, "", { tipo: "fuerza", equipo: "mancuernas", patron: "empuje", parte: "hombros" });
    expect(r.length).toBeGreaterThan(0);
    for (const e of r) {
      expect([e.tipo, e.equipo, e.patron]).toEqual(["fuerza", "mancuernas", "empuje"]);
      // El deltoides va en sus cabezas: "hombros anteriores", "hombros laterales" o "hombros posteriores".
      expect(e.musculos.some((m) => m.startsWith("hombros"))).toBe(true);
    }
    // La parte del cuerpo reúne los músculos y la zona de movilidad.
    const parte = buscar(indice, "", { tipo: "movilidad", parte: "cadera" });
    expect(parte.length).toBeGreaterThan(0);
    expect(parte.every((e) => e.tipo === "movilidad" && partesDeEjercicio(e).includes("cadera"))).toBe(true);
  });

  it("TST-F2-008 buscar con toda la biblioteca tarda mucho menos de 200 ms", () => {
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) buscar(indice, "pierna", { tipo: "fuerza" });
    expect((performance.now() - t0) / 20).toBeLessThan(50);
    const t1 = performance.now();
    for (let i = 0; i < 20; i++) buscar(indice, "remo polea", { tipo: "fuerza" }, "todo");
    expect((performance.now() - t1) / 20).toBeLessThan(50);
  });
});

/** Todo lo que el buscador de la Biblioteca compara con el texto, normalizado (REQ-F2-04). */
const textosDe = (e: EjercicioBase) => ({
  nombre: normalizar(e.nombre),
  donde: [normalizar(e.equipo), ...e.musculos.map(normalizar), ...partesDeEjercicio(e).map(normalizar)],
});
const tieneEnNombre = (e: EjercicioBase, palabra: string) => textosDe(e).nombre.includes(palabra);
const tieneEnAlgunLado = (e: EjercicioBase, palabra: string) => {
  const t = textosDe(e);
  return t.nombre.includes(palabra) || t.donde.some((d) => d.includes(palabra));
};

describe("búsqueda por nombre, equipo, músculo y parte (REQ-F2-04, DES-F2-03)", () => {
  /** Los ids esperados, calculados desde el catálogo, y el orden: los del nombre primero, el resto en orden del catálogo. */
  const esperados = (texto: string) => {
    const palabras = normalizar(texto).split(/\s+/);
    const coinciden = BIBLIOTECA.filter((e) => palabras.every((p) => tieneEnAlgunLado(e, p)));
    const porNombre = coinciden.filter((e) => palabras.every((p) => tieneEnNombre(e, p)));
    const resto = coinciden.filter((e) => !porNombre.includes(e));
    return { coinciden, ids: [...porNombre, ...resto].map((e) => e.id), porNombre };
  };

  it("TST-F2-063 'polea' trae lo de equipo polea, músculo o parte con 'polea', y los del nombre primero", () => {
    const r = buscar(indice, "polea", {}, "todo");
    const { coinciden, ids } = esperados("polea");
    expect(new Set(r.map((e) => e.id))).toEqual(new Set(coinciden.map((e) => e.id)));
    expect(r.map((e) => e.id)).toEqual(ids);
    // Cada ejercicio de equipo polea está, tenga o no "polea" en el nombre.
    const dePolea = BIBLIOTECA.filter((e) => e.equipo === "polea");
    expect(dePolea.some((e) => !tieneEnNombre(e, "polea"))).toBe(true);
    for (const e of dePolea) expect(r.map((x) => x.id)).toContain(e.id);
    // Los del nombre van antes que cualquiera que no lo tenga.
    const ultimoConNombre = r.map((e) => tieneEnNombre(e, "polea")).lastIndexOf(true);
    const primeroSinNombre = r.findIndex((e) => !tieneEnNombre(e, "polea"));
    expect(primeroSinNombre).toBeGreaterThan(ultimoConNombre);
  });

  it("TST-F2-063 'GLUTEOS' (mayúsculas, sin tilde) trae los que trabajan glúteos y los del nombre van primero", () => {
    const r = buscar(indice, "GLUTEOS", {}, "todo");
    const { coinciden, ids } = esperados("gluteos");
    expect(r.map((e) => e.id)).toEqual(ids);
    expect(r.length).toBe(coinciden.length);
    expect(r.some((e) => !tieneEnNombre(e, "gluteos"))).toBe(true);
    expect(r.some((e) => tieneEnNombre(e, "gluteos"))).toBe(true);
    const ultimoConNombre = r.map((e) => tieneEnNombre(e, "gluteos")).lastIndexOf(true);
    const primeroSinNombre = r.findIndex((e) => !tieneEnNombre(e, "gluteos"));
    expect(primeroSinNombre).toBeGreaterThan(ultimoConNombre);
  });

  it("TST-F2-063 'remo polea': cada resultado tiene las dos palabras entre nombre, equipo, músculos y partes", () => {
    const r = buscar(indice, "remo polea", {}, "todo");
    expect(r.length).toBeGreaterThan(0);
    for (const e of r) {
      expect(tieneEnAlgunLado(e, "remo")).toBe(true);
      expect(tieneEnAlgunLado(e, "polea")).toBe(true);
    }
    expect(r.map((e) => e.id)).toEqual(esperados("remo polea").ids);
    // Espacios de más entre palabras dan lo mismo.
    expect(buscar(indice, "  remo    polea ", {}, "todo").map((e) => e.id)).toEqual(r.map((e) => e.id));
  });

  it("TST-F2-063 el texto vacío o solo espacios no filtra nada", () => {
    expect(buscar(indice, "   ", {}, "todo")).toHaveLength(BIBLIOTECA.length);
  });

  it("TST-F2-063 al escribir 'polea' la Biblioteca muestra un ejercicio de polea sin 'polea' en el nombre, y el campo tiene su texto de ayuda", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    const campo = screen.getByRole("searchbox", { name: /buscar/i });
    expect(campo).toHaveAttribute("placeholder", "Nombre, equipo o músculo");
    fireEvent.change(campo, { target: { value: "polea" } });
    const sinNombre = BIBLIOTECA.find((e) => e.equipo === "polea" && !tieneEnNombre(e, "polea"));
    if (sinNombre === undefined) throw new Error("el catálogo no tiene un ejercicio de polea sin 'polea' en el nombre");
    expect(screen.getByText(sinNombre.nombre)).toBeInTheDocument();
  });

  it("TST-F2-064 'polea zzz' no trae nada y la pantalla dice 'No encontramos ejercicios con esa búsqueda' con crear uno propio", () => {
    expect(buscar(indice, "polea zzz", {}, "todo")).toEqual([]);
    const alCrear = vi.fn();
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={alCrear} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "polea zzz" } });
    expect(screen.getByText("No encontramos ejercicios con esa búsqueda")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Crear un ejercicio propio" }));
    expect(alCrear).toHaveBeenCalledTimes(1);
  });

  it("TST-F2-064 el texto y los filtros se combinan con Y: 'polea' con equipo mancuernas no trae ejercicios de polea", () => {
    const r = buscar(indice, "polea", { equipo: "mancuernas" }, "todo");
    expect(r.every((e) => e.equipo === "mancuernas")).toBe(true);
    expect(r.some((e) => e.equipo === "polea")).toBe(false);
    for (const e of r) expect(tieneEnAlgunLado(e, "polea")).toBe(true);
  });

  it("TST-F2-064 sin el cuarto parámetro solo compara el nombre", () => {
    const r = buscar(indice, "polea");
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((e) => tieneEnNombre(e, "polea"))).toBe(true);
    expect(r.map((e) => e.id)).toEqual(BIBLIOTECA.filter((e) => tieneEnNombre(e, "polea")).map((e) => e.id));
    // Con "nombre" el texto entero es la subcadena: dos palabras sueltas no encuentran nada.
    expect(buscar(indice, "remo polea")).toEqual(buscar(indice, "remo polea", {}, "nombre"));
  });

  it("TST-F2-068 el buscador no tiene el texto 'Buscar ejercicio' arriba, pero el campo se sigue llamando así", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    const campo = screen.getByRole("searchbox", { name: "Buscar ejercicio" });
    expect(campo).toHaveAttribute("placeholder", "Nombre, equipo o músculo");
    expect(screen.queryByText("Buscar ejercicio")).toBeNull();
  });
});

describe("la lista (REQ-F2-04, REQ-F2-05)", () => {
  it("TST-F2-008 al escribir 'jalon' la lista muestra los dos jalones", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "jalon" } });
    expect(screen.getByText("Jalón al pecho en polea")).toBeInTheDocument();
    expect(screen.getByText("Jalón al pecho agarre neutro")).toBeInTheDocument();
  });

  it("TST-F2-009 sin resultados dice 'No encontramos ejercicios con esa búsqueda' y ofrece crear uno propio", () => {
    const alCrear = vi.fn();
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={alCrear} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "zzz" } });
    expect(screen.getByText("No encontramos ejercicios con esa búsqueda")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Crear un ejercicio propio" }));
    expect(alCrear).toHaveBeenCalledTimes(1);
  });

  it("TST-F2-010 con zona hombro la lista marca los de carga alta para hombro con el nombre de la zona y un toque a la alternativa", () => {
    render(<Biblioteca perfil={perfil(["hombro"])} bloqueados={[]} alCrearPropio={vi.fn()} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "fondos" } });
    const item = screen.getByText("Fondos en paralelas").closest("li");
    expect(item).not.toBeNull();
    if (item === null) return;
    expect(within(item).getByText(/carga alta para hombro/i)).toBeInTheDocument();
    fireEvent.click(within(item).getByRole("button", { name: /ver alternativa/i }));
    expect(within(item).getByText(/Alternativa:/)).toBeInTheDocument();
  });

  describe("TST-F2-010 'Ver alternativa' al pie de la tarjeta (TASK-F2-13, DES-F2-02)", () => {
    const tarjetaFondos = () => {
      render(<Biblioteca perfil={perfil(["hombro"])} bloqueados={[]} alCrearPropio={vi.fn()} />);
      fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "fondos" } });
      const item = screen.getByText("Fondos en paralelas").closest("li");
      if (item === null) throw new Error("falta la tarjeta");
      return item;
    };

    it("TST-F2-010 el aviso y el botón van en un mismo bloque, último de la tarjeta, con el botón al final", () => {
      const item = tarjetaFondos();
      const aviso = item.querySelector(".tarjeta-aviso");
      expect(aviso).not.toBeNull();
      if (aviso === null) return;
      expect(
        within(item)
          .getByText(/carga alta para hombro/i)
          .closest(".tarjeta-aviso"),
      ).toBe(aviso);
      const boton = within(item).getByRole("button", { name: /ver alternativa/i });
      expect(boton.closest(".tarjeta-aviso")).toBe(aviso);
      expect(item.lastElementChild).toBe(aviso);
      expect(aviso.lastElementChild).toBe(boton);
    });

    it("TST-F2-010 la etiqueta y el botón son elementos separados, la etiqueta antes", () => {
      const item = tarjetaFondos();
      const etiqueta = item.querySelector(".tarjeta-aviso strong");
      const boton = within(item).getByRole("button", { name: /ver alternativa/i });
      expect(etiqueta).not.toBeNull();
      if (etiqueta === null) return;
      expect(etiqueta.contains(boton)).toBe(false);
      expect(etiqueta.compareDocumentPosition(boton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("TST-F2-010 al abrir, la alternativa aparece después del botón dentro del bloque", () => {
      const item = tarjetaFondos();
      const boton = within(item).getByRole("button", { name: /ver alternativa/i });
      fireEvent.click(boton);
      const texto = within(item).getByText(/Alternativa:/);
      expect(boton.compareDocumentPosition(texto) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(texto.closest(".tarjeta-aviso")).toBe(item.querySelector(".tarjeta-aviso"));
    });

    it("TST-F2-010 una tarjeta sin carga alta no tiene bloque de aviso", () => {
      render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
      expect(document.querySelector(".tarjeta-aviso")).toBeNull();
    });
  });

  it("TST-F2-011 sin zonas declaradas la lista no marca ningún ejercicio", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    expect(screen.queryByText(/carga alta para/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /ver alternativa/i })).toBeNull();
  });

  it("TST-F2-020 la lista no ofrece los ejercicios retirados", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} retirados={["EJ-047"]} />);
    expect(screen.queryByText("Jalón al pecho en polea")).toBeNull();
  });
});

describe("la ficha (REQ-F2-05)", () => {
  it("TST-F2-010 con zona hombro la ficha de fondos en paralelas muestra 'carga alta para hombro' y la alternativa", () => {
    render(<Ficha ejercicio={ej("EJ-032")} perfil={perfil(["hombro"])} bloqueados={[]} />);
    expect(screen.getByText(/carga alta para hombro/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /ver alternativa/i }));
    const alt = screen.getByTestId("alternativa");
    expect(alt.textContent ?? "").toMatch(/\S/);
    expect(alt.textContent ?? "").not.toContain("Fondos en paralelas");
  });

  it("TST-F2-011 sin zonas declaradas la ficha muestra las zonas que carga como dato, sin marca de alerta", () => {
    render(<Ficha ejercicio={ej("EJ-032")} perfil={perfil()} bloqueados={[]} />);
    // D113: codo y muñeca son dos zonas.
    expect(screen.getByText(/hombro, codo, muñeca/i)).toBeInTheDocument();
    expect(screen.queryByText(/carga alta para/i)).toBeNull();
    expect(screen.queryByRole("note")).toBeNull();
    expect(screen.queryByRole("button", { name: /ver alternativa/i })).toBeNull();
  });

  it("TST-F2-001 la ficha muestra los pasos, los errores y cuándo parar", () => {
    const e = ej("EJ-003");
    render(<Ficha ejercicio={e} perfil={perfil()} bloqueados={[]} />);
    for (const p of e.pasos) expect(screen.getByText(p)).toBeInTheDocument();
    expect(screen.getByText(e.cuandoParar)).toBeInTheDocument();
  });

  it("TST-F2-001 por el camino real (id de la biblioteca sin textos), la ficha muestra los textos del catálogo aparte", () => {
    const base = ejercicioPorId("EJ-003");
    if (base === undefined) throw new Error("falta EJ-003");
    expect(Object.hasOwn(base, "cuandoParar")).toBe(false);
    const textos = TEXTOS_FICHA["EJ-003"];
    if (textos === undefined) throw new Error("faltan los textos de EJ-003");
    render(<Ficha ejercicio={base} perfil={perfil()} bloqueados={[]} />);
    for (const p of textos.pasos) expect(screen.getByText(p)).toBeInTheDocument();
    for (const x of textos.errores) expect(screen.getByText(x)).toBeInTheDocument();
    expect(screen.getByText(textos.cuandoParar)).toBeInTheDocument();
  });

  it("TST-F2-020 un ejercicio retirado se ve con la marca 'retirado'", () => {
    render(<Ficha ejercicio={ej("EJ-003")} perfil={perfil()} bloqueados={[]} retirado />);
    expect(screen.getByText(/retirado/i)).toBeInTheDocument();
  });
});

describe("filtro de tipo visible (REQ-F2-11)", () => {
  const ver = () =>
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} biblioteca={BIBLIOTECA} />);

  it("TST-F2-024 las cuatro opciones se ven juntas, elegir 'Movilidad' filtra y queda marcada para el lector", () => {
    ver();
    const grupo = screen.getByRole("group", { name: "Tipo" });
    const radios = within(grupo).getAllByRole("radio");
    expect(radios.map((r) => (r as HTMLInputElement).labels?.[0]?.textContent)).toEqual([
      "Todos",
      "Fuerza",
      "Movilidad",
      "Postura",
    ]);
    expect(within(grupo).getByRole("radio", { name: "Todos" })).toBeChecked();
    fireEvent.click(within(grupo).getByRole("radio", { name: "Movilidad" }));
    expect(within(grupo).getByRole("radio", { name: "Movilidad" })).toBeChecked();
    const lista = screen.getAllByRole("listitem");
    expect(lista.length).toBeGreaterThan(0);
    expect(lista.every((li) => /^.*Movilidad · /.test(li.textContent ?? ""))).toBe(true);
  });

  it("TST-F2-025 una búsqueda sin coincidencias en 'Postura' avisa y deja crear uno propio; 'Todos' vuelve la lista", () => {
    ver();
    fireEvent.click(screen.getByRole("radio", { name: "Postura" }));
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "sentadilla trasera" } });
    expect(screen.getByRole("status")).toHaveTextContent("No encontramos ejercicios con esa búsqueda");
    expect(screen.getByRole("button", { name: "Crear un ejercicio propio" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Todos" }));
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
  });
});

describe("grilla de tarjetas (D64)", () => {
  it("TST-F2-024 la lista es una grilla y el botón de limpiar vacía la búsqueda", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={() => {}} />);
    expect(screen.queryByRole("button", { name: "Limpiar búsqueda" })).toBeNull();
    const caja = screen.getByLabelText("Buscar ejercicio");
    fireEvent.change(caja, { target: { value: "jalon" } });
    expect(screen.getAllByRole("listitem").every((li) => li.classList.contains("tarjeta-ejercicio"))).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Limpiar búsqueda" }));
    expect(caja).toHaveValue("");
  });

  it("TST-F2-025 cada tarjeta trae su link con el nombre del ejercicio", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={() => {}} />);
    const sentadilla = ej("EJ-001");
    expect(screen.getByRole("link", { name: sentadilla.nombre })).toHaveAttribute(
      "href",
      `/biblioteca/${sentadilla.id}`,
    );
  });
});

describe("marca de nivel en la alternativa (REQ-F2-03, D76)", () => {
  // Un propio de piernas que carga el hombro no trae alternativas de ficha: sale la primera de piernas sin carga alta
  // para el hombro en el gimnasio, que en la biblioteca real es de nivel intermedio.
  const propio: EjercicioPropio = {
    id: "propio-piernas",
    nombre: "Sentadilla con chaleco",
    tipo: "fuerza",
    patron: "piernas",
    equipo: "mancuernas",
    modo: "reps",
    paso: 200,
    zonasCargaAlta: ["hombro"],
  };
  const con = (experiencia: string) => ({ ...perfil(["hombro"]), experiencia });

  const abrirEnLista = (experiencia: string) => {
    render(<Biblioteca perfil={con(experiencia)} bloqueados={[]} alCrearPropio={vi.fn()} propios={[propio]} />);
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "chaleco" } });
    const tarjeta = screen.getByText(propio.nombre).closest("li");
    if (tarjeta === null) throw new Error("falta la tarjeta");
    fireEvent.click(within(tarjeta).getByRole("button", { name: /ver alternativa/i }));
    return tarjeta;
  };

  it("TST-F2-028 una principiante ve la alternativa intermedia en la tarjeta, con la marca 'Intermedio' amarilla", () => {
    const tarjeta = abrirEnLista("principiante");
    const parrafo = within(tarjeta).getByText(/^Alternativa:/);
    expect(within(parrafo).getByRole("link").getAttribute("href")).toMatch(/^\/biblioteca\/EJ-/);
    const marca = within(tarjeta).getByText("Intermedio");
    expect(marca).toHaveClass("marca-nivel", "marca-nivel-amarillo");
    // Abajo a la izquierda: es lo último de la tarjeta.
    expect(tarjeta.lastElementChild).toBe(marca);
  });

  it("TST-F2-028 con la alternativa abierta, la marca de nivel queda justo debajo del bloque del aviso y es lo último (DES-F2-02)", () => {
    const tarjeta = abrirEnLista("principiante");
    const aviso = tarjeta.querySelector(".tarjeta-aviso");
    const marca = within(tarjeta).getByText("Intermedio");
    expect(aviso).not.toBeNull();
    expect(aviso?.contains(marca)).toBe(false);
    expect(aviso?.nextElementSibling).toBe(marca);
    expect(tarjeta.lastElementChild).toBe(marca);
  });

  it("TST-F2-029 una intermedia ve la misma alternativa en la tarjeta sin ninguna marca de nivel", () => {
    const tarjeta = abrirEnLista("intermedio");
    expect(within(tarjeta).getByText(/^Alternativa:/)).toBeInTheDocument();
    expect(tarjeta.querySelector(".marca-nivel")).toBeNull();
  });

  it("TST-F2-028 en la ficha, una principiante ve la alternativa intermedia con la marca 'Intermedio' amarilla", () => {
    render(<Ficha ejercicio={propioComoFicha(propio)} perfil={con("principiante")} bloqueados={[]} />);
    fireEvent.click(screen.getByRole("button", { name: /ver alternativa/i }));
    const alt = screen.getByTestId("alternativa");
    expect(within(alt).getByRole("link")).toBeInTheDocument();
    expect(within(alt).getByText("Intermedio")).toHaveClass("marca-nivel", "marca-nivel-amarillo");
  });

  it("TST-F2-029 en la ficha, una intermedia ve la alternativa sin ninguna marca de nivel", () => {
    render(<Ficha ejercicio={propioComoFicha(propio)} perfil={con("intermedio")} bloqueados={[]} />);
    fireEvent.click(screen.getByRole("button", { name: /ver alternativa/i }));
    const alt = screen.getByTestId("alternativa");
    expect(within(alt).getByRole("link")).toBeInTheDocument();
    expect(alt.querySelector(".marca-nivel")).toBeNull();
  });
});

describe("biblioteca sin resultados (REQ-F2-12, DES-D4-19)", () => {
  it("TST-F2-030 sin coincidencias avisa, sugiere y 'Limpiar búsqueda' vuelve a mostrar todo sin texto ni filtros", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    const caja = screen.getByLabelText("Buscar ejercicio");
    const total = screen.getAllByRole("listitem").length;
    // Los filtros de patrón, parte del cuerpo y equipo están plegados (REQ-F2-15): se abren para elegir.
    fireEvent.click(screen.getByRole("button", { name: "Más filtros" }));
    fireEvent.change(screen.getByLabelText("Patrón"), {
      target: { value: screen.getAllByRole("option")[1]?.textContent },
    });
    fireEvent.change(caja, { target: { value: "zzz" } });
    const tarjeta = screen.getByRole("status");
    expect(
      within(tarjeta).getByRole("heading", { name: "No encontramos ejercicios con esa búsqueda" }),
    ).toBeInTheDocument();
    expect(within(tarjeta).getByText("Probá con otra palabra o sacá un filtro")).toBeInTheDocument();
    expect(within(tarjeta).getByRole("button", { name: "Crear un ejercicio propio" })).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Limpiar búsqueda" }));
    expect(caja).toHaveValue("");
    expect(screen.getByLabelText("Patrón")).toHaveValue("");
    expect(screen.getAllByRole("listitem")).toHaveLength(total);
    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
  });

  it("TST-F2-030 con solo filtros dice 'No hay ejercicios con esos filtros'", () => {
    const solo: Ejercicio[] = [ej("EJ-001")];
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} biblioteca={solo} />);
    fireEvent.click(screen.getByRole("radio", { name: "Postura" }));
    const tarjeta = screen.getByRole("status");
    expect(within(tarjeta).getByRole("heading", { name: "No hay ejercicios con esos filtros" })).toBeInTheDocument();
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Limpiar búsqueda" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("radio", { name: "Todos" })).toBeChecked();
  });

  it("TST-F2-031 sin ningún ejercicio dice 'Todavía no hay ejercicios cargados', sin 'Limpiar búsqueda' y con crear uno propio", () => {
    const alCrear = vi.fn();
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={alCrear} biblioteca={[]} />);
    const tarjeta = screen.getByRole("status");
    expect(within(tarjeta).getByRole("heading", { name: "Todavía no hay ejercicios cargados" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpiar búsqueda" })).toBeNull();
    expect(screen.queryByText("Probá con otra palabra o sacá un filtro")).toBeNull();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    fireEvent.click(within(tarjeta).getByRole("button", { name: "Crear un ejercicio propio" }));
    expect(alCrear).toHaveBeenCalledTimes(1);
  });
});

describe("filtros plegados (REQ-F2-15, DES-F2-05)", () => {
  const abrir = () => render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
  const elegir = (etiqueta: string) => {
    const lista = screen.getByLabelText(etiqueta) as HTMLSelectElement;
    const valor = lista.options[1]?.value ?? "";
    fireEvent.change(lista, { target: { value: valor } });
    return valor;
  };

  it("TST-F2-038 arranca con la búsqueda, el tipo y 'Más filtros'; al tocarlo aparecen los tres filtros y cuenta los activos", () => {
    abrir();
    expect(screen.getByRole("searchbox", { name: /buscar/i })).toBeVisible();
    expect(screen.getByRole("radio", { name: /Fuerza/ })).toBeInTheDocument();
    const boton = screen.getByRole("button", { name: "Más filtros" });
    expect(boton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryAllByRole("combobox")).toHaveLength(0);
    for (const e of ["Patrón", "Parte del cuerpo", "Equipo"]) expect(screen.getByLabelText(e)).not.toBeVisible();
    fireEvent.click(boton);
    expect(boton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("combobox")).toHaveLength(3);
    expect(document.getElementById(boton.getAttribute("aria-controls") ?? "")).toContainElement(
      screen.getByLabelText("Patrón"),
    );
    const total = screen.getAllByRole("listitem").length;
    elegir("Patrón");
    expect(boton).toHaveTextContent("Más filtros (1)");
    expect(screen.getAllByRole("listitem").length).toBeLessThan(total);
  });

  it("TST-F2-039 plegar no pierde lo elegido, el botón dice cuántos hay y limpiar lo deja sin número", () => {
    abrir();
    const boton = screen.getByRole("button", { name: "Más filtros" });
    fireEvent.click(boton);
    const patron = elegir("Patrón");
    const equipo = elegir("Equipo");
    const filtrados = screen.queryAllByRole("listitem").length;
    fireEvent.click(boton);
    expect(boton).toHaveAttribute("aria-expanded", "false");
    expect(boton).toHaveTextContent("Más filtros (2)");
    expect(screen.queryAllByRole("combobox")).toHaveLength(0);
    expect(screen.queryAllByRole("listitem")).toHaveLength(filtrados);
    expect(screen.getByLabelText("Patrón")).toHaveValue(patron);
    expect(screen.getByLabelText("Equipo")).toHaveValue(equipo);
    // El tipo está a la vista y no cuenta.
    fireEvent.click(screen.getByRole("radio", { name: /Fuerza/ }));
    expect(boton).toHaveTextContent("Más filtros (2)");
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "zzz" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Limpiar búsqueda" })[0] as HTMLElement);
    expect(boton).toHaveTextContent(/^Más filtros$/);
    expect(filtrosActivos({})).toBe(0);
    expect(filtrosActivos({ tipo: "fuerza" })).toBe(0);
    expect(filtrosActivos({ patron: "empuje", parte: "cadera", tipo: "fuerza" })).toBe(2);
    expect(filtrosActivos({ patron: "empuje", parte: "cadera", equipo: "barra" })).toBe(3);
  });
});

describe("cuenta de resultados (REQ-F2-16, DES-F2-06)", () => {
  const abrir = (biblioteca?: readonly Ejercicio[]) =>
    render(
      <Biblioteca
        perfil={perfil()}
        bloqueados={[]}
        alCrearPropio={vi.fn()}
        {...(biblioteca === undefined ? {} : { biblioteca })}
      />,
    );
  const total = BIBLIOTECA.length;
  const posturas = BIBLIOTECA.filter((e) => e.tipo === "postura").length;
  const unico = BIBLIOTECA.find(
    (e) => BIBLIOTECA.filter((x) => normalizar(x.nombre).includes(normalizar(e.nombre))).length === 1,
  );

  it("TST-F2-042 sin filtros dice el total en el renglón de 'Más filtros' y no hay 'Limpiar'", () => {
    abrir();
    const cuenta = screen.getByRole("status");
    expect(cuenta).toHaveTextContent(`${total} ejercicios`);
    expect(cuenta.textContent).toBe(`${total} ejercicios`);
    expect(screen.queryByRole("button", { name: "Limpiar" })).toBeNull();
    const barra = screen.getByRole("button", { name: "Más filtros" }).closest(".biblioteca-barra");
    expect(barra).not.toBeNull();
    expect(barra).toContainElement(cuenta);
    expect(
      document
        .getElementById(screen.getByRole("button", { name: "Más filtros" }).getAttribute("aria-controls") ?? "")
        ?.closest(".biblioteca-barra"),
    ).toBeNull();
  });

  it("TST-F2-042 al elegir Postura dice 'n de total' y el lector escucha 'ejercicios'", () => {
    abrir();
    fireEvent.click(screen.getByRole("radio", { name: "Postura" }));
    const cuenta = screen.getByRole("status");
    expect(cuenta).toHaveAttribute("aria-live", "polite");
    expect(cuenta.textContent).toBe(`${posturas} de ${total} ejercicios`);
    expect(cuenta.querySelector(".solo-lector")).toHaveTextContent("ejercicios");
    expect(screen.getByRole("button", { name: "Limpiar" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(posturas);
  });

  it("TST-F2-043 'Limpiar' vacía el texto y los filtros, la cuenta vuelve al total y el botón desaparece", () => {
    abrir();
    const caja = screen.getByRole("searchbox", { name: /buscar/i });
    fireEvent.click(screen.getByRole("button", { name: "Más filtros" }));
    const equipo = screen.getByLabelText("Equipo") as HTMLSelectElement;
    fireEvent.change(equipo, { target: { value: equipo.options[1]?.value ?? "" } });
    fireEvent.change(caja, { target: { value: "a" } });
    fireEvent.click(screen.getByRole("radio", { name: "Fuerza" }));
    expect(screen.getByRole("button", { name: /^Más filtros \(1\)/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(caja).toHaveValue("");
    expect(screen.getByLabelText("Equipo")).toHaveValue("");
    expect(screen.getByRole("radio", { name: "Todos" })).toBeChecked();
    expect(screen.getByRole("button", { name: /^Más filtros/ })).toHaveTextContent(/^Más filtros$/);
    expect(screen.getByRole("status").textContent).toBe(`${total} ejercicios`);
    expect(screen.queryByRole("button", { name: "Limpiar" })).toBeNull();
  });

  it("TST-F2-043 solo texto con espacios no cuenta como filtro y un filtro de tipo sí", () => {
    abrir();
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "   " } });
    expect(screen.queryByRole("button", { name: "Limpiar" })).toBeNull();
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "" } });
    fireEvent.click(screen.getByRole("radio", { name: "Movilidad" }));
    expect(screen.getByRole("button", { name: "Limpiar" })).toBeInTheDocument();
  });

  it("TST-F2-043 sin resultados no hay cuenta ni 'Limpiar': queda solo el aviso", () => {
    abrir();
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "zzz" } });
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "No encontramos ejercicios con esa búsqueda" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpiar" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Limpiar búsqueda" })).toHaveLength(2);
  });

  it("TST-F2-043 con un solo resultado dice '1 de total ejercicios'", () => {
    abrir();
    expect(unico).toBeDefined();
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: unico?.nombre ?? "" } });
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("status").textContent).toBe(`1 de ${total} ejercicios`);
  });

  it("TST-F2-042 con un solo ejercicio en la biblioteca dice '1 ejercicio' en singular", () => {
    abrir([ej("EJ-001")]);
    expect(screen.getByRole("status").textContent).toBe("1 ejercicio");
    expect(screen.queryByRole("button", { name: "Limpiar" })).toBeNull();
  });
});

describe("notas de condiciones en la ficha (REQ-F1-18, DES-F1-06)", () => {
  const hiper = CONDICIONES.find((c) => c.id === "hiperlaxitud");
  const movilidad = BIBLIOTECA.find((e) => e.tipo === "movilidad") as Ejercicio;
  const fuerza = BIBLIOTECA.find((e) => e.tipo === "fuerza") as Ejercicio;
  const postura = BIBLIOTECA.find((e) => e.tipo === "postura") as Ejercicio;
  const notas = [hiper?.notas.movilidad ?? "", hiper?.notas.fuerza ?? ""];

  it("TST-F1-062 con hiperlaxitud: la ficha de movilidad muestra la nota de movilidad y la de fuerza la de fuerza, como texto informativo", () => {
    const { unmount } = render(
      <Ficha ejercicio={movilidad} perfil={perfil()} bloqueados={[]} condiciones={["hiperlaxitud"]} />,
    );
    const nota = screen.getByText(notas[0] as string);
    expect(nota.closest("[role='alert']")).toBeNull();
    expect(nota).not.toHaveAttribute("role");
    expect(screen.queryByText(notas[1] as string)).toBeNull();
    unmount();
    render(<Ficha ejercicio={fuerza} perfil={perfil()} bloqueados={[]} condiciones={["hiperlaxitud"]} />);
    expect(screen.getByText(notas[1] as string)).toBeInTheDocument();
    expect(screen.queryByText(notas[0] as string)).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-064 con 'Ninguna' (o sin responder) ninguna ficha muestra una nota de condiciones; la de postura tampoco con hiperlaxitud", () => {
    for (const [e, condiciones] of [
      [movilidad, ["ninguna"]],
      [fuerza, ["ninguna"]],
      [movilidad, []],
      [postura, ["hiperlaxitud"]],
    ] as const) {
      const { unmount } = render(<Ficha ejercicio={e} perfil={perfil()} bloqueados={[]} condiciones={condiciones} />);
      for (const n of notas) expect(screen.queryByText(n), `${e.id} ${condiciones.join()}`).toBeNull();
      unmount();
    }
  });

  it("TST-F1-065 la hiperlaxitud no cambia la alternativa que propone la ficha", () => {
    const e = ej("EJ-032");
    const alternativa = (condiciones: string[]) => {
      const { unmount } = render(
        <Ficha ejercicio={e} perfil={perfil(["hombro"])} bloqueados={[]} condiciones={condiciones} />,
      );
      fireEvent.click(screen.getByRole("button", { name: /ver alternativa/i }));
      const texto = screen.getByTestId("alternativa").textContent;
      unmount();
      return texto;
    };
    expect(alternativa(["hiperlaxitud"])).toBe(alternativa(["ninguna"]));
  });
});

describe("filtros sin nombres repetidos ni opciones vacías (REQ-F2-04, DES-F2-03)", () => {
  const TIPOS = ["fuerza", "movilidad", "postura"] as const;
  const sinTilde = (l: readonly string[]) => l.map(normalizar);
  const abrir = () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} biblioteca={BIBLIOTECA} />);
    fireEvent.click(screen.getByRole("button", { name: "Más filtros" }));
  };

  it("TST-F2-048 ningún nombre se repite entre patrón, parte del cuerpo, equipo y tipos; el patrón es solo de fuerza", () => {
    const o = opcionesDeFiltros(indice, {});
    const todos = [...sinTilde(o.patron), ...sinTilde(o.parte), ...sinTilde(o.equipo), ...TIPOS.map(normalizar)];
    expect(new Set(todos).size).toBe(todos.length);
    expect(o.patron).toEqual(["acondicionamiento", "bisagra de cadera", "core", "empuje", "piernas", "tirón"]);
    const hombros = buscar(indice, "", { parte: "hombros" });
    const tipos = new Set(hombros.map((e) => e.tipo));
    expect(tipos.has("fuerza") && tipos.has("movilidad")).toBe(true);
  });

  it("TST-F2-048 en pantalla, 'Hombros' en parte del cuerpo muestra ejercicios de fuerza y de movilidad", () => {
    abrir();
    const parte = screen.getByLabelText("Parte del cuerpo") as HTMLSelectElement;
    expect([...parte.options].map((x) => x.textContent)).toContain("Hombros");
    expect(within(screen.getByLabelText("Patrón")).queryByRole("option", { name: "Hombros" })).toBeNull();
    fireEvent.change(parte, { target: { value: "hombros" } });
    const textos = screen.getAllByRole("listitem").map((li) => li.textContent ?? "");
    expect(textos.some((t) => t.includes("Fuerza · "))).toBe(true);
    expect(textos.some((t) => t.includes("Movilidad · "))).toBe(true);
  });

  it("TST-F2-049 ninguna opción ofrecida deja la lista vacía, sola ni de a pares, con cada tipo", () => {
    const claves = ["patron", "parte", "equipo"] as const;
    for (const tipo of ["", ...TIPOS]) {
      const base = tipo === "" ? {} : { tipo };
      const o = opcionesDeFiltros(indice, base);
      for (const clave of claves) {
        for (const valor of o[clave]) {
          const elegido = { ...base, [clave]: valor };
          expect(buscar(indice, "", elegido).length, `${tipo} ${clave}=${valor}`).toBeGreaterThan(0);
          const otras = opcionesDeFiltros(indice, elegido);
          for (const otra of claves.filter((c) => c !== clave))
            for (const v of otras[otra])
              expect(
                buscar(indice, "", { ...elegido, [otra]: v }).length,
                `${tipo} ${clave}=${valor} ${otra}=${v}`,
              ).toBeGreaterThan(0);
        }
      }
    }
  });

  it("TST-F2-049 con tipo Movilidad no hay filtro de patrón en pantalla", () => {
    abrir();
    expect(screen.getByLabelText("Patrón")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Movilidad" }));
    expect(screen.queryByLabelText("Patrón")).toBeNull();
    expect(screen.getByLabelText("Parte del cuerpo")).toBeInTheDocument();
  });

  it("TST-F2-049 con un patrón elegido, al tocar 'Movilidad' el patrón se quita y la lista sigue con ejercicios", () => {
    abrir();
    fireEvent.change(screen.getByLabelText("Patrón"), { target: { value: "empuje" } });
    expect(screen.getByRole("button", { name: /^Más filtros/ })).toHaveTextContent("Más filtros (1)");
    fireEvent.click(screen.getByRole("radio", { name: "Movilidad" }));
    expect(screen.getByRole("button", { name: /^Más filtros/ })).toHaveTextContent(/^Más filtros$/);
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
  });

  it("TST-F2-049 ajustarFiltros quita en orden patrón, parte y equipo, nunca el tipo, y no toca lo que ya tiene resultados", () => {
    const ok = { tipo: "fuerza", patron: "empuje" };
    expect(ajustarFiltros(indice, ok)).toEqual(ok);
    const r = ajustarFiltros(indice, { tipo: "movilidad", patron: "empuje", parte: "cadera" });
    expect(r).toEqual({ tipo: "movilidad", parte: "cadera" });
    expect(buscar(indice, "", r).length).toBeGreaterThan(0);
    expect(ajustarFiltros(crearIndice([]), { tipo: "postura", patron: "x" })).toEqual({ tipo: "postura" });
  });
});

describe("la búsqueda vuelve con la lista (REQ-F2-17, DES-F2-07)", () => {
  const montar = () => render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
  const cuenta = () => screen.getByRole("status").textContent;
  const nombres = () => screen.getAllByRole("link").map((l) => l.textContent);

  it("TST-F2-050 al desmontar y volver a montar la Biblioteca (ir a una ficha y volver) conserva texto, tipo, filtro y panel", () => {
    montar();
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "press" } });
    fireEvent.click(screen.getByRole("radio", { name: /Fuerza/ }));
    fireEvent.click(screen.getByRole("button", { name: "Más filtros" }));
    fireEvent.change(screen.getByLabelText("Parte del cuerpo"), { target: { value: "hombros" } });
    const antes = { cuenta: cuenta(), nombres: nombres() };
    expect(antes.nombres.length).toBeGreaterThan(0);
    // La persona abre una ficha (la Biblioteca se desmonta) y vuelve con "Volver" (se monta de nuevo).
    cleanup();
    montar();
    expect(screen.getByRole("searchbox", { name: /buscar/i })).toHaveValue("press");
    expect(screen.getByRole("radio", { name: /Fuerza/ })).toBeChecked();
    expect(screen.getByLabelText("Parte del cuerpo")).toHaveValue("hombros");
    expect(screen.getByRole("button", { name: "Más filtros (1)" })).toHaveAttribute("aria-expanded", "true");
    expect(cuenta()).toBe(antes.cuenta);
    expect(nombres()).toEqual(antes.nombres);
  });

  it("TST-F2-050 con el panel de filtros cerrado vuelve cerrado", () => {
    montar();
    fireEvent.click(screen.getByRole("radio", { name: /Movilidad/ }));
    cleanup();
    montar();
    expect(screen.getByRole("radio", { name: /Movilidad/ })).toBeChecked();
    expect(screen.getByRole("button", { name: "Más filtros" })).toHaveAttribute("aria-expanded", "false");
  });

  it("TST-F2-050 un filtro guardado que ya no tiene resultados (un ejercicio propio borrado) se ajusta al montar", () => {
    escribirBusqueda({ filtros: { tipo: "fuerza", patron: "patron-que-ya-no-existe" } });
    montar();
    expect(screen.getByRole("radio", { name: /Fuerza/ })).toBeChecked();
    expect(screen.queryByText("No hay ejercicios con esos filtros")).toBeNull();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
  });

  it("TST-F2-051 después de borrar la búsqueda desde el módulo, la Biblioteca arranca limpia y la cuenta dice el total", () => {
    montar();
    const total = cuenta();
    fireEvent.click(screen.getByRole("radio", { name: /Movilidad/ }));
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "cadera" } });
    cleanup();
    borrarBusqueda();
    montar();
    expect(screen.getByRole("searchbox", { name: /buscar/i })).toHaveValue("");
    expect(screen.getByRole("radio", { name: /Todos/ })).toBeChecked();
    expect(screen.queryByRole("button", { name: "Limpiar" })).toBeNull();
    expect(cuenta()).toBe(total);
  });

  it("TST-F2-051 con la Biblioteca a la vista y filtrada, borrar la búsqueda la vacía de filtros en el momento", () => {
    montar();
    const total = cuenta();
    fireEvent.click(screen.getByRole("radio", { name: /Movilidad/ }));
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "cadera" } });
    fireEvent.click(screen.getByRole("button", { name: "Más filtros" }));
    expect(cuenta()).not.toBe(total);
    act(() => {
      borrarBusqueda();
    });
    expect(screen.getByRole("searchbox", { name: /buscar/i })).toHaveValue("");
    expect(screen.getByRole("radio", { name: /Todos/ })).toBeChecked();
    expect(screen.getByRole("button", { name: "Más filtros" })).toHaveAttribute("aria-expanded", "false");
    expect(cuenta()).toBe(total);
  });

  it("TST-F2-050 'Limpiar' y 'Limpiar búsqueda' siguen vaciando la búsqueda guardada", () => {
    montar();
    fireEvent.click(screen.getByRole("radio", { name: /Postura/ }));
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    cleanup();
    montar();
    expect(screen.getByRole("radio", { name: /Todos/ })).toBeChecked();
    fireEvent.change(screen.getByRole("searchbox", { name: /buscar/i }), { target: { value: "zzz" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Limpiar búsqueda" })[0] as HTMLElement);
    cleanup();
    montar();
    expect(screen.getByRole("searchbox", { name: /buscar/i })).toHaveValue("");
  });
});

describe("la imagen de la tarjeta (REQ-F2-11, DES-F2-09)", () => {
  it("TST-F2-071 cada tarjeta tiene un solo enlace, el de su ficha, y la imagen es aria-hidden sin nada enfocable", () => {
    render(<Biblioteca perfil={perfil()} bloqueados={[]} alCrearPropio={vi.fn()} />);
    const tarjetas = Array.from(document.querySelectorAll<HTMLElement>("li.tarjeta-ejercicio"));
    expect(tarjetas.length).toBeGreaterThan(0);
    for (const tarjeta of tarjetas) {
      const enlaces = Array.from(tarjeta.querySelectorAll<HTMLAnchorElement>("a[href]"));
      expect(enlaces).toHaveLength(1);
      expect(enlaces[0]?.getAttribute("href")).toMatch(/\/biblioteca\/[^/]+$/);
      expect(enlaces[0]).toHaveClass("tarjeta-nombre");
      // La imagen (o su lugar mientras carga) siempre está: el control no puede pasar sin mirar ninguna.
      const imagenes = Array.from(tarjeta.querySelectorAll(".tarjeta-imagen"));
      expect(imagenes).toHaveLength(1);
      for (const imagen of imagenes) {
        expect(imagen).toHaveAttribute("aria-hidden", "true");
        expect(imagen.querySelector("a, button, input, select, textarea, [tabindex]")).toBeNull();
      }
    }
  });
});
