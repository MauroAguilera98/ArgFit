// REQ-F2-02 · TST-F2-094 · TASK-F2-31
// REQ-F2-03 · TST-F2-088 · TASK-D3-25 · TST-F2-100 · TASK-F2-33
// REQ-F2-02 · REQ-F2-03 · TST-F2-003 · TST-F2-004 · TST-F2-026 · TST-F2-027 · TST-F2-028 · TST-F2-029 · TASK-F2-02 · TASK-F2-04 · TASK-F2-05 · TASK-D1-06 · TST-F2-044 · TST-F2-045 · TST-F2-046 · TST-F2-047 · TASK-F2-14
import { describe, expect, it } from "vitest";
import { BIBLIOTECA, ejercicioPorId } from "../catalogo/biblioteca";
import {
  alternativaPara,
  disponible,
  EN_MULTIUSO,
  MAQUINA_MULTIUSO,
  marcaDeNivel,
  PIDEN_BANCO,
  remoInvertidoSinBarra,
} from "./disponible";
import { NIVELES, SIN_BANCO } from "./puedeEntrenar";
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
  it("TST-F2-094 sin banco no se proponen los que lo piden, ni como alternativa; un perfil que nunca lo contestó sigue igual", () => {
    const sinBanco: P = { lugar: "casa", equipo: ["mancuernas", "bandas", SIN_BANCO] };
    for (const id of PIDEN_BANCO) {
      expect(disponible(ej(id), casaMancuernasBandas), id).toBe(true);
      expect(disponible(ej(id), sinBanco), id).toBe(false);
      expect(disponible(ej(id), { lugar: "gimnasio", equipo: [] }), id).toBe(true);
    }
    // Lo demás no cambia: solo se van los que piden banco.
    const ids = (p: P) => BIBLIOTECA.filter((e) => disponible(e, p)).map((e) => e.id);
    expect(ids(sinBanco)).toEqual(ids(casaMancuernasBandas).filter((id) => !PIDEN_BANCO.has(id)));
    for (const e of BIBLIOTECA) {
      const alt = alternativaPara(e, [], sinBanco, []);
      expect(alt === null || !PIDEN_BANCO.has(alt.id), e.id).toBe(true);
    }
  });

  it("TST-F2-097 en casa, las dominadas asistidas con banda piden la banda además de la barra; en el gimnasio están siempre", () => {
    const asistidas = ej("EJ-046");
    expect(disponible(asistidas, { lugar: "casa", equipo: ["barra de dominadas"] })).toBe(false);
    expect(disponible(asistidas, { lugar: "casa", equipo: ["bandas"] })).toBe(false);
    expect(disponible(asistidas, { lugar: "casa", equipo: ["barra de dominadas", "bandas"] })).toBe(true);
    expect(disponible(asistidas, { lugar: "gimnasio", equipo: [] })).toBe(true);
    // Las negativas solo piden la barra.
    expect(disponible(ej("EJ-166"), { lugar: "casa", equipo: ["barra de dominadas"] })).toBe(true);
  });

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

  it("TST-F2-100 para cambiar un press de hombros va primero otro que lo trabaje más que un press de pecho plano", () => {
    // Sin zonas que lo carguen no hay listas: decide el músculo principal.
    const bandas = { lugar: "casa", equipo: ["bandas"] };
    expect(alternativaPara(ej("EJ-036"), [], bandas, [])?.id).toBe("EJ-164");
    expect(alternativaPara(ej("EJ-036"), [], gimnasio, [])?.id).toBe("EJ-027");
  });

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

  it("TST-F2-045 la bicicleta fija con cualquier dolor y las otras máquinas de cardio pausadas no tiene alternativa", () => {
    const bici = ej("EJ-063");
    const otras = BIBLIOTECA.filter((e) => e.patron === bici.patron && e.id !== bici.id).map((e) => e.id);
    expect(otras).toEqual(["EJ-203", "EJ-204", "EJ-205", "EJ-206"]);
    for (const dolor of ["lumbar", "cervical", "hombro", "codo", "muñeca", "cadera", "rodilla", "tobillo"]) {
      // Con las otras disponibles, la alternativa es una de ellas: nunca un ejercicio de otro patrón.
      expect(otras, dolor).toContain(alternativaPara(bici, [], gimnasio, [], dolor)?.id);
      expect(alternativaPara(bici, [], gimnasio, otras, dolor), dolor).toBeNull();
    }
  });

  it("TST-F2-045 en casa sin equipo un tirón no tiene alternativa: no hay tirón disponible y no se ofrece otro patrón", () => {
    const sinEquipo: P = { lugar: "casa", equipo: [] };
    for (const e of BIBLIOTECA.filter((x) => x.patron === "tirón" && x.cargaAltaPara.length > 0)) {
      expect(alternativaPara(e, e.cargaAltaPara, sinEquipo, []), e.id).toBeNull();
    }
  });

  it("TST-F2-046 en cada lugar y equipo, combinación de zonas, zona de dolor y bloqueo, toda alternativa es del mismo patrón, otra, no bloqueada y sin carga alta para las zonas a evitar", () => {
    const ZONAS = ["lumbar", "cervical", "hombro", "codo", "muñeca", "cadera", "rodilla", "tobillo"];
    // "codo y muñeca" es el dato viejo de antes de D113 (cuenta para las dos) y "otra" no es de ningún ejercicio.
    const DOLORES = [null, ...ZONAS, "codo y muñeca", "otra"];
    const EQUIPOS = ["mancuernas", "bandas", "barra de dominadas"];
    const perfiles: P[] = [gimnasio, { lugar: "casa", equipo: [MAQUINA_MULTIUSO] }];
    for (let m = 0; m < 1 << EQUIPOS.length; m++) {
      perfiles.push({ lugar: "casa", equipo: EQUIPOS.filter((_, i) => (m >> i) & 1) });
    }
    const combinaciones: string[][] = [];
    for (let m = 0; m < 1 << ZONAS.length; m++) combinaciones.push(ZONAS.filter((_, i) => (m >> i) & 1));
    // Para no pasar de ~30 s, el recorrido con bloqueos usa un subconjunto fijo de combinaciones de zonas: ninguna, cada
    // zona sola, cada par y las 8 juntas (38 de 256). Sin bloqueos se recorren las 256.
    const subconjunto = combinaciones.filter((z) => z.length <= 2 || z.length === ZONAS.length);
    let nulas = 0;
    let ofrecidas = 0;
    for (const e of BIBLIOTECA.filter((x) => x.tipo === "fuerza")) {
      const recorridos: [readonly string[], readonly string[][]][] = [
        [[], combinaciones],
        [["EJ-006"], subconjunto],
        [[e.id], subconjunto],
      ];
      for (const p of perfiles) {
        for (const [bloqueados, combis] of recorridos) {
          for (const zonas of combis) {
            for (const dolor of DOLORES) {
              const delDolor = dolor === null ? [] : dolor === "codo y muñeca" ? ["codo", "muñeca"] : [dolor];
              const delBloqueo = bloqueados.includes(e.id) ? e.cargaAltaPara : [];
              const evitar = new Set([...zonas, ...delDolor, ...delBloqueo]);
              const alt = alternativaPara(e, zonas, p, bloqueados, dolor);
              if (alt === null) {
                nulas++;
                continue;
              }
              ofrecidas++;
              if (
                alt.patron !== e.patron ||
                alt.id === e.id ||
                bloqueados.includes(alt.id) ||
                alt.cargaAltaPara.some((z) => evitar.has(z))
              ) {
                throw new Error(
                  `${e.id} → ${alt.id} ${p.lugar} ${p.equipo.join("+")} ${zonas.join("+")} dolor ${dolor} bloqueados ${bloqueados.join("+")}`,
                );
              }
              if (!disponible(alt, p)) throw new Error(`${alt.id} no disponible en ${p.lugar} ${p.equipo.join("+")}`);
            }
          }
        }
      }
    }
    // El recorrido no es vacío: la mayoría de los casos ofrece una alternativa.
    expect(ofrecidas).toBeGreaterThan(nulas);
  }, 120_000); // 171 ejercicios × 10 perfiles × (256 + 2 × 38) combinaciones × 11 dolores

  it("TST-F2-047 invariante: un ejercicio pausado por dolor, sin zonas declaradas, da una alternativa del mismo patrón, otra y sin ninguna zona que carga", () => {
    const EQUIPOS = ["mancuernas", "bandas", "barra de dominadas"];
    const perfiles: P[] = [gimnasio, { lugar: "casa", equipo: [MAQUINA_MULTIUSO] }];
    for (let m = 0; m < 1 << EQUIPOS.length; m++) {
      perfiles.push({ lugar: "casa", equipo: EQUIPOS.filter((_, i) => (m >> i) & 1) });
    }
    const nulos: string[] = [];
    let ofrecidas = 0;
    for (const e of BIBLIOTECA.filter((x) => x.tipo === "fuerza" && x.cargaAltaPara.length > 0)) {
      for (const p of perfiles) {
        const donde = `${e.id} ${p.lugar}:${p.equipo.join("+")}`;
        const alt = alternativaPara(e, [], p, [e.id]);
        if (alt === null) {
          nulos.push(donde);
          // Un null solo cuando el propio ejercicio no se puede hacer en ese perfil.
          expect(disponible(e, p), donde).toBe(false);
          continue;
        }
        ofrecidas++;
        expect(alt.id, donde).not.toBe(e.id);
        expect(alt.patron, donde).toBe(e.patron);
        for (const z of e.cargaAltaPara) expect(alt.cargaAltaPara, `${donde} ${z}`).not.toContain(z);
      }
    }
    // Los únicos casos sin alternativa: los tirones con carga alta en casa sin equipo (no hay ningún tirón disponible).
    expect(nulos).toEqual([
      "EJ-039 casa:",
      "EJ-045 casa:",
      "EJ-051 casa:",
      "EJ-052 casa:",
      "EJ-174 casa:",
      "EJ-175 casa:",
      "EJ-189 casa:",
      "EJ-190 casa:",
      "EJ-191 casa:",
      "EJ-224 casa:",
      "EJ-234 casa:",
      "EJ-238 casa:",
      "EJ-239 casa:",
      "EJ-245 casa:",
    ]);
    expect(ofrecidas).toBeGreaterThan(200);
  });

  it("TST-F2-047 sin zonas declaradas y la extensión de cuádriceps pausada por dolor: la alternativa no carga la rodilla (prensa, no sentadilla trasera)", () => {
    const extension = ej("EJ-011");
    expect(extension.cargaAltaPara).toContain("rodilla");
    const alt = alternativaPara(extension, [], gimnasio, ["EJ-011"]);
    expect(alt?.id).toBe("EJ-006");
    expect(alt?.id).not.toBe("EJ-001");
    expect(alt?.patron).toBe(extension.patron);
    expect(alt?.cargaAltaPara ?? []).not.toContain("rodilla");
  });

  it("TST-F2-047 un ejercicio pausado por dolor no da una alternativa que cargue sus zonas (lumbar, hombro, codo y muñeca, rodilla)", () => {
    const casaMancuernas: P = { lugar: "casa", equipo: ["mancuernas"] };
    const casos: readonly [string, P][] = [
      ["EJ-015", gimnasio],
      ["EJ-015", casaMancuernas],
      ["EJ-032", gimnasio],
      ["EJ-002", gimnasio],
    ];
    for (const [id, p] of casos) {
      const e = ej(id);
      expect(e.cargaAltaPara.length, id).toBeGreaterThan(0);
      const alt = alternativaPara(e, [], p, [id]);
      const donde = `${id} ${p.lugar} ${p.equipo.join("+")}`;
      expect(alt, donde).not.toBeNull();
      expect(alt?.patron, donde).toBe(e.patron);
      for (const z of e.cargaAltaPara) expect(alt?.cargaAltaPara ?? [], `${donde} ${z}`).not.toContain(z);
    }
    expect(alternativaPara(ej("EJ-015"), [], gimnasio, ["EJ-015"])?.cargaAltaPara).not.toContain("lumbar");
    const deRemo = alternativaPara(ej("EJ-032"), [], gimnasio, ["EJ-032"]);
    for (const z of ["hombro", "codo", "muñeca"]) expect(deRemo?.cargaAltaPara ?? []).not.toContain(z);
    // La sentadilla frontal pausada no da la sentadilla trasera (las dos cargan la rodilla).
    expect(alternativaPara(ej("EJ-002"), [], gimnasio, ["EJ-002"])?.id).not.toBe("EJ-001");
  });
});

describe("con dolor la alternativa no es más exigente que el ejercicio (REQ-F2-03, D154)", () => {
  const ZONAS = ["lumbar", "cervical", "hombro", "codo", "muñeca", "cadera", "rodilla", "tobillo"];
  const gim: P = { lugar: "gimnasio", equipo: [] };
  const perfiles: P[] = [gim, { lugar: "casa", equipo: [] }, casaMancuernasBandas];
  const DE_FUERZA = BIBLIOTECA.filter((e) => e.tipo === "fuerza");
  const orden = ["principiante", "intermedio", "avanzado"];

  it("TST-F2-088 en cada ejercicio, equipo y zona de dolor, ni sube de nivel ni carga una zona que el ejercicio no cargaba", () => {
    let ofrecidas = 0;
    for (const p of perfiles) {
      for (const e of DE_FUERZA) {
        for (const dolor of [...ZONAS, "otra"]) {
          // Con "otra" la pantalla evita además todo lo que carga el ejercicio (`alternativaDe`).
          const alt = alternativaPara(e, dolor === "otra" ? e.cargaAltaPara : [], p, [], dolor);
          if (alt === null) continue;
          ofrecidas++;
          const donde = `${e.nombre} con dolor en ${dolor}: ${alt.nombre}`;
          expect(orden.indexOf(alt.nivel), donde).toBeLessThanOrEqual(orden.indexOf(e.nivel));
          for (const z of alt.cargaAltaPara) expect(e.cargaAltaPara, donde).toContain(z);
        }
      }
    }
    expect(ofrecidas).toBeGreaterThan(2000);
  });

  it("TST-F2-088 prensa con dolor en otra zona: nada de sentadilla con barra; puente de glúteos con dolor cervical: otro sin peso", () => {
    expect(alternativaPara(ej("EJ-006"), [], gim, [], "otra")?.id).toBe("EJ-003");
    // También en las zonas con lista propia de PAR-43 (lumbar, rodilla, tobillo), donde figura el hip thrust con barra.
    for (const zona of ZONAS) {
      expect(alternativaPara(ej("EJ-020"), [], gim, [], zona)?.equipo, zona).toBe("peso corporal");
    }
  });

  it("TST-F2-088 si todas las del patrón son más exigentes, no hay alternativa; sin dolor se ofrecen igual, con su marca (D76)", () => {
    const simple = {
      ...ej("EJ-006"),
      id: "A",
      alternativas: {},
      cargaAltaPara: ["rodilla"],
      nivel: "principiante",
    } as EjercicioBase;
    const duro = { ...ej("EJ-001"), id: "B", alternativas: {}, cargaAltaPara: ["cervical"] } as EjercicioBase;
    expect(alternativaPara(simple, [], gim, [], "rodilla", [simple, duro])).toBeNull();
    expect(alternativaPara(simple, [], gim, ["A"], null, [simple, duro])).toBeNull();
    expect(alternativaPara(simple, ["rodilla"], gim, [], null, [simple, duro])?.id).toBe("B");
  });
});
