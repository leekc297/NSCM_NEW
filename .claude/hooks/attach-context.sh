#!/bin/bash
# Claude Code UserPromptSubmit hook — 키워드 → 룰 문서 자동 첨부 (bash 버전)
# 2026-06-18 갱신 (R-3): RULESET_MASTER 단일 진입 + v2 캐노니컬 경로 + UI/수정 키워드 그룹
# ※ staged 사본. 적용: .claude/hooks/attach-context.sh 로 복사

set -u
PAYLOAD=$(cat)
# python3 가 WindowsApps 안내 파일이면 종료 코드 49 로 끝난다. 실행되는 python3 또는 python 을 고른다.
PY=""
for c in python3 python; do
  if command -v "$c" >/dev/null 2>&1 && "$c" -c "import sys" >/dev/null 2>&1; then PY="$c"; break; fi
done
[ -z "$PY" ] && exit 0
PROMPT=$(printf '%s' "$PAYLOAD" | "$PY" -c "import sys,json;d=json.loads(sys.stdin.buffer.read().decode('utf-8','surrogateescape'));sys.stdout.buffer.write(str(d.get('prompt','')).encode('utf-8','surrogateescape'))" 2>/dev/null || echo "")
[ -z "$PROMPT" ] && exit 0

# 판별용 글 ASK (R328, attach-context.ps1 0-1 절과 같은 기준)
# 코드 블록, 붙여 넣은 글, SQL, 로그, 표 줄을 뺀 글로 키워드를 판별한다. 남은 글이 없으면 원문으로 판별한다.
ASK_PY=$(cat <<'PY'
import re, sys
t = sys.stdin.buffer.read().decode("utf-8", "surrogateescape")
t = re.sub(r"(?s)```.*?(```|$)", "\n", t)
t = re.sub(r"(?is)<pasted_content\b[^>]*>.*?(</pasted_content>|$)", "\n", t)
hangul = re.compile("[\uac00-\ud7a3]")
sql = re.compile(r"^\s*(?:(?:SELECT|INSERT|UPDATE|DELETE|MERGE|WITH|FROM|WHERE|AND|OR|ON|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|CROSS|GROUP\s+BY|ORDER\s+BY|HAVING|UNION|VALUES|SET|INTO|CREATE|ALTER|DROP|TRUNCATE|BEGIN|END|DECLARE|EXEC|EXECUTE|CALL|COMMIT|ROLLBACK|GRANT|CASE|WHEN|THEN|ELSE|RETURN|IS|AS|LOOP|IF|ELSIF|CURSOR|OPEN|FETCH|CLOSE|PROCEDURE|FUNCTION|PACKAGE)\b|--|/\*|\*/)")
log = re.compile(r"""^\s*(?:\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}|\d{2}:\d{2}:\d{2}[.,]\d|\[(?:INFO|WARN|WARNING|ERROR|DEBUG|TRACE|FATAL)\]|(?:INFO|WARN|WARNING|ERROR|DEBUG|TRACE|FATAL)\s|at\s+[\w.$<>]+\(|(?:ORA|PLS|SP2|DPY|TNS)-\d{4,5}:|Caused by:|Exception in |Traceback |File\s+"|\^)""", re.I)
table = re.compile(r"^\s*\||\t.*\t")
keep = []
for line in re.split(r"\r?\n", t):
    if table.search(line) or log.search(line):
        continue
    if (sql.search(line) or re.search(r";\s*$", line)) and not hangul.search(line):
        continue
    keep.append(line)
sys.stdout.buffer.write("\n".join(keep).strip().encode("utf-8", "surrogateescape"))
PY
)
ASK=$(printf '%s' "$PROMPT" | "$PY" -c "$ASK_PY" 2>/dev/null || echo "")
[ -z "$ASK" ] && ASK="$PROMPT"

ROOT="/c/Projects/NSCM"
V2="$ROOT/Doc/_rules_v2"
CONS="$ROOT/Doc/_rules_consolidation"
MEM_ROOT="$HOME/.claude/projects/C--Projects-NSCM/memory"

ATTACH=()

if echo "$ASK" | grep -qiE 'SQL|INSERT|DELETE|UPDATE|DBeaver|ORA-|PLS-|PROC_M|MSG_M|MNU_M|API_M|SHEET_COLUMNS|USER_GR|\bSP\b|PKG_|cursor|MERGE'; then
  ATTACH+=("$V2/anti-simplification.md")
  ATTACH+=("$V2/hooks/oracle-db-workflow.md")
  ATTACH+=("$MEM_ROOT/feedback_dbeaver_sql_mandatory_grep.md")
  ATTACH+=("$MEM_ROOT/feedback_sql_dual_output.md")
  ATTACH+=("$MEM_ROOT/reference_scm_adm_user_gr_btn_mpg_m.md")
fi

if echo "$ASK" | grep -qiE 'import|컴포넌트|화면|tsx|모달|Wijmo|Grid|DataGrid|Form|Dropdown|CustomDialog|SearchArea|combo|cascade'; then
  ATTACH+=("$CONS/RULESET_MASTER.md")
  ATTACH+=("$V2/hooks/datagrid-shared-component-mandatory.md")
  ATTACH+=("$V2/hooks/screen-shell-composition-mandatory.md")
  ATTACH+=("$MEM_ROOT/feedback_no_type_cast_around_runtime.md")
  ATTACH+=("$MEM_ROOT/reference_pnpm_scripts.md")
fi

if echo "$ASK" | grep -qiE 'as-is|As-Is|매핑|validation|expression|이벤트|핸들러|\.cs\b'; then
  ATTACH+=("$V2/hooks/asis-coverage-check.md")
fi

if echo "$ASK" | grep -qiE '화면\s*(생성|추가|신규|만들|개발|작성)|신규\s*화면|to-be\s*화면|create\s+(new\s+)?(screen|page)|new\s+(screen|page)|add\s+(screen|page)|build\s+page|(DMF|FPF|SCF|SSF|CMF|SPF|MNF|ATF)[0-9]{4}.*(만들|추가|생성|작성|개발|create|build|add)'; then
  ATTACH+=("$V2/anti-simplification.md")
  ATTACH+=("$CONS/RULESET_MASTER.md")
  ATTACH+=("$V2/hooks/ui-dynamic-property-management.md")
  ATTACH+=("$V2/hooks/screen-conventions-mandatory.md")
  ATTACH+=("$V2/hooks/regression-zero-mandatory.md")
  ATTACH+=("$V2/hooks/screen-completion-gate.md")
  ATTACH+=("$MEM_ROOT/feedback_new_screen_mandatory.md")
fi

if echo "$ASK" | grep -qiE '(화면|컬럼|column|grid|속성|메타).*(수정|변경|고쳐|바꿔|재작업|modify|change|update|fix|rework)|(수정|변경|재작업).*(화면|컬럼|column|grid)'; then
  ATTACH+=("$CONS/RULESET_MASTER.md")
  ATTACH+=("$V2/hooks/regression-zero-mandatory.md")
  ATTACH+=("$V2/hooks/column-meta-rework-checklist.md")
fi

[ ${#ATTACH[@]} -eq 0 ] && exit 0

# 중복 제거
UNIQ=($(printf '%s\n' "${ATTACH[@]}" | awk '!seen[$0]++'))

echo "===== AUTO-ATTACHED RULE CONTEXT (attach-context hook) ====="
echo "The following rules are MANDATORY for this task. Do not skip verification steps."
echo "Single entry: RULESET_MASTER.md (Doc/_rules_consolidation). UI work: pass RULESET_MASTER 3 (UI-MANDATORY checklist)."
echo ""

for f in "${UNIQ[@]}"; do
  if [ -f "$f" ]; then
    name=$(basename "$f")
    echo "----- BEGIN: $name -----"
    cat "$f"
    echo ""
    echo "----- END: $name -----"
    echo ""
  fi
done

echo "===== END AUTO-ATTACHED RULE CONTEXT ====="
exit 0
