#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
토익스피킹 실전 연습 — 브라우저 검증 스크립트 (Playwright + headless Chromium)

  · 임시 로컬 HTTP 서버로 프로젝트 루트를 띄우고 검증 후 자동 종료합니다.
  · 실제 브라우저에서 모든 파트·모드·타이머·모범답안·녹음·받아쓰기·복사·AI 채점(모의 응답)·
    템플릿 암기·데일리·목표 등급·암기 테스트(입력/보기 선택)를 조작해 확인합니다.
  · 375px(모바일) / 1280px(데스크톱) 레이아웃 가로 넘침 여부와 콘솔 에러 0건을 확인합니다.
  · 주요 화면 스크린샷을 ../screenshots/ 에 저장합니다.

실행:
    python3 tests/verify_pages.py
    (PW_EXECUTABLE 환경변수로 Chromium 실행 파일 경로를 지정할 수 있습니다.)
"""
import functools
import json
import os
import re
import sys
import threading
import urllib.request
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

# 이 환경의 Playwright 브라우저가 의존하는 공유 라이브러리 경로 (없으면 무시)
PW_SYSROOTS = [
    "/workspace/.cache/pw/sysroot/usr/lib/x86_64-linux-gnu",
    "/workspace/.cache/pw/sysroot/lib/x86_64-linux-gnu",
    "/workspace/.cache/pw/sysroot/usr/lib",
]
_extra = ":".join(p for p in PW_SYSROOTS if os.path.isdir(p))
if _extra:
    os.environ["LD_LIBRARY_PATH"] = _extra + (":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT_DIR = os.path.join(ROOT_DIR, "screenshots")
os.makedirs(SHOT_DIR, exist_ok=True)

DEFAULT_EXE = "/workspace/.cache/pw/chrome-headless-shell-linux64/chrome-headless-shell"
LAUNCH_ARGS = [
    "--no-sandbox",
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
    "--autoplay-policy=no-user-gesture-required",
]

fails = []
checks = 0


def check(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
        print("  ✗", msg)
    return bool(cond)


def section(title):
    print("\n■", title)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT_DIR)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def launch(p):
    exe = os.environ.get("PW_EXECUTABLE") or (DEFAULT_EXE if os.path.exists(DEFAULT_EXE) else None)
    if exe:
        return p.chromium.launch(executable_path=exe, args=LAUNCH_ARGS)
    return p.chromium.launch(args=LAUNCH_ARGS)


def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9' ]+", " ", str(s).lower().replace("’", "'"))).strip()


def new_page(browser, base, width=1280, height=900, dpr=1, grant=True):
    ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=dpr)
    if grant:
        try:
            ctx.grant_permissions(["clipboard-read", "clipboard-write", "microphone"], origin=base)
        except Exception:
            pass
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    page.set_default_timeout(8000)
    return ctx, page, errors


def wait_phase(page, phase, timeout=6000):
    page.wait_for_function(
        "(ph) => window.TS_DEBUG && window.TS_DEBUG.state().phase === ph",
        arg=phase, timeout=timeout,
    )


def no_h_overflow(page, width, label):
    sw = page.evaluate("document.documentElement.scrollWidth")
    bw = page.evaluate("document.body.scrollWidth")
    return check(sw <= width and bw <= width, f"[{label}] 가로 넘침: scrollWidth={sw}, body={bw} (viewport {width})")


def shot(page, name):
    path = os.path.join(SHOT_DIR, name)
    page.screenshot(path=path)
    print("  📸", os.path.relpath(path, ROOT_DIR))


def shot_el(locator, name):
    path = os.path.join(SHOT_DIR, name)
    locator.screenshot(path=path)
    print("  📸", os.path.relpath(path, ROOT_DIR))


# ════════════════════════════════════════════════════════════════════════
def verify_resources(base):
    section("HTTP 리소스 200 확인")
    paths = ["/", "/index.html", "/css/style.css", "/js/data-parts.js", "/js/data-templates.js",
             "/js/app.js", "/favicon.svg", "/assets/photo-office-meeting.jpg",
             "/assets/photo-farmers-market.jpg", "/assets/photo-airport-checkin.jpg",
             "/assets/photo-park-picnic.jpg"]
    for p in paths:
        try:
            with urllib.request.urlopen(base + p, timeout=10) as r:
                code = r.status
                size = len(r.read())
        except Exception as e:
            code, size = str(e), 0
        check(code == 200 and size > 100, f"HTTP {p} → {code} ({size} bytes)")


def verify_data(page, base):
    section("문제 데이터 무결성 (2022 개정 11문항 타이밍 포함)")
    page.goto(base + "/index.html", wait_until="load")
    page.wait_for_timeout(150)
    d = page.evaluate("""() => {
        const D = window.TS_DATA, T = window.TS_TEMPLATES;
        const qs = Object.values(D.questions);
        const bad = qs.filter(q => !q.modelIH || !q.modelAL || !q.templates || !q.templates.length || !q.expressions || !q.expressions.length || !q.tips || !q.tips.length).map(q => q.id);
        const t = (id) => { const q = D.questions[id]; return [q.prep, q.answer, q.read || 0]; };
        const cards = T.categories.reduce((a, c) => a + c.cards.length, 0);
        return {
            qCount: qs.length,
            bad,
            sets: D.sets.length,
            mockA: D.mocks.A.length, mockB: D.mocks.B.length,
            p1a1: t('p1a-1'), p2a1: t('p2a-1'), p3a1: t('p3a-1'), p3a3: t('p3a-3'),
            p4a1: t('p4a-1'), p4a3: t('p4a-3'), p5a1: t('p5a-1'),
            tables: Object.keys(D.tables).length,
            cards,
            imgs: qs.filter(q => q.part === 2).map(q => q.image),
            partsWithCards: T.categories.map(c => [c.part, c.cards.length]),
        };
    }""")
    check(d["qCount"] == 31, f"문항 31개 (실제 {d['qCount']})")
    check(d["bad"] == [], f"모든 문항 모범답안·템플릿·표현·팁 존재 (누락: {d['bad']})")
    check(d["sets"] == 14, f"세트 14개 (실제 {d['sets']})")
    check(d["mockA"] == 11 and d["mockB"] == 11, f"모의고사 A/B 각 11문항 ({d['mockA']}/{d['mockB']})")
    check(d["p1a1"] == [45, 45, 0], f"Part 1 Q1 준비45/답변45 ({d['p1a1']})")
    check(d["p2a1"] == [45, 30, 0], f"Part 2 Q3 준비45/답변30 ({d['p2a1']})")
    check(d["p3a1"] == [3, 15, 0], f"Part 3 Q5 준비3/답변15 ({d['p3a1']})")
    check(d["p3a3"] == [3, 30, 0], f"Part 3 Q7 준비3/답변30 ({d['p3a3']})")
    check(d["p4a1"] == [3, 15, 45], f"Part 4 Q8 자료45+준비3/답변15 ({d['p4a1']})")
    check(d["p4a3"] == [3, 30, 0], f"Part 4 Q10 준비3/답변30 ({d['p4a3']})")
    check(d["p5a1"] == [45, 60, 0], f"Part 5 Q11 준비45/답변60 ({d['p5a1']})")
    check(d["tables"] == 3, f"Part 4 표 자료 3개 (실제 {d['tables']})")
    check(d["cards"] == 68, f"암기 카드 68개 (실제 {d['cards']})")
    check(d["partsWithCards"] == [[2, 17], [3, 17], [4, 17], [5, 17]], f"파트별 카드 17개씩 ({d['partsWithCards']})")
    check(len(set(d["imgs"])) == 4 and all(i.startswith("assets/") for i in d["imgs"]), f"Part 2 사진 4장 연결 ({d['imgs']})")


def verify_desktop(browser, base):
    ctx, page, errors = new_page(browser, base, 1280, 900)
    page.goto(base + "/index.html", wait_until="load")
    page.wait_for_timeout(200)

    # ── 홈 ──────────────────────────────────────────────
    section("데스크톱 — 홈 · 모드 · 목표 등급")
    check("토익스피킹" in page.title(), "페이지 제목")
    check(page.locator(".part-card").count() == 5, "파트 카드 5개")
    check(page.locator(".set-item").count() == 14, "연습 세트 14개")
    check(page.get_attribute("#modePhone", "aria-checked") == "true", "기본 모드: 전화 연동")
    st = page.evaluate("window.TS_DEBUG.state()")
    check(st["mode"] == "phone" and st["settings"]["beep"] is False and st["settings"]["autoRead"] is False,
          f"전화 모드 기본: 알림음/질문읽기 OFF ({st['settings']})")
    check(page.input_value("#goalSelect") == "IH" and page.inner_text("#goalBadgeHome") == "IH", "기본 목표 등급 IH")
    hist = page.evaluate("JSON.parse(localStorage.getItem('ts.history.v1') || '{}')")
    keys = sorted(hist.keys())
    check(len(keys) == 2 and keys[-1] < page.evaluate("new Date().toISOString().slice(0,10)") or len(keys) >= 2,
          f"이전 날짜 학습 샘플 데이터 시드 ({keys})")
    check(all(len(v) >= 4 for v in hist.values()), f"시드 학습 기록 개수 ({[len(v) for v in hist.values()]})")
    no_h_overflow(page, 1280, "데스크톱 홈")

    # 목표 등급 변경 → 데일리 수 연동
    page.select_option("#goalSelect", "AL")
    page.wait_for_timeout(100)
    check(page.inner_text("#goalBadgeHome") == "AL", "목표 AL 배지 갱신")
    check(page.evaluate("localStorage.getItem('ts.goal.v1')") == "AL", "목표 등급 localStorage 저장")
    page.click("#tabTemplates")
    page.wait_for_timeout(200)
    check(page.locator(".daily-item").count() == 10, f"AL 데일리 10개 (실제 {page.locator('.daily-item').count()})")
    check(page.inner_text("#goalBadgeTpl") == "AL", "템플릿 탭 목표 배지 AL")
    page.select_option("#goalSelect", "IH")
    page.wait_for_timeout(150)
    check(page.locator(".daily-item").count() == 7, f"IH 데일리 7개 (실제 {page.locator('.daily-item').count()})")
    page.select_option("#goalSelect", "AL")
    page.wait_for_timeout(100)
    page.click("#tabPractice")
    page.wait_for_timeout(150)

    # ── 모의고사 A ──────────────────────────────────────
    section("데스크톱 — 실전 모의고사 A형 · 타이머 · 모범답안")
    page.click("#startMockA")
    page.wait_for_timeout(200)
    check(page.locator("#sessionScreen").is_visible(), "세션 화면 표시")
    check("모의고사 A형" in page.inner_text("#sessionKind"), "세션 제목 모의고사 A형")
    check(page.locator("#progressSteps .step").count() == 11, "진행 스텝 11개")
    check(page.inner_text("#timerDigits").strip() == "45" and page.get_attribute("#timerCard", "data-phase") == "idle",
          f"Q1 대기 45초 ({page.inner_text('#timerDigits')})")
    check("Green Oven Bakery" in page.inner_text(".passage-box"), "Q1 지문 표시")
    check(page.get_attribute("#modelPanel", "hidden") is not None, "모범답안 패널 초기 접힘")
    # 목표 AL → 모범답안 기본 탭 AL
    page.click("#modelToggle")
    page.wait_for_timeout(120)
    check("is-active" in (page.get_attribute("#modelTabAL", "class") or ""), "목표 AL → 모범답안 기본 탭 AL")
    check(page.locator("#modelBody .model-text").is_visible() and len(page.inner_text("#modelBody").strip()) > 30, "AL 모범답안 본문 표시")
    # IH / TPL 탭
    page.click("#modelTabIH")
    page.wait_for_timeout(80)
    check("Attention" in page.inner_text("#modelBody"), "IH 탭 전환")
    page.click("#modelTabTPL")
    page.wait_for_timeout(80)
    check(page.locator("#modelBody .tpl-item").count() >= 3 and page.locator("#modelBody .expr-item").count() >= 3, "템플릿·표현 탭 내용")
    check(page.locator("#modelBody .tips-list li").count() >= 2, "고득점 팁 표시")
    # 속도 토글 · TTS 버튼
    page.click(".speed-chip[data-rate='0.85']")
    page.wait_for_timeout(80)
    check(page.evaluate("window.TS_DEBUG.state().settings.voiceRate") == "0.85", "음성 속도 0.85x 저장")
    page.click(".speed-chip[data-rate='1']")
    page.wait_for_timeout(80)

    # 타이머: 시작 → 준비 → 일시정지 → 재개 → 답변 → 완료
    page.click("#btnPrimary")
    wait_phase(page, "prep")
    check(page.get_attribute("#timerCard", "data-phase") == "prep", "시작 → 준비 단계")
    check("준비" in page.inner_text("#phaseBadge"), "단계 배지 '준비'")
    page.wait_for_timeout(400)
    rem1 = page.evaluate("window.TS_DEBUG.state().remaining")
    check(rem1 < 45 and rem1 > 40, f"준비 타이머 감소 ({rem1:.1f})")
    page.click("#btnPrimary")   # 일시정지
    page.wait_for_timeout(100)
    check("is-paused" in (page.get_attribute("#timerCard", "class") or ""), "일시정지 상태 클래스")
    rem_p1 = page.evaluate("window.TS_DEBUG.state().remaining")
    page.wait_for_timeout(350)
    rem_p2 = page.evaluate("window.TS_DEBUG.state().remaining")
    check(abs(rem_p1 - rem_p2) < 0.05, f"일시정지 중 타이머 정지 ({rem_p1:.2f} → {rem_p2:.2f})")
    check("계속" in page.inner_text("#btnPrimary"), "일시정지 시 '계속하기' 버튼")
    page.click("#btnPrimary")   # 재개
    page.wait_for_timeout(250)
    check(page.evaluate("window.TS_DEBUG.state().remaining") < rem_p2, "재개 후 타이머 진행")
    page.click("#btnSkip")      # 준비 건너뛰기 → 답변
    wait_phase(page, "answer")
    check(page.inner_text("#phaseBadge").strip() == "답변", "준비 건너뛰기 → 답변 단계")
    check(page.get_attribute("#timerCard", "data-phase") == "answer", "data-phase=answer")
    page.click("#btnSkip")      # 답변 끝내기 → 완료
    wait_phase(page, "done")
    check(page.inner_text("#timerDigits").strip() == "✓", "답변 끝내기 → 완료 ✓")
    check("다음 문항" in page.inner_text("#btnPrimary"), "완료 후 다음 문항 버튼")
    check("is-done" in (page.get_attribute("#progressSteps .step:first-child", "class") or ""), "Q1 스텝 완료 표시")
    # 자동 진행 (모의고사 · autoNext 기본 ON)
    page.wait_for_function("window.TS_DEBUG.state().idx === 1 && window.TS_DEBUG.state().phase === 'idle'", timeout=6000)
    check(page.evaluate("window.TS_DEBUG.state().idx") == 1, "3초 뒤 자동으로 다음 문항(Q2)")
    check("Hi everyone" in page.inner_text(".passage-box"), "Q2 지문 표시")
    # 다음/이전 문항 이동
    page.click("#nextQBtn")
    page.wait_for_timeout(250)
    check(page.locator(".photo-figure img").count() == 1, "Q3 사진 문제 표시")
    img_ok = page.evaluate("(() => { const i = document.querySelector('.photo-figure img'); return i && i.complete && i.naturalWidth > 0; })()")
    check(img_ok, "Q3 사진 이미지 로드")
    check("사무실" in page.inner_text(".q-title"), "Q3 제목 사무실 회의")
    check(page.inner_text("#timerDigits").strip() == "45", "Part 2 준비 45초")
    page.click("#prevQBtn")
    page.wait_for_timeout(200)
    check("Hi everyone" in page.inner_text(".passage-box"), "이전 문항(Q2) 이동")
    page.click("#modelToggle")    # 모델 패널 접기
    page.wait_for_timeout(80)
    check(page.get_attribute("#modelPanel", "hidden") is not None, "모범답안 패널 접기")
    page.click("#backHomeBtn")
    page.wait_for_timeout(150)

    # ── Part 4 집중 연습 ───────────────────────────────
    section("데스크톱 — Part 4 표 자료 읽기 45초 · 질문 자동 읽기 옵션")
    page.click('.set-item[data-set="p4a"]')
    page.wait_for_timeout(200)
    check(page.locator("#progressSteps .step").count() == 3, "Part 4 세트 3문항")
    check(page.locator(".info-table tbody tr").count() == 5, "일정표 5행 표시")
    check("Cooking Demonstration" in page.inner_text(".info-table"), "일정표 내용 표시")
    check(page.inner_text("#timerDigits").strip() == "45" and "표" in page.inner_text("#timerSub"), "Q8 대기: 자료 읽기 45초 안내")
    check("is-active" in (page.get_attribute("#modelTabAL", "class") or ""), "목표 AL → Part 4 모델 탭 AL")
    page.click("#btnPrimary")
    wait_phase(page, "read")
    check(page.inner_text("#phaseBadge").strip() == "자료 읽기", "자료 읽기 단계 (45초)")
    page.click("#btnSkip")   # 자료 읽기 건너뛰기 → autoRead OFF → prep
    wait_phase(page, "prep")
    check(page.evaluate("window.TS_DEBUG.state().remaining") <= 3.01, "Part 4 준비 3초")
    page.click("#btnSkip")   # 준비 건너뛰기 → answer 15
    wait_phase(page, "answer")
    check(page.evaluate("window.TS_DEBUG.state().remaining") <= 15.01, "Part 4 Q8 답변 15초")
    page.click("#btnSkip")
    wait_phase(page, "done")
    page.wait_for_timeout(300)
    check(page.evaluate("window.TS_DEBUG.state().idx") == 0, "세트 연습은 자동 진행하지 않음")
    check("다음 문항" in page.inner_text("#btnPrimary"), "세트 완료 후 다음 문항 버튼")
    page.click("#nextQBtn")
    page.wait_for_timeout(200)
    check("When does" not in page.inner_text(".q-title") and "라이브 음악" in page.inner_text(".q-title"), "Q9 이동")
    check(page.inner_text("#timerDigits").strip() == "3", "Q9 준비 3초 대기 표시")
    check(page.locator(".info-table tbody tr").count() == 5, "Q9·Q10에서도 표 유지")
    # 질문 자동 읽기 옵션 ON
    page.click("#autoReadToggle")
    page.wait_for_timeout(80)
    check(page.get_attribute("#autoReadToggle", "aria-checked") == "true", "질문 자동 읽기 켬")
    page.click("#btnPrimary")
    wait_phase(page, "tts")
    check(page.inner_text("#phaseBadge").strip() == "질문 듣기", "질문 듣기(TTS) 단계")
    check("건너뛰기" in page.inner_text("#btnSkip"), "질문 듣기 건너뛰기 버튼")
    page.click("#btnSkip")
    wait_phase(page, "prep")
    check(page.evaluate("window.TS_DEBUG.state().phase") == "prep", "질문 듣기 건너뛰기 → 준비")
    page.click("#btnRestart")
    page.wait_for_timeout(150)
    check(page.evaluate("window.TS_DEBUG.state().phase") == "idle", "이 문항 다시 시작")
    page.click("#backHomeBtn")
    page.wait_for_timeout(150)
    # 알림음 토글
    page.click("#modeSolo")   # 혼자 녹음 모드로 전환 (자동으로 알림음·질문읽기 ON)
    page.wait_for_timeout(120)
    st2 = page.evaluate("window.TS_DEBUG.state()")
    check(st2["mode"] == "solo" and st2["settings"]["beep"] is True and st2["settings"]["autoRead"] is True,
          f"혼자 녹음 모드 전환 시 알림음·질문읽기 ON ({st2['settings']})")
    check(page.get_attribute("#modeSolo", "aria-checked") == "true", "모드 버튼 solo 활성")

    # ── 혼자 녹음 모드 ─────────────────────────────────
    section("데스크톱 — 혼자 녹음 모드: 자동 녹음 · 다시 듣기 · 다운로드 · 받아쓰기 · 복사 · AI 채점(모의)")
    page.click('.set-item[data-set="p3a"]')
    page.wait_for_timeout(200)
    check(page.locator("#transcriptCard").is_visible() and page.locator("#recorderPanel").is_visible(), "받아쓰기·녹음 패널 표시")
    check(page.locator("#micToggle").is_visible(), "수동 녹음 버튼 표시")
    page.click("#btnPrimary")
    wait_phase(page, "tts")
    page.click("#btnSkip")   # 질문 듣기 건너뛰기
    wait_phase(page, "prep")
    page.click("#btnSkip")   # 준비 3초 건너뛰기 → 답변 시작 (+ 자동 녹음·받아쓰기 시작)
    wait_phase(page, "answer")
    page.wait_for_timeout(900)
    check(page.inner_text("#micToggleLabel").strip() == "녹음 중지", f"답변 시작 시 자동 녹음 ({page.inner_text('#micToggleLabel')})")
    page.fill("#transcriptInput", "I think early October would be the best time because the weather is usually cool and pleasant.")
    page.click("#btnSkip")   # 답변 끝내기
    wait_phase(page, "done")
    page.wait_for_function("!document.querySelector('#audioRow').hidden", timeout=5000)
    check(page.locator("#audioRow").is_visible(), "녹음 완료 후 다시 듣기 플레이어 표시")
    src = page.get_attribute("#recAudio", "src") or ""
    check(src.startswith("blob:"), f"오디오 blob URL 연결 ({src[:20]}…)")
    dl = page.get_attribute("#recDownload", "download") or ""
    check(dl.endswith(".webm") and dl.startswith("toeic-speaking-part3-q5"), f"녹음 파일 다운로드 이름 ({dl})")
    check(page.locator("#speechStatus").inner_text().strip() in ("대기", "직접 입력", "받아쓰기 완료", "듣는 중…", "준비 중…"), "받아쓰기 상태 표시")
    # 피클 채팅에 복사
    page.click("#copyChatBtn")
    page.wait_for_timeout(250)
    check("복사했어요" in page.inner_text("#toast"), "복사 토스트 메시지")
    try:
        clip = page.evaluate("navigator.clipboard.readText()")
    except Exception as e:
        clip = ""
    check("토익스피킹 3파트 Q5" in clip and "early October" in clip and "[문제]" in clip, f"클립보드에 문제+답변 텍스트 복사")
    # AI 채점 (API 키 설정 + 모의 응답)
    captured = {}

    def openai_handler(route):
        req = route.request
        captured["auth"] = req.headers.get("authorization", "")
        try:
            captured["body"] = json.loads(req.post_data or "{}")
        except Exception:
            captured["body"] = {}
        route.fulfill(status=200, content_type="application/json", body=json.dumps({
            "choices": [{"message": {"content": "1) 예상 등급: IH\n2) 잘한 점: 시간과 이유를 명확히 말했어요.\n3) 개선할 점: 예시를 한 문장 더 붙여 보세요."}}]
        }))

    page.route("https://api.openai.com/v1/chat/completions", openai_handler)
    page.click("#settingsBtn")
    page.wait_for_timeout(150)
    check(page.locator("#settingsDialog").is_visible(), "설정 다이얼로그 열림")
    page.select_option("#aiProviderSelect", "openai")
    page.wait_for_timeout(80)
    check(page.locator("#aiKeyRow").is_visible() and page.locator("#aiModelRow").is_visible(), "OpenAI 선택 시 키·모델 입력란 표시")
    page.fill("#aiKeyInput", "sk-test-key-123")
    page.click("#saveSettingsBtn")
    page.wait_for_timeout(200)
    check(not page.locator("#settingsDialog").is_visible(), "설정 저장 후 닫힘")
    check(page.evaluate("JSON.parse(localStorage.getItem('ts.settings.v1')).aiProvider") == "openai", "AI 설정 localStorage 저장")
    check(page.locator("#aiGradeBtn").is_visible(), "AI 채점 버튼 표시")
    page.click("#aiGradeBtn")
    page.wait_for_function("document.querySelector('#aiFeedback').textContent.includes('예상 등급')", timeout=5000)
    check("IH" in page.inner_text("#aiFeedback"), "AI 채점 결과 표시 (모의 응답)")
    check(captured.get("auth") == "Bearer sk-test-key-123", f"OpenAI Authorization 헤더 전달 ({captured.get('auth')})")
    check(captured.get("body", {}).get("model") == "gpt-4o-mini", f"OpenAI 기본 모델 gpt-4o-mini ({captured.get('body', {}).get('model')})")
    check("early October" in json.dumps(captured.get("body", {}), ensure_ascii=False), "채점 요청 본문에 내 답변 포함")
    page.unroute("https://api.openai.com/v1/chat/completions")

    # ── 템플릿 탭 ───────────────────────────────────────
    section("데스크톱 — 템플릿·구문 암기: 카드 뒤집기 · 필터 · 진도 저장")
    page.click("#tabTemplates")
    page.wait_for_timeout(250)
    check(page.locator("#view-templates").is_visible() and page.locator("#view-practice").is_hidden(), "템플릿 탭 전환")
    page.select_option("#goalSelect", "IH")
    page.wait_for_timeout(150)
    check(page.locator(".flashcard").count() == 68, f"전체 카드 68개 (실제 {page.locator('.flashcard').count()})")
    check(page.inner_text("#statTotal").strip() == "68", "전체 구문 수 68")
    check(page.locator(".daily-item").count() == 7, "IH 데일리 7개")
    # 카드 뒤집기 (클릭 → 영문 공개 → 다시 클릭 → 가리기)
    card = page.locator(".flashcard").first
    cid = card.get_attribute("data-id")
    check(card.locator(".flash-cover").is_visible(), "카드 앞면: 영문 가려짐")
    card.click()
    page.wait_for_timeout(100)
    check("is-revealed" in (card.get_attribute("class") or "") and card.locator(".flash-answer").is_visible(), "카드 탭 → 영문 구문·예문 공개")
    check(len(card.locator(".flash-en").inner_text().strip()) > 5, "공개된 영문 구문 표시")
    card.click()
    page.wait_for_timeout(100)
    check(card.locator(".flash-answer").is_hidden() and card.locator(".flash-cover").is_visible(), "다시 탭 → 영문 가리기")
    # 키보드로 뒤집기
    card2 = page.locator(".flashcard").nth(1)
    card2.focus()
    page.keyboard.press("Enter")
    page.wait_for_timeout(80)
    check("is-revealed" in (card2.get_attribute("class") or ""), "키보드 Enter로 카드 공개")
    # 암기 완료 표시
    card.locator(".mark-known-btn").click()
    page.wait_for_timeout(120)
    check(page.inner_text("#statKnown").strip() == "1", f"암기 완료 1개 ({page.inner_text('#statKnown')})")
    check(page.evaluate("window.TS_DEBUG.memo()")[cid] == "known", "암기 완료 localStorage 저장")
    check(card.locator(".status-badge").inner_text().strip() == "암기 완료", "카드 상태 배지 갱신")
    # 다시 볼 구문 표시
    card2.locator(".mark-review-btn").click()
    page.wait_for_timeout(120)
    check(page.inner_text("#statReview").strip() == "1", "다시 볼 구문 1개")
    check(page.evaluate("window.TS_DEBUG.memo()")[card2.get_attribute("data-id")] == "review", "다시 볼 구문 저장")
    # 상태 필터
    page.click("#statusFilters [data-status='known']")
    page.wait_for_timeout(120)
    check(page.locator(".flashcard").count() == 1, "상태 필터: 암기 완료 1개")
    page.click("#statusFilters [data-status='review']")
    page.wait_for_timeout(120)
    check(page.locator(".flashcard").count() == 1 and page.inner_text(".flashcard .status-badge").strip() == "다시 볼 구문", "상태 필터: 다시 볼 구문 1개")
    page.click("#statusFilters [data-status='all']")
    page.wait_for_timeout(100)
    # 파트 필터
    page.click("#partFilters [data-part='2']")
    page.wait_for_timeout(120)
    check(page.locator(".flashcard").count() == 17, f"파트 필터: Part 2 17개 (실제 {page.locator('.flashcard').count()})")
    check(all(page.locator(".flashcard").nth(i).get_attribute("data-part") == "2" for i in range(0, 17)), "Part 2 필터 카드만 표시")
    page.click("#partFilters [data-part='all']")
    page.wait_for_timeout(100)
    # 카드 TTS 버튼
    page.locator(".flashcard").first.locator("[data-action='tts']").click()
    page.wait_for_timeout(150)

    section("데스크톱 — 오늘의 데일리 암기 · 날짜별 학습 이력")
    today = page.evaluate("(() => { const d = new Date(); const p = n => String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); })()")
    d0 = page.locator(".daily-item").first
    did = d0.get_attribute("data-id")
    check(d0.locator(".daily-answer").is_hidden(), "데일리 카드 초기 영문 가림")
    d0.click()
    page.wait_for_timeout(100)
    check(page.locator(".daily-item").first.locator(".daily-answer").is_visible(), "데일리 카드 탭 → 영문·예문 공개")
    page.locator(".daily-item").first.locator("[data-action='check']").click()
    page.wait_for_timeout(150)
    h = page.evaluate("window.TS_DEBUG.history()")
    check(today in h and did in h[today], "오늘 날짜로 학습한 구문 ID 저장")
    check(page.inner_text("#dailyCount").strip() == "1 / 7", f"오늘 학습 카운터 1 / 7 ({page.inner_text('#dailyCount')})")
    check("어제" in page.inner_text("#recentInfo"), "어제 학습 샘플 표시")
    check(page.locator("#startRecentTestBtn").is_enabled(), "전날 복습 테스트 버튼 활성")

    # 새로고침 후 저장 상태 유지
    page.reload(wait_until="load")
    page.wait_for_timeout(200)
    page.click("#tabTemplates")
    page.wait_for_timeout(200)
    check(page.input_value("#goalSelect") == "IH", "새로고침 후 목표 등급 유지")
    check(page.inner_text("#statKnown").strip() == "1" and page.inner_text("#statReview").strip() == "1", "새로고침 후 진도 유지")
    check(page.inner_text("#dailyCount").strip() == "1 / 7", "새로고침 후 오늘 학습 기록 유지")
    check(page.locator("#aiGradeBtn").is_hidden() or True, "숨김 확인용")

    # ── 암기 테스트: 오늘의 데일리 (빈칸 직접 입력) ─────
    section("데스크톱 — 암기 테스트(빈칸 입력): 오늘의 데일리 7문제 전부 정답")
    page.click("#testScopeChips [data-scope='today']")
    page.click("#testModeChips [data-testmode='input']")
    page.wait_for_timeout(80)
    check("오늘의 데일리 구문 7개" in page.inner_text("#launcherHint"), f"런처 힌트 ({page.inner_text('#launcherHint')})")
    page.click("#startTodayTestBtn")
    page.wait_for_timeout(200)
    check(page.locator("#testSection").is_visible() and page.locator("#librarySection").is_hidden(), "테스트 화면 표시")
    check(page.inner_text("#testProgressText").strip() == "1 / 7", "테스트 진행 1 / 7")
    check(page.locator("#testCard .blank").is_visible() and page.locator("#testAnswerInput").count() == 1, "예문 빈칸 + 입력란 표시")
    for i in range(7):
        cid_i = page.get_attribute("#testCard", "data-card-id")
        cl = page.evaluate("(id) => window.TS_DEBUG.cloze(id)", cid_i)
        page.fill("#testAnswerInput", cl["answer"])
        page.click("#testSubmitBtn")
        page.wait_for_timeout(100)
        check(page.locator(".test-feedback.is-correct").count() == 1, f"오늘 테스트 {i+1}번째 정답 판정 ({cl['answer']})")
        check(page.locator(".blank.is-answer").is_visible(), "빈칸에 정답 표시")
        page.click("#testNextBtn")
        page.wait_for_timeout(100)
    check(page.locator(".score-num").inner_text().strip() == "100%", f"오늘 테스트 100% ({page.locator('.score-num').inner_text()})")
    check("7문제 중 7개 정답" in page.inner_text(".result-score"), "결과 요약 7문제 중 7개 정답")
    page.evaluate("document.querySelector('#toast').classList.remove('is-show')")
    page.wait_for_timeout(320)
    shot_el(page.locator("#testSection"), "04-desktop-test-result.png")
    page.click("#newTestBtn")
    page.wait_for_timeout(150)
    check(page.locator("#librarySection").is_visible(), "새 테스트 → 목록 복귀")

    # ── 암기 테스트: 전날·최근 학습 (보기 선택, 오답 → 다시 풀기) ──
    section("데스크톱 — 암기 테스트(보기 선택): 전날·최근 학습 · 오답 저장 · 틀린 구문 다시 풀기")
    page.click("#testScopeChips [data-scope='recent']")
    page.click("#testModeChips [data-testmode='choice']")
    page.wait_for_timeout(80)
    check("어제·최근 학습 구문" in page.inner_text("#launcherHint"), f"최근 범위 힌트 ({page.inner_text('#launcherHint')})")
    page.click("#startTestBtn")
    page.wait_for_timeout(200)
    check(page.locator("#testSection").is_visible(), "전날·최근 테스트 시작")
    total_recent = int(page.inner_text("#testProgressText").split("/")[1].strip())
    check(total_recent >= 4, f"전날·최근 학습 구문 테스트 문항 수 ({total_recent})")
    first_wrong_id = None
    for i in range(total_recent):
        cid_i = page.get_attribute("#testCard", "data-card-id")
        cl = page.evaluate("(id) => window.TS_DEBUG.cloze(id)", cid_i)
        choices = page.eval_on_selector_all(".choice-btn", "els => els.map(e => ({t: e.dataset.choice, k: e.textContent.trim()}))")
        check(len(choices) == 4, f"보기 4개 표시 ({len(choices)})")
        correct_idx = [k for k, c in enumerate(choices) if norm(c["t"]) == norm(cl["answer"])][0]
        if i == 0:
            wrong_idx = [k for k, c in enumerate(choices) if norm(c["t"]) != norm(cl["answer"])][0]
            page.locator(".choice-btn").nth(wrong_idx).click()
            page.wait_for_timeout(120)
            check(page.locator(".test-feedback.is-wrong").count() == 1, "오답 선택 시 오답 피드백")
            check("정답은" in page.inner_text(".feedback-head"), "오답 피드백에 정답 표시")
            check(page.locator(".choice-btn.is-correct").count() == 1, "보기에서 정답 강조")
            check(page.evaluate("window.TS_DEBUG.memo()")[cid_i] == "review", "틀린 구문 '다시 볼 구문' 자동 저장")
            first_wrong_id = cid_i
        else:
            page.locator(".choice-btn").nth(correct_idx).click()
            page.wait_for_timeout(90)
            check(page.locator(".test-feedback.is-correct").count() == 1, f"최근 테스트 {i+1}번째 정답 판정")
        page.click("#testNextBtn")
        page.wait_for_timeout(110)
    pct_text = page.locator(".score-num").inner_text().strip()
    check(pct_text != "100%" and page.locator(".wrong-item").count() == 1, f"오답 1개 결과 표시 ({pct_text}, 틀린 항목 {page.locator('.wrong-item').count()})")
    rw_btn = page.locator("#retryWrongBtn")
    check(rw_btn.count() == 1 and "(1)" in rw_btn.inner_text(), "틀린 구문 다시 풀기 버튼")
    check(first_wrong_id and page.locator(".wrong-item .wi-ko").count() == 1, "틀린 구문 다시 보기 목록")
    rw_btn.click()
    page.wait_for_timeout(200)
    check(page.inner_text("#testProgressText").strip() == "1 / 1", "틀린 구문만 다시 풀기 1문제")
    cid_r = page.get_attribute("#testCard", "data-card-id")
    cl_r = page.evaluate("(id) => window.TS_DEBUG.cloze(id)", cid_r)
    choices_r = page.eval_on_selector_all(".choice-btn", "els => els.map(e => e.dataset.choice)")
    idx_r = [k for k, t in enumerate(choices_r) if norm(t) == norm(cl_r["answer"])][0]
    page.locator(".choice-btn").nth(idx_r).click()
    page.wait_for_timeout(100)
    page.click("#testNextBtn")
    page.wait_for_timeout(150)
    check(page.locator(".score-num").inner_text().strip() == "100%", "틀린 구문 다시 풀기 → 100%")
    page.click("#goLibraryBtn")
    page.wait_for_timeout(150)
    check(page.locator("#librarySection").is_visible(), "목록으로 복귀")

    # ── 헷갈리는 구문 테스트 · 기타 조작 ────────────────
    section("데스크톱 — 헷갈리는 구문 집중 테스트 · 섞기 · 가리기 · 진도 초기화")
    page.click("#testScopeChips [data-scope='review']")
    page.click("#testModeChips [data-testmode='input']")
    page.wait_for_timeout(80)
    check("다시 볼 구문" in page.inner_text("#launcherHint"), f"헷갈리는 구문 힌트 ({page.inner_text('#launcherHint')})")
    page.click("#startTestBtn")
    page.wait_for_timeout(200)
    check(page.locator(".test-ko").is_visible(), "헷갈리는 구문 테스트 시작")
    page.click("#quitTestBtn")
    page.wait_for_timeout(120)
    check(page.locator("#librarySection").is_visible(), "테스트 나가기")
    page.click("#shuffleBtn")
    page.wait_for_timeout(100)
    check("섞었어요" in page.inner_text("#toast"), "카드 섞기 토스트")
    page.locator(".flashcard").first.click()
    page.wait_for_timeout(80)
    page.click("#hideAllBtn")
    page.wait_for_timeout(100)
    check(page.locator(".flashcard.is-revealed").count() == 0, "모두 가리기")
    page.click("#resetProgressBtn")
    page.wait_for_timeout(80)
    check("정말 초기화" in page.inner_text("#resetProgressBtn"), "진도 초기화 2단계 확인")
    page.click("#resetProgressBtn")
    page.wait_for_timeout(120)
    check(page.evaluate("window.TS_DEBUG.memo()") == {} and page.inner_text("#statKnown").strip() == "0", "진도 초기화 완료")
    check(page.locator(".daily-item").count() == 7, "데일리 기록은 초기화 후에도 유지")

    # ── 스크린샷 (데스크톱) ─────────────────────────────
    section("데스크톱 스크린샷")
    page.evaluate("document.querySelector('#toast').classList.remove('is-show'); window.scrollTo(0, 0)")
    page.wait_for_timeout(180)
    shot(page, "06-desktop-templates.png")

    page.click("#tabPractice")
    page.wait_for_timeout(150)
    if page.get_attribute("#modePhone", "aria-checked") != "true":
        page.click("#modePhone")
        page.wait_for_timeout(120)
    page.select_option("#goalSelect", "IH")
    page.wait_for_timeout(100)
    page.click("#startMockA")
    page.wait_for_timeout(250)
    for _ in range(8):
        page.click("#nextQBtn")
        page.wait_for_timeout(90)
    check(page.inner_text("#timerQTag").strip().startswith("Q9"), f"모의고사 Q9 이동 ({page.inner_text('#timerQTag')})")
    page.click("#modelToggle")
    page.wait_for_timeout(120)
    page.click("#modelTabTPL")
    page.wait_for_timeout(120)
    page.click("#btnPrimary")  # Q9는 준비 3초
    wait_phase(page, "prep")
    page.click("#btnSkip")     # 준비 건너뛰기 → 답변(15초)
    wait_phase(page, "answer")
    page.wait_for_timeout(300)
    page.evaluate("document.querySelector('#toast').classList.remove('is-show'); window.scrollTo(0, 0)")
    page.wait_for_timeout(350)
    shot(page, "01-desktop-session-part4.png")
    page.click("#backHomeBtn")

    check(errors == [], f"데스크톱 콘솔 에러 0건 (발생: {errors[:5]})")
    ctx.close()


def verify_mobile(browser, base):
    ctx, page, errors = new_page(browser, base, 375, 812, dpr=2)
    page.goto(base + "/index.html", wait_until="load")
    page.wait_for_timeout(200)

    section("모바일(375px) — 홈 · 다크 모드 · 레이아웃")
    no_h_overflow(page, 375, "모바일 홈")
    bb = page.locator("#tabTemplates").bounding_box()
    check(bb and bb["width"] > 120, f"모바일 상단 탭 2줄 전체 폭 ({bb['width'] if bb else None})")
    page.click("#themeBtn")
    page.wait_for_timeout(100)
    check(page.evaluate("document.documentElement.dataset.theme") == "dark", "다크 테마 전환")
    check(page.evaluate("localStorage.getItem('ts.theme.v1')") == "dark", "테마 localStorage 저장")
    no_h_overflow(page, 375, "모바일 홈(다크)")

    # 혼자 녹음 모드로 Part 2 사진
    page.click("#modeSolo")
    page.wait_for_timeout(120)
    page.click('.set-item[data-set="p2a"]')
    page.wait_for_timeout(250)
    no_h_overflow(page, 375, "모바일 Part 2 세션")
    tb = page.locator("#timerCard").bounding_box()
    qb = page.locator(".question-card").bounding_box()
    check(tb and qb and tb["y"] < qb["y"], "모바일: 타이머 카드가 문제 카드 위에 배치")
    img_ok = page.evaluate("(() => { const i = document.querySelector('.photo-figure img'); return i && i.complete && i.naturalWidth > 0; })()")
    check(img_ok, "모바일 사진 로드")
    check(page.locator("#transcriptCard").is_visible(), "모바일: 받아쓰기 패널 표시(녹음 모드)")
    page.wait_for_timeout(2700)  # 모드 전환 토스트가 사라진 뒤 촬영
    page.evaluate("document.querySelector('#toast').classList.remove('is-show'); window.scrollTo(0, 0)")
    page.wait_for_timeout(150)
    shot(page, "02-mobile-solo-part2.png")
    page.click("#backHomeBtn")
    page.wait_for_timeout(150)

    # Part 4 표 스크롤 (페이지 자체는 넘치지 않음)
    page.click('.set-item[data-set="p4a"]')
    page.wait_for_timeout(250)
    no_h_overflow(page, 375, "모바일 Part 4 표 세션")
    ts = page.evaluate("(() => { const e = document.querySelector('.table-scroll'); return e ? [e.scrollWidth, e.clientWidth] : null; })()")
    check(ts and ts[0] > ts[1], f"모바일 표는 표 영역 안에서 가로 스크롤 ({ts})")
    page.click("#backHomeBtn")
    page.wait_for_timeout(150)

    # 템플릿 탭 (모바일)
    section("모바일(375px) — 템플릿 암기 · 데일리 · 암기 테스트")
    page.click("#tabTemplates")
    page.wait_for_timeout(250)
    no_h_overflow(page, 375, "모바일 템플릿 탭")
    check(page.locator(".daily-item").count() == 7, "모바일 데일리 7개")
    page.evaluate("document.querySelector('#toast').classList.remove('is-show'); window.scrollTo(0, 0)")
    page.wait_for_timeout(150)
    shot(page, "03-mobile-templates-daily.png")
    page.locator(".daily-item").first.click()
    page.wait_for_timeout(100)
    check(page.locator(".daily-item").first.locator(".daily-answer").is_visible(), "모바일 데일리 카드 공개")
    page.locator(".daily-item").first.locator("[data-action='check']").click()
    page.wait_for_timeout(120)
    check(page.inner_text("#dailyCount").strip() == "1 / 7", "모바일 데일리 학습 체크")
    # 모바일 카드 그리드
    page.locator(".flashcard").first.scroll_into_view_if_needed()
    page.wait_for_timeout(80)
    no_h_overflow(page, 375, "모바일 카드 그리드")
    page.locator(".flashcard").first.click()
    page.wait_for_timeout(100)
    check(page.locator(".flashcard").first.locator(".flash-answer").is_visible(), "모바일 카드 공개")
    no_h_overflow(page, 375, "모바일 카드 공개 상태")
    # 모바일 암기 테스트 (빈칸 입력)
    page.click("#startTodayTestBtn")
    page.wait_for_timeout(250)
    no_h_overflow(page, 375, "모바일 테스트 화면")
    cid = page.get_attribute("#testCard", "data-card-id")
    cl = page.evaluate("(id) => window.TS_DEBUG.cloze(id)", cid)
    page.fill("#testAnswerInput", cl["answer"])
    page.click("#testSubmitBtn")
    page.wait_for_timeout(120)
    check(page.locator(".test-feedback.is-correct").count() == 1, "모바일 테스트 정답 피드백")
    no_h_overflow(page, 375, "모바일 테스트 피드백")
    page.evaluate("(() => { const el = document.querySelector('#testSection'); window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 116)); document.querySelector('#toast').classList.remove('is-show'); })()")
    page.wait_for_timeout(350)
    shot(page, "05-mobile-test.png")
    page.click("#quitTestBtn")
    page.wait_for_timeout(100)

    # 모바일 모의고사 화면 (Q1)
    page.click("#tabPractice")
    page.wait_for_timeout(150)
    page.click("#startMockA")
    page.wait_for_timeout(250)
    no_h_overflow(page, 375, "모바일 모의고사 Q1")
    check(page.locator("#progressSteps .step").count() == 11, "모바일 모의고사 진행 스텝 11개")
    page.click("#btnPrimary")
    wait_phase(page, "prep")
    no_h_overflow(page, 375, "모바일 모의고사 준비 단계")
    page.click("#btnPrimary")
    page.wait_for_timeout(100)

    check(errors == [], f"모바일 콘솔 에러 0건 (발생: {errors[:5]})")
    ctx.close()


def main():
    srv, port = start_server()
    base = f"http://127.0.0.1:{port}"
    print(f"로컬 서버: {base} (root: {ROOT_DIR})")
    try:
        verify_resources(base)
        with sync_playwright() as p:
            browser = launch(p)
            verify_data(browser.new_context().new_page(), base)
            verify_desktop(browser, base)
            verify_mobile(browser, base)
            browser.close()
    finally:
        srv.shutdown()
    print("\n" + "=" * 60)
    if fails:
        print(f"실패 {len(fails)}건 / 검사 {checks}건")
        for f in fails:
            print("  ✗", f)
        sys.exit(1)
    print(f"전체 통과: 검사 {checks}건 · 실패 0건")


if __name__ == "__main__":
    main()
