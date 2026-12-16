// REQ-F1-01 · REQ-F1-06 · REQ-F1-11 · TST-F1-036 · TASK-D1-05 · REQ-F1-24 · TST-F1-118 · TASK-F1-18
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AVISO_VERSION } from "../../catalogo/aviso";
import type { EstadoInicio } from "../../data/inicio";
import { ZONA_NINGUNA } from "../../domain/puedeEntrenar";
import type { Perfil } from "../../domain/tipos";
import { faltaAptitud, inicioCompleto, inicioPideAlgo, type ServiciosInicio } from "./estadoInicio";
import { Inicio } from "./Inicio";

afterEach(cleanup);

const TODAS = [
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
];
const perfil = (o: Partial<Perfil> = {}): Perfil => ({
  id: "yo",
  avisoAceptado: { version: AVISO_VERSION, fecha: 1 },
  edad: 30,
  objetivo: "fuerza",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 45,
  trabajoSentado: false,
  zonasSensibles: [ZONA_NINGUNA],
  condiciones: [ZONA_NINGUNA],
  horaEntrenamiento: "",
  sexo: "",
  unidades: "kg",
  ...o,
});
const completo = (o: Partial<EstadoInicio> = {}): EstadoInicio => ({
  aviso: { version: AVISO_VERSION, fecha: 1 },
  perfil: perfil(),
  aptitudes: [{ id: "a", fecha: 1, respuestas: [], vistoBuenoMedico: false }],
  respondidas: TODAS,
  recomendacionVista: null,
  ...o,
});
const conSi = { id: "apt-si", fecha: 2, respuestas: [true], vistoBuenoMedico: false };

const casos: [string, EstadoInicio][] = [
  ["completo", completo()],
  ["aviso nunca aceptado", completo({ aviso: null })],
  ["aviso de otra versión", completo({ aviso: { version: "aviso-viejo", fecha: 1 } })],
  ["sin perfil", completo({ perfil: null })],
  ["recomendación pendiente", completo({ aptitudes: [conSi] })],
  ["recomendación ya vista", completo({ aptitudes: [conSi], recomendacionVista: "apt-si" })],
  ["con visto bueno", completo({ aptitudes: [{ ...conSi, vistoBuenoMedico: true }] })],
  ["sin aptitud", completo({ aptitudes: [] })],
  ["perfil sin responder", completo({ respondidas: [] })],
  ["perfil a medias", completo({ respondidas: TODAS.slice(0, 4) })],
  ["aptitud vencida", completo({ aptitudVencida: true })],
];

describe("inicioPideAlgo (REQ-F1-01, REQ-F1-06, REQ-F1-11)", () => {
  it("TST-F1-036 es falso con el inicio completo y verdadero por cada condición que falta", () => {
    expect(inicioPideAlgo(completo())).toBe(false);
    expect(inicioPideAlgo(completo({ aviso: { version: "aviso-viejo", fecha: 1 } }))).toBe(true);
    expect(inicioPideAlgo(completo({ aviso: null }))).toBe(true);
    expect(inicioPideAlgo(completo({ perfil: null }))).toBe(true);
    expect(inicioPideAlgo(completo({ aptitudes: [conSi] }))).toBe(true);
    expect(inicioPideAlgo(completo({ aptitudes: [] }))).toBe(true);
    expect(inicioPideAlgo(completo({ respondidas: TODAS.slice(0, -1) }))).toBe(true);
  });

  it.each(casos)("TST-F1-036 equivale a lo que muestra Inicio: %s", (_nombre, estado) => {
    const servicios: ServiciosInicio = {
      aceptarAviso: vi.fn(),
      guardarEdad: vi.fn(),
      guardarAptitud: vi.fn(),
      marcarRecomendacionVista: vi.fn(),
      responderPerfil: vi.fn(),
    };
    render(createElement(Inicio, { estado, servicios, conResumenInicial: false }, createElement("p", null, "HIJOS")));
    const muestraHijos = screen.queryByText("HIJOS") !== null;
    expect(inicioPideAlgo(estado)).toBe(!muestraHijos);
  });
});

describe("la aptitud vencida en el inicio (REQ-F1-24, TASK-F1-18)", () => {
  it("TST-F1-118 con la aptitud vencida falta la aptitud, el inicio la pide y no está completo; sin la marca, no", () => {
    expect(faltaAptitud(completo({ aptitudVencida: true }))).toBe(true);
    expect(inicioPideAlgo(completo({ aptitudVencida: true }))).toBe(true);
    expect(inicioCompleto(completo({ aptitudVencida: true }))).toBe(false);
    expect(faltaAptitud(completo({ aptitudVencida: false }))).toBe(false);
    expect(faltaAptitud(completo())).toBe(false);
  });

  it("TST-F1-118 con la aptitud vencida Inicio muestra el cuestionario de aptitud en vez de la app", () => {
    const servicios: ServiciosInicio = {
      aceptarAviso: vi.fn(),
      guardarEdad: vi.fn(),
      guardarAptitud: vi.fn(),
      marcarRecomendacionVista: vi.fn(),
      responderPerfil: vi.fn(),
    };
    render(
      createElement(
        Inicio,
        { estado: completo({ aptitudVencida: true }), servicios, conResumenInicial: false },
        createElement("p", null, "HIJOS"),
      ),
    );
    expect(screen.getByRole("heading", { name: "Antes de entrenar" })).toBeInTheDocument();
    expect(screen.queryByText("HIJOS")).toBeNull();
  });
});
