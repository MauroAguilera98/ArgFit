// REQ-F5-24 · TST-F5-158 · TASK-D3-33
// REQ-F1-20 · REQ-F5-24 · TST-F1-072 · TST-F1-073 · TST-F1-074 · TST-F5-069 · TST-F5-070 · TST-F5-071 · TASK-F1-11 · TASK-F5-15
import { describe, expect, it } from "vitest";
import {
  BARRA_POR_DEFECTO,
  type BarraDiscos,
  barraYDiscos,
  DISCOS_POSIBLES,
  discosDelEjercicio,
  discosPorLado,
  listaDeDiscos,
  validarBarraDiscos,
} from "./discos";
import { lbACentesimas } from "./unidades";

const reglas = import.meta.glob(["./progresion/*.ts", "./plan.ts", "./recomendaciones.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

describe("barra y discos del perfil (REQ-F1-20, DES-F1-07)", () => {
  it("TST-F1-074 los valores por defecto son los de REQ-F1-20, en centésimas de cada unidad", () => {
    expect(BARRA_POR_DEFECTO).toEqual({ kg: 2000, lb: 4500 });
    expect(DISCOS_POSIBLES.kg).toEqual([2500, 2000, 1500, 1000, 500, 250, 125]);
    expect(DISCOS_POSIBLES.lb).toEqual([4500, 3500, 2500, 1000, 500, 250]);
  });

  it("TST-F5-158 los discos se cuentan con la barra del ejercicio, y con la de Preferencias si es la misma o no se sabe", () => {
    const kg = barraYDiscos({ unidades: "kg" });
    expect(discosDelEjercicio(1000, kg)).toEqual({ ...kg, barra: 1000 });
    expect(discosDelEjercicio(2000, kg)).toBe(kg);
    expect(discosDelEjercicio(undefined, kg)).toBe(kg);
    const lb = barraYDiscos({ unidades: "lb" });
    expect(discosDelEjercicio(lbACentesimas(4500), lb)).toBe(lb);
    expect(discosDelEjercicio(lbACentesimas(2500), lb)).toEqual({ ...lb, barra: 2500 });
    // Un peso que no es el de una barra posible no se usa.
    expect(discosDelEjercicio(50, kg)).toBe(kg);
  });

  it("TST-F1-074 sin barra ni discos elegidos (perfil o respaldo de antes) valen los de la unidad actual", () => {
    expect(barraYDiscos({ unidades: "kg" })).toEqual({ unidad: "kg", barra: 2000, discos: DISCOS_POSIBLES.kg });
    expect(barraYDiscos({ unidades: "lb" })).toEqual({ unidad: "lb", barra: 4500, discos: DISCOS_POSIBLES.lb });
  });

  it("TST-F1-074 con barra y discos elegidos en kg y las unidades en lb, valen los de lb hasta elegir otros", () => {
    const elegidos: BarraDiscos = { unidad: "kg", barra: 1500, discos: [2000, 1000] };
    expect(barraYDiscos({ unidades: "kg", barraDiscos: elegidos })).toEqual(elegidos);
    expect(barraYDiscos({ unidades: "lb", barraDiscos: elegidos })).toEqual({
      unidad: "lb",
      barra: 4500,
      discos: DISCOS_POSIBLES.lb,
    });
  });

  it("TST-F1-072 una barra de 15 kg sin el disco de 25 es válida", () => {
    expect(validarBarraDiscos({ unidad: "kg", barra: 1500, discos: [2000, 1500, 1000, 500, 250, 125] })).toBeNull();
    expect(validarBarraDiscos({ unidad: "lb", barra: 3500, discos: [4500] })).toBeNull();
    expect(validarBarraDiscos({ unidad: "kg", barra: 100, discos: [125] })).toBeNull();
    expect(validarBarraDiscos({ unidad: "kg", barra: 5000, discos: [125] })).toBeNull();
    expect(validarBarraDiscos({ unidad: "lb", barra: 200, discos: [250] })).toBeNull();
    expect(validarBarraDiscos({ unidad: "lb", barra: 11000, discos: [250] })).toBeNull();
  });

  it.each([
    ["barra de 0 kg", { unidad: "kg", barra: 0, discos: [2000] }],
    ["barra de 80 kg", { unidad: "kg", barra: 8000, discos: [2000] }],
    ["barra de 0,75 kg", { unidad: "kg", barra: 75, discos: [2000] }],
    ["barra de 50,25 kg", { unidad: "kg", barra: 5025, discos: [2000] }],
    ["barra de 1,5 lb", { unidad: "lb", barra: 150, discos: [4500] }],
    ["barra de 110,5 lb", { unidad: "lb", barra: 11050, discos: [4500] }],
    ["barra fuera de la grilla de kg", { unidad: "kg", barra: 2010, discos: [2000] }],
    ["barra fuera de la grilla de lb", { unidad: "lb", barra: 4525, discos: [4500] }],
    ["barra con decimales", { unidad: "kg", barra: 2000.5, discos: [2000] }],
    ["barra en texto", { unidad: "kg", barra: "20", discos: [2000] }],
    ["sin discos", { unidad: "kg", barra: 2000, discos: [] }],
    ["un disco que no está en la lista", { unidad: "kg", barra: 2000, discos: [3000] }],
    ["un disco de lb en kg", { unidad: "kg", barra: 2000, discos: [4500] }],
    ["un disco repetido", { unidad: "kg", barra: 2000, discos: [2000, 2000] }],
    ["discos de menor a mayor", { unidad: "kg", barra: 2000, discos: [1000, 2000] }],
    ["discos que no son una lista", { unidad: "kg", barra: 2000, discos: "2000" }],
    ["otra unidad", { unidad: "g", barra: 2000, discos: [2000] }],
    ["un campo de más", { unidad: "kg", barra: 2000, discos: [2000], extra: 1 }],
    ["sin unidad", { barra: 2000, discos: [2000] }],
    ["null", null],
    ["una lista", [2000]],
  ])("TST-F1-073 rechaza %s", (_caso, valor) => {
    expect(validarBarraDiscos(valor)).not.toBeNull();
  });

  it("TST-F1-073 el mensaje dice qué está mal, en la unidad de la persona", () => {
    expect(validarBarraDiscos({ unidad: "kg", barra: 0, discos: [2000] })).toBe("La barra va de 1 a 50 kg, de a 0,25.");
    expect(validarBarraDiscos({ unidad: "lb", barra: 0, discos: [4500] })).toBe("La barra va de 2 a 110 lb, de a 0,5.");
    expect(validarBarraDiscos({ unidad: "kg", barra: 2000, discos: [] })).toBe("Marcá al menos un disco.");
  });

  it("TST-F1-072 la lista de discos se escribe con coma decimal y 'y' antes del último", () => {
    expect(listaDeDiscos([2500, 125])).toBe("25 y 1,25");
    expect(listaDeDiscos([2000])).toBe("20");
    expect(listaDeDiscos([2500, 2500, 1000, 250])).toBe("25, 25, 10 y 2,5");
    expect(listaDeDiscos([])).toBe("");
  });

  it("TST-F1-072 ninguna regla de progresión, plan ni recomendaciones importa discos.ts ni lee la barra y los discos", () => {
    const archivos = Object.keys(reglas).filter((a) => !a.endsWith(".test.ts"));
    expect(archivos.some((a) => a.includes("/progresion/sugerirCarga.ts"))).toBe(true);
    expect(archivos.some((a) => a.endsWith("/plan.ts"))).toBe(true);
    expect(archivos.some((a) => a.endsWith("/recomendaciones.ts"))).toBe(true);
    for (const a of archivos) {
      expect(reglas[a], a).not.toMatch(/["'][^"']*\/discos["']/);
      expect(reglas[a], a).not.toMatch(/barraDiscos|barraYDiscos|discosPorLado|DISCOS_POSIBLES|BARRA_POR_DEFECTO/);
    }
  });
});

describe("qué discos poner (REQ-F5-24, DES-F5-06)", () => {
  const KG = DISCOS_POSIBLES.kg;

  it("TST-F5-069 60 kg con la barra de 20 son 20 de cada lado; 72,5 kg son 25 y 1,25", () => {
    expect(discosPorLado(6000, 2000, KG)).toEqual({ tipo: "discos", porLado: [2000], total: 6000, exacto: true });
    expect(discosPorLado(7250, 2000, KG)).toEqual({ tipo: "discos", porLado: [2500, 125], total: 7250, exacto: true });
  });

  it("TST-F5-069 a igual peso gana la combinación con menos discos, de mayor a menor", () => {
    // 50 por lado: 25 + 25 (2 discos), no 20 + 20 + 10 (3).
    expect(discosPorLado(12000, 2000, KG)).toEqual({
      tipo: "discos",
      porLado: [2500, 2500],
      total: 12000,
      exacto: true,
    });
    // 30 por lado con 20, 15 y 10: 15 + 15 o 20 + 10 tienen 2 discos; nunca 10 + 10 + 10.
    const r = discosPorLado(8000, 2000, [2000, 1500, 1000]);
    expect(r.tipo === "discos" && r.porLado.length).toBe(2);
  });

  it("TST-F5-070 con la carga menor o igual que la barra no hay discos", () => {
    expect(discosPorLado(1500, 2000, KG)).toEqual({ tipo: "menor" });
    expect(discosPorLado(2000, 2000, KG)).toEqual({ tipo: "barra sola" });
  });

  it("TST-F5-071 con solo 20 y 10 y 75 kg queda 20 de cada lado y lo más cercano sin pasarse es 60", () => {
    expect(discosPorLado(7500, 2000, [2000, 1000])).toEqual({
      tipo: "discos",
      porLado: [2000],
      total: 6000,
      exacto: false,
    });
  });

  it("TST-F5-071 en lb con los valores por defecto, 135 lb son 45 de cada lado", () => {
    expect(discosPorLado(13500, 4500, DISCOS_POSIBLES.lb)).toEqual({
      tipo: "discos",
      porLado: [4500],
      total: 13500,
      exacto: true,
    });
  });

  it("TST-F5-071 si no entra ni el disco más chico, va la barra sola como lo más cercano", () => {
    expect(discosPorLado(2100, 2000, KG)).toEqual({ tipo: "discos", porLado: [], total: 2000, exacto: false });
  });

  it("TST-F5-071 nunca pasa la carga y es el máximo posible (comparado con una búsqueda exhaustiva)", () => {
    const discos = [2000, 1500, 1000, 250];
    for (let carga = 2125; carga <= 12000; carga += 125) {
      const r = discosPorLado(carga, 2000, discos);
      if (r.tipo !== "discos") throw new Error("esperaba discos");
      expect(r.total).toBeLessThanOrEqual(carga);
      expect(r.total).toBe(2000 + 2 * r.porLado.reduce((a, b) => a + b, 0));
      // Lo mejor por lado, a fuerza bruta: hasta 6 de cada disco alcanza para 50 kg por lado.
      const objetivo = Math.floor((carga - 2000) / 2);
      let mejor = 0;
      for (let a = 0; a <= 3; a++)
        for (let b = 0; b <= 4; b++)
          for (let c = 0; c <= 6; c++)
            for (let d = 0; d <= 4; d++) {
              const s = a * 2000 + b * 1500 + c * 1000 + d * 250;
              if (s <= objetivo && s > mejor) mejor = s;
            }
      expect(r.total, `carga ${carga}`).toBe(2000 + 2 * mejor);
      expect([...r.porLado].sort((x, y) => y - x)).toEqual(r.porLado);
    }
  });
});
