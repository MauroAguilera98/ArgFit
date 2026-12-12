// REQ-F2-19 · TST-F2-065 · TST-F2-067 · TASK-F2-18 · DES-F2-08
// Guía de máquinas (DES-F2-08): una tarjeta por máquina del gimnasio con su imagen (o la inicial, como la Biblioteca, hasta que llegue), su
// nombre, otros nombres con que se la conoce, el valor del filtro "Equipo" de la Biblioteca y, plegados, los ejercicios que
// se hacen en ella. Solo muestra: no filtra ni lleva a ninguna parte (eso queda para cuando lo decida Mauro).
import { useState } from "react";
import { BIBLIOTECA } from "../../catalogo/biblioteca";
import { imagenDeMaquina, MAQUINAS, type Maquina } from "../../catalogo/maquinas";
import { pantalla } from "../estilos";

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function ImagenMaquina({ id, nombre }: { id: string; nombre: string }) {
  const url = imagenDeMaquina(id);
  // La dirección que no cargó: se muestra el lugar vacío, igual que sin imagen.
  const [rota, setRota] = useState(false);
  const conImagen = url !== undefined && !rota;
  return (
    <div className={conImagen ? "tarjeta-imagen tarjeta-imagen-nueva" : "tarjeta-imagen"} aria-hidden="true">
      {conImagen ? (
        <img src={url} alt="" width={800} height={600} loading="lazy" decoding="async" onError={() => setRota(true)} />
      ) : (
        <span className="imagen-vacia">{nombre.charAt(0)}</span>
      )}
    </div>
  );
}

function TarjetaMaquina({ maquina }: { maquina: Maquina }) {
  const ejercicios = maquina.ejercicios
    .map((id) => BIBLIOTECA.find((e) => e.id === id)?.nombre)
    .filter((n): n is string => n !== undefined);
  return (
    <li className="tarjeta tarjeta-ejercicio guia-maquina">
      <ImagenMaquina id={maquina.id} nombre={maquina.nombre} />
      <h2 className="guia-maquina-nombre">{maquina.nombre}</h2>
      {maquina.tambien !== undefined && <p className="texto-suave">También: {maquina.tambien}</p>}
      <p className="guia-maquina-filtro">
        Equipo: <strong>{mayuscula(maquina.equipo)}</strong>
      </p>
      {ejercicios.length > 0 && (
        <details className="guia-maquina-ejercicios">
          <summary className="desplegable">Ejercicios ({ejercicios.length})</summary>
          <ul>
            {ejercicios.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}

export default function GuiaMaquinas() {
  return (
    <main style={pantalla}>
      <h1>Guía de máquinas</h1>
      <p className="texto-suave">
        Para reconocer las máquinas del gimnasio. En la Biblioteca, sus ejercicios aparecen en Más filtros, con el
        equipo que dice cada tarjeta.
      </p>
      <ul className="grilla-ejercicios" aria-label="Máquinas del gimnasio">
        {MAQUINAS.map((m) => (
          <TarjetaMaquina key={m.id} maquina={m} />
        ))}
      </ul>
    </main>
  );
}
