// REQ-F1-21 · TST-F1-086 · TST-F1-087 · TST-F1-088 · TASK-D4-56 · DES-D4-39
import { Component, type ReactNode } from "react";
import { AlgoFallo } from "./AlgoFallo";

type Props = {
  children: ReactNode;
  /** Cuando cambia (la dirección actual), el límite vuelve a mostrar a sus hijos. */
  claveDeReinicio?: string;
  /** Dentro del armazón (con la barra de pestañas): suma "Ir al plan". */
  conBarra?: boolean;
  alRecargar?: (() => void) | undefined;
};
type Estado = { error: unknown; hayError: boolean };

/** Límite de error: un fallo al mostrar una pantalla (o un trozo que no cargó) muestra "Algo falló" y no la pantalla en blanco.
 *  No envía nada, no toca la base y no reintenta solo. */
export class LimiteDeError extends Component<Props, Estado> {
  override state: Estado = { error: null, hayError: false };

  static getDerivedStateFromError(error: unknown): Estado {
    return { error, hayError: true };
  }

  override componentDidCatch(): void {
    // React ya deja el error en la consola del navegador; acá no se envía ni se guarda nada (P2).
  }

  override componentDidUpdate(anterior: Props): void {
    if (this.state.hayError && anterior.claveDeReinicio !== this.props.claveDeReinicio) {
      this.setState({ error: null, hayError: false });
    }
  }

  override render() {
    if (this.state.hayError) {
      return (
        <AlgoFallo
          error={this.state.error}
          conBarra={this.props.conBarra ?? false}
          alRecargar={this.props.alRecargar}
        />
      );
    }
    return this.props.children;
  }
}
