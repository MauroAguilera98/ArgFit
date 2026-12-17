// REQ-F2-19 · TST-F2-065 · TST-F2-067 · TST-F2-069 · TASK-F2-18 · TASK-F2-19 · TASK-F2-25 · DES-F2-08
// Guía de máquinas (DES-F2-08): una tarjeta por máquina del gimnasio para reconocerla, con su imagen (o la inicial, como la
// Biblioteca, hasta que llegue), su nombre, otros nombres con que se la conoce y el valor del filtro "Equipo" de la Biblioteca.
// Solo muestra: no lista ejercicios ni filtra (pedido de Mauro: "solo es para que vean las maquinas y las puedan reconocer").
// Debajo, los tipos de barra con su peso y cómo reconocerla (pedido de Mauro: "agrega los distintos tipos de barra y como
// diferenciar el peso en la imagen"). Las barras van a todo el ancho, con la imagen a la izquierda, porque su texto para
// reconocerlas es largo para media pantalla (TASK-F2-25).
import { useState } from "react";
import { BARRAS, type Barra, imagenDeMaquina, MAQUINAS, type Maquina } from "../../catalogo/maquinas";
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
      <h3 className="guia-maquina-nombre">{maquina.nombre}</h3>
      {maquina.tambien !== undefined && <p className="guia-maquina-tambien">También: {maquina.tambien}</p>}
      <p className="guia-maquina-filtro">
        <span className="chip">Equipo: {mayuscula(maquina.equipo)}</span>
      </p>
    </li>
  );
}

function TarjetaBarra({ barra }: { barra: Barra }) {
  return (
    <li className="tarjeta tarjeta-ejercicio guia-maquina guia-barra">
      <ImagenMaquina id={barra.id} nombre={barra.nombre} />
      <div className="guia-barra-cabeza">
        <h3 className="guia-maquina-nombre">{barra.nombre}</h3>
        {barra.tambien !== undefined && <p className="guia-maquina-tambien">También: {barra.tambien}</p>}
        <p className="guia-barra-peso">
          <strong>Pesa: {barra.peso}</strong>
        </p>
      </div>
      <p className="guia-barra-reconocer">{barra.comoReconocerla}</p>
      <p className="guia-maquina-filtro">
        <span className="chip">Equipo: Barra</span>
      </p>
    </li>
  );
}

export default function GuiaMaquinas() {
  return (
    <main style={pantalla}>
      <h1>Guía de máquinas</h1>
      <p className="texto-suave guia-maquinas-intro">
        Sus ejercicios están en la Biblioteca, con el filtro Equipo de cada tarjeta.
      </p>
      <h2 className="guia-seccion">Máquinas</h2>
      <ul className="grilla-ejercicios" aria-label="Máquinas del gimnasio">
        {MAQUINAS.map((m) => (
          <TarjetaMaquina key={m.id} maquina={m} />
        ))}
      </ul>
      <h2 className="guia-seccion">Barras</h2>
      <p className="texto-suave guia-maquinas-intro">
        El peso de la barra se suma al de los discos. La app cuenta 20 kg; si la que usás pesa otra cosa, cambialo en
        Preferencias.
      </p>
      <ul className="grilla-ejercicios guia-barras" aria-label="Barras del gimnasio">
        {BARRAS.map((b) => (
          <TarjetaBarra key={b.id} barra={b} />
        ))}
      </ul>
    </main>
  );
}
