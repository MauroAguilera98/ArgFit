// REQ-F2-01 · REQ-F5-21 · TST-F2-001 · TST-F2-002 · TST-F5-055 · TASK-D1-06
// La biblioteca con los textos de cada ficha, para los tests y los controles. Va en su propio módulo para que cargar los
// textos (ficha y referencia de la sesión) no arme todos los ejercicios completos ni pueda fallar por un texto ajeno.
import type { Ejercicio } from "../domain/tipos";
import { BIBLIOTECA } from "./biblioteca";
import { conTextos } from "./textosFicha";

export const BIBLIOTECA_COMPLETA: readonly Ejercicio[] = BIBLIOTECA.map(conTextos);
