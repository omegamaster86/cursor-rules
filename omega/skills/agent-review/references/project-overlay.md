# Project overlay（親・任意）

対象 PJ に追加のレビュー観点があるときだけ使う。汎用レーンの分担・重大度・出力形式は変えない。

## 探すパス

対象 PJ の git ルートから、次の **実ファイル** だけを見る。

`.cursor/review/agent-review-overlay.md`

- symlink 先の omega 正本や、`.cursor/skills/agent-review/` 配下は見ない。
- ファイルが無い、空、読めないときは overlay なしとして続行する。エラーにしない。推測で観点を足さない。

## 親の手順

1. 上記パスの有無を確認する。
2. あれば全文を読み、`project_overlay` として親コンテキストに保持する。
3. 無ければ `project_overlay` は空。以降の手順は overlay 導入前と同じ。
4. overlay があるときだけ、レーン A / B / C の起動プロンプトへ `coding_guidelines` として **全文** を渡す。要約して渡さない。
5. overlay があるとき、正しさレーンは一致確認のために、同じ値を使う **未変更の兄弟ファイルを読んでよい**。指摘の根拠は差分に置く。
6. 統合レポートの `## Inputs` に `Project overlay: loaded | none` を書く。`loaded` のときはパスも書く。

## やらないこと

- overlay が無い PJ で、このファイルの存在を理由に追加観点を創作すること
- overlay を理由にレーンを増やすこと
- overlay 本文を omega 正本へコピーすること
