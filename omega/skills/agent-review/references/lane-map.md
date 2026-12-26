# ドメイン規約の参照（レーン別）

| レーン | 読むスキル / 規約 |
|--------|-------------------|
| A / B Correctness | `nextjs-code-review`（準拠評価）、必要なら `supabase-code-review` の該当章 |
| C Quality | `nextjs-code-review` の構造・配置・命名・分割のみ |
| D Security | `security.md`（本スキル）。広い監査は `code-security` |
| E Blast | `blast-radius` スキル全文 |

プロジェクトの `.cursor/skills/*/references/rules-map.md` がある場合は、該当章だけ on-demand で読む（全文読みしない）。

対象 PJ に `.cursor/review/agent-review-overlay.md` がある場合は、[project-overlay.md](project-overlay.md) に従い親が読み、A / B / C へ `coding_guidelines` として渡す。無い場合は読まない。
