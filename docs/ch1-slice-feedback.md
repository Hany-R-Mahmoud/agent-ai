# Chapter 1 slice: owner feedback, round 1

Date: 2026-12-12. Build: `sha256:f52b70bb57eefe0101127d331b5862b76046cfeda188035c9ae9117b4d827d30` (commit "OWNER GATE: Chapter 1 slice"). Served at `http://127.0.0.1:24448/game/index.html`. Verdict: revise.

## Owner's exact words

- U28: الحركة اللي في حاجات animated كده، circles كده في الخلفية وبتتحرك، هي مقلقة أوي بصراحة. مش مريحة. الحركة بتاعتها بشكل ما مش مريحة. الanimation flow بتاعها مش مريحة.
- U29: الcharacter اللي موجودة، اللي هي the clerk's hatch دي نفسها، الحركة بتاعتها برضو مش مريحة. الanimation بتاعها مش مريح.
- U30: السؤال والكارد نفسهم بعده عن بعض، والسؤال والكارد بتاع الإجابة بعده عن بعض، بشكل ما إن هو ما يبقاش أحسن حاجة.
- U31: الـ routing والnavigation buttons وبالـ back مش موجودين. أنا ما عرفتش أرجع للصفحة الرئيسية تاني خالص. دي حاجات موجودة.
- U32: الـ landing page نفسها في الأول كده بسيطة أوي بس دي ممكن نعملها بعدين.

## Reading (lead)

| ID | Problem | Fix this round | Scope |
|---|---|---|---|
| U28 | Moving background circles feel unsettling | Background circles still: no movement at all, in every screen | both chapters (shared style) |
| U29 | The Clerk's motion feels uncomfortable | Clerk still: no idle loop; no bob or sway | both chapters |
| U30 | The question (customer slip) sits far from the cards, and from the answer cards/bins | Slip placed directly above the cards and bins it asks about, one connected block | every bench layout, checked on Chapter 2 benches too |
| U31 | No way back: no navigation, no Back, could not return to the home (hall) | A "Book hall" button always visible in the chapter top bar; browser Back from a chapter returns to the hall; hall tile focus restored | both chapters |
| U32 | The landing page (hall) is too plain | Deferred by the owner ("ممكن نعملها بعدين"); kept as an open item for later | — |

## Round 2

Build `sha256:8fddc8d4f98ce30d3a79499d3ab5424faf8c603234f4861c861789614e928359`. Verdict: approve. Owner's exact words: "approved, build the remaining 4 rooms".

## Round 3 (screenshots after the owner art, 2026-12-12)

Owner's exact words:

- U33: طيب هو في ملاحظة من الـ screenshots اللي أنت عرضتها للـ different pages والـ screens، بعد ما حطيت الـ visual assets. هي ما زالت نفس الملاحظة تقريبًا وهي الـ opacity: الـ layer اللي فوق بده يبقى دائمًا مختلط بالـ layer اللي تحت وبيبقى صعب إن أنت تفرق ما بينهم. والـ text content بيتداخل مع الأشكال اللي موجودة في الخلفية.
- U34: كمان أنت بتفقد إحساسك بالأجزاء الخاصة باللعبة نفسها والـ pointers أو المحاولات أو زرار الـ send، يعني الـ layer اللي فوق. كلها بتختلط مع الـ background الورق فممكن ندور على حل ليها.

Reading (lead): the play layer (text, panels, lamps, attempts, Send, pointers) is not separated from the backdrop and the paper background. Fix: two clear layers in both chapters. Backdrop pushed back (dimmed and softened under a scrim); every piece of the play layer on a solid, opaque surface with a firm border and shadow; no text directly on art; decorative background dots kept out of play areas.

## Round 4 (owner, 2026-12-12, before the full-chapter play)

U35, owner's exact words:

> كمان كان في ملخص كنت عايز أقولها، بمعنى: أنا بدأنا نضيف sections جديدة في الـgame وهي إن ممكن أنت تدخل من أي مرحلة لو أنت خلصتها قبل كده. وده طبعًا هيعتمد على الـmemory اللي موجودة داخلين.
>
> خلينا نقول إن هي تبقى مفتوحة أصلاً من غير lock لو أنت حابب إن أنت تدخل، وهيجي لك بس تنبيه: إن أنت الأفضل إن أنت تخلص المراحل اللي قبل. عشان أنا مثلاً لو أنا داخل على section 3 أو section 5 مباشرة، أقدر أتعامل معهم مباشرة ويظهر لي التنبيه بس إنه هو الأفضل إن أنا أبدأ بالترتيب.
>
> والـ local أو الـ indexed DB بيحطس بالـ progress بتاعك في كل متصفح عشان يبقى معروف إن أنت خلصت حاجة معينة أو هكذا.

Lead reading: "sections" are the book chapters in the hall. Every built chapter opens with no lock; entering one before the earlier chapters are done shows a notice that it is better to go in order, with "Go anyway" and "Back". Progress stays per browser in `localStorage`, as it is now. Brief: `docs/briefs/ch1-e2-open-chapters.md`.

## Round 5 (owner, 2026-12-13, after the Chapter 3 close)

U36, owner's exact words, replying to the lead's list of open items:

> Okay صلح دولت.

(on: "تلات فحوص فشلت، وما فيش ولا واحد منهم من الفصل التالت" — `i18n` Chapter 2 billing clips, `copy` long sentence, `spec` needs a review)

> Yes, we need some varieties here.

(on: "التنوع في اللعب: تمانية من العشر تحديات من نوع واحد، وهو فرز الكروت")

Lead reading: fix the three failing checks. The `copy` sentences are Chapter 2 key points (our text, `content/ch2-key-points.json` lines 23–24); plainer key points are now approved, and the book text in `data/book/` stays verbatim. `spec` needs a `review` of the current build, which the owner now asks for. Chapter 3 gets more challenge variety: fewer `sort-bins`, other families where the book supports them, and a new family where none fits.
