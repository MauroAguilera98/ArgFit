// REQ-F4-37 · TST-F4-149 · TST-F4-150 · DES-F4-07 · TASK-D4-78
// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type BorradorRutina,
  borrarBorrador,
  CLAVE_BORRADOR,
  claveBorrador,
  guardarBorrador,
  leerBorrador,
} from "./borradorRutina";

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
});

const borrador = (cambios: Partial<BorradorRutina> = {}): BorradorRutina => ({
  clave: "nueva",
  nombre: "Mi semana",
  lugar: "casa",
  equipo: ["mancuernas"],
  refuerzo: true,
  divisionId: "torso-pierna",
  dias: [
    {
      nombre: "Torso A",
      ejercicios: [{ ejercicioId: "EJ-001", series: 3, repsMin: 8, repsMax: 12, descansoSeg: 60 }],
    },
    { nombre: "Pierna A", ejercicios: [] },
  ],
  ...cambios,
});

describe("borrador de la rutina a medio armar (REQ-F4-37)", () => {
  it("TST-F4-149 lo guardado se lee igual con su clave, también con valores fuera de rango (el creador los marca)", () => {
    const b = borrador();
    guardarBorrador(b);
    expect(leerBorrador("nueva")).toEqual(b);
    const conMalos = borrador({
      dias: [
        { nombre: "", ejercicios: [{ ejercicioId: "EJ-001", series: 0, repsMin: 8, repsMax: 200, descansoSeg: 60 }] },
      ],
    });
    guardarBorrador(conMalos);
    expect(leerBorrador("nueva")).toEqual(conMalos);
  });

  it("TST-F4-149 la clave distingue la rutina nueva de la versión de la que se edita", () => {
    expect(claveBorrador()).toBe("nueva");
    expect(claveBorrador({ rutinaId: "r1", versionId: "v2" })).toBe("editar:r1:v2");
  });

  it("TST-F4-150 el de otra rutina o de otra versión no se usa, y borrar con clave no borra el de otra", () => {
    guardarBorrador(borrador({ clave: "editar:r1:v1" }));
    expect(leerBorrador("editar:r1:v2")).toBeNull();
    expect(leerBorrador("nueva")).toBeNull();
    borrarBorrador("nueva");
    expect(leerBorrador("editar:r1:v1")).not.toBeNull();
    borrarBorrador("editar:r1:v1");
    expect(sessionStorage.getItem(CLAVE_BORRADOR)).toBeNull();
  });

  it("TST-F4-150 uno ilegible o con otra forma se ignora", () => {
    const malos: unknown[] = [
      "{no es json",
      { ...borrador(), v: 2 },
      { ...borrador(), v: 1, lugar: "plaza" },
      { ...borrador(), v: 1, refuerzo: "sí" },
      { ...borrador(), v: 1, equipo: [3] },
      { ...borrador(), v: 1, divisionId: 4 },
      { ...borrador(), v: 1, dias: Array.from({ length: 7 }, () => ({ nombre: "D", ejercicios: [] })) },
      { ...borrador(), v: 1, dias: [{ nombre: "D", ejercicios: [{ ejercicioId: "EJ-001", series: "3" }] }] },
      { ...borrador(), v: 1, dias: [{ nombre: 5, ejercicios: [] }] },
      {
        ...borrador(),
        v: 1,
        dias: [
          {
            nombre: "D",
            ejercicios: Array.from({ length: 31 }, () => ({
              ejercicioId: "EJ-001",
              series: 3,
              repsMin: 8,
              repsMax: 12,
              descansoSeg: 60,
            })),
          },
        ],
      },
      null,
      [],
    ];
    for (const m of malos) {
      sessionStorage.setItem(CLAVE_BORRADOR, typeof m === "string" ? m : JSON.stringify(m));
      expect(leerBorrador("nueva")).toBeNull();
    }
  });

  it("TST-F4-150 sin almacenamiento disponible no rompe: no guarda ni lee nada", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("cuota");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("sin acceso");
    });
    expect(() => guardarBorrador(borrador())).not.toThrow();
    expect(leerBorrador("nueva")).toBeNull();
    expect(() => borrarBorrador()).not.toThrow();
  });
});
