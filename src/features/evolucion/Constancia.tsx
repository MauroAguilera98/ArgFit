// REQ-F10-08 · TST-F10-015 · TST-F10-016 · TASK-F10-09 · DES-F10-04 · REQ-F10-10 · TST-F10-020 · TST-F10-031 · TASK-D4-73
// REQ-F10-14 · TST-F10-030 · TST-F10-031 · TASK-F10-08 · DES-F10-07 · REQ-F10-11 · TST-F10-032 · TASK-D4-48
// REQ-F10-11 · TST-F10-024 · TST-F10-025 · TASK-F10-05 · DES-F10-04
// Mapa de constancia (DES-F10-04): un cuadrado por día, a todo el ancho, con flechas para ir hasta 12 meses atrás y una raya
// debajo de las semanas del período elegido (REQ-F10-08, pedido de Mauro). Solo dibuja lo que devuelve
// `constancia`; el total y cada semana van también en texto, para no depender del color. Los días con alguna sesión
// completa se pueden tocar (DES-F10-07): un botón encima de su cuadrado abre debajo el detalle de ese día. El día elegido
// vive solo en la pantalla.
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  type Constancia as DatosConstancia,
  fechaDiaConstancia,
  SEMANAS_CONSTANCIA,
  SEMANAS_MAXIMAS_CONSTANCIA,
  type SesionDelHistorial,
  textoDiaConstancia,
  textoSemanaConstancia,
} from "../../domain/evolucion";
import type { DiaLogico, EjercicioPropio } from "../../domain/tipos";
import { IconoCerrar, IconoFlechaDerecha, IconoFlechaIzquierda } from "../../ui/Iconos";
import { DetalleSesion } from "./DetalleSesion";

export const LADO = 20;
export const PASO = 25;
const MARGEN_IZQ = 20;
const INICIALES = ["L", "M", "X", "J", "V", "S", "D"] as const;

/** Ancho del dibujo en unidades del `viewBox`; cada día que se puede tocar ocupa un `PASO` entero (con la separación). */
export const anchoMapa = (semanas: number): number => MARGEN_IZQ + PASO * semanas - (PASO - LADO);
const altoMapa = PASO * 7 - (PASO - LADO);
/** Lugar debajo de los días para la raya que marca el período elegido. */
const ALTO_PERIODO = 10;

/** "esta semana" con una sola columna; si no, "las últimas N semanas". */
const tramo = (semanas: number): string => (semanas === 1 ? "esta semana" : `las últimas ${semanas} semanas`);
const dias = (n: number): string => (n === 1 ? "día entrenado" : "días entrenados");

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;
const fechaCorta = (dia: DiaLogico): string => {
  const [, m, d] = dia.split("-").map(Number);
  return `${d} ${MESES[(m ?? 1) - 1]}`;
};

/** "7 sep – 6 dic": del primer lunes al último domingo que se ven; con el año si cambia en el medio. */
export const rangoConstancia = (c: DatosConstancia): string => {
  const primera = c.semanas[0];
  const ultima = c.semanas[c.semanas.length - 1];
  if (primera === undefined || ultima === undefined) return "";
  const fin = ultima.dias[6]?.dia ?? ultima.lunes;
  // Con dos años distintos, cada punta lleva su año ("1 dic 2025 – 1 mar 2026").
  const anio = (dia: DiaLogico) => (primera.lunes.slice(0, 4) === fin.slice(0, 4) ? "" : ` ${dia.slice(0, 4)}`);
  return `${fechaCorta(primera.lunes)}${anio(primera.lunes)} – ${fechaCorta(fin)}${anio(fin)}`;
};

export const textoConstancia = (c: DatosConstancia): string =>
  `${rangoConstancia(c)}, ${c.diasEntrenados} ${dias(c.diasEntrenados)}`;

/** Cuadrados de 28 px o más (24 px de toque como mínimo, REQ-F10-14): cuántas semanas entran en `px` de ancho. */
const PX_POR_PASO = 28;
export const semanasQueEntran = (px: number): number => {
  const n = Math.floor(((px * PASO) / PX_POR_PASO - (MARGEN_IZQ - (PASO - LADO))) / PASO);
  return Math.min(SEMANAS_MAXIMAS_CONSTANCIA, Math.max(4, Number.isFinite(n) ? n : SEMANAS_CONSTANCIA));
};

type Props = {
  datos: DatosConstancia;
  /** Los días entrenados del período elegido (REQ-F10-08); sin esto, el total es el de las semanas que se ven. */
  total?: { dias: number; semanas: number };
  /** Lunes de la primera semana del período elegido: sus semanas llevan una raya debajo. */
  desdePeriodo?: DiaLogico;
  /** Flechas para moverse en el tiempo (REQ-F10-08); `null` en la que no se puede usar. */
  navegar?: { antes: (() => void) | null; despues: (() => void) | null };
  /** Las sesiones completas y cortadas de un día, con su detalle (REQ-F10-10). */
  sesionesDelDia: (dia: DiaLogico) => SesionDelHistorial[];
  propios: readonly Pick<EjercicioPropio, "id" | "nombre">[];
};

const porciento = (n: number, total: number) => `${(100 * n) / total}%`;

export function Constancia({ datos, total, desdePeriodo, navegar, sesionesDelDia, propios }: Props) {
  const [elegido, setElegido] = useState<{ dia: DiaLogico; indice: number } | null>(null);
  const ancho = anchoMapa(datos.semanas.length);
  const enPeriodo =
    desdePeriodo === undefined ? [] : datos.semanas.flatMap((s, i) => (s.lunes >= desdePeriodo ? [i] : []));
  const alto = altoMapa + (desdePeriodo === undefined ? 0 : ALTO_PERIODO);
  const cuenta = total ?? { dias: datos.diasEntrenados, semanas: datos.semanas.length };
  const conSesiones = datos.semanas.filter((s) => s.fuerza + s.movilidad > 0 || s.pausa);
  const delDia = elegido === null ? [] : sesionesDelDia(elegido.dia);
  return (
    <section className="constancia" aria-labelledby="titulo-constancia">
      <h2 id="titulo-constancia">Tu constancia</h2>
      <p className="constancia-total">
        <strong>{cuenta.dias}</strong> {`${dias(cuenta.dias)} en ${tramo(cuenta.semanas)}`}
      </p>
      {navegar !== undefined && (
        <div className="constancia-navegar">
          <button
            type="button"
            className="boton-enlace"
            onClick={navegar.antes ?? undefined}
            disabled={navegar.antes === null}
            aria-label="Semanas anteriores"
          >
            <IconoFlechaIzquierda /> Antes
          </button>
          <span className="constancia-rango">{rangoConstancia(datos)}</span>
          <button
            type="button"
            className="boton-enlace"
            onClick={navegar.despues ?? undefined}
            disabled={navegar.despues === null}
            aria-label="Semanas siguientes"
          >
            Después <IconoFlechaDerecha />
          </button>
        </div>
      )}
      {navegar?.antes === null && <p className="constancia-limite">Se puede ver hasta 12 meses atrás.</p>}
      <div className="constancia-lienzo">
        <svg
          className="constancia-mapa"
          viewBox={`0 0 ${ancho} ${alto}`}
          role="img"
          aria-label={`Mapa de constancia: ${textoConstancia(datos)}`}
        >
          {INICIALES.map((letra, d) => (
            <text key={letra} className="constancia-letra" x={10} y={d * PASO + 15} textAnchor="middle">
              {letra}
            </text>
          ))}
          {/* Las semanas en pausa llevan una franja detrás de sus días (pedido de Mauro, DES-F10-04). */}
          {datos.semanas.map((s, i) =>
            s.pausa ? (
              <rect
                key={`pausa-${s.lunes}`}
                className="constancia-pausa"
                data-semana={s.lunes}
                x={MARGEN_IZQ + i * PASO - 1}
                y={0}
                width={LADO + 2}
                height={altoMapa}
                rx={6}
              />
            ) : null,
          )}
          {datos.semanas.map((s, i) =>
            s.dias.map((d, j) => (
              <rect
                key={d.dia}
                className="constancia-dia"
                data-dia={d.dia}
                data-tipo={d.futuro ? "futuro" : (d.tipo ?? "vacio")}
                data-hoy={d.hoy ? "si" : undefined}
                x={MARGEN_IZQ + i * PASO + 1}
                y={j * PASO + 1}
                width={LADO - 2}
                height={LADO - 2}
                rx={4}
              />
            )),
          )}
          {/* Los días de movilidad o postura suman un punto además del tono (PV-30, DES-D4-50). */}
          {datos.semanas.map((s, i) =>
            s.dias.map((d, j) =>
              !d.futuro && d.tipo === "movilidad" ? (
                <circle
                  key={`marca-${d.dia}`}
                  className="constancia-marca"
                  data-marca={d.dia}
                  cx={MARGEN_IZQ + i * PASO + LADO / 2}
                  cy={j * PASO + LADO / 2}
                  r={3}
                />
              ) : null,
            ),
          )}
          {/* Una sesión cortada (incompleta) se marca con una raya en diagonal sobre su día (pedido de Mauro, REQ-F10-14). */}
          {datos.semanas.map((s, i) =>
            s.dias.map((d, j) =>
              d.cortadas > 0 ? (
                <line
                  key={`cortada-${d.dia}`}
                  className="constancia-cortada"
                  data-dia={d.dia}
                  x1={MARGEN_IZQ + i * PASO + 4}
                  y1={j * PASO + LADO - 4}
                  x2={MARGEN_IZQ + i * PASO + LADO - 4}
                  y2={j * PASO + 4}
                />
              ) : null,
            ),
          )}
          {enPeriodo.length > 0 && (
            <rect
              className="constancia-periodo"
              x={MARGEN_IZQ + (enPeriodo[0] ?? 0) * PASO}
              y={altoMapa + 4}
              width={(enPeriodo.length - 1) * PASO + LADO}
              height={4}
              rx={2}
            />
          )}
        </svg>
        {/* Solo los días con alguna sesión completa o cortada son botones; los demás quedan como cuadrados del dibujo (TST-F10-031). */}
        <div className="constancia-toques">
          {datos.semanas.map((s, i) =>
            s.dias.map((d, j) => {
              if (d.futuro || d.sesiones + d.cortadas === 0) return null;
              const abierto = elegido?.dia === d.dia;
              return (
                <button
                  key={d.dia}
                  type="button"
                  className="constancia-toque"
                  data-dia={d.dia}
                  aria-pressed={abierto}
                  aria-controls={abierto ? "constancia-detalle" : undefined}
                  aria-label={textoDiaConstancia(d, j)}
                  style={{
                    left: porciento(MARGEN_IZQ + i * PASO - (PASO - LADO) / 2, ancho),
                    top: porciento(j * PASO - (PASO - LADO) / 2, alto),
                    width: porciento(PASO, ancho),
                    height: porciento(PASO, alto),
                  }}
                  onClick={() => setElegido(abierto ? null : { dia: d.dia, indice: j })}
                />
              );
            }),
          )}
        </div>
      </div>
      <ul className="constancia-leyenda" aria-hidden="true">
        <li data-tipo="fuerza">fuerza</li>
        <li data-tipo="movilidad">movilidad o postura</li>
        <li data-tipo="hoy">hoy</li>
        {enPeriodo.length > 0 && <li data-tipo="periodo">período elegido</li>}
        {datos.semanas.some((s) => s.pausa) && <li data-tipo="pausa">semana en pausa</li>}
        {datos.semanas.some((s) => s.dias.some((d) => d.cortadas > 0)) && <li data-tipo="cortada">sesión cortada</li>}
      </ul>
      <ul className="solo-lector">
        {conSesiones.map((s) => (
          <li key={s.lunes}>{textoSemanaConstancia(s)}</li>
        ))}
      </ul>
      {elegido !== null && (
        <section
          id="constancia-detalle"
          className="constancia-detalle"
          aria-label={`Sesiones del ${fechaDiaConstancia(elegido.dia, elegido.indice)}`}
        >
          <div className="constancia-detalle-titulo">
            <h3>{fechaDiaConstancia(elegido.dia, elegido.indice)}</h3>
            <button
              type="button"
              className="constancia-detalle-cerrar"
              aria-label="Cerrar el día"
              onClick={() => setElegido(null)}
            >
              <IconoCerrar />
            </button>
          </div>
          <div className="constancia-detalle-sesiones">
            {delDia.map((s) => (
              <DetalleSesion key={s.id} sesion={s} propios={propios} />
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

type PropsAncha = Omit<Props, "datos" | "navegar"> & {
  /** El mapa de `semanas` semanas que termina `atras` semanas antes de la actual. */
  calcular: (semanas: number, atras: number) => DatosConstancia;
};

const ARRASTRE_PX = 40;

/**
 * El mapa a todo el ancho (pedido de Mauro, REQ-F10-08): entran las semanas que caben con cuadrados de 28 px, arranca con la
 * semana actual a la derecha y con las flechas o deslizando se va hacia atrás hasta 12 meses. Sin medir el ancho (pruebas,
 * navegadores viejos), muestra 13 semanas.
 */
export function ConstanciaAncha({ calcular, ...resto }: PropsAncha) {
  const marco = useRef<HTMLDivElement>(null);
  const [px, setPx] = useState<number | null>(null);
  const [atras, setAtras] = useState(0);
  const inicioArrastre = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = marco.current;
    if (el === null || typeof ResizeObserver === "undefined") return;
    const medir = () => setPx(el.clientWidth > 0 ? el.clientWidth : null);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, []);
  const semanas = px === null ? SEMANAS_CONSTANCIA : semanasQueEntran(px);
  const maximo = Math.max(0, SEMANAS_MAXIMAS_CONSTANCIA - semanas);
  const corrido = Math.min(atras, maximo);
  const datos = useMemo(() => calcular(semanas, corrido), [calcular, semanas, corrido]);
  const paso = Math.max(1, semanas - 1);
  const mover = (delta: number) => setAtras(Math.min(maximo, Math.max(0, corrido + delta)));
  return (
    <div
      ref={marco}
      className="constancia-marco"
      onPointerDown={(e) => {
        inicioArrastre.current = e.clientX;
      }}
      onPointerUp={(e) => {
        const desde = inicioArrastre.current;
        inicioArrastre.current = null;
        if (desde === null) return;
        const dx = e.clientX - desde;
        // Deslizar hacia la derecha trae el pasado; hacia la izquierda vuelve hacia hoy.
        if (dx > ARRASTRE_PX) mover(paso);
        else if (dx < -ARRASTRE_PX) mover(-paso);
      }}
    >
      <Constancia
        {...resto}
        datos={datos}
        navegar={{
          antes: corrido < maximo ? () => mover(paso) : null,
          despues: corrido > 0 ? () => mover(-paso) : null,
        }}
      />
    </div>
  );
}
