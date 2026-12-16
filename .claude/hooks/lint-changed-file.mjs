// PostToolUse(Edit|Write) 훅: 수정한 .ts/.tsx 파일에 ESLint를 돌린다.
// 오류가 있으면 exit 2 로 결과를 Claude에게 돌려줘 바로 고치게 한다.
// node_modules 가 없으면(설치 전) 조용히 건너뛴다.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

let filePath = "";
try {
  filePath = JSON.parse(raw)?.tool_input?.file_path ?? "";
} catch {
  process.exit(0);
}

if (!/\.(ts|tsx)$/.test(filePath) || !existsSync(filePath)) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const eslintBin = join(projectDir, "node_modules", "eslint", "bin", "eslint.js");
if (!existsSync(eslintBin)) process.exit(0);

const result = spawnSync(process.execPath, [eslintBin, filePath], {
  cwd: projectDir,
  encoding: "utf8",
});

if (result.status !== 0) {
  console.error(`ESLint 오류가 있습니다. 수정해 주세요.\n${result.stdout}${result.stderr}`);
  process.exit(2);
}

process.exit(0);
