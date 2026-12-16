// UserPromptSubmit 훅: 요청마다 현재 브랜치를 Claude 컨텍스트에 넣어
// "이번 요청이 지금 브랜치와 다른 기능이면 새 브랜치부터" 판단하게 한다.
// stdout(exit 0)이 컨텍스트로 들어간다. 요청을 막지는 않는다.
import {
  PROTECTED_BRANCHES,
  changedFileCount,
  currentBranch,
} from "./git-branch.mjs";

for await (const _ of process.stdin); // 입력은 쓰지 않음

const branch = currentBranch();
if (branch === null) process.exit(0);

const changed = changedFileCount();

if (PROTECTED_BRANCHES.includes(branch)) {
  console.log(
    `[브랜치 규칙] 현재 '${branch}' 브랜치(변경 파일 ${changed}개). ` +
      "이번 요청에 코드 수정이 필요하면 먼저 develop에서 기능 브랜치(<이슈번호>-<type>-<작성자>-<작업명>)를 만든다. " +
      "이슈 번호·작성자를 모르면 사용자에게 묻는다."
  );
} else {
  console.log(
    `[브랜치 규칙] 현재 브랜치 '${branch}'(변경 파일 ${changed}개). ` +
      "이번 요청이 이 브랜치의 기능과 다른 기능이면, 수정 전에 현재 작업을 커밋할지 사용자에게 확인하고 " +
      "develop에서 새 기능 브랜치를 만든 뒤 작업한다. 같은 기능의 후속 작업이면 그대로 진행한다."
  );
}
