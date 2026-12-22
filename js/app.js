/* ════════════════════════════════════════════════════════════════
   토익스피킹 실전 연습 — app.js
   · 실전 타이머 모의고사/파트 연습 (전화 연동 모드 · 혼자 녹음 모드)
   · 템플릿·구문 암기 (데일리, 플래시카드, 진도, 암기 테스트, 목표 등급)
   ════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var DATA = window.TS_DATA;
  var TPL_DATA = window.TS_TEMPLATES;

  /* ── 유틸 ─────────────────────────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function todayKey() { return dateKey(new Date()); }
  function shiftDateKey(key, days) {
    var p = key.split("-").map(Number);
    var dt = new Date(p[0], p[1] - 1, p[2]);
    dt.setDate(dt.getDate() + days);
    return dateKey(dt);
  }
  function parseDateKey(key) { var p = key.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function formatKoreanDate(key) {
    var p = key.split("-").map(Number);
    var wd = ["일", "월", "화", "수", "목", "금", "토"][parseDateKey(key).getDay()];
    return p[1] + "월 " + p[2] + "일 (" + wd + ")";
  }
  function dateLabel(key) {
    var t = todayKey();
    if (key === shiftDateKey(t, -1)) return "어제";
    if (key === shiftDateKey(t, -2)) return "그저께";
    return formatKoreanDate(key).replace(/ \(\S\)$/, "");
  }

  var store = {
    get: function (k, fallback) { try { var v = localStorage.getItem(k); return v == null ? fallback : v; } catch (e) { return fallback; } },
    set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    getJSON: function (k, fallback) { try { var v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    setJSON: function (k, o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } }
  };

  var toastTimer = null;
  function toast(msg, ms) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-show"); }, ms || 2600);
  }

  /* ── 목표 등급 · 설정 · 상태 저장 ─────────────────────── */
  var GOALS = {
    IM2: { id: "IM2", dailyCount: 5, modelTab: "IH", hint: "기본 문장 틀부터 탄탄하게" },
    IM3: { id: "IM3", dailyCount: 6, modelTab: "IH", hint: "기본 틀 + 이유·예시" },
    IH: { id: "IH", dailyCount: 7, modelTab: "IH", hint: "이유와 예시가 탄탄한 답변" },
    AL: { id: "AL", dailyCount: 10, modelTab: "AL", hint: "고급 표현·양보·반박까지" }
  };
  var goal = "IH";
  var mode = "phone";
  var settings = {
    beep: false, autoRead: false, autoNext: true, voiceRate: "1",
    aiProvider: "none", apiKey: "", aiModel: ""
  };
  var memo = {};       // template card id -> 'known' | 'review'
  var history = {};    // 'YYYY-MM-DD' -> [cardId]

  function saveSettings() { store.setJSON("ts.settings.v1", settings); }
  function defaultModelTab() { return (GOALS[goal] && GOALS[goal].modelTab) || "IH"; }

  function loadSettingsAndMode() {
    var saved = store.getJSON("ts.settings.v1", null);
    if (saved && typeof saved === "object") {
      Object.keys(settings).forEach(function (k) { if (saved[k] !== undefined) settings[k] = saved[k]; });
    }
    settings.voiceRate = String(settings.voiceRate) === "0.85" ? "0.85" : "1";
    var m = store.get("ts.mode.v1", null);
    mode = (m === "solo" || m === "phone") ? m : "phone";
    if (!saved) {
      if (mode === "solo") { settings.beep = true; settings.autoRead = true; }
      else { settings.beep = false; settings.autoRead = false; }
      settings.autoNext = true;
      saveSettings();
    }
  }

  /* ── 테마 ─────────────────────────────────────────────── */
  function initTheme() {
    var saved = store.get("ts.theme.v1", null);
    var t = saved === "light" || saved === "dark" ? saved : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(t, false);
  }
  function setTheme(t, save) {
    document.documentElement.dataset.theme = t;
    if (save) store.set("ts.theme.v1", t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#0c1016" : "#0f766e");
  }

  /* ════════════════════════════════════════════════════════
     TTS (window.speechSynthesis)
     ════════════════════════════════════════════════════════ */
  var TTS = { voices: [], gen: 0, active: false, owner: null, fallbackTimer: null, onEndCb: null };

  function loadVoices() {
    try { TTS.voices = (window.speechSynthesis && window.speechSynthesis.getVoices()) || []; }
    catch (e) { TTS.voices = []; }
  }
  function pickVoice() {
    if (!TTS.voices.length) loadVoices();
    var en = TTS.voices.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ""); });
    if (!en.length) return null;
    var prefs = [/Google US English/i, /Samantha/i, /Microsoft (Aria|Jenny|Guy|Zira)/i, /Natural/i, /en-US/i, /en-GB/i];
    for (var i = 0; i < prefs.length; i++) {
      for (var j = 0; j < en.length; j++) {
        if (prefs[i].test(en[j].name || "") || prefs[i].test(en[j].lang || "")) return en[j];
      }
    }
    return en[0];
  }
  function stripMarkup(s) {
    return String(s || "").replace(/\*\*/g, "").replace(/\/\//g, " , ").replace(/\s+/g, " ").trim();
  }
  function updateModelSpeakBtn() {
    var btn = $("#modelSpeakBtn");
    if (!btn) return;
    btn.textContent = (TTS.active && TTS.owner === "model") ? "■ 듣기 정지" : "🔊 원어민 음성 듣기";
  }
  function stopSpeak() {
    TTS.gen++;
    if (TTS.fallbackTimer) { clearTimeout(TTS.fallbackTimer); TTS.fallbackTimer = null; }
    TTS.onEndCb = null;
    TTS.active = false; TTS.owner = null;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    updateModelSpeakBtn();
  }
  function speak(text, opts) {
    opts = opts || {};
    stopSpeak();
    var gen = TTS.gen;
    var clean = stripMarkup(text);
    if (!clean) return;
    var rate = opts.rate ? Number(opts.rate) : (Number(settings.voiceRate) || 1);
    var words = clean.split(/\s+/).filter(Boolean).length;
    var estMs = Math.min(60000, Math.max(2000, (words / (2.5 * rate)) * 1000 + 900));
    var finished = false;
    TTS.active = true; TTS.owner = opts.owner || null;
    var finish = function () {
      if (finished || gen !== TTS.gen) return;
      finished = true;
      if (TTS.fallbackTimer) { clearTimeout(TTS.fallbackTimer); TTS.fallbackTimer = null; }
      TTS.active = false; TTS.owner = null; TTS.onEndCb = null;
      updateModelSpeakBtn();
      if (opts.onEnd) opts.onEnd();
    };
    TTS.onEndCb = finish;
    updateModelSpeakBtn();
    if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance === "undefined") {
      TTS.fallbackTimer = setTimeout(finish, Math.min(estMs, 1500));
      return;
    }
    try {
      var u = new SpeechSynthesisUtterance(clean);
      u.lang = "en-US"; u.rate = rate; u.pitch = 1;
      var v = pickVoice(); if (v) u.voice = v;
      u.onend = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
      // 일부 환경(헤드리스·무음성)에서 onend가 오지 않을 때를 대비한 안전 타이머
      TTS.fallbackTimer = setTimeout(finish, estMs + 1200);
    } catch (e) {
      TTS.fallbackTimer = setTimeout(finish, 1000);
    }
  }

  /* ── 알림음 (Web Audio) ───────────────────────────────── */
  var audioCtx = null;
  function beep(kind) {
    if (!settings.beep) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var seqs = {
        start: [[660, 0, 0.08]],
        answerStart: [[880, 0, 0.09], [880, 0.15, 0.09]],
        answerEnd: [[660, 0, 0.1], [660, 0.16, 0.1], [520, 0.32, 0.18]],
        readEnd: [[440, 0, 0.09], [660, 0.13, 0.09]]
      };
      var seq = seqs[kind] || seqs.start;
      seq.forEach(function (item) {
        var o = audioCtx.createOscillator(); var g = audioCtx.createGain();
        var now = audioCtx.currentTime + item[1];
        o.type = "sine"; o.frequency.value = item[0];
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.15, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + item[2]);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now); o.stop(now + item[2] + 0.02);
      });
    } catch (e) {}
  }

  /* ════════════════════════════════════════════════════════
     실전 연습 — 세션 · 타이머
     ════════════════════════════════════════════════════════ */
  var S = { active: false, kind: "mock", key: "A", title: "", items: [], idx: 0 };
  var T = {
    phase: "idle", running: false, remaining: 0, total: 0, lastTs: 0, interval: null,
    autoNext: 0, autoNextActive: false, modelOpen: false, modelTab: "IH"
  };

  function curQ() { return S.active && S.items[S.idx] ? DATA.questions[S.items[S.idx]] : null; }

  function renderHome() {
    var grid = $("#partGrid");
    var html = "";
    [1, 2, 3, 4, 5].forEach(function (part) {
      var p = DATA.parts[part];
      var sets = DATA.sets.filter(function (s) { return s.part === part; });
      if (!sets.length) return;
      html += '<article class="part-card" data-part="' + part + '">' +
        '<div class="part-card-head"><span class="part-badge">' + p.name + '</span>' +
        '<div><h3>' + esc(p.ko) + '</h3><p class="part-en">' + esc(p.en) + ' · ' + p.qnums + '</p></div></div>' +
        '<p class="part-rule">' + esc(p.rule) + '</p>' +
        '<div class="set-list">' +
        sets.map(function (s) {
          return '<button class="set-item" type="button" data-set="' + s.id + '" data-part="' + part + '" data-set-part="' + part + '">' +
            '<span class="set-label">' + esc(s.label) + '</span>' +
            '<span class="set-title">' + esc(s.title) + '</span>' +
            '<span class="set-go">연습 →</span></button>';
        }).join("") +
        '</div></article>';
    });
    grid.innerHTML = html;
  }

  function startSession(kind, key) {
    var items = [], title = "";
    if (kind === "mock") {
      items = DATA.mocks[key].slice();
      title = "실전 모의고사 " + key + "형";
    } else {
      var set = DATA.sets.filter(function (s) { return s.id === key; })[0];
      if (!set) return;
      items = set.qids.slice();
      var p = DATA.parts[set.part];
      title = p.name + " " + set.label + " · " + set.title;
    }
    S.active = true; S.kind = kind; S.key = key; S.title = title; S.items = items; S.idx = 0;
    T.modelOpen = false;
    $("#homeScreen").hidden = true;
    $("#sessionScreen").hidden = false;
    $("#sessionKind").textContent = title;
    stopSpeak();
    startInterval();
    loadQuestion(0);
  }

  function goHome() {
    cancelAutoNext();
    stopSpeak();
    S.active = false;
    stopRecording(true);
    stopRecognition();
    if (T.interval) { clearInterval(T.interval); T.interval = null; }
    T.phase = "idle"; T.running = false;
    $("#sessionScreen").hidden = true;
    $("#homeScreen").hidden = false;
    hideCompletion();
  }

  function startInterval() {
    if (T.interval) clearInterval(T.interval);
    T.lastTs = performance.now();
    T.interval = setInterval(tick, 100);
  }
  function cancelAutoNext() { T.autoNextActive = false; T.autoNext = 0; }

  function tick() {
    if (!S.active) return;
    var now = performance.now();
    var dt = (now - T.lastTs) / 1000;
    T.lastTs = now;
    if (dt < 0) dt = 0;
    if (dt > 1.5) dt = 1.5;
    if ((T.phase === "read" || T.phase === "prep" || T.phase === "answer") && T.running) {
      T.remaining -= dt;
      if (T.remaining <= 0) {
        T.remaining = 0;
        renderTimer();
        onPhaseZero();
        return;
      }
      renderTimer();
      return;
    }
    if (T.phase === "done" && T.autoNextActive) {
      T.autoNext -= dt;
      if (T.autoNext <= 0) {
        T.autoNextActive = false;
        goToIndex(S.idx + 1);
        return;
      }
      renderTimer();
    }
  }

  function onPhaseZero() {
    if (T.phase === "read") {
      beep("readEnd");
      afterReadPhase();
    } else if (T.phase === "prep") {
      beginAnswer();
    } else if (T.phase === "answer") {
      finishAnswer(false);
    }
  }

  function afterReadPhase() {
    stopSpeak();
    var q = curQ();
    if (settings.autoRead && q && (q.part === 3 || q.part === 4)) beginTTS();
    else beginPhase("prep");
  }

  function beginTTS() {
    var q = curQ(); if (!q) return;
    T.phase = "tts"; T.running = false; T.remaining = 0; T.total = 0;
    renderTimer(); renderControls();
    var startedAt = performance.now();
    speak(q.question, {
      owner: "timer",
      onEnd: function () {
        // 짧은 질문에서 읽기 단계가 순식간에 지나가지 않도록 최소 1.2초는 '질문 듣기' 상태를 유지
        var wait = Math.max(0, 1200 - (performance.now() - startedAt));
        setTimeout(function () { if (S.active && T.phase === "tts") beginPhase("prep"); }, wait);
      }
    });
  }

  function startSequence() {
    var q = curQ(); if (!q) return;
    if (q.read) beginPhase("read");
    else if (settings.autoRead && (q.part === 3 || q.part === 4)) beginTTS();
    else beginPhase("prep");
  }

  function beginPhase(ph) {
    var q = curQ(); if (!q) return;
    var dur = ph === "read" ? 45 : ph === "prep" ? q.prep : q.answer;
    cancelAutoNext();
    T.phase = ph; T.total = dur; T.remaining = dur; T.running = true; T.lastTs = performance.now();
    if (ph === "answer") {
      beep("answerStart");
      if (mode === "solo") { startRecording(true); startRecognition(); }
    } else if (ph === "read") {
      beep("start");
    }
    renderTimer(); renderControls(); renderSteps();
  }
  function beginAnswer() { beginPhase("answer"); }

  function finishAnswer(skipped) {
    var q = curQ(); if (!q) return;
    if (mode === "solo") { stopRecording(); stopRecognition(); }
    T.running = false; T.phase = "done"; T.remaining = 0; T.total = q.answer; T.autoNextActive = false;
    stopSpeak();
    beep("answerEnd");
    renderTimer(); renderControls(); renderSteps(); updateRecUI();
    var last = S.idx >= S.items.length - 1;
    if (last) {
      showCompletion();
    } else if (S.kind === "mock" && settings.autoNext) {
      T.autoNextActive = true; T.autoNext = 3;
      renderTimer();
    }
  }

  function pauseTimer() {
    if (!(T.phase === "read" || T.phase === "prep" || T.phase === "answer") || !T.running) return;
    T.running = false;
    if (rec.active && rec.recorder && rec.recorder.state === "recording") {
      try { rec.recorder.pause(); rec.pausedByTimer = true; } catch (e) {}
    }
    renderTimer(); renderControls();
  }
  function resumeTimer() {
    if (!(T.phase === "read" || T.phase === "prep" || T.phase === "answer") || T.running) return;
    T.running = true; T.lastTs = performance.now();
    if (rec.pausedByTimer && rec.recorder && rec.recorder.state === "paused") {
      try { rec.recorder.resume(); } catch (e) {}
      rec.pausedByTimer = false;
    }
    renderTimer(); renderControls();
  }

  function skipPhase() {
    if (!S.active) return;
    if (T.phase === "tts") { stopSpeak(); beginPhase("prep"); return; }
    if (T.phase === "read") { stopSpeak(); afterReadPhase(); return; }
    if (T.phase === "prep") { beginAnswer(); return; }
    if (T.phase === "answer") { finishAnswer(true); return; }
    if (T.phase === "done" && S.idx < S.items.length - 1) { cancelAutoNext(); goToIndex(S.idx + 1); }
  }

  function onPrimary() {
    if (!S.active) return;
    if (T.phase === "idle") { startSequence(); return; }
    if (T.phase === "tts") return;
    if (T.phase === "read" || T.phase === "prep" || T.phase === "answer") {
      if (T.running) pauseTimer(); else resumeTimer();
      return;
    }
    if (T.phase === "done") {
      if (S.idx < S.items.length - 1) { cancelAutoNext(); goToIndex(S.idx + 1); }
      else restartSession();
    }
  }

  function restartSession() {
    cancelAutoNext(); stopSpeak();
    if (mode === "solo") { stopRecording(); stopRecognition(); }
    T.phase = "idle"; T.running = false; T.remaining = 0; T.total = 0;
    goToIndex(0);
    toast("처음부터 다시 시작합니다");
  }

  function goToIndex(i) {
    if (i < 0 || i >= S.items.length) return;
    cancelAutoNext(); stopSpeak();
    if (mode === "solo") { stopRecording(); stopRecognition(); }
    S.idx = i;
    T.phase = "idle"; T.running = false; T.remaining = 0; T.total = 0;
    T.modelTab = defaultModelTab();
    hideCompletion();
    resetPerQuestionRuntime();
    T.lastTs = performance.now();
    renderSteps(); renderQuestionCard(); renderModelPanel(); renderTimer(); renderControls(); updateRecUI();
    try { window.scrollTo({ top: 0, behavior: "auto" }); } catch (e) { window.scrollTo(0, 0); }
  }
  function loadQuestion(i) { goToIndex(i); }

  function showCompletion() {
    var banner = $("#completionBanner");
    var isMock = S.kind === "mock";
    $("#completionTitle").textContent = isMock ? "모의고사를 모두 마쳤어요!" : "세트를 모두 마쳤어요!";
    $("#completionSub").textContent = S.items.length + "문항을 끝까지 진행했습니다. 모범답안과 비교하며 오늘의 표현을 정리해 보세요.";
    banner.hidden = false;
  }
  function hideCompletion() { var b = $("#completionBanner"); if (b) b.hidden = true; }

  function renderSteps() {
    var box = $("#progressSteps");
    box.innerHTML = S.items.map(function (id, i) {
      var q = DATA.questions[id];
      var state = (i < S.idx || (i === S.idx && T.phase === "done")) ? "done" : (i === S.idx ? "current" : "upcoming");
      return '<div class="step is-' + state + '" data-part="' + q.part + '" title="Q' + q.qnum + ' · Part ' + q.part + '">' +
        '<div class="step-bar"><i></i></div><span class="step-label">Q' + q.qnum + '</span></div>';
    }).join("");
  }

  function ruleChips(q) {
    if (q.part === 1) return ["준비 45초", "답변 45초"];
    if (q.part === 2) return ["준비 45초", "답변 30초"];
    if (q.part === 3) return ["준비 3초", "답변 " + q.answer + "초"];
    if (q.part === 4) return (q.read ? ["자료 읽기 45초"] : []).concat(["준비 3초", "답변 " + q.answer + "초"]);
    return ["준비 45초", "답변 60초"];
  }

  function renderTableBlock(t) {
    return '<div class="info-sheet" data-part="' + 4 + '">' +
      '<div class="sheet-head"><h3>' + esc(t.title) + '</h3><p>' + esc(t.date) + '</p></div>' +
      '<div class="table-scroll"><table class="info-table"><thead><tr>' +
      t.columns.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") +
      '</tr></thead><tbody>' +
      t.rows.map(function (r) {
        return "<tr>" + r.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("") + "</tr>";
      }).join("") +
      '</tbody></table></div>' +
      '<ul class="sheet-notes">' + t.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + '</ul>' +
      '</div>';
  }

  function renderQuestionCard() {
    var q = curQ(); if (!q) return;
    var card = $("#questionCard");
    var p = DATA.parts[q.part];
    var html = '<div class="q-head" data-part="' + q.part + '">' +
      '<span class="q-num">Q' + q.qnum + '</span>' +
      '<div><span class="q-part">' + esc(p.name) + ' · ' + esc(p.en) + '</span>' +
      '<h2 class="q-title">' + esc(q.title) + '</h2></div></div>';

    if (q.part === 1) {
      html += '<p class="q-instruction">' + esc(q.instruction) + '</p>' +
        '<div class="passage-box" data-part="1">' + esc(q.passage) + '</div>';
    } else if (q.part === 2) {
      html += '<p class="q-instruction">' + esc(q.instruction) + '</p>' +
        '<figure class="photo-figure"><img src="' + esc(q.image) + '" alt="' + esc(q.imageAlt || q.title) + '" width="1152" height="864">' +
        '<figcaption>' + esc(q.imageAlt || "") + '</figcaption></figure>' +
        '<div class="q-prompt-row"><p class="q-question">' + esc(q.question) + '</p>' +
        '<button class="btn btn-soft btn-sm tts-inline" data-tts="question" type="button">🔊 질문 듣기</button></div>';
    } else if (q.part === 3) {
      html += '<p class="q-instruction">' + esc(q.instruction) + '</p>' +
        '<div class="context-box" data-part="3"><span class="box-label">Situation</span><p>' + esc(q.context) + '</p></div>' +
        '<div class="question-box" data-part="3"><span class="box-label">Question ' + q.qnum + '</span>' +
        '<p class="q-question-big">' + esc(q.question) + '</p>' +
        '<button class="btn btn-soft btn-sm tts-inline" data-tts="question" type="button">🔊 질문 듣기</button></div>';
    } else if (q.part === 4) {
      var t = DATA.tables[q.tableId];
      html += '<p class="q-instruction">' + esc(q.instruction) + '</p>' + renderTableBlock(t) +
        '<div class="context-box" data-part="4"><span class="box-label">Situation</span><p>' + esc(q.context) + '</p></div>' +
        '<div class="question-box" data-part="4"><span class="box-label">Question ' + q.qnum + (q.qnum === 10 ? ' · 실제 시험에서는 질문이 두 번 들려요' : '') + '</span>' +
        '<p class="q-question-big">' + esc(q.question) + '</p>' +
        '<button class="btn btn-soft btn-sm tts-inline" data-tts="question" type="button">🔊 질문 듣기</button></div>';
    } else {
      html += '<p class="q-instruction">' + esc(q.instruction) + '</p>' +
        '<div class="question-box opinion" data-part="5"><span class="box-label">Topic</span>' +
        '<p class="q-question-big">' + esc(q.question) + '</p>' +
        '<button class="btn btn-soft btn-sm tts-inline" data-tts="question" type="button">🔊 질문 듣기</button></div>';
    }
    html += '<div class="q-chips">' + ruleChips(q).map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + "</div>";
    card.innerHTML = html;
  }

  function renderMarkup(s) {
    var h = esc(s || "");
    h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/\/\//g, ' <span class="pause-mark">‖</span> ');
    return h;
  }

  function renderModelPanel() {
    var q = curQ(); if (!q) return;
    var goalTab = defaultModelTab();
    var tab = T.modelTab || goalTab;
    ["IH", "AL", "TPL"].forEach(function (t) {
      var btn = $("#modelTab" + t);
      if (!btn) return;
      btn.classList.toggle("is-active", t === tab);
      btn.setAttribute("aria-selected", t === tab ? "true" : "false");
      var base = t === "IH" ? "IH 모범답안" : t === "AL" ? "AL 모범답안" : "템플릿·표현";
      btn.innerHTML = base + ((t === goalTab && t !== "TPL") ? '<span class="target-star" title="목표 등급">★</span>' : "");
    });
    $$(".speed-chip").forEach(function (c) { c.classList.toggle("is-active", Number(c.dataset.rate) === Number(settings.voiceRate)); });
    var body = $("#modelBody");
    if (tab === "TPL") {
      var html = '<div class="tpl-block"><h4>핵심 템플릿</h4><ul class="tpl-list">';
      (q.templates || []).forEach(function (t) { html += '<li class="tpl-item"><b>' + esc(t.name) + "</b>" + esc(t.body) + "</li>"; });
      html += "</ul></div>";
      if (q.expressions && q.expressions.length) {
        html += '<div class="tpl-block"><h4>핵심 표현</h4><ul class="tpl-list">';
        q.expressions.forEach(function (e) { html += '<li class="expr-item"><span class="expr-en">' + esc(e.en) + '</span><span class="expr-ko">' + esc(e.ko) + "</span></li>"; });
        html += "</ul></div>";
      }
      if (q.tips && q.tips.length) {
        html += '<div class="tpl-block"><h4>고득점 팁</h4><ul class="tips-list">';
        q.tips.forEach(function (t) { html += "<li>" + esc(t) + "</li>"; });
        html += "</ul></div>";
      }
      body.innerHTML = html;
    } else {
      var text = tab === "IH" ? q.modelIH : q.modelAL;
      var mh = '<div class="model-text">' + renderMarkup(text) + "</div>";
      if (q.part === 1) mh += '<p class="model-legend">‖ 는 끊어 읽기, 형광 표시는 강세를 줄 단어예요.</p>';
      body.innerHTML = mh;
    }
    $("#modelPanel").hidden = !T.modelOpen;
    $("#modelToggle").setAttribute("aria-expanded", T.modelOpen ? "true" : "false");
    $("#modelToggleState").textContent = T.modelOpen ? "접기" : "펼치기";
    updateModelSpeakBtn();
  }

  function renderTimer() {
    var q = curQ(); if (!q) return;
    var cardEl = $("#timerCard");
    cardEl.dataset.phase = T.phase;
    var activePaused = (T.phase === "read" || T.phase === "prep" || T.phase === "answer") && !T.running;
    cardEl.classList.toggle("is-paused", activePaused);
    var badgeMap = { idle: "대기", tts: "질문 듣기", read: "자료 읽기", prep: "준비", answer: "답변", done: "완료" };
    $("#phaseBadge").textContent = badgeMap[T.phase] || "대기";
    $("#timerQTag").textContent = "Q" + q.qnum + " · Part " + q.part;
    var digits = $("#timerDigits"), sub = $("#timerSub"), unit = $("#timerUnit");
    var C = 2 * Math.PI * 88;
    var frac = 1, text = "";
    if (T.phase === "idle") {
      var d = q.read ? 45 : q.prep;
      text = String(d); frac = 1;
      sub.textContent = q.read ? "표를 먼저 45초간 읽습니다 · 시작을 누르세요"
        : (q.prep <= 3 ? "준비 3초 · 시작을 누르세요" : "준비 " + q.prep + "초 · 시작을 누르세요");
    } else if (T.phase === "tts") {
      text = "···"; frac = 1;
      sub.textContent = "질문을 읽어 주는 중… (건너뛰기 가능)";
    } else if (T.phase === "read" || T.phase === "prep" || T.phase === "answer") {
      text = String(Math.ceil(T.remaining));
      frac = T.total > 0 ? Math.max(0, Math.min(1, T.remaining / T.total)) : 0;
      if (T.phase === "read") sub.textContent = T.running ? "표 자료를 미리 읽으세요" : "일시정지됨";
      else if (T.phase === "prep") sub.textContent = T.running ? (q.prep <= 3 ? "준비 3초 · 바로 시작!" : "준비 시간 · 답변을 정리하세요") : "일시정지됨";
      else sub.textContent = T.running ? (mode === "solo" ? "답변 시간 · 지금 말하세요 (녹음 중)" : "답변 시간 · 지금 말하세요!") : "일시정지됨";
    } else if (T.phase === "done") {
      text = "✓"; frac = 0;
      sub.textContent = T.autoNextActive ? ("다음 문항까지 " + Math.max(1, Math.ceil(T.autoNext)) + "초") : "답변 완료";
    }
    digits.textContent = text;
    unit.textContent = (T.phase === "done" || T.phase === "tts") ? "" : "초";
    var ring = $("#ringFill");
    ring.style.strokeDasharray = C.toFixed(2);
    ring.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
    $("#phaseProgressBar").style.width = (frac * 100).toFixed(1) + "%";
    $("#phaseProgress").setAttribute("aria-valuenow", String(Math.round(frac * 100)));
  }

  function renderControls() {
    var q = curQ(); if (!q) return;
    var primary = $("#btnPrimary"), skip = $("#btnSkip"), restart = $("#btnRestart");
    primary.disabled = false;
    if (T.phase === "idle") {
      primary.textContent = "▶ 시작";
      skip.hidden = true;
    } else if (T.phase === "tts") {
      primary.textContent = "질문 읽는 중…";
      primary.disabled = true;
      skip.hidden = false; skip.textContent = "질문 듣기 건너뛰기";
    } else if (T.phase === "read" || T.phase === "prep" || T.phase === "answer") {
      primary.textContent = T.running ? "⏸ 일시정지" : "▶ 계속하기";
      skip.hidden = false;
      skip.textContent = T.phase === "read" ? "자료 읽기 건너뛰기"
        : T.phase === "prep" ? "준비 건너뛰기 · 바로 답변"
        : "답변 끝내기";
    } else if (T.phase === "done") {
      skip.hidden = true;
      primary.textContent = (S.idx < S.items.length - 1) ? "다음 문항 →" : "↺ 처음부터 다시";
    }
    restart.hidden = T.phase === "idle";

    $("#beepToggle").setAttribute("aria-checked", settings.beep ? "true" : "false");
    $("#autoReadToggle").setAttribute("aria-checked", settings.autoRead ? "true" : "false");
    var micBtn = $("#micToggle");
    micBtn.hidden = mode !== "solo";
    $("#prevQBtn").disabled = S.idx <= 0;
    $("#nextQBtn").disabled = S.idx >= S.items.length - 1;
    $("#sessionModeTag").textContent = mode === "solo" ? "혼자 녹음 모드" : "전화 연동 모드";
  }

  /* ── 모드 UI ──────────────────────────────────────────── */
  var MODE_TEXT = {
    phone: {
      desc: "피클과 통화를 연결한 채 이 화면을 보며 진행합니다. 통화 중 오디오가 겹치지 않도록 알림음과 질문 읽기는 기본으로 꺼져 있고, 타이머 카드에서 언제든 켤 수 있어요.",
      points: ["큰 카운트다운과 준비→답변 자동 전환", "알림음(비프) 켜기/끄기 한 번에", "모범답안·템플릿 패널을 필요할 때 펼쳐 보기"]
    },
    solo: {
      desc: "마이크로 답변을 녹음하고, 영어 받아쓰기로 텍스트를 남깁니다. 녹음을 다시 듣고 '피클 채팅에 복사'로 첨삭을 요청하거나, API 키를 넣으면 AI가 바로 채점해요.",
      points: ["답변 시간에 자동 녹음 + 수동 녹음 버튼", "실시간 영어 받아쓰기(크롬) · 직접 수정 가능", "내 목소리 다시 듣기 · 파일 저장 · 피클 채팅 복사"]
    }
  };

  function renderModeUI() {
    $("#modePhone").classList.toggle("is-active", mode === "phone");
    $("#modeSolo").classList.toggle("is-active", mode === "solo");
    $("#modePhone").setAttribute("aria-checked", mode === "phone" ? "true" : "false");
    $("#modeSolo").setAttribute("aria-checked", mode === "solo" ? "true" : "false");
    $("#modeDesc").textContent = MODE_TEXT[mode].desc;
    $("#modePoints").innerHTML = MODE_TEXT[mode].points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
    $("#heroModeBadge").textContent = mode === "solo" ? "혼자 녹음 모드" : "전화 연동 모드";
    $("#sessionModeTag").textContent = mode === "solo" ? "혼자 녹음 모드" : "전화 연동 모드";
    var solo = mode === "solo";
    $("#recorderPanel").hidden = !solo;
    $("#transcriptCard").hidden = !solo;
    $("#micToggle").hidden = !solo;
    $("#beepToggle").setAttribute("aria-checked", settings.beep ? "true" : "false");
    $("#autoReadToggle").setAttribute("aria-checked", settings.autoRead ? "true" : "false");
    updateAiButton();
  }

  function applyMode(newMode, opts) {
    opts = opts || {};
    if (newMode !== "solo" && newMode !== "phone") return;
    mode = newMode;
    store.set("ts.mode.v1", mode);
    if (opts.adjustDefaults) {
      if (mode === "solo") { settings.beep = true; settings.autoRead = true; }
      else { settings.beep = false; settings.autoRead = false; }
      saveSettings();
    }
    renderModeUI();
    if (opts.announce) {
      toast(mode === "solo" ? "혼자 녹음 모드 · 알림음과 질문 읽기를 켰어요" : "전화 연동 모드 · 통화 오디오와 겹치지 않게 알림음·질문 읽기를 껐어요");
    }
  }

  /* ── 혼자 녹음 모드: MediaRecorder ───────────────────── */
  var REC_MSG = {
    insecure: "마이크는 https:// 주소(또는 localhost)에서만 사용할 수 있어요. GitHub Pages 같은 https 주소로 열면 녹음과 받아쓰기가 작동합니다.",
    unsupported: "이 브라우저는 마이크 녹음을 지원하지 않아요. 최신 크롬에서 열어 주세요.",
    denied: "마이크 권한이 거절됐어요. 주소창 왼쪽 자물쇠(ⓘ) 아이콘에서 마이크를 '허용'으로 바꾼 뒤 다시 시도해 주세요.",
    nodevice: "마이크를 찾을 수 없어요. 마이크가 연결되어 있는지 확인해 주세요.",
    error: "마이크를 시작하지 못했어요. 다른 앱이 마이크를 쓰고 있지 않은지 확인해 주세요."
  };
  var rec = {
    stream: null, recorder: null, chunks: [], active: false, pausedByTimer: false,
    url: null, auto: false, discard: false
  };

  function setRecWarning(msg) {
    var w = $("#recWarning");
    if (!w) return;
    if (!msg) { w.hidden = true; w.textContent = ""; }
    else { w.hidden = false; w.textContent = msg; }
  }

  function ensureMic() {
    return new Promise(function (resolve) {
      if (rec.stream) { resolve(true); return; }
      if (!window.isSecureContext) { setRecWarning(REC_MSG.insecure); resolve(false); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder === "undefined") {
        setRecWarning(REC_MSG.unsupported); resolve(false); return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        rec.stream = stream; setRecWarning(""); resolve(true);
      }).catch(function (err) {
        var n = err && err.name ? err.name : "";
        if (n === "NotAllowedError" || n === "SecurityError") setRecWarning(REC_MSG.denied);
        else if (n === "NotFoundError" || n === "DevicesNotFoundError") setRecWarning(REC_MSG.nodevice);
        else setRecWarning(REC_MSG.error);
        resolve(false);
      });
    });
  }

  function clearRecordingResult() {
    if (rec.url) { try { URL.revokeObjectURL(rec.url); } catch (e) {} rec.url = null; }
    var audio = $("#recAudio");
    if (audio) { try { audio.pause(); } catch (e) {} audio.removeAttribute("src"); try { audio.load(); } catch (e) {} }
    var row = $("#audioRow"); if (row) row.hidden = true;
    var st = $("#recState"); if (st) { st.textContent = "대기"; st.classList.remove("is-recording"); }
    var note = $("#recNote");
    if (note) note.textContent = "답변 시간이 시작되면 자동으로 녹음됩니다. 아래 '수동 녹음' 버튼으로 직접 시작·정지할 수도 있어요.";
  }

  function presentRecording(blob) {
    if (!blob || blob.size === 0) return;
    if (rec.url) { try { URL.revokeObjectURL(rec.url); } catch (e) {} }
    rec.url = URL.createObjectURL(blob);
    var audio = $("#recAudio");
    audio.src = rec.url;
    var q = curQ();
    var now = new Date();
    var stamp = dateKey(now) + "-" + pad2(now.getHours()) + pad2(now.getMinutes()) + pad2(now.getSeconds());
    var a = $("#recDownload");
    a.href = rec.url;
    a.download = "toeic-speaking-part" + (q ? q.part : "") + "-q" + (q ? q.qnum : "") + "-" + stamp + ".webm";
    $("#audioRow").hidden = false;
    $("#recNote").textContent = "녹음 완료! 내 목소리를 다시 듣고, 녹음 파일을 저장하거나 받아쓰기 텍스트를 복사해 보세요.";
    var st = $("#recState"); st.textContent = "녹음 완료"; st.classList.remove("is-recording");
  }

  function startRecording(auto) {
    if (mode !== "solo" || rec.active) return;
    if (!window.isSecureContext || typeof window.MediaRecorder === "undefined" || !navigator.mediaDevices) {
      ensureMic(); return;
    }
    ensureMic().then(function (ok) {
      if (!ok || rec.active) return;
      if (auto && !(S.active && T.phase === "answer" && T.running)) return;
      try {
        var opts = {};
        if (window.MediaRecorder && MediaRecorder.isTypeSupported) {
          if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) opts.mimeType = "audio/webm;codecs=opus";
          else if (MediaRecorder.isTypeSupported("audio/webm")) opts.mimeType = "audio/webm";
        }
        rec.recorder = new MediaRecorder(rec.stream, opts);
        rec.chunks = []; rec.auto = !!auto; rec.pausedByTimer = false; rec.discard = false;
        rec.recorder.ondataavailable = function (e) { if (e.data && e.data.size > 0) rec.chunks.push(e.data); };
        rec.recorder.onstop = function () {
          var type = (rec.recorder && rec.recorder.mimeType) ? rec.recorder.mimeType : "audio/webm";
          var blob = new Blob(rec.chunks, { type: type });
          var discard = rec.discard; rec.discard = false;
          if (!discard) presentRecording(blob);
        };
        rec.recorder.onerror = function () { setRecWarning(REC_MSG.error); rec.active = false; updateRecUI(); };
        rec.recorder.start();
        rec.active = true;
        setRecWarning("");
        updateRecUI();
      } catch (e) {
        setRecWarning(REC_MSG.error); rec.active = false; updateRecUI();
      }
    });
  }

  function stopRecording(silent) {
    if (rec.recorder && rec.active) {
      rec.active = false; rec.pausedByTimer = false;
      if (silent) rec.discard = true;
      try { if (rec.recorder.state !== "inactive") rec.recorder.stop(); } catch (e) {}
    } else if (silent) {
      rec.discard = true;
    }
    if (rec.active) rec.active = false;
    updateRecUI();
  }

  function updateRecUI() {
    var micBtn = $("#micToggle");
    if (micBtn) {
      micBtn.hidden = mode !== "solo";
      micBtn.classList.toggle("is-recording", rec.active);
    }
    var lbl = $("#micToggleLabel");
    if (lbl) lbl.textContent = rec.active ? "녹음 중지" : "수동 녹음";
    var st = $("#recState");
    if (st) {
      if (rec.active) { st.textContent = "녹음 중…"; st.classList.add("is-recording"); }
      else {
        st.classList.remove("is-recording");
        if (st.textContent === "녹음 중…") st.textContent = "대기";
      }
    }
  }

  /* ── 혼자 녹음 모드: Web Speech 받아쓰기 ─────────────── */
  var recog = null;
  var finalTranscript = "";
  var interimTranscript = "";

  function setSpeechStatus(text, live) {
    var b = $("#speechStatus");
    if (!b) return;
    b.textContent = text;
    b.classList.toggle("is-live", !!live);
  }
  function setSpeechNote(text) {
    var n = $("#speechNote");
    if (!n) return;
    if (!text) { n.hidden = true; n.textContent = ""; }
    else { n.hidden = false; n.textContent = text; }
  }

  function startRecognition() {
    if (mode !== "solo") return;
    if (!window.isSecureContext) {
      setSpeechNote("음성 받아쓰기는 https 주소에서만 사용할 수 있어요. 아래 입력창에 답변을 직접 입력해도 됩니다.");
      setSpeechStatus("직접 입력", false); return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSpeechNote("이 브라우저에서는 실시간 영어 받아쓰기가 지원되지 않아요. 크롬(데스크톱·안드로이드)에서 사용할 수 있어요. 아래 입력창에 직접 입력해도 됩니다.");
      setSpeechStatus("직접 입력", false); return;
    }
    if (recog && recog.active) return;
    try {
      var r = new SR();
      r.lang = "en-US"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      recog = { r: r, active: true, want: true, restarts: 0 };
      r.onstart = function () { setSpeechStatus("듣는 중…", true); };
      r.onresult = function (e) {
        var fin = "", intr = "";
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var res = e.results[i];
          var txt = res[0] ? res[0].transcript : "";
          if (res.isFinal) fin += txt + " "; else intr += txt;
        }
        if (fin) finalTranscript = (finalTranscript + " " + fin).replace(/\s+/g, " ").trimStart();
        interimTranscript = intr;
        var ta = $("#transcriptInput");
        if (ta) {
          var combined = (finalTranscript + (interimTranscript ? (finalTranscript ? " " : "") + interimTranscript : "")).trim();
          ta.value = combined;
        }
      };
      r.onerror = function (e) {
        var err = e && e.error ? e.error : "";
        if (err === "no-speech" || err === "aborted") return;
        if (err === "not-allowed" || err === "service-not-allowed") {
          setSpeechNote("마이크 권한이 거절되어 받아쓰기를 사용할 수 없어요. 아래 입력창에 직접 입력해도 됩니다.");
        } else if (err === "network") {
          setSpeechNote("음성 인식 서버에 연결할 수 없어 받아쓰기가 멈췄어요. 아래 입력창에 답변을 직접 입력해도 됩니다.");
        } else {
          setSpeechNote("받아쓰기 중 문제가 생겼어요. 아래 입력창에 직접 입력해도 됩니다.");
        }
        if (recog) { recog.want = false; recog.active = false; }
        setSpeechStatus("직접 입력", false);
      };
      r.onend = function () {
        if (recog && recog.active && recog.want && S.active && T.phase === "answer" && T.running && recog.restarts < 3) {
          recog.restarts++;
          try { r.start(); return; } catch (e) {}
        }
        if (recog) recog.active = false;
        var val = $("#transcriptInput") ? $("#transcriptInput").value.trim() : "";
        setSpeechStatus(val ? "받아쓰기 완료" : "대기", false);
      };
      r.start();
      setSpeechStatus("준비 중…", true);
    } catch (e) {
      setSpeechStatus("직접 입력", false);
    }
  }

  function stopRecognition() {
    if (recog) {
      recog.want = false; recog.active = false;
      try { recog.r.stop(); } catch (e) {}
    }
    var val = $("#transcriptInput") ? $("#transcriptInput").value.trim() : "";
    if (T.phase === "done" || !T.running) setSpeechStatus(val ? "받아쓰기 완료" : "대기", false);
  }

  function resetPerQuestionRuntime() {
    finalTranscript = ""; interimTranscript = "";
    var ta = $("#transcriptInput");
    if (ta) { ta.value = ""; ta.disabled = false; }
    setSpeechStatus("대기", false);
    setSpeechNote("");
    var fb = $("#aiFeedback");
    if (fb) { fb.hidden = true; fb.textContent = ""; fb.classList.remove("is-error"); }
    var btn = $("#aiGradeBtn"); if (btn) btn.disabled = false;
    stopRecording(true);
    clearRecordingResult();
    setRecWarning("");
    updateRecUI();
    updateAiButton();
  }

  /* ── 피클 채팅 복사 · AI 채점 ─────────────────────────── */
  function buildChatText() {
    var q = curQ(); if (!q) return "";
    var qtext = "";
    if (q.part === 1) qtext = 'Read the text aloud:\n"' + q.passage + '"';
    else if (q.part === 2) qtext = "Describe the picture in as much detail as you can. (" + q.title + ")";
    else if (q.part === 3) qtext = (q.context ? "Situation: " + q.context + "\n" : "") + "Question " + q.qnum + ": " + q.question;
    else if (q.part === 4) qtext = "Schedule: " + DATA.tables[q.tableId].title + "\nQuestion " + q.qnum + ": " + q.question;
    else qtext = "Question " + q.qnum + ": " + q.question;
    var answer = ($("#transcriptInput") && $("#transcriptInput").value.trim()) || "(받아쓴 내용 없음 — 녹음을 들어 주세요)";
    return "토익스피킹 " + q.part + "파트 Q" + q.qnum + " 답변 봐줘!\n\n[문제]\n" + qtext +
      "\n\n[내 답변]\n" + answer +
      "\n\n토익스피킹 " + q.part + "파트 Q" + q.qnum + " 기준(목표 " + goal + ")으로 평가해서 잘한 점, 개선할 점, 고쳐 쓸 표현을 짧게 알려줘.";
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.left = "-9999px"; ta.style.top = "0";
      document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  function aiConfigured() { return settings.aiProvider !== "none" && !!settings.apiKey; }
  function updateAiButton() {
    var btn = $("#aiGradeBtn");
    if (!btn) return;
    btn.hidden = !(mode === "solo" && aiConfigured());
  }

  function aiHttpError(name, status) {
    if (status === 401 || status === 403) return name + " API 키가 올바르지 않거나 권한이 없어요. 설정에서 키를 확인해 주세요.";
    if (status === 429) return name + " 사용 한도를 초과했어요. 잠시 뒤 다시 시도해 주세요.";
    if (status === 404) return name + " 모델 이름을 찾을 수 없어요. 설정의 모델을 확인해 주세요.";
    return name + " 요청이 실패했어요 (오류 " + status + "). 잠시 뒤 다시 시도해 주세요.";
  }

  function callAI(q, answer) {
    var provider = settings.aiProvider;
    var key = settings.apiKey;
    var sys = "You are an expert TOEIC Speaking rater and coach. Evaluate the student's transcribed spoken response to Part " + q.part + " Question " + q.qnum + ". " +
      "The student's goal is " + goal + ". Ignore transcription typos and focus on content, grammar, vocabulary, and organization. " +
      "Reply in Korean, concisely (about 200-280 words), in this plain-text format:\n" +
      "1) 예상 등급: (IM1~AL 중 하나) + 한 줄 이유\n" +
      "2) 잘한 점: 2가지\n" +
      "3) 개선할 점: 2가지 (표현·문법·구성)\n" +
      "4) 고쳐 쓴 문장: 1~2개 (Before → After)\n" +
      "5) 목표 " + goal + " 업그레이드 표현: 2개 (영어 + 한국어 뜻)";
    var questionText = q.part === 1 ? q.passage : (q.part === 2 ? "Describe the picture: " + q.title : q.question);
    var user = "[Part " + q.part + " · Q" + q.qnum + "] " + q.title + "\n[Question] " + questionText + "\n[Student's answer]\n" + answer;

    if (provider === "openai") {
      var model = (settings.aiModel || "").trim() || "gpt-4o-mini";
      return fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "system", content: sys }, { role: "user", content: user }],
          temperature: 0.4, max_tokens: 900
        })
      }).then(function (resp) {
        if (!resp.ok) throw new Error(aiHttpError("OpenAI", resp.status));
        return resp.json();
      }, function () {
        throw new Error("OpenAI에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.");
      }).then(function (data) {
        var text = data && data.choices && data.choices[0] && data.choices[0].message ? (data.choices[0].message.content || "").trim() : "";
        if (!text) throw new Error("OpenAI가 빈 답을 보냈어요. 다시 시도해 주세요.");
        return text;
      });
    }
    if (provider === "gemini") {
      var gmodel = (settings.aiModel || "").trim() || "gemini-2.5-flash";
      var url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(gmodel) + ":generateContent?key=" + encodeURIComponent(key);
      return fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 1200 }
        })
      }).then(function (resp) {
        if (!resp.ok) throw new Error(aiHttpError("Gemini", resp.status));
        return resp.json();
      }, function () {
        throw new Error("Gemini에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.");
      }).then(function (data) {
        var cands = data && data.candidates ? data.candidates : [];
        var text = "";
        if (cands.length) {
          var parts = (cands[0].content && cands[0].content.parts) || [];
          text = parts.map(function (p) { return p.text || ""; }).join("").trim();
        }
        if (!text) throw new Error("Gemini가 빈 답을 보냈어요. 다시 시도해 주세요.");
        return text;
      });
    }
    return Promise.reject(new Error("AI 제공자가 설정되지 않았어요."));
  }

  function runAiGrade() {
    var q = curQ(); if (!q) return;
    var answer = ($("#transcriptInput") && $("#transcriptInput").value.trim()) || "";
    if (!answer) { toast("먼저 답변을 말하거나 받아쓰기 입력창에 적어 주세요."); return; }
    if (!aiConfigured()) { toast("설정에서 AI 제공자와 API 키를 먼저 입력해 주세요."); return; }
    var box = $("#aiFeedback"); var btn = $("#aiGradeBtn");
    box.hidden = false; box.classList.remove("is-error"); box.textContent = "AI가 답변을 채점하고 있어요…";
    btn.disabled = true;
    callAI(q, answer).then(function (out) {
      box.textContent = out;
    }).catch(function (err) {
      box.classList.add("is-error");
      box.textContent = (err && err.message) ? err.message : "AI 채점 중 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.";
    }).then(function () { btn.disabled = false; });
  }

  /* ════════════════════════════════════════════════════════
     템플릿·구문 암기
     ════════════════════════════════════════════════════════ */
  var TPL_CATS = TPL_DATA.categories;
  var ALL_CARDS = [];
  var CARD_BY_ID = {};
  TPL_CATS.forEach(function (cat) {
    cat.cards.forEach(function (c) {
      c.part = cat.part;
      c.catTitle = cat.title;
      ALL_CARDS.push(c);
      CARD_BY_ID[c.id] = c;
    });
  });

  var TPL = { part: "all", status: "all", shuffled: false, order: null, revealed: {}, testScope: "today", testMode: "input" };
  var TEST = { active: false, scope: "today", mode: "input", cards: [], idx: 0, correctCount: 0, results: [], answered: false, current: null };

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var LEVEL_TAGS = { "추정 · 마무리": 2, "의견": 2, "조합": 2, "양보 · 반박": 2, "결론": 2, "전환": 3, "변경": 3 };
  function cardLevel(c) { return LEVEL_TAGS[c.tag] || 1; }

  function dailyIds(dateStr, goalKey) {
    var g = GOALS[goalKey] || GOALS.IH;
    var W = ({ IM2: [6, 2, 0.6], IM3: [5, 3, 1], IH: [3, 4, 2], AL: [1, 4, 4] })[goalKey] || [3, 4, 2];
    var rnd = mulberry32(hashStr(dateStr + "|daily|" + goalKey));
    var scored = ALL_CARDS.map(function (c) { return { id: c.id, part: c.part, s: rnd() / (W[cardLevel(c) - 1] || 1) }; })
      .sort(function (a, b) { return a.s - b.s; });
    var picked = {};
    [2, 3, 4, 5].forEach(function (p) {
      for (var i = 0; i < scored.length; i++) {
        if (scored[i].part === p && !picked[scored[i].id]) { picked[scored[i].id] = true; break; }
      }
    });
    for (var j = 0; j < scored.length && Object.keys(picked).length < g.dailyCount; j++) picked[scored[j].id] = true;
    return ALL_CARDS.filter(function (c) { return picked[c.id]; }).map(function (c) { return c.id; });
  }

  function sampleIds(seed, n) {
    var rnd = mulberry32(hashStr("seed|" + seed));
    var arr = ALL_CARDS.map(function (c) { return { id: c.id, part: c.part, s: rnd() }; }).sort(function (a, b) { return a.s - b.s; });
    var picked = {};
    [2, 3, 4, 5].forEach(function (p) {
      for (var i = 0; i < arr.length; i++) { if (arr[i].part === p) { picked[arr[i].id] = true; break; } }
    });
    for (var j = 0; j < arr.length && Object.keys(picked).length < n; j++) picked[arr[j].id] = true;
    return ALL_CARDS.filter(function (c) { return picked[c.id]; }).map(function (c) { return c.id; });
  }

  function loadHistoryAndSeed() {
    var h = store.getJSON("ts.history.v1", null);
    if (!h || typeof h !== "object" || Array.isArray(h)) {
      h = {};
      var t = todayKey();
      h[shiftDateKey(t, -1)] = sampleIds(shiftDateKey(t, -1), 5);
      h[shiftDateKey(t, -2)] = sampleIds(shiftDateKey(t, -2), 4);
      store.setJSON("ts.history.v1", h);
    }
    history = h;
    Object.keys(history).forEach(function (d) {
      if (!Array.isArray(history[d])) history[d] = [];
      history[d] = history[d].filter(function (id) { return !!CARD_BY_ID[id]; });
    });
  }
  function saveHistory() { store.setJSON("ts.history.v1", history); }
  function saveMemo() { store.setJSON("ts.memo.v1", memo); }

  function recentPastInfo() {
    var today = todayKey();
    var dates = Object.keys(history).filter(function (d) { return d < today && history[d] && history[d].length; }).sort().reverse();
    if (!dates.length) return { ids: [], dates: [] };
    var ms = 86400000;
    var chosen = dates.filter(function (d) { return Math.round((parseDateKey(today) - parseDateKey(d)) / ms) <= 3; });
    if (!chosen.length) chosen = dates.slice(0, 2);
    chosen = chosen.slice(0, 3);
    var ids = []; var seen = {};
    chosen.forEach(function (d) { history[d].forEach(function (id) { if (!seen[id]) { seen[id] = true; ids.push(id); } }); });
    return { ids: ids, dates: chosen };
  }

  /* ── 데일리 렌더 ──────────────────────────────────────── */
  function toggleDailyStudied(id) {
    var today = todayKey();
    if (!history[today]) history[today] = [];
    var arr = history[today];
    var idx = arr.indexOf(id);
    if (idx >= 0) arr.splice(idx, 1); else arr.push(id);
    saveHistory();
    renderDailySection();
    updateLauncherHint();
    if (idx < 0) {
      var ids = dailyIds(today, goal);
      var done = ids.filter(function (x) { return history[today].indexOf(x) >= 0; }).length;
      toast("오늘 학습 완료! (" + done + " / " + ids.length + ")");
    }
  }

  function dailyItemHTML(c, done) {
    var rev = !!TPL.revealed["d:" + c.id];
    return '<div class="daily-item' + (done ? " is-done" : "") + (rev ? " is-revealed" : "") + '" data-id="' + c.id + '" data-part="' + c.part + '">' +
      '<div class="daily-item-top"><span class="part-tag">Part ' + c.part + '</span><span class="tag-chip">' + esc(c.tag) + '</span>' +
      '<button class="mini-btn tts-mini tts-card-btn" data-action="tts" type="button" aria-label="원어민 발음 듣기">🔊</button></div>' +
      '<p class="daily-ko">' + esc(c.ko) + '</p>' +
      (rev
        ? '<div class="daily-answer"><p class="flash-en">' + esc(c.en) + '</p><p class="flash-ex">' + esc(c.example) + '</p></div>'
        : '<div class="daily-cover">탭하여 영문 구문 · 예문 보기</div>') +
      '<button class="daily-check' + (done ? " is-done" : "") + '" data-action="check" type="button">' + (done ? "✓ 오늘 학습 완료" : "○ 오늘 학습 완료로 체크") + '</button>' +
      '</div>';
  }

  function renderDailySection() {
    var today = todayKey();
    var ids = dailyIds(today, goal);
    var studied = {};
    (history[today] || []).forEach(function (id) { studied[id] = true; });
    var doneCount = ids.filter(function (id) { return studied[id]; }).length;
    $("#dailyDate").textContent = formatKoreanDate(today);
    $("#dailySummary").textContent = "목표 " + goal + " · 오늘 " + ids.length + "개 추천 (" + GOALS[goal].hint + ")";
    $("#dailyCount").textContent = doneCount + " / " + ids.length;
    $("#dailyProgressFill").style.width = (ids.length ? (doneCount / ids.length * 100) : 0).toFixed(1) + "%";
    $("#dailyList").innerHTML = ids.map(function (id) { return dailyItemHTML(CARD_BY_ID[id], !!studied[id]); }).join("");
    var rp = recentPastInfo();
    if (rp.dates.length) {
      var parts = rp.dates.map(function (d) { return dateLabel(d) + " 학습 " + history[d].length + "개"; });
      $("#recentInfo").textContent = "복습 가능: " + parts.join(" · ") + " (총 " + rp.ids.length + "개)";
    } else {
      $("#recentInfo").textContent = "전날 학습 기록이 아직 없어요. 오늘 데일리부터 시작해 보세요!";
    }
    $("#startRecentTestBtn").disabled = rp.ids.length === 0;
  }

  /* ── 라이브러리 렌더 ─────────────────────────────────── */
  function renderTemplatesStats() {
    var known = 0, review = 0;
    ALL_CARDS.forEach(function (c) { if (memo[c.id] === "known") known++; else if (memo[c.id] === "review") review++; });
    $("#statKnown").textContent = known;
    $("#statReview").textContent = review;
    $("#statTotal").textContent = ALL_CARDS.length;
    $("#masteryFill").style.width = ALL_CARDS.length ? (known / ALL_CARDS.length * 100).toFixed(1) + "%" : "0%";
  }

  function cardHTML(c) {
    var m = memo[c.id] || "none";
    var rev = !!TPL.revealed[c.id];
    var statusText = m === "known" ? "암기 완료" : m === "review" ? "다시 볼 구문" : "미암기";
    return '<article class="flashcard' + (rev ? " is-revealed" : "") + '" data-id="' + c.id + '" data-part="' + c.part + '" tabindex="0" role="button" aria-expanded="' + rev + '" aria-label="' + esc(c.ko) + ' — 탭하여 영문 구문 ' + (rev ? "가리기" : "보기") + '">' +
      '<div class="flash-top"><span class="part-tag">Part ' + c.part + '</span><span class="tag-chip">' + esc(c.tag) + '</span>' +
      '<span class="status-badge" data-status="' + m + '">' + statusText + '</span></div>' +
      '<p class="flash-ko">' + esc(c.ko) + '</p>' +
      '<div class="flash-cover"' + (rev ? " hidden" : "") + '><span>영문 구문 보기</span><small>카드를 탭하세요</small></div>' +
      '<div class="flash-answer"' + (rev ? "" : " hidden") + '>' +
      '<p class="flash-en">' + esc(c.en) + '</p>' +
      '<p class="flash-ex"><span>예문</span>' + esc(c.example) + '</p>' +
      '<p class="flash-tip">' + esc(c.tip) + '</p></div>' +
      '<div class="flash-actions">' +
      '<button class="mini-btn tts-card-btn" data-action="tts" type="button">🔊 듣기</button>' +
      '<button class="mini-btn mark-known-btn' + (m === "known" ? " is-active-known" : "") + '" data-action="known" type="button">✓ 암기 완료</button>' +
      '<button class="mini-btn mark-review-btn' + (m === "review" ? " is-active-review" : "") + '" data-action="review" type="button">↻ 다시 볼 구문</button>' +
      '</div></article>';
  }

  function renderCardGrid() {
    var grid = $("#cardGrid"), empty = $("#emptyState");
    var list = ALL_CARDS.filter(function (c) {
      if (TPL.part !== "all" && c.part !== Number(TPL.part)) return false;
      var m = memo[c.id];
      if (TPL.status === "review") return m === "review";
      if (TPL.status === "known") return m === "known";
      if (TPL.status === "todo") return !m;
      return true;
    });
    if (TPL.shuffled && TPL.order) {
      list = list.slice().sort(function (a, b) { return TPL.order.indexOf(a.id) - TPL.order.indexOf(b.id); });
    }
    if (!list.length) {
      grid.innerHTML = "";
      empty.hidden = false;
      var st = TPL.status;
      $("#emptyStateText").textContent = st === "review" ? "아직 '다시 볼 구문'으로 표시한 카드가 없어요. 카드를 보며 헷갈리는 구문을 표시해 보세요."
        : st === "known" ? "아직 '암기 완료'한 구문이 없어요. 카드를 탭해 확인하고 하나씩 체크해 보세요."
        : "조건에 맞는 구문이 없어요.";
      return;
    }
    empty.hidden = true;
    var groups = [2, 3, 4, 5].map(function (p) {
      return { part: p, cards: list.filter(function (c) { return c.part === p; }) };
    }).filter(function (g) { return g.cards.length; });
    grid.innerHTML = groups.map(function (g) {
      var cat = TPL_CATS.filter(function (x) { return x.part === g.part; })[0];
      return '<section class="lib-group" data-part="' + g.part + '">' +
        '<div class="lib-group-head"><h3>' + esc(cat ? cat.title : "Part " + g.part) + '</h3><span>' + g.cards.length + '개</span></div>' +
        '<div class="card-grid">' + g.cards.map(cardHTML).join("") + '</div></section>';
    }).join("");
  }

  function toggleRevealDom(el, key, card) {
    if (TPL.revealed[key]) delete TPL.revealed[key]; else TPL.revealed[key] = true;
    var rev = !!TPL.revealed[key];
    el.classList.toggle("is-revealed", rev);
    el.setAttribute("aria-expanded", rev ? "true" : "false");
    var cover = el.querySelector(".flash-cover");
    var ans = el.querySelector(".flash-answer");
    if (cover) cover.hidden = rev;
    if (ans) ans.hidden = !rev;
    if (card) el.setAttribute("aria-label", card.ko + " — 탭하여 영문 구문 " + (rev ? "가리기" : "보기"));
  }

  function toggleMemo(id, val) {
    if (memo[id] === val) delete memo[id]; else memo[id] = val;
    saveMemo();
    renderTemplatesStats();
    renderCardGrid();
    updateLauncherHint();
    if (memo[id] === "known") toast("암기 완료로 표시했어요!");
    else if (memo[id] === "review") toast("'다시 볼 구문'에 추가했어요.");
  }

  function updateLauncherHint() {
    var scope = TPL.testScope, m = TPL.testMode;
    var n = 0, desc = "";
    if (scope === "today") {
      n = dailyIds(todayKey(), goal).length;
      desc = "오늘의 데일리 구문 " + n + "개";
    } else if (scope === "recent") {
      var ids = recentPastInfo().ids;
      n = Math.min(10, ids.length);
      desc = ids.length ? ("어제·최근 학습 구문 " + ids.length + "개") : "전날 학습 기록이 없어요";
    } else {
      var rev = ALL_CARDS.filter(function (c) { return memo[c.id] === "review"; }).length;
      var todo = ALL_CARDS.filter(function (c) { return !memo[c.id]; }).length;
      if (rev) { n = Math.min(10, rev); desc = "다시 볼 구문 " + rev + "개"; }
      else { n = Math.min(10, todo); desc = "다시 볼 구문은 없어서 아직 안 외운 구문 " + todo + "개로 진행해요"; }
    }
    var modeText = m === "input" ? "빈칸 직접 입력" : "보기 선택(4지선다)";
    $("#launcherHint").textContent = "선택한 범위: " + desc + " · 방식: " + modeText + (n ? " · 최대 " + n + "문제" : "");
  }

  function renderTemplatesView() {
    $("#goalBadgeTpl").textContent = goal;
    renderTemplatesStats();
    renderDailySection();
    renderCardGrid();
    updateLauncherHint();
    var rt = $("#startRecentTestBtn"); if (rt) rt.disabled = recentPastInfo().ids.length === 0;
  }

  /* ── 암기 테스트 ─────────────────────────────────────── */
  var STOPWORDS = {
    "a": 1, "an": 1, "the": 1, "to": 1, "of": 1, "in": 1, "on": 1, "at": 1, "and": 1, "or": 1, "is": 1, "are": 1,
    "was": 1, "were": 1, "it": 1, "this": 1, "that": 1, "you": 1, "i": 1, "we": 1, "they": 1, "he": 1, "she": 1, "my": 1,
    "your": 1, "his": 1, "her": 1, "their": 1, "our": 1, "be": 1, "for": 1, "with": 1, "as": 1, "by": 1, "from": 1,
    "can": 1, "will": 1, "do": 1, "does": 1, "not": 1, "but": 1, "if": 1, "so": 1, "how": 1, "what": 1, "when": 1,
    "where": 1, "who": 1, "since": 1, "because": 1
  };
  var CLOZE_OVERRIDE = {
    "p2-10": "are sitting",
    "p5-17": "In conclusion",
    "p3-16": "For example"
  };
  var baseCache = {};
  var clozeCache = {};

  function enCore(en) {
    var s = String(en || "");
    s = s.split(/\s*(?:\+|→|\/|\(|\[)\s*/)[0];
    s = s.replace(/\.\.\.[\s\S]*$/, "").replace(/…/g, " ").replace(/[().,]/g, " ").replace(/\s+/g, " ").trim();
    if (!s) return "";
    var words = s.toLowerCase().split(/\s+/);
    if (words.length === 1 && STOPWORDS[words[0]]) return "";
    if (/^(he|she|it|they|i|we|you)$/i.test(s)) return "";
    return s;
  }

  function buildAutoCloze(c) {
    var enWords = (String(c.en).toLowerCase().match(/[a-z']+/g) || []);
    var ex = c.example;
    var re = /[A-Za-z']+/g; var toks = []; var m;
    while ((m = re.exec(ex))) toks.push({ low: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length });
    var best = null;
    for (var i = 0; i < toks.length; i++) {
      for (var len = 1; len <= Math.min(6, toks.length - i); len++) {
        var seq = [];
        for (var k = 0; k < len; k++) seq.push(toks[i + k].low);
        var found = false;
        for (var j = 0; j + len <= enWords.length; j++) {
          var ok = true;
          for (var q = 0; q < len; q++) { if (enWords[j + q] !== seq[q]) { ok = false; break; } }
          if (ok) { found = true; break; }
        }
        if (!found) break;
        var hasContent = false;
        for (var z = 0; z < seq.length; z++) { if (!STOPWORDS[seq[z]]) { hasContent = true; break; } }
        var score = len * 2 + (hasContent ? 3 : 0) - (i === 0 ? 0.5 : 0);
        if (!best || score > best.score) best = { i: i, len: len, score: score, hasContent: hasContent };
      }
    }
    var bi, blen;
    if (best) {
      bi = best.i; blen = best.len;
      if (!best.hasContent && blen < 2) blen = Math.min(3, toks.length - bi);
    } else {
      blen = Math.min(2, toks.length);
      bi = Math.max(0, toks.length - blen);
    }
    var start = toks[bi].start;
    var end = toks[bi + blen - 1].end;
    return { before: ex.slice(0, start), answer: ex.slice(start, end), after: ex.slice(end) };
  }

  function computeBase(c) {
    if (baseCache[c.id]) return baseCache[c.id];
    var base = null;
    var ov = CLOZE_OVERRIDE[c.id];
    if (ov) {
      var idx = c.example.toLowerCase().indexOf(ov.toLowerCase());
      if (idx >= 0) base = { before: c.example.slice(0, idx), answer: c.example.slice(idx, idx + ov.length), after: c.example.slice(idx + ov.length) };
    }
    if (!base) base = buildAutoCloze(c);
    baseCache[c.id] = base;
    return base;
  }

  function normAns(s) {
    return String(s || "").toLowerCase().replace(/[’`]/g, "'")
      .replace(/[^a-z0-9' ]+/g, " ").replace(/\b(a|an|the)\b/g, " ").replace(/\s+/g, " ").trim();
  }
  function normEq(a, b) { return normAns(a) === normAns(b); }

  function getCloze(c) {
    if (clozeCache[c.id]) return clozeCache[c.id];
    var base = computeBase(c);
    var accepted = [base.answer];
    var core = enCore(c.en);
    if (core && normAns(core) && normAns(core) !== normAns(base.answer)) accepted.push(core);
    var rnd = mulberry32(hashStr(c.id + "|opts"));
    var seen = {}; seen[normAns(base.answer)] = true;
    var others = [];
    var scored = ALL_CARDS.filter(function (o) { return o.id !== c.id; }).map(function (o) {
      return { a: computeBase(o).answer, same: o.part === c.part, s: rnd() / (o.part === c.part ? 1 : 3) };
    }).sort(function (x, y) { return x.s - y.s; });
    for (var i = 0; i < scored.length && others.length < 3; i++) {
      var n = normAns(scored[i].a);
      if (!n || seen[n]) continue;
      seen[n] = true; others.push(scored[i].a);
    }
    var options = [base.answer].concat(others).map(function (a) { return { a: a, s: rnd() }; })
      .sort(function (x, y) { return x.s - y.s; }).map(function (x) { return x.a; });
    var out = { before: base.before, answer: base.answer, after: base.after, accepted: accepted, options: options };
    clozeCache[c.id] = out;
    return out;
  }

  function isAnswerCorrect(input, cl) {
    var n = normAns(input);
    if (!n) return false;
    for (var i = 0; i < cl.accepted.length; i++) { if (normAns(cl.accepted[i]) === n) return true; }
    return false;
  }

  function cardsForScope(scope) {
    if (scope === "today") return dailyIds(todayKey(), goal).map(function (id) { return CARD_BY_ID[id]; });
    if (scope === "recent") return recentPastInfo().ids.map(function (id) { return CARD_BY_ID[id]; });
    var ids = ALL_CARDS.filter(function (c) { return memo[c.id] === "review"; }).map(function (c) { return c.id; });
    if (!ids.length) ids = ALL_CARDS.filter(function (c) { return !memo[c.id]; }).map(function (c) { return c.id; });
    return ids.map(function (id) { return CARD_BY_ID[id]; });
  }

  function limitCards(cards, max) {
    var arr = cards.slice();
    if (arr.length > max) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      arr = arr.slice(0, max);
    }
    return arr;
  }

  function startTest(scope, testMode, presetCards) {
    var cards = presetCards ? presetCards.slice() : limitCards(cardsForScope(scope), 10);
    if (!cards.length) { toast("이 범위에는 테스트할 구문이 없어요."); return; }
    TEST.active = true; TEST.scope = scope; TEST.mode = testMode; TEST.cards = cards;
    TEST.idx = 0; TEST.correctCount = 0; TEST.results = []; TEST.answered = false; TEST.current = null;
    $("#testSection").hidden = false;
    $("#librarySection").hidden = true;
    renderTestQuestion();
    try { $("#testSection").scrollIntoView({ block: "start" }); window.scrollBy(0, -72); } catch (e) {}
  }

  function exitTest() {
    TEST.active = false;
    $("#testSection").hidden = true;
    $("#librarySection").hidden = false;
    renderTemplatesView();
  }

  function testScopeName(scope) {
    return scope === "today" ? "오늘의 데일리 구문" : scope === "recent" ? "전날·최근 학습 구문" : "헷갈리는 구문 집중";
  }

  function renderTestQuestion() {
    var total = TEST.cards.length;
    var c = TEST.cards[TEST.idx];
    TEST.current = c; TEST.answered = false;
    $("#testProgressText").textContent = (TEST.idx + 1) + " / " + total;
    $("#testProgressFill").style.width = (TEST.idx / total * 100).toFixed(1) + "%";
    $("#testScoreLive").textContent = "맞힘 " + TEST.correctCount;
    $("#testSub").textContent = testScopeName(TEST.scope) + " · " + (TEST.mode === "input" ? "빈칸 직접 입력" : "보기 선택") + " · 한국어 뜻과 예문 빈칸을 보고 핵심 표현을 맞혀 보세요.";
    var cl = getCloze(c);
    var html = '<div class="test-q-head"><span class="part-tag" data-part="' + c.part + '">Part ' + c.part + '</span>' +
      '<span class="tag-chip">' + esc(c.tag) + '</span><span class="test-q-idx">문제 ' + (TEST.idx + 1) + ' / ' + total + '</span></div>' +
      '<p class="test-ko">' + esc(c.ko) + '</p>' +
      '<div class="test-example">' + esc(cl.before) + '<span class="blank">_____</span>' + esc(cl.after) + '</div>';
    if (TEST.mode === "input") {
      html += '<input class="test-input" id="testAnswerInput" type="text" placeholder="빈칸에 들어갈 영어 표현을 입력하세요" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="정답 입력">' +
        '<div class="test-input-actions"><button class="btn btn-primary" id="testSubmitBtn" type="button">제출하기</button>' +
        '<button class="btn btn-ghost" id="testGiveUpBtn" type="button">모르겠어요</button></div>';
    } else {
      html += '<div class="choice-grid">' + cl.options.map(function (opt) {
        return '<button class="choice-btn" data-choice="' + esc(opt) + '" type="button">' + esc(opt) + '</button>';
      }).join("") + '</div>';
    }
    html += '<div id="testAfter"></div>';
    var box = $("#testCard");
    box.dataset.cardId = c.id;
    box.innerHTML = html;
    if (TEST.mode === "input") {
      var inp = $("#testAnswerInput");
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 40);
      $("#testSubmitBtn").addEventListener("click", function () { submitTest(inp.value, false, null); });
      $("#testGiveUpBtn").addEventListener("click", function () { submitTest("", true, null); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submitTest(inp.value, false, null); } });
    } else {
      $$(".choice-btn", box).forEach(function (b) {
        b.addEventListener("click", function () { submitTest(b.dataset.choice, false, b); });
      });
    }
  }

  function submitTest(userAnswer, giveUp, choiceBtn) {
    if (TEST.answered) return;
    var c = TEST.current; var cl = getCloze(c);
    TEST.answered = true;
    var ua = String(userAnswer || "").trim();
    var correct = !giveUp && isAnswerCorrect(ua, cl);
    if (correct) TEST.correctCount++;
    TEST.results.push({ card: c, answer: giveUp ? "" : ua, correct: correct, correctAnswer: cl.answer, gaveUp: !!giveUp });
    if (!correct) {
      memo[c.id] = "review"; saveMemo(); renderTemplatesStats();
    }
    var total = TEST.cards.length;
    $("#testScoreLive").textContent = "맞힘 " + TEST.correctCount;
    $("#testProgressFill").style.width = ((TEST.idx + 1) / total * 100).toFixed(1) + "%";
    var box = $("#testCard");
    if (TEST.mode === "input") {
      var inp = $("#testAnswerInput"); if (inp) inp.disabled = true;
      var sb = $("#testSubmitBtn"); if (sb) sb.disabled = true;
      var gb = $("#testGiveUpBtn"); if (gb) gb.disabled = true;
    } else {
      $$(".choice-btn", box).forEach(function (b) {
        b.disabled = true;
        if (normEq(b.dataset.choice, cl.answer)) b.classList.add("is-correct");
        else if (choiceBtn === b) b.classList.add("is-wrong");
      });
    }
    var blank = box.querySelector(".blank");
    if (blank) { blank.textContent = cl.answer; blank.classList.add("is-answer", "right"); }
    var last = TEST.idx >= total - 1;
    var after = $("#testAfter");
    after.innerHTML = '<div class="test-feedback ' + (correct ? "is-correct" : "is-wrong") + '">' +
      '<div class="feedback-head">' + (correct ? "✓ 정답입니다!" : (giveUp ? "✕ 모르겠어요 · 정답은 " + esc(cl.answer) : "✕ 아쉬워요 · 정답은 " + esc(cl.answer))) + '</div>' +
      (!correct && !giveUp && ua ? '<div class="feedback-line">내 답: <strong>' + esc(ua) + '</strong></div>' : "") +
      (correct ? '<div class="feedback-line">빈칸 정답: <strong>' + esc(cl.answer) + '</strong></div>' : "") +
      '<div class="feedback-line">' + esc(c.ko) + '</div>' +
      '<div class="feedback-ex">' + esc(c.example) + '</div>' +
      (!correct ? '<div class="feedback-line">틀린 구문은 \'다시 볼 구문\'에 자동 저장했어요.</div>' : "") +
      '</div>' +
      '<div class="test-next-row"><button class="btn btn-primary" id="testNextBtn" type="button">' + (last ? "결과 보기 →" : "다음 문제 →") + '</button></div>';
    $("#testNextBtn").addEventListener("click", nextTest);
    if (TEST.mode === "input") { setTimeout(function () { try { $("#testNextBtn").focus(); } catch (e) {} }, 30); }
  }

  function nextTest() {
    if (TEST.idx >= TEST.cards.length - 1) { renderTestResult(); return; }
    TEST.idx++;
    renderTestQuestion();
  }

  function renderTestResult() {
    var total = TEST.cards.length;
    var correct = TEST.correctCount;
    var pct = total ? Math.round(correct / total * 100) : 0;
    var wrong = TEST.results.filter(function (r) { return !r.correct; });
    var msg = pct >= 90 ? "훌륭해요! 거의 다 외웠어요." : pct >= 70 ? "좋아요! 틀린 구문만 다시 보면 완벽해요." : pct >= 40 ? "절반 이상 왔어요. 틀린 구문을 반복해 보세요." : "아직 낯설어요. 정답을 확인하고 다시 풀어 보세요.";
    $("#testProgressText").textContent = total + " / " + total;
    $("#testProgressFill").style.width = "100%";
    $("#testScoreLive").textContent = "맞힘 " + correct;
    var html = '<div class="test-result">' +
      '<div class="result-score"><span class="score-num">' + pct + '%</span><span>' + total + '문제 중 ' + correct + '개 정답</span></div>' +
      '<h3>' + msg + '</h3>' +
      '<p class="result-msg">' + testScopeName(TEST.scope) + ' · ' + (TEST.mode === "input" ? "빈칸 직접 입력" : "보기 선택") + ' 테스트</p>';
    if (wrong.length) {
      html += '<div class="result-wrong-list">';
      wrong.forEach(function (r) {
        var c = r.card;
        html += '<div class="wrong-item" data-part="' + c.part + '">' +
          '<div class="wrong-item-top"><span class="part-tag">Part ' + c.part + '</span><span class="tag-chip">' + esc(c.tag) + '</span>' +
          '<button class="mini-btn tts-mini tts-card-btn" data-retry-tts="' + c.id + '" type="button" aria-label="예문 듣기">🔊</button></div>' +
          '<p class="wi-ko">' + esc(c.ko) + '</p>' +
          '<p class="wi-ans">정답: <b>' + esc(r.correctAnswer) + '</b>' + (r.gaveUp ? " · 모르겠어요" : (r.answer ? ' · 내 답: <span class="wi-my">' + esc(r.answer) + '</span>' : "")) + '</p>' +
          '<p class="wi-ex">' + esc(c.example) + '</p>' +
          '</div>';
      });
      html += '</div>';
    } else {
      html += '<p class="result-msg">틀린 문제가 없어요! 훌륭합니다 👏</p>';
    }
    html += '<div class="result-actions">' +
      (wrong.length ? '<button class="btn btn-primary btn-sm" id="retryWrongBtn" type="button">틀린 구문 다시 풀기 (' + wrong.length + ')</button>' : "") +
      '<button class="btn btn-soft btn-sm" id="newTestBtn" type="button">새 테스트 만들기</button>' +
      '<button class="btn btn-ghost btn-sm" id="goLibraryBtn" type="button">목록으로</button>' +
      '</div></div>';
    var box = $("#testCard");
    box.innerHTML = html;
    $$("[data-retry-tts]", box).forEach(function (b) {
      b.addEventListener("click", function () { var cc = CARD_BY_ID[b.dataset.retryTts]; if (cc) speak(cc.example, { owner: "test" }); });
    });
    var rw = $("#retryWrongBtn");
    if (rw) rw.addEventListener("click", function () { startTest(TEST.scope, TEST.mode, wrong.map(function (w) { return w.card; })); });
    $("#newTestBtn").addEventListener("click", exitTest);
    $("#goLibraryBtn").addEventListener("click", exitTest);
  }

  /* ════════════════════════════════════════════════════════
     목표 등급 · 설정 다이얼로그
     ════════════════════════════════════════════════════════ */
  function applyGoal(g, announce) {
    if (!GOALS[g]) g = "IH";
    goal = g;
    store.set("ts.goal.v1", goal);
    var sel = $("#goalSelect"); if (sel) sel.value = goal;
    var bh = $("#goalBadgeHome"); if (bh) bh.textContent = goal;
    var bt = $("#goalBadgeTpl"); if (bt) bt.textContent = goal;
    if (S.active) { T.modelTab = defaultModelTab(); if (curQ()) renderModelPanel(); }
    renderDailySection(); updateLauncherHint();
    if (announce) toast("목표 등급을 " + goal + "(으)로 설정했어요 · 오늘 데일리 " + GOALS[goal].dailyCount + "개");
  }

  function syncAiRows() {
    var p = $("#aiProviderSelect").value;
    var on = p !== "none";
    $("#aiKeyRow").hidden = !on;
    $("#aiModelRow").hidden = !on;
    if (p === "openai") {
      $("#aiKeyInput").placeholder = "sk-...";
      $("#aiModelInput").placeholder = "비우면 기본값: gpt-4o-mini";
    } else if (p === "gemini") {
      $("#aiKeyInput").placeholder = "AIza...";
      $("#aiModelInput").placeholder = "비우면 기본값: gemini-2.5-flash";
    }
  }

  function openSettings() {
    $("#voiceRateSelect").value = String(settings.voiceRate);
    $("#setBeep").setAttribute("aria-checked", settings.beep ? "true" : "false");
    $("#setAutoRead").setAttribute("aria-checked", settings.autoRead ? "true" : "false");
    $("#setAutoNext").setAttribute("aria-checked", settings.autoNext ? "true" : "false");
    $("#aiProviderSelect").value = settings.aiProvider || "none";
    $("#aiKeyInput").value = settings.apiKey || "";
    $("#aiModelInput").value = settings.aiModel || "";
    syncAiRows();
    var dlg = $("#settingsDialog");
    if (dlg.showModal) { try { dlg.showModal(); } catch (e) { dlg.setAttribute("open", ""); } }
    else dlg.setAttribute("open", "");
  }
  function closeSettings() {
    var dlg = $("#settingsDialog");
    if (dlg.close) { try { dlg.close(); } catch (e) {} } else dlg.removeAttribute("open");
  }
  function syncSettingsFromDialog() {
    settings.voiceRate = $("#voiceRateSelect").value === "0.85" ? "0.85" : "1";
    settings.beep = $("#setBeep").getAttribute("aria-checked") === "true";
    settings.autoRead = $("#setAutoRead").getAttribute("aria-checked") === "true";
    settings.autoNext = $("#setAutoNext").getAttribute("aria-checked") === "true";
    settings.aiProvider = $("#aiProviderSelect").value;
    settings.apiKey = $("#aiKeyInput").value.trim();
    settings.aiModel = $("#aiModelInput").value.trim();
    saveSettings();
    renderControls();
    updateAiButton();
    if (curQ()) renderModelPanel();
  }
  function toggleSwitch(el) {
    el.setAttribute("aria-checked", el.getAttribute("aria-checked") === "true" ? "false" : "true");
    syncSettingsFromDialog();
  }

  /* ════════════════════════════════════════════════════════
     탭 · 이벤트 바인딩 · 초기화
     ════════════════════════════════════════════════════════ */
  var activeTab = "practice";

  function switchTab(tab) {
    if (tab !== "templates") tab = "practice";
    activeTab = tab;
    $("#tabPractice").classList.toggle("is-active", tab === "practice");
    $("#tabTemplates").classList.toggle("is-active", tab === "templates");
    if (tab === "practice") $("#tabPractice").setAttribute("aria-current", "page"); else $("#tabPractice").removeAttribute("aria-current");
    if (tab === "templates") $("#tabTemplates").setAttribute("aria-current", "page"); else $("#tabTemplates").removeAttribute("aria-current");
    $("#view-practice").hidden = tab !== "practice";
    $("#view-templates").hidden = tab !== "templates";
    if (tab === "templates") {
      if (S.active && T.phase === "tts") { stopSpeak(); beginPhase("prep"); }
      cancelAutoNext();
      if (S.active && (T.phase === "read" || T.phase === "prep" || T.phase === "answer") && T.running) pauseTimer();
      stopSpeak();
      if (TEST.active) { /* 테스트 중이면 그 상태 유지 */ } else renderTemplatesView();
    }
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function bindEvents() {
    /* 상단 */
    $("#brandLink").addEventListener("click", function (e) {
      e.preventDefault();
      if (S.active) goHome();
      switchTab("practice");
    });
    $("#tabPractice").addEventListener("click", function () { switchTab("practice"); });
    $("#tabTemplates").addEventListener("click", function () { switchTab("templates"); });
    window.addEventListener("hashchange", applyDeepLink);
    $("#themeBtn").addEventListener("click", function () {
      var cur = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      setTheme(cur === "dark" ? "light" : "dark", true);
    });
    $("#settingsBtn").addEventListener("click", openSettings);
    $("#goalSelect").addEventListener("change", function (e) { applyGoal(e.target.value, true); });

    /* 홈 */
    $("#modePhone").addEventListener("click", function () { if (mode !== "phone") applyMode("phone", { adjustDefaults: true, announce: true }); });
    $("#modeSolo").addEventListener("click", function () { if (mode !== "solo") applyMode("solo", { adjustDefaults: true, announce: true }); });
    $("#startMockA").addEventListener("click", function () { startSession("mock", "A"); });
    $("#startMockB").addEventListener("click", function () { startSession("mock", "B"); });
    $("#partGrid").addEventListener("click", function (e) {
      var btn = e.target.closest(".set-item");
      if (btn) startSession("set", btn.dataset.set);
    });

    /* 세션 */
    $("#backHomeBtn").addEventListener("click", goHome);
    $("#prevQBtn").addEventListener("click", function () { if (S.active) goToIndex(S.idx - 1); });
    $("#nextQBtn").addEventListener("click", function () { if (S.active) goToIndex(S.idx + 1); });
    $("#btnPrimary").addEventListener("click", onPrimary);
    $("#btnSkip").addEventListener("click", skipPhase);
    $("#btnRestart").addEventListener("click", function () { if (S.active) goToIndex(S.idx); });
    $("#beepToggle").addEventListener("click", function () {
      settings.beep = !settings.beep; saveSettings();
      $("#beepToggle").setAttribute("aria-checked", settings.beep ? "true" : "false");
      $("#setBeep").setAttribute("aria-checked", settings.beep ? "true" : "false");
      if (settings.beep) beep("start");
      toast(settings.beep ? "알림음 켬" : "알림음 끔");
    });
    $("#autoReadToggle").addEventListener("click", function () {
      settings.autoRead = !settings.autoRead; saveSettings();
      $("#autoReadToggle").setAttribute("aria-checked", settings.autoRead ? "true" : "false");
      $("#setAutoRead").setAttribute("aria-checked", settings.autoRead ? "true" : "false");
      toast(settings.autoRead ? "Part 3·4 질문을 먼저 읽어 줍니다" : "질문 자동 읽기 끔");
    });
    $("#micToggle").addEventListener("click", function () {
      if (rec.active) stopRecording(); else startRecording(false);
    });
    $("#questionCard").addEventListener("click", function (e) {
      var t = e.target.closest('[data-tts="question"]');
      if (!t) return;
      var q = curQ(); if (!q) return;
      if (S.active && T.phase === "tts") { toast("질문을 읽어 주는 중이에요. 끝나면 다시 눌러 주세요."); return; }
      if (TTS.active && TTS.owner === "question") { stopSpeak(); return; }
      speak(q.question, { owner: "question" });
    });
    $("#modelToggle").addEventListener("click", function () {
      T.modelOpen = !T.modelOpen;
      renderModelPanel();
    });
    $$(".model-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        T.modelTab = btn.dataset.model;
        if (!(S.active && T.phase === "tts")) stopSpeak();
        renderModelPanel();
      });
    });
    $("#modelSpeakBtn").addEventListener("click", function () {
      if (S.active && T.phase === "tts") { toast("질문을 읽어 주는 중이에요. 끝나면 눌러 주세요."); return; }
      if (TTS.active && TTS.owner === "model") { stopSpeak(); return; }
      var q = curQ(); if (!q) return;
      if (T.modelTab === "TPL") { toast("IH 또는 AL 모범답안 탭에서 음성을 들을 수 있어요."); return; }
      speak(T.modelTab === "AL" ? q.modelAL : q.modelIH, { owner: "model" });
    });
    $$(".speed-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        settings.voiceRate = String(chip.dataset.rate) === "0.85" ? "0.85" : "1";
        saveSettings();
        $("#voiceRateSelect").value = settings.voiceRate;
        if (!(S.active && T.phase === "tts")) stopSpeak();
        $$(".speed-chip").forEach(function (c) { c.classList.toggle("is-active", Number(c.dataset.rate) === Number(settings.voiceRate)); });
        toast("듣기 속도 " + settings.voiceRate + "x");
      });
    });
    $("#transcriptInput").addEventListener("input", function (e) {
      finalTranscript = e.target.value; interimTranscript = "";
    });
    $("#clearTranscriptBtn").addEventListener("click", function () {
      finalTranscript = ""; interimTranscript = "";
      $("#transcriptInput").value = "";
      var fb = $("#aiFeedback"); fb.hidden = true; fb.textContent = "";
      toast("받아쓰기 내용을 지웠어요");
    });
    $("#copyChatBtn").addEventListener("click", function () {
      var ta = $("#transcriptInput");
      if (!ta.value.trim()) { toast("받아쓰기 내용이 비어 있어요. 답변을 말하거나 입력창에 적어 주세요."); return; }
      copyText(buildChatText()).then(function (ok) {
        toast(ok ? "복사했어요! 피클 채팅에 붙여넣어 주세요." : "복사에 실패했어요. 입력창의 내용을 직접 선택해 복사해 주세요.");
      });
    });
    $("#aiGradeBtn").addEventListener("click", runAiGrade);
    $("#sessionRetryBtn").addEventListener("click", restartSession);
    $("#sessionHomeBtn").addEventListener("click", goHome);

    /* 템플릿 탭 */
    $("#partFilters").addEventListener("click", function (e) {
      var b = e.target.closest("[data-part]"); if (!b) return;
      TPL.part = b.dataset.part;
      $$("#partFilters .filter-chip").forEach(function (c) { c.classList.toggle("is-active", c === b); });
      renderCardGrid();
    });
    $("#statusFilters").addEventListener("click", function (e) {
      var b = e.target.closest("[data-status]"); if (!b) return;
      TPL.status = b.dataset.status;
      $$("#statusFilters .filter-chip").forEach(function (c) { c.classList.toggle("is-active", c === b); });
      renderCardGrid();
    });
    $("#testScopeChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-scope]"); if (!b) return;
      TPL.testScope = b.dataset.scope;
      $$("#testScopeChips .filter-chip").forEach(function (c) { c.classList.toggle("is-active", c === b); });
      updateLauncherHint();
    });
    $("#testModeChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-testmode]"); if (!b) return;
      TPL.testMode = b.dataset.testmode;
      $$("#testModeChips .filter-chip").forEach(function (c) { c.classList.toggle("is-active", c === b); });
      updateLauncherHint();
    });
    $("#startTestBtn").addEventListener("click", function () { startTest(TPL.testScope, TPL.testMode); });
    $("#startTodayTestBtn").addEventListener("click", function () { startTest("today", TPL.testMode); });
    $("#startRecentTestBtn").addEventListener("click", function () { startTest("recent", TPL.testMode); });
    $("#quitTestBtn").addEventListener("click", exitTest);
    $("#shuffleBtn").addEventListener("click", function () {
      TPL.shuffled = !TPL.shuffled;
      if (TPL.shuffled) {
        var arr = ALL_CARDS.map(function (c) { return c.id; });
        for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
        TPL.order = arr;
      } else TPL.order = null;
      renderCardGrid();
      toast(TPL.shuffled ? "카드를 섞었어요" : "원래 순서로 되돌렸어요");
    });
    $("#hideAllBtn").addEventListener("click", function () {
      TPL.revealed = {};
      renderDailySection();
      renderCardGrid();
      toast("모든 카드를 가렸어요");
    });
    var resetArmed = false, resetTimer = null;
    $("#resetProgressBtn").addEventListener("click", function () {
      var btn = $("#resetProgressBtn");
      if (!resetArmed) {
        resetArmed = true; btn.textContent = "정말 초기화할까요? (한 번 더)";
        resetTimer = setTimeout(function () { resetArmed = false; btn.textContent = "진도 초기화"; }, 3500);
        return;
      }
      clearTimeout(resetTimer); resetArmed = false; btn.textContent = "진도 초기화";
      memo = {}; saveMemo();
      renderTemplatesStats(); renderCardGrid(); updateLauncherHint();
      toast("암기 완료·다시 볼 표시를 초기화했어요 (데일리 학습 기록은 유지)");
    });
    $("#emptyResetBtn").addEventListener("click", function () {
      TPL.part = "all"; TPL.status = "all";
      $$("#partFilters .filter-chip").forEach(function (c) { c.classList.toggle("is-active", c.dataset.part === "all"); });
      $$("#statusFilters .filter-chip").forEach(function (c) { c.classList.toggle("is-active", c.dataset.status === "all"); });
      renderCardGrid();
    });
    $("#dailyList").addEventListener("click", function (e) {
      var item = e.target.closest(".daily-item"); if (!item) return;
      var id = item.dataset.id; var c = CARD_BY_ID[id];
      var act = e.target.closest("[data-action]");
      if (act) {
        var action = act.dataset.action;
        if (action === "tts") speak(c.example, { owner: "daily" });
        else if (action === "check") toggleDailyStudied(id);
        return;
      }
      if (TPL.revealed["d:" + id]) delete TPL.revealed["d:" + id]; else TPL.revealed["d:" + id] = true;
      renderDailySection();
    });
    $("#cardGrid").addEventListener("click", function (e) {
      var cardEl = e.target.closest(".flashcard"); if (!cardEl) return;
      var id = cardEl.dataset.id; var c = CARD_BY_ID[id];
      var btn = e.target.closest("[data-action]");
      if (btn) {
        var action = btn.dataset.action;
        if (action === "tts") speak(c.example, { owner: "card" });
        else if (action === "known") toggleMemo(id, "known");
        else if (action === "review") toggleMemo(id, "review");
        return;
      }
      toggleRevealDom(cardEl, id, c);
    });
    $("#cardGrid").addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest("[data-action]")) return;
      var cardEl = e.target.closest(".flashcard"); if (!cardEl) return;
      e.preventDefault();
      toggleRevealDom(cardEl, cardEl.dataset.id, CARD_BY_ID[cardEl.dataset.id]);
    });

    /* 설정 다이얼로그 */
    $("#closeSettingsX").addEventListener("click", closeSettings);
    $("#closeSettingsBtn").addEventListener("click", function () { syncSettingsFromDialog(); closeSettings(); });
    $("#saveSettingsBtn").addEventListener("click", function () { syncSettingsFromDialog(); closeSettings(); toast("설정을 저장했어요"); });
    $("#setBeep").addEventListener("click", function () { toggleSwitch($("#setBeep")); });
    $("#setAutoRead").addEventListener("click", function () { toggleSwitch($("#setAutoRead")); });
    $("#setAutoNext").addEventListener("click", function () { toggleSwitch($("#setAutoNext")); });
    $("#voiceRateSelect").addEventListener("change", syncSettingsFromDialog);
    $("#aiProviderSelect").addEventListener("change", function () { syncAiRows(); syncSettingsFromDialog(); });
    $("#aiKeyInput").addEventListener("input", syncSettingsFromDialog);
    $("#aiModelInput").addEventListener("input", syncSettingsFromDialog);
    $("#settingsDialog").addEventListener("click", function (e) { if (e.target === $("#settingsDialog")) closeSettings(); });
  }

  function init() {
    loadSettingsAndMode();
    loadMemo();
    initTheme();
    loadHistoryAndSeed();
    goal = store.get("ts.goal.v1", "IH");
    if (!GOALS[goal]) goal = "IH";
    if (window.speechSynthesis && typeof window.speechSynthesis.addEventListener === "function") {
      try { window.speechSynthesis.addEventListener("voiceschanged", loadVoices); } catch (e) {}
    }
    loadVoices();
    renderHome();
    renderModeUI();
    applyGoal(goal, false);
    renderTemplatesView();
    bindEvents();
    switchTab("practice");
    applyDeepLink();
  }

  /* 주소 끝 #hash 로 특정 화면을 바로 열기 (미니앱 바로가기에서 사용)
     #templates → 템플릿·구문 암기, #daily → 오늘의 데일리, #mockA / #mockB → 모의고사 시작 */
  function applyDeepLink() {
    var h = String(location.hash || "").replace(/^#\/?/, "").toLowerCase();
    if (!h) return;
    if (h === "templates") {
      switchTab("templates");
    } else if (h === "daily") {
      switchTab("templates");
      var el = $("#dailySection");
      if (el && el.scrollIntoView) { try { el.scrollIntoView(); } catch (e) {} }
    } else if (h === "mocka") {
      switchTab("practice");
      startSession("mock", "A");
    } else if (h === "mockb") {
      switchTab("practice");
      startSession("mock", "B");
    }
  }

  function loadMemo() {
    var m = store.getJSON("ts.memo.v1", null);
    memo = (m && typeof m === "object" && !Array.isArray(m)) ? m : {};
    Object.keys(memo).forEach(function (id) { if (!CARD_BY_ID[id]) delete memo[id]; });
  }

  // 테스트·디버깅용 읽기 전용 API (사이트 동작에는 영향 없음)
  window.TS_DEBUG = {
    cloze: function (id) { return getCloze(CARD_BY_ID[id]); },
    daily: function (d, g) { return dailyIds(d || todayKey(), g || goal); },
    history: function () { return JSON.parse(JSON.stringify(history)); },
    memo: function () { return JSON.parse(JSON.stringify(memo)); },
    state: function () { return { phase: T.phase, running: T.running, remaining: T.remaining, idx: S.idx, goal: goal, mode: mode, settings: JSON.parse(JSON.stringify(settings)) }; }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
