// The agent loop.
// Flow: Claude gets the case -> calls tools -> we run them and send the
// results back -> repeat until Claude is done or the limit is reached.
//
// Run:  npm run pruefen -- fall-001
// Needs ANTHROPIC_API_KEY and ANTHROPIC_MODEL in .env (costs money).

import Anthropic from "@anthropic-ai/sdk";
import { MAX_TOOL_CALLS } from "./limits.ts";
import { fallLaden, toolAusfuehren, toolDefinitionen } from "./tools.ts";

// Load ANTHROPIC_API_KEY and ANTHROPIC_MODEL from .env (if present)
try {
  process.loadEnvFile();
} catch {
  // No .env file: fall back to the real environment variables
}

const MODEL = process.env.ANTHROPIC_MODEL;
if (!MODEL) {
  console.error("ANTHROPIC_MODEL fehlt. Bitte in .env eintragen (siehe .env.example).");
  process.exit(1);
}

const SYSTEM_PROMPT = `Du bist GarantieCheck, ein Assistent für die Vorprüfung von Kfz-Garantiefällen in einer Werkstatt.
Prüfe den Fall mit deinen Tools, bevor du etwas behauptest. Nutze alle Tools, die für den Fall relevant sind.
Du entscheidest nicht über die Garantie. Du findest nur Lücken und Widersprüche, damit der Mensch den Antrag vollständig einreichen kann.

Antworte am Ende auf Deutsch in genau diesem Aufbau:
## Ergebnis
Eine Zeile: "Bereit zur Einreichung" oder "Nicht vollständig".
## Lücken
Fehlende Angaben, je eine Zeile mit Regel-Nummer.
## Widersprüche
Angaben, die nicht zusammenpassen, je eine Zeile mit Begründung.
## Rückfragen an die Werkstatt
Konkrete Fragen, die der Mechaniker beantworten muss.`;

const fallId = process.argv[2] ?? "fall-001";
const fall = fallLaden(fallId);
const client = new Anthropic();

const messages: Anthropic.MessageParam[] = [
  {
    role: "user",
    content: `Bitte prüfe diesen Garantiefall:\n\n${JSON.stringify(fall, null, 2)}`,
  },
];

console.log(`\nPrüfe ${fallId} mit ${MODEL} ...\n`);

let toolCalls = 0;

while (true) {
  const antwort = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    // Once the limit is reached, Claude gets no more tools and must answer
    tools: toolCalls < MAX_TOOL_CALLS ? toolDefinitionen : undefined,
    messages,
  });

  if (antwort.stop_reason === "refusal") {
    console.log("Claude hat die Anfrage abgelehnt.");
    break;
  }

  // Put the full answer back into the history (not just the text!)
  messages.push({ role: "assistant", content: antwort.content });

  const toolAufrufe = antwort.content.filter(
    (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
  );

  // No more tool calls -> Claude is done, print the result
  if (toolAufrufe.length === 0) {
    for (const block of antwort.content) {
      if (block.type === "text") console.log(block.text);
    }
    break;
  }

  // Run the tools and return ALL results in ONE message
  const ergebnisse: Anthropic.ToolResultBlockParam[] = toolAufrufe.map((aufruf) => {
    toolCalls++;
    console.log(`  [${toolCalls}/${MAX_TOOL_CALLS}] Tool: ${aufruf.name} ${JSON.stringify(aufruf.input)}`);
    return {
      type: "tool_result",
      tool_use_id: aufruf.id,
      content: toolAusfuehren(aufruf.name, aufruf.input, fall),
    };
  });
  messages.push({ role: "user", content: ergebnisse });
}
