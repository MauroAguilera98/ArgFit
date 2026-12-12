// REQ-F2-19 · TST-F2-065 · TST-F2-067 · TASK-F2-18 · TASK-F2-19 · DES-F2-08
// Guía de máquinas (DES-F2-08): una tarjeta por máquina del gimnasio para reconocerla, con su imagen (o la inicial, como la
// Biblioteca, hasta que llegue), su nombre, otros nombres con que se la conoce y el valor del filtro "Equipo" de la Biblioteca.
// Solo muestra: no lista ejercicios ni filtra (pedido de Mauro: "solo es para que vean las maquinas y las puedan reconocer").
import { useState } from "react";
import { imagenDeMaquina, MAQUINAS, type Maquina } from "../../catalogo/maquinas";
import { pantalla } from "../estilos";

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function ImagenMaquina({ id, nombre }: { id: string; nombre: string }) {
  const url = imagenDeMaquina(id);
  // La dirección que no cargó: se muestra la inicial, igual que sin imagen.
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
  return (
    <li className="tarjeta tarjeta-ejercicio guia-maquina">
      <ImagenMaquina id={maquina.id} nombre={maquina.nombre} />
      <h2 className="guia-maquina-nombre">{maquina.nombre}</h2>
      {maquina.tambien !== undefined && <p className="guia-maquina-tambien">También: {maquina.tambien}</p>}
      <p className="guia-maquina-filtro">
        <span className="chip">Equipo: {mayuscula(maquina.equipo)}</span>
      </p>
    </li>
  );
}

export default function GuiaMaquinas() {
  return (
    <main style={pantalla}>
      <h1>Guía de máquinas</h1>
      <p className="texto-suave guia-maquinas-intro">
        Para reconocerlas en el gimnasio. Sus ejercicios están en la Biblioteca, con el filtro Equipo.
      </p>
      <ul className="grilla-ejercicios" aria-label="Máquinas del gimnasio">
        {MAQUINAS.map((m) => (
          <TarjetaMaquina key={m.id} maquina={m} />
        ))}
      </ul>
    </main>
  );
}
