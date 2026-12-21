# visualize-omega

`.cursor/skills`、`.cursor/commands`、`forge-mode/playbooks` の関係図を、テンプレートから作り直して PJ ルートの `skills-commands-map.html` に上書きする。前回の HTML は差分更新しない。

## 手順（エージェント）

1. **PJ ルート**で次を実行する。

```bash
if [[ -L .cursor/commands ]]; then
  OMEGA_ROOT="$(dirname "$(readlink .cursor/commands)")"
elif [[ -L .cursor/commands/visualize-omega.md ]]; then
  OMEGA_ROOT="$(cd "$(dirname "$(readlink .cursor/commands/visualize-omega.md)")/.." && pwd)"
else
  echo "cannot resolve omega root from .cursor/commands" >&2
  exit 1
fi
node "$OMEGA_ROOT/scripts/visualize-omega.mjs" .
```

omega の場所が取れないときは、omega のパスを指定する。

```bash
node /path/to/cursor-rules/omega/scripts/visualize-omega.mjs .
```

2. 標準出力のノード数・エッジ数を短く報告し、`skills-commands-map.html` のパスを示す。
3. 凡例・ホバー・起動バッジを変えるときは `scripts/visualize-omega.template.html` と `scripts/visualize-omega.mjs` を直し、同じコマンドで HTML を作り直す。生成済み HTML は手で直さない。
4. **コミットはユーザーが依頼したときだけ**。

## 人間向け（ターミナル）

```bash
if [[ -L .cursor/commands ]]; then
  OMEGA_ROOT="$(dirname "$(readlink .cursor/commands)")"
else
  OMEGA_ROOT="$(cd "$(dirname "$(readlink .cursor/commands/visualize-omega.md)")/.." && pwd)"
fi
node "$OMEGA_ROOT/scripts/visualize-omega.mjs" .
```

成果物は PJ ルートの `skills-commands-map.html`。ブラウザで開く。


