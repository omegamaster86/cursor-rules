# visualize-omega

`.cursor/skills`、`.cursor/commands`、`forge-mode/playbooks` の関係図を、テンプレートから作り直して PJ ルートの `skills-commands-map.html` に上書きする。前回の HTML は差分更新しない。

## 手順（エージェント）

1. **PJ ルート**で次を実行する。

```bash
OMEGA_ROOT="$(dirname "$(readlink .cursor/commands)")"
node "$OMEGA_ROOT/scripts/visualize-omega.mjs" .
```

`.cursor/commands` が symlink でないときは、omega のパスを指定する。

```bash
node /path/to/cursor-rules/omega/scripts/visualize-omega.mjs .
```

2. 標準出力のノード数・エッジ数を短く報告し、`skills-commands-map.html` のパスを示す。
3. 凡例・ホバー・起動バッジを変えるときは `scripts/visualize-omega.template.html` と `scripts/visualize-omega.mjs` を直し、同じコマンドで HTML を作り直す。生成済み HTML は手で直さない。
4. **コミットはユーザーが依頼したときだけ**。

## 人間向け（ターミナル）

```bash
node "$(dirname "$(readlink .cursor/commands)")/scripts/visualize-omega.mjs" .
```

成果物は PJ ルートの `skills-commands-map.html`。ブラウザで開く。
