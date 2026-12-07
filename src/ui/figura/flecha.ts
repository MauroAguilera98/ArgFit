// REQ-F2-10 · REQ-F2-13 · TST-F2-021 · TST-F2-032 · TASK-D4-40 · TASK-D4-44 · DES-D4-06 · DES-D4-26
// La flecha del recorrido (capa común de lectura, D106): la misma forma sobre la figura propia y sobre los dibujos de
// fuente abierta. Es una curva del inicio al final, corrida hacia afuera del cuerpo, con la punta en el final.
export type Par = readonly [number, number];

export type TrazoFlecha = { cuerpo: string; punta: string; puntos: Par[] };

const n1 = (n: number) => n.toFixed(1);

/** El lado "hacia afuera": la normal del recorrido que se aleja del centro del cuerpo. */
export function ladoAfuera(de: Par, a: Par, centro: Par): Par {
  const largo = Math.hypot(a[0] - de[0], a[1] - de[1]) || 1;
  const lado: Par = [-(a[1] - de[1]) / largo, (a[0] - de[0]) / largo];
  const medio: Par = [(de[0] + a[0]) / 2, (de[1] + a[1]) / 2];
  return (centro[0] - medio[0]) * lado[0] + (centro[1] - medio[1]) * lado[1] > 0 ? [-lado[0], -lado[1]] : lado;
}

/** La flecha de `de` a `a`, corrida hacia `lado`. `escala` adapta la separación y la punta al tamaño del cuadro (1 = 200 de ancho). */
export function trazoFlecha(de: Par, a: Par, lado: Par, escala = 1): TrazoFlecha {
  const largo = Math.hypot(a[0] - de[0], a[1] - de[1]);
  const separacion = 13 * escala;
  const en = (t: number, afuera: number): Par => [
    de[0] + (a[0] - de[0]) * t + lado[0] * afuera,
    de[1] + (a[1] - de[1]) * t + lado[1] * afuera,
  ];
  const p0 = en(0.12, separacion);
  const p1 = en(0.88, separacion);
  const c = en(0.5, separacion + largo * 0.16);
  const ld = Math.hypot(p1[0] - c[0], p1[1] - c[1]) || 1;
  const d: Par = [(p1[0] - c[0]) / ld, (p1[1] - c[1]) / ld];
  const ala = (s: 1 | -1): Par => [
    p1[0] - d[0] * 7 * escala - d[1] * 4 * escala * s,
    p1[1] - d[1] * 7 * escala + d[0] * 4 * escala * s,
  ];
  const xy = (q: Par) => `${n1(q[0])} ${n1(q[1])}`;
  const frente: Par = [p1[0] + d[0] * 2 * escala, p1[1] + d[1] * 2 * escala];
  // El punto más alejado de la curva (no su control), para el encuadre.
  const vertice: Par = [0.25 * p0[0] + 0.5 * c[0] + 0.25 * p1[0], 0.25 * p0[1] + 0.5 * c[1] + 0.25 * p1[1]];
  return {
    cuerpo: `M${xy(p0)} Q${xy(c)} ${xy(p1)}`,
    punta: `M${xy(frente)} L${xy(ala(1))} L${xy(ala(-1))} Z`,
    puntos: [p0, vertice, p1, frente, ala(1), ala(-1)],
  };
}
