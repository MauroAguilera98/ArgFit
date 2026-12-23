// REQ-F2-03 · REQ-F6-02 · TST-F2-098 · TST-F6-185 · TASK-F2-32 · DES-F2-11
// Qué ejercicio sigue cuando uno queda corto (llegó al tope de repeticiones) o queda grande (dos sesiones sin llegar al
// mínimo), D156. En cada lista, del más parecido al menos parecido: gana el primero que la persona puede hacer. Siempre del
// mismo patrón. Uno que no está en la tabla no tiene variante con nombre: la app lo dice sin nombrar ninguno.
// `[SUPUESTO D156]` La tabla entra en la revisión profesional (PAR-45).

export type Variantes = { readonly masFacil?: readonly string[]; readonly masDificil?: readonly string[] };

export const VARIANTES: Readonly<Record<string, Variantes>> = {
  // Empuje
  "EJ-026": { masDificil: ["EJ-025", "EJ-071"] },
  "EJ-028": { masDificil: ["EJ-026", "EJ-025"] },
  "EJ-029": {
    masFacil: ["EJ-038", "EJ-031"],
    masDificil: ["EJ-026", "EJ-257", "EJ-025", "EJ-030", "EJ-262", "EJ-165"],
  },
  "EJ-030": { masFacil: ["EJ-038", "EJ-031"], masDificil: ["EJ-026", "EJ-257"] },
  "EJ-031": { masFacil: ["EJ-038"], masDificil: ["EJ-257", "EJ-028", "EJ-029"] },
  "EJ-035": { masDificil: ["EJ-034", "EJ-256"] },
  "EJ-037": { masDificil: ["EJ-070"] },
  "EJ-038": { masDificil: ["EJ-029"] },
  "EJ-057": { masDificil: ["EJ-056", "EJ-173"] },
  "EJ-164": { masDificil: ["EJ-035", "EJ-256", "EJ-036", "EJ-165"] },
  "EJ-165": { masFacil: ["EJ-164", "EJ-262", "EJ-038"], masDificil: ["EJ-256", "EJ-034"] },
  "EJ-173": { masDificil: ["EJ-056"] },
  "EJ-214": { masDificil: ["EJ-037", "EJ-070"] },
  "EJ-251": { masFacil: ["EJ-057", "EJ-038"] },
  "EJ-256": { masDificil: ["EJ-034", "EJ-244"] },
  "EJ-257": { masDificil: ["EJ-026", "EJ-025"] },
  "EJ-262": { masFacil: ["EJ-029", "EJ-038"], masDificil: ["EJ-165"] },
  // Tirón
  "EJ-041": { masDificil: ["EJ-040", "EJ-039"] },
  "EJ-040": { masDificil: ["EJ-039"] },
  "EJ-042": { masDificil: ["EJ-039"] },
  "EJ-043": { masDificil: ["EJ-042", "EJ-041", "EJ-065"] },
  "EJ-044": { masFacil: ["EJ-046", "EJ-202", "EJ-166", "EJ-047", "EJ-067"], masDificil: ["EJ-045"] },
  "EJ-046": { masFacil: ["EJ-202", "EJ-047", "EJ-067"], masDificil: ["EJ-044", "EJ-166"] },
  "EJ-047": { masDificil: ["EJ-044", "EJ-046"] },
  "EJ-048": { masDificil: ["EJ-044", "EJ-046"] },
  "EJ-050": { masDificil: ["EJ-049", "EJ-066"] },
  "EJ-053": { masDificil: ["EJ-052"] },
  "EJ-065": { masFacil: ["EJ-043", "EJ-067"], masDificil: ["EJ-040", "EJ-041", "EJ-044", "EJ-166"] },
  "EJ-066": { masDificil: ["EJ-049"] },
  "EJ-067": { masDificil: ["EJ-047", "EJ-046", "EJ-166"] },
  "EJ-166": { masFacil: ["EJ-046", "EJ-202", "EJ-047", "EJ-067", "EJ-065"], masDificil: ["EJ-044"] },
  "EJ-202": { masFacil: ["EJ-047"], masDificil: ["EJ-044", "EJ-046"] },
  "EJ-240": { masFacil: ["EJ-046", "EJ-202", "EJ-166", "EJ-047", "EJ-067"], masDificil: ["EJ-045"] },
  "EJ-258": { masFacil: ["EJ-261"], masDificil: ["EJ-041", "EJ-259", "EJ-065"] },
  "EJ-259": { masFacil: ["EJ-258"], masDificil: ["EJ-041", "EJ-039", "EJ-065"] },
  "EJ-260": { masDificil: ["EJ-053", "EJ-052"] },
  "EJ-261": { masDificil: ["EJ-258", "EJ-041", "EJ-043"] },
  // Piernas
  "EJ-003": { masDificil: ["EJ-001", "EJ-007", "EJ-010", "EJ-008"] },
  "EJ-004": { masDificil: ["EJ-003", "EJ-005", "EJ-008", "EJ-264"] },
  "EJ-005": { masFacil: ["EJ-004"], masDificil: ["EJ-003", "EJ-008"] },
  "EJ-008": { masDificil: ["EJ-010", "EJ-007", "EJ-009", "EJ-263"] },
  "EJ-010": { masDificil: ["EJ-007", "EJ-009"] },
  "EJ-074": { masDificil: ["EJ-014"] },
  "EJ-163": { masDificil: ["EJ-012", "EJ-172"] },
  "EJ-172": { masDificil: ["EJ-012"] },
  "EJ-263": { masFacil: ["EJ-008", "EJ-004"], masDificil: ["EJ-007", "EJ-264"] },
  "EJ-264": { masFacil: ["EJ-008", "EJ-004"] },
  // Bisagra de cadera
  "EJ-017": { masDificil: ["EJ-241", "EJ-024"] },
  "EJ-019": { masDificil: ["EJ-018", "EJ-017"] },
  "EJ-020": { masDificil: ["EJ-021"] },
  "EJ-021": { masFacil: ["EJ-020"], masDificil: ["EJ-019", "EJ-017", "EJ-265", "EJ-193", "EJ-192"] },
  "EJ-265": { masFacil: ["EJ-021", "EJ-020"], masDificil: ["EJ-192"] },
  "EJ-075": { masDificil: ["EJ-022", "EJ-193", "EJ-192"] },
  "EJ-188": { masFacil: ["EJ-020"], masDificil: ["EJ-185", "EJ-187"] },
  "EJ-187": { masFacil: ["EJ-188", "EJ-020"] },
  "EJ-192": { masFacil: ["EJ-193", "EJ-022", "EJ-075"] },
  "EJ-193": { masFacil: ["EJ-020"], masDificil: ["EJ-192"] },
  // Core
  "EJ-058": { masFacil: ["EJ-060"], masDificil: ["EJ-254", "EJ-255"] },
  "EJ-059": { masFacil: ["EJ-061"], masDificil: ["EJ-195"] },
  "EJ-060": { masDificil: ["EJ-255", "EJ-058"] },
  "EJ-061": { masDificil: ["EJ-059", "EJ-058"] },
  "EJ-062": { masDificil: ["EJ-212", "EJ-077"] },
  "EJ-076": { masFacil: ["EJ-231", "EJ-255"] },
  "EJ-077": { masDificil: ["EJ-213"] },
  "EJ-195": { masFacil: ["EJ-059"] },
  "EJ-231": { masFacil: ["EJ-255"], masDificil: ["EJ-076"] },
  "EJ-252": { masDificil: ["EJ-253", "EJ-255", "EJ-254"] },
  "EJ-254": { masFacil: ["EJ-058"] },
  "EJ-255": { masFacil: ["EJ-060", "EJ-252"], masDificil: ["EJ-076", "EJ-231"] },
};

/** ¿Uno es la variante más fácil o más difícil del otro? Entonces la app no propone volver atrás (REQ-F4-08, D156). */
export function sonVariantes(a: string, b: string): boolean {
  const de = (x: string) => [...(VARIANTES[x]?.masFacil ?? []), ...(VARIANTES[x]?.masDificil ?? [])];
  return de(a).includes(b) || de(b).includes(a);
}
