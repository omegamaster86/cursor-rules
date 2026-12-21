# pstack
 pstack（厳密エンジニアリングワークフロー）と独自skillを統合した Cursor ルールセットの試作版です。

初めての方は [omega ガイド](docs/guide/README.md)（セットアップ → plan-interview / omega-mode → verify / PR land）から。

## 構成

```
omega/
├── docs/guide/        # オンボーディング（10 章）
├── commands/          # ユーザーが叩く入口
├── skills/            # ドメイン規約 + ワークフロー（フラット配置）
│   └── forge-mode/
│       ├── playbooks/ # 23 プレイブック（Babysit / Shipping 等）
│       └── scripts/   # watch-pr, orch, worktree-audit
├── agents/            # forge-agent サブエージェント
├── rules/
│   ├── global.mdc           # 通常モード（常時適用）
│   ├── forge-models.mdc              # モデル設定テンプレート（Task runner の正）
│   └── multi-agent-task-enforcement.mdc  # multi-agent の Task 3並列必須
└── scripts/
    ├── omega-sync             # cursor-rules を pull してから PJ に symlink
    ├── omega-sync-all         # pull 後に projects.txt の全 PJ を一括リンク
    ├── omega-cloud-init       # Cloud 用テンプレを PJ にコピー
    ├── install-omega-cloud.sh # Cloud VM 上で omega を展開（core）
    └── projects.txt           # リンク対象 PJ の一覧
└── templates/
    └── cloud/.cursor/         # PJ に commit する Cloud 用テンプレ
        ├── environment.json
        └── install-omega.sh
```

## 各 PJ でのセットアップ手順

正本は `cursor-rules/omega` です。**ローカル Desktop** と **Cloud Agent** でインストール方法が異なります。新しい PJ では次の順で進めてください。

### 前提

- `cursor-rules` リポジトリをローカルに clone 済みであること
- 以降 `/path/to/cursor-rules` はその clone 先に読み替える

### Step 0: スクリプトに実行権限を付ける（初回のみ）

```bash
chmod +x /path/to/cursor-rules/omega/scripts/omega-sync
chmod +x /path/to/cursor-rules/omega/scripts/omega-sync-all
chmod +x /path/to/cursor-rules/omega/scripts/omega-cloud-init
```

### Step 1: ローカル Desktop 用 — `omega-sync`

PJ ルートで symlink を張る。**commit 不要**（`.cursor/` が gitignore されていてもよい）。

```bash
/path/to/cursor-rules/omega/scripts/omega-sync /path/to/your-project
```

PJ ルートから実行する場合:

```bash
cd /path/to/your-project
/path/to/cursor-rules/omega/scripts/omega-sync .
```

**確認:** Cursor Desktop を開き、Customize または `/omega-mode` が使えること。

### Step 2: Cloud Agent 用 — テンプレを PJ に置く

Cloud Agent は repo 外 symlink を読めない。**2 ファイルだけ commit** する。

```bash
/path/to/cursor-rules/omega/scripts/omega-cloud-init /path/to/your-project
```

生成されるファイル:

| ファイル | 役割 |
|----------|------|
| `.cursor/environment.json` | Cloud Build の install フック |
| `.cursor/install-omega.sh` | `cursor-rules` を clone して omega を VM に展開 |

### Step 3: commit & push

```bash
cd /path/to/your-project
git add .cursor/environment.json .cursor/install-omega.sh
git commit -m "chore: add omega Cloud Agent install hook"
git push
```

### Step 4: Cloud Agent 環境を再 Build

1. [Cloud Agents Dashboard](https://cursor.com/agents) または Desktop の Agents Window を開く
2. 対象 PJ の環境を選択
3. **Rebuild**（または初回 Build）を実行

Build 完了後、VM 上に omega の commands / skills / rules / agents がリンクされる。

**確認:** Cloud Agent を起動し、`/omega-mode` や `/verify-done` が slash から選べること。

### Step 5: PJ 固有の設定（任意）

| ファイル | いつ | 内容 |
|----------|------|------|
| `.cursor/rules/forge-models.mdc` | モデル割当を PJ ごとに変えたい | **ローカル:** `omega-sync` で正本 symlink（実ファイルは差し替え）。PJ だけ変えるなら `~/.cursor/rules/forge-models.mdc`。**Cloud:** 初回 install で repo にコピー（編集して commit 可） |
| `.cursor/skills/verify-<app>/` | 動作確認レシピがある | PJ 固有。omega には含めない。repo に直接置く |

### Step 6: 複数 PJ を一括セットアップ（任意）

`scripts/projects.txt` に PJ パスを1行ずつ書く:

```text
/path/to/project-a
/path/to/project-b
```

ローカル symlink の一括:

```bash
/path/to/cursor-rules/omega/scripts/omega-sync-all
```

Cloud テンプレは PJ ごとに `omega-cloud-init` を実行する（一括スクリプトは未提供）。

### セットアップ後の `.cursor/` の形

| パス | ローカル | Cloud | 備考 |
|------|----------|-------|------|
| `.cursor/commands/` | 実ディレクトリ。中の `*.md` は omega への symlink | VM 上で同じ形 | 共有。Cursor はディレクトリ symlink を index しない |
| `.cursor/agents/` | 同上 | 同上 | 共有 |
| `.cursor/rules/global.mdc` 等 | omega への symlink | 同上 | 共有 |
| `.cursor/rules/forge-models.mdc` | omega への symlink | 初回コピー | ローカルは正本追従。Cloud は PJ コピー。Task `model` の正本（未設定ロールは親チャットモデル） |
| `.cursor/skills/<共有>/` | omega への symlink | VM 上でリンク | 共有。`verify-change` を含む |
| `.cursor/skills/verify-<app>/` | PJ 固有の実ディレクトリ | PJ 固有の実ディレクトリ | install は実ディレクトリを上書きしない |
| `.cursor/environment.json` | — | commit 必須 | Cloud のみ |
| `.cursor/install-omega.sh` | — | commit 必須 | Cloud のみ |

### omega 更新時

| 環境 | 操作 |
|------|------|
| ローカル Desktop | 共有 path は symlink で即反映。skill 追加時や再リンクは `omega-sync` |
| Cloud Agent | 各 PJ の commit **不要**。次回 Build で `OMEGA_REF`（デフォルト `main`）の最新を取得 |

### Cloud 用環境変数（任意）

Dashboard → Cloud Agents → Secrets に設定するか、`.cursor/environment.json` の Build 環境で渡す。

| 変数 | デフォルト | 用途 |
|------|------------|------|
| `OMEGA_REPO` | `https://github.com/omegamaster86/cursor-rules.git` | omega 正本 repo |
| `OMEGA_REF` | `main` | ブランチ / tag |
| `GITHUB_TOKEN` | （なし） | private repo clone 用 |

---

## インストール（PJ へ symlink）— 詳細

正本は `cursor-rules/omega` です。各 PJ では **コピーせず symlink** で参照します。omega を更新するとリンク済み PJ に即反映されます。

### 1. スクリプトに実行権限を付ける（初回のみ）

```bash
chmod +x /path/to/cursor-rules/omega/scripts/omega-sync
chmod +x /path/to/cursor-rules/omega/scripts/omega-sync-all
chmod +x /path/to/cursor-rules/omega/scripts/omega-cloud-init
```

### 2. PJ へリンク

```bash
/path/to/cursor-rules/omega/scripts/omega-sync /path/to/your-project
```

PJ ルートから実行する場合:

```bash
/path/to/cursor-rules/omega/scripts/omega-sync .
```

### 3. 複数 PJ を一括リンク（任意）

`scripts/projects.txt` に PJ パスを1行ずつ書いて:

```bash
/path/to/cursor-rules/omega/scripts/omega-sync-all
```

### リンク後の `.cursor/` の形

| パス | 種類 |
|------|------|
| `.cursor/commands/` | 実ディレクトリ。中の `*.md` は omega への symlink |
| `.cursor/agents/` | 同上 |
| `.cursor/rules/global.mdc` 等 | omega への symlink |
| `.cursor/rules/forge-models.mdc` | omega への symlink（`omega-sync` で実ファイルは差し替え） |
| `.cursor/skills/<共有 skill>/` | omega への symlink（`verify-change` を含む） |
| `.cursor/skills/verify-<app>/` | PJ 固有の実ディレクトリ（上書きしない） |
| omega に無いローカル skill | そのまま残る |

omega に skill を追加したら、既存 PJ で `omega-sync` を再実行してください。

## インストール（Cloud Agent）— 詳細

Cloud Agent は Mac の home や repo 外 symlink を読めない。手順の概要は [各 PJ でのセットアップ手順](#各-pj-でのセットアップ手順) を参照。

### 1. PJ に Cloud テンプレを置く

```bash
/path/to/cursor-rules/omega/scripts/omega-cloud-init /path/to/your-project
```

### 2. commit & push

```bash
git add .cursor/environment.json .cursor/install-omega.sh
git commit -m "chore: add omega Cloud Agent install hook"
git push
```

### 3. Cloud Agent 環境を再 Build

Dashboard または Agents Window から環境を再 Build する。

### カスタム

| 変数 | デフォルト | 用途 |
|------|------------|------|
| `OMEGA_REPO` | `https://github.com/omegamaster86/cursor-rules.git` | omega 正本 repo |
| `OMEGA_REF` | `main` | ブランチ / tag |
| `GITHUB_TOKEN` | （なし） | private repo clone 用（Cloud Secrets に設定） |

`forge-models.mdc` は repo に無ければ omega テンプレからコピー。PJ 固有の `verify-*` skill は repo の `.cursor/skills/` に置き、install では触らない。

### 旧 cp 方式から移行する場合

旧運用で `.cursor/commands` や `.cursor/agents` が **ディレクトリ symlink**、または中の共有ファイルが **実ファイルのコピー** のときは、`omega-sync` を再実行してください。ディレクトリ symlink は実ディレクトリに置き換わり、各 `*.md` が正本への symlink になります。omega に無いローカル command / skill（PJ 固有の `verify-<app>` を含む）は残して問題ありません。共有名の実ファイルコピーが残っていると、そのファイルだけ正本に追従しません。

## 使い方

| シーン | 使うもの |
|--------|----------|
| 軽い修正・質問 | 通常チャット（`global.mdc` のみ） |
| 本格的な実装・調査 | `/omega-mode`（プロダクト方向が未確定なら先に `/plan-interview`） |
| 計画・用語のすり合わせ | `/plan-interview` |
| 呼び方が定まらない | `/reframe` |
| ファイル調査 | `/file-brief` |
| 流用チェック | `/reuse-check` |
| リファクタ・削減チェック | `/refactor-check` |
| エージェント向け散文の削減 | `/no-prose` |
| コード仕上げ（挙動不変） | **`code-simplifier`** スキル |
| 完了前検証 | `/verify-change`（入口。最後は `/verify-done`） |
| PJ の動作確認レシピ | `/verify-change` が必要なら `/create-verification-skill` または `/maintain-verification-skill` を実行する |
| PR レビュー | `/agent-review` |
| セキュリティ監査（明示依頼） | `/code-security` |
| モデル設定 | `rules/forge-models.mdc` を編集 |

## モードの関係

- **通常モード**: `global.mdc` が適用。タスク分析・実行結果報告フォーマットあり。
- **omega-mode**: `/omega-mode` コマンド起動時、`commands/omega-mode.md` と `skills/forge-mode/`（原則は `skills/principle-*/`（24 本））が `global.mdc` より優先。起動直後に **Intent gate**（Align vs Ship）。`blocked` ならプレイブックに入らず `/plan-interview` へ。原則24本 + プレイブック + 検証重視。完了前検証の入口は **`/verify-change`**。判定の正本は **`/verify-done`**。ユーザー操作の証明レシピは、その入口が **`/create-verification-skill`** または **`/maintain-verification-skill`** を実行する。検証・層配線は genai ドメインスキル、リファクタ調査は `/refactor-check` が正本。

コマンド（入口）は **`/omega-mode`**、スキル（原則・プレイブック本体）は **`forge-mode`** です。

## genai と pstack、mattpocock の統合方針

| 衝突 | 解決 |
|------|------|
| `typescript-best-practices` | 採用せず **`web-coding-standards`** を使用 |
| pstack `interrogate` | 未採用。**`/agent-review`** スキルを使用 |
| pstack `arena` | 未採用。**`multi-agent-candidates`**（`/architect` 経由可） |
| pstack `show-me-your-work` | 未採用。**`decision-log`**（Notion）を監査正本 |
| pstack `teach` / `automate-me` / `bro` | 採用（`omega/skills/teach`、`automate-me`、`bro`） |
| pstack `correct` / `no-prose` / `benchmark-checklist` | 採用（`omega/skills/correct`、`no-prose`、`benchmark-checklist`）。原則 **explain-the-number** は `principle-explain-the-number` |
| `poteto-agent` | **`forge-agent`** にリネーム |
| `cursor-team-kit`（deslop, control-*） | 未導入時は skip、手動 verify で代替 |
| grilling vs never-block | **Intent gate。** Align は `/plan-interview`（→ `grilling` の frontier ラウンド）。Ship は `/omega-mode`。同じターンで両方オンにしない |

詳細は `skills/forge-mode/SKILL.md` の **ルーティング** と **Intent gate** を参照。

## スキル一覧

`skills/README.md` を参照。

## 由来

- `genai/` — Next.js / Supabase コーディング規約
- `plugins-main/pstack/` — エンジニアリングワークフロー（[cursor/plugins](https://github.com/cursor/plugins) のミラー **0.15.25**、`poteto-*` は `forge-*` に改名）。omega の forge 系は **0.15.25 相当**を統合方針に沿って port（genai 差し替え・Intent gate・日本語ガイドは omega 独自）
- `openai-plugins/` — Codex プラグイン正本（[openai/plugins](https://github.com/openai/plugins) の **git submodule**）。参照パスは `openai-plugins/plugins/`（[main/plugins](https://github.com/openai/plugins/tree/main/plugins)）。Cursor プラグインは `plugins-main/` を参照
- `claude-plugins-official/` — Claude 公式プラグイン正本（[anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) の **git submodule**）。例: `claude-security` → `omega/skills/code-security/`、`code-simplifier` → `omega/agents/code-simplifier.md` + `omega/skills/code-simplifier/`（同期: `skills/code-simplifier/scripts/sync-from-upstream.sh`）
- `yomiyasu/` — AI 生成日本語の推敲（[nanaism/yomiyasu](https://github.com/nanaism/yomiyasu) を **git submodule**）。Cursor 向けは `omega/skills/yomiyasu/` に抜粋同梱。同期: `scripts/sync-from-upstream.sh`（[README.md](../README.md)）
- `mattpocock-skills/` — [mattpocock/skills](https://github.com/mattpocock/skills/tree/main/skills) の `skills/` ミラー（repo 直下。omega 更新は上流 main を直接参照可）。omega 採用: **`grilling`** / **`grill-me`**、`tdd`、`teach`（ワークスペース部）、**`diagnosing-bugs`**、**`domain-modeling`**。grilling 同期: `omega/skills/grilling/scripts/sync-from-upstream.sh` + 各スキル `references/UPSTREAM.md`

参考
https://github.com/mattpocock/skills/tree/main/skills 
https://github.com/cursor/plugins/tree/main/pstack 
https://github.com/openai/plugins/tree/main/plugins
https://github.com/nanaism/yomiyasu







