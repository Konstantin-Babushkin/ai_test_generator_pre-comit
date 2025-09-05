// scripts/gen-test-via-ai.mjs
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Usage: npm run gen:test -- <path-to-source-file> [--outdir tests/unit]");
  process.exit(1);
}

// parse args
let src = "";
let outDir = "tests/unit";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--outdir") {
    outDir = args[i + 1];
    i++;
  } else {
    src = args[i];
  }
}

if (!src) {
  console.error("Error: missing source file argument.");
  process.exit(1);
}

const base = path.basename(src).replace(/\.(jsx?|tsx?|vue|ts)$/, "");
const ext = src.endsWith(".vue") ? ".spec.ts" : ".test.ts";
const outPath = path.join(outDir, `${base}${ext}`);

fs.mkdirSync(outDir, { recursive: true });

// 3. Build prompt
const prompt = `
Ты — senior тест-инженер. Сгенерируй юнит-тесты.

КОД ДЛЯ АНАЛИЗА: ${src}

ТРЕБОВАНИЯ:
- Используй Vitest или Jest (автоопределение по проекту).
- Тесты должны покрывать публичные функции/компоненты.
- Следуй AAA (Arrange, Act, Assert).
- Пиши в одном готовом файле без пояснений.
- Ответ должен содержать ТОЛЬКО тест. Без комментариев или вопросов.
- Не пытайся использовать write_file
`;

console.log("→ Calling Gemini CLI to generate tests...");
let generated;
try {
  generated = execSync(`gemini -p ${JSON.stringify(prompt)}`, {
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024
  });
} catch (e) {
  console.error("Gemini CLI failed:", e.message);
  process.exit(1);
}

function stripMarkdownFences(text) {
  return text
    .replace(/^```[a-zA-Z0-9]*\s*\n/, "")
    .replace(/```[\s\n]*$/, "")
    .trim();
}

fs.writeFileSync(outPath, stripMarkdownFences(generated), "utf8");
console.log(`✅ Test saved to ${outPath}`);
