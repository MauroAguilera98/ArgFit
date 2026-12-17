// REQ-F7-15 · TST-F7-044 · TST-F7-045 · TASK-D4-41 · TASK-D4-58 · TASK-D4-63 · TASK-D4-79
// REQ-F4-24 · TST-F4-088 · TST-F7-043 · TASK-F4-14
// REQ-F7-10 · TST-F7-039 · TST-F7-040 · TST-F7-027 · TASK-F7-03 · TASK-F7-08 · DES-D4-15
// REQ-F7-07 · TST-F7-041 · TST-F7-042 · TASK-F7-04
// REQ-F7-14 · TST-F7-035 · TST-F7-036 · TST-F7-037 · TST-F7-038 · TASK-F7-02
// REQ-F7-11 · REQ-F7-12 · TST-F7-028 · TST-F7-029 · TST-F7-030 · TST-F7-031 · TASK-F7-01 · TASK-D4-22 · TASK-D4-57
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { puntajeDeTest, resistencia } from "../../domain/atributos";
import { festejoPendiente, fusionarMarca, type HechosPersonaje, marcaDe, personajeDe } from "../../domain/personaje";
import { factorSexo } from "../../domain/progresion/inicial";
import { sumarDias } from "../../domain/tiempo";
import type { Atributo, DiaLogico, Plan, PuntajeMedido, Serie, Sesion, TestFisico } from "../../domain/tipos";
import { nivelDe } from "../../domain/xp";
import css from "../../ui/tema.css?raw";
import { Festejo } from "./Festejo";
import { DE_DONDE, PARA_MEDIR, TEXTO_NUMERO_Y_RANGO } from "./origenAtributos";
import { Personaje } from "./Personaje";
import { personajeVisto } from "./personajeVisto";

afterEach(cleanup);

const local = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h).getTime();
const HOY = local(2026, 12, 2);
const plan: Plan = { id: "p", desde: local(2025, 1, 1), versionRutinaId: "v", diasSemana: [1, 3, 5], movimientos: [] };

/** Un año de datos: 3 sesiones por semana con 5 series cada una, un puntaje por semana y atributo. */
function unAnio(): HechosPersonaje {
  const sesiones: Sesion[] = [];
  const series: Serie[] = [];
  const puntajes: PuntajeMedido[] = [];
  const atributos: Atributo[] = ["fuerza", "movilidad", "postura", "resistencia", "disciplina"];
  for (let semana = 0; semana < 52; semana++) {
    const lunes = sumarDias("2025-12-01", 7 * semana);
    for (const d of [0, 2, 4]) {
      const dia = sumarDias(lunes, d);
      const id = `s-${dia}`;
      sesiones.push({
        id,
        tipo: "fuerza",
        diaLogico: dia,
        inicio: local(2025, 12, 1) + (semana * 7 + d) * 86_400_000,
        fin: local(2025, 12, 1) + (semana * 7 + d) * 86_400_000 + 1,
        creadaEn: 1,
        estado: "completa",
        versionRutinaId: null,
        diaDeRutina: null,
        fotoPlan: [{ ejercicioId: "EJ-001", series: 5, repsMin: 5, repsMax: 8 }],
        marcasHecho: [],
        chequeoZonas: [],
        cerradaSola: false,
        cargadaDespues: false,
      });
      for (let n = 1; n <= 5; n++) {
        series.push({
          id: `${id}:0:EJ-001:${n}`,
          sesionId: id,
          ejercicioId: "EJ-001",
          diaLogico: dia,
          carga: 5000,
          cargaIngresada: 50,
          unidad: "kg",
          reps: 5,
          segundos: null,
          rir: 2,
          calentamiento: false,
          dolor: 0,
          punzante: false,
          zonaDolor: null,
          confirmadaEn: 1,
        });
      }
    }
    for (const atributo of atributos) {
      puntajes.push({
        id: `${atributo}:${lunes}`,
        atributo,
        diaLogico: lunes,
        fecha: local(2025, 12, 1),
        puntaje: Math.min(100, 30 + semana),
        datos: { medidas: semana },
      });
    }
  }
  return { sesiones, series, misiones: [], planes: [plan], pausas: [], maxAhora: 0, puntajes };
}

describe("pantalla de personaje (REQ-F7-11)", () => {
  it("TST-F7-028 con 1 año de datos se calcula y se muestra en menos de 1 s con nivel, XP y 5 atributos", () => {
    const h = unAnio();
    const t0 = performance.now();
    const p = personajeDe(h, HOY);
    render(<Personaje personaje={p} />);
    expect(performance.now() - t0).toBeLessThan(1000);
    expect(screen.getByRole("heading", { level: 2, name: `Nivel ${p.nivel}` })).toBeInTheDocument();
    expect(p.xp).toBeGreaterThan(0);
    expect(p.atributos).toHaveLength(5);
    expect(p.xpEnNivel + p.xpParaSiguiente).toBeGreaterThan(0);
  });

  it("TST-F7-029 cada atributo se lee con nombre, puntaje y rango en texto, sin depender del color", () => {
    const p = personajeDe(unAnio(), HOY);
    render(<Personaje personaje={p} />);
    const items = within(
      screen.getByRole("heading", { name: "Atributos" }).closest("section") as HTMLElement,
    ).getAllByRole("listitem");
    for (const a of p.atributos) {
      const fila = items.find((li) => li.textContent?.startsWith(a.nombre));
      expect(fila).toBeDefined();
      if (a.puntaje !== null) expect(fila).toHaveTextContent(new RegExp(`${a.puntaje} de 100, rango ${a.rango}`));
    }
  });

  it("TST-F7-029 un atributo sin medir dice 'sin medir' y no un cero", () => {
    const p = personajeDe({ ...unAnio(), puntajes: [] }, HOY);
    render(<Personaje personaje={p} />);
    // El radar (REQ-F7-15) también lo dice en su dibujo: acá se cuenta la lista en texto.
    expect(screen.getAllByText(/sin medir/, { selector: "li" }).length).toBe(5);
  });
});

describe("de dónde sale cada número (REQ-F7-10)", () => {
  const conFuerza55 = (): HechosPersonaje => ({
    ...unAnio(),
    puntajes: [
      { id: "fuerza:2026-11-30", atributo: "fuerza", diaLogico: "2026-11-30", fecha: HOY, puntaje: 55, datos: {} },
    ],
  });

  it("TST-F7-043 la pista única de los atributos usa el mismo desplegable que la explicación del RIR", () => {
    const p = personajeDe(conFuerza55(), HOY);
    render(<Personaje personaje={p} />);
    expect(p.atributos).toHaveLength(5);
    expect(screen.getByText("¿De dónde salen tus atributos?")).toHaveClass("desplegable");
    expect(css).toMatch(/summary\.desplegable\s*\{[^}]*min-height:\s*44px/);
  });

  it("TST-F4-088 Mi perfil ofrece 'Tus tests' como tarjeta-botón que lleva a /evaluacion", () => {
    render(<Personaje personaje={personajeDe(conFuerza55(), HOY)} />);
    const a = screen.getByRole("link", { name: "Tus tests" });
    expect(a).toHaveTextContent("Medí tu movilidad, postura, resistencia y fuerza.");
    expect(screen.queryByText("Test de movilidad y postura")).toBeNull();
    expect(a).toHaveAttribute("href", "/evaluacion");
    expect(a).toHaveClass("atajo");
  });

  it("TST-F4-088 ver el personaje marca que ya se vio (para que 'Seguir' no lo ofrezca de nuevo)", () => {
    localStorage.clear();
    expect(personajeVisto()).toBe(false);
    render(<Personaje personaje={personajeDe(conFuerza55(), HOY)} />);
    expect(personajeVisto()).toBe(true);
  });

  it("TST-F7-039 una sola pista '¿De dónde salen tus atributos?' debajo de los cinco y el nivel ofrece '¿De dónde sale tu XP?'", () => {
    const p = personajeDe(conFuerza55(), HOY);
    render(<Personaje personaje={p} />);
    expect(p.atributos.map((a) => a.nombre)).toEqual(["Fuerza", "Movilidad", "Postura", "Resistencia", "Disciplina"]);
    expect(screen.queryByText(/¿De dónde sale medir/)).toBeNull();
    const pista = screen.getByText("¿De dónde salen tus atributos?");
    expect(pista.tagName).toBe("SUMMARY");
    expect(pista).toHaveClass("pista");
    expect(document.querySelectorAll("details > summary.pista")).toHaveLength(2);
    const lista = screen.getByText("Fuerza", { selector: "strong" }).closest("ul") as HTMLElement;
    expect(lista.compareDocumentPosition(pista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const nivel = screen.getByText("¿De dónde sale tu XP?");
    expect(nivel.tagName).toBe("SUMMARY");
    expect(nivel).toHaveClass("pista");
    expect(screen.queryByText(/^De dónde sale/)).toBeNull();
  });

  it("TST-F7-039 al tocar la pista se ve, de cada uno de los cinco atributos, su nombre, de dónde sale en palabras y lo que cuenta ahora", () => {
    const base = conFuerza55();
    const datos = { pesoCorporal: 75, ejercicios: 2 };
    const p = personajeDe({ ...base, puntajes: base.puntajes.map((f) => ({ ...f, datos })) }, HOY);
    render(<Personaje personaje={p} />);
    const pista = screen.getByText("¿De dónde salen tus atributos?");
    const detalle = pista.closest("details") as HTMLDetailsElement;
    expect(detalle.open).toBe(false);
    fireEvent.click(pista);
    expect(detalle.open).toBe(true);
    // TASK-F7-08: los nombres son subtítulos de una lista de términos, en el orden de la lista de arriba.
    const terminos = detalle.querySelector("dl.terminos") as HTMLElement;
    const nombres = Array.from(terminos.querySelectorAll("dt.termino")).map((d) => d.textContent);
    expect(nombres).toEqual(p.atributos.map((a) => a.nombre));
    for (const a of p.atributos) {
      const bloque = within(terminos).getByText(a.nombre, { selector: "dt" }).parentElement as HTMLElement;
      expect(bloque).toHaveTextContent(DE_DONDE[a.atributo]);
    }
    const fuerza = within(terminos).getByText("Fuerza", { selector: "dt" }).parentElement as HTMLElement;
    expect(fuerza).toHaveTextContent("Ahora cuentan 2 de esos 8 ejercicios.");
    const movilidad = within(terminos).getByText("Movilidad", { selector: "dt" }).parentElement as HTMLElement;
    expect(movilidad).toHaveTextContent(PARA_MEDIR.movilidad);
    // Qué es el número y qué es el rango, una sola vez arriba; sin la regla técnica ni nombres de variables.
    expect(within(detalle).getAllByText(TEXTO_NUMERO_Y_RANGO)).toHaveLength(1);
    expect(detalle).not.toHaveTextContent(/revalidación|pesoCorporal|ejercicios: |tests: |Σ|÷|×/);
    for (const [k, v] of p.atributos.flatMap((a) => a.datos)) expect(detalle).not.toHaveTextContent(`${k}: ${v}`);
    // El nivel ya está en el título; el pie de la barra no lo repite.
    expect(screen.getAllByText(`Nivel ${p.nivel}`)).toHaveLength(1);
    fireEvent.click(screen.getByText("¿De dónde sale tu XP?"));
    for (const t of p.explicacion) expect(screen.getByText(t)).toBeVisible();
  });

  it("TST-F7-040 las pistas no son un texto aparte para el lector: su nombre es el mismo texto, sin etiqueta ni ocultas", () => {
    render(<Personaje personaje={personajeDe(conFuerza55(), HOY)} />);
    const pistas = Array.from(document.querySelectorAll("summary.pista"));
    expect(pistas).toHaveLength(2);
    for (const pista of pistas) {
      expect(pista.getAttribute("aria-label")).toBeNull();
      expect(pista.closest("[aria-hidden='true']")).toBeNull();
      expect(pista.textContent).toMatch(/^¿De dónde (salen tus atributos|sale tu XP)\?$/);
    }
  });

  it("TST-F7-040 la hoja da a .pista el gris tenue y 44 px de alto (el contraste de ese gris está en tema-contraste.test.ts)", () => {
    const regla = css.match(/summary\.pista\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(regla).toMatch(/color:\s*var\(--texto-tenue\)/);
    expect(regla).toMatch(/min-height:\s*44px/);
  });
});

describe("rango de Fuerza por percentil (REQ-F7-14)", () => {
  const conPuntajes = (fuerza: number, movilidad?: number): HechosPersonaje => ({
    ...unAnio(),
    puntajes: [
      { id: "fuerza:2026-11-30", atributo: "fuerza", diaLogico: "2026-11-30", fecha: HOY, puntaje: fuerza, datos: {} },
      ...(movilidad === undefined
        ? []
        : [
            {
              id: "movilidad:2026-11-30",
              atributo: "movilidad" as const,
              diaLogico: "2026-11-30" as DiaLogico,
              fecha: HOY,
              puntaje: movilidad,
              datos: {},
            },
          ]),
    ],
  });
  const fila = (nombre: string) =>
    within(screen.getByRole("heading", { name: "Atributos" }).closest("section") as HTMLElement)
      .getAllByRole("listitem")
      .find((li) => li.textContent?.startsWith(nombre)) as HTMLElement;

  it("TST-F7-035 con Fuerza 66 se ve el rango B, alrededor del 50 % y el aviso de datos autoinformados", () => {
    const p = personajeDe(conPuntajes(66), HOY);
    expect(p.atributos[0]?.percentil).toBe(50);
    render(<Personaje personaje={p} />);
    expect(fila("Fuerza")).toHaveTextContent(/66 de 100, rango B/);
    // TASK-D4-58: el rango del renglón lleva la insignia con su color (clases del tema).
    expect(fila("Fuerza").querySelector(".rango.rango-b")).not.toBeNull();
    expect(fila("Fuerza")).toHaveTextContent(/Alrededor del 50 % de quienes registran sus levantamientos\./);
    expect(fila("Fuerza")).toHaveTextContent(
      /autoinformados de una comunidad que entrena más que la población general/,
    );
    expect(fila("Fuerza")).toHaveTextContent(/no es un diagnóstico/);
  });

  it("TST-F7-036 con Fuerza 99 el rango es A y no S; con 100 es S", () => {
    expect(personajeDe(conPuntajes(99), HOY).atributos[0]?.rango).toBe("A");
    expect(personajeDe(conPuntajes(100), HOY).atributos[0]?.rango).toBe("S");
  });

  it("TST-F7-037 con 90, Movilidad es S sin frase de percentil y Fuerza es A con ella", () => {
    const p = personajeDe(conPuntajes(90, 90), HOY);
    expect(p.atributos.map((a) => [a.atributo, a.rango, a.percentil])).toContainEqual(["movilidad", "S", null]);
    expect(p.atributos[0]?.rango).toBe("A");
    render(<Personaje personaje={p} />);
    expect(fila("Movilidad")).toHaveTextContent(/rango S/);
    expect(fila("Movilidad")).not.toHaveTextContent(/Alrededor del/);
    expect(fila("Fuerza")).toHaveTextContent(/rango A/);
    expect(fila("Fuerza")).toHaveTextContent(/Alrededor del/);
    expect(p.atributos.filter((a) => a.percentil !== null).map((a) => a.atributo)).toEqual(["fuerza"]);
  });

  it("TST-F7-037 Fuerza sin medir no muestra ninguna frase de percentil", () => {
    const p = personajeDe({ ...unAnio(), puntajes: [] }, HOY);
    expect(p.atributos.every((a) => a.percentil === null)).toBe(true);
  });

  it("TST-F7-038 un puntaje guardado de antes se recalcula con PAR-74 y la carga inicial sigue con PAR-49", () => {
    // Antes del cambio, 66 mostraba rango B con PAR-21 y 80 también; ahora se recalcula desde el puntaje guardado.
    expect(personajeDe(conPuntajes(80), HOY).atributos[0]?.rango).toBe("B");
    expect(personajeDe(conPuntajes(85), HOY).atributos[0]?.rango).toBe("A");
    expect(factorSexo("mujer")).toBe(700);
    expect(factorSexo("hombre")).toBe(1000);
    expect(factorSexo("")).toBe(850);
  });
});

describe("festejo (REQ-F7-12)", () => {
  it("TST-F7-030 con 3.550 XP, al terminar la sesión sube al nivel 10 y el aviso se cierra con 1 toque", () => {
    expect(nivelDe(3550).nivel).toBe(9);
    expect(nivelDe(3650).nivel).toBe(10);
    const antes = { nivel: nivelDe(3550).nivel, rangos: {} };
    const festejo = festejoPendiente({ nivel: nivelDe(3650).nivel, rangos: {} }, antes);
    const cerrar = vi.fn();
    render(<Festejo festejo={festejo} enCurso={false} alCerrar={cerrar} />);
    expect(screen.getByText(/nivel 10/)).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(cerrar).toHaveBeenCalledTimes(1);
  });

  it("TST-F7-031 con una sesión en curso el aviso espera y aparece al terminarla", () => {
    const festejo = festejoPendiente({ nivel: 10, rangos: {} }, { nivel: 9, rangos: {} });
    const { rerender } = render(<Festejo festejo={festejo} enCurso={true} alCerrar={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<Festejo festejo={festejo} enCurso={false} alCerrar={vi.fn()} />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("TST-F7-031 varias subidas juntas van en un solo aviso", () => {
    const f = festejoPendiente(
      { nivel: 10, rangos: { fuerza: "B", movilidad: "C" } },
      { nivel: 9, rangos: { fuerza: "C", movilidad: "C" } },
    );
    render(<Festejo festejo={f} logros={["sesiones-10"]} enCurso={false} alCerrar={vi.fn()} />);
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("TST-F7-030 al subir de nivel la pesa del emblema hace una repetición y el número pasa del nivel anterior al nuevo (DES-D4-40)", () => {
    const festejo = festejoPendiente({ nivel: 10, rangos: {} }, { nivel: 9, rangos: {} });
    render(<Festejo festejo={festejo} nivelAnterior={9} enCurso={false} alCerrar={vi.fn()} />);
    const subida = document.querySelector(".festejo-subida") as HTMLElement;
    expect(subida).toHaveAttribute("aria-hidden", "true");
    expect(subida.querySelector("g.festejo-pesa")).not.toBeNull();
    expect(subida.querySelector(".festejo-nivel-antes")).toHaveTextContent("9");
    expect(subida.querySelector(".festejo-nivel-ahora")).toHaveTextContent("10");
    // El lector de pantalla oye la subida una vez, en la lista.
    expect(screen.getByText("Subiste al nivel 10.")).toBeInTheDocument();
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.festejo-circulo \.festejo-pesa \{/);
    cleanup();
    // Solo logros: la medalla de siempre, sin el número.
    render(<Festejo festejo={null} logros={["sesiones-10"]} enCurso={false} alCerrar={vi.fn()} />);
    expect(document.querySelector(".festejo-subida")).toBeNull();
    expect(document.querySelector(".festejo-circulo")).not.toBeNull();
  });

  it("TST-F7-031 si un borrado baja la XP no hay festejo, y la marca no baja (volver a subir no repite)", () => {
    const ultimo = { nivel: 10, rangos: { fuerza: "B" as const } };
    const baja = { nivel: 8, rangos: { fuerza: "C" as const } };
    expect(festejoPendiente(baja, ultimo)).toBeNull();
    expect(fusionarMarca(baja, ultimo)).toEqual(ultimo);
    expect(festejoPendiente({ nivel: 10, rangos: { fuerza: "B" } }, fusionarMarca(baja, ultimo))).toBeNull();
    expect(marcaDe(personajeDe(unAnio(), HOY)).nivel).toBeGreaterThan(1);
  });
});

describe("Mi perfil no repite las insignias (D64)", () => {
  it("TST-F7-029 el atributo sin medir tiene su barra vacía y Mi perfil no repite las insignias", () => {
    const p = personajeDe({ ...unAnio(), puntajes: [] }, HOY);
    render(<Personaje personaje={p} />);
    expect(screen.queryByRole("heading", { name: "Insignias" })).toBeNull();
    for (const barra of screen.getAllByRole("progressbar", { name: /sin medir/ }))
      expect(barra).toHaveAttribute("value", "0");
  });
});

describe("Resistencia provisoria (REQ-F7-07, D77)", () => {
  const conTest = (valores: Record<string, number>) => {
    const t: TestFisico = {
      id: "t-res",
      tipo: "resistencia",
      fecha: HOY - 86_400_000,
      valores,
      completo: true,
      pesoCorporal: null,
    };
    const puntaje = puntajeDeTest("resistencia", t) ?? 0;
    const fila: PuntajeMedido = {
      id: "resistencia:2026-12-01",
      atributo: "resistencia",
      diaLogico: "2026-12-01",
      fecha: t.fecha,
      puntaje,
      datos: { tests: 1 },
    };
    const p = personajeDe({ ...unAnio(), puntajes: [fila] }, HOY);
    render(<Personaje personaje={p} resistenciaProvisoria={resistencia([t]).provisorio} />);
    const item = screen.getByText("Resistencia", { selector: "strong" }).closest("li") as HTMLElement;
    return { item, puntaje };
  };

  it("TST-F7-041 test sin flexiones y con plancha de 90 s: Resistencia muestra 50 con el aviso de provisorio", () => {
    const { item, puntaje } = conTest({ plancha: 90 });
    expect(puntaje).toBe(50);
    expect(within(item).getByText(/50 de 100/)).toBeInTheDocument();
    expect(within(item).getByText("Provisorio: medido solo con la plancha")).toBeInTheDocument();
    cleanup();
    const otro = conTest({ flexiones: 20 });
    expect(within(otro.item).getByText("Provisorio: medido solo con las flexiones")).toBeInTheDocument();
  });

  it("TST-F7-027 con Resistencia calculada solo con la plancha, la pista de los atributos dice que las flexiones no se midieron", () => {
    const t: TestFisico = {
      id: "t-res",
      tipo: "resistencia",
      fecha: HOY - 86_400_000,
      valores: { plancha: 90 },
      completo: true,
      pesoCorporal: null,
    };
    const r = resistencia([t]);
    const fila: PuntajeMedido = {
      id: "resistencia:2026-12-01",
      atributo: "resistencia",
      diaLogico: "2026-12-01",
      fecha: t.fecha,
      puntaje: r.valor ?? 0,
      datos: { tests: 1, plancha: 90 },
    };
    render(
      <Personaje
        personaje={personajeDe({ ...unAnio(), puntajes: [fila] }, HOY)}
        resistenciaProvisoria={r.provisorio}
      />,
    );
    const detalle = screen.getByText("¿De dónde salen tus atributos?").closest("details") as HTMLDetailsElement;
    fireEvent.click(screen.getByText("¿De dónde salen tus atributos?"));
    const bloque = within(detalle).getByText("Resistencia", { selector: "dt" }).parentElement as HTMLElement;
    expect(bloque).toHaveTextContent("Las flexiones no se midieron, así que se calculó con la plancha.");
    expect(r.explicacion).toMatch(/las flexiones no se midieron/);
    expect(bloque).not.toHaveTextContent("plancha: 90");
  });

  it("TST-F7-042 test con 20 flexiones y plancha de 90 s: Resistencia muestra 50 sin ningún aviso de provisorio", () => {
    const { item, puntaje } = conTest({ flexiones: 20, plancha: 90 });
    expect(puntaje).toBe(50);
    expect(within(item).getByText(/50 de 100/)).toBeInTheDocument();
    expect(screen.queryByText(/Provisorio/)).toBeNull();
    cleanup();
    // Sin el dato (otras llamadas a la pantalla), tampoco aparece.
    render(<Personaje personaje={personajeDe(unAnio(), HOY)} />);
    expect(screen.queryByText(/Provisorio/)).toBeNull();
  });
});

describe("atributos de un vistazo (REQ-F7-15)", () => {
  it("TST-F7-044 la pantalla muestra el radar con los 5 atributos y conserva la lista en texto", () => {
    const p = personajeDe(unAnio(), HOY);
    render(<Personaje personaje={p} />);
    const radar = screen.getByRole("img", { name: /^Tus atributos: / });
    for (const a of p.atributos) {
      expect(radar.getAttribute("aria-label")).toContain(
        a.puntaje === null ? `${a.nombre} sin medir` : `${a.nombre} ${a.puntaje} de 100, rango ${a.rango}`,
      );
    }
    expect(radar.querySelectorAll(".radar-punto")).toHaveLength(5);
    expect(screen.getAllByRole("progressbar", { name: /de 100|sin medir/ })).toHaveLength(5);
  });

  it("TST-F7-045 sin ninguna medida, el radar dice 'sin medir' en los 5 ejes", () => {
    const p = personajeDe({ ...unAnio(), puntajes: [] }, HOY);
    render(<Personaje personaje={p} />);
    const radar = screen.getByRole("img", { name: /^Tus atributos: / });
    expect(radar.querySelectorAll(".radar-sin-medir")).toHaveLength(5);
  });
});
