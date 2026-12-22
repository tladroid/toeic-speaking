/* 토익스피킹 실전 연습 — 문제 데이터 (2022 개정 11문항 기준)
 * Part 1 Q1–2: 준비 45초 / 답변 45초
 * Part 2 Q3–4: 준비 45초 / 답변 30초
 * Part 3 Q5–6: 준비 3초 / 답변 15초, Q7: 준비 3초 / 답변 30초
 * Part 4 Q8–10: 자료 읽기 45초 + Q8–9 준비 3초 / 답변 15초, Q10 준비 3초 / 답변 30초
 * Part 5 Q11: 준비 45초 / 답변 60초
 */
(function () {
  "use strict";

  window.TS_PARTS = {
    1: { id: 1, name: "Part 1", en: "Read a Text Aloud", ko: "지문 소리 내어 읽기", qnums: "Q1–Q2", rule: "준비 45초 · 답변 45초" },
    2: { id: 2, name: "Part 2", en: "Describe a Picture", ko: "사진 묘사하기", qnums: "Q3–Q4", rule: "준비 45초 · 답변 30초" },
    3: { id: 3, name: "Part 3", en: "Respond to Questions", ko: "질문에 즉석 답변하기", qnums: "Q5–Q7", rule: "준비 3초 · 답변 15/15/30초" },
    4: { id: 4, name: "Part 4", en: "Respond Using Information", ko: "제공된 정보로 답하기", qnums: "Q8–Q10", rule: "자료 읽기 45초 + 준비 3초 · 답변 15/15/30초" },
    5: { id: 5, name: "Part 5", en: "Express an Opinion", ko: "의견 말하기", qnums: "Q11", rule: "준비 45초 · 답변 60초" }
  };

  /* ── Part 4 표 자료 ───────────────────────────────────────────── */
  var TABLES = {
    harvest: {
      title: "Westview Community Harvest Festival",
      date: "Saturday, October 17 · Westview Park",
      columns: ["Time", "Event", "Location", "Details"],
      rows: [
        ["9:00 AM", "Opening Ceremony", "Main Stage", "Welcome speech by the mayor"],
        ["10:30 AM", "Cooking Demonstration", "Tent A", "Local chefs show fall recipes"],
        ["12:00 PM", "Lunch Break", "Food Court", "Local food trucks and farmers"],
        ["1:30 PM", "Live Music", "Main Stage", "Acoustic band and local singers"],
        ["3:00 PM", "Raffle Drawing", "Main Stage", "Prize: weekend trip for two"]
      ],
      notes: [
        "Free parking is available at City Hall from 8:30 a.m.",
        "In case of rain, all events will be moved to the Community Center."
      ]
    },
    workshop: {
      title: "Bright Star Inc. — Annual Training Workshop",
      date: "Friday, November 6 · Conference Center, 3rd Floor",
      columns: ["Time", "Session", "Speaker", "Room"],
      rows: [
        ["9:30 – 10:30 AM", "Effective Email Writing", "Jane Park", "Room 201"],
        ["11:00 AM – 12:00 PM", "Time Management", "Michael Cho", "Room 202"],
        ["12:00 – 1:00 PM", "Lunch Break", "—", "Cafeteria"],
        ["1:00 – 2:00 PM", "Customer Service Basics", "Sarah Lee", "Room 201"],
        ["2:30 – 3:30 PM", "Public Speaking", "David Kim", "Room 203"]
      ],
      notes: [
        "Please register for sessions by Tuesday, November 3, on the company intranet.",
        "Workshop handouts will be available at the registration desk."
      ]
    },
    bakery: {
      title: "Green Bean Bakery — Grand Opening Event",
      date: "Saturday, May 9 · 24 Oak Avenue",
      columns: ["Time", "Event", "Details"],
      rows: [
        ["9:00 AM", "Doors Open", "First 50 customers receive a free Americano"],
        ["10:00 AM", "Baking Class", "Limited to 20 people · sign up at the counter"],
        ["12:00 PM", "Free Tasting", "All breads and pastries"],
        ["2:00 PM", "Raffle Drawing", "Prize: one-year bread gift certificate"],
        ["4:00 PM", "Store Closes", "Regular hours: Tuesday–Sunday, 8 a.m. – 4 p.m."]
      ],
      notes: [
        "The baking class is taught in English and lasts about one hour.",
        "Parking is free for customers behind the building."
      ]
    }
  };

  /* ── 문항 ─────────────────────────────────────────────────────── */
  var Q = {

    /* ══════════ PART 1 ══════════ */
    "p1a-1": {
      id: "p1a-1", part: 1, qnum: 1, prep: 45, answer: 45,
      title: "베이커리 그랜드 오픈 안내",
      instruction: "Read the text aloud.",
      passage: "Attention, shoppers! Green Oven Bakery is celebrating its grand opening this Saturday. From nine in the morning, the first fifty customers will receive a free loaf of sourdough bread. We will also offer a twenty percent discount on all cakes and pastries throughout the weekend. Please visit our new store on Maple Street, right next to the city library. We look forward to seeing you there!",
      modelIH: "Attention, shoppers! // Green Oven Bakery is celebrating its grand opening / this Saturday. // From nine in the morning, / the first fifty customers / will receive a free loaf of sourdough bread. // We will also offer a twenty percent discount / on all cakes and pastries / throughout the weekend. // Please visit our new store / on Maple Street, / right next to the city library. // We look forward to seeing you there!",
      modelAL: "**Attention**, shoppers! // Green Oven Bakery is celebrating its grand **opening** // this **Saturday**. // From **nine** in the morning, // the **first fifty** customers // will receive a **free** loaf of sourdough bread. // We will **also** offer a **twenty percent** discount // on all cakes and pastries // throughout the **weekend**. // Please visit our **new** store // on Maple Street, // right next to the city **library**. // We look forward to **seeing you there**!",
      templates: [
        { name: "도입부 톤", body: "Attention, shoppers! — 감탄문 느낌으로 첫 단어에 힘을 주고, 살짝 쉬었다가 이어 읽기" },
        { name: "숫자·퍼센트 읽기", body: "9 → nine / 50 → fifty / 20% → twenty percent (a twenty percent discount)" },
        { name: "위치 안내 문장", body: "on Maple Street, // right next to the city library. — 콤마 뒤는 한 박자 쉬고, 위치 설명은 낮은 톤으로" },
        { name: "마무리 표현", body: "We look forward to seeing you there! — seeing you there에 강세, 끝은 자연스럽게 내리기" }
      ],
      expressions: [
        { en: "grand opening", ko: "그랜드 오픈, 개업 행사" },
        { en: "the first fifty customers", ko: "선착순 50명의 고객" },
        { en: "a twenty percent discount", ko: "20% 할인" },
        { en: "right next to the city library", ko: "시립 도서관 바로 옆에" },
        { en: "We look forward to seeing you there.", ko: "그곳에서 뵙기를 기대하겠습니다." }
      ],
      tips: [
        "45초가 주어지지만 보통 38~42초면 충분해요. 너무 빠르게 읽지 말고 또박또박.",
        "쉼표(,)와 느낌표(!)에서 억양 변화를 주면 점수가 올라갑니다.",
        "sourdough는 /ˈsaʊərdoʊ/ — '사우어도우'처럼 부드럽게."
      ]
    },
    "p1a-2": {
      id: "p1a-2", part: 1, qnum: 2, prep: 45, answer: 45,
      title: "직원 회의 일정 변경 음성메시지",
      instruction: "Read the text aloud.",
      passage: "Hi everyone, this is Daniel from the marketing team. I'm calling to let you know that Thursday's product meeting has been moved to Friday at ten a.m. The meeting will now take place in the large conference room on the third floor, because the second-floor room is being repainted. Please bring your updated sales reports and your laptops. If you have any questions, send me an email by Wednesday afternoon. Thanks, and have a great day.",
      modelIH: "Hi everyone, / this is Daniel / from the marketing team. // I'm calling to let you know that / Thursday's product meeting / has been moved to Friday / at ten a.m. // The meeting will now take place / in the large conference room / on the third floor, / because the second-floor room is being repainted. // Please bring your updated sales reports / and your laptops. // If you have any questions, / send me an email / by Wednesday afternoon. // Thanks, / and have a great day.",
      modelAL: "Hi **everyone**, // this is **Daniel** // from the marketing team. // I'm calling to let you **know** that // **Thursday's** product meeting // has been **moved** to Friday // at **ten** a.m. // The meeting will **now** take place // in the **large** conference room // on the **third** floor, // because the second-floor room is being **repainted**. // Please bring your **updated** sales reports // and your **laptops**. // If you have any **questions**, // send me an email // by **Wednesday** afternoon. // **Thanks**, // and have a great **day**.",
      templates: [
        { name: "전화 메시지 도입", body: "Hi everyone, this is Daniel from the marketing team. — 화자인 척 편하게 시작" },
        { name: "변경 안내 핵심 문장", body: "I'm calling to let you know that ... has been moved to ... — 'let you know'를 한 덩어리로 부드럽게" },
        { name: "이유 설명", body: "... on the third floor, // because the second-floor room is being repainted. — because 앞에서 짧게 쉬기" },
        { name: "부탁·마무리", body: "If you have any questions, // send me an email ... — 부탁은 조금 더 부드럽게, 끝 인사는 가볍게" }
      ],
      expressions: [
        { en: "has been moved to Friday", ko: "금요일로 변경되었다" },
        { en: "take place", ko: "(행사가) 열리다, 개최되다" },
        { en: "on the third floor", ko: "3층에" },
        { en: "is being repainted", ko: "다시 칠해지고 있는 중이다" },
        { en: "updated sales reports", ko: "최신 판매 보고서" }
      ],
      tips: [
        "a.m.은 '에이-엠'으로 또렷하게. 'ten a.m.'을 '텐 에이엠'처럼 연결해도 좋아요.",
        "축약형 I'm, Thursday's, second-floor는 자연스럽게 이어 읽기.",
        "긴 문장은 because, that, and 같은 접속사 앞에서 호흡을 나누세요."
      ]
    },
    "p1b-1": {
      id: "p1b-1", part: 1, qnum: 1, prep: 45, answer: 45,
      title: "피트니스 센터 여름 회원 모집",
      instruction: "Read the text aloud.",
      passage: "Good morning, and welcome to Lakeside Fitness Center! We are excited to offer a special summer membership for all new members. If you sign up before June thirtieth, you will receive one month free and a complimentary personal training session. Our newly renovated gym is open from five a.m. to eleven p.m. every day, and we offer more than thirty group classes each week. Please stop by the front desk to join today!",
      modelIH: "Good morning, / and welcome to Lakeside Fitness Center! // We are excited to offer / a special summer membership / for all new members. // If you sign up before June thirtieth, / you will receive one month free / and a complimentary personal training session. // Our newly renovated gym / is open from five a.m. to eleven p.m. every day, / and we offer more than thirty group classes / each week. // Please stop by the front desk / to join today!",
      modelAL: "Good **morning**, // and **welcome** to Lakeside Fitness Center! // We are **excited** to offer // a special **summer** membership // for all **new** members. // If you sign up before **June thirtieth**, // you will receive **one month free** // and a **complimentary** personal training session. // Our newly **renovated** gym // is open from **five** a.m. to **eleven** p.m. every day, // and we offer **more than thirty** group classes // each week. // Please stop by the **front desk** // to **join today**!",
      templates: [
        { name: "환대 도입", body: "Good morning, and welcome to Lakeside Fitness Center! — 밝고 활기찬 톤으로" },
        { name: "혜택 조건문", body: "If you sign up before June thirtieth, // you will receive one month free ... — 조건(콤마 앞)은 살짝 올리고, 결과는 자연스럽게" },
        { name: "운영 시간 안내", body: "is open from five a.m. to eleven p.m. every day — 시간은 또박또박, from - to 리듬 살리기" },
        { name: "행동 유도", body: "Please stop by the front desk // to join today! — 부드럽지만 확실하게 마무리" }
      ],
      expressions: [
        { en: "a special summer membership", ko: "특별 여름 회원권" },
        { en: "sign up", ko: "가입하다, 등록하다" },
        { en: "complimentary", ko: "무료의" },
        { en: "newly renovated gym", ko: "새로 리모델링한 헬스장" },
        { en: "stop by the front desk", ko: "프런트 데스크에 들르다" }
      ],
      tips: [
        "fitness, membership의 /f/, /ʃ/ 발음을 살짝 길게 정확히.",
        "thirtieth(서티스), thirty(서티) 발음 차이를 구분해 읽으세요.",
        "complimentary는 '컴플리멘터리'처럼 입술을 가볍게 부딪히며."
      ]
    },
    "p1b-2": {
      id: "p1b-2", part: 1, qnum: 2, prep: 45, answer: 45,
      title: "호텔 체크아웃 안내",
      instruction: "Read the text aloud.",
      passage: "Thank you for staying with us at the Harbor View Hotel. We would like to remind you that check-out time is at eleven a.m. If you need a little more time, please contact the front desk before nine a.m. A late check-out fee of twenty dollars will be added to your bill. We also offer a free airport shuttle every hour, starting at six a.m. from the main entrance. We hope you enjoyed your stay and look forward to welcoming you again soon.",
      modelIH: "Thank you / for staying with us / at the Harbor View Hotel. // We would like to remind you that / check-out time is at eleven a.m. // If you need a little more time, / please contact the front desk / before nine a.m. // A late check-out fee of twenty dollars / will be added to your bill. // We also offer a free airport shuttle / every hour, / starting at six a.m. / from the main entrance. // We hope you enjoyed your stay / and look forward to welcoming you again soon.",
      modelAL: "**Thank you** for staying with us // at the Harbor View Hotel. // We would like to **remind** you that // check-out time is at **eleven** a.m. // If you need a little **more** time, // please **contact** the front desk // before **nine** a.m. // A **late** check-out fee of **twenty dollars** // will be added to your bill. // We **also** offer a free airport shuttle // every hour, // starting at **six** a.m. // from the **main entrance**. // We hope you **enjoyed** your stay // and look forward to welcoming you **again soon**.",
      templates: [
        { name: "감사 도입", body: "Thank you for staying with us at the Harbor View Hotel. — 따뜻하고 정중하게" },
        { name: "안내 문장", body: "We would like to remind you that check-out time is at eleven a.m. — remind you that을 부드럽게 연결" },
        { name: "비용 안내", body: "A late check-out fee of twenty dollars // will be added to your bill. — 숫자에 강세, will be added는 자연스럽게 흘리기" },
        { name: "마무리 인사", body: "We hope you enjoyed your stay // and look forward to welcoming you again soon." }
      ],
      expressions: [
        { en: "check-out time", ko: "체크아웃 시간" },
        { en: "contact the front desk", ko: "프런트 데스크에 연락하다" },
        { en: "late check-out fee", ko: "늦은 체크아웃 요금" },
        { en: "will be added to your bill", ko: "청구서에 추가될 것입니다" },
        { en: "airport shuttle", ko: "공항 셔틀버스" }
      ],
      tips: [
        "Would like to는 '우드 라이크 투'처럼 가볍게 이어 읽기.",
        "check-out, shuttle처럼 t가 약한 소리는 너무 세게 끊지 않아도 됩니다.",
        "문장 끝을 올리지 말고 차분하게 내려서 마무리하세요."
      ]
    },
    "p1c-1": {
      id: "p1c-1", part: 1, qnum: 1, prep: 45, answer: 45,
      title: "지역 채용 박람회 안내",
      instruction: "Read the text aloud.",
      passage: "Are you looking for a new job or a fresh start in your career? Then don't miss the Westside Job Fair this Friday! More than forty local companies will be hiring for full-time and part-time positions in sales, technology, and customer service. The event will be held in the City Community Center from ten a.m. to four p.m. Bring several copies of your resume and dress professionally. Admission is free, and no registration is required.",
      modelIH: "Are you looking for a new job / or a fresh start in your career? // Then don't miss the Westside Job Fair / this Friday! // More than forty local companies / will be hiring for full-time and part-time positions / in sales, technology, and customer service. // The event will be held / in the City Community Center / from ten a.m. to four p.m. // Bring several copies of your resume / and dress professionally. // Admission is free, / and no registration is required.",
      modelAL: "Are you **looking for** a new job // or a **fresh start** in your career? // Then don't **miss** the Westside Job Fair // this **Friday**! // More than **forty** local companies // will be **hiring** for full-time and part-time positions // in **sales**, technology, and customer service. // The event will be **held** // in the City Community Center // from **ten** a.m. to **four** p.m. // Bring **several copies** of your resume // and dress **professionally**. // Admission is **free**, // and no registration is **required**.",
      templates: [
        { name: "질문형 도입", body: "Are you looking for a new job ...? — 질문이므로 문장 끝을 살짝 올리기" },
        { name: "목록 나열 억양", body: "in sales, technology, and customer service — 앞의 두 항목은 올리고, 마지막 항목은 내리기" },
        { name: "일시·장소 안내", body: "will be held in the City Community Center / from ten a.m. to four p.m." },
        { name: "마무리", body: "Admission is free, // and no registration is required. — 짧고 명확하게" }
      ],
      expressions: [
        { en: "a fresh start in your career", ko: "커리어의 새로운 출발" },
        { en: "hiring for full-time positions", ko: "정규직 채용 중이다" },
        { en: "The event will be held in ...", ko: "행사는 ~에서 열립니다" },
        { en: "several copies of your resume", ko: "이력서 여러 부" },
        { en: "Admission is free.", ko: "입장료는 무료입니다." }
      ],
      tips: [
        "질문 문장(Are you ~?)은 끝을 올리고, 이어지는 감탄문(don't miss ~!)은 힘있게.",
        "forty / fourteen 발음 혼동 주의 — forty는 '포티'.",
        "resume은 '레주메이' 또는 '리줌' 둘 다 통하지만 한 가지로 일관되게."
      ]
    },
    "p1c-2": {
      id: "p1c-2", part: 1, qnum: 2, prep: 45, answer: 45,
      title: "전기포트 안전 리콜 안내",
      instruction: "Read the text aloud.",
      passage: "Attention, customers. This is an important safety notice from Bright Home Appliances. We have discovered a small defect in our model K-200 electric kettle, which may overheat during use. If you purchased this product between January and March, please stop using it immediately and return it to any of our stores for a full refund or a free replacement. No receipt is required. For more information, call our customer service center at 555-0142. We apologize for any inconvenience.",
      modelIH: "Attention, customers. // This is an important safety notice / from Bright Home Appliances. // We have discovered a small defect / in our model K-200 electric kettle, / which may overheat during use. // If you purchased this product / between January and March, / please stop using it immediately / and return it to any of our stores / for a full refund or a free replacement. // No receipt is required. // For more information, / call our customer service center / at five five five, oh one four two. // We apologize for any inconvenience.",
      modelAL: "**Attention**, customers. // This is an **important** safety notice // from Bright Home Appliances. // We have **discovered** a small defect // in our model **K-two-hundred** electric kettle, // which may **overheat** during use. // If you **purchased** this product // between **January** and March, // please stop using it **immediately** // and return it to any of our stores // for a **full refund** or a **free replacement**. // **No receipt** is required. // For more information, // call our customer service center // at **five five five**, oh one four two. // We **apologize** for any inconvenience.",
      templates: [
        { name: "주의 환기 도입", body: "Attention, customers. This is an important safety notice from ... — 첫 두 문장을 또렷하고 신중하게" },
        { name: "문제 설명", body: "We have discovered a small defect in ..., which may overheat during use. — which 앞에서 짧게 쉬기" },
        { name: "조치 요청", body: "please stop using it immediately / and return it to any of our stores — 명령조가 아닌 정중한 부탁 톤" },
        { name: "전화번호 읽기", body: "555-0142 → five five five, oh one four two (0은 'oh'로 읽는 경우가 많음)" }
      ],
      expressions: [
        { en: "safety notice", ko: "안전 안내" },
        { en: "a small defect", ko: "작은 결함" },
        { en: "may overheat during use", ko: "사용 중 과열될 수 있다" },
        { en: "a full refund or a free replacement", ko: "전액 환불 또는 무상 교환" },
        { en: "We apologize for any inconvenience.", ko: "불편을 드려 죄송합니다." }
      ],
      tips: [
        "제품명 K-200은 '케이 투 헌드레드'처럼 또박또박 읽어 주세요.",
        "긴 조건문은 purchase / between / immediately에서 호흡을 나누세요.",
        "마지막 사과 문장은 조금 낮은 톤으로 정중하게."
      ]
    },

    /* ══════════ PART 2 ══════════ */
    "p2a-1": {
      id: "p2a-1", part: 2, qnum: 3, prep: 45, answer: 30,
      title: "사무실 회의",
      instruction: "Describe the picture in as much detail as you can.",
      image: "assets/photo-office-meeting.jpg",
      imageAlt: "밝은 사무실에서 한 여성이 화이트보드 앞에서 발표하고, 네 명의 동료들이 회의 테이블에 앉아 경청하는 모습",
      question: "Describe the picture in as much detail as you can.",
      modelIH: "This picture shows a business meeting in a bright, modern office. In the center, a woman in a dark jacket is standing in front of a whiteboard and giving a presentation. Four coworkers are sitting around a wooden table, listening to her. There are laptops, notebooks, and cups of coffee on the table. Through the large windows, we can see tall buildings outside. Everyone looks focused and professional.",
      modelAL: "This picture shows a team meeting taking place in a bright, modern office. In the center of the room, a woman wearing a navy blazer is standing in front of a whiteboard and explaining some charts. On both sides of her, four colleagues are seated around a large wooden conference table, listening carefully. There are several open laptops, notebooks, and glasses of water on the table. In the background, large windows let in plenty of natural light. Everyone seems focused and engaged in the discussion.",
      templates: [
        { name: "도입 (3초)", body: "This picture shows a team meeting taking place in a bright, modern office." },
        { name: "중앙 인물 + 행동", body: "In the center, a woman wearing a navy blazer is standing in front of a whiteboard and explaining some charts." },
        { name: "주변 인물", body: "Four colleagues are seated around a wooden table, listening carefully." },
        { name: "사물·배경", body: "There are several laptops, notebooks, and glasses of water on the table. In the background, large windows let in natural light." },
        { name: "마무리 추정", body: "Everyone seems focused and engaged in the discussion." }
      ],
      expressions: [
        { en: "give a presentation", ko: "발표하다" },
        { en: "stand in front of a whiteboard", ko: "화이트보드 앞에 서 있다" },
        { en: "sit around a conference table", ko: "회의 테이블에 둘러앉다" },
        { en: "natural light", ko: "자연광" },
        { en: "focused and engaged", ko: "집중하고 몰입한" }
      ],
      tips: [
        "30초면 6~7문장이 딱 맞아요. 도입 → 중앙 → 주변 → 사물 → 배경 → 추정 순서!",
        "whiteboard, charts, conference table처럼 사진의 세부 소품을 하나 이상 꼭 언급하세요.",
        "'wear a navy blazer'처럼 복장 묘사를 넣으면 어휘 점수가 올라갑니다."
      ]
    },
    "p2a-2": {
      id: "p2a-2", part: 2, qnum: 4, prep: 45, answer: 30,
      title: "야외 농산물 시장",
      instruction: "Describe the picture in as much detail as you can.",
      image: "assets/photo-farmers-market.jpg",
      imageAlt: "화창한 날 야외 시장에서 앞치마를 두른 상인이 손님에게 종이봉투를 건네고, 나무 상자에 과일과 채소가 가득한 모습",
      question: "Describe the picture in as much detail as you can.",
      modelIH: "This picture shows a busy outdoor farmers market on a sunny day. On the left, a man wearing an apron is handing a brown paper bag to a customer. In front of him, there are wooden crates full of fresh vegetables, fruit, and colorful flowers. Several shoppers are walking around in the background. On the right, a young boy is holding a colorful balloon. The atmosphere looks lively and friendly.",
      modelAL: "This picture shows a lively outdoor farmers market on a sunny morning. In the foreground, a vendor in an apron is handing a paper bag to a smiling woman. In front of them, wooden crates are filled with fresh fruits and vegetables, and beautiful bouquets of flowers are on display. Behind them, several shoppers are browsing around the canopy tents. On the right side, a little boy is holding a balloon and walking with his mother. Overall, the scene looks cheerful and full of energy.",
      templates: [
        { name: "도입", body: "This picture shows a lively outdoor farmers market on a sunny morning." },
        { name: "왼쪽 인물 + 행동", body: "On the left, a vendor in an apron is handing a paper bag to a smiling woman." },
        { name: "앞쪽 사물 묘사", body: "In front of them, wooden crates are filled with fresh fruits and vegetables, and bouquets of flowers are on display." },
        { name: "배경", body: "Behind them, several shoppers are browsing around the canopy tents." },
        { name: "오른쪽 디테일 + 마무리", body: "On the right side, a little boy is holding a balloon. Overall, the scene looks cheerful and full of energy." }
      ],
      expressions: [
        { en: "a vendor in an apron", ko: "앞치마를 두른 상인" },
        { en: "hand a paper bag to a customer", ko: "손님에게 종이봉투를 건네다" },
        { en: "wooden crates filled with ...", ko: "~로 가득 찬 나무 상자" },
        { en: "browse around the shops", ko: "가게들을 둘러보다" },
        { en: "on display", ko: "진열된" }
      ],
      tips: [
        "시제는 현재진행형(is/are + -ing)으로 통일하면 훨씬 자연스러워요.",
        "사람뿐 아니라 과일·채소·꽃·천막(canopy tent) 같은 사물도 꼭 묘사하세요.",
        "마지막 한 문장은 분위기 추정('The atmosphere looks ~')으로 마무리."
      ]
    },
    "p2b-1": {
      id: "p2b-1", part: 2, qnum: 3, prep: 45, answer: 30,
      title: "공항 체크인 카운터",
      instruction: "Describe the picture in as much detail as you can.",
      image: "assets/photo-airport-checkin.jpg",
      imageAlt: "공항 카운터에서 베이지색 코트를 입은 여성이 탑승 수속 직원에게 여권을 건네고, 옆에 캐리어가 놓인 모습",
      question: "Describe the picture in as much detail as you can.",
      modelIH: "This picture shows an airport check-in area. In the center, a female passenger in a beige coat is standing at a counter and talking to a male airline agent. She is handing him her passport, and her black suitcase is on the scale next to her. In the background, other passengers are waiting in line with their luggage. A large flight information board hangs above the counter. The airport looks bright and crowded.",
      modelAL: "This picture shows a busy airport check-in counter. In the foreground, a woman in a beige coat is handing her passport to a male airline agent behind the counter. Next to her, a black suitcase is placed on the baggage scale. Behind them, a line of passengers with luggage is waiting to check in. Above the counter, a large departure board is displaying flight information, and the terminal has a high ceiling with big windows. The setting looks modern and bustling.",
      templates: [
        { name: "도입", body: "This picture shows a busy airport check-in counter." },
        { name: "주인물 + 행동", body: "In the foreground, a woman in a beige coat is handing her passport to a male airline agent." },
        { name: "핵심 사물", body: "Next to her, a black suitcase is placed on the baggage scale." },
        { name: "배경", body: "Behind them, a line of passengers with luggage is waiting to check in." },
        { name: "공간 묘사 + 마무리", body: "Above the counter, a large departure board is displaying flight information. The setting looks modern and bustling." }
      ],
      expressions: [
        { en: "airline agent / check-in counter", ko: "항공사 직원 / 체크인 카운터" },
        { en: "hand her passport to the agent", ko: "직원에게 여권을 건네다" },
        { en: "on the baggage scale", ko: "수하물 저울 위에" },
        { en: "departure board", ko: "출발 안내판" },
        { en: "high ceiling with big windows", ko: "큰 창이 있는 높은 천장" }
      ],
      tips: [
        "passport, suitcase, departure board처럼 장소를 특정짓는 물건을 꼭 넣으세요.",
        "'behind the counter', 'above the counter' 같은 전치사 표현이 위치 점수를 만들어 줍니다.",
        "마지막에 'The setting looks modern and bustling'으로 분위기를 요약."
      ]
    },
    "p2b-2": {
      id: "p2b-2", part: 2, qnum: 4, prep: 45, answer: 30,
      title: "공원 피크닉",
      instruction: "Describe the picture in as much detail as you can.",
      image: "assets/photo-park-picnic.jpg",
      imageAlt: "화창한 공원 잔디밭 돗자리에 가족과 친구들이 앉아 음식을 나누고, 옆에 누런 개가 누워 있으며 뒤편에서 누군가 연을 날리는 모습",
      question: "Describe the picture in as much detail as you can.",
      modelIH: "This picture shows a family having a picnic in a park on a sunny day. In the foreground, several people are sitting on a blanket on the grass. They are eating food and talking together, and a golden dog is lying beside them. In the background, a man is flying a kite, and a few people are walking along a path. There are many green trees under a blue sky.",
      modelAL: "This picture shows a group of people enjoying a picnic in a sunny park. In the foreground, a family and their friends are sitting on a blanket spread out on the grass, sharing sandwiches, fruit, and drinks. A golden retriever is lying calmly next to them. In the background, a man is flying a colorful kite, and a few people are riding bicycles along a path. Tall green trees surround the park under a clear blue sky. The scene looks relaxed and peaceful.",
      templates: [
        { name: "도입", body: "This picture shows a group of people enjoying a picnic in a sunny park." },
        { name: "앞쪽 인물 + 행동", body: "In the foreground, a family and their friends are sitting on a blanket spread out on the grass." },
        { name: "동물·사물 디테일", body: "A golden retriever is lying calmly next to them." },
        { name: "배경", body: "In the background, a man is flying a colorful kite, and a few people are riding bicycles along a path." },
        { name: "마무리", body: "Tall green trees surround the park under a clear blue sky. The scene looks relaxed and peaceful." }
      ],
      expressions: [
        { en: "sit on a blanket spread out on the grass", ko: "잔디에 펼친 돗자리에 앉다" },
        { en: "share sandwiches and fruit", ko: "샌드위치와 과일을 나눠 먹다" },
        { en: "a golden retriever is lying next to them", ko: "골든 리트리버가 옆에 누워 있다" },
        { en: "fly a kite", ko: "연을 날리다" },
        { en: "relaxed and peaceful", ko: "여유롭고 평화로운" }
      ],
      tips: [
        "foreground(앞쪽) → background(뒤쪽)로 시선을 이동하며 말하면 구조가 또렷해요.",
        "사람, 동물, 사물(연·자전거·나무)을 골고루 언급하세요.",
        "날씨 표현('under a clear blue sky') 하나면 마무리가 풍성해집니다."
      ]
    },

    /* ══════════ PART 3 ══════════ */
    "p3a-1": {
      id: "p3a-1", part: 3, qnum: 5, prep: 3, answer: 15,
      title: "회사 야외 피크닉 — 시간과 장소",
      instruction: "Respond to the question.",
      context: "Your company is planning an outdoor picnic for its employees next month. Your manager is asking you for some ideas.",
      question: "When and where would be a good time and place for the picnic?",
      modelIH: "I think early October would be the best time, because the weather is usually cool and pleasant. As for the place, I'd recommend Riverside Park. It's close to the office, so everyone can get there easily by bus.",
      modelAL: "I'd suggest holding it on a Saturday in early October, since the weather is usually cool and sunny then, and people are less busy on weekends. For the location, I think Riverside Park would be ideal. It's only twenty minutes from the office by bus, and it has a large lawn where we can play games.",
      templates: [
        { name: "시간 제안", body: "I think early October would be the best time, because the weather is usually cool and pleasant." },
        { name: "장소 제안", body: "As for the place, I'd recommend Riverside Park. It's close to the office, so everyone can get there easily." },
        { name: "15초 뼈대", body: "답(시간+장소) → 이유(날씨·접근성) → 짧은 덧붙임 (2~3문장)" }
      ],
      expressions: [
        { en: "hold a picnic", ko: "피크닉을 열다" },
        { en: "As for the place, ...", ko: "장소로 말하자면 ~" },
        { en: "I'd recommend + 명사/-ing", ko: "~를 추천합니다" },
        { en: "It's close to the office.", ko: "사무실에서 가깝습니다." },
        { en: "be ideal for ...", ko: "~에 이상적이다" }
      ],
      tips: [
        "준비 3초뿐이니 '시간 → 장소 → 이유 1개'만 정해도 절반은 성공!",
        "질문이 두 가지(When & Where)면 둘 다 반드시 답하세요.",
        "위치는 '사무실에서 가깝다', '대중교통이 편하다' 같은 이유를 한 문장 붙이면 좋아요."
      ]
    },
    "p3a-2": {
      id: "p3a-2", part: 3, qnum: 6, prep: 3, answer: 15,
      title: "회사 야외 피크닉 — 직원 활동",
      instruction: "Respond to the question.",
      context: "Your company is planning an outdoor picnic for its employees next month. Your manager is asking you for some ideas.",
      question: "What kinds of activities should we prepare for the employees?",
      modelIH: "We could prepare some team games, like a relay race and tug-of-war. We can also have a barbecue, and maybe give small prizes to the winners. That way, everyone can have fun and get to know each other better.",
      modelAL: "I think we should prepare a mix of active and relaxing activities. In the morning, we could organize team games like a relay race and a treasure hunt, which would help people from different departments get to know each other. In the afternoon, we could have a barbecue and a small raffle with prizes. That way, everyone can enjoy the day at their own pace.",
      templates: [
        { name: "제안 + 예시", body: "We could prepare some team games, like a relay race and tug-of-war." },
        { name: "추가 제안", body: "We can also have a barbecue, and maybe give small prizes to the winners." },
        { name: "효과 마무리", body: "That way, everyone can have fun and get to know each other better." }
      ],
      expressions: [
        { en: "a relay race", ko: "이어달리기" },
        { en: "tug-of-war", ko: "줄다리기" },
        { en: "a treasure hunt", ko: "보물찾기" },
        { en: "get to know each other", ko: "서로 알아 가다" },
        { en: "at their own pace", ko: "각자 편한 속도로" }
      ],
      tips: [
        "활동을 2개 이상 나열하고, 'That way, ...'로 효과를 붙이면 15초가 알차게 채워져요.",
        "like나 such as로 예시를 이어 말하면 자연스럽습니다.",
        "'We could ~'는 부드러운 제안 표현으로 반복해서 써도 좋아요."
      ]
    },
    "p3a-3": {
      id: "p3a-3", part: 3, qnum: 7, prep: 3, answer: 30,
      title: "회사 야외 피크닉 — 가장 중요한 준비",
      instruction: "Respond to the question.",
      context: "Your company is planning an outdoor picnic for its employees next month. Your manager is asking you for some ideas.",
      question: "What is the most important thing to consider when preparing for an outdoor company picnic? Explain with specific reasons.",
      modelIH: "I think the most important thing is to check the weather in advance. If it rains, the picnic would be canceled, so we need a backup plan. For example, we could reserve an indoor hall nearby just in case. We should also make sure there is enough food and water for everyone, especially if the weather is hot.",
      modelAL: "The most important thing to consider is having a backup plan for bad weather. Since it's an outdoor event, a sudden rain could ruin the whole picnic. For example, we could reserve a nearby indoor hall or rent a large tent in advance. Also, we should prepare plenty of water and sunscreen, because people may spend a long time outside. With these preparations, the event will be safe and enjoyable for everyone.",
      templates: [
        { name: "핵심 답", body: "The most important thing to consider is having a backup plan for bad weather." },
        { name: "이유", body: "Since it's an outdoor event, a sudden rain could ruin the whole picnic." },
        { name: "구체적 예시", body: "For example, we could reserve a nearby indoor hall or rent a large tent in advance." },
        { name: "30초 뼈대", body: "핵심 답 → 이유 → 예시 → 덧붙일 점 or 마무리 (4~5문장)" }
      ],
      expressions: [
        { en: "The most important thing to consider is ...", ko: "가장 고려해야 할 점은 ~입니다" },
        { en: "in advance", ko: "미리, 사전에" },
        { en: "a backup plan", ko: "대비책, 플랜 B" },
        { en: "just in case", ko: "만일을 대비해" },
        { en: "ruin the whole picnic", ko: "피크닉 전체를 망치다" }
      ],
      tips: [
        "30초 답변은 '핵심 답 → 왜? → 예를 들어 → 정리' 4문장이 기본 뼈대.",
        "For example로 구체적인 예(실내 홀 예약, 천막 대여)를 꼭 넣으세요.",
        "질문이 'specific reasons'를 요구하면 이유를 한 가지 더 덧붙이면 안전합니다."
      ]
    },
    "p3b-1": {
      id: "p3b-1", part: 3, qnum: 5, prep: 3, answer: 15,
      title: "친구의 카페 오픈 — 손님 끌기",
      instruction: "Respond to the question.",
      context: "Your friend is opening a small café in your neighborhood next month. You are talking with your friend about the new business.",
      question: "What should I do to attract customers when the café opens?",
      modelIH: "I think you should hold a grand opening event. For example, you could give a free drink to the first twenty customers and offer a ten percent discount during the first week. You can also post photos of your café on social media to let people know about it.",
      modelAL: "I think the best way is to hold a grand opening event. You could give a free drink to the first twenty customers and offer a discount during the opening weekend. Also, you should post attractive photos of your café on social media and ask your friends to share them. That would help people in the neighborhood notice your shop quickly.",
      templates: [
        { name: "제안", body: "I think you should hold a grand opening event." },
        { name: "구체적 예", body: "You could give a free drink to the first twenty customers and offer a discount during the opening weekend." },
        { name: "추가 조언", body: "You should also post attractive photos of your café on social media." }
      ],
      expressions: [
        { en: "a grand opening event", ko: "개업 기념 행사" },
        { en: "attract customers", ko: "손님을 끌다" },
        { en: "offer a discount", ko: "할인을 제공하다" },
        { en: "post photos on social media", ko: "소셜 미디어에 사진을 올리다" },
        { en: "let people know about it", ko: "사람들에게 알리다" }
      ],
      tips: [
        "조언 질문에는 'I think you should ~' / 'You could ~'로 시작하면 바로 답이 됩니다.",
        "구체적인 숫자(첫 20명, 10% 할인)를 넣으면 내용이 살아나요.",
        "SNS 홍보는 카페·매장 문제의 만능 답안 카드!"
      ]
    },
    "p3b-2": {
      id: "p3b-2", part: 3, qnum: 6, prep: 3, answer: 15,
      title: "친구의 카페 오픈 — 메뉴",
      instruction: "Respond to the question.",
      context: "Your friend is opening a small café in your neighborhood next month. You are talking with your friend about the new business.",
      question: "What kind of food and drinks should I offer on the menu?",
      modelIH: "You should offer a few popular drinks like Americanos and lattes, plus some simple desserts like cakes and cookies. I think it's better to have a small menu with high quality than too many choices. You could also add one or two special drinks for the season.",
      modelAL: "I'd recommend keeping the menu simple but unique. Of course, you need basic items like Americanos and lattes, but you should also offer one or two signature drinks, such as a homemade lemonade or a specialty latte, so customers remember your café. For food, fresh cakes and cookies that go well with coffee would be good sellers. A small, high-quality menu is easier to manage and keeps costs down.",
      templates: [
        { name: "기본 메뉴", body: "You should offer a few popular drinks like Americanos and lattes, plus simple desserts." },
        { name: "차별화 메뉴", body: "You could also add one or two signature drinks, such as a homemade lemonade." },
        { name: "이유", body: "A small, high-quality menu is easier to manage and keeps costs down." }
      ],
      expressions: [
        { en: "signature drink", ko: "시그니처(대표) 음료" },
        { en: "homemade lemonade", ko: "수제 레모네이드" },
        { en: "go well with coffee", ko: "커피와 잘 어울리다" },
        { en: "keep the menu simple", ko: "메뉴를 간단하게 유지하다" },
        { en: "keep costs down", ko: "비용을 낮게 유지하다" }
      ],
      tips: [
        "메뉴 질문은 '기본 메뉴 + 차별화 메뉴 + 이유' 3단 구성이 가장 안정적이에요.",
        "such as / like로 예시를 두 개씩 붙이면 15초가 자연스럽게 채워집니다.",
        "질문이 food and drinks 둘 다 물었으면 음료와 음식 모두 언급하세요."
      ]
    },
    "p3b-3": {
      id: "p3b-3", part: 3, qnum: 7, prep: 3, answer: 30,
      title: "친구의 카페 오픈 — 성공의 핵심",
      instruction: "Respond to the question.",
      context: "Your friend is opening a small café in your neighborhood next month. You are talking with your friend about the new business.",
      question: "What do you think is the most important thing for a new café to succeed? Give specific reasons.",
      modelIH: "I think the most important thing is friendly service. Customers go to a café to relax, so if the staff are kind and welcoming, people will come back. Good coffee is important, too, but service makes customers feel comfortable. For example, remembering regular customers' favorite drinks can make a big difference.",
      modelAL: "I believe the most important thing is to build a friendly relationship with customers. There are many cafés in the neighborhood, so people want to go to a place where they feel welcome. For example, if the owner remembers regular customers' favorite drinks and greets them warmly, they will want to come back. Of course, good quality coffee is necessary, but warm service is what makes a café special and keeps customers coming back.",
      templates: [
        { name: "핵심 답", body: "I believe the most important thing is to build a friendly relationship with customers." },
        { name: "이유", body: "There are many cafés in the neighborhood, so people want to go to a place where they feel welcome." },
        { name: "구체적 예", body: "For example, if the owner remembers regular customers' favorite drinks, they will want to come back." },
        { name: "양보 + 정리", body: "Of course, good quality coffee is necessary, but warm service is what makes a café special." }
      ],
      expressions: [
        { en: "build a friendly relationship with ...", ko: "~와 친근한 관계를 쌓다" },
        { en: "feel welcome", ko: "환영받는다고 느끼다" },
        { en: "regular customers", ko: "단골손님" },
        { en: "make a big difference", ko: "큰 차이를 만들다" },
        { en: "keep customers coming back", ko: "손님이 계속 다시 찾게 하다" }
      ],
      tips: [
        "서비스·친절·단골 관리는 카페/매장 '성공 요인' 질문의 만능 소재입니다.",
        "'Of course, ~ is important, but ...' 구조로 양보한 뒤 내 주장을 강조하면 AL 느낌이 나요.",
        "30초 동안 이유 + 예시를 반드시 한 세트 넣으세요."
      ]
    },
    "p3c-1": {
      id: "p3c-1", part: 3, qnum: 5, prep: 3, answer: 15,
      title: "신입사원 연수 워크숍 — 주제",
      instruction: "Respond to the question.",
      context: "Your company is planning a one-day training workshop for new employees. Your team leader is asking for your ideas.",
      question: "What topics should the workshop cover?",
      modelIH: "I think the workshop should cover basic communication skills and company policies. New employees need to know how to write emails and talk to customers. It would also be helpful to teach them how to use the company's software.",
      modelAL: "I think the workshop should cover two main topics. First, practical communication skills, such as writing professional emails and handling phone calls with clients. Second, the company's policies and culture, including working hours and safety rules. These topics will help new employees feel more confident and adapt to the company quickly.",
      templates: [
        { name: "두 가지 주제 제시", body: "I think the workshop should cover two main topics. First, ... Second, ..." },
        { name: "예시", body: "practical communication skills, such as writing professional emails and handling phone calls" },
        { name: "효과", body: "These topics will help new employees adapt to the company quickly." }
      ],
      expressions: [
        { en: "cover a topic", ko: "주제를 다루다" },
        { en: "company policies", ko: "회사 규정" },
        { en: "handle phone calls with clients", ko: "고객 전화를 응대하다" },
        { en: "practical skills", ko: "실무 기술" },
        { en: "adapt to the company", ko: "회사에 적응하다" }
      ],
      tips: [
        "'First, ... Second, ...'로 주제 두 개를 나눠 말하면 구조 점수가 확실히 올라가요.",
        "신입사원 연수 문제는 '커뮤니케이션 + 회사 규정/문화'를 기본 소재로 기억해 두세요.",
        "마지막에 'These topics will help ~'으로 효과를 붙이면 깔끔하게 끝납니다."
      ]
    },
    "p3c-2": {
      id: "p3c-2", part: 3, qnum: 6, prep: 3, answer: 15,
      title: "신입사원 연수 워크숍 — 강사",
      instruction: "Respond to the question.",
      context: "Your company is planning a one-day training workshop for new employees. Your team leader is asking for your ideas.",
      question: "Who would be a good speaker for the workshop?",
      modelIH: "I think our marketing manager would be a good speaker. She has worked here for ten years, so she knows the company very well. She is also good at explaining things in an easy way, so new employees can understand easily.",
      modelAL: "I'd recommend inviting our marketing manager, Ms. Kim. She has more than ten years of experience at our company, so she can share real examples and practical knowledge. In addition, she is known for her clear and interesting presentations, which will keep new employees engaged. If she is not available, we could also invite an outside expert from a training company.",
      templates: [
        { name: "추천", body: "I'd recommend inviting our marketing manager, Ms. Kim." },
        { name: "이유 1", body: "She has more than ten years of experience, so she can share real examples." },
        { name: "이유 2 / 대안", body: "She is known for her clear presentations. If she is not available, we could invite an outside expert." }
      ],
      expressions: [
        { en: "be known for ...", ko: "~로 유명하다" },
        { en: "share real examples", ko: "실제 사례를 공유하다" },
        { en: "practical knowledge", ko: "실무 지식" },
        { en: "keep the audience engaged", ko: "청중을 몰입하게 하다" },
        { en: "an outside expert", ko: "외부 전문가" }
      ],
      tips: [
        "인물 추천 질문은 '누구 + 경력/전문성 이유 + 성격/발표 스타일'로 답하세요.",
        "대안 한 줄('If she is not available, ...')을 넣으면 답이 풍성해집니다.",
        "실제 회사 사람 이름 대신 'our marketing manager' 같은 직책도 좋아요."
      ]
    },
    "p3c-3": {
      id: "p3c-3", part: 3, qnum: 7, prep: 3, answer: 30,
      title: "신입사원 연수 워크숍 — 첫날 조언",
      instruction: "Respond to the question.",
      context: "Your company is planning a one-day training workshop for new employees. Your team leader is asking for your ideas.",
      question: "What advice would you give to new employees on their first day? Explain with reasons.",
      modelIH: "My advice is to ask questions when they don't understand something. It's normal for new employees not to know everything. If they ask their coworkers, they can learn faster and avoid mistakes. Also, they should try to get along with their team members and be polite to everyone.",
      modelAL: "My first piece of advice would be to ask questions without worrying about looking inexperienced. It's natural to have questions on the first day, and asking coworkers can help them learn faster and avoid mistakes. Second, I would tell them to take notes and be punctual. Being on time and well-prepared shows respect for the team and helps them build a good reputation. Finally, I would encourage them to introduce themselves to coworkers and join team lunches, since good relationships make work much easier.",
      templates: [
        { name: "조언 1 + 이유", body: "My first piece of advice would be to ask questions without worrying about looking inexperienced." },
        { name: "조언 2", body: "Second, I would tell them to take notes and be punctual." },
        { name: "조언 3 + 마무리", body: "Finally, I would encourage them to introduce themselves to coworkers and join team lunches." }
      ],
      expressions: [
        { en: "My first piece of advice would be to ...", ko: "첫 번째 조언은 ~입니다" },
        { en: "be punctual", ko: "시간을 잘 지키다" },
        { en: "take notes", ko: "메모하다" },
        { en: "build a good reputation", ko: "좋은 평판을 쌓다" },
        { en: "get along with team members", ko: "팀원들과 잘 지내다" }
      ],
      tips: [
        "30초 조언 문제는 조언 2~3개를 이유와 함께 나열하면 됩니다.",
        "'ask questions / take notes / be punctual / get along with coworkers'는 어디에나 쓰는 조언 카드!",
        "Finally, ... 'since ~'로 30초를 깔끔하게 마무리하세요."
      ]
    },

    /* ══════════ PART 4 ══════════ */
    "p4a-1": {
      id: "p4a-1", part: 4, qnum: 8, prep: 3, answer: 15, read: 45,
      title: "가을 축제 일정표 — 요리 시연 시간",
      instruction: "Read the information provided, then respond to the question.",
      context: "You are looking at the schedule for the Westview Community Harvest Festival. A visitor is asking you about the event.",
      tableId: "harvest",
      question: "When does the cooking demonstration start?",
      modelIH: "The cooking demonstration starts at ten thirty in the morning. It will be held in Tent A, where local chefs will show fall recipes.",
      modelAL: "The cooking demonstration is starting at ten thirty in the morning. It will take place in Tent A, where local chefs will demonstrate some fall recipes. So if you come a little before ten thirty, you won't miss it.",
      templates: [
        { name: "시간 답하기", body: "The cooking demonstration starts at ten thirty in the morning." },
        { name: "장소 덧붙이기", body: "It will be held in Tent A." },
        { name: "추가 정보", body: "... where local chefs will show fall recipes." }
      ],
      expressions: [
        { en: "start / begin at + 시간", ko: "~시에 시작하다" },
        { en: "take place in/at + 장소", ko: "~에서 열리다" },
        { en: "cooking demonstration", ko: "요리 시연" },
        { en: "Tent A", ko: "A 천막" },
        { en: "fall recipes", ko: "가을 요리 레시피" }
      ],
      tips: [
        "Part 4는 표에서 답을 찾아 '시간 → 장소 → 한마디 더'로 말하면 충분히 고득점.",
        "10:30 AM은 'ten thirty a.m.' / 'half past ten' 둘 다 가능하지만 명확하게 숫자로!",
        "질문이 When만 물어도 장소를 덧붙이면 내용 점수가 올라갑니다."
      ]
    },
    "p4a-2": {
      id: "p4a-2", part: 4, qnum: 9, prep: 3, answer: 15,
      title: "가을 축제 일정표 — 라이브 음악 장소",
      instruction: "Respond to the question.",
      context: "You are looking at the schedule for the Westview Community Harvest Festival. A visitor is asking you about the event.",
      tableId: "harvest",
      question: "Where will the live music take place?",
      modelIH: "The live music will take place on the Main Stage at one thirty p.m. An acoustic band and local singers will perform there.",
      modelAL: "The live music will be held on the Main Stage at one thirty p.m., and an acoustic band and local singers will be performing. The Main Stage is also where the opening ceremony and raffle drawing take place, so it's easy to find.",
      templates: [
        { name: "장소 답하기", body: "The live music will take place on the Main Stage." },
        { name: "시간·내용 덧붙이기", body: "It starts at one thirty p.m., and an acoustic band and local singers will perform there." }
      ],
      expressions: [
        { en: "live music", ko: "라이브 음악, 현장 연주" },
        { en: "Main Stage", ko: "메인 무대" },
        { en: "an acoustic band", ko: "어쿠스틱 밴드" },
        { en: "perform", ko: "공연하다" },
        { en: "take place", ko: "열리다" }
      ],
      tips: [
        "Where 질문에는 'on the Main Stage'처럼 장소를 먼저 딱 말하고 시작.",
        "표의 Details 열(어쿠스틱 밴드·지역 가수)을 덧붙이면 15초가 넉넉해요.",
        "장소 이름은 정확하게, 관사(on the)를 붙여 말하세요."
      ]
    },
    "p4a-3": {
      id: "p4a-3", part: 4, qnum: 10, prep: 3, answer: 30,
      title: "가을 축제 일정표 — 12시 30분 도착 시 참여 가능 행사",
      instruction: "Respond to the question. (In the real test, Question 10 is played twice.)",
      context: "You are looking at the schedule for the Westview Community Harvest Festival. A visitor is asking you about the event.",
      tableId: "harvest",
      question: "A visitor cannot arrive at the festival until 12:30 p.m. Which events can they still attend? Explain.",
      modelIH: "If the visitor arrives at twelve thirty, they can still attend the live music at one thirty and the raffle drawing at three o'clock. Both events are on the Main Stage. However, they will miss the opening ceremony and the cooking demonstration.",
      modelAL: "If the visitor arrives at twelve thirty, they can join the lunch at the Food Court first, and then attend the live music on the Main Stage at one thirty. After that, they can also take part in the raffle drawing at three o'clock for a chance to win a weekend trip. Unfortunately, they will miss the opening ceremony and the cooking demonstration, but there are still three events they can enjoy.",
      templates: [
        { name: "가능한 것 먼저", body: "If the visitor arrives at twelve thirty, they can still attend the live music at one thirty and the raffle drawing at three o'clock." },
        { name: "공통 장소 언급", body: "Both events are on the Main Stage." },
        { name: "불가능한 것", body: "However, they will miss the opening ceremony and the cooking demonstration." }
      ],
      expressions: [
        { en: "still attend", ko: "여전히 참석할 수 있다" },
        { en: "raffle drawing", ko: "경품 추첨" },
        { en: "take part in", ko: "참여하다" },
        { en: "unfortunately", ko: "유감스럽게도" },
        { en: "miss an event", ko: "행사를 놓치다" }
      ],
      tips: [
        "Q10은 질문을 두 번 들려줍니다. 첫 번째에 조건(12:30)과 할 일(참여 가능 행사 설명)을 메모하세요.",
        "시간 순서대로 '가능한 행사 → 장소 → 못 하는 행사'로 말하면 30초가 깔끔합니다.",
        "Lunch Break(12:00)는 도착 시각보다 일찍 시작하지만 아직 진행 중이므로 '점심을 할 수 있다'로 언급해도 좋아요."
      ]
    },
    "p4b-1": {
      id: "p4b-1", part: 4, qnum: 8, prep: 3, answer: 15, read: 45,
      title: "사내 워크숍 안내 — 시간 관리 세션 시작",
      instruction: "Read the information provided, then respond to the question.",
      context: "You are looking at the schedule for Bright Star Inc.'s Annual Training Workshop. An employee is asking you about the workshop.",
      tableId: "workshop",
      question: "What time does the Time Management session begin?",
      modelIH: "The Time Management session begins at eleven o'clock in the morning. It will be led by Michael Cho in Room 202.",
      modelAL: "The Time Management session starts at eleven a.m. in Room 202, and Mr. Michael Cho will be the speaker. It runs until noon, right before the lunch break, so there is plenty of time to grab a seat.",
      templates: [
        { name: "시간 답하기", body: "The Time Management session begins at eleven o'clock in the morning." },
        { name: "담당자·장소", body: "It will be led by Michael Cho in Room 202." },
        { name: "연결 정보", body: "It runs until noon, right before the lunch break." }
      ],
      expressions: [
        { en: "session", ko: "(교육·회의) 세션, 시간" },
        { en: "Time Management", ko: "시간 관리" },
        { en: "be led by + 사람", ko: "~가 진행하다" },
        { en: "run until noon", ko: "정오까지 진행되다" },
        { en: "right before", ko: "바로 전에" }
      ],
      tips: [
        "표의 Time 열을 보고 시작 시간을 정확히 말하세요. 11:00 AM = eleven a.m.",
        "세션 문제는 '시간 + 발표자 + 장소' 세트로 외워 두면 15초가 금방 차요.",
        "표에 없는 내용은 지어내지 말고 표 안의 정보만 말하세요."
      ]
    },
    "p4b-2": {
      id: "p4b-2", part: 4, qnum: 9, prep: 3, answer: 15,
      title: "사내 워크숍 안내 — 퍼블릭 스피킹 발표자",
      instruction: "Respond to the question.",
      context: "You are looking at the schedule for Bright Star Inc.'s Annual Training Workshop. An employee is asking you about the workshop.",
      tableId: "workshop",
      question: "Who will give the Public Speaking session?",
      modelIH: "The Public Speaking session will be given by David Kim. It will be held in Room 203 from two thirty to three thirty.",
      modelAL: "David Kim will be the speaker for the Public Speaking session. The session is scheduled from two thirty to three thirty p.m. in Room 203, on the third floor.",
      templates: [
        { name: "발표자 답하기", body: "The Public Speaking session will be given by David Kim." },
        { name: "시간·장소 덧붙이기", body: "It will be held in Room 203 from two thirty to three thirty." }
      ],
      expressions: [
        { en: "give a session", ko: "세션을 진행하다" },
        { en: "Public Speaking", ko: "대중 연설, 스피치" },
        { en: "be scheduled from A to B", ko: "A부터 B까지 예정되어 있다" },
        { en: "speaker", ko: "발표자, 강사" },
        { en: "Room 203", ko: "203호" }
      ],
      tips: [
        "Who 질문은 이름을 첫 문장에 바로 말하세요. 'David Kim will be the speaker for ...'",
        "세션 이름은 질문 그대로 사용하면 틀릴 일이 없어요(Public Speaking session).",
        "덧붙임: 'in Room 203, from two thirty to three thirty p.m.'"
      ]
    },
    "p4b-3": {
      id: "p4b-3", part: 4, qnum: 10, prep: 3, answer: 30,
      title: "사내 워크숍 안내 — 201호 세션과 등록 방법",
      instruction: "Respond to the question. (In the real test, Question 10 is played twice.)",
      context: "You are looking at the schedule for Bright Star Inc.'s Annual Training Workshop. An employee is asking you about the workshop.",
      tableId: "workshop",
      question: "An employee can only attend sessions held in Room 201. Which sessions can she attend, and what should she do to register?",
      modelIH: "She can attend two sessions in Room 201: Effective Email Writing at nine thirty and Customer Service Basics at one o'clock. To register, she should sign up on the company intranet by Tuesday, November 3.",
      modelAL: "She can attend the Effective Email Writing session from nine thirty to ten thirty a.m. and the Customer Service Basics session from one to two p.m., since both are held in Room 201. To register, she needs to sign up on the company intranet by Tuesday, November 3. She can also pick up the workshop handouts at the registration desk.",
      templates: [
        { name: "해당 세션 찾기", body: "She can attend the Effective Email Writing session and the Customer Service Basics session, since both are held in Room 201." },
        { name: "등록 방법", body: "To register, she needs to sign up on the company intranet by Tuesday, November 3." },
        { name: "추가 안내", body: "She can also pick up the workshop handouts at the registration desk." }
      ],
      expressions: [
        { en: "held in Room 201", ko: "201호에서 열리는" },
        { en: "register for a session", ko: "세션에 등록하다" },
        { en: "sign up on the company intranet", ko: "사내 인트라넷에서 신청하다" },
        { en: "by Tuesday, November 3", ko: "11월 3일 화요일까지" },
        { en: "workshop handouts", ko: "워크숍 유인물" }
      ],
      tips: [
        "두 가지 질문(Which sessions / what to register)을 모두 답해야 합니다.",
        "표에서 'Room 201'이 들어간 행을 전부 찾아 세션 이름 + 시간을 말하세요.",
        "등록 마감일('by Tuesday, November 3')은 반드시 포함!"
      ]
    },
    "p4c-1": {
      id: "p4c-1", part: 4, qnum: 8, prep: 3, answer: 15, read: 45,
      title: "베이커리 오픈 행사 — 베이킹 클래스 시작",
      instruction: "Read the information provided, then respond to the question.",
      context: "You are looking at the schedule for Green Bean Bakery's Grand Opening Event. A customer is asking you about the event.",
      tableId: "bakery",
      question: "What time does the baking class start?",
      modelIH: "The baking class starts at ten o'clock in the morning. Only twenty people can join, so people need to sign up at the counter.",
      modelAL: "The baking class will begin at ten a.m. and lasts about an hour. Since it's limited to twenty people, anyone who wants to join should sign up at the counter in advance.",
      templates: [
        { name: "시간 답하기", body: "The baking class starts at ten o'clock in the morning." },
        { name: "조건 덧붙이기", body: "It's limited to twenty people, so people need to sign up at the counter." }
      ],
      expressions: [
        { en: "baking class", ko: "베이킹 클래스" },
        { en: "be limited to + 수", ko: "~명으로 제한되다" },
        { en: "sign up at the counter", ko: "카운터에서 신청하다" },
        { en: "last about an hour", ko: "약 한 시간 진행되다" },
        { en: "in advance", ko: "미리" }
      ],
      tips: [
        "시작 시간을 먼저, 그다음 표/안내문의 조건(20명 제한, 카운터 신청)을 붙이면 좋아요.",
        "10:00 AM은 'ten a.m.'이 가장 안전합니다.",
        "'Limited to twenty people'는 자주 나오는 표현이니 통째로 기억해 두세요."
      ]
    },
    "p4c-2": {
      id: "p4c-2", part: 4, qnum: 9, prep: 3, answer: 15,
      title: "베이커리 오픈 행사 — 경품 추첨",
      instruction: "Respond to the question.",
      context: "You are looking at the schedule for Green Bean Bakery's Grand Opening Event. A customer is asking you about the event.",
      tableId: "bakery",
      question: "What can customers get at the raffle drawing?",
      modelIH: "At the raffle drawing, one customer can win a one-year bread gift certificate. It takes place at two p.m.",
      modelAL: "The raffle drawing will be held at two p.m., and the prize is a one-year bread gift certificate. It's a great chance for customers to enjoy free bread for a whole year.",
      templates: [
        { name: "경품 답하기", body: "At the raffle drawing, one customer can win a one-year bread gift certificate." },
        { name: "시간 덧붙이기", body: "The raffle drawing will be held at two p.m." }
      ],
      expressions: [
        { en: "raffle drawing", ko: "경품 추첨" },
        { en: "win a prize", ko: "상품을 타다" },
        { en: "a one-year bread gift certificate", ko: "1년 치 빵 상품권" },
        { en: "be held at + 시간", ko: "~시에 열리다" },
        { en: "a great chance to ...", ko: "~할 좋은 기회" }
      ],
      tips: [
        "What 질문에는 경품(gift certificate)을 먼저 말하고, 시간을 덧붙이세요.",
        "gift certificate는 '기프트 서티피킷'처럼 부드럽게 이어 읽기.",
        "표의 Details 열 문장을 그대로 활용해도 좋습니다."
      ]
    },
    "p4c-3": {
      id: "p4c-3", part: 4, qnum: 10, prep: 3, answer: 30,
      title: "베이커리 오픈 행사 — 월요일 방문 가능 여부와 운영 시간",
      instruction: "Respond to the question. (In the real test, Question 10 is played twice.)",
      context: "You are looking at the schedule for Green Bean Bakery's Grand Opening Event. A customer is asking you about the event.",
      tableId: "bakery",
      question: "A customer wants to visit the bakery next Monday at 10 a.m. Can they visit then? Explain what else you would tell them about the store's hours.",
      modelIH: "No, the bakery is closed on Mondays. It is open from Tuesday to Sunday, from eight a.m. to four p.m. So the customer can visit on Tuesday morning instead.",
      modelAL: "No, the customer cannot visit on Monday, because the bakery is closed on Mondays. It is open from Tuesday through Sunday, between eight a.m. and four p.m. So I would suggest visiting on Tuesday or another weekday morning, and I would also mention that parking is free behind the building.",
      templates: [
        { name: "가능 여부 먼저", body: "No, the customer cannot visit on Monday, because the bakery is closed on Mondays." },
        { name: "운영 시간 안내", body: "It is open from Tuesday through Sunday, between eight a.m. and four p.m." },
        { name: "대안 제안", body: "So I would suggest visiting on Tuesday morning instead." }
      ],
      expressions: [
        { en: "be closed on Mondays", ko: "월요일에는 문을 닫다" },
        { en: "from Tuesday through Sunday", ko: "화요일부터 일요일까지" },
        { en: "regular hours", ko: "정규 운영 시간" },
        { en: "I would suggest + -ing", ko: "~하시길 권합니다" },
        { en: "instead", ko: "대신에" }
      ],
      tips: [
        "Yes/No로 답이 갈리는 질문은 첫 단어를 'No, ...'로 명확하게 시작하세요.",
        "그다음 이유(월요일 휴무) → 운영 시간(화~일, 8시~4시) → 대안(화요일 방문 추천) 순서.",
        "표의 'Regular hours'와 Notes의 주차 정보를 함께 쓰면 30초가 풍성해집니다."
      ]
    },

    /* ══════════ PART 5 ══════════ */
    "p5a-1": {
      id: "p5a-1", part: 5, qnum: 11, prep: 45, answer: 60,
      title: "재택근무는 좋은 제도인가?",
      instruction: "Express your opinion on the following topic. Give reasons and examples to support your answer.",
      question: "Some companies allow their employees to work from home. Do you think working from home is a good idea? Give specific reasons and examples to support your opinion.",
      modelIH: "I think working from home is a good idea for many employees. First, people can save time and money because they don't have to commute. They can use that time to rest or spend with their families. Second, home is usually quieter, so people can focus better on their work. For example, I can finish my tasks faster when I work alone at home. Of course, communication with coworkers is important, so companies should have regular online meetings. But overall, I believe working from home is helpful for both employees and companies.",
      modelAL: "I believe that working from home is a great idea, provided that companies support their employees properly. To begin with, it saves a lot of time and money. Employees no longer have to spend hours commuting or paying for gas and public transportation. For example, when I worked from home, I could use the extra hour in the morning to exercise and start work with more energy. In addition, working from home allows people to focus on their tasks without the interruptions of a busy office. Of course, some people might feel lonely or find it hard to communicate with their team. However, this can be solved by using video meetings and group chat apps regularly. In conclusion, I think working from home benefits both employees and companies by increasing productivity and improving work-life balance.",
      templates: [
        { name: "서론 — 의견", body: "I believe that working from home is a great idea, provided that companies support their employees properly." },
        { name: "이유 1 + 예시", body: "To begin with, it saves a lot of time and money. For example, when I worked from home, I could use the extra hour in the morning to exercise." },
        { name: "이유 2", body: "In addition, working from home allows people to focus on their tasks without the interruptions of a busy office." },
        { name: "양보 + 반박", body: "Of course, some people might feel lonely. However, this can be solved by using video meetings regularly." },
        { name: "결론", body: "In conclusion, I think working from home benefits both employees and companies." }
      ],
      expressions: [
        { en: "provided that ...", ko: "~라는 조건하에" },
        { en: "To begin with, ...", ko: "우선, 먼저" },
        { en: "no longer have to ...", ko: "더 이상 ~할 필요가 없다" },
        { en: "without the interruptions of ...", ko: "~의 방해 없이" },
        { en: "improve work-life balance", ko: "일과 삶의 균형을 개선하다" }
      ],
      tips: [
        "60초 답변은 '의견 → 이유1+예시 → 이유2 → 양보&반박 → 결론' 5단 구조로 외워 두세요.",
        "재택근무 소재 카드: 시간·비용 절약 / 집중력 향상 / 일·생활 균형 / 단점은 화상회의로 해결.",
        "예시는 가상의 경험이어도 괜찮아요('For example, when I worked from home, ...')."
      ]
    },
    "p5b-1": {
      id: "p5b-1", part: 5, qnum: 11, prep: 45, answer: 60,
      title: "쇼핑몰 vs 공원 — 도시는 무엇을 지어야 할까?",
      instruction: "Express your opinion on the following topic. Give reasons and examples to support your answer.",
      question: "Your city is planning to use a large empty lot either for a new shopping mall or for a public park. Do you think the city should build the shopping mall or the park? Give specific reasons and examples.",
      modelIH: "I think the city should build a public park. First, a park is good for people's health. Citizens can walk, exercise, and relax in nature every day. Second, it is a great place for families. For example, parents can take their children to the playground on weekends. A shopping mall can make money for the city, but I believe a park is more important for the quality of life of the people who live there.",
      modelAL: "I strongly believe that the city should build a public park instead of a shopping mall. First of all, a park would improve the quality of life for everyone in the community. People could exercise, walk their dogs, and enjoy nature for free, which is especially important for children and elderly residents. For instance, families in my neighborhood often go to a nearby park on weekends to have picnics and play sports. On the other hand, a shopping mall would mainly benefit the businesses that run it, and there are already many shops downtown. In addition, parks help reduce air pollution and make the city look more attractive. For these reasons, I think a public park is the better choice for our city.",
      templates: [
        { name: "서론 — 의견", body: "I strongly believe that the city should build a public park instead of a shopping mall." },
        { name: "이유 1 + 예시", body: "First of all, a park would improve the quality of life for everyone. For instance, families in my neighborhood often go to a nearby park on weekends." },
        { name: "반대 선택지 비교", body: "On the other hand, a shopping mall would mainly benefit the businesses that run it, and there are already many shops downtown." },
        { name: "이유 2", body: "In addition, parks help reduce air pollution and make the city look more attractive." },
        { name: "결론", body: "For these reasons, I think a public park is the better choice for our city." }
      ],
      expressions: [
        { en: "instead of ...", ko: "~ 대신에" },
        { en: "improve the quality of life", ko: "삶의 질을 높이다" },
        { en: "elderly residents", ko: "고령 주민들" },
        { en: "mainly benefit ...", ko: "주로 ~에게 이익이 되다" },
        { en: "outweigh", ko: "~보다 더 크다, 능가하다" }
      ],
      tips: [
        "A vs B 선택형 질문은 첫 문장에서 내 선택을 확실히 밝히고, 반대 선택지의 단점도 짚어 주면 AL이 나와요.",
        "'For instance, families in my neighborhood ...'처럼 구체적인 장면을 그려 보세요.",
        "공원 소재 카드: 건강·무료 여가 / 가족·아이들 / 공기 정화 / 도시 미관."
      ]
    },
    "p5c-1": {
      id: "p5c-1", part: 5, qnum: 11, prep: 45, answer: 60,
      title: "고등학교 졸업 후 바로 일하기 vs 대학 가기",
      instruction: "Express your opinion on the following topic. Give reasons and examples to support your answer.",
      question: "Some people believe it is better to start working right after high school than to go to college. What is your opinion? Give specific reasons and examples.",
      modelIH: "I believe going to college is a better choice for most people. First, college helps people get better jobs. Many companies require a college degree, so people with a degree have more choices. Second, college is a good chance to meet new people and learn about the world. For example, students can join clubs, make friends, and find out what they really want to do. Starting work early can be good for some people, but I think college is worth the time.",
      modelAL: "In my opinion, going to college after high school is a better choice for most young people, even though starting work early has some advantages. First, a college education gives people more career opportunities. Many good jobs require a bachelor's degree, so college graduates can choose from wider options and usually earn higher salaries. Second, college is an important period for personal growth. Students live independently and meet people from different backgrounds, which helps them develop social skills and discover their interests. For example, through internships and clubs, I learned how to work with others and gained experience that helped me find my first job. Of course, starting work early lets young people earn money sooner, but I believe the long-term benefits of college outweigh those short-term gains. Therefore, I would recommend going to college.",
      templates: [
        { name: "서론 — 의견", body: "In my opinion, going to college after high school is a better choice for most young people, even though starting work early has some advantages." },
        { name: "이유 1", body: "First, a college education gives people more career opportunities." },
        { name: "이유 2 + 예시", body: "Second, college is an important period for personal growth. For example, through internships and clubs, I learned how to work with others." },
        { name: "양보 + 반박", body: "Of course, starting work early lets young people earn money sooner, but I believe the long-term benefits of college outweigh those short-term gains." },
        { name: "결론", body: "Therefore, I would recommend going to college." }
      ],
      expressions: [
        { en: "a bachelor's degree", ko: "학사 학위" },
        { en: "career opportunities", ko: "커리어 기회" },
        { en: "personal growth", ko: "개인적 성장" },
        { en: "internship", ko: "인턴십" },
        { en: "outweigh the short-term gains", ko: "단기적 이익을 능가하다" }
      ],
      tips: [
        "찬반 의견이 갈리는 주제는 'Although/Even though ~, I think ...'로 시작하면 균형 잡힌 인상을 줍니다.",
        "이유 2개 + 각각 예시 1개, 그리고 반대 의견 양보 한 문장이 60초 알찬 구성.",
        "대학 소재 카드: 취업 기회·급여 / 인맥·교우 / 독립·자기 발견 / 인턴십 경험."
      ]
    }
  };

  var SETS = [
    { id: "p1a", part: 1, label: "Set A", title: "베이커리 그랜드 오픈 & 회의 일정 변경", qids: ["p1a-1", "p1a-2"] },
    { id: "p1b", part: 1, label: "Set B", title: "피트니스 센터 모집 & 호텔 체크아웃 안내", qids: ["p1b-1", "p1b-2"] },
    { id: "p1c", part: 1, label: "Set C", title: "채용 박람회 안내 & 전기포트 리콜 공지", qids: ["p1c-1", "p1c-2"] },

    { id: "p2a", part: 2, label: "Set A", title: "사무실 회의 & 야외 농산물 시장", qids: ["p2a-1", "p2a-2"] },
    { id: "p2b", part: 2, label: "Set B", title: "공항 체크인 카운터 & 공원 피크닉", qids: ["p2b-1", "p2b-2"] },

    { id: "p3a", part: 3, label: "Set A", title: "회사 야외 피크닉 준비", qids: ["p3a-1", "p3a-2", "p3a-3"] },
    { id: "p3b", part: 3, label: "Set B", title: "친구의 카페 오픈 조언", qids: ["p3b-1", "p3b-2", "p3b-3"] },
    { id: "p3c", part: 3, label: "Set C", title: "신입사원 연수 워크숍 기획", qids: ["p3c-1", "p3c-2", "p3c-3"] },

    { id: "p4a", part: 4, label: "Set A", title: "가을 축제 일정표 (Harvest Festival)", qids: ["p4a-1", "p4a-2", "p4a-3"] },
    { id: "p4b", part: 4, label: "Set B", title: "사내 워크숍 안내 (Annual Training Workshop)", qids: ["p4b-1", "p4b-2", "p4b-3"] },
    { id: "p4c", part: 4, label: "Set C", title: "베이커리 오픈 행사표 (Grand Opening)", qids: ["p4c-1", "p4c-2", "p4c-3"] },

    { id: "p5a", part: 5, label: "Set A", title: "재택근무는 좋은 제도인가?", qids: ["p5a-1"] },
    { id: "p5b", part: 5, label: "Set B", title: "쇼핑몰 vs 공공 공원", qids: ["p5b-1"] },
    { id: "p5c", part: 5, label: "Set C", title: "대학 진학 vs 고졸 후 바로 취업", qids: ["p5c-1"] }
  ];

  var MOCKS = {
    A: ["p1a-1", "p1a-2", "p2a-1", "p2a-2", "p3a-1", "p3a-2", "p3a-3", "p4a-1", "p4a-2", "p4a-3", "p5a-1"],
    B: ["p1b-1", "p1b-2", "p2b-1", "p2b-2", "p3b-1", "p3b-2", "p3b-3", "p4b-1", "p4b-2", "p4b-3", "p5b-1"]
  };

  window.TS_DATA = { parts: window.TS_PARTS, tables: TABLES, questions: Q, sets: SETS, mocks: MOCKS };
})();
