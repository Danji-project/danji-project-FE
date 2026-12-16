// PreToolUse(Edit|Write|Bash|PowerShell) 훅: 기능 작업은 반드시 기능 브랜치에서 하게 한다.
// - Edit/Write : main·master·develop(또는 detached HEAD)에서 프로젝트 파일 수정 차단
//                (.claude/, CLAUDE.md, .mcp.json 같은 하네스 설정은 예외)
// - Bash/PowerShell :
//     · 보호 브랜치에서 git commit / merge / push 차단, 보호 브랜치로의 push 차단
//     · 새 브랜치 이름이 <이슈번호>-<type>-<작성자>-<작업명> 형식이 아니면 차단
// 막을 때는 exit 2 + stderr 메시지로 Claude에게 이유와 해결 방법을 알려준다.
import { isAbsolute, relative } from "node:path";
import {
  BRANCH_NAME_PATTERN,
  PROTECTED_BRANCHES,
  currentBranch,
  howToBranch,
  projectDir,
  readHookInput,
} from "./git-branch.mjs";

const block = (message) => {
  console.error(message);
  process.exit(2);
};

const input = await readHookInput();
if (!input) process.exit(0);

const branch = currentBranch();
if (branch === null) process.exit(0); // git 저장소가 아님

const onProtected = PROTECTED_BRANCHES.includes(branch);
const tool = input.tool_name;

// ---------- 파일 수정 ----------
if (tool === "Edit" || tool === "Write") {
  if (!onProtected) process.exit(0);

  const filePath = input.tool_input?.file_path ?? "";
  const rel = relative(projectDir, filePath).replaceAll("\\", "/");

  // 프로젝트 밖(메모리 등)과 하네스 설정 파일은 브랜치와 무관
  const outsideProject = rel.startsWith("..") || isAbsolute(rel);
  const harnessFile =
    rel.startsWith(".claude/") || rel === "CLAUDE.md" || rel === ".mcp.json";
  if (outsideProject || harnessFile) process.exit(0);

  block(`현재 '${branch}' 브랜치라서 ${rel} 수정을 막았습니다.\n${howToBranch}`);
}

// ---------- git 명령 ----------
if (tool === "Bash" || tool === "PowerShell") {
  const command = input.tool_input?.command ?? "";

  // 다른 저장소를 대상으로 한 git -C 명령은 검사하지 않음
  const gitCommands = [...command.matchAll(/\bgit\s+(?!-C\b)([^;&|\n]*)/g)].map(
    (m) => m[1].trim()
  );

  for (const args of gitCommands) {
    const [sub, ...rest] = args.split(/\s+/);

    // 새 브랜치 이름 검사
    let newBranch = null;
    if ((sub === "checkout" || sub === "switch") && /^(-[bBcC]|--create|--force-create)$/.test(rest[0] ?? "")) {
      newBranch = rest[1];
    } else if (sub === "branch" && rest[0] && !rest[0].startsWith("-")) {
      newBranch = rest[0];
    }
    if (newBranch) {
      newBranch = newBranch.replace(/^["']|["']$/g, "");
      if (!PROTECTED_BRANCHES.includes(newBranch) && !BRANCH_NAME_PATTERN.test(newBranch)) {
        block(`브랜치 이름 '${newBranch}'이(가) 규칙에 맞지 않습니다.\n${howToBranch}`);
      }
    }

    // 보호 브랜치에서 커밋·병합·푸시 금지
    if (onProtected && ["commit", "merge", "push"].includes(sub)) {
      block(`현재 '${branch}' 브랜치에서는 git ${sub}을(를) 하지 않습니다. 기능 브랜치에서 커밋하고 PR로 병합하세요.\n${howToBranch}`);
    }

    // 어느 브랜치에서든 보호 브랜치로 직접 push 금지
    if (sub === "push" && rest.some((a) => /^(\S+:)?(main|master|develop)$/.test(a))) {
      block("main·develop으로 직접 push하지 않습니다. 기능 브랜치를 push하고 PR을 만드세요.");
    }
  }
}

process.exit(0);
