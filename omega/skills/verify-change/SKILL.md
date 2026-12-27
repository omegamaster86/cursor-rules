---
name: verify-change
description: "今回の変更が動くことを証明する入口。ユーザー操作が要るときだけ verify-* の作成・保守・Drive を先に行い、最後は /verify-done の表。PR 前と完了宣言の前に /verify-change。差分レビューは /agent-review。"
disable-model-invocation: true
---

# Verify change

分岐だけを持つ。手順は各正本を読んで実行する。ここへ再掲しない。

同期後のパス。このリポジトリでは `omega/skills/` と `omega/commands/` の同じファイル。

| 経路 | 正本 |
|------|------|
| レシピが無い | `/.cursor/skills/create-verification-skill/SKILL.md` |
| map が古い | `/.cursor/skills/maintain-verification-skill/SKILL.md` |
| 完了判定 | `/.cursor/skills/verify-done/SKILL.md` |
| 操作手順 | 選んだ `/.cursor/skills/verify-*/SKILL.md` |

## やらないこと

- `/agent-review` を起動しない。差分のレビューはあの skill。
- PR を開かない。PASS のあとで PR が要るときは `opening-a-pr`。
- プロダクトコードを編集しない。壊れた挙動は FAIL として残す。
- maintain が検証 skill だけの PR を出す手順は、あの skill に任せる。プロダクト変更の PR はここでは作らない。

## 1. スコープ

対象は会話のタスク、または `git diff`（base の指定が無ければ `origin/<base>...HEAD`）。成功条件を 1 文で書く。

ユーザーが触って結果が変わる経路が diff にあるかで分ける。

- **操作経路なし。** ドキュメント、コメント、設定だけ。または挙動が変わらない型・リネーム・import 整理。作成も保守も Drive もせず、経路は `verify-done-only`。Step 4 へ。
- **操作経路あり。** UI、CLI/TUI、desktop、API、mobile など。Step 2 へ。

## 2. 検証 skill を選ぶ

作業中リポジトリの `.cursor/skills/verify-*/` のうち、本文に Launch と Drive があり `features/` があるもの。

- 候補が複数で、今回の diff の app が決まらない。ユーザーに 1 つだけ聞く。
- 候補が無い。`create-verification-skill` を全文読み、その手順で `verify-<app>` を作る。戻ったら Step 3。経路は `create`。seed された map に、今回の diff が変える feature のファイルが無いときは、map にあるファイルと同じ節構成でその feature を 1 ファイル足してから Drive する。到達手順がソースから取れないときは足さず、Step 4 の PARTIAL の理由にする。
- 候補が 1 つ、またはユーザーが名指した。Step 3。

## 3. Drive

選んだ `verify-*` の SKILL.md を全文読む。Drive するのは、今回の diff が触る feature だけ。全 feature の live はここでは繰り返さない。

map が古いかは、触る feature ごとに見る。

- `features/` にファイルが無く、diff が変えるユーザー向けの画面・route・command のソースパスがある。
- feature ファイルが名指す route、command、selector が、今のソースに無い。

どちらかなら `maintain-verification-skill` を全文読み、その手順を実行する。経路は `maintain`。編集してよいのは検証 skill のディレクトリだけ。product gap は直さず、Step 4 では FAIL。outcome が `blocked` なら Drive を続けず Step 4 で PARTIAL。`clean` または `changed` で、触る feature の live が証拠付きで済んでいるなら、同じ Drive は二度しない。その証拠を proof に使う。

map が合っているときは経路 `drive`。その skill の Launch、Doctor、Drive の順で、触る feature だけ実行する。証拠は skill が名指す場所に残す。cleanup で証拠を消さない。

## 4. 完了判定

`verify-done` を全文読み、Step 0 から Step 4 まで実行する。Tier、TypeScript の typecheck、proxy 禁止はそちらに従う。この skill は合格条件を足さない。

操作経路を Drive したときは、その実行を proof の 1 行にする。

最終報告は、経路を 1 行書いたあとに verify-done の結果表だけ。

```text
route: drive | create | maintain | verify-done-only
```

FAIL または PARTIAL のまま完了と言わない。
