// REQ-F2-02 · REQ-F2-03 · TST-F2-003 · TST-F2-004 · TST-F2-026 · TST-F2-027 · TST-F2-028 · TST-F2-029 · TASK-F2-02 · TASK-F2-04 · TASK-F2-05 · TASK-D1-06 · TST-F2-044 · TST-F2-045 · TST-F2-046 · TASK-F2-14
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import { alternativaPara, disponible, EN_MULTIUSO, marcaDeNivel, remoInvertidoSinBarra } from "./disponible";
import { NIVELES } from "./puedeEntrenar";
import type { EjercicioBase, Perfil } from "./tipos";

type P = Pick<Perfil, "lugar" | "equipo">;
const casaMancuernasBandas: P = { lugar: "casa", equipo: ["mancuernas", "bandas"] };
const EQUIPO_CASA = new Set(["mancuernas", "bandas", "peso corporal"]);

const ej = (id: string): EjercicioBase => {
  const e = ejercicioPorId(id);
  if (e === undefined) throw new Error(`falta ${id}`);
  return e;
};

describe("disponible (DES-F2-02)", () => {
  it("TST-F2-003 en casa con mancuernas y bandas, las alternativas del patrón tirón usan mancuernas, bandas o peso corporal", () => {
    const tirones = BIBLIOTECA.filter((e) => e.patron === "tirón" && disponible(e, casaMancuernasBandas));
    expect(tirones.length).toBeGreaterThan(0);
    for (const e of tirones) expect(EQUIPO_CASA.has(e.equipo)).toBe(true);
    // Las alternativas que propone la app para un tirón de gimnasio también lo cumplen.
    const alt = alternativaPara(ej("EJ-039"), ["lumbar"], casaMancuernasBandas, []);
    expect(alt).not.toBeNull();
    expect(alt === null || EQUIPO_CASA.has(alt.equipo)).toBe(true);
  });

  it("TST-F2-004 en casa con mancuernas y bandas no aparece barra, máquina, polea ni barra de dominadas", () => {
    const disponibles = BIBLIOTECA.filter((e) => disponible(e, casaMancuernasBandas));
    expect(disponibles.length).toBeGreaterThan(0);
    for (const e of disponibles) {
      expect(["barra", "máquina", "polea", "barra de dominadas"]).not.toContain(e.equipo);
      expect(e.lugar).toBe("gimnasio y casa");
    }
  });

  it("TST-F2-004 el peso corporal está siempre disponible, en casa sin equipo y en el gimnasio", () => {
    for (const lugar of ["casa", "gimnasio"]) {
      expect(disponible({ id: "EJ-X", lugar: "gimnasio y casa", equipo: "peso corporal" }, { lugar, equipo: [] })).toBe(
        true,
      );
    }
  });

  it("TST-F2-003 un ejercicio de gimnasio no está disponible en casa aunque el equipo coincida; el de la barra de dominadas sí con ella", () => {
    expect(
      disponible({ id: "EJ-X", lugar: "gimnasio", equipo: "mancuernas" }, { lugar: "casa", equipo: ["mancuernas"] }),
    ).toBe(false);
    expect(disponible(ej("EJ-044"), { lugar: "casa", equipo: ["barra de dominadas"] })).toBe(true);
    expect(disponible(ej("EJ-044"), { lugar: "casa", equipo: ["bandas"] })).toBe(false);
  });

  it("TST-F2-004 la alternativa respeta el equipo de casa y no propone un bloqueado ni uno de carga alta para la zona", () => {
    const base = alternativaPara(ej("EJ-032"), ["hombro"], casaMancuernasBandas, []);
    expect(base).not.toBeNull();
    const otra = alternativaPara(ej("EJ-032"), ["hombro"], casaMancuernasBandas, base === null ? [] : [base.id]);
    expect(otra?.id).not.toBe(base?.id);
    for (const a of [base, otra]) {
      expect(a?.cargaAltaPara ?? []).not.toContain("hombro");
      expect(a === null || disponible(a, casaMancuernasBandas)).toBe(true);
    }
  });
});

describe("remo invertido en casa (DES-F4-01)", () => {
  it("TST-F2-004 en casa sin barra de dominadas ninguna alternativa propone el remo invertido en barra baja", () => {
    const perfiles: P[] = [
      { lugar: "casa", equipo: [] },
      casaMancuernasBandas,
      { lugar: "casa", equipo: ["máquina multiuso"] },
    ];
    const zonasPosibles: (string | null)[] = [
      null,
      "lumbar",
      "hombro",
      "rodilla",
      "codo",
      "muñeca",
      "cuello",
      "cadera",
    ];
    for (const perfil of perfiles)
      for (const base of BIBLIOTECA)
        for (const zona of zonasPosibles) {
          const otra = alternativaPara(base, base.cargaAltaPara, perfil, [], zona);
          expect(otra?.id).not.toBe("EJ-065");
        }
    // Con la barra de dominadas o en el gimnasio la regla no lo excluye.
    const remo = ej("EJ-065");
    expect(remoInvertidoSinBarra(remo, { lugar: "casa", equipo: [] })).toBe(true);
    expect(remoInvertidoSinBarra(remo, { lugar: "casa", equipo: ["barra de dominadas"] })).toBe(false);
    expect(remoInvertidoSinBarra(remo, { lugar: "gimnasio", equipo: [] })).toBe(false);
  });
});

describe("máquina multiuso en casa (D65)", () => {
  const conMultiuso: P = { lugar: "casa", equipo: ["máquina multiuso"] };
  it("TST-F2-026 con la máquina multiuso aparecen los de polea y sus estaciones (jalón, press de pecho, curl femoral)", () => {
    for (const id of ["EJ-047", "EJ-042", "EJ-028", "EJ-011", "EJ-022"])
      expect(disponible(ej(id), conMultiuso)).toBe(true);
    expect(BIBLIOTECA.filter((e) => e.equipo === "polea").every((e) => disponible(e, conMultiuso))).toBe(true);
  });
  it("TST-F2-027 la prensa, las paralelas y la barra no se dan por incluidas, ni la polea sin la máquina", () => {
    for (const id of ["EJ-006", "EJ-032", "EJ-036", "EJ-063"]) expect(disponible(ej(id), conMultiuso)).toBe(false);
    expect(BIBLIOTECA.filter((e) => e.equipo === "barra").some((e) => disponible(e, conMultiuso))).toBe(false);
    expect(disponible(ej("EJ-047"), casaMancuernasBandas)).toBe(false);
  });
  it("TST-F2-026 con la máquina se suma exactamente lo de polea y EN_MULTIUSO, también junto con otro equipo", () => {
    const combinado: P = { lugar: "casa", equipo: ["mancuernas", "bandas", "máquina multiuso"] };
    for (const e of BIBLIOTECA) {
      const extra = e.equipo === "polea" || EN_MULTIUSO.includes(e.id);
      expect(disponible(e, conMultiuso)).toBe(e.equipo === "peso corporal" || extra);
      expect(disponible(e, combinado)).toBe(disponible(e, casaMancuernasBandas) || extra);
    }
  });
  it("TST-F2-026 las alternativas con solo la máquina multiuso quedan dentro de lo disponible", () => {
    for (const base of BIBLIOTECA) {
      const otra = alternativaPara(base, base.cargaAltaPara ?? [], conMultiuso, []);
      expect(otra === null || disponible(otra, conMultiuso)).toBe(true);
    }
  });
});

describe("marcaDeNivel (DES-F2-02, D76)", () => {
  const RANGO: Record<string, number> = { principiante: 0, intermedio: 1, avanzado: 2 };

  it("TST-F2-028 una principiante ve 'Intermedio' en amarillo y 'Avanzado' en rojo; una intermedia, 'Avanzado' en amarillo", () => {
    expect(marcaDeNivel("principiante", "intermedio")).toEqual({ texto: "Intermedio", tono: "amarillo" });
    expect(marcaDeNivel("principiante", "avanzado")).toEqual({ texto: "Avanzado", tono: "rojo" });
    expect(marcaDeNivel("intermedio", "avanzado")).toEqual({ texto: "Avanzado", tono: "amarillo" });
  });

  it("TST-F2-029 sin marca cuando el ejercicio es del nivel de la persona o de uno más bajo", () => {
    expect(marcaDeNivel("intermedio", "intermedio")).toBeNull();
    expect(marcaDeNivel("intermedio", "principiante")).toBeNull();
    expect(marcaDeNivel("principiante", "principiante")).toBeNull();
    for (const nivel of NIVELES) expect(marcaDeNivel("avanzado", nivel)).toBeNull();
  });

  it("TST-F2-028 en las 9 combinaciones hay marca solo si el ejercicio es de un nivel más alto, y su texto es ese nivel", () => {
    for (const persona of NIVELES) {
      for (const nivel of NIVELES) {
        const marca = marcaDeNivel(persona, nivel);
        const masAlto = (RANGO[nivel] ?? 0) > (RANGO[persona] ?? 0);
        expect(marca !== null).toBe(masAlto);
        if (marca !== null) expect(marca.texto.toLowerCase()).toBe(nivel);
      }
    }
  });

  it("TST-F2-028 alternativaPara no filtra por nivel: para un propio de piernas que carga el hombro puede dar uno intermedio", () => {
    // Un ejercicio propio no trae alternativas de ficha: sale la primera de su patrón sin carga alta para la zona.
    const propio = { id: "propio-1", patron: "piernas", alternativas: {}, cargaAltaPara: ["hombro"] };
    const alt = alternativaPara(propio, ["hombro"], { lugar: "gimnasio", equipo: [] }, []);
    expect(alt).not.toBeNull();
    expect(alt?.nivel).toBe("intermedio");
    expect(alt?.cargaAltaPara).not.toContain("hombro");
    expect(alt === null ? null : marcaDeNivel("principiante", alt.nivel)).toEqual({
      texto: "Intermedio",
      tono: "amarillo",
    });
  });
});

describe("la alternativa sale de las zonas declaradas y del mismo patrón (REQ-F2-03, TASK-F2-14)", () => {
  const gimnasio: P = { lugar: "gimnasio", equipo: [] };
  // Oráculo simulado contra el catálogo: gimnasio y una sola zona declarada.
  const ORACULO: readonly [string, string, string][] = [
    ["EJ-002", "rodilla", "EJ-006"],
    ["EJ-002", "codo", "EJ-003"],
    ["EJ-001", "rodilla", "EJ-006"],
    ["EJ-001", "cervical", "EJ-003"],
    ["EJ-034", "cervical", "EJ-035"],
    ["EJ-034", "lumbar", "EJ-035"],
    ["EJ-039", "lumbar", "EJ-040"],
    ["EJ-045", "hombro", "EJ-048"],
    ["EJ-051", "cervical", "EJ-047"],
    ["EJ-052", "codo", "EJ-054"],
    ["EJ-055", "codo", "EJ-056"],
    ["EJ-032", "codo", "EJ-026"],
    ["EJ-032", "hombro", "EJ-026"],
    ["EJ-007", "rodilla", "EJ-006"],
    ["EJ-009", "tobillo", "EJ-006"],
    ["EJ-015", "lumbar", "EJ-018"],
    ["EJ-165", "codo", "EJ-027"],
  ];

  it("TST-F2-044 gimnasio + rodilla: la sentadilla frontal da la prensa de piernas (piernas), no la extensión de tríceps en polea", () => {
    const frontal = ej("EJ-002");
    // La rodilla es la última zona de `cargaAltaPara`: la lista del codo (que empieza por EJ-056) no se mira.
    expect(frontal.cargaAltaPara.indexOf("rodilla")).toBe(frontal.cargaAltaPara.length - 1);
    expect(frontal.alternativas.codo?.[0]).toBe("EJ-056");
    const alt = alternativaPara(frontal, ["rodilla"], gimnasio, []);
    expect(alt?.id).toBe("EJ-006");
    expect(alt?.patron).toBe("piernas");
    expect(alt?.id).not.toBe("EJ-056");
  });

  it("TST-F2-044 con una sola zona declarada, cada caso del oráculo da su alternativa, del mismo patrón y sin carga alta para la zona", () => {
    for (const [id, zona, esperado] of ORACULO) {
      const e = ej(id);
      const alt = alternativaPara(e, [zona], gimnasio, []);
      expect(alt?.id, `${id} ${zona}`).toBe(esperado);
      expect(alt?.patron, `${id} ${zona}`).toBe(e.patron);
      expect(alt?.cargaAltaPara ?? [], `${id} ${zona}`).not.toContain(zona);
    }
  });

  it("TST-F2-044 con dos zonas declaradas se miran sus listas en el orden de cargaAltaPara y gana la primera del mismo patrón y músculo", () => {
    // EJ-002 carga codo, muñeca, cadera y rodilla: con codo y rodilla, primero la lista del codo; EJ-056, EJ-054 y EJ-026
    // son de otro patrón, EJ-003 (goblet) es de piernas, trabaja el cuádriceps y no carga ni el codo ni la rodilla.
    const alt = alternativaPara(ej("EJ-002"), ["rodilla", "codo"], gimnasio, []);
    expect(alt?.id).toBe("EJ-003");
    expect(alt?.patron).toBe("piernas");
    for (const z of ["codo", "rodilla"]) expect(alt?.cargaAltaPara ?? []).not.toContain(z);
    // Si la goblet está bloqueada, sigue la lista del codo antes de pasar a la de la rodilla.
    const sinGoblet = alternativaPara(ej("EJ-002"), ["rodilla", "codo"], gimnasio, ["EJ-003"]);
    expect(sinGoblet?.patron).toBe("piernas");
    expect(sinGoblet?.id).not.toBe("EJ-003");
    expect(ej("EJ-002").alternativas.codo).toContain(sinGoblet?.id);
  });

  it("TST-F2-044 la zona del dolor va primero, aunque no sea la primera de cargaAltaPara", () => {
    // Sin zonas declaradas y dolor en la rodilla: la lista de la rodilla, no la del codo.
    const alt = alternativaPara(ej("EJ-002"), [], gimnasio, [], "rodilla");
    expect(alt?.id).toBe("EJ-006");
    // Con codo declarado y dolor en la rodilla: primero la lista de la rodilla (EJ-006 no carga ninguna de las dos).
    const ambas = alternativaPara(ej("EJ-002"), ["codo"], gimnasio, [], "rodilla");
    expect(ambas?.id).toBe("EJ-006");
  });

  it("TST-F2-045 sin candidata del mismo patrón devuelve null y nunca uno de otro patrón (biblioteca chica)", () => {
    const base = ej("EJ-002");
    const chica: EjercicioBase[] = [
      base,
      { ...ej("EJ-056") },
      { ...ej("EJ-018") },
      // Del mismo patrón, pero de carga alta para la rodilla: no es candidata.
      { ...ej("EJ-006"), id: "EJ-X1", cargaAltaPara: ["rodilla"] },
    ];
    expect(alternativaPara(base, ["rodilla"], gimnasio, [], null, chica)).toBeNull();
    // Con una de piernas libre, esa (aunque no esté en ninguna lista).
    const conUna = [...chica, { ...ej("EJ-006"), id: "EJ-X2", cargaAltaPara: [] }];
    expect(alternativaPara(base, ["rodilla"], gimnasio, [], null, conUna)?.id).toBe("EJ-X2");
    // Con la única de piernas bloqueada, otra vez null.
    expect(alternativaPara(base, ["rodilla"], gimnasio, ["EJ-X2"], null, conUna)).toBeNull();
  });

  it("TST-F2-045 la bicicleta fija (única de su patrón) con cualquier dolor no tiene alternativa", () => {
    const bici = ej("EJ-063");
    expect(BIBLIOTECA.filter((e) => e.patron === bici.patron).map((e) => e.id)).toEqual(["EJ-063"]);
    for (const dolor of ["lumbar", "cervical", "hombro", "codo", "muñeca", "cadera", "rodilla", "tobillo"]) {
      expect(alternativaPara(bici, [], gimnasio, [], dolor), dolor).toBeNull();
    }
  });

  it("TST-F2-045 en casa sin equipo un tirón no tiene alternativa: no hay tirón disponible y no se ofrece otro patrón", () => {
    const sinEquipo: P = { lugar: "casa", equipo: [] };
    for (const e of BIBLIOTECA.filter((x) => x.patron === "tirón" && x.cargaAltaPara.length > 0)) {
      expect(alternativaPara(e, e.cargaAltaPara, sinEquipo, []), e.id).toBeNull();
    }
  });

  it("TST-F2-046 en cada lugar y equipo, combinación de zonas y zona de dolor, toda alternativa es del mismo patrón, otra y sin carga alta para las zonas a evitar", () => {
    const ZONAS = ["lumbar", "cervical", "hombro", "codo", "muñeca", "cadera", "rodilla", "tobillo"];
    const EQUIPOS = ["mancuernas", "bandas", "barra de dominadas"];
    const perfiles: P[] = [gimnasio];
    for (let m = 0; m < 1 << EQUIPOS.length; m++) {
      perfiles.push({ lugar: "casa", equipo: EQUIPOS.filter((_, i) => (m >> i) & 1) });
    }
    let nulas = 0;
    let ofrecidas = 0;
    for (const e of BIBLIOTECA.filter((x) => x.tipo === "fuerza")) {
      for (const p of perfiles) {
        for (let m = 0; m < 1 << ZONAS.length; m++) {
          const zonas = ZONAS.filter((_, i) => (m >> i) & 1);
          for (const dolor of [null, ...ZONAS]) {
            const evitar = dolor === null ? zonas : [...new Set([...zonas, dolor])];
            const alt = alternativaPara(e, zonas, p, [], dolor);
            if (alt === null) {
              nulas++;
              continue;
            }
            ofrecidas++;
            if (alt.patron !== e.patron || alt.id === e.id || alt.cargaAltaPara.some((z) => evitar.includes(z))) {
              throw new Error(`${e.id} → ${alt.id} ${p.lugar} ${p.equipo.join("+")} ${zonas.join("+")} dolor ${dolor}`);
            }
            if (!disponible(alt, p)) throw new Error(`${alt.id} no disponible en ${p.lugar} ${p.equipo.join("+")}`);
          }
        }
      }
    }
    // El recorrido no es vacío: la mayoría de los casos ofrece una alternativa.
    expect(ofrecidas).toBeGreaterThan(nulas);
  }, 120_000); // ~83 ejercicios × 9 perfiles × 256 combinaciones × 9 dolores
});
