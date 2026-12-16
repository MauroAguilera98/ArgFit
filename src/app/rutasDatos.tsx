// REQ-F1-23 · TST-F1-113 · TASK-F1-17 · DES-F1-11
// REQ-F9-01 · REQ-F9-02 · REQ-F9-03 · REQ-F9-04 · TST-F9-001 · TST-F9-009 · TASK-D2-04 · TASK-D2-05 · TASK-D1-01 · TST-F9-024 · TASK-F9-04 · REQ-F9-11 · TASK-F9-06 · REQ-F9-13 · TST-F9-034 · TASK-F9-08 · REQ-F9-14 · TST-F9-047 · TASK-D2-08
// Ruta de "Mis datos" (exportar, importar y borrar), aparte de `rutas.tsx` para que se cargue al abrirla (PAR-62, DES-D1-06).
// Desde TASK-F9-04 este archivo está en la fila de una TASK.
import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { useLocation } from "wouter";
import { borrarTodo } from "../data/borrar";
import { entornoDelNavegador } from "../data/candado";
import type { ArgFitDb } from "../data/db";
import { ErrorGeneracion } from "../data/escribir";
import { entregarArchivo, exportarDatos } from "../data/exportar";
import { importarDatos, prepararImportacion } from "../data/importar";
import { leerPersistencia } from "../data/persistencia";
import { exportarPlanilla } from "../data/planilla";
import { corregirReloj, relojAdelantado } from "../data/reloj";
import { MisDatos, type ServiciosDatos } from "../features/datos/MisDatos";
import { RelojMal } from "../features/datos/RelojMal";
import { pedirRecorrido } from "../features/recorrido/recorrido";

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
  const [, navegar] = useLocation();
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
  // Se vuelve a mirar con cada escritura: después de corregir deja de estar adelantado.
  const adelantado = useLiveQuery(() => relojAdelantado(base.db, Date.now()).catch(() => false), [base.db]) ?? false;
  const servicios: ServiciosDatos = useMemo(() => {
    const { db, generacion } = base;
    return {
      // El nombre real del archivo va a la confirmación "Datos exportados" (DES-D4-17).
      exportar: async () => {
        // `bytes`: si el archivo pasa el tope de la importación, la confirmación lo avisa (TASK-D2-08).
        const { estado, nombre, bytes } = await exportarDatos(db, generacion, Date.now(), entregarArchivo);
        return { estado, nombre, bytes };
      },
      // La planilla se entrega por el mismo camino que el respaldo y no anota la exportación (DES-D2-09).
      exportarPlanilla: async (opciones) => {
        const { estado, nombre } = await exportarPlanilla(db, opciones, Date.now(), entregarArchivo);
        return { estado, nombre };
      },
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
    <MisDatos
      persistencia={persistencia ?? null}
      hayEnCurso={hayEnCurso}
      servicios={servicios}
      aviso={
        <RelojMal
          adelantado={adelantado}
          alCorregir={async () => {
            try {
              await corregirReloj(base, Date.now());
            } catch (e) {
              // Otra pestaña reemplazó los datos: se recarga para abrir la base nueva, en vez de ofrecer reintentar.
              if (e instanceof ErrorGeneracion) window.location.reload();
              throw e;
            }
          }}
        />
      }
      {...(inicial !== undefined ? { inicial } : {})}
      alTerminar={() => window.location.assign("/")}
      alVerRecorrido={() => {
        pedirRecorrido();
        navegar("/");
      }}
    />
  );
}
