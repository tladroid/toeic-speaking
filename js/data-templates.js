/* 토익스피킹 템플릿·구문 암기 카드 데이터
 * 각 카드: id, part, tag(하위 분류), ko(한국어 뜻·상황), en(핵심 영문 구문), example(예문), tip(암기 포인트)
 */
(function () {
  "use strict";

  var TEMPLATES = {
    categories: [
      {
        id: "p2", part: 2, title: "Part 2 · 사진 묘사", subtitle: "도입 · 위치 · 인물 · 행동 · 배경 · 추정",
        cards: [
          {
            id: "p2-01", tag: "도입",
            ko: "이 사진은 ~가 ~하는 모습을 보여 줍니다.",
            en: "This picture shows + 사람 + 동사-ing + in/at + 장소.",
            example: "This picture shows a group of coworkers having a meeting in a bright office.",
            tip: "첫 문장은 3~4초 안에! show 뒤에는 '사람 + 동사-ing + 장소' 순서로."
          },
          {
            id: "p2-02", tag: "도입",
            ko: "이것은 ~에서의 [명사] 사진입니다.",
            en: "This is a picture of + 명사 + in/at + 장소.",
            example: "This is a picture of a busy outdoor market on a sunny morning.",
            tip: "show 표현이 생각나지 않을 때 쓰는 도입 변형 카드."
          },
          {
            id: "p2-03", tag: "도입",
            ko: "~인 것처럼 보입니다 / ~로 보입니다.",
            en: "It looks like + 명사/절.",
            example: "It looks like a business meeting is taking place in a modern office.",
            tip: "첫인상·분위기를 한 문장으로 던질 때 유용."
          },
          {
            id: "p2-04", tag: "위치",
            ko: "사진 중앙에는 ~가 있습니다.",
            en: "In the center of the picture, there is/are + 명사.",
            example: "In the center of the picture, there is a woman standing in front of a whiteboard.",
            tip: "there is 뒤에는 '명사 + 분사(-ing)'가 자연스럽게 이어집니다."
          },
          {
            id: "p2-05", tag: "위치",
            ko: "사진 앞쪽(전경)에는 ~가 ...하고 있습니다.",
            en: "In the foreground, + 주어 + is/are + 동사-ing ...",
            example: "In the foreground, several people are sitting on a blanket on the grass.",
            tip: "foreground(앞) → background(뒤) 순서로 말하면 구조 점수 상승."
          },
          {
            id: "p2-06", tag: "위치",
            ko: "배경(뒤쪽)에는 ~가 보입니다.",
            en: "In the background, we can see + 명사.",
            example: "In the background, we can see large windows and tall buildings.",
            tip: "can see를 쓰면 배경 사물을 나열하기 편해요."
          },
          {
            id: "p2-07", tag: "위치",
            ko: "사진 왼쪽/오른쪽에는 ~가 ...하고 있습니다.",
            en: "On the left/right side of the picture, + 주어 + is/are + 동사-ing ...",
            example: "On the left side of the picture, a vendor is handing a paper bag to a customer.",
            tip: "시선을 왼쪽 → 오른쪽으로 옮기며 말할 때 쓰는 위치 표현."
          },
          {
            id: "p2-08", tag: "인물 · 복장",
            ko: "~는 [옷]을 입고 있습니다.",
            en: "+ 주어 + is wearing / is dressed in + 의상.",
            example: "The woman in the center is wearing a navy blazer.",
            tip: "is dressed in도 같은 뜻. 복장 묘사 한 문장이면 어휘 점수가 올라가요."
          },
          {
            id: "p2-09", tag: "인물 · 복장",
            ko: "그/그녀는 ~한 모습이고 ~해 보입니다.",
            en: "He/She has + 외형 and looks + 형용사.",
            example: "The man behind the counter looks friendly and professional.",
            tip: "look + 형용사로 인물의 인상·표정을 표현."
          },
          {
            id: "p2-10", tag: "행동",
            ko: "~가 ...하고 있습니다.",
            en: "+ 주어 + is/are + 동사-ing + 장소/대상.",
            example: "Four colleagues are sitting around a table and listening to the presentation.",
            tip: "사진 묘사는 현재진행형이 기본! and로 동작을 하나 더 붙이면 30초가 차요."
          },
          {
            id: "p2-11", tag: "행동",
            ko: "~하고 있는 [사람]이 있습니다.",
            en: "There is/are + 사람 + who is/are + 동사-ing ...",
            example: "There is a man who is flying a colorful kite in the background.",
            tip: "who is + -ing 관계절 하나면 문장이 길어지고 고득점 포인트!"
          },
          {
            id: "p2-12", tag: "사물 · 배경",
            ko: "~에는 [수량] [명사]가 있습니다.",
            en: "There are + 수량 + 명사 + on/in/around + 장소.",
            example: "There are several laptops, notebooks, and coffee cups on the table.",
            tip: "사물 3가지를 나열할 때 콤마 리듬: 앞은 올리고 마지막은 내리기."
          },
          {
            id: "p2-13", tag: "사물 · 배경",
            ko: "~에서 ~가 보입니다.",
            en: "We can see + 명사 + 장소/전치사구.",
            example: "We can see green trees and a blue sky in the background.",
            tip: "배경에 있는 나무·하늘·건물·경치를 묶어서 한 문장으로."
          },
          {
            id: "p2-14", tag: "추정 · 마무리",
            ko: "그들은 ~하는 중인 것 같습니다.",
            en: "They seem to be + 동사-ing / 형용사.",
            example: "They seem to be enjoying a relaxing afternoon together.",
            tip: "사진 속 상황에 대한 추측 한 문장은 마무리 카드로 최고."
          },
          {
            id: "p2-15", tag: "추정 · 마무리",
            ko: "분위기가 ~해 보입니다.",
            en: "The atmosphere looks + 형용사.",
            example: "The atmosphere looks lively and friendly.",
            tip: "lively, cheerful, peaceful, busy, professional 자주 쓰는 형용사 세트."
          },
          {
            id: "p2-16", tag: "추정 · 마무리",
            ko: "전체적으로 이 사진은 ~라는 인상을 줍니다.",
            en: "Overall, this picture gives the impression of + 명사/절.",
            example: "Overall, this picture gives the impression of a busy and productive workplace.",
            tip: "Overall을 붙이면 '정리하는 느낌'을 주어 일관성 점수에 좋아요."
          },
          {
            id: "p2-17", tag: "추정 · 마무리",
            ko: "사진 속 모두가 ~해 보입니다.",
            en: "Everyone in the picture looks + 형용사.",
            example: "Everyone in the picture looks focused and engaged in the discussion.",
            tip: "30초 마지막 문장은 이 카드로 깔끔하게 닫기."
          }
        ]
      },
      {
        id: "p3", part: 3, title: "Part 3 · 즉석 질문 답변", subtitle: "선호 · 경험 · 제안 · 이유 · 예시 · 전환",
        cards: [
          {
            id: "p3-01", tag: "선호",
            ko: "저는 ~하기 때문에 [A]를 선호합니다.",
            en: "I prefer + A + because ... / I'd rather + 동사원형 + than + 동사원형.",
            example: "I prefer working in the morning because I can focus better.",
            tip: "선호 질문 첫 문장 공식: I'd rather A than B."
          },
          {
            id: "p3-02", tag: "선호",
            ko: "저에게는 ~라서 [A]가 더 낫습니다.",
            en: "For me, A is better than B since ...",
            example: "For me, holding the event on Saturday is better than on a weekday, since most people are free.",
            tip: "since/because로 이유를 바로 붙이면 15초가 순식간에 채워져요."
          },
          {
            id: "p3-03", tag: "제안",
            ko: "~하는 것이 좋겠습니다 / ~을 추천합니다.",
            en: "I think we should + 동사원형 / I'd recommend + 명사/-ing.",
            example: "I'd recommend holding the picnic at Riverside Park.",
            tip: "조언·제안 질문의 만능 시작 표현."
          },
          {
            id: "p3-04", tag: "제안",
            ko: "~하는 건 어때요? ~에 도움이 될 거예요.",
            en: "How about + -ing? It would help + 명사 + 동사원형.",
            example: "How about preparing team games? It would help people get to know each other.",
            tip: "제안 + 효과 문장을 한 번에 만들어 주는 카드."
          },
          {
            id: "p3-05", tag: "경험",
            ko: "몇 년 전에 ~했던 게 기억나요.",
            en: "I remember when I + 과거동사 ... a few years ago.",
            example: "I remember when I joined a company workshop a few years ago.",
            tip: "경험 질문은 '시점 + 행동 + 느낀 점' 순서로."
          },
          {
            id: "p3-06", tag: "경험",
            ko: "~했을 때 ~라고 느꼈어요.",
            en: "When I + 과거동사, I felt + 형용사.",
            example: "When I first gave a presentation, I felt nervous but excited.",
            tip: "felt 뒤에 감정 형용사를 두 개 붙이면 바로 AL 느낌."
          },
          {
            id: "p3-07", tag: "이유",
            ko: "주된 이유는 ~이기 때문입니다.",
            en: "The main reason is that + 문장.",
            example: "The main reason is that the weather is usually cool in October.",
            tip: "because 대신 that절로 문장을 이어 가는 고득점 표현."
          },
          {
            id: "p3-08", tag: "예시",
            ko: "예를 들어 ~",
            en: "For example, + 문장. / For instance, ...",
            example: "For example, we could give small prizes to the winners.",
            tip: "15초라도 예시 한 문장이 있으면 내용 점수가 달라집니다."
          },
          {
            id: "p3-09", tag: "이유",
            ko: "가장 큰 장점 중 하나는 ~라는 점입니다.",
            en: "One of the biggest advantages is that + 문장.",
            example: "One of the biggest advantages is that it's close to the office.",
            tip: "장점을 말할 때 쓰는 문장 틀. 뒤에 that절만 바꿔 끼우기."
          },
          {
            id: "p3-10", tag: "의견",
            ko: "제 생각에는 ~입니다.",
            en: "In my opinion, + 문장.",
            example: "In my opinion, friendly service is the most important thing.",
            tip: "의견 질문 Q7에서 바로 꺼내는 시작 표현."
          },
          {
            id: "p3-11", tag: "의견",
            ko: "~에 관해서는, 저는 ~라고 생각합니다.",
            en: "When it comes to + 명사/-ing, I think ...",
            example: "When it comes to the location, I think a park near the office is ideal.",
            tip: "질문 주제를 받아 회전하는 자연스러운 도입!"
          },
          {
            id: "p3-12", tag: "전환",
            ko: "또한, 게다가 ~",
            en: "Also, / Besides that, / On top of that, ...",
            example: "Also, we should prepare plenty of water and sunscreen.",
            tip: "And 대신 쓰는 연결 표현들. 30초 답변에서 문장을 이어 줄 때."
          },
          {
            id: "p3-13", tag: "전환",
            ko: "좋은 질문이네요. 잠깐 생각해 볼게요.",
            en: "That's a good question. Let me think for a second.",
            example: "That's a good question. Let me think for a second. I'd say early October works best.",
            tip: "말문이 막혔을 때 1초를 버는 표현. 한 번만 짧게 쓰세요."
          },
          {
            id: "p3-14", tag: "마무리",
            ko: "그래서 ~라고 생각합니다.",
            en: "So that's why I think + 문장.",
            example: "So that's why I think a backup plan is the most important thing.",
            tip: "답변 끝을 정리해 주는 한 문장. 시간이 남으면 꼭 붙이세요."
          },
          {
            id: "p3-15", tag: "뼈대",
            ko: "[15초 뼈대] 답 → 이유 → 짧은 예시",
            en: "Direct answer → because + reason → For example, + short example.",
            example: "I think early October is best because the weather is pleasant. For example, last year's picnic in October was a big success.",
            tip: "Q5·Q6는 이 3문장이면 15초가 딱 맞아요."
          },
          {
            id: "p3-16", tag: "뼈대",
            ko: "[30초 뼈대] 핵심 답 → 이유 → 구체적 예시 → 정리",
            en: "Core answer → reason (since/because) → For example, ... → Also, / So that's why ...",
            example: "The most important thing is a backup plan. Since it's outdoors, rain could ruin the picnic. For example, we could rent a large tent. So that's why I think preparation is key.",
            tip: "Q7은 이유 + 예시를 최소 한 세트 넣어 30초를 채웁니다."
          },
          {
            id: "p3-17", tag: "전환",
            ko: "~에는 도움이 될 뿐 아니라 ~에도 좋습니다.",
            en: "Not only does it + 동사원형 ..., but it also ...",
            example: "Not only does it save money, but it also brings people together.",
            tip: "도치 문장 하나로 고득점 인상! 자신 있을 때만 쓰세요."
          }
        ]
      },
      {
        id: "p4", part: 4, title: "Part 4 · 제공된 정보로 답하기", subtitle: "일정 · 장소 · 담당자 · 가격 · 변경 · 조합 안내",
        cards: [
          {
            id: "p4-01", tag: "일정",
            ko: "~요일 [시간]에 시작합니다.",
            en: "It starts / begins at + 시간 + on + 요일.",
            example: "The cooking demonstration starts at ten thirty a.m. on Saturday.",
            tip: "Part 4 첫 문장은 시간·장소를 바로! 표의 Time 열을 먼저 확인."
          },
          {
            id: "p4-02", tag: "일정",
            ko: "~부터 ~까지 진행됩니다.",
            en: "It runs from + 시간 + to + 시간.",
            example: "The session runs from eleven a.m. to noon.",
            tip: "run은 '진행되다'라는 뜻. 11:00–12:00 같은 표 칸을 한 문장으로."
          },
          {
            id: "p4-03", tag: "장소",
            ko: "~에서 열립니다.",
            en: "It will take place in/at + 장소.",
            example: "The live music will take place on the Main Stage.",
            tip: "행사·공연에는 on the stage, 실내는 in Room 201."
          },
          {
            id: "p4-04", tag: "담당자",
            ko: "~가 진행/발표합니다.",
            en: "It will be led by + 사람. / + 사람 + will give the session.",
            example: "The Public Speaking session will be led by David Kim.",
            tip: "Who 질문은 이름을 문장 앞쪽에 배치하면 명확해요."
          },
          {
            id: "p4-05", tag: "가격 · 혜택",
            ko: "비용은 ~입니다 / ~에게는 무료입니다.",
            en: "It costs + 금액. / It is free for + 대상.",
            example: "The baking class is free for members, but you need to sign up in advance.",
            tip: "가격·비용 질문의 기본 틀. 무료는 free, 할인은 discount."
          },
          {
            id: "p4-06", tag: "가격 · 혜택",
            ko: "선착순 [수]명에게 ~를 드립니다.",
            en: "The first + 수 + customers will receive + 혜택.",
            example: "The first fifty customers will receive a free Americano.",
            tip: "선착순 표현: the first 50 customers. 숫자를 또박또박."
          },
          {
            id: "p4-07", tag: "안내",
            ko: "등록하려면 [날짜]까지 ~해야 합니다.",
            en: "To register, you need to + 동사원형 + by + 날짜.",
            example: "To register, you need to sign up on the company intranet by November 3.",
            tip: "by + 날짜 = '~까지'(마감). 등록·신청 문제 단골 표현."
          },
          {
            id: "p4-08", tag: "변경",
            ko: "[일정]이 [장소/시간]으로 변경되었습니다.",
            en: "Please note that + 일정 + has been moved to + 새 장소/시간.",
            example: "Please note that the meeting has been moved to Room 203.",
            tip: "변경 안내는 Please note that으로 시작하면 정중하고 명확."
          },
          {
            id: "p4-09", tag: "변경",
            ko: "시간이 ~로 앞당겨졌다 / 미뤄졌다.",
            en: "It has been moved up / delayed to + 시간.",
            example: "The 2 p.m. session has been delayed to 3 p.m.",
            tip: "moved up(앞당김), delayed(연기) 구분해서 기억!"
          },
          {
            id: "p4-10", tag: "안내",
            ko: "[요일]부터 [요일]까지, [시간]부터 [시간]까지 운영합니다.",
            en: "It is open from + 요일 + to + 요일, from + 시간 + to + 시간.",
            example: "It is open from Tuesday to Sunday, from eight a.m. to four p.m.",
            tip: "운영 시간 질문에는 요일 범위 + 시간 범위를 둘 다 말하세요."
          },
          {
            id: "p4-11", tag: "안내",
            ko: "~요일에는 문을 닫습니다.",
            en: "It is closed on + 요일/날짜.",
            example: "The bakery is closed on Mondays.",
            tip: "요일 앞에는 항상 on! closed on Mondays."
          },
          {
            id: "p4-12", tag: "안내",
            ko: "~는 [수]명으로 제한됩니다.",
            en: "Please keep in mind that + 내용 + is limited to + 수 + people.",
            example: "Please keep in mind that the baking class is limited to twenty people.",
            tip: "제한 조건은 be limited to. 인원·수량 문제에서 꼭 등장."
          },
          {
            id: "p4-13", tag: "조합",
            ko: "[조건]이므로 [A]와 [B]에는 참석할 수 있습니다.",
            en: "Since + 조건, you can still attend + A and B.",
            example: "Since you arrive at twelve thirty, you can still attend the lunch and the live music.",
            tip: "Q10 조합 문제는 '가능한 것 → 공통 장소 → 불가능한 것' 순서."
          },
          {
            id: "p4-14", tag: "조합",
            ko: "하지만 ~는 놓치게 됩니다.",
            en: "However, you will miss + 일정.",
            example: "However, you will miss the opening ceremony and the cooking demonstration.",
            tip: "가능한 행사만 말하면 절반! 못 하는 행사도 짝으로 언급."
          },
          {
            id: "p4-15", tag: "조합",
            ko: "대신 ~하시는 것을 추천합니다.",
            en: "I would suggest + -ing/명사 + instead.",
            example: "I would suggest visiting on Tuesday morning instead.",
            tip: "Yes/No 질문 뒤 대안을 던지는 마무리 카드."
          },
          {
            id: "p4-16", tag: "안내",
            ko: "또한 ~라는 점 참고해 주세요.",
            en: "Also, please note that + 문장.",
            example: "Also, please note that parking is free behind the building.",
            tip: "시간이 남으면 Notes(비고) 내용을 이 카드로 붙이세요."
          },
          {
            id: "p4-17", tag: "전환",
            ko: "질문에 답하자면 ~ (Q10 두 번 들을 때 대비)",
            en: "So, to answer your question, + 문장.",
            example: "So, to answer your question, she can attend the two sessions in Room 201.",
            tip: "Q10은 질문이 두 번 나와요. 첫 문장에 조건을 정리하며 시작하면 좋아요."
          }
        ]
      },
      {
        id: "p5", part: 5, title: "Part 5 · 의견 말하기", subtitle: "찬반 표명 · 이유 · 예시 · 양보 · 결론 프레임",
        cards: [
          {
            id: "p5-01", tag: "서론 · 의견",
            ko: "제 의견으로는 ~입니다.",
            en: "In my opinion, + 문장.",
            example: "In my opinion, working from home is a good idea for many employees.",
            tip: "Q11 첫 문장 공식. 3초 안에 내 입장을 분명히!"
          },
          {
            id: "p5-02", tag: "서론 · 의견",
            ko: "저는 ~라고 굳게 믿습니다.",
            en: "I strongly believe that + 문장.",
            example: "I strongly believe that the city should build a public park.",
            tip: "In my opinion보다 조금 더 강한 의견 표현."
          },
          {
            id: "p5-03", tag: "서론 · 의견",
            ko: "저는 ~에 찬성합니다.",
            en: "I am in favor of + 명사/-ing.",
            example: "I am in favor of allowing employees to work from home.",
            tip: "찬성 입장을 한 단어로 정리. 뒤에 because로 이유를 붙이기."
          },
          {
            id: "p5-04", tag: "서론 · 의견",
            ko: "저는 ~에 반대합니다. 왜냐하면 ~",
            en: "I am against + 명사/-ing + because ...",
            example: "I am against building a shopping mall in our neighborhood because it would create too much traffic.",
            tip: "반대 입장일 때 첫 문장. in favor of의 반대 표현."
          },
          {
            id: "p5-05", tag: "이유",
            ko: "우선, 먼저 ~",
            en: "First of all, / To begin with, ...",
            example: "To begin with, working from home saves a lot of time and money.",
            tip: "First, 대신 To begin with를 쓰면 한 단계 위 표현!"
          },
          {
            id: "p5-06", tag: "이유",
            ko: "주된 이유는 ~입니다.",
            en: "The main reason is that + 문장.",
            example: "The main reason is that people can save time and money.",
            tip: "이유 문장은 that절로 길게 이어 말하기."
          },
          {
            id: "p5-07", tag: "이유",
            ko: "가장 큰 이점 중 하나는 ~입니다.",
            en: "One of the biggest benefits is that + 문장.",
            example: "One of the biggest benefits is that people can save commute time.",
            tip: "장점 나열에 쓰는 문장 틀. benefits/advantage 둘 다 가능."
          },
          {
            id: "p5-08", tag: "예시",
            ko: "예를 들어 ~",
            en: "For example, + 문장.",
            example: "For example, when I worked from home, I could start my day with more energy.",
            tip: "이유 뒤에는 반드시 예시 한 문장! 60초의 핵심."
          },
          {
            id: "p5-09", tag: "예시",
            ko: "제 경우에는 / 제 경험상 ~",
            en: "In my case, / From my experience, ...",
            example: "From my experience, working from home helped me focus on important tasks.",
            tip: "가상의 개인 경험도 좋아요. 구체적인 장면을 그려 말하기."
          },
          {
            id: "p5-10", tag: "이유",
            ko: "게다가 / 둘째로 ~",
            en: "In addition, / Furthermore, / Secondly, ...",
            example: "In addition, working from home allows people to have a better work-life balance.",
            tip: "이유 2를 시작하는 표현. Second 대신 사용."
          },
          {
            id: "p5-11", tag: "양보 · 반박",
            ko: "물론 어떤 사람들은 ~라고 주장할 수 있습니다.",
            en: "Of course, some people might argue that + 문장.",
            example: "Of course, some people might argue that working from home makes communication difficult.",
            tip: "반대 의견을 한 번 인정해 주면 균형 잡힌 AL 답변이 돼요."
          },
          {
            id: "p5-12", tag: "양보 · 반박",
            ko: "하지만 이 문제는 ~함으로써 해결할 수 있습니다.",
            en: "However, this problem can be solved by + -ing.",
            example: "However, this problem can be solved by holding regular video meetings.",
            tip: "양보 뒤에 바로 반박·해결책을 붙이는 카드."
          },
          {
            id: "p5-13", tag: "양보 · 반박",
            ko: "반면에 ~",
            en: "On the other hand, + 문장.",
            example: "On the other hand, a shopping mall would mainly benefit businesses.",
            tip: "A vs B 비교형 주제에서 반대 선택지의 단점을 짚을 때."
          },
          {
            id: "p5-14", tag: "양보 · 반박",
            ko: "~에는 장점도 있지만 ~가 더 낫다고 생각합니다.",
            en: "Although + A + has some advantages, I think + B + is better because ...",
            example: "Although starting work early has some advantages, I think going to college is better in the long run.",
            tip: "장단점이 모두 있는 주제의 균형 잡힌 첫 문장."
          },
          {
            id: "p5-15", tag: "결론",
            ko: "이러한 이유로 ~라고 생각합니다.",
            en: "For these reasons, I think + 문장.",
            example: "For these reasons, I think a public park is the better choice for our city.",
            tip: "결론 첫 표현. 60초가 되기 전에 여유 있게 준비."
          },
          {
            id: "p5-16", tag: "결론",
            ko: "결론적으로 저는 ~라고 믿습니다.",
            en: "In conclusion, I believe + 문장.",
            example: "In conclusion, I believe the benefits of working from home outweigh the disadvantages.",
            tip: "outweigh(능가하다)를 쓰면 마무리 어휘 점수 상승!"
          },
          {
            id: "p5-17", tag: "뼈대",
            ko: "[60초 뼈대] 의견 → 이유1+예시 → 이유2+예시 → 양보·반박 → 결론",
            en: "Opinion → Reason 1 + For example → Reason 2 → Of course, ... However, ... → In conclusion, ...",
            example: "In my opinion, working from home is a great idea. To begin with, it saves time. For example, ... In addition, ... Of course, ... However, ... In conclusion, ...",
            tip: "Q11은 이 5단 구조만 지키면 60초가 절대 남지 않아요."
          }
        ]
      }
    ]
  };

  window.TS_TEMPLATES = TEMPLATES;
})();
