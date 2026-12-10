// REQ-F4-36 · TST-F4-135 · TST-F4-136 · TST-F4-137 · TST-F4-138 · TASK-F4-30 · TASK-D4-60
// REQ-F4-35 · TST-F4-126 · TST-F4-127 · TST-F4-128 · REQ-F4-34 · TST-F4-120 · TST-F4-121 · TST-F4-122 · TST-F4-123 · TST-F4-124 · TST-F4-125 · TASK-F4-27 · REQ-F4-20 · TST-F4-056 · TASK-F4-21 · TASK-D1-05 · REQ-F4-33 · TST-F4-115 · TST-F4-116 · TST-F4-117 · TST-F4-118 · TST-F4-119 · TASK-F4-26
// REQ-F4-03 · REQ-F4-06 · REQ-F4-07 · REQ-F4-09 · REQ-F4-12 · REQ-F4-20 · REQ-F4-21 · REQ-F4-22 · REQ-F4-23 · TST-F4-005 · TST-F4-006 · TST-F4-007 · TST-F4-012 · TST-F4-013 · TST-F4-014 · TST-F4-021 · TST-F4-022 · TST-F4-030 · TST-F4-056 · TST-F4-057 · TST-F4-058 · TST-F4-059 · TST-F4-060 · TST-F4-061 · TST-F4-062 · TST-F4-063 · TST-F4-064 · TST-F4-065 · TST-F4-066 · TST-F4-068 · TASK-F4-03 · TASK-F5-08 · TASK-F4-10 · TASK-F4-11 · REQ-F2-03 · TST-F2-028 · TST-F2-029 · TASK-F2-05 · REQ-F4-27 · TST-F4-093 · TST-F4-095 · TST-F4-096 · TASK-F4-17
// Creador de rutinas (DES-F4-05, DES-F4-07): empezar desde una división o personalizada, días con nombre y grupos musculares,
// panel para añadir ejercicios sin salir y resumen fijo con "Guardar rutina". La UI muestra y pide; las reglas están en
// `domain/creadorRutina.ts` y `domain/rutinaPropia.ts`. No pregunta los días de la semana: una rutina nueva usa los propuestos.
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { BIBLIOTECA, ejercicioPorId, nombreDe } from "../../catalogo/biblioteca";
import { HUECOS, type IdHueco } from "../../catalogo/plantillas";
import {
  agregarDia,
  bajarDia,
  cambiarDivision,
  DIVISIONES,
  type Division,
  diasDeDivision,
  duplicarDia,
  EJERCICIO_PROPIO,
  ejerciciosQueSePierden,
  erroresDelCreador,
  fueraDeLugar,
  gruposDelDia,
  gruposSugeridosDelDia,
  idCampo,
  type LugarRutina,
  lugarInicial,
  MAX_DIAS,
  MAX_NOMBRE_DIA,
  paraAnadir,
  perfilConLugar,
  quitarDia,
  resumenDeRutina,
  subirDia,
  textoLugar,
} from "../../domain/creadorRutina";
import { gruposDeId, parteDelCuerpo } from "../../domain/gruposMusculares";
import { diasValidos } from "../../domain/plan";
import { EQUIPOS_EN_CASA, MENSAJE_ERROR_GUARDAR } from "../../domain/puedeEntrenar";
import { NOMBRE_RUTINA_AL_AZAR, rutinaAlAzar } from "../../domain/rutinaAlAzar";
import {
  agregarEjercicio,
  avisoDuracion,
  cambiarEjercicio,
  type DiaRutina,
  marcasDeRutina,
  modoDe,
  NOMBRE_RUTINA_MAX,
  type PerfilRutina,
  patronesFaltantes,
  reemplazarControlado,
  reordenarEjercicio,
  sacarEjercicio,
  validarEjercicioDeRutina,
} from "../../domain/rutinaPropia";
import type { Confirmacion, EjercicioDeRutina, EjercicioPropio } from "../../domain/tipos";
import { IconoAtencion, IconoChevronAbajo, IconoFlechaAbajo, IconoFlechaArriba, IconoTacho } from "../../ui/Iconos";
import { MarcaNivel } from "../../ui/MarcaNivel";
import { Ventana } from "../../ui/Ventana";
import { propioComoFicha } from "../biblioteca/buscar";
import { ErrorEmpezar } from "./errorEmpezar";
import { ImagenEjercicio } from "./ImagenEjercicio";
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
  /** Al guardar queda como plan activo (rutina nueva o la activa). `false`: otra rutina editada, el plan no cambia (REQ-F4-23). */
  activaAlGuardar?: boolean;
  /**
   * Respuesta con la que arranca "¿Querés sumar un refuerzo de postura?" (REQ-F4-36): la calcula quien monta el creador (la
   * guardada en la última versión o, sin ella, la regla anterior). Sin el dato, "No" `[SUPUESTO: lo más conservador]`.
   */
  refuerzoInicial?: boolean;
  /** `refuerzoPostura`: la respuesta que se ve al guardar, también si no se tocó (REQ-F4-36). */
  alGuardar: (r: { nombre: string; dias: DiaRutina[]; refuerzoPostura: boolean }) => void | Promise<void>;
  /** La persona confirmó desbloquear un ejercicio bloqueado por dolor para sumarlo (REQ-F6-05). */
  alDesbloquear: (ejercicioId: string) => void | Promise<void>;
  /** Con la rutina ya guardada y sin ser el plan activo, la opción de empezarla (REQ-F4-23). */
  alEmpezar?: () => void | Promise<void>;
  /** Tiradas de 0 inclusive a 1 exclusive para "Armar al azar"; por defecto `Math.random` (los tests pasan una fija). */
  azar?: () => number;
};

export const TEXTO_AL_AZAR =
  "Se arma con tus días, tu nivel, tu equipo y tus zonas declaradas. Podés cambiar lo que quieras antes de guardar.";

const OPCIONES = BIBLIOTECA.filter((e) => e.tipo === "fuerza").sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
const nombre = (id: string, propios: readonly EjercicioPropio[]) => nombreDe(id, propios) ?? id;

/** D76: la marca de nivel de una alternativa de la biblioteca; un ejercicio propio no tiene nivel y va sin marca. */
function MarcaDeAlternativa({ id, experiencia }: { id: string; experiencia: string }) {
  const ficha = ejercicioPorId(id);
  if (ficha === undefined) return null;
  return (
    <>
      {" "}
      <MarcaNivel experiencia={experiencia} nivel={ficha.nivel} />
    </>
  );
}
const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

type Pendiente = { dia: number; ejercicioId: string; pos: number | null };

export function RutinaPropia({
  perfil,
  bloqueados,
  confirmaciones,
  propios = [],
  inicial,
  activaAlGuardar = true,
  refuerzoInicial = false,
  alGuardar,
  alDesbloquear,
  alEmpezar,
  azar = Math.random,
}: Props) {
  const creando = inicial === undefined;
  // Lugar y equipo de esta rutina (REQ-F4-33): arrancan con el perfil, valen mientras se arma y no se guardan.
  // La nota "Arranca con lo que dice tu perfil" se va al tocar "Gimnasio" o "Casa" y no vuelve (REQ-F4-33).
  const [lugarTocado, setLugarTocado] = useState(false);
  const [lugar, setLugar] = useState<LugarRutina>(() => lugarInicial(perfil).lugar);
  const [equipo, setEquipo] = useState<string[]>(() => lugarInicial(perfil).equipo);
  const perfilLugar = perfilConLugar(perfil, lugar, equipo);
  const alternarEquipo = (e: string) =>
    setEquipo((actual) => (actual.includes(e) ? actual.filter((x) => x !== e) : [...actual, e]));
  // Refuerzo de postura (REQ-F4-36): siempre una de las dos respuestas marcada; "Armar al azar" y la división no la tocan.
  const [refuerzo, setRefuerzo] = useState(refuerzoInicial);
  const [nombreRutina, setNombreRutina] = useState(inicial?.nombre ?? "");
  const [dias, setDiasEstado] = useState<DiaRutina[]>(inicial?.dias ?? []);
  const diasRef = useRef(dias);
  const [division, setDivision] = useState<Division | null>(null);
  const [cambioDivision, setCambioDivision] = useState<{ destino: Division; perdidos: number } | null>(null);
  /** Aviso de "Armar al azar" con ejercicios cargados: cuántos se reemplazan (REQ-F4-27). */
  const [reemplazoAlAzar, setReemplazoAlAzar] = useState<number | null>(null);
  const [armadaAlAzar, setArmadaAlAzar] = useState<{
    dias: number;
    vacios: number;
    faltan: string[];
    vez: number;
  } | null>(null);
  const vecesAlAzar = useRef(0);
  const [quitando, setQuitando] = useState<number | null>(null);
  const [panelDia, setPanelDia] = useState<number | null>(null);
  // Ilustraciones abiertas en los días, por "día:posición". Empiezan cerradas; mover o quitar cierra las del día (REQ-F4-34).
  const [abiertas, setAbiertas] = useState<readonly string[]>([]);
  // Días con la lista de ejercicios plegada, por posición (REQ-F4-35). Arrancan plegados los de una rutina que se edita.
  const [plegados, setPlegados] = useState<readonly number[]>(() =>
    (inicial?.dias ?? []).flatMap((d, i) => (d.ejercicios.length > 0 ? [i] : [])),
  );
  const [pendiente, setPendiente] = useState<Pendiente | null>(null);
  const [desbloqueados, setDesbloqueados] = useState<readonly string[]>([]);
  const [intentado, setIntentado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);
  const [falloEmpezar, setFalloEmpezar] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);
  const [empezada, setEmpezada] = useState(false);
  const [foco, setFoco] = useState<{ id: string; n: number } | null>(null);
  const volverA = useRef<number | null>(null);

  useEffect(() => {
    if (foco !== null) document.getElementById(foco.id)?.focus();
  }, [foco]);

  const aplicar = (nuevos: DiaRutina[]) => {
    diasRef.current = nuevos;
    setDiasEstado(nuevos);
    setGuardada(false);
    setError(null);
    // Cualquier cambio de los días deja viejos los avisos de cambio de división y de rutina al azar: se vuelven a pedir
    // y a contar.
    setCambioDivision(null);
    setReemplazoAlAzar(null);
    setArmadaAlAzar(null);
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

  // --- división (REQ-F4-20) ---
  function elegirDivision(destino: Division) {
    if (division?.id === destino.id) return;
    const perdidos = ejerciciosQueSePierden(diasRef.current, destino);
    setReemplazoAlAzar(null);
    if (perdidos > 0) return setCambioDivision({ destino, perdidos });
    aplicarDivision(destino);
  }
  /** La cuenta del aviso se rehace al confirmar: si cambió, se actualiza el aviso y no se aplica nada. */
  function confirmarDivision(aviso: { destino: Division; perdidos: number }) {
    const perdidos = ejerciciosQueSePierden(diasRef.current, aviso.destino);
    if (perdidos !== aviso.perdidos) return setCambioDivision({ destino: aviso.destino, perdidos });
    aplicarDivision(aviso.destino);
  }
  function aplicarDivision(destino: Division) {
    cerrarImagenes();
    const nuevos = diasRef.current.length === 0 ? diasDeDivision(destino) : cambiarDivision(diasRef.current, destino);
    aplicar(nuevos);
    setPlegados((p) => p.filter((x) => x < nuevos.length));
    setDivision(destino);
    setCambioDivision(null);
    setPanelDia(null);
    if (nombreRutina.trim() === "" && destino.id !== "en-blanco") setNombreRutina(destino.nombre);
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
    if (nombreRutina.trim() === "") setNombreRutina(NOMBRE_RUTINA_AL_AZAR);
    vecesAlAzar.current += 1;
    setArmadaAlAzar({
      dias: r.dias.length,
      vacios: r.dias.filter((d) => d.ejercicios.length === 0).length,
      // Lugares obligatorios que quedaron sin ejercicio en un día que sí tiene otros (REQ-F4-06, por día).
      faltan: r.dias.flatMap((d, i) =>
        d.ejercicios.length === 0
          ? []
          : (r.omitidos[i] ?? []).map((h) => `${d.nombre}: ${HUECOS[h as IdHueco]?.nombre ?? h}`),
      ),
      vez: vecesAlAzar.current,
    });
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
    const r = agregarEjercicio(actual, ejercicioId, vigentes);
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
    const r = reemplazarControlado(actual, pos, id, vigentes);
    if (r.ok) {
      desplegar(dia);
      return ponerYCerrar(dia, () => r.dia);
    }
    if (r.requiereDesbloqueo) return setPendiente({ dia, ejercicioId: id, pos });
    setError(r.motivo);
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
            ? agregarEjercicio(actual, pendiente.ejercicioId, bloqueados, true)
            : reemplazarControlado(actual, pendiente.pos, pendiente.ejercicioId, bloqueados, true);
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
    const faltas = erroresDelCreador(nombreRutina, diasRef.current, modos);
    const primero = faltas[0];
    // Un error en un ejercicio de un día plegado: el día se despliega antes de llevar el foco al campo (REQ-F4-35).
    desplegar(...faltas.flatMap((f) => (f.campo === "ejercicio" ? [f.dia] : [])));
    if (primero !== undefined) return setFoco((f) => ({ id: primero.id, n: (f?.n ?? 0) + 1 }));
    const rutinas = diasRef.current;
    const sigueBloqueado = rutinas.flatMap((d) => d.ejercicios).find((e) => vigentes.includes(e.ejercicioId));
    if (sigueBloqueado !== undefined)
      return setError(
        `${nombre(sigueBloqueado.ejercicioId, propios)} está bloqueado por dolor: cambialo o quitalo para guardar la rutina.`,
      );
    setGuardando(true);
    try {
      await alGuardar({ nombre: nombreRutina.trim(), dias: rutinas, refuerzoPostura: refuerzo });
      setGuardada(true);
    } catch {
      setFallo(true);
    } finally {
      setGuardando(false);
    }
  }
  async function empezar() {
    if (alEmpezar === undefined || guardando) return;
    setGuardando(true);
    setFallo(false);
    setFalloEmpezar(null);
    try {
      await alEmpezar();
      setEmpezada(true);
    } catch (error) {
      if (error instanceof ErrorEmpezar) setFalloEmpezar(error.texto);
      else setFallo(true);
    } finally {
      setGuardando(false);
    }
  }

  if (guardada) {
    const activa = activaAlGuardar || empezada;
    return (
      <Ventana idTitulo="titulo-rutina-guardada">
        <div className="creador creador-confirmacion">
          <h1 id="titulo-rutina-guardada">Rutina guardada</h1>
          <p role="status">
            {activa
              ? "Listo: es tu plan activo desde la próxima sesión."
              : "Listo: se guardó. Tu plan activo no cambió."}
          </p>
          {fallo && (
            <p role="alert">
              <strong>{MENSAJE_ERROR_GUARDAR}</strong>
            </p>
          )}
          {falloEmpezar !== null && (
            <p role="alert">
              <strong>{falloEmpezar}</strong>
            </p>
          )}
          {/* DES-D4-43: las acciones van en una fila a la derecha, como en "Todavía no": el principal queda en el extremo. */}
          <p className="creador-confirmacion-acciones ventana-acciones-derecha">
            <Link href="/plan/rutinas" className="boton-enlace">
              Volver a Mis rutinas
            </Link>
            {!activa && alEmpezar !== undefined ? (
              <>
                <Link href="/" className="boton-enlace">
                  Ir a mi plan
                </Link>
                <button type="button" className="primario" disabled={guardando} onClick={() => void empezar()}>
                  Empezar esta rutina
                </button>
              </>
            ) : (
              <Link href="/" className="boton-enlace primario">
                Ir a mi plan
              </Link>
            )}
          </p>
        </div>
      </Ventana>
    );
  }

  const rutinas = dias;
  const marcas = marcasDeRutina(rutinas, perfilLugar, confirmaciones, bloqueados, propios);
  const faltantes = rutinas.some((d) => d.ejercicios.length > 0)
    ? patronesFaltantes(rutinas, perfilLugar, bloqueados)
    : [];
  const fuera = fueraDeLugar(rutinas, perfilLugar);
  const resumen = resumenDeRutina(rutinas);
  const cambio = (dia: number, pos: number, k: keyof Omit<EjercicioDeRutina, "ejercicioId">, valor: string) =>
    poner(dia, (d) => cambiarEjercicio(d, pos, { [k]: valor === "" ? 0 : Number(valor) }));
  const dePanel = panelDia === null ? undefined : rutinas[panelDia];
  const avisoDesbloqueo =
    pendiente === null ? null : (
      <div role="alertdialog" aria-label="Desbloquear el ejercicio" className="creador-aviso">
        <p>
          {nombre(pendiente.ejercicioId, propios)} está bloqueado por dolor. Si lo desbloqueás, arranca con 30 % menos
          de carga y topes estrictos por 14 días. ¿Querés sumarlo?
        </p>
        <button type="button" className="primario" onClick={() => void confirmarDesbloqueo()}>
          Desbloquear y sumar
        </button>{" "}
        <button type="button" onClick={() => setPendiente(null)}>
          Cancelar
        </button>
      </div>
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

  return (
    <main className={`creador${dePanel === undefined ? "" : " creador--con-panel"}`}>
      <div className="creador-contenido">
        <h1>{creando ? "Nueva rutina" : "Editar rutina"}</h1>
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
              setGuardada(false);
            }}
          />
        </label>
        {errorNombre !== undefined && (
          <p id="error-nombre" role="alert" className="creador-error">
            <strong>{errorNombre.motivo}</strong>
          </p>
        )}

        <fieldset className="creador-divisiones creador-lugar">
          <legend>¿Dónde vas a hacer esta rutina?</legend>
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
                }}
              >
                <span>{texto}</span>
              </button>
            ))}
          </div>
          {lugar === "casa" && (
            <fieldset className="creador-grupos creador-equipo">
              <legend>Equipo en casa</legend>
              {EQUIPOS_EN_CASA.map((e) => (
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
        </fieldset>
        <fieldset className="creador-divisiones creador-lugar creador-refuerzo">
          <legend>¿Querés sumar un refuerzo de postura?</legend>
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
                  setGuardada(false);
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
        </fieldset>

        {creando && (
          <fieldset className="creador-divisiones">
            <legend>¿Cómo querés empezar?</legend>
            <div className="creador-divisiones-opciones">
              {DIVISIONES.map((d) => (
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
          </fieldset>
        )}
        {reemplazoAlAzar !== null && (
          <div role="alertdialog" aria-label="Reemplazar la rutina" className="creador-aviso">
            <p>
              {reemplazoAlAzar === 1 ? "Se reemplaza" : "Se reemplazan"}{" "}
              {plural(reemplazoAlAzar, "ejercicio", "ejercicios")} de la rutina que estás armando.
            </p>
            <button type="button" className="primario" onClick={() => confirmarAlAzar(reemplazoAlAzar)}>
              Reemplazar y armar
            </button>{" "}
            <button type="button" onClick={() => setReemplazoAlAzar(null)}>
              Cancelar
            </button>
          </div>
        )}
        {armadaAlAzar !== null && (
          // La `key` cambia en cada armado: el lector de pantalla vuelve a anunciarlo aunque el texto sea el mismo.
          <div role="status" key={armadaAlAzar.vez}>
            <p>
              Rutina al azar armada: {plural(armadaAlAzar.dias, "día", "días")}.
              {armadaAlAzar.vacios > 0 &&
                ` ${armadaAlAzar.vacios === 1 ? "1 quedó" : `${armadaAlAzar.vacios} quedaron`} sin ejercicios posibles con tu equipo, tu nivel, tus zonas declaradas y tus bloqueos: ${armadaAlAzar.vacios === 1 ? "sumale uno o quitalo" : "sumales uno o quitalos"} antes de guardar.`}
            </p>
            {armadaAlAzar.faltan.length > 0 && (
              <>
                <p>No hay un ejercicio posible para:</p>
                <ul>
                  {armadaAlAzar.faltan.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
        {cambioDivision !== null && (
          <div role="alertdialog" aria-label="Cambiar de división" className="creador-aviso">
            <p>
              Con {cambioDivision.destino.nombre} se pierden{" "}
              {plural(cambioDivision.perdidos, "ejercicio", "ejercicios")} de los días que sobran. Los demás días
              conservan sus ejercicios. ¿Querés cambiar de división?
            </p>
            <button type="button" className="primario" onClick={() => confirmarDivision(cambioDivision)}>
              Cambiar de división
            </button>{" "}
            <button type="button" onClick={() => setCambioDivision(null)}>
              Cancelar
            </button>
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
          const duracion = avisoDuracion(rutina, perfil.minutosPorSesion);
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
                    onChange={(ev) => poner(i, (d) => ({ ...d, nombre: ev.target.value }))}
                  />
                </label>
              </div>
              {errorNombreDia !== undefined && (
                <p role="alert" className="creador-error">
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
                <div role="alertdialog" aria-label="Quitar el día" className="creador-aviso">
                  <p>
                    {rutina.nombre} tiene {plural(rutina.ejercicios.length, "ejercicio", "ejercicios")}. Si lo quitás,
                    se pierden. ¿Querés quitarlo?
                  </p>
                  <button type="button" className="peligro" onClick={() => confirmarQuitar(i)}>
                    Quitar el día
                  </button>{" "}
                  <button type="button" onClick={() => setQuitando(null)}>
                    Cancelar
                  </button>
                </div>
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
                    const v = validarEjercicioDeRutina(e, modos(e.ejercicioId));
                    const marca = marcas.find((m) => m.ejercicioId === e.ejercicioId);
                    const g = gruposDeId(e.ejercicioId);
                    const ficha = BIBLIOTECA.find((b) => b.id === e.ejercicioId);
                    const parte = ficha === undefined ? null : parteDelCuerpo(ficha);
                    const nom = nombre(e.ejercicioId, propios);
                    return (
                      // La posición identifica la fila: el mismo ejercicio puede repetirse en un día.
                      // biome-ignore lint/suspicious/noArrayIndexKey: filas editables ordenadas por posición
                      <li key={pos} className="creador-ejercicio">
                        <ImagenEjercicio
                          id={e.ejercicioId}
                          nombre={nom}
                          abierta={abiertas.includes(`${i}:${pos}`)}
                          alAlternar={() => alternarImagen(`${i}:${pos}`)}
                          lateral={
                            <span className="creador-ejercicio-grupo">
                              {parte !== null
                                ? `${ficha?.tipo === "postura" ? "Postura" : "Movilidad"} · ${parte}`
                                : g === null
                                  ? EJERCICIO_PROPIO
                                  : g.principal}
                            </span>
                          }
                        />
                        <details className="creador-cambiar">
                          <summary className="desplegable">Cambiar ejercicio</summary>
                          <label>
                            Ejercicio{" "}
                            <select value={e.ejercicioId} onChange={(ev) => reemplazar(i, pos, ev.target.value)}>
                              {!opcionesDelLugar.some((o) => o.id === e.ejercicioId) && (
                                <option value={e.ejercicioId}>{nom}</option>
                              )}
                              {opcionesDelLugar.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {o.nombre}
                                </option>
                              ))}
                            </select>
                          </label>
                        </details>
                        {fuera.includes(e.ejercicioId) && (
                          <p className="creador-nota creador-fuera-de-lugar">
                            <IconoAtencion className="icono-atencion" /> No se puede hacer {textoLugar(lugar, equipo)}.
                          </p>
                        )}
                        {marca !== undefined && (
                          <p role="note">
                            <strong>Carga alta para {marca.zonas.join(", ")}.</strong>{" "}
                            {marca.alternativa === null ? (
                              "No hay una alternativa disponible."
                            ) : (
                              <>
                                {`Alternativa sugerida: ${nombre(marca.alternativa, propios)}.`}
                                <MarcaDeAlternativa id={marca.alternativa} experiencia={perfil.experiencia} />
                              </>
                            )}
                          </p>
                        )}
                        <div className="creador-valores">
                          {(
                            [
                              ["series", "Series"],
                              ["repsMin", modos(e.ejercicioId) === "segundos" ? "Segundos mín." : "Reps mín."],
                              ["repsMax", modos(e.ejercicioId) === "segundos" ? "Segundos máx." : "Reps máx."],
                              ["descansoSeg", "Descanso (s)"],
                            ] as const
                          ).map(([k, etiqueta]) => (
                            <label key={k}>
                              {etiqueta}
                              <input
                                className="campo-ancho"
                                id={k === "series" ? idCampo.ejercicio(i, pos) : undefined}
                                type="number"
                                inputMode="numeric"
                                aria-invalid={!v.ok}
                                value={e[k]}
                                onChange={(ev) => cambio(i, pos, k, ev.target.value)}
                              />
                            </label>
                          ))}
                        </div>
                        {!v.ok && (
                          <p role="alert" className="creador-error">
                            <strong>{v.motivo}</strong>
                          </p>
                        )}
                        <div className="creador-ejercicio-acciones">
                          <button
                            type="button"
                            className="creador-icono"
                            aria-label={`Subir ${nom}`}
                            disabled={pos === 0}
                            onClick={() => ponerYCerrar(i, (d) => reordenarEjercicio(d, pos, pos - 1))}
                          >
                            <IconoFlechaArriba />
                          </button>
                          <button
                            type="button"
                            className="creador-icono"
                            aria-label={`Bajar ${nom}`}
                            disabled={pos === rutina.ejercicios.length - 1}
                            onClick={() => ponerYCerrar(i, (d) => reordenarEjercicio(d, pos, pos + 1))}
                          >
                            <IconoFlechaAbajo />
                          </button>
                          <button
                            type="button"
                            className="peligro creador-icono"
                            aria-label={`Quitar ${nom}`}
                            onClick={() => ponerYCerrar(i, (d) => sacarEjercicio(d, pos))}
                          >
                            <IconoTacho />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <button
                id={idCampo.anadir(i)}
                type="button"
                className="primario"
                aria-invalid={errorVacio !== undefined}
                onClick={() => abrirPanel(i)}
              >
                Añadir ejercicios
              </button>
              {errorVacio !== undefined && (
                <p role="alert" className="creador-error">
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
