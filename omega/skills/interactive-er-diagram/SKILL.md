---
name: interactive-er-diagram
description: データベースやスキーマ定義から、単体HTMLのインタラクティブな全体ER図（ダークテーマ・IE記法・ホバーハイライト）を生成する。レガシーDBの可視化、情報スキーマ調査、マイグレーション／ORMスキーマの整理時に使用。
disable-model-invocation: true
---

# インタラクティブ ER 図

データベースのテーブル関係を、**ビルド不要の HTML 1 枚**で業務ドメイン別に並べた全体 ER 図として出力する。カラムは出さず、テーブルをノードとして表示する。ホバー（およびクリック固定）で関連テーブルとリレーション線だけを強調する。

## いつ使うか

- レガシーシステムのテーブル構造を関係者に説明するとき
- FK が不完全な DB で、実データと命名規則から関係を整理するとき
- マイグレーション・Prisma / Drizzle / Rails / Laravel スキーマから関係を俯瞰するとき

## 成果物

| ファイル | 説明 |
|----------|------|
| `er-data.json` | 中間データ（テーブル・ドメイン・リレーション） |
| `er-diagram.html`（任意名） | ブラウザで開く最終 HTML（`template.html` + JSON） |

スキル同梱の正本:

- `template.html` — 描画テンプレート
- `scripts/embed-data.mjs` — JSON を埋め込んで HTML を生成
- `assets/sample-data.json` — ダミーデータ
- `example.html` — サンプル描画結果

```bash
node <skill dir>/scripts/embed-data.mjs \
  --data er-data.json \
  --out er-diagram.html
```

## 手順

### 1. スキーマを調べる

**DB に読み取り接続できるとき**（優先）:

- テーブル一覧・件数: `information_schema.tables` または各 DB のメタデータ
- 外部キー: `information_schema.referential_constraints` / `key_column_usage`（MySQL・PostgreSQL・SQL Server など）
- 制約名と列名を突き合わせ、リレーション候補を列挙する

**DB に接続できないとき**:

- SQL マイグレーション、DDL、`schema.rb`、`structure.sql`
- ORM: Prisma `schema.prisma`、Drizzle スキーマ、TypeORM entities、Laravel migrations など

**レガシーで FK が無いとき**:

- `〇〇Id` / `〇〇_id` / `FK_〇〇` などの命名規則から親テーブルを推測する
- 推測リレーションは JSON の `inferred: true` と `note` を付け、図上は破線にする
- ユーザーへの報告でも「推測」と明記する

### 2. 件数と多重度を実データで確認する

**読み取り専用**のクエリのみ使う。書き込み・DDL は行わない。

親子の候補 `(子.FK列 → 親.PK列)` ごとに、次を確認する。

1. 子テーブルで FK 列が NULL の行があるか → あれば「0」をカーディナリティに含める
2. 同じ FK 値が子に複数行あるか → あれば子側は `many`
3. 親 1 件あたり子が高々 1 件か（`GROUP BY fk HAVING COUNT(*) > 1`）→ 1 なら子側は `one` または `zeroOrOne`

JSON のカーディナリティ値:

| 値 | 意味（IE 記法） |
|----|----------------|
| `one` | ちょうど 1 |
| `zeroOrOne` | 0 または 1 |
| `many` | 0 以上（多） |

`verified: true` は上記クエリで確認できたときのみ付ける。

PostgreSQL の例:

```sql
-- 子 PurchaseOrderLine の ProductId が複数行に現れるか
SELECT "ProductId", COUNT(*) AS cnt
FROM "PurchaseOrderLine"
WHERE "ProductId" IS NOT NULL
GROUP BY "ProductId"
HAVING COUNT(*) > 1
LIMIT 5;
```

### 3. ドメイン分類と日本語呼び名

業務のまとまり（発注・商品・顧客など）で `domains` を定義し、各テーブルを `domainId` に割り当てる。

- `physicalName`: DB 上のテーブル名
- `labelJa`: 業務文書・画面で使われる呼び名
- `count`: `SELECT COUNT(*)`（大きいテーブルは概算でもよいが、わかる場合は正確に）

**孤立テーブル**（どのリレーションにも載らない表）も `tables` に残し、ノードに「孤立」と表示する。

### 4. 中間 JSON を書き、HTML を生成する

`assets/sample-data.json` を雛形に `er-data.json` を書く。

```json
{
  "meta": {
    "title": "〇〇システム 全体ER図",
    "description": "短い説明（データソース・推測の有無）",
    "generatedAt": "YYYY-MM-DD"
  },
  "domains": [{ "id": "product", "label": "商品" }],
  "tables": [{
    "id": "ProductMaster",
    "physicalName": "ProductMaster",
    "labelJa": "商品マスター",
    "count": 14051,
    "domainId": "product"
  }],
  "relations": [{
    "from": "PurchaseOrderLine",
    "to": "ProductMaster",
    "fromCardinality": "many",
    "toCardinality": "one",
    "verified": true
  }]
}
```

- `tables[].id` と `relations` の `from` / `to` は一致させる
- 推測: `"inferred": true`, `"verified": false`, `"note": "…"`

`embed-data.mjs` で HTML を出力し、成果物の保存場所（例: `docs/er-diagram.html`）をユーザーに報告する。

### 5. 確認

ブラウザで HTML を開き、次を確認する。

- [ ] タイトル・説明・凡例が左上（ヘッダー）に表示される
- [ ] ドメイン列の見出しの下にテーブルノードが並ぶ（上段: 物理名、下段: 日本語＋件数）
- [ ] テーブルにホバーするとそのノードと**直接**つながるノード・線だけが青く光り、他は暗くなる（CSS トランジション）
- [ ] クリックでハイライトが固定され、「固定解除」で戻る
- [ ] 検索欄でテーブル名をハイライトできる
- [ ] パン（背景ドラッグ）・ズーム（ボタンまたはホイール）が動く
- [ ] 孤立テーブルがあっても列に表示される
- [ ] 推測リレーションが破線である

問題があれば `template.html` はスキル正本を直し、プロジェクト用 HTML は再生成する。

## UI 仕様（テンプレート）

- ダークテーマ、単一 HTML（SVG + 素の JS、外部 CDN なし）
- リレーションはベジェ曲線、端に IE 記法（鳥の足）
- 必須のインタラクション: ホバー強調 + 非関連の減光 + スムーズなトランジション

## 注意

- 本番 DB への負荷: 件数・多重度確認はオフピーク推奨。`COUNT(*)` が重い場合は統計や概算を使い、`meta.description` に記載する
- 個人情報: HTML に行データを埋め込まない（集計・メタのみ）
- スキル配布物の更新時は `example.html` を `sample-data.json` から再生成する