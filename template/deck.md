---
marp: true
date: YYYY-MM-DD
theme: jougen
size: 16:9
paginate: true
transition: fade
footer: 'イベント名 ・ YYYY.MM.DD（曜）'
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: '' -->

<span class="sid">S01</span>

# スライドのタイトルは、結論を書く

<div class="sub">サブタイトルは補足を1行だけ</div>

<div class="who">名前 / 所属など<br>イベント名 ・ YYYY.MM.DD（曜）</div>

---

<span class="sid">S02</span>

# タイトル＝結論。本文は根拠だけ

- 画面に出る文字はここだけ。話す文章は原稿層 `script.md` に書く
- 1スライド1メッセージ
- 強調は **アクセント色** に任せて、自分で色を足さない

---

<span class="sid">S03</span>

# ステップは箇条書きを `*` で書く

* 1つ目（クリックで出る）
* 2つ目
* 3つ目

---

<!-- _class: divider -->
<!-- _footer: '' -->

<span class="sid">S04</span>

# なぜ、そうなるのか？

---

<span class="sid">S05</span>

# 丸数字はモチーフとして回す

- <span class="step">1</span>セクションや手順の番号に使う
- <span class="step">2</span>図の注釈番号と記号を揃えると、資料全体が同じ顔になる
- <span class="step">3</span>色はアクセント、形は円。それ以外に装飾を足さない

---

<!-- _class: phrase -->
<!-- _transition: fade -->

<span class="sid">S06</span>

# 静かに壊れる

---

<span class="sid">S07</span>

# 数字は大きく、単位と注記を添える

<div class="bignum">約41行</div>

既存コードへの変更量。注記は小さく1行だけ置く

---

<span class="sid">S08</span>

# 2カラムは比較のときだけ使う

<div class="cols">
<div class="panel">

## Before

- 項目
- 項目

</div>
<div class="panel">

## After

- 項目
- 項目

</div>
</div>

---

<span class="sid">S09</span>

# 表は軸を固定して比べる

| 軸 | 方式A | 方式B |
| --- | --- | --- |
| 行1 | 値 | 値 |
| 行2 | 値 | 値 |
| 行3 | 値 | 値 |

---

<span class="sid">S10</span>

# コードは短く、差分で見せる

```diff
- const today = new Date()
+ const today = fixed ?? new Date()
```

---

<span class="sid">S11</span>

# まとめは3層で書く

1. **主張**：今日の結論を1文で
2. **条件**：それが成り立つ条件
3. **次の一歩**：聞いた人が明日からできること
