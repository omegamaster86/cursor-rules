---
name: no-prose
description: "エージェント向け散文を監査し、機械的に強制できる規則は code・型・lint・テストへ移し、残りは blind な ablation で刈る。/no-prose に使用。"
disable-model-invocation: true
---

# No prose

スコープ内のエージェント向け非構造テキストを監査し、機械的に強制できる規則は実行可能な code・型・lint・テストに置き換え、blind な ablation で価値が証明できた散文だけ残す。

スコープの既定はリポジトリ root。呼び出し側が directory や file を名指したときはそこに限定する。

## 1. Inventory and classify

スコープ内の非構造エージェント向けファイルをすべて列挙する。`AGENTS.md`、`CLAUDE.md`、`.cursor/rules/**`、`.cursor/skills/**`、アーキテクチャや spec 文書を含む。複数ファイル監査では、編集前後の各ファイルのバイトサイズと合計バイトを記録する。ファイル単位ではなく **個々の claim** を分類する。code / 型の言い直し、機械的に強制可能、削れない判断、のいずれか。

## 2. Enforce first and delete dead prose

ablation の前に **principle-encode-lessons-in-structure** スキルを適用する。

1. code・型・package script、既存 linter / compiler がすでに強制している規則と同じ claim は削除する。
2. 残りの機械的に強制可能な claim をスコープ内で型、typed API、error message が置き換え先を名指す lint、またはテストに変換する。各新チェックが実 violation で fail することを確認し、置き換えた散文は完全に削除する。チェック横に duplicate な散文を残さない。
3. 触っていない code のための speculative な sketch だけを根拠に、運用・runtime・security ルールを削除しない。実 enforcing code が存在し検証を通るまで、運用・リスク・ポリシーのガードレールは残す。
4. 常時オンな root ファイル（`AGENTS.md`、`CLAUDE.md` 等）は、チェックで捕まらない簡潔な survivor だけに縮める。タスク固有の判断は on-demand skill や path-scoped rule に置き、常時 root に移さない。

Step 2 の時点で散文がゼロ、または単一の短いファイルで survivor が簡潔な運用・ポリシーガードだけなら、ここで止めて簡潔に返す。ablation 節やバイト数儀式は足さない。呼び出し側が監査だけを求め、複数 doc を prune したときは、残 prose 向けに Step 3 への短い next-step ポインタだけ閉じに付け、未実行の計画で返信を膨らませない。

## 3. Run a blinded ablation eval on surviving prose

surviving prose を正当化する必要があるときは、**forge-mode** スキルの [Eval playbook](../forge-mode/playbooks/eval.md) に沿って blinding と grading の hygiene を守る。

1. リポジトリから代表的な実タスクを 1〜2 選ぶ。客観 rubric と automated stress / probe テストを用意する。
2. いかなる arm も走らせる前に prune ルールを pre-register する。例: 大きいテキスト集合は、probe regression がなく、中央値で少なくとも 2 点劣らない限り drop する。
3. テスト対象テキストだけが異なる clean commit ごとに、条件あたり 3 の新規 isolated replicate を走らせる。
   - Condition A: 現行の instruction と skill 一式。
   - Condition B: domain のみの instruction。
   - Condition C: minimal root instruction のみ。skill と追加 doc はゼロ。
4. 各 run の raw transcript を監査する。実際に開いた file と system prompt に載っているだけの file を区別し、git history、sibling branch、他 run の cross-condition read を flag する。
5. blind な diff と built artifact だけを採点する。branch 名、commit SHA、agent note を除去してから grade する。automated probe に加え、別 vendor の judge model を使い、pairwise では order を counterbalance する。

## 4. Report, prune by the rule, and encode failures

1. Conditions A/B/C の scorecard（中央値、replicate spread、probe pass 率、編集前後のバイトサイズ）を報告する。
2. 一度も開かれなかった doc / skill、transcript や artifact で見つかった leak / blinding 欠陥、追加テキストが助けた・害したケースを列挙する。
3. pre-register した prune ルールに失敗した doc・rule・skill はすべて削除する。基準を外した散文を rationalize して残さない。
4. replicate 全体で繰り返す failure mode は、新しい散文ではなく test・型・lint に変換する。