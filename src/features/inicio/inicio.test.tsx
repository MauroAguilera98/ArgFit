// REQ-F1-25 · TST-F1-126 · TASK-F1-20
// REQ-F1-05 · TST-F1-124 · TASK-F2-31
// REQ-F1-14 · TST-F1-035 · TST-F1-036 · TST-F1-037 · TST-F1-038 · TASK-D4-17 · REQ-F1-01 · REQ-F1-02 · REQ-F1-03 · REQ-F1-04 · REQ-F1-05 · REQ-F1-06 · REQ-F1-10 · REQ-F1-11 · REQ-F1-12 · TST-F1-001 · TST-F1-002 · TST-F1-003 · TST-F1-004 · TST-F1-005 · TST-F1-006 · TST-F1-007 · TST-F1-008 · TST-F1-009 · TST-F1-010 · TST-F1-011 · TST-F1-012 · TST-F1-013 · TST-F1-014 · TST-F1-015 · TST-F1-016 · TST-F1-017 · TST-F1-028 · TST-F1-029 · TST-F1-031 · TST-F1-032 · TASK-F1-01 · TASK-F1-02 · TST-F1-046 · TST-F1-047 · TST-F1-048 · TST-F1-049 · TST-F1-050 · TASK-F1-05 · TST-F1-051 · TST-F1-052 · TASK-F1-06 · REQ-F1-17 · REQ-F1-18 · REQ-F1-19 · TST-F1-058 · TST-F1-062 · TST-F1-063 · TST-F1-066 · TST-F1-067 · TST-F1-068 · TST-F1-070 · TASK-F1-08 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-053 · TST-F1-054 · TASK-F1-07 · TST-F1-089 · TST-F1-090 · TST-F1-091 · TST-F1-092 · TASK-F1-12 · TST-F1-093 · TASK-F1-13 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TASK-F1-14 · DES-F1-08 · TASK-D4-61 · TASK-D4-62 · TST-F1-101 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15 · TASK-D4-74 · TST-F1-105 · TST-F1-106 · TST-F1-107 · TST-F1-108 · TASK-F1-16
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route, Router, Switch } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { APTITUD, AVISO, AVISO_VERSION, TERMINOS } from "../../catalogo/aviso";
import { AYUDA_CONDICIONES, CONDICIONES, PREGUNTA_CONDICIONES } from "../../catalogo/condiciones";
import type { EstadoInicio } from "../../data/inicio";
import {
  faltaParaEntrenar,
  MENSAJE_CONDICIONES,
  MENSAJE_EQUIPO,
  MENSAJE_ERROR_GUARDAR,
  MENSAJE_HORARIO,
  MENSAJE_MINUTOS,
  MINUTOS_DE_ENTRADA,
  MINUTOS_MAX,
  MINUTOS_MIN,
  primeraSinResponder,
  type RespuestaPerfil,
  ZONA_NINGUNA,
} from "../../domain/puedeEntrenar";
import type { Perfil as PerfilGuardado } from "../../domain/tipos";
import css from "../../ui/tema.css?inline";
import { Aptitud, VistoBueno } from "./Aptitud";
import { Aviso } from "./Aviso";
import { Edad } from "./Edad";
import { inicioPideAlgo } from "./estadoInicio";
import { Inicio, inicioCompleto, type ServiciosInicio } from "./Inicio";
import {
  AYUDA_NINGUNA,
  ESPERA_ENTRE_PREGUNTAS_MS,
  ESPERA_GUARDADO_MS,
  MENSAJE_ELEGIR,
  Perfil,
  perfilEfectivo,
  respondidasEfectivas,
} from "./Perfil";
import { Terminos } from "./Terminos";

afterEach(cleanup);

const perfilBase = (o: Partial<PerfilGuardado> = {}): PerfilGuardado => ({
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: 1 },
  mayorDeEdad: true,
  objetivo: "",
  experiencia: "",
  lugar: "",
  equipo: [],
  diasPorSemana: 0,
  minutosPorSesion: 0,
  trabajoSentado: false,
  zonasSensibles: [],
  condiciones: [],
  horaEntrenamiento: "",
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

/** Una respuesta del cuestionario aplicada al perfil, como la guarda `data/inicio.ts`. */
function aplicar(perfil: PerfilGuardado, r: RespuestaPerfil): PerfilGuardado {
  const p = { ...perfil };
  if (r.campo === "objetivo") p.objetivo = r.valor;
  if (r.campo === "experiencia") p.experiencia = r.valor;
  if (r.campo === "lugar") p.lugar = r.valor;
  if (r.campo === "equipo") p.equipo = r.valor;
  if (r.campo === "dias") p.diasPorSemana = r.valor;
  if (r.campo === "horario") p.horaEntrenamiento = r.valor;
  if (r.campo === "minutos") p.minutosPorSesion = r.valor;
  if (r.campo === "sentado") p.trabajoSentado = r.valor;
  if (r.campo === "zonas") p.zonasSensibles = r.valor;
  if (r.campo === "condiciones") p.condiciones = r.valor;
  if (r.campo === "sexo") p.sexo = r.valor;
  if (r.campo === "unidades") p.unidades = r.valor;
  return p;
}

/** Servicios en memoria con las mismas reglas que `data/inicio.ts`, para recorrer el inicio entero. */
function Arnes({
  inicial = vacio(),
  servicios,
  alCambiar,
}: {
  inicial?: EstadoInicio;
  servicios?: Partial<ServiciosInicio>;
  /** Recibe el estado "guardado" cada vez que cambia: sirve para recargar (montar de nuevo con lo mismo). */
  alCambiar?: (e: EstadoInicio) => void;
}) {
  const [e, setE] = useState<EstadoInicio>(inicial);
  useEffect(() => {
    alCambiar?.(e);
  }, [e, alCambiar]);
  const s: ServiciosInicio = {
    aceptarAviso: async () =>
      setE((x) => ({
        ...x,
        aviso: { version: AVISO_VERSION, fecha: 1 },
        perfil: x.perfil === null ? null : { ...x.perfil, avisoAceptado: { version: AVISO_VERSION, fecha: 1 } },
      })),
    // Como `data/inicio.ts`: solo la marca, nunca el número (D146).
    guardarMayorDeEdad: async () =>
      setE((x) => ({ ...x, perfil: x.perfil === null ? perfilBase() : { ...x.perfil, mayorDeEdad: true } })),
    // Como `data/inicio.ts`: la fila nueva queda como la última y lleva `sinEmbarazo` solo si la pregunta no estuvo.
    guardarAptitud: async (respuestas, id, sinEmbarazo) =>
      setE((x) => ({
        ...x,
        aptitudes: [
          ...x.aptitudes,
          {
            id,
            fecha: Math.max(0, ...x.aptitudes.map((a) => a.fecha)) + 1,
            respuestas,
            vistoBuenoMedico: false,
            ...(sinEmbarazo ? { sinEmbarazo: true as const } : {}),
          },
        ],
      })),
    marcarRecomendacionVista: async (id) => setE((x) => ({ ...x, recomendacionVista: id })),
    responderPerfil: async (r: RespuestaPerfil) =>
      setE((x) => {
        if (x.perfil === null) return x;
        return {
          ...x,
          perfil: aplicar(x.perfil, r),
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
/** El inicio con una ruta pública de Mis datos, como en `app/rutas.tsx`: Mis datos no pasa por el aviso. */
function ConMisDatos({ aceptarAviso }: { aceptarAviso: () => Promise<void> }) {
  return (
    <Switch>
      <Route path="/mis-datos">
        <h1>Mis datos</h1>
      </Route>
      <Route>
        <Arnes servicios={{ aceptarAviso }} />
      </Route>
    </Switch>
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
/**
 * Reloj falso (`performance`, `Date` y los temporizadores): en zonas y condiciones con "Ninguna" de entrada, "Continuar"
 * espera ESPERA_ENTRE_PREGUNTAS_MS desde que la pregunta está a la vista (DES-F1-08) y `pasarLaEspera` la hace correr
 * sin tocar nada.
 */
const conRelojFalso = () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["performance", "Date", "setTimeout", "clearTimeout"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });
};
const pasar = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const pasarLaEspera = () => pasar(ESPERA_ENTRE_PREGUNTAS_MS);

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
    const guardarMayorDeEdad = vi.fn();
    render(<Arnes servicios={{ guardarMayorDeEdad }} />);
    expect(screen.getByRole("heading", { name: AVISO.titulo })).toBeInTheDocument();
    expect(screen.queryByLabelText(/tu edad/i)).toBeNull();
    expect(guardarMayorDeEdad).not.toHaveBeenCalled();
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
      respondidas: ["sexo", "objetivo"],
    });
    render(<Arnes inicial={viejo} />);
    expect(screen.getByRole("heading", { name: AVISO.titulo })).toBeInTheDocument();
    tocar(boton(AVISO.boton));
    await esperar();
    expect(screen.getByRole("heading", { name: /nivel de experiencia/i })).toBeInTheDocument();
  });

  it("TST-F1-032 en el aviso nuevo está el enlace a los términos", () => {
    render(<Aviso alAceptar={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Términos y privacidad" })).toHaveAttribute("href", "/terminos");
  });

  it("TST-F1-032 TST-F1-048 el aviso muestra los puntos, 'Acepto' amarillo de ancho completo, los términos y el enlace a Mis datos, sin exportar ni borrar", () => {
    const aceptarAviso = vi.fn(async () => {});
    const lugar = memoryLocation({ path: "/" });
    render(
      <Router hook={lugar.hook}>
        <ConMisDatos aceptarAviso={aceptarAviso} />
      </Router>,
    );
    for (const punto of AVISO.puntos)
      expect(screen.getAllByRole("listitem").some((li) => li.textContent === punto)).toBe(true);
    expect(boton(AVISO.boton)).toHaveClass("primario", "ancho-completo");
    expect(screen.getByRole("link", { name: "Términos y privacidad" })).toBeInTheDocument();
    expect(screen.getByText(/Podés gestionar tus datos desde/)).toBeInTheDocument();
    const misDatos = screen.getByRole("link", { name: "Mis datos" });
    expect(misDatos).toHaveAttribute("href", "/mis-datos");
    expect(screen.queryByRole("button", { name: /Exportar/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Borrar/i })).toBeNull();
    fireEvent.click(misDatos);
    expect(screen.getByRole("heading", { name: "Mis datos" })).toBeInTheDocument();
    expect(aceptarAviso).not.toHaveBeenCalled();
  });

  it("TST-F1-048 el texto de 'Acepto' no cambia y es el único botón del aviso", () => {
    // Los textos se comparan con la spec en TST-F1-001: el rediseño no toca el texto aprobado ni su versión.
    expect(AVISO.boton).toBe("Acepto");
    render(<Aviso alAceptar={vi.fn()} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("TST-F1-049 al volver de Mis datos el aviso sigue sin aceptar y no se guardó ninguna aceptación", () => {
    const aceptarAviso = vi.fn(async () => {});
    const lugar = memoryLocation({ path: "/" });
    render(
      <Router hook={lugar.hook}>
        <ConMisDatos aceptarAviso={aceptarAviso} />
      </Router>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Mis datos" }));
    expect(screen.getByRole("heading", { name: "Mis datos" })).toBeInTheDocument();
    act(() => lugar.navigate("/"));
    expect(screen.getByRole("heading", { name: AVISO.titulo })).toBeInTheDocument();
    expect(screen.queryByLabelText(/tu edad/i)).toBeNull();
    expect(aceptarAviso).not.toHaveBeenCalled();
  });

  it("TST-F1-031 los términos muestran los 8 puntos con el contacto como placeholder visible, y vuelven en 1 toque", () => {
    render(<Terminos />);
    // El índice (DES-D4-19) suma su propia lista: los 8 puntos son los de la lista sin el `nav`.
    const puntos = screen.getAllByRole("listitem").filter((li) => li.closest("nav") === null);
    expect(puntos).toHaveLength(8);
    for (const p of TERMINOS.puntos) expect(screen.getByText(p.titulo, { selector: "strong" })).toBeInTheDocument();
    expect(screen.getByText(/NECESITA ACLARACIÓN: contacto/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute("href", "/");
    // TASK-D4-61: "Volver" va fuera del <main> (a 16 px del borde, como en las demás subpantallas).
    expect(screen.getByRole("main")).not.toContainElement(screen.getByRole("link", { name: "Volver" }));
  });
});

describe("índice de términos (REQ-F1-12, DES-D4-19)", () => {
  it("TST-F1-051 el índice trae un enlace por punto y cada uno lleva al punto de la misma pantalla", () => {
    render(<Terminos />);
    const indice = screen.getByRole("navigation", { name: "Índice de términos" });
    const enlaces = within(indice).getAllByRole("link");
    expect(enlaces).toHaveLength(TERMINOS.puntos.length);
    enlaces.forEach((a, i) => {
      expect(a).toHaveAttribute("href", `#punto-${i + 1}`);
      const punto = document.getElementById(`punto-${i + 1}`);
      expect(punto).not.toBeNull();
      expect(punto).toHaveAttribute("tabindex", "-1");
      expect(punto).toHaveTextContent(TERMINOS.puntos[i]?.titulo ?? "falta");
    });
    const tercero = enlaces[2];
    if (tercero === undefined) throw new Error("falta el enlace 3");
    fireEvent.click(tercero);
    expect(document.activeElement).toBe(document.getElementById("punto-3"));
    expect(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*html\s*\{\s*scroll-behavior:\s*smooth/.exec(css),
    ).not.toBeNull();
    expect(/\.terminos-indice a\s*\{[^}]*min-height:\s*44px/.exec(css)).not.toBeNull();
  });

  it("TST-F1-052 cada punto conserva su título y su texto aprobados, también con el índice", () => {
    render(<Terminos />);
    const puntos = screen.getAllByRole("listitem").filter((li) => li.id.startsWith("punto-"));
    expect(puntos).toHaveLength(TERMINOS.puntos.length);
    TERMINOS.puntos.forEach((p, i) => {
      const li = puntos[i];
      expect(li?.querySelector("strong")?.textContent).toBe(p.titulo);
      expect(li?.textContent).toBe(`${p.titulo} ${p.texto}`);
    });
    expect(screen.getByText(TERMINOS.borrador)).toBeInTheDocument();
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
    render(<Aptitud sexo="" alResponder={alResponder} />);
    expect(screen.getAllByRole("group")).toHaveLength(7);
    for (const r of screen.getAllByRole("radio")) expect(r).not.toBeChecked();
    for (let i = 1; i <= 7; i++) responder(i, "No");
    tocar(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith(
      [false, false, false, false, false, false, false],
      expect.any(String),
      false,
    );
  });

  it("TST-F1-009 con 6 de 7 respondidas señala la primera sin responder, mueve el foco y no avanza", async () => {
    const alResponder = vi.fn();
    render(<Aptitud sexo="" alResponder={alResponder} />);
    for (const i of [1, 2, 3, 5, 6, 7]) responder(i, "No");
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByText("Falta responder")).toBeInTheDocument();
    const cuarta = screen.getByRole("group", { name: /^4\. / });
    expect(cuarta.querySelector("input")).toHaveFocus();
  });

  it("TST-F1-028 al faltar una respuesta se anuncia por aria-live qué pregunta falta", async () => {
    render(<Aptitud sexo="" alResponder={vi.fn()} />);
    fireEvent.click(boton("Seguir"));
    await esperar();
    const vivo = document.querySelector("[aria-live='assertive']");
    expect(vivo?.textContent).toMatch(/Falta responder la pregunta 1/);
  });

  it("TST-F1-050 cada pregunta ofrece 'Sí' y 'No' como dos tarjetas de opción, la elegida con un tilde", () => {
    render(<Aptitud sexo="" alResponder={vi.fn()} />);
    const grupos = screen.getAllByRole("group");
    expect(grupos).toHaveLength(7);
    grupos.forEach((grupo, i) => {
      const tarjetas = Array.from(grupo.querySelectorAll("label.opcion"));
      expect(tarjetas.map((t) => t.textContent)).toEqual(["Sí", "No"]);
      for (const t of tarjetas) {
        const radio = t.querySelector("input[type='radio']");
        expect(radio).toHaveAttribute("name", `aptitud-${i}`);
        expect(radio).not.toBeChecked();
        expect(t).toHaveAttribute("data-elegida", "false");
        expect(t.querySelector(".opcion-tilde")).toBeNull();
      }
    });
    responder(3, "No");
    const [si, no] = Array.from(screen.getByRole("group", { name: /^3\. / }).querySelectorAll("label.opcion"));
    expect(no).toHaveAttribute("data-elegida", "true");
    expect(no?.querySelector(".opcion-tilde")).not.toBeNull();
    expect(si).toHaveAttribute("data-elegida", "false");
    expect(si?.querySelector(".opcion-tilde")).toBeNull();
    // Las dos tarjetas van en una fila.
    expect(/ul\.opciones-fila\s*\{[^}]*grid-template-columns:\s*1fr 1fr[^}]*\}/.exec(css)).not.toBeNull();
  });

  it("TST-F1-007 cada pregunta va en una tarjeta como los otros pasos, sigue siendo un fieldset con su legend y las preguntas no cambian (TASK-D4-62)", () => {
    render(<Aptitud sexo="" alResponder={vi.fn()} />);
    const grupos = screen.getAllByRole("group");
    expect(grupos).toHaveLength(APTITUD.preguntas.length);
    grupos.forEach((grupo, i) => {
      expect(grupo.tagName).toBe("FIELDSET");
      expect(grupo).toHaveClass("tarjeta", "aptitud-pregunta");
      // Sin la caja nativa en línea: el aspecto sale del tema.
      expect(grupo.getAttribute("style")).toBeNull();
      const leyenda = grupo.querySelector(":scope > legend");
      expect(leyenda).not.toBeNull();
      // Mismo texto y mismo orden que el catálogo; es el nombre del grupo para el lector de pantalla.
      expect(leyenda?.textContent).toBe(`${i + 1}. ${APTITUD.preguntas[i]}`);
      expect(grupo).toHaveAccessibleName(`${i + 1}. ${APTITUD.preguntas[i]}`);
      expect(grupo.querySelectorAll("input[type='radio']")).toHaveLength(2);
    });
    // La tarjeta no lleva borde y el título no corta el borde: la leyenda flota dentro de la tarjeta.
    expect(css).toMatch(/fieldset\.aptitud-pregunta\s*\{[^}]*border:\s*0/);
    expect(css).toMatch(/\.tarjeta\.aptitud-pregunta > legend\s*\{[^}]*float:\s*left;[^}]*width:\s*100%/);
  });

  it("TST-F1-008 un 'sí' muestra la recomendación de consultar a un médico y avisa del modo prudente antes de seguir", async () => {
    render(
      <Arnes
        inicial={vacio({ aviso: { version: AVISO_VERSION, fecha: 1 }, perfil: perfilBase(), respondidas: ["sexo"] })}
      />,
    );
    for (let i = 1; i <= 7; i++) responder(i, i === 5 ? "Sí" : "No");
    tocar(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("status")).toHaveTextContent(APTITUD.conSi);
    expect(screen.queryByRole("heading", { name: /objetivo/i })).toBeNull();
    tocar(boton("Seguir"));
    expect(screen.getByRole("heading", { name: /objetivo/i })).toBeInTheDocument();
  });

  it("TST-F1-126 un 'sí' en dolor de pecho dice que la fuerza queda en pausa y cuándo llamar a emergencias", async () => {
    render(
      <Arnes
        inicial={vacio({ aviso: { version: AVISO_VERSION, fecha: 1 }, perfil: perfilBase(), respondidas: ["sexo"] })}
      />,
    );
    for (let i = 1; i <= 7; i++) responder(i, i === 2 ? "Sí" : "No");
    tocar(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("status")).toHaveTextContent(APTITUD.conSintomas);
    expect(screen.getByRole("status")).toHaveTextContent(APTITUD.urgente);
    expect(screen.getByRole("status")).not.toHaveTextContent(APTITUD.conSi);
  });

  it("TST-F1-007 con 7 'no' no hay pantalla de recomendación: va derecho al perfil", async () => {
    render(
      <Arnes
        inicial={vacio({ aviso: { version: AVISO_VERSION, fecha: 1 }, perfil: perfilBase(), respondidas: ["sexo"] })}
      />,
    );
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

  it("TST-F1-012 la confirmación del visto bueno pone 'Cancelar' primero y con el foco, en una fila de botones", () => {
    const alConfirmar = vi.fn();
    render(<VistoBueno activo alConfirmar={alConfirmar} alVolverAResponder={vi.fn()} />);
    fireEvent.click(boton(/visto bueno de un médico/i));
    const dialogo = screen.getByRole("alertdialog", { name: "Confirmar el visto bueno" });
    const botones = within(dialogo).getAllByRole("button");
    expect(botones.map((b) => b.textContent)).toEqual(["Cancelar", "Confirmo"]);
    expect(botones[0]).toHaveFocus();
    expect(botones[0]?.parentElement).toHaveClass("fila-botones");
    expect(botones[1]?.parentElement).toBe(botones[0]?.parentElement);
    expect(alConfirmar).not.toHaveBeenCalled();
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
    vacio({
      aviso: { version: AVISO_VERSION, fecha: 1 },
      perfil: perfilBase(),
      aptitudes: [conSi],
      respondidas: ["sexo"],
      ...o,
    });
  const servicios = (o: Partial<ServiciosInicio> = {}): ServiciosInicio => ({
    aceptarAviso: vi.fn(),
    guardarMayorDeEdad: vi.fn(),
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
    render(<Aptitud sexo="" alResponder={alResponder} />);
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
  conRelojFalso();
  /** Elegir una tarjeta (no guarda) y tocar "Continuar" (guarda y avanza): 2 toques. Pasar la espera no es un toque. */
  const tarjeta = (texto: string | RegExp) => screen.getByLabelText(texto);
  const continuar = () => {
    pasarLaEspera();
    tocar(boton("Continuar"));
  };
  const opcion = async (texto: string | RegExp) => {
    tocar(tarjeta(texto));
    continuar();
    await esperar();
  };

  it("TST-F1-013 de aviso a perfil listo con gimnasio, 3 días, 45 minutos y lumbar: 33 toques o menos", async () => {
    toques = 0;
    render(<Arnes />);
    tocar(boton(AVISO.boton));
    await esperar();
    // Enfocar el campo es un toque y cada dígito escrito es otro.
    toques += 1 + "30".length;
    fireEvent.change(screen.getByLabelText(/tu edad/i), { target: { value: "30" } });
    tocar(boton("Seguir"));
    await esperar();
    // TASK-F1-15: el sexo va antes de la aptitud. Con "Hombre" son 2 toques y la aptitud tiene 6 preguntas (una menos).
    expect(screen.getByText("1 de 11")).toBeInTheDocument();
    await opcion("Hombre");
    expect(screen.getAllByRole("group")).toHaveLength(6);
    for (let i = 1; i <= 6; i++) {
      const grupo = screen.getByRole("group", { name: new RegExp(`^${i}\\. `) });
      const no = Array.from(grupo.querySelectorAll("label"))
        .find((l) => l.textContent === "No")
        ?.querySelector("input");
      if (no) tocar(no);
    }
    tocar(boton("Seguir"));
    await esperar();
    // DES-D4-16: cada pregunta de una opción es elegir la tarjeta y tocar "Continuar".
    await opcion(/^Fuerza/);
    await opcion(/^Intermedio/);
    await opcion("Gimnasio");
    await opcion("3");
    // D115: el horario es opcional; "Saltear" es 1 toque.
    pasarLaEspera();
    tocar(boton("Saltear"));
    await esperar();
    await opcion("45 minutos");
    await opcion("No");
    await opcion("Lumbar");
    // D114 y D129: condiciones con respuesta explícita; "Ninguna" ya viene marcada, así que alcanza con "Continuar".
    expect(tarjeta("Ninguna")).toBeChecked();
    continuar();
    await esperar();
    // Las unidades arrancan en kg: "Continuar" solo.
    continuar();
    await esperar();
    // REQ-F1-14: el resumen se confirma con un toque, que cuenta dentro de los 33.
    tocar(boton("Confirmar y ver mi plan"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    expect(toques).toBeLessThanOrEqual(33);
  });

  it("TST-F1-046 TST-F1-101 la primera pregunta (el sexo) muestra '1 de 11' con la barra, las opciones como tarjetas, 'Atrás' sin efecto y 'Continuar'", async () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase(),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
        })}
      />,
    );
    expect(screen.getByText("1 de 11")).toBeInTheDocument();
    const barra = screen.getByRole("progressbar");
    expect(barra).toHaveAttribute("aria-valuenow", "1");
    expect(barra).toHaveAttribute("aria-valuemax", "11");
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    for (const r of radios) {
      expect(r).not.toBeChecked();
      expect(r.closest("label")).toHaveClass("opcion");
    }
    const atras = boton("Atrás");
    expect(atras).toBeDisabled();
    fireEvent.click(atras);
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    expect(boton("Continuar")).toHaveClass("primario");
    fireEvent.click(tarjeta("Mujer"));
    expect(tarjeta("Mujer")).toBeChecked();
    expect(tarjeta("Mujer").closest("label")).toHaveAttribute("data-elegida", "true");
    expect(tarjeta("Mujer").closest("label")?.querySelector(".opcion-tilde")).not.toBeNull();
    // Elegir no guarda: sigue en la misma pregunta.
    expect(screen.getByText("1 de 11")).toBeInTheDocument();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByText("2 de 11")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    // La segunda pregunta ya tiene "Atrás": vuelve al sexo.
    expect(boton("Atrás")).toBeEnabled();
  });

  it("TST-F1-046 la barra del cuestionario se arma: cada pregunta suma un par de discos y el dibujo no se lee", async () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase(),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
        })}
      />,
    );
    const barra = screen.getByRole("progressbar", { name: "Progreso del cuestionario" });
    expect(barra.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(barra.querySelectorAll(".barra-semana-disco.cargado")).toHaveLength(2);
    fireEvent.click(tarjeta("Mujer"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    const despues = screen.getByRole("progressbar", { name: "Progreso del cuestionario" });
    expect(despues.querySelectorAll(".barra-semana-disco.cargado")).toHaveLength(4);
  });

  it("TST-F1-129 el objetivo ofrece cinco opciones, cada una con qué cambia; 'Perder grasa' no da metas de peso ni de calorías", async () => {
    const alResponder = vi.fn();
    render(<Perfil perfil={perfilBase()} respondidas={["sexo"]} alResponder={alResponder} />);
    const nombres = screen.getAllByRole("radio").map((r) => r.closest("label")?.textContent ?? "");
    expect(
      nombres.map((n) => n.replace(/^(Fuerza|Hipertrofia|Perder grasa|Movilidad y postura|Equilibrado).+$/, "$1")),
    ).toEqual(["Fuerza", "Hipertrofia", "Perder grasa", "Movilidad y postura", "Equilibrado"]);
    const grasa = nombres[2] ?? "";
    expect(grasa).toContain("Lo que comés pesa más que la rutina");
    expect(grasa).toContain("profesional");
    expect(grasa).not.toMatch(/\d|kg|calor/i);
    fireEvent.click(tarjeta(/^Perder grasa/));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "objetivo", valor: "perder grasa" });
  });

  it("TST-F1-046 elegir una tarjeta no guarda: 'Continuar' guarda la elegida una sola vez", async () => {
    const alResponder = vi.fn();
    render(<Perfil perfil={perfilBase()} respondidas={["sexo"]} alResponder={alResponder} />);
    fireEvent.click(tarjeta(/^Equilibrado/));
    fireEvent.click(tarjeta(/^Fuerza/));
    expect(alResponder).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "objetivo", valor: "fuerza" });
  });

  it("TST-F1-047 'Continuar' sin elegir pide 'Elegí una opción', lleva el foco al grupo, no avanza y no guarda", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar"]}
        alResponder={alResponder}
      />,
    );
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ELEGIR);
    expect(screen.getByRole("group", { name: /días por semana/i })).toHaveFocus();
    expect(screen.getByRole("heading", { name: /días por semana/i })).toBeInTheDocument();
    // Al elegir, el pedido se va.
    fireEvent.click(tarjeta("3"));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-046 al cambiar de pregunta el foco va al grupo de la pregunta nueva, y al abrir no se le roba", async () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase({ objetivo: "fuerza", lugar: "gimnasio" }),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
          respondidas: ["sexo", "objetivo"],
        })}
      />,
    );
    expect(screen.getByRole("group", { name: /nivel de experiencia/i })).not.toHaveFocus();
    fireEvent.click(tarjeta(/^Intermedio/));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("group", { name: /dónde entrenás/i })).toHaveFocus();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("group", { name: /nivel de experiencia/i })).toHaveFocus();
  });

  it("TST-F1-046 el pie con 'Atrás' y 'Continuar' queda pegado abajo y sus botones miden 44 px o más", () => {
    // Pegado abajo, encima de la navegación inferior del celular.
    expect(
      /\.pie-eleccion\s*\{[^}]*position:\s*sticky[^}]*bottom:\s*calc\(var\(--alto-nav\)[^}]*\}/.exec(css),
    ).not.toBeNull();
    render(<Perfil perfil={perfilBase()} respondidas={[]} alResponder={vi.fn()} />);
    const pie = boton("Continuar").parentElement;
    expect(pie).toHaveClass("pie-eleccion");
    expect(boton("Atrás").parentElement).toBe(pie);
    for (const b of [boton("Atrás"), boton("Continuar")])
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    expect(/\.opcion\s*\{[^}]*min-height:\s*44px[^}]*\}/.exec(css)).not.toBeNull();
  });

  it("TST-F1-014 en zonas, 'Continuar' sin marcar nada ni 'Ninguna' pide una respuesta y no avanza", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar", "dias", "horario", "minutos", "sentado"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    // D129: "Ninguna" viene marcada; para llegar a "sin marcar nada" se desmarca primero.
    fireEvent.click(tarjeta("Ninguna"));
    expect(screen.getAllByRole("checkbox").filter((c) => (c as HTMLInputElement).checked)).toEqual([]);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/zonas sensibles|Ninguna/);
    expect(screen.getByRole("group", { name: /zona sensible/i })).toHaveFocus();
  });

  it("TST-F1-015 casa sin nada marcado dice qué marcar y no avanza", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "casa" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getByRole("heading", { name: /equipo/i })).toBeInTheDocument();
    expect(screen.getByText("5 de 12")).toBeInTheDocument();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_EQUIPO);
    expect(tarjeta("Bandas")).toHaveAttribute("type", "checkbox");
    fireEvent.click(tarjeta("Bandas"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "equipo", valor: ["bandas", "sin banco"] });
  });

  it("TST-F1-124 con 'Banco o cajón firme' marcado se guarda el equipo solo, y el banco solo es sin equipo", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "casa" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar"]}
        alResponder={alResponder}
      />,
    );
    fireEvent.click(tarjeta("Banco o cajón firme"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "equipo", valor: ["sin equipo"] });
    fireEvent.click(boton("Atrás"));
    fireEvent.click(tarjeta("Mancuernas"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "equipo", valor: ["mancuernas"] });
  });

  it("TST-F1-132 'Sin equipo' es la primera opción, desmarca el resto y se guarda", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "casa" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getAllByRole("checkbox")[0]).toBe(tarjeta("Sin equipo"));
    fireEvent.click(tarjeta("Bandas"));
    fireEvent.click(tarjeta("Sin equipo"));
    expect(tarjeta("Bandas")).not.toBeChecked();
    expect(tarjeta("Sin equipo")).toBeChecked();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "equipo", valor: ["sin equipo", "sin banco"] });
  });

  it("TST-F1-016 marcar 'Ninguna' desmarca lumbar y rodilla, y marcar una zona desmarca 'Ninguna'", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar", "dias", "horario", "minutos", "sentado"]}
        alResponder={alResponder}
      />,
    );
    fireEvent.click(tarjeta("Lumbar"));
    fireEvent.click(tarjeta("Rodilla"));
    fireEvent.click(tarjeta("Ninguna"));
    expect(tarjeta("Lumbar")).not.toBeChecked();
    expect(tarjeta("Rodilla")).not.toBeChecked();
    expect(tarjeta("Ninguna")).toBeChecked();
    fireEvent.click(tarjeta("Lumbar"));
    expect(tarjeta("Ninguna")).not.toBeChecked();
    fireEvent.click(tarjeta("Ninguna"));
    expect(alResponder).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-017 si respondió hasta 'días por semana' (y el horario, que va después), al volver ve 'minutos por sesión' con las respuestas anteriores intactas", () => {
    // TST-F1-017 (0.15.1): después de los días va el horario; con el horario ya respondido, sigue minutos.
    const estado = vacio({
      aviso: { version: AVISO_VERSION, fecha: 1 },
      perfil: perfilBase({ objetivo: "fuerza", experiencia: "intermedio", lugar: "gimnasio", diasPorSemana: 3 }),
      aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
      respondidas: ["sexo", "objetivo", "experiencia", "lugar", "dias", "horario"],
    });
    render(<Arnes inicial={estado} />);
    expect(screen.getByRole("heading", { name: /minutos por sesión/i })).toBeInTheDocument();
    expect(primeraSinResponder(estado.respondidas, "gimnasio")).toBe("minutos");
  });

  it("TST-F1-013 las unidades son dos tarjetas con kg elegido de entrada: 'Continuar' guarda kg con un solo toque", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={[
          "objetivo",
          "experiencia",
          "lugar",
          "dias",
          "horario",
          "minutos",
          "sentado",
          "zonas",
          "condiciones",
          "sexo",
        ]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(tarjeta("kg")).toBeChecked();
    expect(tarjeta("kg").closest("label")).toHaveClass("opcion");
    fireEvent.click(boton("Continuar"));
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
          respondidas: [
            "objetivo",
            "experiencia",
            "lugar",
            "dias",
            "horario",
            "minutos",
            "sentado",
            "zonas",
            "condiciones",
            "sexo",
            "unidades",
          ],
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
          respondidas: [
            "objetivo",
            "experiencia",
            "lugar",
            "dias",
            "horario",
            "minutos",
            "sentado",
            "zonas",
            "condiciones",
            "sexo",
          ],
        })}
      />,
    );
    expect(screen.queryByRole("heading", { name: "Tu plan" })).toBeNull();
    expect(screen.getByRole("heading", { name: /qué unidad/i })).toBeInTheDocument();
  });

  it("TST-F1-017 si guardar una respuesta falla, se avisa sin datos y se puede reintentar", async () => {
    const alResponder = vi
      .fn<(r: RespuestaPerfil) => Promise<void>>()
      .mockRejectedValueOnce(new Error("ARGFIT-D2-GENERACION casi-secreto"))
      .mockResolvedValueOnce(undefined);
    render(<Perfil perfil={perfilBase()} respondidas={["sexo"]} alResponder={alResponder} />);
    fireEvent.click(tarjeta(/^Fuerza/));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(document.body.textContent).not.toContain("casi-secreto");
    // Lo elegido se conserva: reintentar es tocar "Continuar" otra vez.
    expect(tarjeta(/^Fuerza/)).toBeChecked();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-027 todos los botones y opciones del inicio miden 44 px o más de alto", () => {
    render(<Perfil perfil={perfilBase()} respondidas={[]} alResponder={vi.fn()} />);
    for (const b of screen.getAllByRole("button"))
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    for (const r of screen.getAllByRole("radio")) expect(r.closest("label")).toHaveClass("opcion");
    expect(/\.opcion\s*\{[^}]*min-height:\s*44px[^}]*\}/.exec(css)).not.toBeNull();
    cleanup();
    render(<Aviso alAceptar={vi.fn()} />);
    for (const b of screen.getAllByRole("button"))
      expect(Number.parseInt(b.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
  });

  it("TST-F1-016 el sexo se elige con tarjetas y 'Saltear' guarda el sexo vacío y lo da por respondido", async () => {
    const alResponder = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={[
          "objetivo",
          "experiencia",
          "lugar",
          "dias",
          "horario",
          "minutos",
          "sentado",
          "zonas",
          "condiciones",
        ]}
        alResponder={alResponder}
      />,
    );
    expect(tarjeta("Prefiero no decirlo").closest("label")).toHaveClass("opcion");
    fireEvent.click(boton("Saltear"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "sexo", valor: "" });
  });
});

describe("volver y resumen del cuestionario (REQ-F1-14)", () => {
  conRelojFalso();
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
        condiciones: [ZONA_NINGUNA],
        ...o,
      }),
      aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
      respondidas,
    });
  const TODAS = [
    "sexo",
    "objetivo",
    "experiencia",
    "lugar",
    "dias",
    "horario",
    "minutos",
    "sentado",
    "zonas",
    "condiciones",
    "unidades",
  ];
  const tarjeta = (texto: string | RegExp) => screen.getByLabelText(texto);

  it("TST-F1-035 el título de cada pregunta mide como el de Edad y Aptitud: un h1 sin tamaño en línea", () => {
    render(<Arnes inicial={base(["sexo", "objetivo", "experiencia", "lugar"])} />);
    const titulo = screen.getByRole("heading", { level: 1, name: "¿Cuántos días por semana querés entrenar?" });
    expect(titulo.getAttribute("style")).toBeNull();
  });

  it("TST-F1-035 'Atrás' muestra la pregunta anterior con su respuesta marcada y, al elegir otra y continuar, sigue sin perder nada", async () => {
    render(<Arnes inicial={base(["sexo", "objetivo", "experiencia", "lugar"])} />);
    expect(screen.getByRole("heading", { name: "¿Cuántos días por semana querés entrenar?" })).toBeInTheDocument();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: "¿Dónde entrenás?" })).toBeInTheDocument();
    expect(tarjeta("Gimnasio")).toBeChecked();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: "¿Qué nivel de experiencia tenés?" })).toBeInTheDocument();
    expect(tarjeta(/^Intermedio/)).toBeChecked();
    fireEvent.click(tarjeta(/^Avanzado/));
    fireEvent.click(boton("Continuar"));
    await esperar();
    // Sigue por la ya respondida (lugar, con su respuesta) y después la primera que falta.
    expect(screen.getByRole("heading", { name: "¿Dónde entrenás?" })).toBeInTheDocument();
    expect(tarjeta("Gimnasio")).toBeChecked();
    pasarLaEspera();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "¿Cuántos días por semana querés entrenar?" })).toBeInTheDocument();
    fireEvent.click(boton("Atrás"));
    fireEvent.click(boton("Atrás"));
    expect(tarjeta(/^Avanzado/)).toBeChecked();
    fireEvent.click(boton("Atrás"));
    expect(tarjeta(/^Fuerza/)).toBeChecked();
  });

  it("TST-F1-035 desde la cuarta pregunta, 'Atrás' muestra la tercera con su respuesta y, al elegir otra y continuar, llega a la cuarta sin perder las demás", async () => {
    render(<Arnes inicial={base(["sexo", "objetivo", "experiencia", "lugar"])} />);
    expect(screen.getByText("5 de 11")).toBeInTheDocument();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByText("4 de 11")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "¿Dónde entrenás?" })).toBeInTheDocument();
    expect(tarjeta("Gimnasio")).toBeChecked();
    // Otra respuesta en la tercera: la cuarta pasa a ser el equipo de casa (la cadena cambia por la respuesta nueva).
    fireEvent.click(tarjeta("Casa"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByText("5 de 12")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "¿Qué equipo tenés en casa?" })).toBeInTheDocument();
    // Las demás respuestas siguen: la tercera con lo nuevo, la segunda y la primera como estaban.
    fireEvent.click(boton("Atrás"));
    expect(tarjeta("Casa")).toBeChecked();
    fireEvent.click(boton("Atrás"));
    expect(tarjeta(/^Intermedio/)).toBeChecked();
    fireEvent.click(boton("Atrás"));
    expect(tarjeta(/^Fuerza/)).toBeChecked();
  });

  it("TST-F1-035 TST-F1-101 en la primera pregunta (el sexo) 'Atrás' está deshabilitado y no hace nada", () => {
    render(<Arnes inicial={base([])} />);
    expect(boton("Atrás")).toBeDisabled();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Volver" })).toBeNull();
  });

  it("TST-F1-036 el resumen lista las respuestas, cambiar una vuelve al resumen con el valor nuevo y confirmar sigue al plan", async () => {
    render(<Arnes inicial={base(TODAS.slice(0, -1))} />);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tu plan" })).toBeNull();
    expect(screen.getByText("45 minutos")).toBeInTheDocument();
    fireEvent.click(boton("Cambiar: minutos por sesión"));
    expect(tarjeta("45 minutos")).toBeChecked();
    fireEvent.click(tarjeta("30 minutos"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.getByText("30 minutos")).toBeInTheDocument();
    fireEvent.click(boton("Confirmar y ver mi plan"));
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
  });

  it("TST-F1-036 al cambiar desde el resumen, 'Atrás' vuelve al resumen sin guardar lo elegido", async () => {
    render(<Arnes inicial={base(TODAS.slice(0, -1))} />);
    fireEvent.click(boton("Continuar"));
    await esperar();
    fireEvent.click(boton("Cambiar: minutos por sesión"));
    expect(boton("Atrás")).toBeEnabled();
    fireEvent.click(tarjeta("30 minutos"));
    fireEvent.click(boton("Atrás"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.getByText("45 minutos")).toBeInTheDocument();
    expect(screen.queryByText("30 minutos")).toBeNull();
  });

  it("TST-F1-037 cambiar el lugar a casa pide el equipo antes de volver al resumen y sin equipo no deja seguir", async () => {
    render(<Arnes inicial={base(TODAS.slice(0, -1))} />);
    fireEvent.click(boton("Continuar"));
    await esperar();
    fireEvent.click(boton("Cambiar: dónde entrenás"));
    fireEvent.click(tarjeta("Casa"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "¿Qué equipo tenés en casa?" })).toBeInTheDocument();
    pasarLaEspera();
    fireEvent.click(boton("Continuar"));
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

describe("codo y muñeca, condiciones y horario en el cuestionario (REQ-F1-17, REQ-F1-18, REQ-F1-19)", () => {
  conRelojFalso();
  const tarjeta = (texto: string | RegExp) => screen.getByLabelText(texto);
  const hasta = (campo: string) => {
    const orden = [
      "sexo",
      "objetivo",
      "experiencia",
      "lugar",
      "dias",
      "horario",
      "minutos",
      "sentado",
      "zonas",
      "condiciones",
    ];
    return orden.slice(0, orden.indexOf(campo));
  };
  const enPregunta = (campo: string, alResponder = vi.fn()) => {
    render(<Perfil perfil={perfilBase({ lugar: "gimnasio" })} respondidas={hasta(campo)} alResponder={alResponder} />);
    return alResponder;
  };

  it("TST-F1-058 la pregunta de zonas ofrece 'Codo' y 'Muñeca' por separado, sin 'Codo y muñeca', y marcar solo 'Muñeca' guarda la muñeca", async () => {
    const alResponder = enPregunta("zonas");
    expect(tarjeta("Codo")).toHaveAttribute("type", "checkbox");
    expect(tarjeta("Muñeca")).toHaveAttribute("type", "checkbox");
    expect(screen.queryByLabelText(/codo y muñeca/i)).toBeNull();
    fireEvent.click(tarjeta("Muñeca"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: ["muñeca"] });
  });

  it("TST-F1-062 la pregunta de condiciones va después de zonas, con la ayuda debajo del título y el detalle en la tarjeta; marcar 'Hiperlaxitud' y continuar la guarda", async () => {
    const alResponder = enPregunta("condiciones");
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    expect(screen.getByText(AYUDA_CONDICIONES)).toBeInTheDocument();
    const hiper = CONDICIONES.find((c) => c.id === "hiperlaxitud");
    expect(screen.getByText(hiper?.detalle ?? "")).toBeInTheDocument();
    expect(screen.getByText("10 de 11")).toBeInTheDocument();
    fireEvent.click(tarjeta(/^Hiperlaxitud/));
    expect(alResponder).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] });
  });

  it("TST-F1-063 'Continuar' sin marcar nada en condiciones pide una respuesta, no avanza y no guarda", async () => {
    const alResponder = enPregunta("condiciones");
    // D129: "Ninguna" viene marcada; para llegar a "sin marcar nada" se desmarca primero.
    fireEvent.click(tarjeta("Ninguna"));
    expect(screen.getAllByRole("checkbox").filter((c) => (c as HTMLInputElement).checked)).toEqual([]);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_CONDICIONES);
    expect(screen.getByRole("group", { name: PREGUNTA_CONDICIONES })).toHaveFocus();
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
  });

  it("TST-F1-062 'Ninguna' es excluyente con la hiperlaxitud y se guarda sola", async () => {
    const alResponder = enPregunta("condiciones");
    fireEvent.click(tarjeta(/^Hiperlaxitud/));
    fireEvent.click(tarjeta("Ninguna"));
    expect(tarjeta(/^Hiperlaxitud/)).not.toBeChecked();
    expect(tarjeta("Ninguna")).toBeChecked();
    fireEvent.click(tarjeta(/^Hiperlaxitud/));
    expect(tarjeta("Ninguna")).not.toBeChecked();
    fireEvent.click(tarjeta("Ninguna"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "condiciones", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-067 la pregunta de horario va después de días: elegir 18:30 y continuar guarda 18:30", async () => {
    const alResponder = enPregunta("horario");
    expect(screen.getByText("6 de 11")).toBeInTheDocument();
    const campo = screen.getByLabelText(/hora/i);
    expect(campo).toHaveAttribute("type", "time");
    fireEvent.change(campo, { target: { value: "18:30" } });
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "horario", valor: "18:30" });
  });

  it.each(["", "25:00", "18:75", "tarde"])(
    "TST-F1-068 con '%s' en el horario, 'Continuar' lo rechaza con el formato y no guarda nada",
    async (valor) => {
      const alResponder = enPregunta("horario");
      fireEvent.change(screen.getByLabelText(/hora/i), { target: { value: valor } });
      fireEvent.click(boton("Continuar"));
      await esperar();
      expect(alResponder).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_HORARIO);
      expect(screen.getByRole("alert")).toHaveTextContent("HH:MM");
    },
  );

  it("TST-F1-070 'Saltear' en el horario guarda sin horario con 1 toque y pasa a la pregunta siguiente", async () => {
    const estado = vacio({
      aviso: { version: AVISO_VERSION, fecha: 1 },
      perfil: perfilBase({ objetivo: "fuerza", experiencia: "intermedio", lugar: "gimnasio", diasPorSemana: 3 }),
      aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
      respondidas: hasta("horario"),
    });
    const responder = vi.fn(async (_r: RespuestaPerfil) => undefined);
    render(<Arnes inicial={estado} servicios={{ responderPerfil: responder }} />);
    toques = 0;
    tocar(boton("Saltear"));
    await esperar();
    expect(toques).toBe(1);
    expect(responder).toHaveBeenCalledTimes(1);
    expect(responder).toHaveBeenCalledWith({ campo: "horario", valor: "" });
  });

  it("TST-F1-070 con el servicio en memoria, 'Saltear' lleva a 'minutos por sesión' y el resumen dice 'Sin horario'", async () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase({ objetivo: "fuerza", experiencia: "intermedio", lugar: "gimnasio", diasPorSemana: 3 }),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
          respondidas: hasta("horario"),
        })}
      />,
    );
    fireEvent.click(boton("Saltear"));
    await esperar();
    expect(screen.getByRole("heading", { name: /minutos por sesión/i })).toBeInTheDocument();
  });

  it("TST-F1-066 con el perfil listo de la versión anterior, al abrir ve solo la pregunta de condiciones, después el resumen con sus datos y después el plan", async () => {
    // Lo que deja la migración 2: todas las respuestas anteriores, "horario" marcado y condiciones sin responder.
    const anteriores = ["sexo", "objetivo", "experiencia", "lugar", "dias", "horario", "minutos", "sentado", "zonas"];
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase({
            objetivo: "fuerza",
            experiencia: "intermedio",
            lugar: "gimnasio",
            diasPorSemana: 3,
            minutosPorSesion: 45,
            zonasSensibles: ["codo", "muñeca"],
            sexo: "mujer",
          }),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
          respondidas: [...anteriores, "unidades"],
        })}
      />,
    );
    expect(screen.queryByRole("heading", { name: "Tu plan" })).toBeNull();
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    // D129: sin responder, "Ninguna" ya viene marcada: "Continuar" la guarda, pasada la espera desde que se ve (DES-F1-08).
    expect(tarjeta("Ninguna")).toBeChecked();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    pasarLaEspera();
    fireEvent.click(boton("Continuar"));
    await esperar();
    // Ninguna otra pregunta: directo al resumen, con los datos anteriores.
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.getByText("45 minutos")).toBeInTheDocument();
    expect(screen.getByText("Codo, Muñeca")).toBeInTheDocument();
    expect(screen.getByText("Sin horario")).toBeInTheDocument();
    expect(
      within(screen.getByText("Condiciones").closest("div") as HTMLElement).getByText("Ninguna"),
    ).toBeInTheDocument();
    fireEvent.click(boton("Confirmar y ver mi plan"));
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
  });
});

describe("pregunta opcional de series de aproximación (REQ-F1-16, DES-F1-05)", () => {
  const CASILLA = /^Proponerme series de aproximación/;
  const enNivel = (o: Partial<PerfilGuardado> = {}, respondidas: string[] = ["sexo", "objetivo"]) => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockResolvedValue(undefined);
    render(
      <Perfil perfil={perfilBase({ objetivo: "fuerza", ...o })} respondidas={respondidas} alResponder={alResponder} />,
    );
    expect(screen.getByRole("heading", { name: "¿Qué nivel de experiencia tenés?" })).toBeInTheDocument();
    return alResponder;
  };

  it("TST-F1-053 con 'Intermedio' aparece la casilla marcada con la frase de qué son; 'Continuar' guarda nivel y preferencia en una respuesta", async () => {
    const alResponder = enNivel();
    expect(screen.queryByLabelText(CASILLA)).toBeNull();
    fireEvent.click(screen.getByLabelText(/^Intermedio/));
    const casilla = screen.getByLabelText(CASILLA);
    expect(casilla).toHaveAttribute("type", "checkbox");
    expect(casilla).toBeChecked();
    expect(casilla.closest("label")).toHaveTextContent(/antes de la primera serie pesada con barra.*No se registran\./);
    expect(alResponder).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "experiencia", valor: "intermedio", seriesAproximacion: true });
  });

  it("TST-F1-053 al desmarcar la casilla y continuar la preferencia queda en no", async () => {
    const alResponder = enNivel();
    fireEvent.click(screen.getByLabelText(/^Avanzado/));
    fireEvent.click(screen.getByLabelText(CASILLA));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "experiencia", valor: "avanzado", seriesAproximacion: false });
  });

  it("TST-F1-053 en el inicio entero la casilla no suma pantallas: después del nivel sigue el lugar", async () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase(),
          aptitudes: [
            {
              id: "a",
              fecha: 1,
              respuestas: [false, false, false, false, false, false, false],
              vistoBuenoMedico: false,
            },
          ],
          respondidas: ["sexo", "objetivo"],
        })}
      />,
    );
    const total = screen.getByRole("progressbar", { name: "Progreso del cuestionario" }).getAttribute("aria-valuemax");
    fireEvent.click(screen.getByLabelText(/^Intermedio/));
    fireEvent.click(screen.getByLabelText(CASILLA));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "¿Dónde entrenás?" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Progreso del cuestionario" })).toHaveAttribute(
      "aria-valuemax",
      total,
    );
  });

  it("TST-F1-053 si la persona las había apagado, al volver a la pregunta la casilla aparece sin marcar", () => {
    const perfil = perfilBase({ objetivo: "fuerza", experiencia: "intermedio", sinAproximacion: true });
    render(<Perfil perfil={perfil} respondidas={["sexo", "objetivo", "experiencia"]} alResponder={vi.fn()} />);
    // Con la pregunta ya respondida el cuestionario sigue en la próxima: se vuelve con "Atrás".
    fireEvent.click(boton("Atrás"));
    expect(screen.getByLabelText(/^Intermedio/)).toBeChecked();
    expect(screen.getByLabelText(CASILLA)).not.toBeChecked();
  });

  it("TST-F1-054 con 'Principiante' también se ofrece, y lo desmarcado sigue al cambiar de nivel", async () => {
    const alResponder = enNivel();
    fireEvent.click(screen.getByLabelText(/^Principiante/));
    expect(screen.getByLabelText(CASILLA)).toBeChecked();
    fireEvent.click(screen.getByLabelText(CASILLA));
    fireEvent.click(screen.getByLabelText(/^Intermedio/));
    fireEvent.click(screen.getByLabelText(/^Principiante/));
    expect(screen.getByLabelText(CASILLA)).not.toBeChecked();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({
      campo: "experiencia",
      valor: "principiante",
      seriesAproximacion: false,
    });
  });
});

/** El cuestionario con su propio estado: cada respuesta guardada pasa a la pregunta que sigue, como en `Inicio`. */
function ConEstado({
  inicial,
  respondidasIniciales,
  alResponder,
}: {
  inicial: PerfilGuardado;
  respondidasIniciales: string[];
  alResponder: (r: RespuestaPerfil) => Promise<void>;
}) {
  const [respondidas, setRespondidas] = useState(respondidasIniciales);
  return (
    <Perfil
      perfil={inicial}
      respondidas={respondidas}
      alResponder={async (r) => {
        await alResponder(r);
        setRespondidas((x) => [...x, r.campo]);
      }}
    />
  );
}

type DatosPerfil = { perfil: PerfilGuardado; respondidas: string[] };
/** `Perfil` con sus datos en estado; `alMontar` le da al test con qué cambiarlos. */
function ConDemora({
  inicial,
  alResponder,
  alMontar,
}: {
  inicial: DatosPerfil;
  alResponder: (r: RespuestaPerfil) => Promise<void>;
  alMontar: (mostrar: (e: DatosPerfil) => void) => void;
}) {
  const [e, setE] = useState(inicial);
  alMontar(setE);
  return <Perfil perfil={e.perfil} respondidas={e.respondidas} alResponder={alResponder} />;
}
/**
 * El cuestionario como lo monta `Inicio` sobre `useLiveQuery`: `alResponder` resuelve, pero el perfil y las respondidas
 * nuevos llegan recién cuando el test llama a `llegan()`.
 */
function conDemora(perfil: PerfilGuardado, respondidas: string[], { aMano = false }: { aMano?: boolean } = {}) {
  // Con `aMano`, cada guardado queda sin resolver hasta que el test llama a `resolver()`: así los datos pueden llegar
  // antes de que resuelva (`llegan()` primero) o no llegar nunca (no llamar a `llegan()`).
  const sinResolver: (() => void)[] = [];
  const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>();
  if (aMano) alResponder.mockImplementation(() => new Promise<void>((ok) => sinResolver.push(ok)));
  else alResponder.mockResolvedValue(undefined);
  let mostrar: (e: DatosPerfil) => void = () => {};
  render(
    <ConDemora
      inicial={{ perfil, respondidas }}
      alResponder={alResponder}
      alMontar={(m) => {
        mostrar = m;
      }}
    />,
  );
  const llegan = () =>
    act(() => {
      let p = perfil;
      let hechas = respondidas;
      for (const [r] of alResponder.mock.calls) {
        p = aplicar(p, r);
        if (!hechas.includes(r.campo)) hechas = [...hechas, r.campo];
      }
      mostrar({ perfil: p, respondidas: hechas });
    });
  const resolver = () =>
    act(async () => {
      for (const ok of sinResolver.splice(0)) ok();
    });
  return { alResponder, llegan, resolver };
}
/** Si alguna vez se guardó "ninguna" en ese campo. */
const guardoNinguna = (alResponder: { mock: { calls: [RespuestaPerfil][] } }, campo: "zonas" | "condiciones") =>
  alResponder.mock.calls.some(([r]) => r.campo === campo && r.valor.includes(ZONA_NINGUNA));

describe('"Ninguna" primera y marcada de entrada (REQ-F1-05, REQ-F1-18, DES-F1-08)', () => {
  conRelojFalso();
  const tarjeta = (texto: string | RegExp) => screen.getByLabelText(texto);
  const orden = [
    "sexo",
    "objetivo",
    "experiencia",
    "lugar",
    "dias",
    "horario",
    "minutos",
    "sentado",
    "zonas",
    "condiciones",
  ];
  const hasta = (campo: string) => orden.slice(0, orden.indexOf(campo));
  const enPregunta = (campo: string, o: Partial<PerfilGuardado> = {}, respondidas = hasta(campo)) => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockResolvedValue(undefined);
    const perfil = perfilBase({ lugar: "gimnasio", ...o });
    render(<Perfil perfil={perfil} respondidas={respondidas} alResponder={alResponder} />);
    return { alResponder, perfil };
  };
  const casillas = () => screen.getAllByRole("checkbox") as HTMLInputElement[];
  const APTITUD_NO = [{ id: "a", fecha: 1 }];

  it("TST-F1-089 zonas sin responder: 'Ninguna' es la primera, viene marcada con la línea de ayuda y recién 'Continuar' la guarda", async () => {
    const { alResponder, perfil } = enPregunta("zonas");
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    const lista = casillas();
    expect(lista[0]).toBe(tarjeta("Ninguna"));
    expect(lista.filter((c) => c.checked)).toEqual([tarjeta("Ninguna")]);
    expect(screen.getByText(AYUDA_NINGUNA)).toBeInTheDocument();
    // PV-35 (TASK-D4-74): comillas tipográficas en lo que se ve.
    expect(AYUDA_NINGUNA).toContain("“Ninguna”");
    expect(AYUDA_NINGUNA).not.toContain('"');
    // Es solo el estado de la pantalla: no se guardó nada y todavía no se puede entrenar.
    expect(alResponder).not.toHaveBeenCalled();
    expect(perfil.zonasSensibles).toEqual([]);
    expect(faltaParaEntrenar(perfil, APTITUD_NO)).toContain("zonas");
    // Recién mostrada, con "Ninguna" de entrada: "Continuar" espera (DES-F1-08).
    pasarLaEspera();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-089 con las zonas ya respondidas se muestra lo guardado, sin 'Ninguna' marcada de más ni la línea de ayuda", () => {
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio", zonasSensibles: ["lumbar"] })}
        respondidas={hasta("condiciones")}
        alResponder={vi.fn()}
      />,
    );
    // La pregunta abierta es condiciones; "Atrás" vuelve a zonas, ya respondida.
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    expect(casillas().filter((c) => c.checked)).toEqual([tarjeta("Lumbar")]);
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(screen.queryByText(AYUDA_NINGUNA)).toBeNull();
  });

  it("TST-F1-090 con 'Ninguna' de entrada, marcar 'Lumbar' la desmarca sola y 'Continuar' guarda solo la lumbar", async () => {
    const { alResponder } = enPregunta("zonas");
    expect(tarjeta("Ninguna")).toBeChecked();
    fireEvent.click(tarjeta("Lumbar"));
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(tarjeta("Lumbar")).toBeChecked();
    expect(alResponder).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: ["lumbar"] });
  });

  it("TST-F1-091 desmarcar 'Ninguna' deja la lista vacía y 'Continuar' pide la respuesta, no avanza y no guarda", async () => {
    const { alResponder } = enPregunta("zonas");
    fireEvent.click(tarjeta("Ninguna"));
    expect(casillas().filter((c) => c.checked)).toEqual([]);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/zonas sensibles/);
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /zona sensible/i })).toHaveFocus();
  });

  it("TST-F1-091 con el servicio en memoria, desmarcar 'Ninguna' y continuar no guarda nada ni da zonas por respondida", async () => {
    const responder = vi.fn(async (_r: RespuestaPerfil) => undefined);
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase({ objetivo: "fuerza", experiencia: "intermedio", lugar: "gimnasio", diasPorSemana: 3 }),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
          respondidas: hasta("zonas"),
        })}
        servicios={{ responderPerfil: responder }}
      />,
    );
    fireEvent.click(tarjeta("Ninguna"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(responder).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
  });

  it("TST-F1-092 condiciones sin responder: 'Ninguna' primera y marcada, con las dos ayudas; 'Continuar' sin cambiar nada guarda 'ninguna'", async () => {
    const { alResponder, perfil } = enPregunta("condiciones");
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    const lista = casillas();
    expect(lista[0]).toBe(tarjeta("Ninguna"));
    expect(lista.filter((c) => c.checked)).toEqual([tarjeta("Ninguna")]);
    expect(screen.getByText(AYUDA_CONDICIONES)).toBeInTheDocument();
    expect(screen.getByText(AYUDA_NINGUNA)).toBeInTheDocument();
    expect(alResponder).not.toHaveBeenCalled();
    expect(perfil.condiciones).toEqual([]);
    pasarLaEspera();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "condiciones", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-092 si antes marca 'Hiperlaxitud', 'Ninguna' se desmarca y se guarda solo la hiperlaxitud", async () => {
    const { alResponder } = enPregunta("condiciones");
    fireEvent.click(tarjeta(/^Hiperlaxitud/));
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(alResponder).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] });
  });

  const dobleToque = async (desde: string, elegirAntes: () => void) => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockResolvedValue(undefined);
    render(
      <ConEstado
        inicial={perfilBase({ lugar: "gimnasio" })}
        respondidasIniciales={hasta(desde)}
        alResponder={alResponder}
      />,
    );
    elegirAntes();
    fireEvent.click(boton("Continuar"));
    await esperar();
    // El segundo toque del doble toque cae en la pantalla nueva, sin que pase el tiempo.
    fireEvent.click(boton("Continuar"));
    await esperar();
    return alResponder;
  };
  it("TST-F1-089 un doble toque en 'Continuar' desde la pregunta anterior no guarda las zonas sin verlas; pasada la espera, sí", async () => {
    const alResponder = await dobleToque("sentado", () => fireEvent.click(tarjeta("No")));
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "sentado", valor: false });
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    expect(tarjeta("Ninguna")).toBeChecked();
    pasarLaEspera();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "zonas", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-092 un doble toque en 'Continuar' desde zonas no guarda las condiciones sin verlas; pasada la espera, sí", async () => {
    const alResponder = await dobleToque("zonas", () => fireEvent.click(tarjeta("Lumbar")));
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: ["lumbar"] });
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    expect(tarjeta("Ninguna")).toBeChecked();
    pasar(ESPERA_ENTRE_PREGUNTAS_MS - 1);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    pasar(1);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "condiciones", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-090 marcar 'Rodilla' y continuar con datos lentos: pasa a condiciones, un toque repetido no guarda nada y 'Atrás' muestra 'Rodilla', nunca 'Ninguna'", async () => {
    const { alResponder, llegan } = conDemora(perfilBase({ lugar: "gimnasio" }), hasta("zonas"));
    fireEvent.click(tarjeta("Rodilla"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: ["rodilla"] });
    // Guardado, aunque el perfil nuevo todavía no llegó: ya se ve la pregunta siguiente, con su propia espera.
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    expect(boton("Continuar")).toHaveAttribute("data-espera", "true");
    // El toque repetido cae dentro de la espera: no guarda nada.
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    // Al volver, lo guardado: "Rodilla", sin "Ninguna".
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    expect(tarjeta("Rodilla")).toBeChecked();
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(boton("Continuar")).not.toHaveAttribute("data-espera");
    pasar(2000);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "zonas", valor: ["rodilla"] });
    await llegan();
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    expect(guardoNinguna(alResponder, "zonas")).toBe(false);
  });

  it("TST-F1-092 TST-F1-101 marcar 'Hiperlaxitud' y continuar con datos lentos: un toque repetido mientras guarda no guarda nada, pasa a la unidad y 'Atrás' muestra la hiperlaxitud, nunca 'Ninguna'", async () => {
    // TASK-F1-15: después de condiciones ya no va el sexo (pasó a ser la primera pregunta) sino la unidad, que trae kg
    // elegido de entrada; por eso el toque repetido se prueba mientras el guardado sigue sin resolver.
    const { alResponder, llegan, resolver } = conDemora(perfilBase({ lugar: "gimnasio" }), hasta("condiciones"), {
      aMano: true,
    });
    fireEvent.click(tarjeta(/^Hiperlaxitud/));
    fireEvent.click(boton("Continuar"));
    await esperar();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] });
    await resolver();
    expect(screen.getByRole("heading", { name: /qué unidad/i })).toBeInTheDocument();
    expect(alResponder).toHaveBeenCalledTimes(1);
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    expect(tarjeta(/^Hiperlaxitud/)).toBeChecked();
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(boton("Continuar")).not.toHaveAttribute("data-espera");
    pasar(2000);
    fireEvent.click(boton("Continuar"));
    await esperar();
    await resolver();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] });
    await llegan();
    expect(screen.getByRole("heading", { name: /qué unidad/i })).toBeInTheDocument();
    expect(guardoNinguna(alResponder, "condiciones")).toBe(false);
  });

  it("TST-F1-090 con datos que no llegan: lumbar guardada, 'Atrás' hasta 'sentado' y 'Continuar' vuelve a zonas con 'Lumbar', y nunca se guarda 'Ninguna' encima", async () => {
    const { alResponder } = conDemora(perfilBase({ lugar: "gimnasio" }), hasta("zonas"));
    fireEvent.click(tarjeta("Lumbar"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "zonas", valor: ["lumbar"] });
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    expect(tarjeta("Lumbar")).toBeChecked();
    expect(tarjeta("Ninguna")).not.toBeChecked();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: /sentado/i })).toBeInTheDocument();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "sentado", valor: false });
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    expect(tarjeta("Lumbar")).toBeChecked();
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(screen.queryByText(AYUDA_NINGUNA)).toBeNull();
    pasar(2000);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "zonas", valor: ["lumbar"] });
    expect(guardoNinguna(alResponder, "zonas")).toBe(false);
  });

  it("TST-F1-090 con datos que no llegan: lumbar guardada, cambiada a rodilla por 'Atrás', y al volver otra vez se ve 'Rodilla'", async () => {
    const { alResponder } = conDemora(perfilBase({ lugar: "gimnasio" }), hasta("zonas"));
    fireEvent.click(tarjeta("Lumbar"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    fireEvent.click(boton("Atrás"));
    fireEvent.click(tarjeta("Lumbar"));
    fireEvent.click(tarjeta("Rodilla"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "zonas", valor: ["rodilla"] });
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: /zona sensible/i })).toBeInTheDocument();
    expect(casillas().filter((c) => c.checked)).toEqual([tarjeta("Rodilla")]);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "zonas", valor: ["rodilla"] });
    expect(guardoNinguna(alResponder, "zonas")).toBe(false);
  });

  it("TST-F1-090 con datos que no llegan, tras guardar zonas ya está en condiciones y lo que toca cuenta (no queda una pantalla muda)", async () => {
    const { alResponder } = conDemora(perfilBase({ lugar: "gimnasio" }), hasta("zonas"));
    fireEvent.click(tarjeta("Lumbar"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    fireEvent.click(tarjeta(/^Hiperlaxitud/));
    expect(tarjeta(/^Hiperlaxitud/)).toBeChecked();
    expect(tarjeta("Ninguna")).not.toBeChecked();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] });
    // TASK-F1-15: el sexo ya no va después de condiciones; sigue la unidad de carga.
    expect(screen.getByRole("heading", { name: /qué unidad/i })).toBeInTheDocument();
  });

  it("TST-F1-092 si los datos de zonas llegan antes de que resuelva el guardado, la hiperlaxitud marcada en condiciones sigue marcada y se guarda", async () => {
    const { alResponder, llegan, resolver } = conDemora(perfilBase({ lugar: "gimnasio" }), hasta("zonas"), {
      aMano: true,
    });
    fireEvent.click(tarjeta("Lumbar"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    await llegan();
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    fireEvent.click(tarjeta(/^Hiperlaxitud/));
    expect(tarjeta(/^Hiperlaxitud/)).toBeChecked();
    await resolver();
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    expect(tarjeta(/^Hiperlaxitud/)).toBeChecked();
    expect(tarjeta("Ninguna")).not.toBeChecked();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] });
    expect(guardoNinguna(alResponder, "condiciones")).toBe(false);
  });

  it("TST-F1-092 al abrir directo en condiciones sin responder, un 'Continuar' inmediato no guarda 'Ninguna'; pasada la espera, sí", async () => {
    const { alResponder } = enPregunta("condiciones");
    expect(tarjeta("Ninguna")).toBeChecked();
    expect(boton("Continuar")).toHaveAttribute("data-espera", "true");
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    pasar(ESPERA_ENTRE_PREGUNTAS_MS - 1);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    pasar(1);
    expect(boton("Continuar")).not.toHaveAttribute("data-espera");
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "condiciones", valor: [ZONA_NINGUNA] });
  });

  it("TST-F1-089 al abrir directo en zonas sin responder, un 'Continuar' inmediato no guarda 'Ninguna'; tocar una tarjeta no espera", async () => {
    const { alResponder } = enPregunta("zonas");
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    // Con una elección de la persona en pantalla no hay espera.
    fireEvent.click(tarjeta("Lumbar"));
    expect(boton("Continuar")).not.toHaveAttribute("data-espera");
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: ["lumbar"] });
  });

  it("TST-F1-089 zonas sin responder pero con zonas ya guardadas (respaldo importado): muestra lo guardado, sin 'Ninguna' ni la ayuda", async () => {
    const { alResponder } = enPregunta("zonas", { zonasSensibles: ["rodilla"] });
    expect(casillas().filter((c) => c.checked)).toEqual([tarjeta("Rodilla")]);
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(screen.queryByText(AYUDA_NINGUNA)).toBeNull();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "zonas", valor: ["rodilla"] });
  });

  it("TST-F1-092 condiciones sin responder pero ya guardadas (respaldo importado): muestra lo guardado, sin 'Ninguna' ni la ayuda", async () => {
    const { alResponder } = enPregunta("condiciones", { condiciones: ["hiperlaxitud"] });
    expect(casillas().filter((c) => c.checked)).toEqual([tarjeta(/^Hiperlaxitud/)]);
    expect(tarjeta("Ninguna")).not.toBeChecked();
    expect(screen.getByText(AYUDA_CONDICIONES)).toBeInTheDocument();
    expect(screen.queryByText(AYUDA_NINGUNA)).toBeNull();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] });
  });
});

describe("vista efectiva del cuestionario: datos con lo guardado en la pantalla encima (DES-F1-08)", () => {
  it("TST-F1-090 lo guardado en la pantalla gana sobre los datos viejos y 'ninguna' nunca aparece si no se guardó", () => {
    const viejo = perfilBase({ lugar: "gimnasio", zonasSensibles: [] });
    const locales: RespuestaPerfil[] = [
      { campo: "zonas", valor: ["lumbar"] },
      { campo: "zonas", valor: ["rodilla"] },
    ];
    expect(perfilEfectivo(viejo, locales).zonasSensibles).toEqual(["rodilla"]);
    expect(respondidasEfectivas(["objetivo"], locales)).toEqual(["objetivo", "zonas"]);
    expect(perfilEfectivo(viejo, []).zonasSensibles).toEqual([]);
  });

  it("TST-F1-056 cambiar de nivel sin la casilla conserva la preferencia de aproximación, y con la casilla la cambia", () => {
    const viejo = perfilBase({ experiencia: "intermedio", sinAproximacion: true });
    const sinCasilla = perfilEfectivo(viejo, [{ campo: "experiencia", valor: "principiante" }]);
    expect(sinCasilla).toMatchObject({ experiencia: "principiante", sinAproximacion: true });
    const con = perfilEfectivo(viejo, [{ campo: "experiencia", valor: "principiante", seriesAproximacion: true }]);
    expect(con.sinAproximacion).toBe(false);
  });

  it("TST-F1-037 pasar de casa a gimnasio vacía el equipo y lo deja sin responder; volver a casa lo vuelve a pedir", () => {
    const viejo = perfilBase({ lugar: "casa", equipo: ["bandas"] });
    const hasta = ["sexo", "objetivo", "experiencia", "lugar", "equipo"];
    const aGimnasio: RespuestaPerfil[] = [{ campo: "lugar", valor: "gimnasio" }];
    expect(perfilEfectivo(viejo, aGimnasio).equipo).toEqual([]);
    expect(respondidasEfectivas(hasta, aGimnasio)).not.toContain("equipo");
    const yCasa: RespuestaPerfil[] = [...aGimnasio, { campo: "lugar", valor: "casa" }];
    expect(primeraSinResponder(respondidasEfectivas(hasta, yCasa), perfilEfectivo(viejo, yCasa).lugar)).toBe("equipo");
  });
});

describe("series de aproximación en un grupo aparte (REQ-F1-16, DES-F1-08)", () => {
  const CASILLA = /^Proponerme series de aproximación/;
  const enNivel = () =>
    render(
      <Perfil perfil={perfilBase({ objetivo: "fuerza" })} respondidas={["sexo", "objetivo"]} alResponder={vi.fn()} />,
    );

  it("TST-F1-093 con 'Avanzado' la casilla va en el grupo 'Opcional', fuera del grupo de niveles y separado de él", () => {
    enNivel();
    const niveles = screen.getByRole("group", { name: "¿Qué nivel de experiencia tenés?" });
    fireEvent.click(screen.getByLabelText(/^Avanzado/));
    const opcional = screen.getByRole("group", { name: "Opcional" });
    expect(within(opcional).getByRole("heading", { level: 2, name: "Opcional" })).toBeInTheDocument();
    expect(within(opcional).getByLabelText(CASILLA)).toHaveAttribute("type", "checkbox");
    expect(within(niveles).queryByLabelText(CASILLA)).toBeNull();
    expect(niveles.contains(opcional)).toBe(false);
    // Debajo de los tres niveles: después del grupo de la pregunta en el documento.
    expect(niveles.compareDocumentPosition(opcional) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(opcional).toHaveClass("grupo-opcional");
    // Separado por el espacio entre tarjetas y una línea fina con el color de borde del tema.
    const regla = /\.grupo-opcional\s*\{[^}]*\}/.exec(css)?.[0] ?? "";
    expect(regla).toMatch(/margin-top:\s*var\(--espacio-tarjetas\)/);
    expect(regla).toMatch(/padding-top:\s*var\(--espacio-tarjetas\)/);
    expect(regla).toMatch(/border-top:\s*1px solid var\(--borde\)/);
  });

  it("TST-F1-093 sin un nivel elegido no existe el grupo 'Opcional'; con 'Principiante', sí", () => {
    enNivel();
    expect(screen.queryByRole("group", { name: "Opcional" })).toBeNull();
    expect(screen.queryByLabelText(CASILLA)).toBeNull();
    fireEvent.click(screen.getByLabelText(/^Principiante/));
    expect(within(screen.getByRole("group", { name: "Opcional" })).getByLabelText(CASILLA)).toBeInTheDocument();
  });
});

describe("minutos por sesión a medida en el cuestionario (REQ-F1-22, DES-F1-08)", () => {
  const hastaMinutos = ["sexo", "objetivo", "experiencia", "lugar", "dias", "horario"];
  const enMinutos = (o: Partial<PerfilGuardado> = {}, respondidas = hastaMinutos) => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockResolvedValue(undefined);
    render(
      <Perfil perfil={perfilBase({ lugar: "gimnasio", ...o })} respondidas={respondidas} alResponder={alResponder} />,
    );
    expect(screen.getByRole("heading", { name: /minutos por sesión/i })).toBeInTheDocument();
    return alResponder;
  };
  const campoMinutos = () => screen.getByLabelText("Minutos por sesión") as HTMLInputElement;

  it("TST-F1-094 cuatro tarjetas con radio; 'Personalizado' muestra '−', el campo en 90 con 'min' y '+', y 'Continuar' guarda 90", async () => {
    const alResponder = enMinutos();
    const radios = screen.getAllByRole("radio").map((r) => r.closest("label")?.textContent);
    expect(radios).toEqual(["30 minutos", "45 minutos", "60 minutos", "Personalizado"]);
    expect(screen.queryByLabelText("Minutos por sesión")).toBeNull();
    fireEvent.click(screen.getByLabelText("Personalizado"));
    const campo = campoMinutos();
    expect(campo).toHaveValue("90");
    expect(campo).toHaveAttribute("inputmode", "numeric");
    const fila = campo.parentElement as HTMLElement;
    expect(fila).toHaveClass("paso-equipo-fila");
    expect(within(fila).getByRole("button", { name: "Restar 5 minutos" })).toBeInTheDocument();
    expect(within(fila).getByRole("button", { name: "Sumar 5 minutos" })).toBeInTheDocument();
    expect(within(fila).getByText("min")).toBeInTheDocument();
    expect(alResponder).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith({ campo: "minutos", valor: 90 });
  });

  it("TST-F1-094 '−' y '+' cambian de a 5 sin salir de 20 a 180, y el campo admite cualquier entero del rango", async () => {
    const alResponder = enMinutos();
    fireEvent.click(screen.getByLabelText("Personalizado"));
    fireEvent.click(boton("Sumar 5 minutos"));
    expect(campoMinutos()).toHaveValue("95");
    fireEvent.click(boton("Restar 5 minutos"));
    fireEvent.click(boton("Restar 5 minutos"));
    expect(campoMinutos()).toHaveValue("85");
    fireEvent.change(campoMinutos(), { target: { value: String(MINUTOS_MIN + 2) } });
    fireEvent.click(boton("Restar 5 minutos"));
    expect(campoMinutos()).toHaveValue(String(MINUTOS_MIN));
    fireEvent.click(boton("Restar 5 minutos"));
    expect(campoMinutos()).toHaveValue(String(MINUTOS_MIN));
    fireEvent.change(campoMinutos(), { target: { value: String(MINUTOS_MAX - 1) } });
    fireEvent.click(boton("Sumar 5 minutos"));
    expect(campoMinutos()).toHaveValue(String(MINUTOS_MAX));
    fireEvent.click(boton("Sumar 5 minutos"));
    expect(campoMinutos()).toHaveValue(String(MINUTOS_MAX));
    fireEvent.change(campoMinutos(), { target: { value: "47" } });
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "minutos", valor: 47 });
  });

  it("TST-F1-094 con el servicio en memoria, 'Personalizado' con 90 llega al resumen con '90 minutos'", async () => {
    render(
      <Arnes
        inicial={vacio({
          aviso: { version: AVISO_VERSION, fecha: 1 },
          perfil: perfilBase({
            objetivo: "fuerza",
            experiencia: "intermedio",
            lugar: "gimnasio",
            diasPorSemana: 3,
            zonasSensibles: [ZONA_NINGUNA],
            condiciones: [ZONA_NINGUNA],
          }),
          aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
          respondidas: [...hastaMinutos, "sentado", "zonas", "condiciones", "unidades"],
        })}
      />,
    );
    fireEvent.click(screen.getByLabelText("Personalizado"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.getByText("90 minutos")).toBeInTheDocument();
  });

  it("TST-F1-094 un perfil guardado con 90 muestra 'Personalizado' elegido con 90 al volver con 'Atrás'", () => {
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio", minutosPorSesion: 90 })}
        respondidas={[...hastaMinutos, "minutos"]}
        alResponder={vi.fn()}
      />,
    );
    // La pregunta abierta es la siguiente; "Atrás" vuelve a minutos, ya respondida.
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: /minutos por sesión/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Personalizado")).toBeChecked();
    expect(campoMinutos()).toHaveValue("90");
  });

  it("TST-F1-094 un perfil guardado con 120 (no el de entrada) muestra 'Personalizado' elegido con 120 al volver con 'Atrás'", () => {
    expect(MINUTOS_DE_ENTRADA).not.toBe(120);
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio", minutosPorSesion: 120 })}
        respondidas={[...hastaMinutos, "minutos"]}
        alResponder={vi.fn()}
      />,
    );
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: /minutos por sesión/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Personalizado")).toBeChecked();
    expect(campoMinutos()).toHaveValue("120");
  });

  it.each(["", "abc", "19", "181", "45,5", "45.5"])(
    "TST-F1-095 con '%s' en 'Personalizado', 'Continuar' dice el rango, no avanza y no guarda",
    async (valor) => {
      const alResponder = enMinutos();
      fireEvent.click(screen.getByLabelText("Personalizado"));
      fireEvent.change(campoMinutos(), { target: { value: valor } });
      fireEvent.click(boton("Continuar"));
      await esperar();
      expect(alResponder).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_MINUTOS);
      expect(screen.getByRole("heading", { name: /minutos por sesión/i })).toBeInTheDocument();
      // Accesible: el campo queda marcado como inválido, descrito por el mensaje y con el foco.
      const campo = campoMinutos();
      expect(campo).toHaveAttribute("aria-invalid", "true");
      expect(campo).toHaveAccessibleDescription(MENSAJE_MINUTOS);
      expect(document.getElementById(campo.getAttribute("aria-describedby") ?? "")).toBe(screen.getByRole("alert"));
      expect(campo).toHaveFocus();
    },
  );
});

describe("el sexo antes de la aptitud y la pregunta de embarazo según el sexo (TASK-F1-15)", () => {
  const EMBARAZO = /embarazada/;
  const conEdad = (o: Partial<EstadoInicio> = {}) =>
    vacio({ aviso: { version: AVISO_VERSION, fecha: 1 }, perfil: perfilBase(), ...o });
  const grupos = () => screen.getAllByRole("group");
  /** Responde "No" en todas las preguntas a la vista y toca "Seguir". */
  const todasNo = async () => {
    for (const g of grupos()) {
      const no = Array.from(g.querySelectorAll("label"))
        .find((l) => l.textContent === "No")
        ?.querySelector("input");
      if (no) fireEvent.click(no);
    }
    fireEvent.click(boton("Seguir"));
    await esperar();
  };

  it("TST-F1-101 con aviso y edad, sin sexo ni aptitud, el inicio pide el sexo (1 de 11, 'Atrás' deshabilitado) y después la aptitud", async () => {
    const guardarAptitud = vi.fn(async () => undefined);
    render(<Arnes inicial={conEdad()} servicios={{ guardarAptitud }} />);
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
    expect(screen.getByText("1 de 11")).toBeInTheDocument();
    expect(boton("Atrás")).toBeDisabled();
    // Las mismas opciones de siempre y "Saltear".
    for (const s of ["Mujer", "Hombre", "Prefiero no decirlo"]) expect(screen.getByLabelText(s)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Mujer"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    // Nunca asoma la pregunta siguiente del perfil antes de la aptitud.
    expect(screen.queryByRole("heading", { name: /objetivo/i })).toBeNull();
    await todasNo();
    expect(guardarAptitud).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-101 al guardar el sexo con datos lentos, la pantalla sigue en el sexo hasta que llega la aptitud (no asoma el objetivo)", async () => {
    const alResponder = vi.fn(async (_r: RespuestaPerfil) => undefined);
    render(<Perfil perfil={perfilBase()} respondidas={[]} alResponder={alResponder} soloCampo="sexo" />);
    fireEvent.click(screen.getByLabelText("Hombre"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledWith({ campo: "sexo", valor: "hombre" });
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /objetivo/i })).toBeNull();
  });

  it("TST-F1-101 retomar: con aviso y edad sin sexo cae en el sexo; con el sexo respondido y sin aptitud cae en la aptitud", () => {
    const { unmount } = render(<Arnes inicial={conEdad()} />);
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    unmount();
    render(<Arnes inicial={conEdad({ perfil: perfilBase({ sexo: "mujer" }), respondidas: ["sexo"] })} />);
    expect(screen.getByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(grupos()).toHaveLength(7);
  });

  it("TST-F1-101 con la aptitud respondida, el perfil sigue en el objetivo (2 de 11) y 'Atrás' vuelve al sexo con lo elegido", async () => {
    render(
      <Arnes
        inicial={conEdad({
          perfil: perfilBase({ sexo: "mujer" }),
          respondidas: ["sexo"],
          aptitudes: [{ id: "a", fecha: 1, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
        })}
      />,
    );
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    expect(screen.getByText("2 de 11")).toBeInTheDocument();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Mujer")).toBeChecked();
  });

  it("TST-F1-102 con 'Hombre' no aparece la pregunta de embarazo: 6 preguntas numeradas 1 a 6, el intro dice 6 y se guardan 7 respuestas con la de embarazo en no", async () => {
    const guardarAptitud = vi.fn(async (_r: boolean[], _id: string, _sinEmbarazo: boolean) => undefined);
    render(<Arnes inicial={conEdad()} servicios={{ guardarAptitud }} />);
    fireEvent.click(screen.getByLabelText("Hombre"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(grupos()).toHaveLength(6);
    expect(screen.queryByText(EMBARAZO)).toBeNull();
    const visibles = APTITUD.preguntas.filter((p) => !EMBARAZO.test(p));
    grupos().forEach((g, i) => {
      expect(g).toHaveAccessibleName(`${i + 1}. ${visibles[i]}`);
    });
    expect(screen.getByText(/respondé estas 6 preguntas/)).toBeInTheDocument();
    expect(screen.queryByText(/estas 7 preguntas/)).toBeNull();
    await todasNo();
    expect(guardarAptitud).toHaveBeenCalledTimes(1);
    const respuestas: boolean[] = guardarAptitud.mock.calls[0]?.[0] ?? [];
    expect(respuestas).toHaveLength(APTITUD.preguntas.length);
    expect(respuestas.every((r) => r === false)).toBe(true);
    expect(respuestas[APTITUD.preguntas.findIndex((p) => EMBARAZO.test(p))]).toBe(false);
    // La fila guarda que la pregunta de embarazo no estuvo a la vista.
    expect(guardarAptitud.mock.calls[0]?.[2]).toBe(true);
  });

  it("TST-F1-102 con 'Hombre', 'Seguir' sin responder cuenta solo las visibles: la que falta se anuncia con su número a la vista", async () => {
    const alResponder = vi.fn();
    render(<Aptitud sexo="hombre" alResponder={alResponder} />);
    // Responde todas menos la sexta a la vista (la última del catálogo, que con hombre es la 6).
    for (const g of grupos().slice(0, 5)) {
      const no = Array.from(g.querySelectorAll("label"))
        .find((l) => l.textContent === "No")
        ?.querySelector("input");
      if (no) fireEvent.click(no);
    }
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    expect(screen.getAllByText("Falta responder")).toHaveLength(1);
    expect(document.querySelector("[aria-live='assertive']")?.textContent).toMatch(/Falta responder la pregunta 6$/);
    expect(screen.getByRole("group", { name: /^6\. / }).querySelector("input")).toHaveFocus();
  });

  it.each(["Mujer", "Prefiero no decirlo", "Saltear"])(
    "TST-F1-103 con '%s' aparece la pregunta de embarazo: 7 preguntas, el intro dice 7 y se guarda lo elegido",
    async (opcion) => {
      const guardarAptitud = vi.fn(async (_r: boolean[], _id: string, _sinEmbarazo: boolean) => undefined);
      render(<Arnes inicial={conEdad()} servicios={{ guardarAptitud }} />);
      if (opcion === "Saltear") fireEvent.click(boton("Saltear"));
      else {
        fireEvent.click(screen.getByLabelText(opcion));
        fireEvent.click(boton("Continuar"));
      }
      await esperar();
      expect(grupos()).toHaveLength(7);
      expect(screen.getByText(EMBARAZO)).toBeInTheDocument();
      expect(screen.getByText(APTITUD.intro)).toBeInTheDocument();
      const embarazo = screen.getByRole("group", { name: EMBARAZO });
      expect(embarazo).toHaveAccessibleName(/^6\. /);
      for (const g of grupos()) {
        const valor = g === embarazo ? "Sí" : "No";
        const radio = Array.from(g.querySelectorAll("label"))
          .find((l) => l.textContent === valor)
          ?.querySelector("input");
        if (radio) fireEvent.click(radio);
      }
      fireEvent.click(boton("Seguir"));
      await esperar();
      const respuestas: boolean[] = guardarAptitud.mock.calls[0]?.[0] ?? [];
      expect(respuestas).toHaveLength(7);
      expect(respuestas.filter(Boolean)).toHaveLength(1);
      expect(respuestas[APTITUD.preguntas.findIndex((p) => EMBARAZO.test(p))]).toBe(true);
      // Con la pregunta a la vista la fila no lleva la marca.
      expect(guardarAptitud.mock.calls[0]?.[2]).toBe(false);
    },
  );

  const COMPLETAS = [
    "sexo",
    "objetivo",
    "experiencia",
    "lugar",
    "dias",
    "horario",
    "minutos",
    "sentado",
    "zonas",
    "condiciones",
  ];
  const perfilCompleto = (sexo: string) =>
    perfilBase({
      sexo,
      objetivo: "fuerza",
      experiencia: "intermedio",
      lugar: "gimnasio",
      diasPorSemana: 3,
      minutosPorSesion: 45,
      zonasSensibles: [ZONA_NINGUNA],
      condiciones: [ZONA_NINGUNA],
    });
  /** El perfil entero, también la unidad (la última pregunta). */
  const TODO = [...COMPLETAS, "unidades"];
  /** Una respuesta de aptitud dada sin la pregunta de embarazo a la vista (sexo "hombre"). */
  const sinEmbarazo = {
    id: "a",
    fecha: 1,
    respuestas: Array(7).fill(false),
    vistoBuenoMedico: false,
    sinEmbarazo: true as const,
  };

  it("TST-F1-104 camino 'Atrás' desde el objetivo: con la aptitud respondida como 'Hombre', cambiar a 'Mujer' pide la aptitud con las 7 y, al responderla, sigue en el objetivo", async () => {
    let guardado: EstadoInicio | undefined;
    render(<Arnes inicial={conEdad()} alCambiar={(e) => (guardado = e)} />);
    fireEvent.click(screen.getByLabelText("Hombre"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(grupos()).toHaveLength(6);
    await todasNo();
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    expect(guardado?.aptitudes.at(-1)?.sinEmbarazo).toBe(true);
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Mujer"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(grupos()).toHaveLength(7);
    expect(screen.getByText(EMBARAZO)).toBeInTheDocument();
    expect(screen.getByText(APTITUD.intro)).toBeInTheDocument();
    await todasNo();
    // La fila nueva no lleva la marca: ya no falta nada y el cuestionario sigue donde estaba.
    expect(guardado?.aptitudes).toHaveLength(2);
    expect(guardado?.aptitudes.at(-1)).not.toHaveProperty("sinEmbarazo");
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
  });

  it("TST-F1-104 recargar después de pasar de 'Hombre' a 'Mujer' sigue pidiendo la aptitud con las 7 (sale de lo guardado, no de la pantalla)", async () => {
    let guardado: EstadoInicio | undefined;
    const { unmount } = render(
      <Arnes
        inicial={conEdad({ perfil: perfilCompleto("hombre"), aptitudes: [sinEmbarazo], respondidas: ["sexo"] })}
        alCambiar={(e) => (guardado = e)}
      />,
    );
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    fireEvent.click(boton("Atrás"));
    fireEvent.click(screen.getByLabelText("Mujer"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(grupos()).toHaveLength(7);
    // Cierra la app sin responder y la vuelve a abrir: el mismo estado guardado.
    unmount();
    const recargado = guardado;
    if (recargado === undefined) throw new Error("sin estado");
    expect(recargado.perfil?.sexo).toBe("mujer");
    const { unmount: cerrar } = render(<Arnes inicial={recargado} />);
    expect(screen.getByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(grupos()).toHaveLength(7);
    expect(screen.getByText(EMBARAZO)).toBeInTheDocument();
    cerrar();
    // Con el perfil completo también: el resumen o el plan no se ven antes de responder.
    render(<Arnes inicial={{ ...recargado, respondidas: TODO }} />);
    expect(screen.getByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tu plan" })).toBeNull();
  });

  it("TST-F1-104 con todo completo, la aptitud sin la pregunta de embarazo y el sexo en 'Mujer', el inicio pide el cuestionario y al responderlo muestra lo de antes", async () => {
    const guardarAptitud = vi.fn(async (_r: boolean[], _id: string, _s: boolean) => undefined);
    const estado = conEdad({ perfil: perfilCompleto("mujer"), aptitudes: [sinEmbarazo], respondidas: TODO });
    // Para el arranque el inicio no está completo y pide algo (Protegida monta `Inicio`).
    expect(inicioCompleto(estado)).toBe(false);
    expect(inicioPideAlgo(estado)).toBe(true);
    render(<Arnes inicial={estado} />);
    expect(grupos()).toHaveLength(7);
    await todasNo();
    expect(screen.getByRole("heading", { name: "Tu plan" })).toBeInTheDocument();
    // Con el servicio a mano: lo guarda una sola vez, con las 7 a la vista.
    cleanup();
    render(<Arnes inicial={estado} servicios={{ guardarAptitud }} />);
    await todasNo();
    expect(guardarAptitud).toHaveBeenCalledTimes(1);
    expect(guardarAptitud.mock.calls[0]?.[2]).toBe(false);
  });

  it.each([
    ["hombre", false],
    ["mujer", true],
    ["prefiero no decirlo", true],
    ["", true],
  ])(
    "TST-F1-104 con la última aptitud sin la pregunta de embarazo y sexo '%s', el arranque pide algo: %s",
    (sexo, pide) => {
      const estado = conEdad({ perfil: perfilCompleto(sexo), aptitudes: [sinEmbarazo], respondidas: TODO });
      expect(inicioPideAlgo(estado)).toBe(pide);
      expect(inicioCompleto(estado)).toBe(!pide);
      // Una fila de antes (sin la marca) mostró las 7: nunca pide.
      const { sinEmbarazo: _marca, ...vieja } = sinEmbarazo;
      expect(inicioPideAlgo({ ...estado, aptitudes: [vieja] })).toBe(false);
    },
  );

  it("TST-F1-104 en el resumen, pasar el sexo de 'Hombre' a 'Mujer' vuelve a pedir la aptitud con la pregunta de embarazo y después vuelve al resumen", async () => {
    let guardado: EstadoInicio | undefined;
    render(
      <Arnes
        inicial={conEdad({ perfil: perfilCompleto("hombre"), aptitudes: [sinEmbarazo], respondidas: COMPLETAS })}
        alCambiar={(e) => (guardado = e)}
      />,
    );
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    fireEvent.click(boton("Cambiar: sexo"));
    fireEvent.click(screen.getByLabelText("Mujer"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(grupos()).toHaveLength(7);
    expect(screen.getByText(EMBARAZO)).toBeInTheDocument();
    await todasNo();
    expect(guardado?.aptitudes.at(-1)).not.toHaveProperty("sinEmbarazo");
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
  });

  it("TST-F1-104 en el resumen, pasar de 'Mujer' a 'Hombre' no vuelve a pedir la aptitud", async () => {
    render(
      <Arnes
        inicial={conEdad({
          perfil: perfilCompleto("mujer"),
          aptitudes: [{ id: "a", fecha: 1, respuestas: Array(7).fill(false), vistoBuenoMedico: false }],
          respondidas: COMPLETAS,
        })}
      />,
    );
    fireEvent.click(boton("Continuar"));
    await esperar();
    fireEvent.click(boton("Cambiar: sexo"));
    fireEvent.click(screen.getByLabelText("Hombre"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("heading", { name: "Revisá tus respuestas" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Antes de entrenar" })).toBeNull();
  });

  it("TST-F1-104 guardada sin la pregunta de embarazo, si el sexo pasa a 'Mujer' con el cuestionario abierto la respuesta nueva va con otro id (si no, no se guardaría y se pediría sin fin)", async () => {
    const alResponder = vi.fn<(r: boolean[], id: string, sinEmbarazo: boolean) => Promise<void>>().mockResolvedValue();
    const { rerender } = render(<Aptitud sexo="hombre" alResponder={alResponder} />);
    const todasNo = () => {
      for (const g of screen.getAllByRole("group")) {
        const no = Array.from(g.querySelectorAll("label"))
          .find((l) => l.textContent === "No")
          ?.querySelector("input");
        if (no && !(no as HTMLInputElement).checked) fireEvent.click(no);
      }
    };
    todasNo();
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder.mock.calls[0]?.[2]).toBe(true);
    // Otra pestaña pasa el sexo a "mujer": el inicio sigue mostrando el cuestionario, ahora con la de embarazo.
    rerender(<Aptitud sexo="mujer" alResponder={alResponder} />);
    todasNo();
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder.mock.calls[1]?.[2]).toBe(false);
    expect(alResponder.mock.calls[1]?.[1]).not.toBe(alResponder.mock.calls[0]?.[1]);
    // Con el mismo conjunto a la vista, otro toque (un reintento) sigue con el mismo id.
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder.mock.calls[2]?.[1]).toBe(alResponder.mock.calls[1]?.[1]);
  });

  it("TST-F1-007 · TST-F1-104 si guardar falla y el sexo no cambia, el reintento usa el mismo id aunque la pantalla se vuelva a dibujar", async () => {
    const alResponder = vi
      .fn<(r: boolean[], id: string, sinEmbarazo: boolean) => Promise<void>>()
      .mockRejectedValueOnce(new Error("x"))
      .mockResolvedValue();
    const { rerender } = render(<Aptitud sexo="hombre" alResponder={alResponder} />);
    for (const g of screen.getAllByRole("group")) {
      const no = Array.from(g.querySelectorAll("label"))
        .find((l) => l.textContent === "No")
        ?.querySelector("input");
      if (no) fireEvent.click(no);
    }
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    // Se vuelve a dibujar con el mismo sexo (mismo conjunto a la vista) antes del reintento: mismo id.
    rerender(<Aptitud sexo="hombre" alResponder={alResponder} />);
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder.mock.calls[1]?.[1]).toBe(alResponder.mock.calls[0]?.[1]);
  });

  it("TST-F1-102 · TST-F1-104 si el sexo cambia con el cuestionario abierto, 'Falta responder' sigue marcando la misma pregunta con su número nuevo", async () => {
    const alResponder = vi.fn();
    const { rerender } = render(<Aptitud sexo="hombre" alResponder={alResponder} />);
    // Con hombre responde solo la primera y toca "Seguir": faltan 2..6 (la última es "6.").
    const no = (g: HTMLElement) =>
      fireEvent.click(
        Array.from(g.querySelectorAll("label"))
          .find((l) => l.textContent === "No")
          ?.querySelector("input") as Element,
      );
    no(screen.getByRole("group", { name: /^1\. / }));
    fireEvent.click(boton("Seguir"));
    await esperar();
    const ultima = APTITUD.preguntas[APTITUD.preguntas.length - 1] ?? "";
    expect(screen.getByRole("group", { name: `6. ${ultima}` })).toHaveTextContent("Falta responder");
    // Pasa a mujer con la pantalla abierta: la última ahora es la 7 y sigue marcada; la de embarazo aparece sin marca.
    rerender(<Aptitud sexo="mujer" alResponder={alResponder} />);
    expect(screen.getByRole("group", { name: `7. ${ultima}` })).toHaveTextContent("Falta responder");
    expect(screen.getByRole("group", { name: EMBARAZO })).not.toHaveTextContent("Falta responder");
    expect(screen.getByRole("group", { name: /^1\. / })).not.toHaveTextContent("Falta responder");
    // Responder la última (por su índice, no por su posición) quita la marca de esa y de ninguna otra.
    no(screen.getByRole("group", { name: `7. ${ultima}` }));
    expect(screen.getByRole("group", { name: `7. ${ultima}` })).not.toHaveTextContent("Falta responder");
    expect(screen.getAllByText("Falta responder")).toHaveLength(4);
    fireEvent.click(boton("Seguir"));
    await esperar();
    expect(alResponder).not.toHaveBeenCalled();
    // Ahora también falta la de embarazo (6.) y el anuncio dice la primera que falta, la 2.
    expect(screen.getByRole("group", { name: EMBARAZO })).toHaveTextContent("Falta responder");
    expect(document.querySelector("[aria-live='assertive']")?.textContent).toMatch(/Falta responder la pregunta 2$/);
  });
});

describe("avisos del cuestionario en el pie y guardado que no traba (REQ-F1-05, DES-F1-10, TASK-F1-16)", () => {
  conRelojFalso();
  const NIVEL = "¿Qué nivel de experiencia tenés?";
  /** Una promesa que el test resuelve o rechaza cuando quiere (un guardado que tarda o que nunca termina). */
  const diferida = () => {
    let resolver: () => void = () => {};
    let rechazar: (e: unknown) => void = () => {};
    const promesa = new Promise<void>((res, rej) => {
      resolver = res;
      rechazar = rej;
    });
    return { promesa, resolver, rechazar };
  };
  const enNivel = (alResponder: (r: RespuestaPerfil) => Promise<void>, alRecargar = vi.fn()) => {
    render(
      <Perfil
        perfil={perfilBase({ objetivo: "fuerza" })}
        respondidas={["sexo", "objetivo"]}
        alResponder={alResponder}
        alRecargar={alRecargar}
      />,
    );
    fireEvent.click(screen.getByLabelText(/^Intermedio/));
    // La casilla opcional a la vista: la pregunta más larga del bug.
    expect(screen.getByLabelText(/^Proponerme series de aproximación/)).toBeInTheDocument();
    return alRecargar;
  };
  /** El aviso está dentro del pie fijo, en el mismo contenedor que "Atrás" y "Continuar". */
  const enElPie = (aviso: HTMLElement) => {
    const pie = boton("Continuar").closest(".pie-eleccion");
    expect(pie).not.toBeNull();
    expect(pie).toContainElement(aviso);
    expect(pie).toContainElement(boton("Atrás"));
  };

  it("TST-F1-105 si el guardado del nivel falla, el aviso con 'Recargar' queda dentro del pie, junto a 'Continuar', y no avanza", async () => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockRejectedValue(new Error("x"));
    const alRecargar = enNivel(alResponder);
    fireEvent.click(boton("Continuar"));
    await esperar();
    const aviso = screen.getByRole("alert");
    expect(aviso).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    enElPie(aviso);
    const recargar = within(aviso).getByRole("button", { name: "Recargar" });
    expect(Number.parseInt(recargar.style.minHeight, 10)).toBeGreaterThanOrEqual(44);
    expect(recargar).not.toHaveClass("primario");
    fireEvent.click(recargar);
    expect(alRecargar).toHaveBeenCalledTimes(1);
    // No avanza ni la pregunta queda respondida: sigue el nivel con lo elegido.
    expect(screen.getByRole("heading", { name: NIVEL })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Intermedio/)).toBeChecked();
    expect(alResponder).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-106 un guardado que no termina: a los ESPERA_GUARDADO_MS aparece el aviso y 'Continuar' vuelve a responder; el resultado tardío no hace avanzar", async () => {
    const primero = diferida();
    const segundo = diferida();
    const alResponder = vi
      .fn<(r: RespuestaPerfil) => Promise<void>>()
      .mockReturnValueOnce(primero.promesa)
      .mockReturnValueOnce(segundo.promesa);
    enNivel(alResponder);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(boton("Continuar")).toHaveAttribute("aria-busy", "true");
    pasar(ESPERA_GUARDADO_MS - 1);
    expect(screen.queryByRole("alert")).toBeNull();
    // Mientras espera, otro toque no guarda de nuevo.
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(1);
    pasar(1);
    const aviso = screen.getByRole("alert");
    expect(aviso).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(within(aviso).getByRole("button", { name: "Recargar" })).toBeInTheDocument();
    enElPie(aviso);
    expect(boton("Continuar")).not.toHaveAttribute("aria-busy", "true");
    // El primero termina tarde: la pantalla lo ignora y no avanza.
    await act(async () => primero.resolver());
    expect(screen.getByRole("heading", { name: NIVEL })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    // "Continuar" vuelve a responder.
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({
      campo: "experiencia",
      valor: "intermedio",
      seriesAproximacion: true,
    });
    await act(async () => segundo.resolver());
    expect(screen.getByRole("heading", { name: /dónde entrenás/i })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    // Sin temporizadores colgados que después pongan el aviso.
    pasar(ESPERA_GUARDADO_MS * 2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-106 un rechazo tardío del guardado vencido no pisa el guardado nuevo en curso", async () => {
    const primero = diferida();
    const segundo = diferida();
    const alResponder = vi
      .fn<(r: RespuestaPerfil) => Promise<void>>()
      .mockReturnValueOnce(primero.promesa)
      .mockReturnValueOnce(segundo.promesa);
    enNivel(alResponder);
    fireEvent.click(boton("Continuar"));
    await esperar();
    pasar(ESPERA_GUARDADO_MS);
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
    await act(async () => primero.rechazar(new Error("tarde")));
    // El rechazo viejo no vuelve a poner el aviso ni libera "Continuar" mientras el nuevo guarda.
    expect(screen.queryByRole("alert")).toBeNull();
    expect(boton("Continuar")).toHaveAttribute("aria-busy", "true");
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    await act(async () => segundo.resolver());
    expect(screen.getByRole("heading", { name: /dónde entrenás/i })).toBeInTheDocument();
  });

  it("TST-F1-106 al desmontar mientras guarda, el tope de espera no queda corriendo", async () => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockReturnValue(new Promise<void>(() => {}));
    enNivel(alResponder);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    cleanup();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("TST-F1-107 después de un guardado fallido, reintentar con éxito quita el aviso y pasa a la pregunta siguiente", async () => {
    const alResponder = vi
      .fn<(r: RespuestaPerfil) => Promise<void>>()
      .mockRejectedValueOnce(new Error("x"))
      .mockResolvedValueOnce(undefined);
    enNivel(alResponder);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button", { name: "Recargar" })).toBeNull();
    expect(screen.getByRole("heading", { name: /dónde entrenás/i })).toBeInTheDocument();
  });

  it("TST-F1-108 condiciones sin nada marcado: el aviso de elegir va dentro del pie y no se guarda nada", async () => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockResolvedValue(undefined);
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar", "dias", "horario", "minutos", "sentado", "zonas"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getByRole("heading", { name: PREGUNTA_CONDICIONES })).toBeInTheDocument();
    pasarLaEspera();
    fireEvent.click(screen.getByLabelText("Ninguna"));
    expect(screen.getAllByRole("checkbox").filter((c) => (c as HTMLInputElement).checked)).toEqual([]);
    fireEvent.click(boton("Continuar"));
    await esperar();
    const aviso = screen.getByRole("alert");
    expect(aviso).toHaveTextContent(MENSAJE_CONDICIONES);
    enElPie(aviso);
    expect(alResponder).not.toHaveBeenCalled();
  });

  it("TST-F1-108 el aviso de minutos fuera de rango también va en el pie y el campo lo sigue nombrando", async () => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockResolvedValue(undefined);
    render(
      <Perfil
        perfil={perfilBase({ lugar: "gimnasio" })}
        respondidas={["sexo", "objetivo", "experiencia", "lugar", "dias", "horario"]}
        alResponder={alResponder}
      />,
    );
    fireEvent.click(screen.getByLabelText("Personalizado"));
    const campo = screen.getByLabelText("Minutos por sesión");
    fireEvent.change(campo, { target: { value: String(MINUTOS_MAX + 5) } });
    fireEvent.click(boton("Continuar"));
    await esperar();
    const aviso = screen.getByRole("alert");
    enElPie(aviso);
    expect(campo).toHaveAttribute("aria-describedby", aviso.id);
    expect(alResponder).not.toHaveBeenCalled();
  });

  /** El nivel a la vista, con lo que llegaría de la lectura en vivo si el guardado termina (rerender con los datos nuevos). */
  const PREVIAS = ["sexo", "objetivo"];
  const nivelGuardado = () => perfilBase({ objetivo: "fuerza", experiencia: "intermedio", sinAproximacion: false });

  it("TST-F1-106 un guardado vencido que termina bien y llega por la lectura en vivo: el aviso no pasa a la pregunta siguiente", async () => {
    const primero = diferida();
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockReturnValueOnce(primero.promesa);
    const { rerender } = render(
      <Perfil perfil={perfilBase({ objetivo: "fuerza" })} respondidas={PREVIAS} alResponder={alResponder} />,
    );
    fireEvent.click(screen.getByLabelText(/^Intermedio/));
    fireEvent.click(boton("Continuar"));
    await esperar();
    pasar(ESPERA_GUARDADO_MS);
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    // Termina bien tarde y los datos nuevos llegan por la lectura en vivo: la pantalla pasa a la pregunta siguiente.
    await act(async () => primero.resolver());
    rerender(<Perfil perfil={nivelGuardado()} respondidas={[...PREVIAS, "experiencia"]} alResponder={alResponder} />);
    expect(screen.getByRole("heading", { name: /dónde entrenás/i })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button", { name: "Recargar" })).toBeNull();
    // El aviso era de esa vez: volver al nivel no lo trae de nuevo.
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: NIVEL })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-106 el aviso de la pregunta del sexo (antes de la aptitud) no queda en la pregunta general que la sigue", async () => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockReturnValue(new Promise<void>(() => {}));
    const { rerender } = render(
      <Perfil perfil={perfilBase()} respondidas={[]} alResponder={alResponder} soloCampo="sexo" />,
    );
    expect(screen.getByRole("heading", { name: "¿Cuál es tu sexo?" })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Mujer"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    pasar(ESPERA_GUARDADO_MS);
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    // Se guardó igual y el inicio muestra el cuestionario general en el mismo lugar del árbol.
    rerender(<Perfil perfil={perfilBase({ sexo: "mujer" })} respondidas={["sexo"]} alResponder={alResponder} />);
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-108 el aviso de validación tampoco queda en la pregunta siguiente si los datos la dan por respondida", async () => {
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockResolvedValue(undefined);
    const hasta = ["sexo", "objetivo", "experiencia", "lugar", "dias", "horario"];
    const datos = { objetivo: "fuerza", experiencia: "intermedio", lugar: "gimnasio", diasPorSemana: 3 } as const;
    const { rerender } = render(<Perfil perfil={perfilBase(datos)} respondidas={hasta} alResponder={alResponder} />);
    fireEvent.click(screen.getByLabelText("Personalizado"));
    fireEvent.change(screen.getByLabelText("Minutos por sesión"), { target: { value: String(MINUTOS_MAX + 5) } });
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    // Otra pestaña guarda los minutos: la lectura en vivo pasa a la pregunta siguiente.
    rerender(
      <Perfil
        perfil={perfilBase({ ...datos, minutosPorSesion: 45 })}
        respondidas={[...hasta, "minutos"]}
        alResponder={alResponder}
      />,
    );
    expect(screen.getByRole("heading", { name: /6 horas o más/ })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-106 'Atrás' mientras guarda: la pregunta anterior responde al instante y no aparece ningún aviso al tope", async () => {
    const primero = diferida();
    const alResponder = vi
      .fn<(r: RespuestaPerfil) => Promise<void>>()
      .mockReturnValueOnce(primero.promesa)
      .mockResolvedValue(undefined);
    enNivel(alResponder);
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(boton("Continuar")).toHaveAttribute("aria-busy", "true");
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    expect(boton("Continuar")).not.toHaveAttribute("aria-busy", "true");
    expect(vi.getTimerCount()).toBe(0);
    // "Continuar" en la anterior guarda enseguida, sin esperar al tope del envío anulado.
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenCalledTimes(2);
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "objetivo", valor: "fuerza" });
    expect(screen.getByRole("heading", { name: NIVEL })).toBeInTheDocument();
    pasar(ESPERA_GUARDADO_MS * 2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-106 'Atrás' mientras guarda: el éxito tardío del envío anulado no mueve la pantalla ni pone avisos", async () => {
    const primero = diferida();
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockReturnValueOnce(primero.promesa);
    enNivel(alResponder);
    fireEvent.click(boton("Continuar"));
    await esperar();
    fireEvent.click(boton("Atrás"));
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    await act(async () => primero.resolver());
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    pasar(ESPERA_GUARDADO_MS * 2);
    expect(screen.getByRole("heading", { name: "¿Cuál es tu objetivo?" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-106 'Atrás' mientras guarda la edición desde el resumen vuelve al resumen y el resultado tardío no hace nada más", async () => {
    const primero = diferida();
    const alResponder = vi.fn<(r: RespuestaPerfil) => Promise<void>>().mockReturnValueOnce(primero.promesa);
    const alTerminarEdicion = vi.fn();
    render(
      <Perfil
        perfil={perfilBase({ objetivo: "fuerza", diasPorSemana: 3 })}
        respondidas={["sexo", "objetivo", "dias"]}
        alResponder={alResponder}
        campoForzado="dias"
        alTerminarEdicion={alTerminarEdicion}
      />,
    );
    fireEvent.click(screen.getByLabelText("4"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    fireEvent.click(boton("Atrás"));
    expect(alTerminarEdicion).toHaveBeenCalledTimes(1);
    await act(async () => primero.resolver());
    pasar(ESPERA_GUARDADO_MS * 2);
    expect(alTerminarEdicion).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TST-F1-106 edición desde el resumen con éxito tardío: el aviso queda en la misma pregunta y otro 'Continuar' guarda y vuelve", async () => {
    const primero = diferida();
    const alResponder = vi
      .fn<(r: RespuestaPerfil) => Promise<void>>()
      .mockReturnValueOnce(primero.promesa)
      .mockResolvedValue(undefined);
    const alTerminarEdicion = vi.fn();
    const props = {
      respondidas: ["sexo", "objetivo", "dias"],
      alResponder,
      campoForzado: "dias" as const,
      alTerminarEdicion,
    };
    const { rerender } = render(<Perfil perfil={perfilBase({ objetivo: "fuerza", diasPorSemana: 3 })} {...props} />);
    fireEvent.click(screen.getByLabelText("4"));
    fireEvent.click(boton("Continuar"));
    await esperar();
    pasar(ESPERA_GUARDADO_MS);
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    // Termina bien tarde y llega por la lectura en vivo: sigue la misma pregunta, con el aviso de esa vez.
    await act(async () => primero.resolver());
    rerender(<Perfil perfil={perfilBase({ objetivo: "fuerza", diasPorSemana: 4 })} {...props} />);
    expect(screen.getByRole("heading", { name: /cuántos días/i })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_ERROR_GUARDAR);
    expect(alTerminarEdicion).not.toHaveBeenCalled();
    fireEvent.click(boton("Continuar"));
    await esperar();
    expect(alResponder).toHaveBeenLastCalledWith({ campo: "dias", valor: 4 });
    expect(alTerminarEdicion).toHaveBeenCalledTimes(1);
  });
});
