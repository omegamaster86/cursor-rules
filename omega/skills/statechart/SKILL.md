---
name: statechart
description: "TLA+ の状態遷移、または Lean 4 の証明を Mermaid で描く。TLA+ の各バグはルールを破る状態への番号付き青枠パス。Lean 4 は補題グラフ、証明木、sorry・失敗ステップ・未証明・native・独自公理。/statechart。"
disable-model-invocation: true
---

# Statechart

チャートは、読む人の言葉で、システムが状態間をどう動くか、または Lean 4 の証明がどう組まれているかを示す。その読者（reader）が振る舞い、または証明が正しいか判断する。

## 実行

`scripts/statechart` は `scripts/statechart.ts` を、Node 22.18〜22.x、Node 23.6 以降、Bun 1.1.5 以降、または Deno 2.0 以降で動かす。ネイティブ Windows では Node 22.18〜22.x、または Node 23.6 以降で `node --disable-warning=ExperimentalWarning <skill dir>/scripts/statechart.ts` を実行する。最初の位置引数が TLA+ か Lean 4 かを決める。`--out DIR` はどちらのモードでも新規または空のディレクトリにする。

### TLA+

repo 外の scratch で作業する。TLA+ spec と config を書き、次を実行する。

```sh
<skill dir>/scripts/statechart SPEC.tla [--config FILE] [--view FILE] [--out DIR]
```

初回実行は mise で TLC と Java を入れ、ネットワークが要る。`--tactics` は `.lean` だけに効き、`.tla` では exit 2。

### Lean 4

Lean `v4.34.1` にピンした `.lean`、または `lean-toolchain` の無い単体 `.lean` に対して実行する。

```sh
<skill dir>/scripts/statechart FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]
```

- `THEOREM` は `FILE.lean` 内の完全な宣言名、または一意なドット付き接尾辞。unsafe 宣言と theorem 以外の定義は exit 2。
- `--out` は repo 外の scratch を指す。省略時は `FILE.lean` の隣に `<short-theorem>-proof` を書く。
- `--view FILE` は平易語の view を `lemmas.mmd` と `proof.mmd` に当てる。
- `--tactics` は `proof.mmd` の箱に生の Lean tactic 行を出す。
- `--config` は TLA+ だけに効き、`.lean` では exit 2。
- ツールチェーンは `LEAN_SYSROOT`、パッケージルートから PATH 上の `lean` と `lake`、それからピン済み mise の `http:lean`（`v4.34.1`）の順で探す。解決したバイナリはすべて `v4.34.1` を報告すること。別ピンや別バージョンは exit 2。
- Lake パッケージ上の実行は、その場で `lake setup-file` を呼ぶ。`lake setup-file` は gitignore される `.lake/` を書き、manifest が無ければ `lake-manifest.json` を作ることがある。`.lake/` を checkout に残さないため、先にパッケージを一時ディレクトリへコピーする。

## Spec を書く

- 読者が合意するルールを INVARIANT として 1 つずつ書く。画面、結果、保存値、メッセージなど任意の状態について書ける。ルール用の変数が無ければ追加する。ルールを弱めて成立させない。
- `Next` は action の disjunction にする（例: `YouPressPlay \/ YouPressStop`）。そうしないと TLC は各ステップを `Next` と名付ける。
- 出矢印の無い状態は `NoDeadlock` を破る（正しい終端状態でも同様）。同名の INVARIANT または PROPERTY があるときはルール名は `CHECK_DEADLOCK`。終端状態だけで真になり何も変えない action を `Next` に足し（例: `Done == phase \in {"paid", "failed"} /\ UNCHANGED vars`）、`step()` でラベルを付ける。

## チャートを選ぶ

判断が要る作業はエージェント側: 各状態・矢印の言葉、フェーズと色、タイトル、読者向けレポート。view モジュールに書き、`--view` で渡す。

読者の言葉を出すには view が `state(vars)` を export する。戻り値の形でチャート形式が決まる。

- 文字列 → フラット: `export const state = (v) => (v.paid ? "Paid" : "Paying");`
- 配列 → 親状態: `export const state = (v) => v.main.split(".");`
- オブジェクト → キーごとに並行 region: `export const state = (v) => ({ Playback: v.playback, Volume: v.volume });`

状態ラベルは読者が見える・気にすること（「Paying」「Lease held, write pending」）。変数名はラベルに入れない。`vars` では TLA+ sequence は 1 始まりキーのオブジェクトなので `v.pc[1]` は `pc[1]`。set は配列。

view は `step(action, from, to)` も export できる。TLC の action 名とステップ前後の値を受け、矢印ラベルを返す。ユーザーに見える出来事として書く（「you press play」「the connect fails」）。コード名や TLA+ action 名を書かない。チャート上同じ終わり方の action は同じラベルにして 1 本の矢印を共有する。

ステップが条件付きだけのとき、読者の言葉で `[...]` をラベル末尾に付ける（例: `you press play [while the file loads]`）。regions チャートでは、他 region の条件をその region のラベルの言葉で矢印に書く（例: `[when Offline]`）。角括弧はそれを置き換え、同じ見た目の 2 本の矢印になりうる。regions チャートでは **他 region の条件を角括弧で書かない**。ラベルに出ない値が分岐を決めるときは結果をラベルに書く（例: `the roster read fails`）。

さらに export できるもの:

- `group(vars)` — フェーズ名。各チャート状態は group の色を付ける。1 ラベルの背後の model 状態が異なる group なら色なし。
- `colors` — group 名から CSS class。
- `title` — チャート上部の文字列。

コマンドは model 状態ごとに `state()` と `group()` を高々 1 回、ステップごとに `step()` を高々 1 回呼ぶ。チャートとレポートはその答えだけを使う。各関数は引数だけに依存させる。

同じラベル内に留まるステップは描かない。読者が見る必要があるならラベルを分割する。

矢印はおおよそ 20 本以下を目標。まず `state()` を粗く。同じ振る舞いの値は 1 ラベルにまとめ、読者に不要な詳細（戻りが何も変えない in-flight など）は落とす。バグ path の各状態と各 mark は残す。merge で `breaks` が `mayBreak` になると、どこでルールが破れるか隠れる。異なるルールを破る 2 状態は merge しない。まだ busy なら、不要なステップ（全状態にある reset、他矢印と同じ意味のステップ）で `step()` が `null` を返して隠してよい。隠すときのルール:

- 各チャート状態は開始状態から矢印で到達可能。
- model で出矢印があるチャート状態には、少なくとも 1 本出矢印を残す。
- 1 本の矢印のステップは全部隠すか、全部残す。一部だけ隠すと条件が狭くなる。
- 引き渡しで、チャートが隠したステップを述べる。

## レポートを読む

- ルールを破る状態は class `breaks`。背後の model 状態の一部だけが破るときは `mayBreak`。Legend は mark ごとのルール名。2 ルールが破れるときは 1 mark に両方の名前が出るので、引き渡しでどの状態がどのルールか述べる。regions チャートでは、その組み合わせの region 状態すべてがルールを破れうるとき mark が付く。組み合わせが破れうるのに mark が無いなら、その組み合わせの各状態に mark。
- TLC はルールを破った状態を通過するので、チャートはバグの後の状態も示す。
- バグを通過するため、状態数に上限の無い model は終わらないことがある。定数を小さくするか CONSTRAINT を足す。
- VIEW または SYMMETRY があると、TLC が同一視する状態は 1 つに数えられ、チャートも 1 状態で描く。矢印は到達先ではなくその状態へ向かうことがあり、レポートがそう言う。
- CONSTRAINT または ACTION_CONSTRAINT を過ぎた状態では TLC はルールをチェックするが、その状態を探索したり deadlock を見ない。ルールへの最短 path がそこで終わるとき、チャートはその状態を描き、レポートが path を出す。bound より先の他状態は描かない。その状態の deadlock は出ない。ACTION_CONSTRAINT で除外されたステップの後も TLC はルールをチェックする（別経路で次状態に着いても）。最短 path がそのステップで終わるとき、チャートはそのステップを描く。
- コマンドは書かれた config のまま 1 worker で TLC する。ルールが破れたらそのルールを外して TLC を繰り返し、破れが無くなるまで。最初の破れの後、各 run は distinct 状態 100,000 で止め、巨大 model の無限実行を防ぐ。bound または error で止まった run があるルールはレポートの "Rules not checked" に載り、チャートに mark しない。未チェックのルールは成立も破れもありうる。チェックするには破れているルールを config から外すか model を小さくする。bound は変数順を変える module を足すので、property の counterexample は bound 無し run と異なりうる。
- `tlc.out` は書かれた config で TLC が出したもの。破れたルールの bug path がチャートに無いとき、`tlc-RULE.out` はそれを見つけた run の出力。TLC が最初の warning を 2 回出すとき、plain TLC は 2 行だが `tlc.out` は 1 行（このコマンドが読む出力に 2 行目が無い）。Java が `-XX:+UseParallelGC` のときだけ。それ以外は TLC のその flag 勧告が 1 回だけ出る。

## Lean 4 のワークフロー

1 回の実行は `FILE.lean` を 1 回 elaborate し、`--out` に最大 4 ファイルを書く。

- `lemmas.mmd` は定理の依存を `flowchart TD` で描く。ノードは 60 個まで。各補題は、語または節の境界で切った docstring の要約を短い名前の上に置く。凡例は `Arrows mean uses`。実線はコンパイラ補助を横切るだけ。点線の `via def` はユーザーの definition、opaque、inductive を横切る。太い辺は未証明への最短 path。
- `proof.mmd` は tactic ステップがあるとき証明木を `flowchart TD` で描く。ブロックは 40 個まで。箱は型と binder の前文を省き、`mp.` のような親の接頭辞の繰り返しを落とす。標準の case タグ `mp`、`mpr`、`inl`、`inr`、`zero`、`succ`、`nil`、`cons`、`true`、`false` は平易語にする。`--tactics` が無いとき、箱は生の tactic を出さず、主張、新しい局所仮定、呼んだ補題、結果（`Proven`、`Unproven gap (sorry)`、`Failing step`、`Open goal`、`Depends on unproven gap`）を出す。
- `report.md` は監査の判定、未証明への最短 path、公理の全リスト、切り詰めない仮説、ゴール、ブロックごとの tactic、補題の文、対象定理に絞った Lean の診断を載せる。
- `facts.json` は `scripts/lean/Extract.lean` が出す `format: 1` の JSON。

### Lean 4 の view

平易語のタイトル、主張の要約、group 名、分岐の説明を `--view FILE` に書く。

- `title` は文字列、または `{ lemmas?: string, proof?: string }`。
- `lemma(info)` は平易語の文字列、`{ label, group?, hide? }`、きれいな補助補題を隠す `null`、または `undefined`。
- `group(info)` は生のモジュール名を置き換える平易語の subgraph タイトル、`null`、または `undefined`。
- `branch(info)` は証明木ノードの平易語、または `{ label, detail? }`。`info` は安定した `id`（`"root"`、`"root.0"` など）に加え、`goal`、`newHyps`、`tactics`、`lemmas`、`status`、`caseTag`、`rawCaseTag`、`depth`、`isRoot`、`isLeaf`、`times` を持つ。`times > 1` でゴールの違う分岐を畳むとき、`info.goal` は `""`、`info.newHyps` は空。
- `caseLabel(tag, info)` は分岐の辺ラベルの平易語、または `undefined`。

コンパイラは次の 3 つを守る。

- view は対象定理、`sorry` または失敗ステップのあるノード、独自公理、native 計算のノード、未証明のギャップまたは公理に依存する補題を隠せない。隠そうとすると exit 2。
- view は信頼クラスを変えたり、未証明の分岐を緑にしたりできない。status class、赤や琥珀の形、太い辺、信頼バッジは常に Lean の facts から来る。
- view がきれいな補助補題を隠すとき、コンパイラは推移的な依存辺を橋渡しし、公理はすべて残すので `checkAxioms` は `Lean.collectAxioms` と一致したままになる。隠した数はチャートの凡例と `report.md` に書く。

### 終了コードと信頼の境界

- exit `0` は、閉じた証明で、使う公理が高々 `propext`、`Classical.choice`、`Quot.sound` であること。
- exit `1` は監査の指摘。`sorry`、対象定理の失敗ステップ、開いたゴール、`native_decide` や `Lean.ofReduceBool` のような未検査の native、独自公理。
- exit `2` は、引数が不正、`--view` の export か健全性違反、未対応の Lean ピン、`module` ヘッダのファイル、定理が無いまたは曖昧、`checkAxioms` または `checkTree` の不変条件の失敗。
- exit `130` または `143` は `SIGINT` または `SIGTERM`。worker のプロセスグループを殺し、何も書かない。

tactic の抽出はパッケージのコードを elaborate する。Lean のチャートは証明の説明であり、単独のビルドや公理検証のゲートの代わりにはならない。

## チャートを見せる

TLA+ は `chart.mmd`、Lean 4 はまず `lemmas.mmd`、任意の掘り下げとして `proof.mmd` を、`mermaid` コードブロックで見せる。

TLA+ のチャートは config のまま TLC で数えた 500 状態の budget がある。それを超えると、破れるルールへの path だけ描く。破れが無いとき `chart.mmd` は書かない。各ルールはまだチェックし、レポートに状態数と各 bug path がある。全体グラフを見るには model を小さくする。

画像化は Pele。ユーザーが画像を求める、またはテキストでは読めないほど大きいときは `references/render.md` に従う。ユーザーが別 renderer を求めない限り、他を使わない。

## 引き渡し

決定者に各チャート、Mermaid テキスト、新しい `--out` フォルダで再生成するコマンドを渡す。

- TLA+ はバグごとに 1 行: ルール、そのルールの読者向け文、レポートが付けた番号の path。model が省いていることと、`--view` が隠したステップを述べる。
- Lean 4 は平易語の補題チャート `lemmas.mmd` を先に出し、`proof.mmd` は任意の掘り下げとして添える。`report.md` の未証明 path と exit の判定を列挙し、`--view` が隠した補助補題があれば述べる。

TLA+ の model がコードを記述しているとき、各 bug path を実コードで replay する（テストまたは live repro、action 1 ステップずつ）。バグが起きなければ、証明するまで model が誤りとみなす。
