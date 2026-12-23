// REQ-F6-14 · TASK-D3-30 · DES-D3-03
// De dónde sale la primera carga de un ejercicio que no tiene estándar en PAR-25 (D157): máquinas, poleas y mancuernas. En
// milésimas de peso corporal y en la carga que se anota (por mancuerna, como PAR-25 con el remo). La cuenta es la de
// PAR-59: 30 % para intermedio, 40 % para avanzado, × factor de sexo. `[SUPUESTO D157]` Valores a propósito bajos: la app
// pide ajustarla para terminar con 3 o más en reserva. Entran en la revisión profesional (PAR-45). Un ejercicio que no está
// acá (hombro chico, core, muñeca, paseos) arranca en la carga mínima.
export const PARTIDA: Readonly<Record<string, number>> = {
  // Piernas
  "EJ-002": 2000,
  "EJ-003": 700,
  "EJ-004": 500,
  "EJ-007": 350,
  "EJ-008": 350,
  "EJ-009": 350,
  "EJ-010": 350,
  "EJ-011": 1100,
  "EJ-012": 1500,
  "EJ-013": 1000,
  "EJ-014": 900,
  "EJ-072": 800,
  "EJ-172": 500,
  "EJ-194": 900,
  "EJ-198": 2000,
  "EJ-199": 2000,
  "EJ-229": 2000,
  "EJ-230": 3000,
  // Bisagra de cadera
  "EJ-017": 600,
  "EJ-019": 900,
  "EJ-022": 900,
  "EJ-023": 350,
  "EJ-024": 450,
  "EJ-064": 2800,
  "EJ-200": 800,
  "EJ-228": 2500,
  "EJ-241": 1900,
  "EJ-242": 2700,
  // Empuje
  "EJ-026": 600,
  "EJ-027": 500,
  "EJ-028": 1200,
  "EJ-033": 250,
  "EJ-035": 400,
  "EJ-036": 850,
  "EJ-037": 140,
  "EJ-056": 500,
  "EJ-070": 140,
  "EJ-071": 500,
  "EJ-173": 350,
  "EJ-226": 800,
  "EJ-227": 1400,
  "EJ-233": 1000,
  "EJ-235": 1400,
  "EJ-236": 230,
  "EJ-237": 1600,
  "EJ-244": 350,
  "EJ-248": 550,
  "EJ-249": 1400,
  "EJ-256": 380,
  "EJ-257": 550,
  // Tirón
  "EJ-039": 1500,
  "EJ-041": 750,
  "EJ-042": 1300,
  "EJ-047": 1300,
  "EJ-048": 1300,
  "EJ-049": 500,
  "EJ-053": 250,
  "EJ-054": 280,
  "EJ-068": 550,
  "EJ-069": 500,
  "EJ-174": 700,
  "EJ-178": 350,
  "EJ-179": 450,
  "EJ-180": 800,
  "EJ-201": 1200,
  "EJ-239": 1200,
  "EJ-246": 200,
  "EJ-247": 200,
};

/** La fracción de partida de un ejercicio, o null si arranca en la carga mínima del equipo. */
export const partidaDeCarga = (ejercicioId: string): number | null =>
  Object.hasOwn(PARTIDA, ejercicioId) ? (PARTIDA[ejercicioId] ?? null) : null;
