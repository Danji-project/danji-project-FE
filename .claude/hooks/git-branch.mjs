// 브랜치 훅에서 같이 쓰는 git 헬퍼
import { spawnSync } from "node:child_process";

export const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

// 직접 작업하면 안 되는 브랜치. detached HEAD("HEAD")도 브랜치를 만들고 작업한다
export const PROTECTED_BRANCHES = ["main", "master", "develop", "HEAD"];

// docs/CONVENTIONS.md: <이슈번호>-<type>-<작성자>-<작업명>  예) 60-feat-hana-mypageAddApart
export const BRANCH_NAME_PATTERN =
  /^\d+-(feat|fix|refactor|style|chore|docs)-[A-Za-z0-9]+-[A-Za-z0-9][A-Za-z0-9-]*$/;

const git = (...args) => {
  const result = spawnSync("git", args, { cwd: projectDir, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : null;
};

// git 저장소가 아니면 null
export const currentBranch = () => git("rev-parse", "--abbrev-ref", "HEAD");

export const changedFileCount = () => {
  const status = git("status", "--porcelain");
  return status ? status.split("\n").filter(Boolean).length : 0;
};

export const howToBranch = `기능마다 브랜치를 만들어 작업합니다 (docs/CONVENTIONS.md):
  git fetch origin
  git switch develop   # 로컬에 없으면: git switch -c develop origin/develop
  git switch -c <이슈번호>-<type>-<작성자>-<작업명>   # 예) 60-feat-hana-mypageAddApart
type: feat | fix | refactor | style | chore | docs
이슈 번호나 작성자를 모르면 추측하지 말고 사용자에게 물어보세요.
커밋 전 변경 사항은 새 브랜치로 그대로 따라갑니다.`;

export const readHookInput = async () => {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};
