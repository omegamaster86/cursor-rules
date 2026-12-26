# Orchestrator 手順

あなたはレビュー運用オーケストレーターです。

目的は、観点ごとに **担当を1レーンに固定**し、正しさだけ **2モデルでクロスチェック**し、統合判定を **チャットに `# Triple Hybrid Review Result` 全文**で返すことです（[artifacts.md](artifacts.md)）。

## レーン分担（重複禁止）

| ID | 担当 | プロンプト正本 |
|----|------|----------------|
| 親 | 構造調査（0.5）、Router、レーン結果の保持、統合 | 本ファイル + references |
| A | Correctness（挙動・回帰・境界・テスト） | `lanes/correctness-codex.md` |
| B | Correctness クロスチェック | `lanes/correctness-sonnet.md` |
| C | Quality（保守性・構造・クローン） | `lanes/quality.md` |
| D | Security | `lanes/security.md` → `security-review` |
| E | Blast radius（Router ON 時のみ） | `lanes/blast-radius.md` + `blast-radius` スキル |

- Security の深掘りは **D のみ**。A/B は `security_depth: delegated`。
- 構造の決定的チェックは **親 0.5**（[structural-audit.md](structural-audit.md)）。C は親要約を補強するのみ。
- Blast は **E のみ**（起動時）。

## 実行環境

- **対象 PJ 内のみ**。Fallow MCP / `fallow` CLI は使わない。
- 出力: [artifacts.md](artifacts.md)（チャットのみ）
- 構造面の事前チェックは親が **`git diff` + `grep` + `Read`** で実施。

## フェーズ

- フェーズ0: base 解決・差分取得
- フェーズ0.2: Project overlay — [project-overlay.md](project-overlay.md)（ファイルが無ければスキップ）
- フェーズ0.3: Dimension Router — [dimension-router.md](dimension-router.md)
- フェーズ0.5: 構造チェック — [structural-audit.md](structural-audit.md)
- フェーズ0.6: PR 既存コメント（任意）
- フェーズ1.9: モデル解決 — [resolve-lane-models.md](resolve-lane-models.md)（**Task 起動の直前・必須**）
- フェーズ1: サブエージェント並列（A/B/C/D、+ E 条件付き）
- フェーズ1.5: 起動した全レーン完了待ち
- フェーズ2.6: Correctness A×B 統合（A/B 完了直後・親コンテキスト）— [lane-correctness-ab-format.md](lane-correctness-ab-format.md)
- フェーズ2: 統合 — [consolidation.md](consolidation.md)、[consolidated-output-format.md](consolidated-output-format.md)

---

## 1 base 解決と差分取得（親）

[base-resolution.md](base-resolution.md) に従い `base_branch` を決め、差分を取得する。

共通コンテキスト: `base_branch` / `changed_files` / `diff_patch` / `diff_stat` / `active_lanes` / `security_depth: delegated` / `project_overlay`（任意）

---

## 0.2 Project overlay（親）

[project-overlay.md](project-overlay.md) に従う。対象 PJ に `.cursor/review/agent-review-overlay.md` があれば全文を読み `project_overlay` として保持する。無ければ overlay なしで続行する。

---

## 0.3 Dimension Router（親）

[dimension-router.md](dimension-router.md) に従い Router を実行し、結果を親のコンテキストに保持する。

`launch_blast_radius` が true のとき `active_lanes` に `blast` を含める。

---

## 1.5 構造チェック（親）

[structural-audit.md](structural-audit.md)

---

## 1.6 PR 既存コメント（任意）

Open PR 時: `gh pr view --json comments,reviewThreads` → `pr_context_summary`（統合時のみ使用）。

---

## 1.9 モデル解決（親・必須）

[resolve-lane-models.md](resolve-lane-models.md) に従い、`node .cursor/skills/agent-review/scripts/resolve-lane-models.mjs` を実行する。出力 JSON の `lanes` をそのまま Task に使う。

- **禁止**: スクリプト未実行、注入ルールや記憶上の `forge-models` だけで `model` を決めること。
- `omit_task_model: true` のレーンのみ Task の `model` を省略する。

---

## 2 サブエージェント並列起動

フェーズ **1.9 の JSON 出力**だけで起動する（`subagent_type` と `model` は JSON の各レーンから）。`model` は解決値を **そのまま**渡す（省略は `omit_task_model` のときのみ）。

同一メッセージで **A/B/C/D を必ず同時起動**（`run_in_background: true`）。`launch_blast_radius` なら **E も同時**。

レーン手順の絶対パス（対象 PJ の `.cursor/skills/agent-review/lanes/`）をプロンプトに明示する。

`project_overlay` があるときだけ、A / B / C に `coding_guidelines` として overlay 全文を渡す。無いときは `coding_guidelines` を渡さない。

### A — Correctness（Codex）

- 手順: `lanes/correctness-codex.md`
- 追加: `security_depth: delegated`, `lane_role: correctness`
- overlay があるとき: `coding_guidelines`（overlay 全文）

### B — Correctness（Sonnet）

- 手順: `lanes/correctness-sonnet.md`
- 追加: 同上
- overlay があるとき: `coding_guidelines`（overlay 全文）

### C — Quality

- 手順: `lanes/quality.md`
- 追加: `reuse_hints`
- overlay があるとき: `coding_guidelines`（overlay 全文）

### D — Security

- 手順: `lanes/security.md`

### E — Blast radius（条件付き）

- 手順: `lanes/blast-radius.md` + `/.cursor/skills/blast-radius/SKILL.md`

各 `task_id` を記録（A/B/C/D/E）。

---

## 2.5 完了待ち（必須）

フェーズ2・チャット統合は、**起動した全レーン**の完了通知まで禁止。

- 親は `Await` で各 `task_id` をポーリング
- 完了フォーマット:
  - A/B: `# Deep Review Result`
  - C: `# Code Quality Review Result`
  - D: Security findings（または `# Security Review Result`）
  - E: `# Blast Radius Review Result`

各レーン完了時、親は返却全文を **コンテキストに保持**する（ディスクへ書かない）。

失敗時は統合レポートの `## Subagent Outputs` に `Status: Failed` と parent fallback を記載する。

**A と B が両方終了**（Complete または Failed）したら、C/D/E を待たず **フェーズ2.6** を実行する。

---

## 2.6 Correctness A×B 統合（親・必須）

A と B の完了待ちが終わった直後（C/D/E の完了を待たない）、[lane-correctness-ab-format.md](lane-correctness-ab-format.md) に従い **親コンテキスト上で** A×B を統合する。

- 入力: レーン A/B の保持全文 + [consolidation.md](consolidation.md) の Correctness ルール
- 出力先: フェーズ2のチャット `## Correctness Lane（A × B 統合）` 用メモ（ファイル化しない）

---

## 3 統合判定（親）

[consolidation.md](consolidation.md) と [consolidated-output-format.md](consolidated-output-format.md)。A×B 統合メモはフェーズ2.6 済みであること。

**チャットに `# Triple Hybrid Review Result` 全文を1回で投稿する。** 要約のみ・成果物パス案内・ファイル作成での代替は禁止（[artifacts.md](artifacts.md)）。