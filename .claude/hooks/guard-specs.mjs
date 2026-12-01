#!/usr/bin/env node
// PreToolUse (Edit|Write|NotebookEdit) del agente implementer: no toca specs/ ni .claude/ ni CLAUDE.md.
// Es la "meta con límite" de la Fase 5 (skill loop-implementacion §2). Si la TASK necesita un cambio
// de spec, el Implementer frena y se lo avisa al orquestador (regla SDD 1).
// Va solo en el frontmatter de .claude/agents/implementer.md: el orquestador sí edita specs/.
import { readFileSync } from "node:fs";
import path from "node:path";

function leerEntrada() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return null;
  }
}

const data = leerEntrada();
const entrada = data?.tool_input ?? {};
let archivo = entrada.file_path ?? entrada.notebook_path;
if (!archivo) process.exit(0);

const cwd = data?.cwd ?? process.cwd();
if (!path.isAbsolute(archivo)) archivo = path.join(cwd, archivo);
const raiz = process.env.CLAUDE_PROJECT_DIR ?? cwd;
const rel = path.relative(path.resolve(raiz), path.resolve(archivo)).split(path.sep).join("/");

const prohibido =
  rel === "specs" || rel.startsWith("specs/") || rel === ".claude" || rel.startsWith(".claude/") || rel === "CLAUDE.md";

if (prohibido) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          `El Implementer no cambia specs/, .claude/ ni CLAUDE.md (${rel}). Si la TASK necesita un cambio ` +
          "de spec o de configuración, frená y avisale al orquestador en tu informe (regla SDD 1, loop-implementacion §2).",
      },
    }),
  );
}
process.exit(0);
