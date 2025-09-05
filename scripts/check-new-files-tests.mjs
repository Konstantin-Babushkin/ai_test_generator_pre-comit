// scripts/check-new-files-tests.mjs
import { execSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const TEST_DIR = "tests/unit";

function getStagedAddedFiles() {
  const out = execSync("git diff --cached --name-status --diff-filter=A", {
    encoding: "utf8"
  })
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const files = [];
  for (const line of out) {
    const [status, ...rest] = line.split(/\s+/);
    const file = rest.join(" ");
    if (status === "A") files.push(file);
  }
  return files;
}

function expectedTestPath(srcPath) {
  const base = path.basename(srcPath).replace(/\.(jsx?|tsx?|vue|ts)$/, "");
  return path.join(TEST_DIR, `${base}.test.ts`);
}

function testExists(testPath) {
  return fs.existsSync(testPath);
}

async function main() {
  const added = getStagedAddedFiles().filter((f) => {
    const ext = path.extname(f);
    const isSourceExt = [".js", ".jsx", ".ts", ".tsx", ".vue"].includes(ext);
    const inTestDir = f.startsWith(`${TEST_DIR}/`) || f.includes(`/${TEST_DIR}/`);
    return isSourceExt && !inTestDir;
  });

  if (added.length === 0) process.exit(0);

  const missing = added
    .map((src) => ({ src, test: expectedTestPath(src) }))
    .filter(({ test }) => !testExists(test));

  if (missing.length === 0) process.exit(0);

  console.log(`Новые файлы без тестов (${missing.length}):`);
  missing.forEach((m, i) =>
    console.log(`${i + 1}. ${m.src}  ->  ожидаемый тест: ${m.test}`)
  );

  for (const { src } of missing) {
    console.log(`→ Генерация теста для: ${src}`);
    const res = spawnSync(`npm run gen:test -- "${src}"`, {
      shell: true,
      stdio: "inherit"
    });
    if (res.status !== 0) {
      console.error(`❌ Ошибка генерации теста для ${src}`);
      process.exit(res.status ?? 1);
    }
  }

  console.log("✅ Проверка завершена. Продолжаем коммит.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
