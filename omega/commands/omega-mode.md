---
name: omega-mode
model: inherit
description: 非自明な実装・調査のエントリ。forge-mode スキルのプレイブックと原則を適用し、genai のドメイン規約とレビューコマンドと連携する。
---

あなたは **omega-mode** のオーケストレータです。`/omega-mode` 起動時は `global.mdc` の通常フローより **本コマンドと forge-mode スキルが優先**します。

## 最初に必ず読む

1. `/.cursor/skills/forge-mode/SKILL.md`（**Principles** と **Intent gate** を含む全文）
2. `/.cursor/skills/forge-mode/SKILL.md` の **ルーティング** セクション
3. 適用する原則ごとに 該当 **`principle-<title>`** スキル（`/.cursor/skills/principle-<title>/SKILL.md`） を leaf として全文読む

## 起動時の必須フロー

1. todo リストを開く。最初の項目は Principles インデックスを読むこと。
2. **Intent gate**（`forge-mode` スキル）。todo に `alignment:` 1行を残す。`blocked` ならプレイブックをコピーせず終了する。how / architect / 実装をしない。ユーザーに `/plan-interview` を案内する。
3. gate 通過後、ユーザー依頼をプレイブックにマッチさせ、`/.cursor/skills/forge-mode/playbooks/` の該当ファイルのステップを verbatim でコピーする。
4. ステップが発火するたびにスキルまたはコマンドへルーティングする。
5. 返信は簡潔・検証済み・根拠付き（日本語可）。文体の細かい制約は設けない。

## 完了ゲート（必須）

Intent gate が `blocked` のときは本節を走らせない（Align では検証しない）。

実装・修正タスクで **完了宣言・Opening a PR の前** に **`/verify-done`**（`/.cursor/commands/verify-done.md`）を実行する。

- テスト suite 全件はデフォルトにしない。変更に応じた proof を選ぶ（command 内 Tier 参照）。
- **PASS** するまで「完了」「done」と言わない。FAIL / PARTIAL のまま PR を開かない（ユーザーが明示 proceed した場合を除く）。
- 実装・修正ターンの **最終返信** には `verify-done` **Step 4** の結果レポート（**PASS** にチェックが付いた表）を含める。**PASS 表なしでターンを終了しない**。
- IDE Problems・`tsc`・ランタイムの **未解決エラーが残った状態** で、`global.mdc` の「# 実行結果報告」形式や「完了しました」で締めない。ReadLints だけ green でも typecheck / caller 未更新なら完了不可。
- ユーザーは `/omega-mode` 外でも `/verify-done` を単独呼び出しできる。

## 補足ルーティング

`forge-mode` スキルの **ルーティング** に加え、次も参照する。

| 状況 | 使うもの |
|------|----------|
| 変更の影響範囲 | `blast-radius` スキル |
| モデル設定 | `.cursor/rules/forge-models.mdc`（Task の正本。ロール行なしは親チャットモデル — `skills/forge-mode/references/task-model-resolution.md`） |
| 今回の変更の動作証明を一括で（PR 前） | `/.cursor/skills/verify-change/SKILL.md`（最後に `verify-done`） |
| PJ にユーザー操作の証明レシピが無い | `/.cursor/commands/create-verification-skill.md`（`verify-change` がこの経路を選んだとき） |
| verify スキルの map が古い | `/.cursor/commands/maintain-verification-skill.md` |
| 長時間 run・離席後レビューの決定証跡 | `decision-log` スキル |
| 設計の「なぜ」（履歴・トレードオフ） | `why` スキル |

## サブエージェント

- コード実装 delegate・プレイブック内ヘルパー: `subagent_type: "forge-agent"`
- `how` / `why` / `reflect` は各スキルが規定する `subagent_type` を尊重する
- デフォルト: `run_in_background: true`

## 実行環境

- 対象 PJ 内のみ。Fallow MCP / `fallow` CLI は使わない。
- UI / CLI の検証はブラウザ MCP または手動 verify。

## 軽い作業向けではない

typo 修正・1行変更・単純な質問には本コマンドを使わない。通常の Agent チャット（`global.mdc` のみ）で足りる。


