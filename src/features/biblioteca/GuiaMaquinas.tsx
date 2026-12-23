// REQ-F2-19 · TST-F2-065 · TST-F2-067 · TST-F2-069 · TASK-F2-18 · TASK-F2-19 · TASK-F2-25 · TASK-F2-26 · DES-F2-08
// Guía de máquinas (DES-F2-08): una tarjeta por máquina del gimnasio para reconocerla, con su imagen (o la inicial, como la
// Biblioteca, hasta que llegue), su nombre y otros nombres con que se la conoce. Van en grupos por el valor del filtro
// "Equipo" de la Biblioteca (Máquinas, Poleas y Barras), y ese valor va una sola vez, en el encabezado del grupo, con el
// ícono del filtro (Mauro, 2026-12-16: "Sacarla" y "Pero optimizalo vidualmente no pongas un te to basico").
// Solo muestra: no lista ejercicios ni filtra (pedido de Mauro: "solo es para que vean las maquinas y las puedan reconocer").
// Debajo, los tipos de barra con su peso y cómo reconocerla (pedido de Mauro: "agrega los distintos tipos de barra y como
// diferenciar el peso en la imagen"). Las barras van a todo el ancho, con la imagen a la izquierda, porque su texto para
// reconocerlas es largo para media pantalla (TASK-F2-25).
import { useState } from "react";
import { BARRAS, type Barra, imagenDeMaquina, MAQUINAS, type Maquina } from "../../catalogo/maquinas";
import { IconoFiltro } from "../../ui/Iconos";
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
    </li>
  );
}

/** El título del grupo con el valor del filtro Equipo en una píldora con el embudo, una vez por grupo. */
function EncabezadoGrupo({ titulo, equipo }: { titulo: string; equipo: string }) {
  return (
    <div className="guia-grupo-encabezado">
      <h2 className="guia-seccion">{titulo}</h2>
      <span className="chip guia-grupo-filtro">
        <IconoFiltro />
        <span className="solo-lector">En la Biblioteca, filtro </span>
        Equipo: {equipo}
      </span>
    </div>
  );
}

const GRUPOS = [
  { titulo: "Máquinas", equipo: "máquina", nombre: "Máquinas del gimnasio" },
  { titulo: "Poleas", equipo: "polea", nombre: "Poleas del gimnasio" },
] as const;

export default function GuiaMaquinas() {
  return (
    <main style={pantalla}>
      <h1>Guía de máquinas</h1>
      {GRUPOS.map((g) => (
        <section key={g.equipo} className="guia-grupo">
          <EncabezadoGrupo titulo={g.titulo} equipo={mayuscula(g.equipo)} />
          <ul className="grilla-ejercicios" aria-label={g.nombre}>
            {MAQUINAS.filter((m) => m.equipo === g.equipo).map((m) => (
              <TarjetaMaquina key={m.id} maquina={m} />
            ))}
          </ul>
        </section>
      ))}
      <section className="guia-grupo">
        <EncabezadoGrupo titulo="Barras" equipo="Barra" />
        <p className="guia-nota">
          El peso de la barra se suma al de los discos. La app cuenta 20 kg, y 10 kg para la barra Z; si la que usás
          pesa otra cosa, cambialo en Preferencias, y el de la Z o la hexagonal, en la ficha de cada ejercicio.
        </p>
        <ul className="grilla-ejercicios guia-barras" aria-label="Barras del gimnasio">
          {BARRAS.map((b) => (
            <TarjetaBarra key={b.id} barra={b} />
          ))}
        </ul>
      </section>
    </main>
  );
}
