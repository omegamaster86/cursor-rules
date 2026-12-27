# genai-pstack Skills 一覧

`genai-pstack/skills/` は **ドメイン規約** と **ワークフロー** をフラットに配置しています。

## エントリーポイント

| スキル / コマンド | 用途 |
|-------------------|------|
| `/omega-mode`（command） | 非自明な実装・調査のメイン入口（Ship。Intent gate 通過後） |
| `/plan-interview`（skill） | 何を・なぜ・用語（Align）。forge より先。モデル自動起動しない |
| `/verify-change`（skill） | 今回の変更の証明の入口。必要なら `verify-*` の作成・保守・Drive のあと `/verify-done` |
| `/verify-done`（skill） | 完了前検証の正本（forge-mode ゲート。`/verify-change` の最後） |
| `/create-verification-skill`（command） | 対象 PJ にユーザー操作の証明レシピ（`verify-<app>`）を生成 |
| `/maintain-verification-skill`（command） | 上記 feature map の監査・更新（プロダクトコードは触らない） |
| `/setup-forge`（skill） | ロール別モデル・reasoning budget を `forge-models.mdc` に書く |
| `/forge-help`（skill） | セットアップ・スキル / プレイブック選びの案内（作業は開始しない） |
| `forge-mode`（skill） | 原則（24）・プレイブック（23）・Intent gate の本体（入口コマンドは `/omega-mode`） |
| [omega ガイド](../docs/guide/README.md) | 初回オンボーディング（plan-interview → forge-mode → ship） |

---

## ワークフロースキル（pstack 由来）

### 調査・設計・レビュー

| スキル | 用途 |
|--------|------|
| `plan-interview` | 計画・設計のストレステスト（Align 入口。`/plan-interview`。終了時に `alignment:` を返す） |
| `grilling` | plan-interview の委譲先。frontier / ラウンド方式のインタビュー本体（forge 中は使わない） |
| `grill-me` | 上流互換入口（`grilling` に委譲。推奨は `/plan-interview`） |
| `how` | サブシステムの仕組み・フロー・配置（how does X work） |
| `why` | 設計 rationale・経緯・トレードオフ（why was Y built。MCP 並列調査） |
| `reflect` | 長タスク後にトランスクリプトから学びを既存スキル edits にルーティング |
| `architect` | 関数境界を越える設計（内部で multi-agent-candidates） |
| `multi-agent-candidates` | 並列設計案の比較・graft |
| `swarm` | カバレッジ分割・レース・探索の N 並列ワーカー |
| `setup-forge` | `forge-models.mdc` のインタラクティブ設定 |
| `blast-radius` | 変更の影響範囲 |
| `agent-review` | 担当分け並列 PR レビュー（`/agent-review` 明示起動。`lanes/` + `references/`） |
| `tdd` | TDD ループ参照 + 失敗テスト先行のバグ修正（seam 合意・`GLOSSARY.md`） |
| `diagnosing-bugs` | 難しいバグ・性能退行の診断ループ（feedback loop 優先） |
| `domain-modeling` | `GLOSSARY.md` / ADR でドメインモデルを能動的に磨く |
| `recall` | チャット履歴からコンテキスト再構築 |
| `ketchup` | このチャットでユーザー最後のメッセージ以降を平易にキャッチアップ（画像・図・action item ごとに判断材料） |
| `ketchup-video` | `/ketchup` と同内容を短い無音スライド動画で示す（判断は動画下のテキスト） |
| `statechart` | TLA+ の状態遷移、または Lean 4 の証明を Mermaid で可視化（`/statechart`） |
| `visualize-er` | DB／スキーマから単体 HTML のビジュアライズ ER（ドメイン列・IE 記法・ホバー強調・関係の文章・フロー再生） |
| `create-formal-verification-skill` | 形式的検証用 project-local スキル生成（TLA+ 等） |
| `maintain-formal-verification-skill` | コード変更後に形式的検証をコードと再同期 |
| `typescript-patterns` | TS 型パターン参照（`web-coding-standards` / 原則と併用） |
| `sharpen` | 着手前に専門家視点・本当のゴール・指示の過不足を研ぐ（手動専用） |
| `reframe` | 専門家の用語と隣接分野の言い方で説明を書き直す（手動専用。引用は開いて確認） |
| `in-your-own-words` | ユーザーのゴールと問題を自分の言葉で言い直す（Align 補助・手動専用） |
| `teach` | 学習ワークスペース（lessons）または変更・サブシステムの説明（`how` + `why`） |
| `automate-me` | チャット履歴と質問から personal `-mode` スキルを起草・更新 |
| `bro` | 直前のエージェント返信を専門用語なしで言い直す |
| `daily-chat-digest` | 指定日（JST）のチャットを `.cursor/chat-digest/<日付>/daily-chat.md` に出力（単独利用可） |
| `engineer-retrospective` | 振り返り入口。`daily-chat.md` が無ければ digest を同一ターンで実行してから批評 |
| `study-log` | チャットの学習内容をテックブログ形式で `.cursor/study-log/` に記録 |
| `yomiyasu` | AI 臭い日本語の推敲（PR・仕様・記事。**Cursor 向け抜粋**。正本 submodule は repo 直下 `yomiyasu/`。**明示依頼時**） |
| `product-design` | アイデア・URL・モックからレビュー可能プロトタイプ（**Cursor 専用**。browser MCP・`.cursor/product-design/` 前提。**Codex CLI 非対象**） |
| `session-log` | 長セッション状態をファイル化し新規チャットへ handoff |
| `figure-it-out` | プレイブック不適合時の監査可能プラン設計 |
| `benchmark-checklist` | perf 計測の vet（Perf / Hillclimb と併用） |
| `correct` | 繰り返しミスを repo 変更で再発不能に（architecture → lint → test） |
| `no-prose` | エージェント向け散文の監査、enforce 可能分の code 化、blind ablation による刈り込み（`/no-prose`） |
| `decision-log` | 長時間 run の監査証跡（Notion DB 正本。forge プレイブック・figure-it-out からルーティング） |
| `verify-done` | 完了前検証の正本（`/verify-done`。forge-mode ゲート。`/verify-change` の最後） |
| `verify-change` | 今回の変更の証明の入口（`/verify-change`。最後は `/verify-done`。差分レビューは `agent-review`） |
| `create-verification-skill` | PJ 固有の動作確認スキルと feature map を生成 |
| `maintain-verification-skill` | 上記のソース読み + ライブ drive によるメンテ |
| `unslop` | AI tell・ filler の除去（playbook・`teach` / `automate-me` から参照） |
| `technical-writing` | Diátaxis + 開発者文体（`multi-phase-plan` 等） |
| `no-comments` | コメント査読レポートのみ（**削除しない**。明示指示時だけ編集） |
| `code-simplifier` | 挙動不変で直近 diff のコード仕上げ（明示起動） |

### 設定（rules/）

| ファイル | 用途 |
|----------|------|
| `forge-models.mdc` | forge-mode の Task `model` 正本（`/setup-forge` または手編集。未設定ロールは親チャットモデル — `forge-mode/references/task-model-resolution.md`） |

### forge-mode プレイブック（23）

Investigation / Bug fix / Perf / Hillclimb / Runtime・Trace forensics / Feature / Refactoring / Prototype / Visual parity / Authoring a skill / Eval / **Babysit** / **Shipping** / Autonomous run / **Orchestrate** / **Autopilot-stack** / **Autopilot-full** / Session pickup / Pause safely / Multi-phase plan / **Worktree cleanup** / Opening a PR。太字は pstack から追加した PR・夜間運用系。Bugbot 参照: `forge-mode/references/bugbot-triage.md`。スクリプト: `forge-mode/scripts/watch-pr`、`orch`、`worktree-audit.sh`。

### 原則（`principle-*`）24 本

`omega/skills/principle-<name>/SKILL.md`。`forge-mode` の Principles インデックスから **on-demand** で読む。`/omega-mode` 起動時はインデックスを先に読み、タスクに該当する leaf のみ **`/principle-<name>`** または Read で全文読む。

#### Core

| スキル | 適用タイミング | 内容 |
|----------|----------------|------|
| `principle-laziness-protocol` | リファクタ・diff・抽象/層の追加 | 削除と最小変更を優先 |
| `principle-foundational-thinking` | ロジックを書く前（forge-mode 有無で共通） | 契約先行のデータ形状。フロント/バック並行トラック。CI・型・テスト骨格を機能より先 |
| `principle-redesign-from-first-principles` | 既存設計に要件を足すとき | ボルトオンせず、最初からその要件があった形に再設計 |
| `principle-attack-the-premise` | 同じ前提の fix が同じゲートで連続失敗 | census の後、前提を疑う |
| `principle-subtract-before-you-add` | 追加・refactor・rewrite の順序 | 先に dead weight を削る |
| `principle-minimize-reader-load` | 追いにくいコード | 辿る層数と読者が保持する状態を減らす |
| `principle-outcome-oriented-execution` | フェーズ付き rewrite / 移行 | 中間互換より最終形。小さな PR では読まない |
| `principle-experience-first` | Intent gate 通過後の UX・スコープ | 実装都合より体験。方向が空なら `/plan-interview` |
| `principle-exhaust-the-design-space` | 先例のない UI / アーキテクチャ | commit 前に 2–3 案（Prototype 等） |
| `principle-build-the-lever` | 非自明な編集・移行・分析 | codemod / script 等、reviewer が rerun できる tool |

#### Architecture

| スキル | 適用タイミング | 内容 |
|----------|----------------|------|
| `principle-model-the-domain` | 状態ロジック・分岐の増殖 | ドメインを構造に載せる |
| **principle-boundary-discipline** | 検証・adapter・エラー配線 | 境界に guard、内部 pure（genai 規約と併読） |
| `principle-type-system-discipline` | 型・シグネチャ設計 | 非法状態を表現不能に、境界で parse |
| `principle-make-operations-idempotent` | リトライ下のコマンド・ループ | 同じ最終状態に収束 |
| `principle-migrate-callers-then-delete-legacy-apis` | 新旧 internal API 共存 | 同一 wave で migrate + delete |
| `principle-separate-before-serializing-shared-state` | 並行アクターが同じ状態を書く | 共有を先に消す。ロックは最後 |

#### Verification

| スキル | 適用タイミング | 内容 |
|----------|----------------|------|
| `principle-prove-it-works` | 完了宣言の前 | 正本は **`/verify-done`** |
| `principle-fix-root-causes` | デバッグ中 | 再現→根本。nil-check で黙らせない |
| `principle-sequence-verifiable-units` | マルチステップ・PR の積み方 | 各単位が check で終わる |
| `principle-test-behavior-not-implementation` | テストの作成・変更 | リテラル expected、実装 pin を避ける |
| `principle-explain-the-number` | 測った数値を信じる・報告する前 | limiter と別物測定の除外。**benchmark-checklist** が手順正本 |

#### Delegation

| スキル | 適用タイミング | 内容 |
|----------|----------------|------|
| `principle-guard-the-context-window` | コンテキスト逼迫時 | bulk はサブエージェントへ |
| `principle-never-block-on-the-human` | Intent gate 通過後の実行分岐 | 可逆作業は進めて事後修正 |

#### Meta

| スキル | 適用タイミング | 内容 |
|----------|----------------|------|
| `principle-encode-lessons-in-structure` | 同じ指示を2回目書こうとしたとき | lint・script 等にエンコード |

---

## 関連コマンド（commands/）

| コマンド | 用途 |
|----------|------|
| `forge-mode` | Ship のメイン入口。起動時 Intent gate。`blocked` なら `/plan-interview` |
| `file-brief` | 単ファイル調査 |
| `reuse-check` | 既存コード流用チェック |
| `refactor-check` | リファクタ・削減チェック（ユーザー指示時） |
| `verify-change` | 上記の入口。操作経路があるとき `verify-*` を作成・保守・Drive してから `verify-done` |
| `create-verification-skill` | 対象 PJ に `verify-<app>` を生成 |
| `maintain-verification-skill` | `verify-<app>` の feature map 監査 |
| `code-security` | セキュリティ監査・パッチ提案（**明示依頼時**。`agent-review` 内では Security レーンが担当） |

---

## Cursor 専用（Codex CLI 非対象）

`omega-sync` / Cloud の `install-omega-cloud.sh` は `.cursor/skills` にだけリンクする。次は **Codex CLI（`~/.codex/skills` 等）へ同期しない** 想定。

| スキル | 理由 |
|--------|------|
| `product-design` | `cursor-ide-browser`・Cursor 状態ディレクトリ（`~/.cursor/product-design/`）前提 |
| `yomiyasu` | Cursor 抜粋版。明示依頼時のみ（上表） |
| `code-security` | 自己完結スキャン手順。明示依頼時のみ（上表） |
| `agent-review` | `security-review` サブエージェント前提。`/agent-review` で明示起動 |










