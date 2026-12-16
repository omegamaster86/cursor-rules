# 自分用にする

## forge-models.mdc

ロール別 Task モデル。`/setup-forge` または `.cursor/rules/forge-models.mdc` を編集。`/code-security` の Task は `code security *` 行（[task-models.md](../../skills/code-security/references/task-models.md)）。

## PJ 固有

| 置き場 | 内容 |
|--------|------|
| `.cursor/skills/verify-<app>/` | 動作確認レシピ（omega 本体に含めない。実ディレクトリは install で上書きしない） |
| `.cursor/rules/` の追加 mdc | PJ だけの常時ルール |

## スキル追加

omega 正本に skill を足したら、各 PJ で `omega-sync` を再実行（pull + symlink 更新）。

**yomiyasu**（日本語推敲）は repo 直下 submodule + `omega/skills/yomiyasu/` 抜粋。上流 bump 後は `omega/skills/yomiyasu/scripts/sync-from-upstream.sh` と [README.md](../../../README.md)。`SKILL.md` / `writing-rules.md` は必要時手マージ。

**product-design** は Cursor 専用（browser MCP・`.cursor/product-design/`）。Codex CLI 用スキル同期には含めない。詳細は `omega/skills/product-design/SKILL.md`。

スキル authoring: forge-mode **authoring-a-skill** プレイブック、Cursor **create-skill**。

## 振り返り

- `engineer-retrospective` + `daily-chat-digest`
- `reflect` — 長タスク後にスキル edits へルーティング
- `study-log` — 学習を `.cursor/study-log/` に

## `/correct` で環境を直す

同じミスを何度もプロンプトで直しているとき、次のエージェント向け fix は repo 側にある。[`correct`](../../skills/correct/SKILL.md) が commit・revert・レビュー・workaround 説明からミスクラスを見つけ、architecture → 型 → lint → テスト → ドキュメントの順で再発不能にする。`/reflect` は 1 セッションからスキルを直す。`/correct` はミスクラスが戻れないよう repo を変える。

## `/no-prose` で散文を刈る

```text
/no-prose
```

[`no-prose`](../../skills/no-prose/SKILL.md) はスコープ内のエージェント向け markdown（`AGENTS.md`、`CLAUDE.md`、`.cursor/rules/**`、`.cursor/skills/**`、アーキテクチャ文書など）を監査し、機械的に強制できる claim を code・型・lint・テストに移し、既に code やチェックが強制している claim は削除する。散文が残るときは [Eval プレイブック](../../skills/forge-mode/playbooks/eval.md) に沿った 3-arm blind ablation を走らせ、pre-register した prune 基準を外したテキストを落とす。

`/correct` と `/no-prose` の分担: `/correct` は繰り返すミスから始める。`/no-prose` は既存の doc・rule・skill を俯瞰し、blind ablation で失敗した散文を削除する。

次: [レシピと落とし穴](./10-recipes.md)
