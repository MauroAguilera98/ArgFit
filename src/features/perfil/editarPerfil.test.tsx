// REQ-F1-04 · REQ-F1-07 · REQ-F1-08 · REQ-F4-13 · TST-F1-010 · TST-F1-011 · TST-F1-012 · TST-F1-020 · TST-F1-021 · TST-F1-022 · TST-F1-023 · TST-F1-039 · TASK-F1-04 · TST-F4-034 · TASK-F1-03 · REQ-F1-18 · REQ-F1-19 · TST-F1-062 · TST-F1-068 · TST-F1-070 · TASK-F1-09 · TASK-F1-10 · REQ-F1-16 · TST-F1-055 · TST-F1-056 · TASK-F1-07 · REQ-F1-10 · TST-F1-071 · TASK-D4-47 · REQ-F1-20 · TST-F1-072 · TST-F1-073 · TST-F1-074 · TASK-F1-11 · TASK-D4-51 · TASK-D4-53 · TST-F1-083 · TST-F1-084 · DES-D4-36 · REQ-F1-22 · TST-F1-094 · TST-F1-095 · TST-F1-097 · TASK-F1-14 · DES-F1-08 · TASK-D4-61 · REQ-F1-03 · TST-F1-102 · TST-F1-103 · TST-F1-104 · TASK-F1-15 · TASK-D4-74 · TST-F1-130 · TST-F1-131 · TASK-F1-21
// REQ-F9-15 · TST-F9-068 · TASK-D2-10
// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ejercicioPorId } from "../../catalogo/biblioteca";
import { MENSAJE_HORARIO, MENSAJE_MINUTOS, MINUTOS_DE_ENTRADA } from "../../domain/puedeEntrenar";
import { ejerciciosQueVuelven } from "../../domain/rutinaPropia";
import type { Aptitud, Perfil } from "../../domain/tipos";
import css from "../../ui/tema.css?inline";
import { EditarPerfil, type ServiciosPerfil, TEXTO_FALTA_EMBARAZO } from "./EditarPerfil";

afterEach(cleanup);

const NO = [false, false, false, false, false, false, false];
const SI_MEDICACION = [false, false, false, false, true, false, false];
const perfilBase = (o: Partial<Perfil> = {}): Perfil => ({
  id: "yo",
  avisoAceptado: { version: "1", fecha: 1 },
  mayorDeEdad: true,
  objetivo: "equilibrado",
  experiencia: "intermedio",
  lugar: "gimnasio",
  equipo: [],
  diasPorSemana: 3,
  minutosPorSesion: 45,
  trabajoSentado: false,
  zonasSensibles: ["ninguna"],
  condiciones: ["ninguna"],
  horaEntrenamiento: "",
  sexo: "hombre",
  unidades: "kg",
  ...o,
});
const aptitud = (id: string, respuestas: boolean[], vistoBuenoMedico = false): Aptitud => ({
  id,
  fecha: 10,
  respuestas,
  vistoBuenoMedico,
});
const servicios = (o: Partial<ServiciosPerfil> = {}): ServiciosPerfil => ({
  responder: vi.fn().mockResolvedValue(undefined),
  guardarMayorDeEdad: vi.fn().mockResolvedValue(undefined),
  sacarZonas: vi.fn().mockResolvedValue(undefined),
  confirmarVistoBueno: vi.fn().mockResolvedValue(undefined),
  guardarAptitud: vi.fn().mockResolvedValue(undefined),
  guardarBarraDiscos: vi.fn().mockResolvedValue(undefined),
  ...o,
});
const cambiar = (campo: string) => fireEvent.click(screen.getByRole("button", { name: `Cambiar ${campo}` }));

describe("sin salidas repetidas al pie (REQ-F1-10)", () => {
  it("TST-F1-071 Preferencias no termina con 'Volver al plan': la barra de pestañas ya lleva al plan", () => {
    render(
      <EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={servicios()} />,
    );
    // "Salud" ya no es un título aparte (DES-D4-36): volver a responder el cuestionario queda al pie de "Sobre mí".
    expect(screen.queryByRole("heading", { name: "Salud" })).toBeNull();
    const sobreMi = screen.getByRole("heading", { name: "Sobre mí" }).closest("section") as HTMLElement;
    expect(within(sobreMi).getByRole("button", { name: "Volver a responder el cuestionario" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Volver al plan" })).toBeNull();
  });
});

describe("Preferencias en 3 grupos (REQ-F1-07, DES-D4-36)", () => {
  const ver = (perfil: Perfil = perfilBase(), s = servicios()) =>
    render(<EditarPerfil perfil={perfil} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />);
  const grupo = (nombre: string) => screen.getByRole("heading", { name: nombre }).closest("section") as HTMLElement;

  it("TST-F1-083 el título dice 'Preferencias' y los grupos 'Sobre mí', 'Mi entrenamiento' y 'Mi equipo' van en ese orden con sus datos", () => {
    ver();
    expect(screen.getByRole("heading", { level: 1, name: "Preferencias" })).toBeInTheDocument();
    const titulos = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titulos).toEqual(["Sobre mí", "Mi entrenamiento", "Mi equipo"]);
    expect(within(grupo("Sobre mí")).getByText("Edad")).toBeInTheDocument();
    expect(within(grupo("Mi entrenamiento")).getByText("Días por semana")).toBeInTheDocument();
    expect(within(grupo("Mi equipo")).getByText("Unidades")).toBeInTheDocument();
    // Cada grupo es una tarjeta con su lista de filas.
    for (const nombre of titulos) expect(grupo(nombre ?? "").querySelector("ul.pref-lista")).not.toBeNull();
  });

  it("TST-F1-084 cada dato aparece una sola vez, ningún título dice 'Mi perfil' y cambiar un dato desde su grupo lo guarda igual", async () => {
    const s = servicios();
    ver(perfilBase({ lugar: "casa" }), s);
    const etiquetas = screen.getAllByRole("button", { name: /^Cambiar / }).map((b) => b.getAttribute("aria-label"));
    expect(new Set(etiquetas).size).toBe(etiquetas.length);
    expect(etiquetas).toContain("Cambiar equipo en casa");
    expect(within(grupo("Mi equipo")).getByText("Equipo en casa")).toBeInTheDocument();
    for (const h of screen.getAllByRole("heading")) expect(h.textContent).not.toMatch(/Mi perfil/);
    cambiar("días por semana");
    expect(within(grupo("Mi entrenamiento")).getAllByRole("radio")).toHaveLength(6);
    fireEvent.click(screen.getByRole("radio", { name: "4" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "dias", valor: 4 }));
  });

  it("TST-F1-084 'Series de aproximación' sigue siendo condicional (solo con nivel intermedio o avanzado)", () => {
    ver(perfilBase({ experiencia: "principiante" }));
    expect(screen.queryByText("Series de aproximación")).toBeNull();
    cleanup();
    ver(perfilBase({ experiencia: "intermedio" }));
    expect(within(grupo("Mi entrenamiento")).getByText("Series de aproximación")).toBeInTheDocument();
  });
});

describe("editar datos del perfil (REQ-F1-07)", () => {
  it("TST-F1-021 al sacar la zona lumbar y cancelar la confirmación, la zona sigue declarada y nada se guarda", async () => {
    const s = servicios();
    render(
      <EditarPerfil
        perfil={perfilBase({ zonasSensibles: ["lumbar"] })}
        aptitudes={[aptitud("a", NO)]}
        idsEnRutina={["EJ-001"]}
        servicios={s}
      />,
    );
    cambiar("zonas sensibles");
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    const dialogo = screen.getByRole("alertdialog");
    expect(dialogo).toHaveTextContent("Vas a sacar: lumbar");
    // Dice qué ejercicios vuelven: la sentadilla trasera está en la rutina y deja de ir marcada.
    expect(dialogo).toHaveTextContent("Sentadilla trasera con barra (está en tu rutina");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }));
    expect(s.sacarZonas).not.toHaveBeenCalled();
    expect(s.responder).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("TST-F1-021 al confirmar la pantalla llama a sacar las zonas con las que salen y las que quedan", async () => {
    const s = servicios();
    render(
      <EditarPerfil
        perfil={perfilBase({ zonasSensibles: ["lumbar", "hombro"] })}
        aptitudes={[aptitud("a", NO)]}
        idsEnRutina={[]}
        servicios={s}
      />,
    );
    cambiar("zonas sensibles");
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(s.sacarZonas).toHaveBeenCalledWith(["lumbar"], ["hombro"]));
  });

  it("TST-F1-021 la confirmación de zona pone 'Cancelar' primero y con el foco, en una fila de botones", () => {
    const s = servicios();
    render(
      <EditarPerfil
        perfil={perfilBase({ zonasSensibles: ["lumbar", "hombro"] })}
        aptitudes={[aptitud("a", NO)]}
        idsEnRutina={[]}
        servicios={s}
      />,
    );
    cambiar("zonas sensibles");
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    const dialogo = screen.getByRole("alertdialog", { name: "Confirmar que sacás una zona" });
    const botones = within(dialogo).getAllByRole("button");
    expect(botones.map((b) => b.textContent)).toEqual(["Cancelar", "Confirmar"]);
    expect(botones[0]).toHaveFocus();
    expect(botones[0]?.parentElement).toHaveClass("fila-botones");
    expect(botones[1]?.parentElement).toBe(botones[0]?.parentElement);
    expect(s.sacarZonas).not.toHaveBeenCalled();
  });

  it("TST-F1-021 al cambiar lumbar por rodilla, el diálogo no anuncia que vuelve lo que la rodilla sigue marcando", async () => {
    const s = servicios();
    render(
      <EditarPerfil
        perfil={perfilBase({ zonasSensibles: ["lumbar"] })}
        aptitudes={[aptitud("a", NO)]}
        idsEnRutina={["EJ-001"]}
        servicios={s}
      />,
    );
    cambiar("zonas sensibles");
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Rodilla" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    const dialogo = screen.getByRole("alertdialog");
    expect(dialogo).toHaveTextContent("Vas a sacar: lumbar");
    // La sentadilla trasera carga lumbar y rodilla: con rodilla declarada sigue marcada.
    expect(dialogo).not.toHaveTextContent("Sentadilla trasera con barra");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(s.sacarZonas).toHaveBeenCalledWith(["lumbar"], ["rodilla"]));
    // Con una zona nueva, el aviso dice que las zonas cambiaron, no solo que se sacó una.
    expect(await screen.findByRole("status")).toHaveTextContent("Zonas actualizadas");
  });

  it("TST-F1-021 sacar una zona sin sumar otra avisa que la zona se sacó", async () => {
    const s = servicios();
    render(
      <EditarPerfil
        perfil={perfilBase({ zonasSensibles: ["lumbar", "hombro"] })}
        aptitudes={[aptitud("a", NO)]}
        idsEnRutina={[]}
        servicios={s}
      />,
    );
    cambiar("zonas sensibles");
    fireEvent.click(screen.getByRole("checkbox", { name: "Lumbar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Zona sacada");
  });

  describe("la confirmación en el lugar de 'Guardar'", () => {
    const scrollOriginal = HTMLElement.prototype.scrollIntoView;
    const aLaVista = vi.fn();
    beforeEach(() => {
      aLaVista.mockClear();
      HTMLElement.prototype.scrollIntoView = function (this: HTMLElement, opciones) {
        aLaVista(this, opciones);
      };
    });
    afterEach(() => {
      HTMLElement.prototype.scrollIntoView = scrollOriginal;
    });
    const editarZonas = (zonasSensibles: string[]) => {
      const s = servicios();
      render(
        <EditarPerfil
          perfil={perfilBase({ zonasSensibles })}
          aptitudes={[aptitud("a", NO)]}
          idsEnRutina={["EJ-001"]}
          servicios={s}
        />,
      );
      cambiar("zonas sensibles");
      return s;
    };
    const casilla = (name: string) => screen.getByRole("checkbox", { name });
    const guardar = () => fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    it("TST-F1-130 al guardar sin una zona declarada, la confirmación reemplaza a 'Guardar' en la fila de zonas y se lleva a la vista", () => {
      editarZonas(["lumbar"]);
      fireEvent.click(casilla("Lumbar"));
      guardar();
      const dialogo = screen.getByRole("alertdialog");
      expect(dialogo.closest("li")).toContainElement(casilla("Lumbar"));
      expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull();
      expect(screen.getAllByRole("button", { name: "Cancelar" })).toHaveLength(1);
      expect(aLaVista).toHaveBeenCalledWith(dialogo, { block: "nearest" });
    });

    it("TST-F1-130 al cancelar vuelve 'Guardar' con el foco, y tocarlo pide la confirmación de nuevo", () => {
      const s = editarZonas(["lumbar"]);
      fireEvent.click(casilla("Lumbar"));
      guardar();
      fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
      expect(screen.getByRole("button", { name: "Guardar" })).toHaveFocus();
      guardar();
      expect(screen.getByRole("alertdialog")).toBeInTheDocument();
      expect(s.sacarZonas).not.toHaveBeenCalled();
    });

    it("TST-F1-131 cambiar las casillas con la confirmación abierta la cierra, y se confirma lo marcado al final", async () => {
      const s = editarZonas(["lumbar"]);
      fireEvent.click(casilla("Lumbar"));
      guardar();
      fireEvent.click(casilla("Rodilla"));
      expect(screen.queryByRole("alertdialog")).toBeNull();
      guardar();
      fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
      await waitFor(() => expect(s.sacarZonas).toHaveBeenCalledWith(["lumbar"], ["rodilla"]));
      expect(s.sacarZonas).toHaveBeenCalledTimes(1);
    });

    it("TST-F1-131 marcar y desmarcar una zona sin haber guardado se guarda sin pedir confirmación", async () => {
      const s = editarZonas(["ninguna"]);
      fireEvent.click(casilla("Lumbar"));
      fireEvent.click(casilla("Lumbar"));
      guardar();
      await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "zonas", valor: ["ninguna"] }));
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(s.sacarZonas).not.toHaveBeenCalled();
    });
  });

  it("TST-F1-021 los ejercicios que vuelven son los de carga alta solo para la zona que sale; los que chocan con otra zona que queda no", () => {
    const v = ejerciciosQueVuelven(["lumbar"], ["lumbar", "rodilla"], ["EJ-001", "EJ-025"]);
    const sentadilla = ejercicioPorId("EJ-001");
    expect(sentadilla?.cargaAltaPara).toContain("rodilla");
    // La sentadilla trasera también carga rodilla: con rodilla declarada no vuelve.
    expect(v.enRutina).not.toContain("EJ-001");
    const solo = ejerciciosQueVuelven(["lumbar"], ["lumbar"], ["EJ-001"]);
    expect(solo.enRutina).toContain("EJ-001");
    for (const id of [...solo.enRutina, ...solo.enBiblioteca])
      expect(ejercicioPorId(id)?.cargaAltaPara).toContain("lumbar");
  });

  it("TST-F1-022 TST-F9-068 al editar la edad y escribir 16 se rechaza y se conserva la marca de mayor de edad", async () => {
    const s = servicios();
    render(<EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />);
    cambiar("edad");
    fireEvent.change(screen.getByLabelText("Tu edad"), { target: { value: "16" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByRole("alert")).toHaveTextContent("18 a 100");
    expect(s.guardarMayorDeEdad).not.toHaveBeenCalled();
    expect(screen.getByText("Edad").closest("li")).toHaveTextContent("Mayor de edad");
  });

  it("TST-F9-068 la edad se muestra como 'Mayor de edad', sin número, y el campo para cambiarla arranca vacío", () => {
    const s = servicios();
    render(<EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />);
    const fila = screen.getByText("Edad").closest("li");
    expect(fila).toHaveTextContent("Mayor de edad");
    expect(fila?.textContent ?? "").not.toMatch(/\d/);
    cambiar("edad");
    expect(screen.getByLabelText("Tu edad")).toHaveValue("");
    // Fuera de formato, 0 o 101: el mismo mensaje de siempre y no se llama al servicio.
    for (const valor of ["", "0", "101", "25,5"]) {
      fireEvent.change(screen.getByLabelText("Tu edad"), { target: { value: valor } });
      fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
      expect(screen.getByRole("alert")).toHaveTextContent("La edad va de 18 a 100 años.");
    }
    expect(s.guardarMayorDeEdad).not.toHaveBeenCalled();
  });

  it("TST-F1-022 TST-F9-068 una edad válida va al servicio, que guarda solo la marca", async () => {
    const s = servicios();
    render(<EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />);
    cambiar("edad");
    fireEvent.change(screen.getByLabelText("Tu edad"), { target: { value: "31" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.guardarMayorDeEdad).toHaveBeenCalledWith(31));
  });

  it("TST-F1-023 cambiar las unidades a lb guarda solo `unidades` por el mismo camino del cuestionario", async () => {
    const s = servicios();
    render(<EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />);
    cambiar("unidades");
    fireEvent.click(screen.getByRole("radio", { name: "Libras (lb)" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "unidades", valor: "lb" }));
  });

  it("TST-F4-034 un cambio de nivel muestra los días recomendados para ese nivel sin impedir otra elección", () => {
    render(
      <EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={servicios()} />,
    );
    cambiar("nivel");
    fireEvent.click(screen.getByRole("radio", { name: "Avanzado" }));
    expect(screen.getByText(/4 a 6 días por semana/)).toBeInTheDocument();
    cleanup();
    render(
      <EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={servicios()} />,
    );
    cambiar("días por semana");
    expect(screen.getAllByRole("radio")).toHaveLength(6);
  });
});

describe("modo prudente desde el perfil (REQ-F1-04)", () => {
  it("TST-F1-010 con el modo prudente activo, 'Tengo el visto bueno de un médico' con confirmación llama al servicio", async () => {
    const s = servicios();
    render(
      <EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", SI_MEDICACION)]} idsEnRutina={[]} servicios={s} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tengo el visto bueno de un médico" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmo" }));
    await waitFor(() => expect(s.confirmarVistoBueno).toHaveBeenCalledTimes(1));
  });

  it("TST-F1-012 al abrir la confirmación del visto bueno y cancelarla, el modo prudente sigue activo", () => {
    const s = servicios();
    render(
      <EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", SI_MEDICACION)]} idsEnRutina={[]} servicios={s} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tengo el visto bueno de un médico" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(s.confirmarVistoBueno).not.toHaveBeenCalled();
    expect(screen.getByText(/El modo prudente está activo/)).toBeInTheDocument();
  });

  it("TST-F1-011 con el modo prudente apagado, volver a responder con 'sí' en la medicación manda las respuestas con un id nuevo", async () => {
    const s = servicios();
    // Con las 7 preguntas a la vista (TASK-F1-15: con "hombre" la de embarazo no se muestra).
    render(
      <EditarPerfil
        perfil={perfilBase({ sexo: "mujer" })}
        aptitudes={[aptitud("a", NO, true)]}
        idsEnRutina={[]}
        servicios={s}
      />,
    );
    expect(screen.queryByText(/El modo prudente está activo/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Volver a responder el cuestionario" }));
    const marcar = (n: number, valor: string) =>
      fireEvent.click(
        screen.getByRole("group", { name: new RegExp(`^${n}\\. `) }).querySelectorAll("input")[
          valor === "si" ? 0 : 1
        ] as Element,
      );
    for (let i = 1; i <= 7; i++) marcar(i, i === 5 ? "si" : "no");
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    await waitFor(() =>
      expect(s.guardarAptitud).toHaveBeenCalledWith(SI_MEDICACION, expect.stringMatching(/^apt-/), false),
    );
    // Con algún "sí" aparece la recomendación médica (REQ-F1-03), como en el cuestionario de la primera vez.
    expect(await screen.findByRole("heading", { name: "Consultá a un médico" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    expect(await screen.findByText(/Respondiste el cuestionario de nuevo/)).toBeInTheDocument();
  });

  it("TST-F1-011 volver a responder con todo en 'no' no muestra la recomendación médica", async () => {
    const s = servicios();
    // Con las 7 preguntas a la vista (TASK-F1-15: con "hombre" la de embarazo no se muestra).
    render(
      <EditarPerfil
        perfil={perfilBase({ sexo: "mujer" })}
        aptitudes={[aptitud("a", NO, true)]}
        idsEnRutina={[]}
        servicios={s}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Volver a responder el cuestionario" }));
    for (let i = 1; i <= 7; i++)
      fireEvent.click(
        screen.getByRole("group", { name: new RegExp(`^${i}\\. `) }).querySelectorAll("input")[1] as Element,
      );
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    expect(await screen.findByText(/Respondiste el cuestionario de nuevo/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Consultá a un médico" })).toBeNull();
  });
});

describe("Preferencias: el texto a la izquierda y Cambiar a la derecha (REQ-F1-07, D72)", () => {
  it("TST-F1-039 cada fila lleva el nombre y el valor primero y el botón Cambiar al final", () => {
    render(
      <EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={servicios()} />,
    );
    const botones = screen.getAllByRole("button", { name: /^Cambiar /, hidden: false });
    expect(botones.length).toBeGreaterThan(0);
    for (const b of botones) {
      const fila = b.closest("li");
      expect(fila).not.toBeNull();
      expect(fila?.lastElementChild).toBe(b);
      expect(fila?.firstElementChild?.textContent).toMatch(/:/);
    }
  });

  it("TST-F1-039 la hoja pone el texto a la izquierda (crece) y el botón a la derecha (no se encoge)", () => {
    const fila =
      /\.pref-fila\s*\{[^}]*display:\s*flex[^}]*flex-wrap:\s*wrap[^}]*background:\s*var\(--superficie\)[^}]*\}/.exec(
        css,
      );
    expect(fila).not.toBeNull();
    expect(
      /\.pref-texto\s*\{[^}]*flex:\s*1 1 0[^}]*min-width:\s*0[^}]*overflow-wrap:\s*anywhere[^}]*\}/.exec(css),
    ).not.toBeNull();
    expect(/\.pref-fila > button\.pref-cambiar\s*\{[^}]*flex:\s*none[^}]*\}/.exec(css)).not.toBeNull();
  });

  it("TST-F1-039 al editar un dato, el editor ocupa todo el ancho debajo de la fila y el botón Cambiar se va", () => {
    render(
      <EditarPerfil perfil={perfilBase()} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={servicios()} />,
    );
    cambiar("edad");
    const editor = screen.getByLabelText("Tu edad").closest(".pref-editor");
    expect(editor).not.toBeNull();
    expect(/\.pref-editor\s*\{[^}]*flex:\s*1 1 100%[^}]*\}/.exec(css)).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Cambiar edad" })).toBeNull();
  });
});

describe("horario y condiciones en Preferencias (REQ-F1-18, REQ-F1-19)", () => {
  const fila = (etiqueta: RegExp) => screen.getByText(etiqueta).closest(".pref-texto");
  const ver = (p: Partial<Perfil>, s = servicios()) => {
    render(<EditarPerfil perfil={perfilBase(p)} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />);
    return s;
  };

  it("TST-F1-070 la fila 'Horario de entrenamiento' muestra el horario y se cambia con el campo de hora", async () => {
    const s = ver({ horaEntrenamiento: "07:00" });
    expect(fila(/^Horario de entrenamiento$/)).toHaveTextContent("07:00");
    cambiar("horario de entrenamiento");
    const campo = screen.getByLabelText(/hora/i);
    expect(campo).toHaveAttribute("type", "time");
    expect(campo).toHaveValue("07:00");
    fireEvent.change(campo, { target: { value: "18:30" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "horario", valor: "18:30" }));
  });

  it("TST-F1-070 'Quitar horario' guarda sin horario; sin horario guardado no se ofrece", async () => {
    const s = ver({ horaEntrenamiento: "18:30" });
    cambiar("horario de entrenamiento");
    // TASK-D4-74 (AF-05): Guardar, Quitar horario y Cancelar en una misma fila de botones, en ese orden.
    const quitar = screen.getByRole("button", { name: "Quitar horario" });
    const filaPref = quitar.parentElement;
    expect(filaPref).toHaveClass("fila-botones");
    expect(
      within(filaPref as HTMLElement)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["Guardar", "Quitar horario", "Cancelar"]);
    fireEvent.click(screen.getByRole("button", { name: "Quitar horario" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "horario", valor: "" }));
    cleanup();
    ver({ horaEntrenamiento: "" });
    expect(fila(/^Horario de entrenamiento$/)).toHaveTextContent("Sin horario");
    cambiar("horario de entrenamiento");
    expect(screen.queryByRole("button", { name: "Quitar horario" })).toBeNull();
  });

  it("TST-F1-068 'Guardar' sin una hora pide el formato y no guarda", () => {
    const s = ver({ horaEntrenamiento: "" });
    cambiar("horario de entrenamiento");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_HORARIO);
    expect(s.responder).not.toHaveBeenCalled();
  });

  it("TST-F1-062 los valores de Preferencias se muestran con la primera letra en mayúscula, sin cambiar lo guardado (TASK-D4-61)", () => {
    ver({ condiciones: ["prefiero no decirlo"], sexo: "prefiero no decirlo" });
    expect(fila(/^Condiciones$/)).toHaveTextContent("Prefiero no decirlo");
    expect(fila(/^Sexo$/)).toHaveTextContent("Prefiero no decirlo");
    cleanup();
    ver({ condiciones: ["ninguna"] });
    expect(fila(/^Condiciones$/)).toHaveTextContent("Ninguna");
  });

  it("TST-F1-062 la fila 'Condiciones' se cambia: marcar la hiperlaxitud la guarda y sin ninguna marcada queda 'Ninguna'", async () => {
    const s = ver({ condiciones: ["ninguna"] });
    expect(fila(/^Condiciones$/)).toHaveTextContent("Ninguna");
    cambiar("condiciones");
    fireEvent.click(screen.getByRole("checkbox", { name: "Hiperlaxitud" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "condiciones", valor: ["hiperlaxitud"] }));
    cleanup();
    const s2 = ver({ condiciones: ["hiperlaxitud"] });
    expect(fila(/^Condiciones$/)).toHaveTextContent("Hiperlaxitud");
    cambiar("condiciones");
    expect(screen.getByRole("checkbox", { name: "Hiperlaxitud" })).toBeChecked();
    fireEvent.click(screen.getByRole("checkbox", { name: "Hiperlaxitud" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s2.responder).toHaveBeenCalledWith({ campo: "condiciones", valor: ["ninguna"] }));
  });
});

describe("preferencia de series de aproximación en Mi perfil (REQ-F1-16, DES-F1-05)", () => {
  const fila = () => screen.queryByText("Series de aproximación")?.closest("li") ?? null;
  const pantalla = (perfil: Perfil, s: ServiciosPerfil) => (
    <EditarPerfil perfil={perfil} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />
  );

  it("TST-F1-055 con nivel avanzado y la preferencia en no, 'Cambiar' y 'Sí' la guardan en sí y la fila lo muestra", async () => {
    const s = servicios();
    const perfil = perfilBase({ experiencia: "avanzado", seriesAproximacion: false });
    const { rerender } = render(pantalla(perfil, s));
    expect(fila()).toHaveTextContent("Series de aproximación: No");
    cambiar("series de aproximación");
    const opciones = within(screen.getByRole("group", { name: "Series de aproximación" })).getAllByRole("radio");
    expect(opciones.map((o) => o.closest("label")?.textContent)).toEqual(["Sí", "No"]);
    expect(screen.getByRole("radio", { name: "No" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Sí" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "seriesAproximacion", valor: true }));
    expect(s.responder).toHaveBeenCalledTimes(1);
    rerender(pantalla({ ...perfil, seriesAproximacion: true }, s));
    expect(fila()).toHaveTextContent("Series de aproximación: Sí");
  });

  it("TST-F1-055 un perfil intermedio de antes, sin la preferencia guardada, muestra la fila en No", () => {
    render(pantalla(perfilBase({ experiencia: "intermedio" }), servicios()));
    expect(fila()).toHaveTextContent("Series de aproximación: No");
  });

  it("TST-F1-056 con nivel principiante o sin nivel la fila no figura; al volver a intermedio figura con No", async () => {
    const s = servicios();
    const perfil = perfilBase({ experiencia: "intermedio", seriesAproximacion: true });
    const { rerender } = render(pantalla(perfil, s));
    expect(fila()).toHaveTextContent("Series de aproximación: Sí");
    cambiar("nivel");
    fireEvent.click(screen.getByRole("radio", { name: "Principiante" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "experiencia", valor: "principiante" }));
    // La capa de datos deja la preferencia en "no" en la misma transacción (data/inicio.test.ts).
    rerender(pantalla({ ...perfil, experiencia: "principiante", seriesAproximacion: false }, s));
    expect(fila()).toBeNull();
    expect(screen.queryByRole("button", { name: "Cambiar series de aproximación" })).toBeNull();
    rerender(pantalla({ ...perfil, experiencia: "", seriesAproximacion: false }, s));
    expect(fila()).toBeNull();
    rerender(pantalla({ ...perfil, experiencia: "intermedio", seriesAproximacion: false }, s));
    expect(fila()).toHaveTextContent("Series de aproximación: No");
  });
});

describe("mi barra y mis discos en Preferencias (REQ-F1-20, DES-F1-07)", () => {
  const fila = () => screen.queryByText("Mi barra y mis discos")?.closest("li") ?? null;
  const pantalla = (perfil: Perfil, s: ServiciosPerfil) => (
    <EditarPerfil perfil={perfil} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />
  );
  const barra = () => screen.getByRole("textbox", { name: /Peso de la barra/ });

  it("TST-F1-072 en kg, barra de 15 y sin el disco de 25: 'Guardar' escribe solo la barra y los discos", async () => {
    const s = servicios();
    const perfil = perfilBase();
    const { rerender } = render(pantalla(perfil, s));
    expect(fila()).toHaveTextContent("Barra de 20 kg · discos de 25, 20, 15, 10, 5, 2,5 y 1,25");
    cambiar("mi barra y mis discos");
    expect(barra()).toHaveValue("20");
    const casillas = within(screen.getByRole("group", { name: "Discos que tenés" })).getAllByRole("checkbox");
    expect(casillas).toHaveLength(7);
    expect(casillas.every((c) => (c as HTMLInputElement).checked)).toBe(true);
    fireEvent.change(barra(), { target: { value: "15" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "25 kg" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() =>
      expect(s.guardarBarraDiscos).toHaveBeenCalledWith({
        unidad: "kg",
        barra: 1500,
        discos: [2000, 1500, 1000, 500, 250, 125],
      }),
    );
    expect(s.responder).not.toHaveBeenCalled();
    rerender(
      pantalla({ ...perfil, barraDiscos: { unidad: "kg", barra: 1500, discos: [2000, 1500, 1000, 500, 250, 125] } }, s),
    );
    expect(fila()).toHaveTextContent("Barra de 15 kg · discos de 20, 15, 10, 5, 2,5 y 1,25");
  });

  it("TST-F1-072 la barra acepta coma decimal", async () => {
    const s = servicios();
    render(pantalla(perfilBase(), s));
    cambiar("mi barra y mis discos");
    fireEvent.change(barra(), { target: { value: "7,5" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() =>
      expect(s.guardarBarraDiscos).toHaveBeenCalledWith(expect.objectContaining({ unidad: "kg", barra: 750 })),
    );
  });

  it.each([
    ["0", false, "La barra va de 1 a 50 kg, de a 0,25."],
    ["80", false, "La barra va de 1 a 50 kg, de a 0,25."],
    ["veinte", false, "La barra va de 1 a 50 kg, de a 0,25."],
    ["20", true, "Marcá al menos un disco."],
  ])("TST-F1-073 con la barra en %s (sin discos: %s) dice el motivo y no guarda", (valor, sinDiscos, motivo) => {
    const s = servicios();
    render(pantalla(perfilBase(), s));
    cambiar("mi barra y mis discos");
    fireEvent.change(barra(), { target: { value: valor } });
    if (sinDiscos) {
      for (const c of within(screen.getByRole("group", { name: "Discos que tenés" })).getAllByRole("checkbox")) {
        fireEvent.click(c);
      }
    }
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByRole("alert")).toHaveTextContent(motivo);
    expect(s.guardarBarraDiscos).not.toHaveBeenCalled();
  });

  it("TST-F1-074 con barra y discos elegidos en kg y las unidades en lb, la fila y el editor muestran los de lb", () => {
    const s = servicios();
    render(pantalla(perfilBase({ unidades: "lb", barraDiscos: { unidad: "kg", barra: 1500, discos: [2000] } }), s));
    expect(fila()).toHaveTextContent("Barra de 45 lb · discos de 45, 35, 25, 10, 5 y 2,5");
    cambiar("mi barra y mis discos");
    expect(barra()).toHaveValue("45");
    expect(screen.getByRole("checkbox", { name: "45 lb" })).toBeChecked();
    expect(screen.getByRole("textbox", { name: /Peso de la barra \(lb\)/ })).toBeInTheDocument();
  });
});

describe("minutos por sesión a medida en Preferencias (REQ-F1-22, DES-F1-08)", () => {
  const ver = (o: Partial<Perfil> = {}, s = servicios()) => {
    render(<EditarPerfil perfil={perfilBase(o)} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />);
    return s;
  };
  const fila = () => screen.getByText("Minutos por sesión", { selector: "strong" }).closest("li") as HTMLElement;
  const campoMinutos = () => screen.getByRole("textbox", { name: "Minutos por sesión" }) as HTMLInputElement;
  const guardar = () => fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

  it("TST-F1-097 con 90 guardados la fila dice 90 min; 'Cambiar' abre 'Personalizado' con 90 y al elegir 45 y guardar queda 45", async () => {
    const s = ver({ minutosPorSesion: 90 });
    expect(fila()).toHaveTextContent("90 min");
    cambiar("minutos por sesión");
    const radios = within(fila()).getAllByRole("radio");
    expect(radios.map((r) => r.closest("label")?.textContent)).toEqual([
      "30 minutos",
      "45 minutos",
      "60 minutos",
      "Personalizado",
    ]);
    expect(screen.getByRole("radio", { name: "Personalizado" })).toBeChecked();
    expect(campoMinutos()).toHaveValue("90");
    fireEvent.click(screen.getByRole("radio", { name: "45 minutos" }));
    expect(screen.queryByRole("textbox", { name: "Minutos por sesión" })).toBeNull();
    guardar();
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "minutos", valor: 45 }));
    expect(s.responder).toHaveBeenCalledTimes(1);
  });

  it("TST-F1-097 con 120 guardados (no el de entrada) 'Cambiar' abre 'Personalizado' con 120 y guarda lo elegido", async () => {
    expect(MINUTOS_DE_ENTRADA).not.toBe(120);
    const s = ver({ minutosPorSesion: 120 });
    expect(fila()).toHaveTextContent("120 min");
    cambiar("minutos por sesión");
    expect(screen.getByRole("radio", { name: "Personalizado" })).toBeChecked();
    expect(campoMinutos()).toHaveValue("120");
    fireEvent.click(screen.getByRole("button", { name: "Sumar 5 minutos" }));
    guardar();
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "minutos", valor: 125 }));
  });

  it("TST-F1-097 con 45 guardados abre '45 minutos'; 'Personalizado' arranca en 90, '−' y '+' van de a 5 y guarda lo elegido", async () => {
    const s = ver({ minutosPorSesion: 45 });
    cambiar("minutos por sesión");
    expect(screen.getByRole("radio", { name: "45 minutos" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Personalizado" }));
    expect(campoMinutos()).toHaveValue("90");
    expect(campoMinutos()).toHaveAttribute("inputmode", "numeric");
    const filaPaso = campoMinutos().parentElement as HTMLElement;
    expect(filaPaso).toHaveClass("paso-equipo-fila");
    fireEvent.click(within(filaPaso).getByRole("button", { name: "Sumar 5 minutos" }));
    fireEvent.click(within(filaPaso).getByRole("button", { name: "Sumar 5 minutos" }));
    fireEvent.click(within(filaPaso).getByRole("button", { name: "Restar 5 minutos" }));
    expect(campoMinutos()).toHaveValue("95");
    guardar();
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "minutos", valor: 95 }));
  });

  it("TST-F1-094 con 'Personalizado' en 120 y guardar, se guardan 120", async () => {
    const s = ver();
    cambiar("minutos por sesión");
    fireEvent.click(screen.getByRole("radio", { name: "Personalizado" }));
    fireEvent.change(campoMinutos(), { target: { value: "120" } });
    guardar();
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "minutos", valor: 120 }));
  });

  it.each(["", "abc", "19", "181", "45,5"])(
    "TST-F1-095 con '%s' en 'Personalizado', 'Guardar' dice el rango y no guarda",
    (valor) => {
      const s = ver();
      cambiar("minutos por sesión");
      fireEvent.click(screen.getByRole("radio", { name: "Personalizado" }));
      fireEvent.change(campoMinutos(), { target: { value: valor } });
      guardar();
      expect(screen.getByRole("alert")).toHaveTextContent(MENSAJE_MINUTOS);
      expect(s.responder).not.toHaveBeenCalled();
      // Accesible: el campo queda marcado como inválido, descrito por el mensaje y con el foco.
      const campo = campoMinutos();
      expect(campo).toHaveAttribute("aria-invalid", "true");
      expect(campo).toHaveAccessibleDescription(MENSAJE_MINUTOS);
      expect(document.getElementById(campo.getAttribute("aria-describedby") ?? "")).toBe(screen.getByRole("alert"));
      expect(campo).toHaveFocus();
    },
  );
});

describe("aptitud según el sexo en Mi perfil (TASK-F1-15)", () => {
  const EMBARAZO = /embarazada/;
  const volverAResponder = () =>
    fireEvent.click(screen.getByRole("button", { name: "Volver a responder el cuestionario" }));
  const todasNo = () => {
    for (const g of screen.getAllByRole("group")) fireEvent.click(g.querySelectorAll("input")[1] as Element);
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
  };
  const pantalla = (perfil: Perfil, s: ServiciosPerfil) => (
    <EditarPerfil perfil={perfil} aptitudes={[aptitud("a", NO)]} idsEnRutina={[]} servicios={s} />
  );

  it("TST-F1-102 con 'hombre', volver a responder muestra 6 preguntas sin la de embarazo y guarda 7 con esa en no", async () => {
    const s = servicios();
    render(pantalla(perfilBase({ sexo: "hombre" }), s));
    volverAResponder();
    expect(screen.getAllByRole("group")).toHaveLength(6);
    expect(screen.queryByText(EMBARAZO)).toBeNull();
    expect(screen.getByText(/respondé estas 6 preguntas/)).toBeInTheDocument();
    todasNo();
    // La fila dice que la pregunta de embarazo no estuvo a la vista.
    await waitFor(() => expect(s.guardarAptitud).toHaveBeenCalledWith(NO, expect.stringMatching(/^apt-/), true));
  });

  it.each(["mujer", "prefiero no decirlo", ""])(
    "TST-F1-103 con sexo '%s', volver a responder muestra las 7 con la de embarazo y la fila no lleva la marca",
    async (sexo) => {
      const s = servicios();
      render(pantalla(perfilBase({ sexo }), s));
      volverAResponder();
      expect(screen.getAllByRole("group")).toHaveLength(7);
      expect(screen.getByText(EMBARAZO)).toBeInTheDocument();
      todasNo();
      await waitFor(() => expect(s.guardarAptitud).toHaveBeenCalledWith(NO, expect.stringMatching(/^apt-/), false));
    },
  );

  // TASK-F1-15: el aviso sale de lo guardado (última aptitud con `sinEmbarazo` y el sexo de ahora), no de la pantalla.
  const sinEmbarazo = (id = "a", fecha = 10): Aptitud => ({ ...aptitud(id, NO), fecha, sinEmbarazo: true });
  const conFilas = (perfil: Perfil, aptitudes: Aptitud[], s: ServiciosPerfil) => (
    <EditarPerfil perfil={perfil} aptitudes={aptitudes} idsEnRutina={[]} servicios={s} />
  );

  it("TST-F1-104 con la última aptitud sin la pregunta de embarazo y el sexo en 'mujer' el aviso está a la vista y sigue al desmontar y volver a montar", () => {
    const s = servicios();
    const { unmount } = render(conFilas(perfilBase({ sexo: "mujer" }), [sinEmbarazo()], s));
    const aviso = screen.getByText(TEXTO_FALTA_EMBARAZO);
    // A la vista: no está dentro de un plegable.
    expect(aviso.closest("details")).toBeNull();
    expect(aviso).toBeVisible();
    unmount();
    // Salir de la pantalla o recargar: se monta de nuevo con los mismos datos guardados.
    render(conFilas(perfilBase({ sexo: "mujer" }), [sinEmbarazo()], s));
    expect(screen.getByText(TEXTO_FALTA_EMBARAZO)).toBeVisible();
    expect(screen.getByRole("button", { name: "Responder el cuestionario de aptitud" })).toBeInTheDocument();
  });

  it("TST-F1-104 al cambiar el sexo de 'hombre' a 'mujer' aparece el aviso; su botón abre las 7 preguntas y responder con mujer lo apaga (la fila nueva no lleva la marca)", async () => {
    const s = servicios();
    const { rerender } = render(conFilas(perfilBase({ sexo: "hombre" }), [sinEmbarazo()], s));
    expect(screen.queryByText(TEXTO_FALTA_EMBARAZO)).toBeNull();
    cambiar("sexo");
    fireEvent.click(screen.getByRole("radio", { name: "Mujer" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(s.responder).toHaveBeenCalledWith({ campo: "sexo", valor: "mujer" }));
    // Los datos nuevos llegan al perfil.
    rerender(conFilas(perfilBase({ sexo: "mujer" }), [sinEmbarazo()], s));
    expect(await screen.findByText(TEXTO_FALTA_EMBARAZO)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Responder el cuestionario de aptitud" }));
    expect(screen.getAllByRole("group")).toHaveLength(7);
    expect(screen.getByText(EMBARAZO)).toBeInTheDocument();
    todasNo();
    await waitFor(() => expect(s.guardarAptitud).toHaveBeenCalledWith(NO, expect.stringMatching(/^apt-/), false));
    expect(await screen.findByText(/Respondiste el cuestionario de nuevo/)).toBeInTheDocument();
    // Llega la fila nueva, sin la marca: ya no falta nada.
    rerender(
      conFilas(
        perfilBase({ sexo: "mujer" }),
        [sinEmbarazo(), aptitud("b", NO)].map((a, i) => ({ ...a, fecha: i + 10 })),
        s,
      ),
    );
    expect(screen.queryByText(TEXTO_FALTA_EMBARAZO)).toBeNull();
  });

  it.each([
    { sexo: "hombre", marca: true, conAviso: false },
    { sexo: "mujer", marca: true, conAviso: true },
    { sexo: "prefiero no decirlo", marca: true, conAviso: true },
    { sexo: "", marca: true, conAviso: true },
    { sexo: "mujer", marca: false, conAviso: false },
    { sexo: "hombre", marca: false, conAviso: false },
  ])("TST-F1-104 sexo '$sexo' y última aptitud con marca $marca: aviso $conAviso", ({ sexo, marca, conAviso }) => {
    render(conFilas(perfilBase({ sexo }), [marca ? sinEmbarazo() : aptitud("a", NO)], servicios()));
    expect(screen.queryByText(TEXTO_FALTA_EMBARAZO) !== null).toBe(conAviso);
  });

  it("TST-F1-104 rige la última aptitud por fecha: una fila vieja con la marca no pide nada si después se respondió con las 7", () => {
    render(conFilas(perfilBase({ sexo: "mujer" }), [aptitud("z", NO), sinEmbarazo("b", 5)], servicios()));
    expect(screen.queryByText(TEXTO_FALTA_EMBARAZO)).toBeNull();
  });

  it("TST-F1-104 pasar de 'mujer' a 'hombre' en Mi perfil no pide nada", async () => {
    const s = servicios();
    const { rerender } = render(conFilas(perfilBase({ sexo: "mujer" }), [aptitud("a", NO)], s));
    cambiar("sexo");
    fireEvent.click(screen.getByRole("radio", { name: "Hombre" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await screen.findByText(/Listo: guardado/);
    rerender(conFilas(perfilBase({ sexo: "hombre" }), [aptitud("a", NO)], s));
    expect(screen.queryByText(TEXTO_FALTA_EMBARAZO)).toBeNull();
  });
});
