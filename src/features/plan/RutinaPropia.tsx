// REQ-F4-38 · TST-F4-154 · TST-F4-155 · TST-F4-156 · TST-F4-157 · TASK-F4-34
// REQ-F4-37 · TST-F4-149 · TST-F4-150 · REQ-F4-23 · TST-F4-151 · TST-F4-152 · DES-F4-07 · TASK-D4-78
// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TASK-F4-30 · TASK-D4-60 · TASK-D4-69 · TST-F4-146 · TST-F4-147 · TASK-D4-73
// REQ-F4-20 · TST-F4-056 · TST-F4-057 · TST-F4-153 · TASK-F4-33 · REQ-F4-35 · TST-F4-126 · TST-F4-127 · TST-F4-128 · REQ-F4-34 · TST-F4-120 · TST-F4-121 · TST-F4-122 · TST-F4-123 · TST-F4-124 · TST-F4-125 · TASK-F4-27 · REQ-F4-20 · TST-F4-056 · TASK-F4-21 · TASK-D1-05 · REQ-F4-33 · TST-F4-115 · TST-F4-116 · TST-F4-117 · TST-F4-118 · TST-F4-119 · TASK-F4-26
// REQ-F4-03 · REQ-F4-06 · REQ-F4-07 · REQ-F4-09 · REQ-F4-12 · REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-005 · TST-F4-006 · TST-F4-007 · TST-F4-012 · TST-F4-013 · TST-F4-014 · TST-F4-021 · TST-F4-022 · TST-F4-030 · TST-F4-056 · TST-F4-057 · TST-F4-058 · TST-F4-059 · TST-F4-060 · TST-F4-061 · TST-F4-062 · TST-F4-063 · TST-F4-064 · TST-F4-065 · TST-F4-066 · TST-F4-068 · TASK-F4-03 · TASK-F5-08 · TASK-F4-10 · TASK-F4-11 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · REQ-F4-27 · TST-F4-093 · TST-F4-095 · TST-F4-096 · TASK-F4-17
// Creador de rutinas (DES-F4-05, DES-F4-07): empezar desde una división o personalizada, días con nombre y grupos musculares,
// panel para añadir ejercicios sin salir y resumen fijo con "Guardar rutina". La UI muestra y pide; las reglas están en
// `domain/creadorRutina.ts` y `domain/rutinaPropia.ts`. No pregunta los días de la semana: una rutina nueva usa los propuestos.
// Hallazgo A14: los errores van junto a su campo, lo armado sin guardar queda como borrador en la pestaña (REQ-F4-37) y
// la confirmación y la fila de cada ejercicio viven en `creador/`.

import { useEffect, useRef, useState } from "react";
import { BIBLIOTECA, nombreDe } from "../../catalogo/biblioteca";
import { HUECOS, type IdHueco } from "../../catalogo/plantillas";
import { proponeAproximacion } from "../../domain/aproximacion";
import {
  agregarDia,
  bajarDia,
  DIVISIONES,
  type Division,
  divisionesPara,
  duplicarDia,
  EJERCICIO_PROPIO,
  erroresDelCreador,
  fueraDeLugar,
  gruposDelDia,
  gruposSugeridosDelDia,
  idCampo,
  type LugarRutina,
  lugarInicial,
  MAX_DIAS,
  MAX_NOMBRE_DIA,
  musculosSinSeries,
  NOMBRE_RUTINA_AL_AZAR,
  nombreAutomatico,
  paraAnadir,
  perfilConLugar,
  quitarDia,
  resumenDeRutina,
  subirDia,
  textoLugar,
} from "../../domain/creadorRutina";
import { gruposDeId, parteDelCuerpo } from "../../domain/gruposMusculares";
import { diasValidos } from "../../domain/plan";
import { MENSAJE_ERROR_GUARDAR, OPCIONES_DE_EQUIPO } from "../../domain/puedeEntrenar";
import { divisionPrearmada, rutinaAlAzar } from "../../domain/rutinaAlAzar";
import {
  agregarEjercicio,
  avisoDuracion,
  type CampoEjercicio,
  cambiarEjercicio,
  campoConError,
  type DiaRutina,
  marcasDeRutina,
  modoDe,
  NOMBRE_RUTINA_MAX,
  type PerfilRutina,
  patronesFaltantes,
  reemplazarControlado,
  reordenarEjercicio,
  sacarEjercicio,
} from "../../domain/rutinaPropia";
import type { Confirmacion, EjercicioPropio } from "../../domain/tipos";
import { IconoAtencion, IconoChevronAbajo, IconoFlechaAbajo, IconoFlechaArriba, IconoTacho } from "../../ui/Iconos";
import { propioComoFicha } from "../biblioteca/buscar";
import { type BorradorRutina, borrarBorrador, guardarBorrador, leerBorrador } from "./borradorRutina";
import { AvisoConfirmar } from "./creador/AvisoConfirmar";
import { FilaEjercicio, grupoDeFila, idValor } from "./creador/FilaEjercicio";
import { Preguntas, type Tarjeta } from "./creador/Preguntas";
import { PanelEjercicios } from "./PanelEjercicios";

export type RutinaEditable = { nombre: string; dias: DiaRutina[] };

type Props = {
  /** `diasPorSemana`: cuántos días arma "Armar al azar" (REQ-F4-27). */
  perfil: PerfilRutina & { minutosPorSesion: number; diasPorSemana: number };
  bloqueados: readonly string[];
  confirmaciones: readonly Pick<Confirmacion, "tipo" | "ejercicioId">[];
  propios?: readonly EjercicioPropio[];
  /** Una rutina ya guardada que se edita; sin esto, el creador empieza vacío y pide elegir una división (REQ-F4-20). */
  inicial?: RutinaEditable;
  /**
   * Respuesta con la que arranca "¿Querés sumar un refuerzo de postura?" (REQ-F4-36): la calcula quien monta el creador (la
   * guardada en la última versión o, sin ella, la regla anterior). Sin el dato, "No" `[SUPUESTO: lo más conservador]`.
   */
  refuerzoInicial?: boolean;
  /**
   * `refuerzoPostura`: la respuesta que se ve al guardar, también si no se tocó (REQ-F4-36). Quien lo monta guarda y lleva a
   * Mis rutinas, donde se ve "Rutina guardada" (DES-D4-46); si falla, el creador muestra el error y no navega.
   */
  alGuardar: (r: { nombre: string; dias: DiaRutina[]; refuerzoPostura: boolean }) => void | Promise<void>;
  /** La persona confirmó desbloquear un ejercicio bloqueado por dolor para sumarlo (REQ-F6-05). */
  alDesbloquear: (ejercicioId: string) => void | Promise<void>;
  /** Tiradas de 0 inclusive a 1 exclusive para "Armar al azar"; por defecto `Math.random` (los tests pasan una fija). */
  azar?: () => number;
  /**
   * De qué rutina es el borrador (REQ-F4-37, `claveBorrador`): con ella, lo armado sin guardar se conserva en la pestaña y
   * se recupera al volver. Sin ella (los tests de siempre), el creador no guarda borrador.
   */
  claveBorrador?: string;
};

export const TEXTO_AL_AZAR =
  "Se arma con tus días, tu nivel, tu equipo y tus zonas declaradas. Podés cambiar lo que quieras antes de guardar.";

const OPCIONES = BIBLIOTECA.filter((e) => e.tipo === "fuerza").sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
const nombre = (id: string, propios: readonly EjercicioPropio[]) => nombreDe(id, propios) ?? id;

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
/** Días que quedaron sin ejercicios al armar; con `conDia`, la cuenta dice "día" (la división no anuncia los días). */
const textoVacios = (n: number, conDia: boolean): string =>
  `${conDia ? plural(n, "día", "días") : n} ${n === 1 ? "quedó" : "quedaron"} sin ejercicios posibles con tu equipo, tu nivel, tus zonas declaradas y tus bloqueos: ${n === 1 ? "sumale uno o quitalo" : "sumales uno o quitalos"} antes de guardar.`;

type IdTarjeta = "donde" | "refuerzo" | "empezar" | "respuestas";
type Pendiente = { dia: number; ejercicioId: string; pos: number | null };

/**
 * El creador. "Descartar los cambios" (REQ-F4-37) borra el borrador y lo vuelve a montar de cero con la `key`, así todo
 * su estado vuelve a como arrancó.
 */
export function RutinaPropia(props: Props) {
  const [vez, setVez] = useState(0);
  return (
    <Creador
      key={vez}
      {...props}
      enfocarNombre={vez > 0}
      alDescartar={() => {
        if (props.claveBorrador !== undefined) borrarBorrador(props.claveBorrador);
        setVez((v) => v + 1);
      }}
    />
  );
}

function Creador({
  perfil,
  bloqueados,
  confirmaciones,
  propios = [],
  inicial,
  refuerzoInicial = false,
  alGuardar,
  alDesbloquear,
  azar = Math.random,
  claveBorrador,
  enfocarNombre,
  alDescartar,
}: Props & { enfocarNombre: boolean; alDescartar: () => void }) {
  const creando = inicial === undefined;
  // REQ-F4-37: lo armado sin guardar de esta misma rutina, si quedó en la pestaña; manda sobre lo inicial.
  const [borrador] = useState(() => (claveBorrador === undefined ? null : leerBorrador(claveBorrador)));
  const [desdePerfil] = useState(() => lugarInicial(perfil));
  // Lugar y equipo de esta rutina (REQ-F4-33): arrancan con el perfil, valen mientras se arma y no se guardan.
  // La nota "Arranca con lo que dice tu perfil" se va al tocar "Gimnasio" o "Casa" y no vuelve (REQ-F4-33).
  const [lugarTocado, setLugarTocado] = useState(
    () =>
      borrador !== null &&
      (borrador.lugar !== desdePerfil.lugar || borrador.equipo.join("|") !== desdePerfil.equipo.join("|")),
  );
  const [lugar, setLugar] = useState<LugarRutina>(borrador?.lugar ?? desdePerfil.lugar);
  const [equipo, setEquipo] = useState<string[]>(borrador?.equipo ?? desdePerfil.equipo);
  const perfilLugar = perfilConLugar(perfil, lugar, equipo);
  const alternarEquipo = (e: string) =>
    setEquipo((actual) => (actual.includes(e) ? actual.filter((x) => x !== e) : [...actual, e]));
  // Refuerzo de postura (REQ-F4-36): siempre una de las dos respuestas marcada; "Armar al azar" y la división no la tocan.
  const [refuerzo, setRefuerzo] = useState(borrador?.refuerzo ?? refuerzoInicial);
  const [nombreRutina, setNombreRutina] = useState(borrador?.nombre ?? inicial?.nombre ?? "");
  const diasIniciales = borrador?.dias ?? inicial?.dias ?? [];
  const [dias, setDiasEstado] = useState<DiaRutina[]>(diasIniciales);
  const diasRef = useRef(dias);
  const [division, setDivision] = useState<Division | null>(
    () => DIVISIONES.find((d) => d.id === borrador?.divisionId) ?? null,
  );
  // REQ-F4-38: la tarjeta a la vista. Con días ya armados (una rutina que se edita o un borrador) arranca en las respuestas;
  // con `desdeRespuestas`, contestar vuelve a las respuestas en lugar de seguir a la próxima pregunta.
  const orden: readonly IdTarjeta[] = creando
    ? ["donde", "refuerzo", "empezar", "respuestas"]
    : ["donde", "refuerzo", "respuestas"];
  const [paso, setPaso] = useState<IdTarjeta>(() => (creando && diasIniciales.length === 0 ? "donde" : "respuestas"));
  const [desdeRespuestas, setDesdeRespuestas] = useState(false);
  /** Lugar y equipo con los que se armó la división elegida (REQ-F4-20). */
  const claveLugar = `${lugar}|${[...equipo].sort().join(",")}`;
  const armadaPara = useRef(claveLugar);
  /** Aviso de cambio de división con ejercicios cargados: cuántos se reemplazan (REQ-F4-20). */
  const [cambioDivision, setCambioDivision] = useState<{ destino: Division; reemplazados: number } | null>(null);
  /** Aviso de "Armar al azar" con ejercicios cargados: cuántos se reemplazan (REQ-F4-27). */
  const [reemplazoAlAzar, setReemplazoAlAzar] = useState<number | null>(null);
  /** Anuncio de lo armado por "Armar al azar" o por una división (REQ-F4-27, REQ-F4-20). */
  const [armada, setArmada] = useState<{
    alAzar: boolean;
    dias: number;
    vacios: number;
    faltan: string[];
    vez: number;
  } | null>(null);
  const vecesArmada = useRef(0);
  const [quitando, setQuitando] = useState<number | null>(null);
  const [panelDia, setPanelDia] = useState<number | null>(null);
  // Ilustraciones abiertas en los días, por "día:posición". Empiezan cerradas; mover o quitar cierra las del día (REQ-F4-34).
  const [abiertas, setAbiertas] = useState<readonly string[]>([]);
  // Días con la lista de ejercicios plegada, por posición (REQ-F4-35). Arrancan plegados los de una rutina que se edita.
  const [plegados, setPlegados] = useState<readonly number[]>(() =>
    creando ? [] : diasIniciales.flatMap((d, i) => (d.ejercicios.length > 0 ? [i] : [])),
  );
  const [pendiente, setPendiente] = useState<Pendiente | null>(null);
  const [desbloqueados, setDesbloqueados] = useState<readonly string[]>([]);
  const [intentado, setIntentado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [foco, setFoco] = useState<{ id: string; n: number } | null>(() =>
    enfocarNombre ? { id: idCampo.nombre, n: 0 } : null,
  );
  /** REQ-F4-23: el motivo que frena una fila (bloqueo por dolor al guardar), para mostrarlo junto a ese ejercicio. */
  const [avisoFila, setAvisoFila] = useState<{ dia: number; pos: number; motivo: string } | null>(null);
  const volverA = useRef<number | null>(null);
  const guardada = useRef(false);

  useEffect(() => {
    if (foco !== null) document.getElementById(foco.id)?.focus();
  }, [foco]);

  // REQ-F4-37: lo armado se guarda en la pestaña en cada cambio; si vuelve a ser lo de arranque, no queda borrador.
  const [deArranque] = useState(() =>
    JSON.stringify({
      nombre: inicial?.nombre ?? "",
      lugar: desdePerfil.lugar,
      equipo: desdePerfil.equipo,
      refuerzo: refuerzoInicial,
      divisionId: null,
      dias: inicial?.dias ?? [],
    }),
  );
  const armado = JSON.stringify({
    nombre: nombreRutina,
    lugar,
    equipo,
    refuerzo,
    divisionId: division?.id ?? null,
    dias,
  });
  useEffect(() => {
    if (claveBorrador === undefined || guardada.current) return;
    if (armado === deArranque) borrarBorrador(claveBorrador);
    else guardarBorrador({ clave: claveBorrador, ...(JSON.parse(armado) as Omit<BorradorRutina, "clave">) });
  }, [armado, deArranque, claveBorrador]);

  const aplicar = (nuevos: DiaRutina[]) => {
    diasRef.current = nuevos;
    setDiasEstado(nuevos);
    setError(null);
    setAvisoFila(null);
    // Cualquier cambio de los días deja viejos los avisos de cambio de división y de rutina al azar: se vuelven a pedir
    // y a contar.
    setCambioDivision(null);
    setReemplazoAlAzar(null);
    setArmada(null);
  };
  const poner = (dia: number, f: (d: DiaRutina) => DiaRutina) =>
    aplicar(diasRef.current.map((d, i) => (i === dia ? f(d) : d)));
  /** Cierra las ilustraciones de un día, o de todos si no se dice cuál: la posición de las filas cambió. */
  const cerrarImagenes = (dia?: number) =>
    setAbiertas((a) => (dia === undefined ? [] : a.filter((k) => !k.startsWith(`${dia}:`))));
  const ponerYCerrar = (dia: number, f: (d: DiaRutina) => DiaRutina) => {
    cerrarImagenes(dia);
    poner(dia, f);
  };
  /** Despliega la lista de ejercicios de un día (añadir, reemplazar o un error a la vista). */
  const desplegar = (...dia: number[]) => setPlegados((p) => p.filter((x) => !dia.includes(x)));
  const alternarPlegado = (dia: number) =>
    setPlegados((p) => (p.includes(dia) ? p.filter((x) => x !== dia) : [...p, dia]));
  /** El estado de plegado viaja con el día cuando se sube, baja, duplica o quita. */
  const intercambiarPlegado = (a: number, b: number) =>
    setPlegados((p) => p.map((x) => (x === a ? b : x === b ? a : x)));
  const duplicarPlegado = (dia: number) =>
    setPlegados((p) => [...p.map((x) => (x > dia ? x + 1 : x)), ...(p.includes(dia) ? [dia + 1] : [])]);
  const quitarPlegado = (dia: number) =>
    setPlegados((p) => p.filter((x) => x !== dia).map((x) => (x > dia ? x - 1 : x)));
  const alternarImagen = (clave: string) =>
    setAbiertas((a) => (a.includes(clave) ? a.filter((k) => k !== clave) : [...a, clave]));

  const opciones = [
    ...OPCIONES.map((e) => ({ id: e.id, nombre: e.nombre })),
    ...propios.filter((p) => p.tipo === "fuerza").map((p) => ({ id: p.id, nombre: p.nombre })),
  ];
  // "Cambiar ejercicio" ofrece solo lo que se puede hacer con el lugar y el equipo elegidos (REQ-F4-34); el que ya está
  // puesto se agrega aparte en cada fila.
  const posiblesDelLugar = new Set(
    paraAnadir([...OPCIONES, ...propios.filter((p) => p.tipo === "fuerza").map(propioComoFicha)], perfilLugar).map(
      (f) => f.id,
    ),
  );
  const opcionesDelLugar = opciones.filter((o) => posiblesDelLugar.has(o.id));
  const modos = (id: string) => modoDe(id, propios);
  // Los bloqueados que la persona todavía no desbloqueó en esta pantalla.
  const vigentes = bloqueados.filter((id) => !desbloqueados.includes(id));
  const lleno = dias.length >= MAX_DIAS;
  const errores = intentado ? erroresDelCreador(nombreRutina, dias, modos) : [];
  const errorDe = (campo: string, dia?: number) =>
    errores.find((e) => e.campo === campo && (dia === undefined || ("dia" in e && e.dia === dia)));

  /** El campo al que va el foco: en un ejercicio, el valor que está mal (no siempre "Series"). */
  const idDelError = (f: (typeof errores)[number]): string => {
    if (f.campo !== "ejercicio") return f.id;
    const e = diasRef.current[f.dia]?.ejercicios[f.posicion];
    const campo = e === undefined ? null : campoConError(e, modos(e.ejercicioId));
    return campo === null ? f.id : idValor(f.id, campo.campo);
  };

  // --- tarjetas (REQ-F4-38): cambiar de tarjeta cierra las confirmaciones de la que queda atrás ---
  function irA(id: IdTarjeta, desde = false) {
    setCambioDivision(null);
    setReemplazoAlAzar(null);
    setDesdeRespuestas(desde);
    setPaso(id);
  }
  /** Una respuesta que cierra la pregunta pasa a la tarjeta siguiente, o vuelve a las respuestas si vino de ahí. */
  function responder(id: IdTarjeta) {
    irA(desdeRespuestas ? "respuestas" : (orden[orden.indexOf(id) + 1] ?? "respuestas"));
  }

  // --- división (REQ-F4-20): llega prearmada; no guarda nada hasta "Guardar rutina" ---
  function elegirDivision(destino: Division) {
    // La misma división se vuelve a armar solo si cambió dónde entrena: si no, tocarla no hace nada.
    if (division?.id === destino.id && armadaPara.current === claveLugar) return;
    const cargados = ejerciciosCargados();
    setReemplazoAlAzar(null);
    if (cargados > 0) return setCambioDivision({ destino, reemplazados: cargados });
    aplicarDivision(destino);
  }
  /** La cuenta del aviso se rehace al confirmar: si cambió, se actualiza el aviso y no se aplica nada. */
  function confirmarDivision(aviso: { destino: Division; reemplazados: number }) {
    const cargados = ejerciciosCargados();
    if (cargados !== aviso.reemplazados) return setCambioDivision({ destino: aviso.destino, reemplazados: cargados });
    aplicarDivision(aviso.destino);
  }
  function aplicarDivision(destino: Division) {
    const r = divisionPrearmada(destino, perfilLugar, bloqueados, azar);
    cerrarImagenes();
    aplicar(r.dias);
    setPlegados(r.dias.flatMap((d, i) => (d.ejercicios.length > 0 ? [i] : [])));
    setPendiente(null);
    setDivision(destino);
    setCambioDivision(null);
    setPanelDia(null);
    if (nombreAutomatico(nombreRutina)) setNombreRutina(destino.id === "en-blanco" ? "" : destino.nombre);
    armadaPara.current = claveLugar;
    anunciarArmada(r, false);
    responder("empezar");
  }
  /** Anuncia lo armado: días vacíos y lugares obligatorios sin ejercicio en un día que sí tiene otros (REQ-F4-06). */
  function anunciarArmada(r: { dias: DiaRutina[]; omitidos: string[][] }, alAzar: boolean) {
    vecesArmada.current += 1;
    setArmada({
      alAzar,
      dias: r.dias.length,
      vacios: r.dias.filter((d) => d.ejercicios.length === 0).length,
      faltan: r.dias.flatMap((d, i) =>
        d.ejercicios.length === 0
          ? []
          : (r.omitidos[i] ?? []).map((h) => `${d.nombre}: ${HUECOS[h as IdHueco]?.nombre ?? h}`),
      ),
      vez: vecesArmada.current,
    });
  }

  // --- rutina al azar (REQ-F4-27): llena el creador; no guarda nada hasta "Guardar rutina" ---
  const ejerciciosCargados = () => diasRef.current.reduce((n, d) => n + d.ejercicios.length, 0);
  function pedirAlAzar() {
    const cargados = ejerciciosCargados();
    setCambioDivision(null);
    setPendiente(null);
    setQuitando(null);
    if (cargados > 0) return setReemplazoAlAzar(cargados);
    aplicarAlAzar();
  }
  /** Como `confirmarDivision`: si la cuenta cambió desde el aviso, se actualiza el aviso y no se aplica nada. */
  function confirmarAlAzar(avisados: number) {
    const cargados = ejerciciosCargados();
    if (cargados !== avisados) return setReemplazoAlAzar(cargados);
    aplicarAlAzar();
  }
  function aplicarAlAzar() {
    // Un perfil con los días sin responder o fuera de 1 a 6 (un respaldo importado) arma 3 días, como "Elegí tu tipo".
    const diasPorSemana = diasValidos(perfil.diasPorSemana) ? perfil.diasPorSemana : 3;
    const r = rutinaAlAzar({ ...perfilLugar, diasPorSemana }, bloqueados, azar);
    cerrarImagenes();
    aplicar(r.dias);
    setPlegados(r.dias.flatMap((d, i) => (d.ejercicios.length > 0 ? [i] : [])));
    setPendiente(null);
    setDivision(null);
    setPanelDia(null);
    if (nombreAutomatico(nombreRutina)) setNombreRutina(NOMBRE_RUTINA_AL_AZAR);
    anunciarArmada(r, true);
    responder("empezar");
  }

  // --- días (REQ-F4-21) ---
  function quitar(dia: number) {
    const d = diasRef.current[dia];
    if (d === undefined) return;
    if (d.ejercicios.length > 0) return setQuitando(dia);
    confirmarQuitar(dia);
  }
  function confirmarQuitar(dia: number) {
    cerrarImagenes();
    aplicar(quitarDia(diasRef.current, dia));
    quitarPlegado(dia);
    setQuitando(null);
    setPanelDia((p) => (p === null ? null : p === dia ? null : p > dia ? p - 1 : p));
  }

  // --- ejercicios (REQ-F4-22) ---
  /** Suma el ejercicio al día: `true` si entró; si está bloqueado, pregunta primero. */
  function anadir(dia: number, ejercicioId: string): boolean {
    const actual = diasRef.current[dia];
    if (actual === undefined) return false;
    const r = agregarEjercicio(actual, ejercicioId, vigentes, false, modos(ejercicioId));
    if (r.ok) {
      poner(dia, () => r.dia);
      desplegar(dia);
      return true;
    }
    if (r.requiereDesbloqueo) setPendiente({ dia, ejercicioId, pos: null });
    else setError(r.motivo);
    return false;
  }
  /** Cambiar la fila por otro ejercicio pasa por el mismo control que sumar: uno bloqueado pide el desbloqueo. */
  function reemplazar(dia: number, pos: number, id: string) {
    const actual = diasRef.current[dia];
    if (actual === undefined) return;
    const r = reemplazarControlado(actual, pos, id, vigentes, false, modos);
    if (r.ok) {
      desplegar(dia);
      return ponerYCerrar(dia, () => r.dia);
    }
    if (r.requiereDesbloqueo) return setPendiente({ dia, ejercicioId: id, pos });
    // REQ-F4-23: el cambio que no se puede hacer se dice junto a ese ejercicio.
    setAvisoFila({ dia, pos, motivo: r.motivo });
  }
  async function confirmarDesbloqueo() {
    if (pendiente === null) return;
    setFallo(false);
    try {
      await alDesbloquear(pendiente.ejercicioId);
      setDesbloqueados((d) => [...d, pendiente.ejercicioId]);
      const actual = diasRef.current[pendiente.dia];
      if (actual !== undefined) {
        const r =
          pendiente.pos === null
            ? agregarEjercicio(actual, pendiente.ejercicioId, bloqueados, true, modos(pendiente.ejercicioId))
            : reemplazarControlado(actual, pendiente.pos, pendiente.ejercicioId, bloqueados, true, modos);
        if (r.ok) {
          desplegar(pendiente.dia);
          ponerYCerrar(pendiente.dia, () => r.dia);
        }
      }
      setPendiente(null);
    } catch {
      setFallo(true);
    }
  }
  function abrirPanel(dia: number) {
    volverA.current = dia;
    setPanelDia(dia);
  }
  function cerrarPanel() {
    const dia = volverA.current;
    setPanelDia(null);
    if (dia !== null) setFoco((f) => ({ id: idCampo.anadir(dia), n: (f?.n ?? 0) + 1 }));
  }

  // --- guardar (REQ-F4-23) ---
  async function guardar() {
    if (guardando) return;
    setError(null);
    setFallo(false);
    setIntentado(true);
    setAvisoFila(null);
    const faltas = erroresDelCreador(nombreRutina, diasRef.current, modos);
    const primero = faltas[0];
    // Un error en un ejercicio de un día plegado: el día se despliega antes de llevar el foco al campo (REQ-F4-35).
    desplegar(...faltas.flatMap((f) => (f.campo === "ejercicio" ? [f.dia] : [])));
    if (primero !== undefined) return setFoco((f) => ({ id: idDelError(primero), n: (f?.n ?? 0) + 1 }));
    const rutinas = diasRef.current;
    const bloqueo = rutinas
      .flatMap((d, dia) => d.ejercicios.map((e, pos) => ({ dia, pos, id: e.ejercicioId })))
      .find((x) => vigentes.includes(x.id));
    if (bloqueo !== undefined) {
      // REQ-F4-23 (hallazgo A14): junto a ese ejercicio, con su día desplegado y el foco en el motivo.
      desplegar(bloqueo.dia);
      setAvisoFila({
        dia: bloqueo.dia,
        pos: bloqueo.pos,
        motivo: `${nombre(bloqueo.id, propios)} está bloqueado por dolor: cambialo o quitalo para guardar la rutina.`,
      });
      return setFoco((f) => ({ id: `${idCampo.ejercicio(bloqueo.dia, bloqueo.pos)}-aviso`, n: (f?.n ?? 0) + 1 }));
    }
    setGuardando(true);
    try {
      await alGuardar({ nombre: nombreRutina.trim(), dias: rutinas, refuerzoPostura: refuerzo });
      // REQ-F4-37: guardada, lo armado ya no es un borrador.
      guardada.current = true;
      if (claveBorrador !== undefined) borrarBorrador(claveBorrador);
    } catch {
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }
  const rutinas = dias;
  const marcas = marcasDeRutina(rutinas, perfilLugar, confirmaciones, bloqueados, propios);
  const faltantes = rutinas.some((d) => d.ejercicios.length > 0)
    ? patronesFaltantes(rutinas, perfilLugar, bloqueados)
    : [];
  // Con un patrón entero ausente alcanza con decir ese: sus músculos ya van adentro.
  const sinSeries = faltantes.length > 0 ? [] : musculosSinSeries(rutinas);
  const fuera = fueraDeLugar(rutinas, perfilLugar);
  const resumen = resumenDeRutina(rutinas);
  const cambio = (dia: number, pos: number, k: CampoEjercicio, valor: string) =>
    poner(dia, (d) => cambiarEjercicio(d, pos, { [k]: valor === "" ? 0 : Number(valor) }));
  const rearmar = cambioDivision !== null && cambioDivision.destino.id === division?.id;
  const dePanel = panelDia === null ? undefined : rutinas[panelDia];
  const avisoDesbloqueo =
    pendiente === null ? null : (
      <AvisoConfirmar
        etiqueta="Desbloquear el ejercicio"
        claseConfirmar="primario"
        textoConfirmar="Desbloquear y sumar"
        alConfirmar={() => void confirmarDesbloqueo()}
        alCancelar={() => setPendiente(null)}
      >
        <p>
          {nombre(pendiente.ejercicioId, propios)} está bloqueado por dolor. Si lo desbloqueás, arranca con 30 % menos
          de carga y topes estrictos por 14 días. ¿Querés sumarlo?
        </p>
      </AvisoConfirmar>
    );
  // Con el panel abierto tapa el creador (en móvil): el aviso de desbloqueo y los errores de añadir se ven adentro.
  const erroresDeAnadir = (
    <>
      {error !== null && (
        <p role="alert" className="creador-error">
          <strong>{error}</strong>
        </p>
      )}
      {fallo && (
        <p role="alert" className="creador-error">
          <strong>{MENSAJE_ERROR_GUARDAR}</strong>
        </p>
      )}
    </>
  );
  const errorNombre = errorDe("nombre");
  const errorRutina = errorDe("rutina");

  // --- preguntas de a una por tarjeta (REQ-F4-38) ---
  const textoDonde =
    lugar === "gimnasio"
      ? "Gimnasio"
      : equipo.length === 0
        ? "Casa sin equipo"
        : `Casa con ${equipo.length === 1 ? equipo[0] : `${equipo.slice(0, -1).join(", ")} y ${equipo[equipo.length - 1]}`}`;
  const respuestas: { id: IdTarjeta; tema: string; valor: string }[] = [
    { id: "donde", tema: "Dónde", valor: textoDonde },
    { id: "refuerzo", tema: "Refuerzo de postura", valor: refuerzo ? "Sí" : "No" },
    ...(creando
      ? [
          {
            id: "empezar" as const,
            tema: "Cómo empezar",
            valor: division?.nombre ?? (dias.length > 0 ? "Al azar" : "Sin elegir"),
          },
        ]
      : []),
  ];
  const contenidoDe: Record<IdTarjeta, Omit<Tarjeta, "id">> = {
    donde: {
      pregunta: "¿Dónde vas a hacer esta rutina?",
      respondida: true,
      className: "creador-lugar",
      contenido: (
        <>
          <div className="creador-divisiones-opciones">
            {(
              [
                ["gimnasio", "Gimnasio"],
                ["casa", "Casa"],
              ] as const
            ).map(([id, texto]) => (
              <button
                key={id}
                type="button"
                aria-pressed={lugar === id}
                onClick={() => {
                  setLugar(id);
                  setLugarTocado(true);
                  // "Casa" se queda en la tarjeta para marcar el equipo.
                  if (id === "gimnasio") responder("donde");
                }}
              >
                <span>{texto}</span>
              </button>
            ))}
          </div>
          {lugar === "casa" && (
            <fieldset className="creador-grupos creador-equipo">
              <legend>Equipo en casa</legend>
              {OPCIONES_DE_EQUIPO.map((e) => (
                <button
                  key={e}
                  type="button"
                  className="creador-chip"
                  aria-pressed={equipo.includes(e)}
                  onClick={() => alternarEquipo(e)}
                >
                  {mayuscula(e)}
                </button>
              ))}
            </fieldset>
          )}
          {lugar === "casa" && equipo.length === 0 && (
            <p className="creador-nota">Sin equipo marcado se usan solo ejercicios de peso corporal.</p>
          )}
          {!lugarTocado && (
            <p className="creador-nota">
              Arranca con lo que dice tu perfil. Cambiarlo acá vale para esta rutina y no cambia tus preferencias.
            </p>
          )}
        </>
      ),
    },
    refuerzo: {
      pregunta: "¿Querés sumar un refuerzo de postura?",
      respondida: true,
      className: "creador-lugar creador-refuerzo",
      contenido: (
        <>
          <div className="creador-divisiones-opciones">
            {(
              [
                [true, "Sí, sumarlo"],
                [false, "No"],
              ] as const
            ).map(([valor, texto]) => (
              <button
                key={texto}
                type="button"
                aria-pressed={refuerzo === valor}
                onClick={() => {
                  setRefuerzo(valor);
                  responder("refuerzo");
                }}
              >
                <span>{texto}</span>
              </button>
            ))}
          </div>
          <p className="creador-nota">
            Son 3 ejercicios cortos (unos 3 minutos) para la espalda alta, el cuello y los hombros, después de los
            estiramientos. En cada sesión lo podés saltear.
          </p>
        </>
      ),
    },
    empezar: {
      pregunta: "¿Cómo querés empezar?",
      respondida: dias.length > 0,
      className: "creador-empezar",
      contenido: (
        <>
          <div className="creador-divisiones-opciones">
            {divisionesPara(perfil.experiencia).map((d) => (
              <button key={d.id} type="button" aria-pressed={division?.id === d.id} onClick={() => elegirDivision(d)}>
                <span>{d.nombre}</span>
              </button>
            ))}
          </div>
          <p className="creador-nota">Es una forma de organizar la semana, no una indicación profesional.</p>
          <div className="creador-al-azar">
            <button type="button" className="creador-al-azar-boton" onClick={pedirAlAzar}>
              Armar al azar
            </button>
            <p className="creador-nota">{TEXTO_AL_AZAR}</p>
          </div>
          {reemplazoAlAzar !== null && (
            <AvisoConfirmar
              etiqueta="Reemplazar la rutina"
              claseConfirmar="primario"
              textoConfirmar="Reemplazar y armar"
              alConfirmar={() => confirmarAlAzar(reemplazoAlAzar)}
              alCancelar={() => setReemplazoAlAzar(null)}
            >
              <p>
                {reemplazoAlAzar === 1 ? "Se reemplaza" : "Se reemplazan"}{" "}
                {plural(reemplazoAlAzar, "ejercicio", "ejercicios")} de la rutina que estás armando.
              </p>
            </AvisoConfirmar>
          )}
          {cambioDivision !== null && (
            <AvisoConfirmar
              etiqueta={rearmar ? "Volver a armar" : "Cambiar de división"}
              claseConfirmar="primario"
              textoConfirmar={rearmar ? "Volver a armar" : "Cambiar de división"}
              alConfirmar={() => confirmarDivision(cambioDivision)}
              alCancelar={() => setCambioDivision(null)}
            >
              <p>
                Con {cambioDivision.destino.nombre} se reemplazan{" "}
                {plural(cambioDivision.reemplazados, "ejercicio", "ejercicios")} de la rutina que estás armando.
                {rearmar ? " ¿Querés volver a armarla?" : " ¿Querés cambiar de división?"}
              </p>
            </AvisoConfirmar>
          )}
        </>
      ),
    },
    respuestas: {
      pregunta: "Tus respuestas",
      respondida: true,
      contenido: (
        <div className="preguntas-respuestas">
          {respuestas.map((r) => (
            <button
              key={r.id}
              type="button"
              className="preguntas-respuesta"
              aria-label={`Cambiar ${r.tema}: ${r.valor}`}
              onClick={() => irA(r.id, true)}
            >
              <span className="preguntas-respuesta-tema">{r.tema}</span> <span>{r.valor}</span>
            </button>
          ))}
        </div>
      ),
    },
  };
  const tarjetas: Tarjeta[] = orden.map((id) => ({ id, ...contenidoDe[id] }));

  return (
    <main className={`creador${dePanel === undefined ? "" : " creador--con-panel"}`}>
      <div className="creador-contenido">
        <h1>{creando ? "Nueva rutina" : "Editar rutina"}</h1>
        {borrador !== null && (
          // REQ-F4-37: lo que se recuperó de la pestaña, con la salida para empezar de nuevo.
          <div className="creador-aviso">
            <p role="status">Seguís con la rutina que estabas armando.</p>
            <div className="fila-botones">
              <button type="button" onClick={alDescartar}>
                Descartar los cambios
              </button>
            </div>
          </div>
        )}
        <label className="creador-campo">
          Nombre de la rutina
          <input
            className="campo-ancho"
            id={idCampo.nombre}
            value={nombreRutina}
            maxLength={NOMBRE_RUTINA_MAX}
            aria-invalid={errorNombre !== undefined}
            aria-describedby={errorNombre === undefined ? undefined : "error-nombre"}
            onChange={(ev) => {
              setNombreRutina(ev.target.value);
            }}
          />
        </label>
        {errorNombre !== undefined && (
          <p id="error-nombre" role="alert" className="creador-error">
            <strong>{errorNombre.motivo}</strong>
          </p>
        )}

        <Preguntas
          tarjetas={tarjetas}
          actual={Math.max(0, orden.indexOf(paso))}
          alIr={(i) => irA(orden[i] ?? "respuestas")}
        />
        {armada !== null && (armada.alAzar || armada.vacios > 0 || armada.faltan.length > 0) && (
          // La `key` cambia en cada armado: el lector de pantalla vuelve a anunciarlo aunque el texto sea el mismo.
          <div role="status" key={armada.vez}>
            {(armada.alAzar || armada.vacios > 0) && (
              <p>
                {armada.alAzar && `Rutina al azar armada: ${plural(armada.dias, "día", "días")}.`}
                {armada.vacios > 0 && `${armada.alAzar ? " " : ""}${textoVacios(armada.vacios, !armada.alAzar)}`}
              </p>
            )}
            {armada.faltan.length > 0 && (
              <>
                <p>No hay un ejercicio posible para:</p>
                <ul>
                  {armada.faltan.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
        {errorRutina !== undefined && (
          <p id={idCampo.rutina} tabIndex={-1} role="alert" className="creador-error">
            <strong>{errorRutina.motivo}</strong>
          </p>
        )}
        {dias.length === 0 && errorRutina === undefined && (
          <p role="status">Elegí una división o "Personalizado" para armar tus días.</p>
        )}

        {dias.map((rutina, i) => {
          const grupos = gruposDelDia(rutina);
          const duracion = avisoDuracion(rutina, perfil.minutosPorSesion, false, proponeAproximacion(perfil));
          const errorNombreDia = errorDe("nombreDia", i);
          const errorVacio = errorDe("dia", i);
          const plegado = rutina.ejercicios.length > 0 && plegados.includes(i);
          const conAviso = rutina.ejercicios.filter(
            (e) => fuera.includes(e.ejercicioId) || marcas.some((m) => m.ejercicioId === e.ejercicioId),
          ).length;
          return (
            // La posición identifica el día: el nombre es editable y puede repetirse.
            // biome-ignore lint/suspicious/noArrayIndexKey: días editables ordenados por posición
            <section key={i} aria-label={`Día ${i + 1}`} className="creador-dia">
              <div className="creador-dia-cabecera">
                <h2>Día {i + 1}</h2>
                <label className="creador-campo">
                  Nombre del día
                  <input
                    className="campo-ancho"
                    id={idCampo.nombreDia(i)}
                    value={rutina.nombre}
                    maxLength={MAX_NOMBRE_DIA}
                    aria-invalid={errorNombreDia !== undefined}
                    aria-describedby={errorNombreDia === undefined ? undefined : `${idCampo.nombreDia(i)}-error`}
                    onChange={(ev) => poner(i, (d) => ({ ...d, nombre: ev.target.value }))}
                  />
                </label>
              </div>
              {errorNombreDia !== undefined && (
                <p id={`${idCampo.nombreDia(i)}-error`} role="alert" className="creador-error">
                  <strong>{errorNombreDia.motivo}</strong>
                </p>
              )}
              <div className="creador-dia-acciones">
                <button
                  type="button"
                  className="creador-icono"
                  aria-label={`Subir el día ${rutina.nombre}`}
                  disabled={i === 0}
                  onClick={() => {
                    cerrarImagenes();
                    intercambiarPlegado(i, i - 1);
                    aplicar(subirDia(diasRef.current, i));
                  }}
                >
                  <IconoFlechaArriba />
                </button>
                <button
                  type="button"
                  className="creador-icono"
                  aria-label={`Bajar el día ${rutina.nombre}`}
                  disabled={i === dias.length - 1}
                  onClick={() => {
                    cerrarImagenes();
                    intercambiarPlegado(i, i + 1);
                    aplicar(bajarDia(diasRef.current, i));
                  }}
                >
                  <IconoFlechaAbajo />
                </button>
                <button
                  type="button"
                  aria-label={`Duplicar el día ${rutina.nombre}`}
                  aria-describedby={lleno ? "motivo-descanso" : undefined}
                  disabled={lleno}
                  onClick={() => {
                    cerrarImagenes();
                    duplicarPlegado(i);
                    aplicar(duplicarDia(diasRef.current, i));
                  }}
                >
                  Duplicar
                </button>
                <button
                  type="button"
                  className="peligro creador-icono"
                  aria-label={`Quitar el día ${rutina.nombre}`}
                  disabled={dias.length <= 1}
                  onClick={() => quitar(i)}
                >
                  <IconoTacho />
                </button>
              </div>
              {quitando === i && (
                <AvisoConfirmar
                  etiqueta="Quitar el día"
                  claseConfirmar="peligro"
                  textoConfirmar="Quitar el día"
                  alConfirmar={() => confirmarQuitar(i)}
                  alCancelar={() => setQuitando(null)}
                >
                  <p>
                    {rutina.nombre} tiene {plural(rutina.ejercicios.length, "ejercicio", "ejercicios")}. Si lo quitás,
                    se pierden. ¿Querés quitarlo?
                  </p>
                </AvisoConfirmar>
              )}
              <p className="creador-grupos-dia">
                {rutina.ejercicios.length === 0 ? (
                  "Sin ejercicios todavía."
                ) : (
                  <>
                    {grupos.principales.length > 0 && (
                      <span>
                        <strong>Principales:</strong> {grupos.principales.join(", ")}
                      </span>
                    )}
                    {grupos.secundarios.length > 0 && (
                      <span>
                        <strong>Secundarios:</strong> {grupos.secundarios.join(", ")}
                      </span>
                    )}
                    {grupos.propios > 0 && (
                      <span>
                        {EJERCICIO_PROPIO}: {grupos.propios}
                      </span>
                    )}
                  </>
                )}
              </p>
              {rutina.ejercicios.length > 0 && (
                <button
                  type="button"
                  className="imagen-ejercicio-nombre creador-ejercicios-boton"
                  aria-expanded={!plegado}
                  aria-controls={plegado ? undefined : `lista-ejercicios-${i}`}
                  onClick={() => alternarPlegado(i)}
                >
                  <span>Ejercicios ({rutina.ejercicios.length})</span>
                  <IconoChevronAbajo />
                </button>
              )}
              {plegado && conAviso > 0 && (
                // REQ-F4-35: plegado, los avisos de carga alta y de lugar no se pierden de vista.
                <p className="creador-nota creador-avisos-plegado">
                  <IconoAtencion className="icono-atencion" />{" "}
                  {conAviso === 1 ? "1 ejercicio con aviso" : `${conAviso} ejercicios con aviso`}. Desplegá para ver el
                  detalle.
                </p>
              )}
              {!plegado && (
                <ul className="creador-ejercicios" id={`lista-ejercicios-${i}`}>
                  {rutina.ejercicios.map((e, pos) => {
                    const ficha = BIBLIOTECA.find((b) => b.id === e.ejercicioId);
                    const marca = marcas.find((m) => m.ejercicioId === e.ejercicioId);
                    return (
                      // La posición identifica la fila: el mismo ejercicio puede repetirse en un día.
                      <FilaEjercicio
                        // biome-ignore lint/suspicious/noArrayIndexKey: filas editables ordenadas por posición
                        key={pos}
                        idFila={idCampo.ejercicio(i, pos)}
                        ejercicio={e}
                        nombre={nombre(e.ejercicioId, propios)}
                        modo={modos(e.ejercicioId)}
                        grupo={grupoDeFila(
                          ficha,
                          ficha === undefined ? null : parteDelCuerpo(ficha),
                          gruposDeId(e.ejercicioId),
                        )}
                        imagenAbierta={abiertas.includes(`${i}:${pos}`)}
                        alAlternarImagen={() => alternarImagen(`${i}:${pos}`)}
                        opciones={opcionesDelLugar}
                        fueraDeLugar={
                          fuera.includes(e.ejercicioId) ? `No se puede hacer ${textoLugar(lugar, equipo)}.` : null
                        }
                        marca={marca}
                        nombreDe={(id) => nombre(id, propios)}
                        experiencia={perfil.experiencia}
                        aviso={
                          avisoFila !== null && avisoFila.dia === i && avisoFila.pos === pos ? avisoFila.motivo : null
                        }
                        esPrimero={pos === 0}
                        esUltimo={pos === rutina.ejercicios.length - 1}
                        alReemplazar={(id) => reemplazar(i, pos, id)}
                        alCambiarValor={(k, valor) => cambio(i, pos, k, valor)}
                        alSubir={() => ponerYCerrar(i, (d) => reordenarEjercicio(d, pos, pos - 1))}
                        alBajar={() => ponerYCerrar(i, (d) => reordenarEjercicio(d, pos, pos + 1))}
                        alQuitar={() => ponerYCerrar(i, (d) => sacarEjercicio(d, pos))}
                      />
                    );
                  })}
                </ul>
              )}
              <button
                id={idCampo.anadir(i)}
                type="button"
                className="primario"
                aria-invalid={errorVacio !== undefined}
                aria-describedby={errorVacio === undefined ? undefined : `${idCampo.anadir(i)}-error`}
                onClick={() => abrirPanel(i)}
              >
                Añadir ejercicios
              </button>
              {errorVacio !== undefined && (
                <p id={`${idCampo.anadir(i)}-error`} role="alert" className="creador-error">
                  <strong>{errorVacio.motivo}</strong>
                </p>
              )}
              {duracion.aviso && (
                <p role="status">
                  Este día dura {duracion.texto}: pasa de los {perfil.minutosPorSesion} min de tu perfil. Podés
                  guardarlo igual.
                </p>
              )}
            </section>
          );
        })}

        {dias.length > 0 && (
          <div className="creador-dias-extra">
            <button
              type="button"
              aria-describedby={lleno ? "motivo-descanso" : undefined}
              disabled={lleno}
              onClick={() => aplicar(agregarDia(diasRef.current))}
            >
              Agregar un día
            </button>
            {lleno && (
              <p id="motivo-descanso" role="status">
                Hace falta al menos 1 día de descanso: 6 días es el máximo.
              </p>
            )}
          </div>
        )}

        {dePanel === undefined && avisoDesbloqueo}
        {faltantes.length > 0 && (
          <section aria-label="Patrones que faltan">
            {faltantes.map((f) => (
              <p key={f.patron} role="status">
                <IconoAtencion className="icono-atencion" /> <strong>A tu semana le falta {f.patron}.</strong>{" "}
                {f.sugerencias.length > 0 &&
                  `Podés sumar: ${f.sugerencias.map((id) => nombre(id, propios)).join(", ")}.`}
              </p>
            ))}
          </section>
        )}
        {sinSeries.length > 0 && (
          <p role="status">
            <IconoAtencion className="icono-atencion" />{" "}
            <strong>Sin ejercicios en la semana: {sinSeries.join(", ").toLowerCase()}.</strong>
          </p>
        )}
      </div>

      {dePanel !== undefined && panelDia !== null && (
        <PanelEjercicios
          key={panelDia}
          nombreDia={dePanel.nombre}
          gruposIniciales={gruposSugeridosDelDia(dePanel.nombre, division) ?? []}
          propios={propios}
          perfil={perfilLugar}
          confirmaciones={confirmaciones}
          bloqueados={bloqueados}
          alAnadir={(id) => anadir(panelDia, id)}
          idsDelDia={dePanel.ejercicios.map((x) => x.ejercicioId)}
          alQuitar={(id) => {
            const pos = dePanel.ejercicios.findIndex((x) => x.ejercicioId === id);
            if (pos >= 0) ponerYCerrar(panelDia, (d) => sacarEjercicio(d, pos));
          }}
          alCerrar={cerrarPanel}
          avisos={
            <>
              {avisoDesbloqueo}
              {erroresDeAnadir}
            </>
          }
        />
      )}

      <section className="creador-resumen" aria-label="Resumen de la rutina">
        <p className="creador-resumen-texto">
          {plural(resumen.dias, "día", "días")} · {plural(resumen.ejercicios, "ejercicio", "ejercicios")} ·{" "}
          {plural(resumen.grupos, "grupo", "grupos")}
        </p>
        {dePanel === undefined && erroresDeAnadir}
        <button className="primario" type="button" disabled={guardando} onClick={() => void guardar()}>
          Guardar rutina
        </button>
      </section>
    </main>
  );
}
