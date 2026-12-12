# Owner's words

The owner wrote in Egyptian Arabic between 2026-12-10 and 2026-12-11. Each quote below is the owner's text as written; `…` marks words left out. The English line under each quote is the writer's translation, not the owner's wording. Copy the Arabic quotes into `requirements.json` `userWords` under `[clarify reply]`, and quote them in each `user` requirement.

| ID | Owner's words | English |
|---|---|---|
| U1 | "تتعلّم إزاي تبقى AI engineer عن طريق الAI agent book… عن طريق اللعب" | Learn to be an AI engineer from the AI Agent book, through play. |
| U2 | "الطرق التقليدية كانت دايمًا بتخلّيني بابقى مشغول عنها، ما باتابعش، باقف، ما باكمّلش" | Traditional study always lost me: I got busy, stopped following, stopped, didn't finish. |
| U3 | "هتبقى إنجليزي بس في الأول، هتتلعب على الموبايل أو الكمبيوتر" | English only at first; played on phone or computer. |
| U4 | "أنا حابب إن إحنا نستخدم game anything" | I want us to use Game-Anything. |
| U5 | "أنا عايز أغطي محتويات الكتاب كُلّه" | I want to cover the whole book. |
| U6 | "الdemo دوّة يخلّيني أبقى غطيت كل محتويات الفصل مش أجزاء معيّنة منّه" | The demo should cover all of the chapter, not chosen parts. |
| U7 | "هنبدأ بالفصل التاني بس" | We start with Chapter 2 only. |
| U8 | "نعملها جزء جوّه اللعبة والtask تبقى هي القراية… achievement هو القراية، وإن القراية دي تتفتح جوّه اللعبة" | Make reading part of the game: the task is the reading, the achievement is the reading, and it opens inside the game. |
| U9 | "trick or told كان القراية في مكان واللعبة في مكان… أنا مش حابب أعمل كده، أنا عايز كُلّه يبقى ماشي في تسلسل واحد" | Trick or Told had reading in one place and the game in another; I don't want that. I want everything in one sequence. |
| U10 | "أ. القراية جوه العالم" | Option A: reading inside the world. |
| U11 | "أعتقد إن أنت توصل لآخر الصفحة وتدوس خلصت" | It counts as read when you reach the last page and press Done. |
| U12 | "أنا ما بحبش ال too much scrolling وخاصة في الموبايل، فخلينا يبقى بنظام الستيبر أو نظام البيجز، بتقلب صفحة لصفحة… بنكست وباك" | I don't like much scrolling, especially on the phone: a stepper or pages, page by page, with Next and Back. |
| U13 | "أسئلة التفكير 9 تكتب إجابتك وبعد كده تشوف إجابة الكتاب" | The 9 thought questions: you write your answer, then see the book's answer. |
| U14 | "تجارب الكتاب الحقيقية… اختيارية برا اللعبة" | The book's real experiments are optional, outside the game. |
| U15 | "خلي الإجابة بتاعته لغاية ما نعمل الديمو بتاعنا ونقف على الأرض ونبدأ نعمل أول مجموعة فصول جوه اللعبة" | Hold the agent-training answer until our demo is done and we start the first group of chapters. |
| U16 | "أشكال رمادية بسيطة… كبليس هولدرز، وبعد كده أول ما الصور توصل تقدر إن هي تحطها وتستخدمها مباشرة" | Simple grey shapes as placeholders; as soon as the images arrive, put them in and use them. |
| U17 | "لو احتجنا صور أنا ممكن أعمل لها generate عن طريق إن أنت تدّيني visual assets prompt" | If we need images, I can generate them if you give me a visual assets prompt. |
| U18 | "لو موجودة على الديسكتوب وموجودة على الموبايل ومعايا في معظم الوقت هيبقى استخدامي ليها بشكل كبير… أراجع عليها مرة واثنين وثلاثة لغاية ما أفهمها" | If it is on desktop and phone and with me most of the time, I'll use it a lot, and review it once, twice, three times until I understand. |
| U19 | "Per device + transfer code" | (Chosen in English) Progress stays on each device, with a code to move it to another device. |
| U20 | "بنعمل صفحات ثابتة عشان نقلل استهلاك الكمبيوت تايم" | We make static pages to cut compute time. |
| U21 | "ممكن ننشرها بعد كده" | We may publish it later. |
| U22 | "الأوركستريتور بتاعنا يبقى Opus 5.5، والإكسكيوتر… Sonnet 5.5" | Our orchestrator is Opus 5.5 and the executors are Sonnet 5.5. |
| U23 | "مكان المشروع… الانبابلشد" | The project lives in the unpublished folder. |

Writer's assumptions the owner has not answered in words (record each with `assumed: true`):
- A1: installable on the phone and playable offline after the first load (proposed 2026-12-11, not objected to). Follows from U18.
- A2: a review mode that replays any finished challenge with a new seed and reopens any finished reading. Follows from U18.
- A3: thought-question answers need at least 20 characters before the book's answer opens.

## Chapter 1 owner words (2026-12-12)

- U24: احنا المفروض دلوقتي هنبقى في وورلد معين جواه كل السكشنز. احنا بقينا سكشن 2 فمحتاجين نبني سكشن 1 وهيبقى حواليهم هم كلهم رابر يغطي كل التدرجات والانتقالات خلال اللعبة
- U25: عدد الغرف اعتقد انت اللي بتحدد على حسب التشالنجز الموجودة في كل مرحلة
- U26: لو انت محتاج اي حاجة من الفيجوال اسيتس انت بتديني البرومبت بتاعه انا بعملها جنريشن وانت اثناء البيلد بتحطها ببليس هولدر لغاية ما انا اديها لك تاني
- U27: ميزانية الساعات… مش محتاجينه ومش عايزينه
