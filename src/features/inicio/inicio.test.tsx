// REQ-F1-14 · TST-F1-035 · TST-F1-036 · TST-F1-037 · TST-F1-038 · TASK-D4-17 · REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-04 · REQ-F1-05 · REQ-F1-06 · REQ-F1-10 · REQ-F1-11 · REQ-F1-12 · TST-F1-001 · TST-F1-002 · TST-F1-003 · TST-F1-004 · TST-F1-005 · TST-F1-006 · TST-F1-007 · TST-F1-008 · TST-F1-009 · TST-F1-010 · TST-F1-011 · TST-F1-012 · TST-F1-013 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-028 · TST-F1-029 · TST-F1-031 · TST-F1-032 · TASK-F1-01 · TASK-F1-02
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { APTITUD, AVISO, AVISO_VERSION, TERMINOS } from "../../catalogo/aviso";
import type { EstadoInicio } from "../../data/inicio";
import {
  MENSAJE_EQUIPO,
  MENSAJE_ERROR_GUARDAR,
  primeraSinResponder,
  type RespuestaPerfil,
  ZONA_NINGUNA,
} from "../../domain/puedeEntrenar";
import type { Perfil as PerfilGuardado } from "../../domain/tipos";
import { Aptitud, VistoBueno } from "./Aptitud";
import { Aviso } from "./Aviso";
import { Edad } from "./Edad";
import { Inicio, type ServiciosInicio } from "./Inicio";
import { Perfil } from "./Perfil";
import { Terminos } from "./Terminos";

afterEach(cleanup);

const perfilBase = (o: Partial<PerfilGuardado> = {}): PerfilGuardado => ({
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: 1 },
  edad: 30,
  objetivo: "",
  experiencia: "",
  lugar: "",
  equipo: [],
  diasPorSemana: 0,
  minutosPorSesion: 0,
  trabajoSentado: false,
  zonasSensibles: [],
  sexo: "",
  unidades: "kg",
  ...o,
});
const vacio = (o: Partial<EstadoInicio> = {}): EstadoInicio => ({
  aviso: null,
  perfil: null,
  aptitudes: [],
  respondidas: [],
  recomendacionVista: null,
  ...o,
});

/** Cuenta los toques: cada click y cada dígito escrito es uno (camino más corto de DES-F1-02). */
let toques = 0;
const tocar = (el: Element) => {
  toques++;
  fireEvent.click(el);
};
const boton = (nombre: string | RegExp) => screen.getByRole("button", { name: nombre });

/** Servicios en memoria con las mismas reglas que `data/inicio.ts`, para recorrer el inicio entero. */
function Arnes({ inicial = vacio(), servicios }: { inicial?: EstadoInicio; servicios?: Partial<ServiciosInicio> }) {
  const [e, setE] = useState<EstadoInicio>(inicial);
  const s: ServiciosInicio = {
    aceptarAviso: async () =>
      setE((x) => ({
        ...x,
        aviso: { version: AVISO_VERSION, fecha: 1 },
        perfil: x.perfil === null ? null : { ...x.perfil, avisoAceptado: { version: AVISO_VERSION, fecha: 1 } },
      })),
    guardarEdad: async (edad) =>
      setE((x) => ({ ...x, perfil: x.perfil === null ? perfilBase({ edad }) : { ...x.perfil, edad } })),
    guardarAptitud: async (respuestas, id) =>
      setE((x) => ({
        ...x,
        aptitudes: [...x.aptitudes, { id, fecha: 1, respuestas, vistoBuenoMedico: false }],
      })),
    marcarRecomendacionVista: async (id) => setE((x) => ({ ...x, recomendacionVista: id })),
    responderPerfil: async (r: RespuestaPerfil) =>
      setE((x) => {
        if (x.perfil === null) return x;
        const p = { ...x.perfil };
        if (r.campo === "objetivo") p.objetivo = r.valor;
        if (r.campo === "experiencia") p.experiencia = r.valor;
        if (r.campo === "lugar") p.lugar = r.valor;
        if (r.campo === "equipo") p.equipo = r.valor;
        if (r.campo === "dias") p.diasPorSemana = r.valor;
        if (r.campo === "minutos") p.minutosPorSesion = r.valor;
        if (r.campo === "sentado") p.trabajoSentado = r.valor;
        if (r.campo === "zonas") p.zonasSensibles = r.valor;
        if (r.campo === "sexo") p.sexo = r.valor;
        if (r.campo === "unidades") p.unidades = r.valor;
        return {
          ...x,
          perfil: p,
          respondidas: x.respondidas.includes(r.campo) ? x.respondidas : [...x.respondidas, r.campo],
        };
      }),
    ...servicios,
  };
  return (
    <Inicio estado={e} servicios={s}>
      <h1>Tu plan</h1>
    </Inicio>
  );
}
const specF1 = import.meta.glob("/specs/requisitos/F1-inicio-perfil.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** El aviso de salud de la sección "Textos aprobados (D42)" de la spec, sin el formato Markdown. */
function avisoAprobado() {
  const md = Object.values(specF1)[0] ?? "";
  const desde = md.indexOf("## Textos aprobados (D42)");
  const bloque = md.slice(desde).split("### Aviso de salud")[1]?.split("### Cuestionario")[0] ?? "";
  const lineas = bloque
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "" && !l.startsWith("("));
  const sinFormato = (t: string) => t.replace(/\*\*/g, "");
  const titulo = sinFormato(lineas.find((l) => l.startsWith("**Antes")) ?? "");
  const puntos = lineas.filter((l) => l.startsWith("- ")).map((l) => sinFormato(l.slice(2)));
  const prosa = lineas.filter((l) => !l.startsWith("- ") && !l.startsWith("**Antes") && !l.startsWith("["));
  const boton = (lineas.find((l) => l.startsWith("[")) ?? "").replace(/^\[\s*|\s*\]$/g, "");
  return { titulo, intro: prosa[0] ?? "", puntos, cierre: prosa[1] ?? "", boton, aprobadoLeido: desde >= 0 };
}
const esperar = () => act(async () => {});

describe("aviso de salud y términos (REQ-F1-01, REQ-F1-12)", () => {
  it("TST-F1-001 el aviso muestra el texto aprobado en la spec (sección 'Textos aprobados (D42)') y 'Acepto' lo acepta con un toque", async () => {
    // El texto esperado se lee del archivo de la spec, no de constantes de la app (no hay `fs`: se importa en crudo).
    const aprobado = avisoAprobado();
    expect(aprobado.aprobadoLeido).toBe(true);
    expect(aprobado.puntos).toHaveLength(5);
    const alAceptar = vi.fn();
    render(<Aviso alAceptar={alAceptar} />);
    expect(AVISO.titulo).toBe(aprobado.titulo);
    expect(AVISO.intro).toBe(aprobado.intro);
    expect([...AVISO.puntos]).toEqual(aprobado.puntos);
    expect(AVISO.cierre).toBe(aprobado.cierre);
    expect(AVISO.boton).toBe(aprobado.boton);
    expect(screen.getByRole("heading", { name: aprobado.titulo })).toBeInTheDocument();
    expect(screen.getByText(aprobado.intro)).toBeInTheDocument();
    for (const punto of aprobado.puntos) {
      // Un punto puede tener una frase en negrita (`<strong>`): se compara por el texto completo del ítem.
      const item = screen.getAllByRole("listitem").find((li) => li.textContent === punto);
      expect(item, punto).toBeDefined();
    }
    expect(screen.getByText(aprobado.cierre)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /más tarde/i })).toBeNull();
    tocar(boton(aprobado.boton));
    await esperar();
    expect(alAceptar).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-002 sin aceptar el aviso, la app no muestra ninguna otra pantalla ni guarda nada del perfil", () => {
    const guardarEdad = vi.fn();
    render(<Arnes servicios={{ guardarEdad }} />);
    expect(screen.getByRole("heading", { name: AVISO.titulo })).toBeInTheDocument();
    expect(screen.queryByLabelText(/tu edad/i)).toBeNull();
    expect(guardarEdad).not.toHaveBeenCalled();
  });

  it("TST-F1-001 aceptar pasa a la pregunta de edad", async () => {
    render(<Arnes />);
    tocar(boton(AVISO.boton));
    await esperar();
    expect(screen.getByLabelText(/tu edad/i)).toBeInTheDocument();
  });

  it("TST-F1-003 con una versión nueva del aviso se vuelve a ver el aviso aunque el perfil exista, y los datos siguen", async () => {
    const viejo = vacio({
      aviso: { version: "0", fecha: 1 },
      perfil: perfilBase({ avisoAceptado: { version: "0", fecha: 1 }, objetivo: "fuerza" }),
      aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
      respondidas: ["objetivo"],
    });
    render(<Arnes inicial={viejo} />);
    expect(screen.getByRole("heading", { name: AVISO.titulo })).toBeInTheDocument();
    tocar(boton(AVISO.boton));
    await esperar();
    expect(screen.getByRole("heading", { name: /nivel de experiencia/i })).toBeInTheDocument();
  });

  it("TST-F1-032 en el aviso nuevo están el enlace a los términos y, si la app los provee, exportar y borrar (D39)", () => {
    const alExportar = vi.fn();
    const alBorrar = vi.fn();
    render(<Aviso alAceptar={vi.fn()} alExportar={alExportar} alBorrar={alBorrar} />);
    expect(screen.getByRole("link", { name: "Términos y privacidad" })).toHaveAttribute("href", "/terminos");
    tocar(boton("Exportar mis datos"));
    tocar(boton("Borrar todo"));
    expect(alExportar).toHaveBeenCalledTimes(1);
    expect(alBorrar).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-031 los términos muestran los 8 puntos con el contacto como placeholder visible, y vuelven en 1 toque", () => {
    render(<Terminos />);
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    for (const p of TERMINOS.puntos) expect(screen.getByText(p.titulo)).toBeInTheDocument();
    expect(screen.getByText(/NECESITA ACLARACIÓN: contacto/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute("href", "/");
  });
});

describe("edad (REQ-F1-02)", () => {
  const escribir = (valor: string) => fireEvent.change(screen.getByLabelText(/tu edad/i), { target: { value: valor } });

  it("TST-F1-004 con 18 años guarda la edad", async () => {
    const alGuardar = vi.fn();
    render(<Edad alGuardar={alGuardar} />);
    escribir("18");
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alGuardar).toHaveBeenCalledWith(18);
  });

  it("TST-F1-005 con 17 años explica que es para mayores, no guarda nada y deja corregir", async () => {
    const alGuardar = vi.fn();
    render(<Edad alGuardar={alGuardar} />);
    escribir("17");
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("heading", { name: /solo para mayores de edad/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Seguir" })).toBeNull();
    expect(alGuardar).not.toHaveBeenCalled();
    fireEvent.click(boton("Corregir la edad"));
    expect(screen.getByLabelText(/tu edad/i)).toHaveValue("");
  });

  it("TST-F1-006 0, −5, 101, 25,5 y vacío se rechazan con el rango válido (18 a 100) y el foco vuelve al campo", async () => {
    const alGuardar = vi.fn();
    render(<Edad alGuardar={alGuardar} />);
    for (const malo of ["0", "−5", "101", "25,5", ""]) {
      escribir(malo);
      fireEvent.click(boton("Seguir"));
      await esperar();
      expect(screen.getByRole("alert")).toHaveTextContent("18 a 100");
      expect(screen.getByLabelText(/tu edad/i)).toHaveFocus();
    }
    expect(alGuardar).not.toHaveBeenCalled();
  });
});

describe("cuestionario de aptitud (REQ-F1-03, REQ-F1-04)", () => {
  const responder = (n: number, valor: "Sí" | "No") => {
    const grupo = screen.getByRole("group", { name: new RegExp(`^${n}\\. `) });
    const radio = Array.from(grupo.querySelectorAll("label"))
      .find((l) => l.textContent === valor)
      ?.querySelector("input");
    if (!radio) throw new Error("sin radio");
    tocar(radio);
  };

  it("TST-F1-007 muestra las 7 preguntas sin nada elegido y con 7 'no' guarda 7 respuestas falsas", async () => {
    const alResponder = vi.fn();
    render(<Aptitud alResponder={alResponder} />);
    expect(screen.getAllByRole("group")).toHaveLength(7);
    for (const r of screen.getAllByRole("radio")) expect(r).not.toBeChecked();
    for (let i = 1; i <= 7; i++) responder(i, "No");
    tocar(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith([false, false, false, false, false, false, false], expect.any(String));
  });

  it("TST-F1-009 con 6 de 7 respondidas señala la primera sin responder, mueve el foco y no avanza", async () => {
    const alResponder = vi.fn();
    render(<Aptitud alResponder={alResponder} />);
    for (const i of [1, 2, 3, 5, 6, 7]) responder(i, "No");
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByText("Falta responder")).toBeInTheDocument();
    const cuarta = screen.getByRole("group", { name: /^4\. / });
    expect(cuarta.querySelector("input")).toHaveFocus();
  });

  it("TST-F1-028 al faltar una respuesta se anuncia por aria-live qué pregunta falta", async () => {
    render(<Aptitud alResponder={vi.fn()} />);
    fireEvent.click(boton("Seguir"));
    await esperar();
    const vivo = document.querySelector("[aria-live='assertive']");
    expect(vivo?.textContent).toMatch(/Falta responder la pregunta 1/);
  });

  it("TST-F1-008 un 'sí' muestra la recomendación de consultar a un médico y avisa del modo prudente antes de seguir", async () => {
    render(<Arnes inicial={vacio({ aviso: { version: AVISO_VERSION, fecha: 1 }, perfil: perfilBase() })} />);
    for (let i = 1; i <= 7; i++) responder(i, i === 5 ? "Sí" : "No");
    tocar(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("status")).toHaveTextContent(APTITUD.conSi);
    expect(screen.queryByRole("heading", { name: /objetivo/i })).toBeNull();
    tocar(boton("Seguir"));
    expect(screen.getByRole("heading", { name: /objetivo/i })).toBeInTheDocument();
  });

  it("TST-F1-007 con 7 'no' no hay pantalla de recomendación: va derecho al perfil", async () => {
    render(<Arnes inicial={vacio({ aviso: { version: AVISO_VERSION, fecha: 1 }, perfil: perfilBase() })} />);
    for (let i = 1; i <= 7; i++) responder(i, "No");
    tocar(boton("Seguir"));
    await esperar();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("heading", { name: /objetivo/i })).toBeInTheDocument();
  });

  it("TST-F1-010 con el modo prudente activo, 'Tengo el visto bueno de un médico' pide confirmar y al confirmar avisa", async () => {
    const alConfirmar = vi.fn();
    render(<VistoBueno activo alConfirmar={alConfirmar} alVolverAResponder={vi.fn()} />);
    fireEvent.click(boton(/visto bueno de un médico/i));
    fireEvent.click(boton("Confirmo"));
    await esperar();
    expect(alConfirmar).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-012 cancelar la confirmación no avisa nada: el modo prudente sigue activo", async () => {
    const alConfirmar = vi.fn();
    render(<VistoBueno activo alConfirmar={alConfirmar} alVolverAResponder={vi.fn()} />);
    fireEvent.click(boton(/visto bueno de un médico/i));
    fireEvent.click(boton("Cancelar"));
    await esperar();
    expect(alConfirmar).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent(/modo prudente está activo/);
    expect(boton(/visto bueno de un médico/i)).toBeInTheDocument();
  });

  it("TST-F1-011 'Volver a responder' está siempre; sin modo prudente no ofrece el visto bueno", () => {
    const volver = vi.fn();
    render(<VistoBueno activo={false} alConfirmar={vi.fn()} alVolverAResponder={volver} />);
    expect(screen.queryByRole("button", { name: /visto bueno/i })).toBeNull();
    fireEvent.click(boton(/volver a responder/i));
    expect(volver).toHaveBeenCalledTimes(1);
  });
});

describe("la recomendación médica se repite hasta tocar Seguir (REQ-F1-03, TST-F1-008)", () => {
  const conSi = {
    id: "apt-si",
    fecha: 1,
    respuestas: [false, false, false, false, true, false, false],
    vistoBuenoMedico: false,
  };
  const base = (o: Partial<EstadoInicio> = {}) =>
    vacio({ aviso: { version: AVISO_VERSION, fecha: 1 }, perfil: perfilBase(), aptitudes: [conSi], ...o });
  const servicios = (o: Partial<ServiciosInicio> = {}): ServiciosInicio => ({
    aceptarAviso: vi.fn(),
    guardarEdad: vi.fn(),
    guardarAptitud: vi.fn(),
    responderPerfil: vi.fn(),
    marcarRecomendacionVista: vi.fn(),
    ...o,
  });

  it("TST-F1-008 si la última respuesta tiene un 'sí' y no tocó Seguir, al reabrir la app se vuelve a ver la recomendación", () => {
    render(<Inicio estado={base()} servicios={servicios()} />);
    expect(screen.getByRole("status")).toHaveTextContent(APTITUD.conSi);
    expect(screen.queryByRole("heading", { name: /objetivo/i })).toBeNull();
  });

  it("TST-F1-008 tocar Seguir guarda que la vio, con el id de esa respuesta", async () => {
    const marcar = vi.fn(async () => {});
    render(<Inicio estado={base()} servicios={servicios({ marcarRecomendacionVista: marcar })} />);
    tocar(boton("Seguir"));
    await esperar();
    expect(marcar).toHaveBeenCalledWith("apt-si");
  });

  it("TST-F1-008 ya vista, o con el visto bueno dado, o con todo 'no', no se muestra", () => {
    const casos = [
      base({ recomendacionVista: "apt-si" }),
      base({ aptitudes: [{ ...conSi, vistoBuenoMedico: true }] }),
      base({ aptitudes: [{ ...conSi, respuestas: [false, false, false, false, false, false, false] }] }),
    ];
    for (const estado of casos) {
      const { unmount } = render(<Inicio estado={estado} servicios={servicios()} />);
      expect(screen.queryByRole("status")).toBeNull();
      expect(screen.getByRole("heading", { name: /objetivo/i })).toBeInTheDocument();
      unmount();
    }
  });

  it("TST-F1-008 una respuesta nueva con 'sí' vuelve a mostrar la recomendación aunque la anterior ya se hubiera visto", () => {
    const nueva = { ...conSi, id: "apt-nueva", fecha: 2 };
    render(
      <Inicio estado={base({ aptitudes: [conSi, nueva], recomendacionVista: "apt-si" })} servicios={servicios()} />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(APTITUD.conSi);
  });

  it("TST-F1-008 si guardar que la vio falla, se avisa sin datos y se puede reintentar", async () => {
    const marcar = vi
      .fn<(id: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("ARGFIT-D2-GENERACION"))
      .mockResolvedValueOnce(undefined);
    render(<Inicio estado={base()} servicios={servicios({ marcarRecomendacionVista: marcar })} />);
    tocar(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    tocar(boton("Seguir"));
    await esperar();
    expect(marcar).toHaveBeenCalledTimes(2);
  });
});

describe("si guardar falla, se avisa sin mostrar datos y se puede reintentar (REQ-F1-01, REQ-F1-02, REQ-F1-03, REQ-F1-04)", () => {
  const generacion = () => new Error("ARGFIT-D2-GENERACION casi-secreto-30");

  it("TST-F1-001 el aviso: si aceptar falla muestra el mensaje y el botón sigue disponible", async () => {
    const alAceptar = vi.fn<() => Promise<void>>().mockRejectedValueOnce(generacion()).mockResolvedValueOnce(undefined);
    render(<Aviso alAceptar={alAceptar} />);
    tocar(boton(AVISO.boton));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(document.body.textContent).not.toContain("casi-secreto");
    tocar(boton(AVISO.boton));
    await esperar();
    expect(alAceptar).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-004 la edad: si guardar falla muestra el mensaje, sin la edad ni el error, y se puede reintentar", async () => {
    const alGuardar = vi.fn<(e: number) => Promise<void>>().mockRejectedValueOnce(generacion()).mockResolvedValueOnce();
    render(<Edad alGuardar={alGuardar} />);
    fireEvent.change(screen.getByLabelText(/tu edad/i), { target: { value: "34" } });
    tocar(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(screen.getByRole("alert").textContent).not.toMatch(/34|casi-secreto/);
    tocar(boton("Seguir"));
    await esperar();
    expect(alGuardar).toHaveBeenCalledTimes(2);
  });

  it("TST-F1-007 la aptitud: si guardar falla muestra el mensaje, conserva lo elegido y reintenta con el mismo id", async () => {
    const alResponder = vi
      .fn<(r: boolean[], id: string) => Promise<void>>()
      .mockRejectedValueOnce(generacion())
      .mockResolvedValueOnce(undefined);
    render(<Aptitud alResponder={alResponder} />);
    for (let i = 1; i <= 7; i++) {
      const grupo = screen.getByRole("group", { name: new RegExp(`^${i}\\. `) });
      const no = Array.from(grupo.querySelectorAll("label"))
        .find((l) => l.textContent === "No")
        ?.querySelector("input");
      if (!no) throw new Error("sin radio");
      tocar(no);
    }
    tocar(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(document.body.textContent).not.toContain("casi-secreto");
    tocar(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder.mock.calls[1]?.[1]).toBe(alResponder.mock.calls[0]?.[1]);
  });

  it("TST-F1-010 el visto bueno: si confirmar falla muestra el mensaje y se puede reintentar", async () => {
    const alConfirmar = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(generacion())
      .mockResolvedValueOnce(undefined);
    render(<VistoBueno activo alConfirmar={alConfirmar} alVolverAResponder={vi.fn()} />);
    fireEvent.click(boton(/visto bueno de un médico/i));
    fireEvent.click(boton("Confirmo"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(document.body.textContent).not.toContain("casi-secreto");
    fireEvent.click(boton("Confirmo"));
    await esperar();
    expect(alConfirmar).toHaveBeenCalledTimes(2);
  });
});

describe("cuestionario de perfil (REQ-F1-05, REQ-F1-06, REQ-F1-10)", () => {
  vacio({
    aviso: { version: AVISO_VERSION, fecha: 1 },
    perfil: perfilBase(),
    aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
  });
  const opcion = (texto: string) => tocar(boton(new RegExp(`^${texto}`)));

  it("TST-F1-013 de aviso a perfil listo con gimnasio, 3 días, 45 minutos y lumbar: 25 toques o menos", async () => {
    toques = 0;
    render(<Arnes />);
    tocar(boton(AVISO.boton));
    await esperar();
    for (const d of "30") {
      toques++; // un dígito = un toque
      void d;
    }
    fireEvent.change(screen.getByLabelText(/tu edad/i), { target: { value: "30" } });
    tocar(boton("Seguir"));
    await esperar();
    for (let i = 1; i <= 7; i++) {
      const grupo = screen.getByRole("group", { name: new RegExp(`^${i}\\. `) });
      const no = Array.from(grupo.querySelectorAll("label"))
        .find((l) => l.textContent === "No")
        ?.querySelector("input");
      if (no) tocar(no);
    }
    tocar(boton("Seguir"));
    await esperar();
    opcion("Fuerza");
    await esperar();
    opcion("Intermedio");
    await esperar();
    opcion("Gimnasio");
    await esperar();
    opcion("3");
    await esperar();
    opcion("45 minutos");
    await esperar();
    opcion("No");
    await esperar();
    tocar(screen.getByLabelText("Lumbar"));
    tocar(boton("Seguir"));
    await esperar();
    opcion("Prefiero no decirlo");
    await esperar();
    tocar(boton("Listo"));
    await esperar();
    // REQ-F1-14: el resumen se confirma con un toque, que cuenta dentro de los 25.
    tocar(boton("Confirmar y ver mi plan"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(toques).toBeLessThanOrEqual(25);
  });

  it("TST-F1-014 en zonas, 'Seguir' sin marcar nada ni 'Ninguna' pide una respuesta y no avanza", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/zonas sensibles|Ninguna/);
    expect(screen.getByRole("group", { name: /zona sensible/i })).toHaveFocus();
  });

  it("TST-F1-015 casa sin ningún equipo explica el mínimo del MVP y no avanza", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "casa" })}
        respondidas={["objetivo", "experiencia", "lugar"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getByRole("heading", { name: /equipo/i })).toBeInTheDocument();
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("mancuernas, bandas, barra de dominadas o máquina multiuso");
    fireEvent.click(screen.getByLabelText("Bandas"));
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "equipo", valor: ["bandas"] });
  });

  it("TST-F1-016 marcar 'Ninguna' desmarca lumbar y rodilla, y marcar una zona desmarca 'Ninguna'", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado"]}
        alResponder={alResponder}
      />,
    );
    fireEvent.click(screen.getByLabelText("Lumbar"));
    fireEvent.click(screen.getByLabelText("Rodilla"));
    fireEvent.click(screen.getByLabelText("Ninguna"));
    expect(screen.getByLabelText("Lumbar")).not.toBeChecked();
    expect(screen.getByLabelText("Rodilla")).not.toBeChecked();
    expect(screen.getByLabelText("Ninguna")).toBeChecked();
    fireEvent.click(screen.getByLabelText("Lumbar"));
    expect(screen.getByLabelText("Ninguna")).not.toBeChecked();
    fireEvent.click(screen.getByLabelText("Ninguna"));
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-017 si respondió hasta 'días por semana', al volver ve 'minutos por sesión' con las respuestas anteriores intactas", () => {
    const estado = vacio({
      aviso: { version: AVISO_VERSION, fecha: 1 },
      perfil: perfilBase({ objetivo: "fuerza", experiencia: "intermedio", lugar: "gimnasio", diasPorSemana: 3 }),
      aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
      respondidas: ["objetivo", "experiencia", "lugar", "dias"],
    });
    render(<Arnes inicial={estado} />);
    expect(screen.getByRole("heading", { name: /minutos por sesión/i })).toBeInTheDocument();
    expect(primeraSinResponder(estado.respondidas, "gimnasio")).toBe("minutos");
  });

  it("TST-F1-013 las unidades arrancan en kg elegido: 'Listo' guarda kg con un solo toque", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado", "zonas", "sexo"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getByLabelText("kg")).toBeChecked();
    fireEvent.click(boton("Listo"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "unidades", valor: "kg" });
  });

  it("TST-F1-019 con todo respondido el perfil ya no pide nada (no hay perfil a medias): sigue lo que sea que venga después", () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase({ lugar: "gimnasio" }),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
          respondidas: ["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado", "zonas", "sexo", "unidades"],
        })}
      />,
    );
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
  });

  it("TST-F1-019 con una pregunta sin responder nunca se ve el plan", () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase({ lugar: "gimnasio" }),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
          respondidas: ["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado", "zonas", "sexo"],
        })}
      />,
    );
    expect(screen.queryByRole("heading", { name: "Tu plan" })).toBeNull();
    expect(screen.getByRole("button", { name: "Listo" })).toBeInTheDocument();
  });

  it("TST-F1-017 si guardar una respuesta falla, se avisa sin datos y se puede reintentar", async () => {
    const alResponder = vi
      .fn<(r: RespuestaPerfil) => Promise<void>>()
      .mockRejectedValueOnce(new Error("ARGFIT-D2-GENERACION casi-secreto"))
      .mockResolvedValueOnce(undefined);
    render(<Perfil perfil={perfilBase()} respondidas={[]} alResponder={alResponder} />);
    opcion("Fuerza");
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(document.body.textContent).not.toContain("casi-secreto");
    opcion("Fuerza");
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-027 todos los botones y opciones del inicio miden 44 px o más de alto", () => {
    render(<Perfil perfil={perfilBase()} respondidas={[]} alResponder={vi.fn()} />);
    for (const b of screen.getAllByRole("button"))
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    cleanup();
    render(<Aviso alAceptar={vi.fn()} />);
    for (const b of screen.getAllByRole("button"))
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });

  it("TST-F1-016 'Saltear' guarda el sexo vacío y lo da por respondido", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado", "zonas"]}
        alResponder={alResponder}
      />,
    );
    fireEvent.click(boton("Saltear"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "sexo", valor: "" });
  });
});

describe("volver y resumen del cuestionario (REQ-F1-14)", () => {
  const base = (respondidas: string[], o: Partial<PerfilGuardado> = {}) =>
    vacio({
      aviso: { version: AVISO_VERSION, fecha: 1 },
      perfil: perfilBase({
        objetivo: "fuerza",
        experiencia: "intermedio",
        lugar: "gimnasio",
        diasPorSemana: 3,
        minutosPorSesion: 45,
        zonasSensibles: [ZONA_NINGUNA],
        ...o,
      }),
      aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
      respondidas,
    });
  const TODAS = ["objetivo", "experiencia", "lugar", "dias", "minutos", "sentado", "zonas", "sexo", "unidades"];

  it("TST-F1-035 'Volver' muestra la pregunta anterior con su respuesta marcada y, al responder, sigue sin perder nada", async () => {
    render(<Arnes inicial={base(["objetivo", "experiencia", "lugar"])} />);
    expect(screen.getByRole("heading", { name: "¿Cuántos días por semana querés entrenar?" })).toBeInTheDocument();
    fireEvent.click(boton("Volver"));
    expect(screen.getByRole("heading", { name: "¿Dónde entrenás?" })).toBeInTheDocument();
    expect(boton("Gimnasio")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(boton("Gimnasio"));
    await esperar();
    expect(screen.getByRole("heading", { name: "¿Cuántos días por semana querés entrenar?" })).toBeInTheDocument();
    fireEvent.click(boton("Volver"));
    fireEvent.click(boton("Volver"));
    expect(screen.getByRole("heading", { name: "¿Qué nivel de experiencia tenés?" })).toBeInTheDocument();
    expect(boton(/^Intermedio/)).toHaveAttribute("aria-pressed", "true");
  });

  it("TST-F1-035 la primera pregunta no tiene 'Volver'", () => {
    render(<Arnes inicial={base([])} />);
    expect(screen.queryByRole("button", { name: "Volver" })).toBeNull();
  });

  it("TST-F1-036 el resumen lista las respuestas, cambiar una vuelve al resumen con el valor nuevo y confirmar sigue al plan", async () => {
    render(<Arnes inicial={base(TODAS.slice(0, 8))} />);
    fireEvent.click(boton("Listo"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tu plan" })).toBeNull();
    expect(screen.getByText("45 minutos")).toBeInTheDocument();
    fireEvent.click(boton("Cambiar: minutos por sesión"));
    fireEvent.click(boton("30 minutos"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.getByText("30 minutos")).toBeInTheDocument();
    fireEvent.click(boton("Confirmar y ver mi plan"));
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
  });

  it("TST-F1-037 cambiar el lugar a casa pide el equipo antes de volver al resumen y sin equipo no deja seguir", async () => {
    render(<Arnes inicial={base(TODAS.slice(0, 8))} />);
    fireEvent.click(boton("Listo"));
    await esperar();
    fireEvent.click(boton("Cambiar: dónde entrenás"));
    fireEvent.click(boton("Casa con equipo"));
    await esperar();
    expect(screen.getByRole("heading", { name: "¿Qué equipo tenés en casa?" })).toBeInTheDocument();
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_EQUIPO);
    expect(screen.queryByRole("heading", { name: "Revisá tus respuestas" })).toBeNull();
  });

  it("TST-F1-038 con el cuestionario ya completo de una visita anterior se ve el plan, sin resumen", () => {
    render(<Arnes inicial={base(TODAS)} />);
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Revisá tus respuestas" })).toBeNull();
  });

  it("TST-F1-038 un aviso nuevo con el perfil ya completo no muestra el resumen al reaceptarlo", async () => {
    const e = base(TODAS);
    render(<Arnes inicial={{ ...e, aviso: { version: "aviso-viejo", fecha: 1 } }} />);
    fireEvent.click(boton(AVISO.boton));
    await esperar();
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Revisá tus respuestas" })).toBeNull();
  });
});
