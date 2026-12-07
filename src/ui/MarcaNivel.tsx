// REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · DES-F2-02
// Marca de nivel junto a una alternativa (D76). El texto es lo que anuncia el lector de pantalla: el color no es la única
// señal. La regla vive en `domain/disponible.ts`; acá solo se dibuja.
import { marcaDeNivel } from "../domain/disponible";
import type { NivelEjercicio } from "../domain/tipos";

type Props = { experiencia: string; nivel: NivelEjercicio | "avanzado" };

export function MarcaNivel({ experiencia, nivel }: Props) {
  const marca = marcaDeNivel(experiencia, nivel);
  if (marca === null) return null;
  // "Nivel:" solo para el lector de pantalla: suelta, la palabra "Intermedio" no dice de qué habla.
  return (
    <span className={`marca-nivel marca-nivel-${marca.tono}`}>
      <span className="solo-lector">Nivel: </span>
      {marca.texto}
    </span>
  );
}
