// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · REQ-F9-04 · TST-F9-001 · TST-F9-009 · TASK-D2-04 · TASK-D2-05 · TASK-D1-01
// Ruta de "Mis datos" (exportar, importar y borrar), aparte de `rutas.tsx` para que se cargue al abrirla (PAR-62, DES-D1-06).
// [SUPUESTO] Este archivo no está en las filas de las TASK.
import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { Link } from "wouter";
import { borrarTodo } from "../data/borrar";
import { entornoDelNavegador } from "../data/candado";
import type { ArgFitDb } from "../data/db";
import { entregarArchivo, exportarDatos } from "../data/exportar";
import { importarDatos, prepararImportacion } from "../data/importar";
import { leerPersistencia } from "../data/persistencia";
import { MisDatos, type ServiciosDatos } from "../features/datos/MisDatos";

type Base = { db: ArgFitDb; generacion: number };

/** `localStorage` y `sessionStorage`, si el navegador los deja usar (en modo privado pueden fallar). */
function almacenesDelNavegador(): { clear: () => void }[] {
  const lista: { clear: () => void }[] = [];
  for (const nombre of ["localStorage", "sessionStorage"] as const) {
    try {
      lista.push(window[nombre]);
    } catch {
      // Sin acceso: no hay nada nuestro que limpiar ahí.
    }
  }
  return lista;
}

/** "Mis datos": se abre sin aceptar el aviso de salud, para poder exportar o borrar antes (D39, REQ-F1-01). */
export function MisDatosRuta({ base, inicial }: { base: Base; inicial?: "borrar" }) {
  const persistencia = useLiveQuery(
    async () => (await leerPersistencia(base.db).catch(() => null))?.concedida ?? null,
    [base.db],
  );
  const hayEnCurso =
    useLiveQuery(
      () =>
        base.db.sesiones
          .where("estado")
          .equals("en curso")
          .count()
          .then((n) => n > 0)
          .catch(() => false),
      [base.db],
    ) ?? false;
  const servicios: ServiciosDatos = useMemo(() => {
    const { db, generacion } = base;
    return {
      exportar: async () => (await exportarDatos(db, generacion, Date.now(), entregarArchivo)).estado,
      preparar: prepararImportacion,
      importar: (preparada) => importarDatos(db, generacion, preparada, Date.now(), entornoDelNavegador()),
      borrar: async () => {
        const r = await borrarTodo(db, generacion, { ...entornoDelNavegador(), almacenes: almacenesDelNavegador() });
        if (r.estado === "bloqueado")
          throw Object.assign(new Error("ARGFIT-D2-BLOQUEADA"), { codigo: "ARGFIT-D2-BLOQUEADA" });
      },
    };
  }, [base]);
  return (
    <>
      <MisDatos
        persistencia={persistencia ?? null}
        hayEnCurso={hayEnCurso}
        servicios={servicios}
        {...(inicial !== undefined ? { inicial } : {})}
        alTerminar={() => window.location.assign("/")}
      />
      <p style={{ padding: "0 16px" }}>
        <Link href="/" style={{ display: "inline-block", minHeight: 44, lineHeight: "44px" }}>
          Volver al inicio
        </Link>
      </p>
    </>
  );
}
