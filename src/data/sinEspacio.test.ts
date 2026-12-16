// REQ-F5-13 · TST-F5-136 · TST-F5-137 · TASK-D2-09 · DES-D2-02
// La falta de espacio se reconoce aunque llegue envuelta (auditoría A6): Dexie puede envolver la `QuotaExceededError` de
// IndexedDB en un `AbortError`, un `BulkError` o los dos. Con otra causa no se habla de espacio.
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { abrirBaseDePrueba, type BaseDePrueba, cerrarBaseDePrueba } from "./baseDePrueba";
import { ErrorCandado } from "./candado";
import { ErrorGuardado, escribir, esSinEspacio } from "./escribir";

let base: BaseDePrueba;
beforeEach(async () => {
  base = await abrirBaseDePrueba();
});
afterEach(async () => {
  await cerrarBaseDePrueba(base);
});

/** Un error con nombre y, opcionalmente, lo que Dexie le cuelga adentro. */
const envuelto = (name: string, adentro: { inner?: unknown; cause?: unknown; failures?: unknown } = {}) =>
  Object.assign(new Error(`${name} de prueba`), { name }, adentro);
const cuota = () => new DOMException("sin lugar", "QuotaExceededError");

describe("sin espacio, también envuelto (REQ-F5-13, TASK-D2-09)", () => {
  const casos: [string, () => unknown][] = [
    ["la DOMException sola", cuota],
    ["un AbortError con la cuota en inner", () => envuelto("AbortError", { inner: cuota() })],
    [
      "un AbortError con un BulkError con la cuota en failures",
      () =>
        envuelto("AbortError", { inner: envuelto("BulkError", { failures: [envuelto("ConstraintError"), cuota()] }) }),
    ],
    ["un BulkError con failuresByPos como objeto", () => envuelto("BulkError", { failures: { 3: cuota() } })],
    ["la cuota en cause", () => envuelto("Error", { cause: envuelto("UnknownError", { inner: cuota() }) })],
    ["el nombre de Firefox viejo", () => envuelto("AbortError", { inner: envuelto("NS_ERROR_DOM_QUOTA_REACHED") })],
    ["el nombre de Safari viejo", () => envuelto("QUOTA_EXCEEDED_ERR")],
    [
      "el código 22 con otro nombre",
      () => Object.defineProperty(new DOMException("x", "Error"), "code", { value: 22 }),
    ],
    ["un ErrorGuardado sin espacio", () => new ErrorGuardado("ARGFIT-D2-SIN-ESPACIO")],
  ];

  for (const [que, falla] of casos) {
    it(`TST-F5-136 ${que}: escribir() lo convierte en ErrorGuardado sin espacio y no guarda nada`, async () => {
      expect(esSinEspacio(falla())).toBe(true);
      const r = escribir(base.db, [base.db.meta], { generacion: base.generacion }, async () => {
        await base.db.meta.put({ clave: "recordatorioExportarHasta", valor: 1 });
        throw falla();
      });
      await expect(r).rejects.toBeInstanceOf(ErrorGuardado);
      await expect(r).rejects.toMatchObject({ codigo: "ARGFIT-D2-SIN-ESPACIO" });
      expect(await base.db.meta.get("recordatorioExportarHasta")).toBeUndefined();
    });
  }

  it("TST-F5-137 con otra causa no se habla de espacio: base cerrada, otra pestaña, errores comunes y el texto del mensaje", async () => {
    const otras: unknown[] = [
      new ErrorGuardado("ARGFIT-D2-BASE-CERRADA"),
      new ErrorCandado(),
      new Error("ARGFIT-D2-SIN-ESPACIO"),
      new Error("QuotaExceededError"),
      envuelto("AbortError", { inner: envuelto("ConstraintError") }),
      envuelto("DatabaseClosedError"),
      new DOMException("x", "InvalidStateError"),
      null,
      undefined,
      "QuotaExceededError",
      { failures: "QuotaExceededError" },
    ];
    for (const e of otras) expect(esSinEspacio(e)).toBe(false);
    const cerrada = escribir(base.db, [base.db.meta], { generacion: base.generacion }, async () => {
      // Dexie la envuelve en un `AbortError`: sigue siendo la base cerrada, no falta de espacio.
      throw envuelto("DatabaseClosedError");
    });
    await expect(cerrada).rejects.toMatchObject({ codigo: "ARGFIT-D2-BASE-CERRADA" });
  });

  it("TST-F5-137 una falla que se envuelve a sí misma o va más hondo que 5 niveles no traba nada ni se adivina", () => {
    const ciclo = envuelto("AbortError");
    Object.assign(ciclo, { inner: ciclo, cause: envuelto("Error", { inner: ciclo }) });
    expect(esSinEspacio(ciclo)).toBe(false);
    let hondo: unknown = cuota();
    for (let i = 0; i < 5; i++) hondo = envuelto("AbortError", { inner: hondo });
    expect(esSinEspacio(hondo)).toBe(true);
    expect(esSinEspacio(envuelto("AbortError", { inner: hondo }))).toBe(false);
  });
});
