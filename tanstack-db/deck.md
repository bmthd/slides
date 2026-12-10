---
marp: true
date: 2025-08-22
title: TanStack DB
description: TanStack DB の紹介
theme: jougen
size: 16:9
paginate: true
transition: fade
footer: 'React Tokyo ミートアップ #8 ・ 2025.08.22（金）'
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: '' -->

# TanStack DB

<div class="sub">状態管理の新しい考え方</div>

<div class="who">じょうげん<br>React Tokyo ミートアップ #8 ・ 2025.08.22（金）</div>

---

# TanStackファミリー

![bg right:32% w:240](tanstack-logo.png)

- **TanStack Query** - Server State Management
- **TanStack Router** - Type-Safe Routing
- **TanStack Table** - Headless Table Building
- **TanStack Form** - Headless Form Building
- **TanStack DB** - Client-Side Database ← **NEW!**

---

# TanStack DBとは？

* フロントエンドに **永続化層(DB)** を設けてコンポーネントからクエリする
* **クエリファーストなAPI**
* React だけでなく **Vue / Svelte / Solid** など多数のUIフレームワークをサポート

---

<!-- _class: phrase -->

# Client Side Querying

データ取得の主導権をフロント側へ

---

# Reactでの使い方の例

```ts
export const drawCalcCollection = createCollection(
  localStorageCollectionOptions({
    storageKey: "tcg-tool-draw-calculations",
    id: "draw-calculations",
    getKey: (item) => item.id,
    schema: drawCalcSchema
  }),
);
```

* Collectionという単位でデータの永続化を定義
* ZodやValibotなどでランタイムバリデーションありの型定義可能

---

# `useLiveQuery` でクエリする

```ts
const { data } = useLiveQuery((q) =>
  q
    .from({ calculations: calculationsCollection })
    .where(({ calculations }) => eq(calculations.id, calculationId)),
);
```

* DrizzleのようなSQLライクなセレクター
* 型安全なクエリビルダー
* クエリで絞り込まれた箇所のみの部分的な**Subscribe**を実現

---

# コンポーネントで使う

```tsx
const CalculationItem = ({ calculationId }: { calculationId: string }) => {
  const { data } = useLiveQuery((q) =>
    q.from({ calculations: calculationsCollection })
      .where(({ calculations }) => eq(calculations.id, calculationId)),
  );
  const firstCalculation = data[0];
  if (!firstCalculation) return <FallbackItem />;
  return (
    <Card.Root>
      <Card.Header>{firstCalculation.name}</Card.Header>
      <Card.Body>{firstCalculation.result}</Card.Body>
    </Card.Root>
  );
}
```

---

# 派生Collectionも可能

```ts
// 条件をあらかじめ指定
export const drawCalcHistoryCollection = createLiveQueryCollection((q) =>
  q.from({ calculations: drawCalcCollection })
  .orderBy(({ calculations }) => calculations.updatedAt, "desc"),
);

// 引数ありの動的なCollection
export const createDrawCalcByGameCollection = (gameTemplate: string) =>
  createLiveQueryCollection((q) =>
    q.from({ calculations: drawCalcCollection })
    .where(({ calculations }) => eq(calculations.gameTemplate, gameTemplate))
    .orderBy(({ calculations }) => calculations.updatedAt, "desc"),
  );
```

---

<!-- _class: divider -->
<!-- _footer: '' -->

# TanStack DB、なにが美味しい？

<!--
- 永続化層を自由に差し替え可能
- オンメモリだけでなく、Electric SQL
- RLS（Row Level Security）と組み合わせることで都度問い合わせすることなくクライアントが自由にデータを加工可能
-->

---

# 永続化層を自由に差し替え可能

* localStorage
* インメモリ
* REST API
* Electric SQL
* TrailBase

Supabase, IndexedDB, DuckDB WasmなどもAdapterを用意することで利用可能になるかも

---

# バックエンド実装が不要に？

* **フロントエンド中心のデータ設計** が可能
* RLS（Row Level Security）を組み合わせれば都度問い合わせの必要なし
* 特定の データベースSaaS の実装に依存せずに済む

---

# 状態管理のベストプラクティスを変える？

* Zustand / Jotai のような状態を
  → **SQLライクなクエリ + スキーマ** に置き換え可能
* 単なる状態管理にとどまらず、データの保管にも利用できる
* **認知負荷を大幅に削減** できるかも！

---

# おまけ

Claude Codeと一緒に既存のアプリケーションをTanStack DBに載せ替えしてみた

<div class="cols">
<div>

![h:380](image-2.png)

</div>
<div>

![w:180](image-1.png)

**できたもの**
tcg-tool.pages.dev/draw-calc-db

</div>
<div>

![w:180](image.png)

**ソースコード**
github.com/bmthd/tcg-tool/pull/3

</div>
</div>

---

# まとめ

1. 「**フロントエンド中心のデータ設計**」を加速させる存在
2. 全てのServer Stateの抽象化層になりうる
3. フロントエンドの状態管理だけでなくバックエンド設計にも影響を与える可能性大
