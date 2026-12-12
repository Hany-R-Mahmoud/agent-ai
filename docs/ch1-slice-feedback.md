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
