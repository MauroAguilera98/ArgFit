// REQ-F9-07 · TST-F9-016 · TASK-D1-01
import { Route, Router, Switch } from "wouter";

// Pantalla de inicio vacía: el esqueleto de este lote no tiene features (TASK-D1-01).
function Inicio() {
  return (
    <main>
      <h1>ArgFit</h1>
    </main>
  );
}

function NoEncontrada() {
  return (
    <main>
      <h1>ArgFit</h1>
      <p>
        <a href="/">Volver al inicio</a>
      </p>
    </main>
  );
}

export function Rutas() {
  return (
    <Router>
      <Switch>
        <Route path="/" component={Inicio} />
        <Route component={NoEncontrada} />
      </Switch>
    </Router>
  );
}
