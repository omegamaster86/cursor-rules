### Eval

**実験設計を自分が持つ。計画、blind、実行、合成。** 変更の規模に合わせて設計を縮尺する。機械的 fix ではフル eval を skip し、マージ判断を変えうるコントロールだけ使う。

**blinding の Non-negotiables:**

- candidate が見る directory、file、prompt に `eval`、`test`、`judge`、`experiment`、`rubric`、`score`、`compare`、`benchmark`、`candidate`、`multi-agent-candidates` を入れない。
- candidate prompt は organic user request に見える。goal を述べ、meta は述べない。
- chain-eliciting cue なし。どの skill、principle、file を適用したか列挙させない。design notes は一般に求め、chain-following は code shape から grade。self-report からではない。
- directory と slug 名を sanitize。ユーザーが選びそうな project 形の名前。
- candidate に他 candidate の存在を言わない。
- judge は judging だと知ってよいが、出力は sanitized label だけ。model 名は見ない。
- 2 variant 比較：1 judge が 1 scale で両 set を single pass で score。どちらの set か blind。pairwise 判定では A/B の提示順を 2 pass で入れ替え（順序 flip は tie として数える）し position bias を打ち消す。勝者が単に長いだけでないか verbosity bias を確認する。

**Steps:**

1. **Frame と preregister.** 実行前に variant、task、採点チェック、除外ルール、promote 閾値を freeze する。同一 `(task, model)` セルで未改変 control arm と variant をペアする。過剰発火や無関係作業の bloat がありうる編集なら negative-control task を追加する。多段落編集なら ablation（最小部分集合または leave-one-out）で死んだ条項が乗らないようにする。先に deterministic な振る舞いチェックを定義し、judge が採点する主観次元だけ 3–6 基準の rubric を書く。両方 candidate からは伏せる。
2. **Set up sanitized environments.** variant を入れた candidate ごとの working dir。organic task が持つ context を植える：project skeleton、candidate が自然に読む skill。
3. **Organic prompt を書く。** ユーザーが打つ内容。何を測っているかの leakage なし。scale up の前に baseline を一度 pilot し、ceiling / floor 効果を除外する。
4. **multi-agent-candidates** skill の Phase B に沿い、異なる model で N 並列 candidate を spawn。各々独自 sanitized dir。同一 `(task, model)` セルごとに同一 prompt。確率的分散で verdict が flip しうるときはセルあたり独立 trial を `k >= 2`（spread または `pass^k` を報告し、ノイズ内の差は inconclusive とする）。dispatch・poll・結果梱包だけのサブエージェントは `forge-mode/references/task-model-resolution.md` に沿ってジョブ向けの reasoning レベルを選ぶ。
5. **先に deterministic に採点し、続けて blinded judge を1つ spawn** する（自社 vendor 以外。**multi-agent-candidates** skill の Phase C。deterministic チェックだけで outcome が決まるときは judge を skip）。judge は sanitized label と主観 rubric だけ。model 名は見ない。
6. **manipulation adherence と contamination を transcript で検証（self-report ではない）。** 各 candidate の local transcript を active workspace の `agent-transcripts/` 下で読む（system prompt がこの path を名指す）。`~/.cursor/projects/*/` を glob しない。workspace 境界を越え unrelated project の private chat を読む。treatment が variant を開いたこと、control が sibling variant・git history・他 run を読まなかったことを確認する。chain-following は実際に開いた file と output shape から grade し、self-report は使わない。dropout や non-adherence があるときは per-protocol スライスより前に intention-to-treat 総数を報告する。
7. **全 candidate 出力を end to end で自分で読む。** judge verdict と比較する。不一致は model bias または rubric の曖昧さ。出力品質が人間可読 prose や judgment のときは、オペレーターが直接品質を判断できる blinded baseline-vs-variant ペアを含める。合成する。

**Reply:** テスト中 variant、checks と rubric、per-candidate notes、judge verdict（実行した場合）、blinded pairs（prose / judgment が重要なとき）、合成、variant を promote / trim / reject すべきかの recommendation。