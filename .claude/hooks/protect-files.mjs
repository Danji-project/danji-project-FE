// PreToolUse(Edit|Write) 훅: 직접 수정하면 안 되는 파일을 막는다.
// - .env, .env.*  : 비밀값이 들어가는 파일 (.env.example 템플릿은 제외)
// - yarn.lock, package-lock.json : 패키지 매니저가 생성하는 파일
// 막을 때는 exit 2 + stderr 메시지로 Claude에게 이유를 알려준다.
import { basename } from "node:path";

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

let filePath = "";
try {
  filePath = JSON.parse(raw)?.tool_input?.file_path ?? "";
} catch {
  process.exit(0);
}

const name = basename(filePath);

// .env.example 은 비밀값 없는 템플릿이라 수정 허용 (실제 값은 넣지 않는다)
if (name === ".env" || (name.startsWith(".env.") && name !== ".env.example")) {
  console.error(`${name}은(는) 직접 수정하지 않습니다. 필요한 환경 변수는 사용자에게 요청하세요.`);
  process.exit(2);
}

if (name === "yarn.lock" || name === "package-lock.json") {
  console.error(`${name}은(는) 직접 수정하지 않습니다. yarn add / yarn remove 로 갱신하세요.`);
  process.exit(2);
}

process.exit(0);
