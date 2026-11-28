/* =========================================================
   효정 비서실 본부 — app.js
   · Firebase Auth(Google)로 대표님(hjjoanne5@gmail.com)만 통과
   · Firebase Realtime Database /office 구독
   ========================================================= */

(function () {
  "use strict";

  var CFG = window.FIREBASE_CONFIG || {};
  var OWNER = String(window.OWNER_EMAIL || "hjjoanne5@gmail.com").toLowerCase();
  var SEED = window.OFFICE_SEED || {};
  var FB_VERSION = "10.12.5";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* RTDB는 배열을 숫자 키 객체로 돌려주므로 둘 다 받아 준다 */
  function toArray(v) {
    if (!v) return [];
    if (Array.isArray(v)) return v.slice();
    if (typeof v !== "object") return [v];
    return Object.keys(v)
      .sort(function (a, b) {
        var na = Number(a), nb = Number(b);
        if (!isNaN(na) && !isNaN(nb)) return na - nb;
        return a < b ? -1 : 1;
      })
      .map(function (k) { return v[k]; });
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmtTime(ts) {
    var d = new Date(Number(ts) || Date.now());
    return pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function maskEmail(email) {
    return String(email || "").replace(/^(.{2}).*(@.*)$/, "$1***$2");
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  /* ───────── 상태 ───────── */
  var auth = null, db = null, api = null;
  var unsubOffice = null, unsubConn = null;
  var state = { meta: {}, headLine: "", parts: {}, routines: [], memos: [] };
  var currentPart = null;
  var seedTried = false;
  var motionOn = localStorage.getItem("office:motion") !== "off";
  var ready = false;

  /* ───────── Firebase ───────── */
  function loadModules() {
    /* 테스트용 주입 지점 (브라우저에서는 그대로 CDN 모듈을 씁니다) */
    if (typeof window.__FIREBASE_MODULES__ === "function") {
      return Promise.resolve(window.__FIREBASE_MODULES__());
    }
    var base = "https://www.gstatic.com/firebasejs/" + FB_VERSION + "/";
    return Promise.all([
      import(base + "firebase-app.js"),
      import(base + "firebase-auth.js"),
      import(base + "firebase-database.js")
    ]).then(function (mods) {
      return { app: mods[0], auth: mods[1], db: mods[2] };
    });
  }

  function initFirebase(mods) {
    var app = mods.app.initializeApp(CFG);
    auth = mods.auth.getAuth(app);
    db = mods.db.getDatabase(app);
    api = mods;

    return mods.auth.setPersistence(auth, mods.auth.browserLocalPersistence)
      .catch(function () { /* 저장이 막힌 브라우저는 세션 유지로 동작 */ })
      .then(function () {
        return mods.auth.getRedirectResult(auth).catch(function (err) {
          if (err && err.code && err.code !== "auth/no-auth-event") {
            showLockMessage("로그인을 마무리하지 못했어요 (" + err.code + "). 다시 시도해 주세요.");
          }
          return null;
        });
      });
  }

  /* ───────── 화면 전환 ───────── */
  function showLockMessage(msg) {
    var el = $("#lockMsg");
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; }
    else { el.textContent = ""; el.hidden = true; }
  }

  function showLock() {
    $("#lockScreen").hidden = false;
    $("#denyScreen").hidden = true;
    $("#app").hidden = true;
    var b = $("#btnLogin");
    if (b) b.disabled = false;
  }

  function showDeny(email) {
    $("#lockScreen").hidden = true;
    $("#app").hidden = true;
    var d = $("#denyScreen");
    d.hidden = false;
    $("#denyEmail").innerHTML =
      "<b>" + esc(maskEmail(email)) + "</b> 계정으로는 열리지 않아요.<br>효정 님 계정(hjjoanne5@gmail.com)만 들어올 수 있어요.";
  }

  function showApp(user) {
    $("#lockScreen").hidden = true;
    $("#denyScreen").hidden = true;
    $("#app").hidden = false;
    showLockMessage("");
    $("#footUser").textContent = user && user.email ? user.email : "";
  }

  /* ───────── 인증 처리 ───────── */
  function handleUser(user) {
    if (!user) {
      teardownData();
      showLock();
      return;
    }
    var email = String(user.email || "").toLowerCase();
    if (email !== OWNER) {
      // 허용되지 않은 계정: 즉시 로그아웃하고 거부 안내
      api.auth.signOut(auth).catch(function () {});
      teardownData();
      showDeny(user.email || "");
      return;
    }
    showApp(user);
    subscribeData();
  }

  function teardownData() {
    if (unsubOffice) { try { unsubOffice(); } catch (e) {} unsubOffice = null; }
    if (unsubConn) { try { unsubConn(); } catch (e) {} unsubConn = null; }
    ready = false;
    seedTried = false;
  }

  /* ───────── 데이터 구독 ───────── */
  function subscribeData() {
    if (unsubOffice) return;

    var dbRef = api.db.ref(db, "office");

    unsubOffice = api.db.onValue(dbRef, function (snap) {
      var v = snap.val();
      if (!v) {
        state = { meta: {}, headLine: "", parts: {}, routines: [], memos: [] };
        renderAll();
        seedIfEmpty();
        return;
      }
      hydrate(v);
      ready = true;
      renderAll();
    }, function (err) {
      console.warn("office read failed", err);
      toast("비서실 자료를 읽지 못했어요. 잠시 뒤 다시 열어 주세요.");
    });

    unsubConn = api.db.onValue(api.db.ref(db, ".info/connected"), function (snap) {
      setConn(snap.val() === true ? "live" : "off");
    });
  }

  function hydrate(v) {
    var parts = {};
    var rawParts = v.parts || {};
    Object.keys(rawParts).forEach(function (k) {
      var p = rawParts[k] || {};
      parts[k] = {
        order: typeof p.order === "number" ? p.order : 99,
        emoji: p.emoji || "•",
        title: p.title || k,
        subtitle: p.subtitle || "",
        badge: p.badge || { x: 50, y: 50 },
        status: p.status || "",
        tone: p.tone || "ok",
        jumpTab: p.jumpTab || "",
        lastReport: p.lastReport || null,
        items: toArray(p.items),
        decisions: toArray(p.decisions).filter(Boolean)
      };
    });

    state = {
      meta: v.meta || {},
      headLine: v.headLine || (SEED.headLine || ""),
      parts: parts,
      routines: toArray(v.routines),
      memos: toArray(v.memos).sort(function (a, b) { return (Number(a.ts) || 0) - (Number(b.ts) || 0); })
    };
  }

  function seedIfEmpty() {
    if (seedTried || !SEED || !SEED.parts) return;
    seedTried = true;
    api.db.set(api.db.ref(db, "office"), SEED).then(function () {
      toast("비서실 초기 자료를 올렸어요");
    }).catch(function (err) {
      console.warn("seed failed", err);
      toast("초기 자료를 올리지 못했어요. 잠시 뒤 새로고침해 주세요.");
    });
  }

  function setConn(kind) {
    var box = $("#connBadge");
    var text = $("#connText");
    if (!box) return;
    box.classList.remove("live", "off");
    if (kind === "live") { box.classList.add("live"); text.textContent = "실시간 연결"; }
    else { box.classList.add("off"); text.textContent = "연결 끊김"; }
  }

  /* ───────── 렌더 ───────── */
  function renderAll() {
    $("#hqLine").textContent = state.headLine || SEED.headLine || "대표님, 6개 파트가 가동 중이에요";
    $("#mapStamp").textContent = (state.meta && state.meta.updatedLabel) ? state.meta.updatedLabel : "";
    renderBadges();
    renderRoutines();
    renderMemos();
    if (currentPart && state.parts[currentPart]) renderDetail(currentPart);
    else if (!currentPart) renderDetailEmpty();
  }

  function partKeys() {
    return Object.keys(state.parts).sort(function (a, b) {
      return (state.parts[a].order || 99) - (state.parts[b].order || 99);
    });
  }

  function renderBadges() {
    var box = $("#badges");
    var keys = partKeys();
    box.innerHTML = keys.map(function (k) {
      var p = state.parts[k];
      var x = Number(p.badge && p.badge.x);
      var y = Number(p.badge && p.badge.y);
      if (isNaN(x)) x = 50;
      if (isNaN(y)) y = 50;
      return '<button type="button" class="badge tone-' + esc(p.tone) + (currentPart === k ? " active" : "") + '"' +
        ' data-part="' + esc(k) + '"' +
        ' style="left:' + x + '%;top:' + y + '%"' +
        ' aria-label="' + esc(p.title + " · " + p.status) + '">' +
        '<span class="b-emoji" aria-hidden="true">' + esc(p.emoji) + "</span>" +
        '<span class="b-label">' + esc(p.title) + "</span>" +
        '<span class="b-status">' + esc(p.status || "") + "</span>" +
        "</button>";
    }).join("");

    $$("#badges .badge").forEach(function (btn) {
      btn.addEventListener("click", function () { openPart(btn.dataset.part); });
    });
  }

  function openPart(key) {
    var p = state.parts[key];
    if (!p) return;
    if (p.jumpTab) {
      switchTab(p.jumpTab);
      return;
    }
    currentPart = key;
    $$("#badges .badge").forEach(function (b) {
      b.classList.toggle("active", b.dataset.part === key);
    });
    renderDetail(key);
    var det = $("#detail");
    if (det && det.scrollIntoView) {
      setTimeout(function () { det.scrollIntoView({ behavior: motionOn ? "smooth" : "auto", block: "start" }); }, 40);
    }
  }

  function renderDetailEmpty() {
    $("#detail").innerHTML = '<div class="detail-empty">👆 위 지도에서 파트를 골라 주세요</div>';
  }

  function renderDetail(key) {
    var p = state.parts[key];
    if (!p) { renderDetailEmpty(); return; }

    var report = p.lastReport || {};
    var reportHtml = report.text
      ? '<p class="report">' + esc(report.text) + "</p>"
      : '<p class="report">아직 보고가 없어요.</p>';

    var itemsHtml = p.items.length
      ? '<ul class="item-list">' + p.items.map(function (it) {
          var st = it && it.state ? String(it.state) : "";
          return '<li class="item"><span class="st ' + esc(st) + '">' + esc(st) + "</span>" +
            '<span class="txt"><b>' + esc(it && it.label) + "</b>" +
            (it && it.detail ? "<span>" + esc(it.detail) + "</span>" : "") +
            "</span></li>";
        }).join("") + "</ul>"
      : '<p class="report">정리된 항목이 없어요.</p>';

    var decideHtml = p.decisions.length
      ? '<ul class="decide">' + p.decisions.map(function (d) {
          return "<li>" + esc(d) + "</li>";
        }).join("") + "</ul>"
      : '<ul class="decide"><li class="none">지금 결정 기다리는 건 없어요 👍</li></ul>';

    var jumpBtn = p.jumpTab
      ? '<button type="button" class="send" id="btnJumpTab" style="margin-top:12px">작업실로 이동 →</button>'
      : "";

    $("#detail").innerHTML =
      '<section class="panel">' +
        '<div class="panel-head">' +
          '<span class="panel-emoji" aria-hidden="true">' + esc(p.emoji) + "</span>" +
          '<div class="panel-title"><h3>' + esc(p.title) + "</h3><p>" + esc(p.subtitle) + "</p></div>" +
          '<span class="pill tone-' + esc(p.tone) + '">' + esc(p.status) + "</span>" +
        "</div>" +
        '<div class="panel-grid">' +
          '<div class="panel-card"><h4>🗞 최근 보고' +
            (report.at ? '<span class="at">' + esc(report.at) + "</span>" : "") +
            "</h4>" + reportHtml + "</div>" +
          '<div class="panel-card"><h4>📋 진행 현황</h4>' + itemsHtml + "</div>" +
          '<div class="panel-card"><h4>❓ 대기 중인 결정 사항</h4>' + decideHtml + jumpBtn + "</div>" +
        "</div>" +
      "</section>";

    var jb = $("#btnJumpTab");
    if (jb) jb.addEventListener("click", function () { switchTab(p.jumpTab); });
  }

  function renderRoutines() {
    var grid = $("#routineGrid");
    if (!grid) return;
    var list = state.routines || [];
    if (!list.length) {
      grid.innerHTML = '<div class="detail-empty">아직 등록된 정기 루틴이 없어요.</div>';
      return;
    }
    grid.innerHTML = list.map(function (r) {
      var st = r.state || "가동 중";
      var cls = st.indexOf("대기") === 0 ? "wait" : st.indexOf("멈춤") === 0 ? "hold" : st.indexOf("가동") === 0 ? "" : "off";
      var times = toArray(r.times).map(function (t) {
        return '<span class="tchip">' + esc(t) + "</span>";
      }).join("");
      return '<article class="routine">' +
        '<div class="routine-top">' +
          '<span class="r-emoji" aria-hidden="true">' + esc(r.emoji || "•") + "</span>" +
          '<span class="r-title">' + esc(r.title) + "</span>" +
          '<span class="r-state ' + cls + '">' + esc(st) + "</span>" +
        "</div>" +
        (times ? '<div class="routine-times">' + times + "</div>" : "") +
        (r.note ? '<p class="routine-note">' + esc(r.note) + "</p>" : "") +
        "</article>";
    }).join("");

    var running = list.filter(function (r) { return String(r.state || "").indexOf("가동") === 0; }).length;
    var paused = list.filter(function (r) { return String(r.state || "").indexOf("멈춤") === 0; }).length;
    var waiting = list.filter(function (r) { return String(r.state || "").indexOf("대기") === 0; }).length;
    $("#workNote").textContent = "지금 " + running + "개 가동 중" +
      (waiting ? " · 예약 대기 " + waiting + "개" : "") +
      (paused ? " · 멈춤 " + paused + "개" : "") + " · 시간은 한국 시간(Asia/Seoul) 기준이에요.";
  }

  function renderMemos() {
    var box = $("#memoList");
    if (!box) return;
    var list = state.memos || [];
    if (!list.length) {
      box.innerHTML = '<div class="memo-empty">아직 남긴 메모가 없어요. 아래에 지시를 적어 주세요.</div>';
      return;
    }
    var nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = list.map(function (m) {
      return '<div class="memo' + (m.mine ? " mine" : "") + '">' + esc(m.text) +
        '<span class="m-time">' + esc(fmtTime(m.ts)) + "</span></div>";
    }).join("");
    box.scrollTop = nearBottom ? box.scrollHeight : box.scrollTop;
  }

  /* ───────── 동작 ───────── */
  function switchTab(name) {
    $$(".tab").forEach(function (t) {
      var on = t.dataset.tab === name;
      t.classList.toggle("on", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    $$(".pane").forEach(function (p) {
      var on = p.id === "pane-" + name;
      p.classList.toggle("on", on);
      p.hidden = !on;
    });
    if (name === "memo") {
      var box = $("#memoList");
      if (box) box.scrollTop = box.scrollHeight;
    }
  }

  function applyMotion() {
    document.body.classList.toggle("motion-off", !motionOn);
    var btn = $("#btnMotion");
    if (btn) {
      btn.classList.toggle("on", motionOn);
      btn.setAttribute("aria-pressed", motionOn ? "true" : "false");
      $("#motionLabel").textContent = motionOn ? "움직임 ON" : "움직임 OFF";
    }
  }

  async function signIn() {
    var btn = $("#btnLogin");
    btn.disabled = true;
    showLockMessage("");
    var provider = new api.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await api.auth.signInWithPopup(auth, provider);
    } catch (err) {
      var code = (err && err.code) || "";
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment" ||
          code === "auth/cancelled-popup-request" || code === "auth/popup-closed-by-user") {
        try {
          await api.auth.signInWithRedirect(auth, provider);
          return;
        } catch (e2) {
          showLockMessage("로그인 창을 열지 못했어요.  팝업 차단을 풀고 다시 시도해 주세요. (" + ((e2 && e2.code) || "") + ")");
        }
      } else if (code === "auth/unauthorized-domain") {
        showLockMessage("이 주소는 Firebase 승인 도메인에 없어서 로그인할 수 없어요. (auth/unauthorized-domain)");
      } else if (code === "auth/network-request-failed") {
        showLockMessage("네트워크에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
      } else {
        showLockMessage("로그인하지 못했어요. (" + (code || "unknown") + ")");
      }
      btn.disabled = false;
    }
  }

  function wire() {
    $("#btnLogin").addEventListener("click", signIn);

    $("#btnLogout").addEventListener("click", function () {
      api.auth.signOut(auth).catch(function () {});
    });

    $("#btnDenyBack").addEventListener("click", function () {
      $("#denyScreen").hidden = true;
      showLock();
      signIn();
    });

    $("#btnMotion").addEventListener("click", function () {
      motionOn = !motionOn;
      localStorage.setItem("office:motion", motionOn ? "on" : "off");
      applyMotion();
    });

    $$(".tab").forEach(function (t) {
      t.addEventListener("click", function () { switchTab(t.dataset.tab); });
    });

    $("#memoForm").addEventListener("submit", function (e) {
      e.preventDefault();
      submitMemo();
    });
    $("#memoInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submitMemo();
      }
    });
  }

  function submitMemo() {
    var input = $("#memoInput");
    var text = input.value.trim();
    if (!text) return;
    if (!db || !api) { toast("연결을 기다리는 중이에요"); return; }

    var payload = { text: text.slice(0, 1000), ts: Date.now(), mine: true };
    input.value = "";
    api.db.push(api.db.ref(db, "office/memos"), payload).catch(function (err) {
      console.warn("memo write failed", err);
      toast("메모를 남기지 못했어요");
      input.value = text;
    });
  }

  /* ───────── 시작 ───────── */
  function start() {
    applyMotion();
    $("#mapStamp").textContent = (SEED.meta && SEED.meta.updatedLabel) || "";

    if (!CFG || !CFG.apiKey || !CFG.projectId) {
      showLock();
      showLockMessage("Firebase 설정(firebase-config.js)을 찾지 못했어요.");
      return;
    }

    loadModules()
      .then(initFirebase)
      .then(function () {
        wire();
        api.auth.onAuthStateChanged(auth, handleUser);
      })
      .catch(function (err) {
        console.error("init failed", err);
        showLock();
        showLockMessage("비서실을 여는 데 실패했어요. 인터넷 연결을 확인하고 새로고침해 주세요.");
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
