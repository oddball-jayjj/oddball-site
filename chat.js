/* 오드볼 상담봇 채팅창 — 페이지 <head>에서 <script src="chat.js" data-page="b2b" defer></script>
   LIVE=false 이면 주소 뒤에 ?bot=1 을 붙였을 때만 보입니다(시험용). 서버(site-chat)에 AI 키가 없으면 항상 숨겨집니다. */
(function () {
  var LIVE = false;
  var BASE = "https://gtmpahrfruujzwaddulf.supabase.co";
  var KEY = "sb_publishable_ZIW91D3Fq6EbM8YTYenYVw_kQHWRrkZ"; // 공개용 키 (기록 추가만 가능)
  var PHONE = "010-4680-6804";
  var qs = new URLSearchParams(location.search);
  if (!LIVE && qs.get("bot") !== "1") return;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local && qs.get("botapi") === "local" ? "http://localhost:8787" : BASE + "/functions/v1/site-chat";
  var page = (document.currentScript && document.currentScript.dataset.page) || "home";

  function uuid() { try { return crypto.randomUUID(); } catch (e) { return "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }); } }
  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  var session = get("ob_chat_id") || uuid(); set("ob_chat_id", session);
  var log = []; try { log = JSON.parse(get("ob_chat_log") || "[]"); } catch (e) {}
  var visitor = null; try { visitor = localStorage.getItem("ob_vid"); } catch (e) {}

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function insert(table, row) {
    return fetch(BASE + "/rest/v1/" + table, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) })
      .then(function (r) { return r.ok; }, function () { return false; });
  }
  function track(event) { insert("page_events", { visitor_id: visitor, event: event, detail: { page: page } }); }

  var CSS = ".obc,.obc *{box-sizing:border-box}.obc [hidden]{display:none!important}.obc{font-family:inherit;color:#1C1915;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}" +
    ".obc button{font:inherit;cursor:pointer;color:inherit}.obc :focus-visible{outline:2px solid #7A4A2B;outline-offset:2px}" +
    ".obc-open{position:fixed;right:16px;bottom:84px;z-index:20;background:#7A4A2B;color:#fff!important;border:0;border-radius:26px;padding:13px 20px;font-weight:600!important;box-shadow:0 4px 16px rgba(28,25,21,.28)}" +
    ".obc-panel{position:fixed;right:16px;bottom:84px;z-index:21;width:min(380px,calc(100vw - 32px));height:min(600px,calc(100dvh - 104px));background:#F6F3EE;border:1px solid #1C1915;display:flex;flex-direction:column;box-shadow:0 8px 30px rgba(28,25,21,.25)}" +
    "@media (max-width:520px){.obc-panel{inset:0;width:100%;height:100dvh;border:0}}" +
    ".obc-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 8px 12px 16px;background:#1C1915;color:#F6F3EE}.obc-top b{font-size:16px}.obc-top span{font-size:13px;opacity:.8;margin-left:6px}" +
    ".obc-x{background:none;border:0;color:inherit!important;font-size:22px!important;line-height:1;width:44px;height:44px}" +
    ".obc-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}" +
    ".obc-m{max-width:86%;padding:10px 13px;font-size:15px;white-space:pre-wrap;background:#fff;border:1px solid #E3DDD3;align-self:flex-start}.obc-m.me{align-self:flex-end;background:#7A4A2B;border-color:#7A4A2B;color:#fff}.obc-m.bad{border-color:#A44A1C;color:#A44A1C}" +
    ".obc-row{display:flex;flex-wrap:wrap;gap:8px}.obc-row button,.obc-row a{background:#fff;border:1px solid #7A4A2B;color:#7A4A2B;padding:9px 14px;font-size:14px!important;font-weight:600;text-decoration:none;border-radius:20px}" +
    ".obc-form{background:#fff;border:1px solid #1C1915;padding:14px;display:grid;gap:9px;font-size:14px}.obc-form label{display:grid;gap:3px;font-weight:600}.obc-form .c{display:flex;gap:8px;align-items:flex-start;font-weight:400;color:#6F675E;font-size:13px}.obc-form .c input{margin-top:3px;flex:none}" +
    ".obc-form input:not([type=checkbox]),.obc-form textarea,.obc-in textarea{font:inherit;font-size:16px;width:100%;border:1px solid #CFC7BA;background:#fff;color:#1C1915;padding:10px;border-radius:2px}" +
    ".obc-go{background:#1C1915;color:#fff!important;border:0;padding:11px 16px;font-weight:600!important}.obc-go[disabled]{opacity:.45;cursor:default}" +
    ".obc-in{display:flex;gap:8px;padding:10px;border-top:1px solid #E3DDD3;background:#fff}.obc-in textarea{resize:none;height:46px}.obc-in button{flex:none}" +
    ".obc-n{margin:0;padding:0 12px 9px;background:#fff;font-size:12px;color:#6F675E}";

  function start() {
    var root = el("div", "obc"), style = el("style", null, CSS); document.head.appendChild(style);
    var open = el("button", "obc-open", "궁금한 점 물어보기"); open.type = "button"; open.setAttribute("aria-expanded", "false");
    var panel = el("div", "obc-panel"); panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "오드볼 AI 상담");
    var top = el("div", "obc-top"), title = el("div"); title.append(el("b", null, "오드볼 상담"), el("span", null, "AI가 답해요"));
    var x = el("button", "obc-x", "×"); x.type = "button"; x.setAttribute("aria-label", "상담창 닫기"); top.append(title, x);
    var box = el("div", "obc-log"); box.setAttribute("role", "log");
    var form = el("form", "obc-in"), input = el("textarea"), go = el("button", "obc-go", "보내기");
    input.maxLength = 500; input.placeholder = "예) 오늘 주문하면 언제 와요?"; input.setAttribute("aria-label", "질문"); go.type = "submit"; form.append(input, go);
    var note = el("p", "obc-n", "AI 답변은 틀릴 수 있어요. 대화는 답변을 위해 AI 서비스(Anthropic)로 전달되고 90일 뒤 지워져요. 개인정보는 적지 말아 주세요.");
    panel.append(top, box, form, note); root.append(open, panel); document.body.appendChild(root);

    function bottom() { box.scrollTop = box.scrollHeight; }
    function bubble(cls, text) { var m = el("div", "obc-m " + cls, text); box.appendChild(m); bottom(); return m; }
    function buttons(list) {
      if (!list || !list.length) return;
      var row = el("div", "obc-row");
      list.forEach(function (b) {
        var n;
        if (b === "call") { n = el("a", null, "전화하기"); n.href = "tel:" + PHONE.replace(/\D/g, ""); }
        else if (b === "register") {
          n = el("button", null, "거래처 등록하기"); n.type = "button";
          n.onclick = function () { track("chat_register"); var t = document.getElementById("register"); if (t) { close(); t.scrollIntoView(); } else location.href = "b2b.html#register"; };
        } else if (b === "contact") { n = el("button", null, "연락처 남기기"); n.type = "button"; n.onclick = contact; }
        else { n = el("button", null, b); n.type = "button"; n.onclick = function () { ask(b); }; }
        row.appendChild(n);
      });
      box.appendChild(row); bottom();
    }
    function field(f, label, node) { var l = el("label", null, label); l.appendChild(node); f.appendChild(l); return node; }
    function contact() {
      var old = box.querySelector(".obc-form"); if (old) old.remove();
      var f = el("form", "obc-form"); f.noValidate = true;
      var shop = field(f, "매장 이름 (선택)", el("input")); shop.maxLength = 100;
      var tel = field(f, "연락처", el("input")); tel.type = "tel"; tel.maxLength = 30; tel.placeholder = "010-0000-0000";
      var q = field(f, "궁금한 내용", el("textarea")); q.rows = 3; q.maxLength = 1000;
      var last = log.filter(function (m) { return m.r === "me"; }).pop(); if (last) q.value = last.t;
      var c = el("label", "c"), ck = el("input"); ck.type = "checkbox"; c.append(ck, el("span", null, "답변을 받기 위해 연락처와 문의 내용을 수집·이용하는 데 동의합니다.")); f.appendChild(c);
      var msg = el("div"); msg.setAttribute("role", "status"); msg.style.color = "#A44A1C";
      var b = el("button", "obc-go", "담당자에게 보내기"); b.type = "submit"; f.append(msg, b); box.appendChild(f); bottom(); tel.focus();
      f.onsubmit = function (e) {
        e.preventDefault();
        if (tel.value.replace(/\D/g, "").length < 9) { msg.textContent = "연락처를 확인해 주세요."; tel.focus(); return; }
        if (!q.value.trim()) { msg.textContent = "궁금한 내용을 적어 주세요."; q.focus(); return; }
        if (!ck.checked) { msg.textContent = "동의에 체크해 주세요."; ck.focus(); return; }
        b.disabled = true; msg.textContent = "";
        insert("customer_questions", { visitor_id: visitor, question: "[상담봇] " + q.value.trim(), shop_name: shop.value.trim() || null, contact: tel.value.trim(), privacy_consent: true }).then(function (ok) {
          if (!ok) { b.disabled = false; msg.textContent = "보내지 못했어요. " + PHONE + "로 문자 주세요."; return; }
          track("chat_contact"); f.remove(); add("bot", "담당자에게 전달했어요. 확인하고 연락드릴게요.");
        });
      };
    }
    function add(r, t, b) { log.push({ r: r, t: t, b: b }); log = log.slice(-40); set("ob_chat_log", JSON.stringify(log)); bubble(r, t); buttons(b); }
    var busy = false;
    function ask(text) {
      text = text.trim(); if (!text || busy) return;
      if (!log.some(function (m) { return m.r === "me"; })) track("chat_start");
      busy = true; go.disabled = true; input.value = ""; add("me", text);
      var wait = bubble("bot", "답변을 쓰고 있어요…");
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session: session, visitor: visitor, page: page, text: text }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { wait.remove(); if (j.ok) add("bot", j.reply, j.buttons); else { bubble("bad", j.error || "지금은 답할 수 없어요."); buttons(["contact", "call"]); } })
        .catch(function () { wait.remove(); bubble("bad", "연결이 안 돼요. 잠시 뒤 다시 물어봐 주세요."); buttons(["contact", "call"]); })
        .then(function () { busy = false; go.disabled = false; });
    }
    function show() {
      panel.hidden = false; open.hidden = true; open.setAttribute("aria-expanded", "true");
      if (!box.childNodes.length) {
        bubble("bot", "안녕하세요. 오드볼 냉동생지에 대해 궁금한 점을 물어보세요.");
        if (log.length) log.forEach(function (m) { bubble(m.r, m.t); buttons(m.b); });
        else buttons(["거래는 어떻게 시작해요?", "오늘 주문하면 언제 출고돼요?", "샘플 먼저 받아볼 수 있어요?"]);
      }
      bottom(); input.focus();
    }
    function close() { panel.hidden = true; open.hidden = false; open.setAttribute("aria-expanded", "false"); open.focus({ preventScroll: true }); }
    open.onclick = show; x.onclick = close;
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    form.onsubmit = function (e) { e.preventDefault(); ask(input.value); };
    input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); } });
  }

  fetch(API).then(function (r) { return r.json(); }).then(function (j) { if (j.ready) start(); }).catch(function () {});
})();
