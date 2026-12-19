# セットアップ

正本は `cursor-rules/omega`。各 PJ は symlink で参照します（[omega README](../../README.md) の手順）。

## ローカル Desktop

```bash
chmod +x /path/to/cursor-rules/omega/scripts/omega-sync
/path/to/cursor-rules/omega/scripts/omega-sync /path/to/your-project
```

（`cursor-rules` を pull してから `.cursor` に symlink を張る。初回セットアップも更新も同じコマンド。）

Cursor で `/omega-mode` と `/plan-interview` が選べれば OK。

Cursor では `/sync-omega`（[commands/sync-omega.md](../../commands/sync-omega.md)）でも同じことを依頼できる。

## Cloud Agent

```bash
/path/to/cursor-rules/omega/scripts/omega-cloud-init /path/to/your-project
```

`.cursor/environment.json` と `install-omega.sh` を commit し、環境を Rebuild。

## モデル設定

```text
/setup-forge
```

利用可能な Task モデルを検出し、`forge-models.mdc` にロール別の割当と budget を書きます。手編集も可（`.cursor/rules/forge-models.mdc`）。

## 動作確認レシピ（任意）

今回の変更を証明する入口は `/verify-change`。ユーザー操作の `verify-<app>` が必要なら、その skill が作成または保守を実行する。完了ゲートは常に `/verify-done`。

次: [Align と Ship](./02-align-and-forge.md)
