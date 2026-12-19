---
name: forge-help
description: omega のセットアップ、/omega-mode、スキル・プレイブック・原則の選び方を案内する。/forge-help に質問を添える。
disable-model-invocation: true
---

# Forge help

ユーザーの **使い方の質問** に答える。送れるプロンプト例と、根拠ファイルへのリンクを返す。help 質問のときは作業を始めない（トークンを使う `/omega-mode` 実行はユーザーが送ってから）。

「このバグを forge で直して」のような **作業依頼** は help ではない。[`forge-mode`](../forge-mode/SKILL.md) を読み、その下で実行する。

正本パスは `cursor-rules/omega/`。ユーザーが repo を開けないときは `https://github.com/omegamaster86/cursor-rules/tree/main/omega/` に続けて相対パスを示す。

## ニーズの切り分け

会話から推論する。不明なら次の 1 問（複数選択）だけして、選ばれた節だけ答える。

- セットアップ
- `/omega-mode` でタスクを始める
- 状況に合うスキルを選ぶ
- うまくいかなかった run の対処
- omega を自分用にカスタムする（[`/automate-me`](../automate-me/SKILL.md) で personal `-mode`）

状態によって答えが変わるときだけ触れる。

- `~/.cursor/rules/forge-models.mdc` が無い → `/setup-forge` 推奨。ロール行が無い spawn は親チャットモデル（`skills/forge-mode/references/task-model-resolution.md`）。
- PJ に `verify-*` が無い → `/create-verification-skill` を検討（動作証明）。

モデル設定が効くときは、今 `/setup-forge` するか一度だけ聞く（新規・コスト・どのモデルが走るかに依存する場合）。

## セットアップ

1. [omega ガイド](../../docs/guide/01-setup.md) に従い `omega-sync`（Desktop）または Cloud テンプレを置く。
2. [`/setup-forge`](../setup-forge/SKILL.md) で reasoning budget とロール別モデルを `forge-models.mdc` に書く。新チャットから効く。
3. 方向が空なら先に [`/plan-interview`](../plan-interview/SKILL.md)。Ship なら `/omega-mode` と完了条件。

初回プロンプトの文言は [`references/prompting.md`](references/prompting.md)。コストはサブエージェントとレビュー panel が増える点と、`/setup-forge` で budget を下げる点を説明。

## `/omega-mode` で始める

プレイブックにマッチし、ステップを todo に verbatim コピーする。良いプロンプトは **目標** と **完了判定**。スキル列を手書きしない。

- Enter 一度きりの `/omega-mode` は会話が進むと薄れる。
- Custom Mode にするとターンごとに残る（Cursor の Agents / CLI ドキュメントを参照）。

サブエージェントは `subagent_type: "forge-agent"`。[ガイド 02](../../docs/guide/02-align-and-forge.md) に例。

## スキルを選ぶ

多くは `/omega-mode` 経由。直接名指しは playbook より強い／弱いとき。

| やりたいこと | スキル / コマンド |
|---|---|
| 厳密な非自明タスク | [`/omega-mode`](../../commands/omega-mode.md)（本体は [`forge-mode`](../forge-mode/SKILL.md)） |
| 何を・なぜ・用語（Align） | [`/plan-interview`](../plan-interview/SKILL.md) |
| ゴールを自分の言葉で言い直す（Align 補助） | [`/in-your-own-words`](../in-your-own-words/SKILL.md) |
| 着手前にタスクを研ぐ | [`/sharpen`](../sharpen/SKILL.md) |
| 作っているものの専門家の言葉を借りて説明を書き直す | [`/reframe`](../reframe/SKILL.md) |
| コードの動き・配置 | [`/how`](../how/SKILL.md) |
| 設計 rationale・経緯 | [`/why`](../why/SKILL.md) |
| 最近のチャットから文脈 | [`/recall`](../recall/SKILL.md) |
| このチャットで最後の自分のメッセージ以降をキャッチアップ（画像・図・各 action item の判断材料） | [`/ketchup`](../ketchup/SKILL.md) |
| 仕組み・経緯を人向けに説明 | [`/teach`](../teach/SKILL.md)（`how` + `why`） |
| 個人の `-mode` スキルを生成・更新 | [`/automate-me`](../automate-me/SKILL.md) |
| 直前の返信を平易に言い直す | [`/bro`](../bro/SKILL.md) |
| 差分の外側の破壊 | [`/blast-radius`](../blast-radius/SKILL.md) |
| 関数境界を越える設計 | [`/architect`](../architect/SKILL.md) |
| 並列設計案の比較 | [`/multi-agent-candidates`](../multi-agent-candidates/SKILL.md) |
| 並列検証・レース | [`/swarm`](../swarm/SKILL.md) |
| 争点のある diff のレビュー | **`/agent-review`**（skill） |
| ローカルテスト先行のバグ修正 | [`/tdd`](../tdd/SKILL.md) |
| TS/React/Supabase の書き方 | [`/web-coding-standards`](../web-coding-standards/SKILL.md) |
| 今回の変更が動くことの証明 | [`/verify-change`](../verify-change/SKILL.md)（最後は `/verify-done`） |
| 動作証明レシピの生成 | [`/create-verification-skill`](../create-verification-skill/SKILL.md)（`/verify-change` が必要なら実行する） |
| perf 数字の vet | [`/benchmark-checklist`](../benchmark-checklist/SKILL.md) |
| セキュリティ監査・パッチ提案（明示依頼） | [`/code-security`](../code-security/SKILL.md) |
| 文体の推敲（AI tell 除去） | [`/unslop`](../unslop/SKILL.md) |
| ドキュメント・PR 本文の技術文 | [`/technical-writing`](../technical-writing/SKILL.md) |
| コメント査読（削除しない） | [`/no-comments`](../no-comments/SKILL.md) |
| 大規模・横断変更のプラン | [`/figure-it-out`](../figure-it-out/SKILL.md) |
| 長時間 run の監査 | [`/decision-log`](../decision-log/SKILL.md) |
| ロール別モデル | [`/setup-forge`](../setup-forge/SKILL.md) |
| セッション後のスキル改善 | [`/reflect`](../reflect/SKILL.md) |
| 繰り返しミスの構造修正 | [`/correct`](../correct/SKILL.md) |
| エージェント向け散文の監査（enforce 可能分は code 化、残りは blind ablation で刈る） | [`/no-prose`](../no-prose/SKILL.md) |
| 案内 | `/forge-help` |

原則は **`principle-*`**（`omega/skills/principle-<name>/SKILL.md`）。`/principle-<name>` で 1 本だけ載せられる。ユーザーは名前でも steer（例: prove it works）。[ガイド 08](../../docs/guide/08-principles.md)。

- `/how` はコードの動き、`/why` は理由、`/teach` は両方を走らせて平易に説明する。
- `/multi-agent-candidates` は同一 brief の並列案をマージする。`/swarm` はスライス分割やレースで 1 report にまとめる。
- `/agent-review` は diff をレビューする。`/blast-radius` は diff 外の破壊と安全を支える 1 事実の証明を見る。
- `/recall` は最近の複数チャットから topic の文脈を再構築する。`/ketchup` はこのチャットだけで、ユーザー最後のメッセージ以降を扱う。特定チャットや branch の再開は Session pickup プレイブック。
- `/figure-it-out` は 1 本の厳密 run を設計する。Autonomous run プレイブックは 1 タスクを完了条件まで走らせる。
- `/correct` は繰り返すミスクラスから始めて fix をエンコードする。`/no-prose` は既存の doc・rule・skill を俯瞰監査し、blind ablation で基準を外した散文を削除する。

## プレイブック

スラッシュは無い。`/omega-mode` 内でタスク記述が選ぶ。例: babysit / shipping / session pickup / autopilot-stack / autopilot-full。一覧は [`forge-mode`](../forge-mode/SKILL.md) の Playbooks。[ガイド 05](../../docs/guide/05-build-and-verify.md) / [06](../../docs/guide/06-ship-pr.md)。

## うまくいかないとき

| 症状 | 対処 |
|---|---|
| 数ターンでモードが薄れた | Custom Mode か、タスクごとに `/omega-mode` |
| 前タスクの続きと誤認 | 「new task」と明示 |
| モデル変更が効かない | `forge-models.mdc` は新チャットから |
| 並列が上書き | worktree 分離または cloud ワーカー |
| 夜間で進捗ゼロ | `/loop` は完了 predicate が必要（[ガイド 07](../../docs/guide/07-overnight.md)） |

[`references/prompting.md`](references/prompting.md)、[ガイド 10](../../docs/guide/10-recipes.md)。

## omega を自分用にする

- [`/automate-me`](../automate-me/SKILL.md) — 個人用 `-mode` スキルを起草
- [`/reflect`](../reflect/SKILL.md) — セッション後にスキル edits へ
- `/omega-mode write a skill for <workflow>` — authoring プレイブック。eval プレイブックは skill 変更を blind で試す
- [`/correct`](../correct/SKILL.md) と [`/no-prose`](../no-prose/SKILL.md) — 上記 [ガイド 09](../../docs/guide/09-customize.md)

## 返信

答えを先に。プロンプト例は 1 つまで（[`references/recipes.md`](references/recipes.md)）。根拠ファイルをリンク。
