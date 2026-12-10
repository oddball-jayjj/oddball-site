/* 오드볼 홈페이지 공통 방문 집계 — 모든 공개 페이지 <head>에서 불러옵니다.
   - GA4_ID: 구글 애널리틱스 측정 ID("G-XXXXXXX"). 비어 있으면 구글 집계는 꺼져 있습니다. ← 대표님이 발급받으면 여기만 채우면 됩니다.
   - NAVER_WA: 네이버 공통 인증키(검색광고·네이버 애널리틱스 공용). 방문(wcs_do)만 남기고, 신청 전환(wcs.trans)은 b2b.html이 따로 합니다.
     b2b.html은 자체 네이버 코드가 있어서 data-naver="off"로 불러와 중복 방문 기록을 막습니다.
   - data-pe="페이지이름": 자체 집계(Supabase page_events, event "view")가 없는 페이지만 붙입니다. */
(function () {
  var GA4_ID = "";
  var NAVER_WA = "s_14ae3b6c04e40";

  var me = document.currentScript || {};
  var ds = me.dataset || {};

  function add(src, onload) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    if (onload) s.onload = onload;
    document.head.appendChild(s);
  }

  /* 구글 애널리틱스 4 */
  if (/^G-[A-Z0-9]+$/.test(GA4_ID)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID);
    add("https://www.googletagmanager.com/gtag/js?id=" + GA4_ID);
  }

  /* 네이버 방문 기록 (공식 가이드: wa 설정 → inflow → wcs_do) */
  if (NAVER_WA && ds.naver !== "off") {
    add("https://wcs.naver.net/wcslog.js", function () {
      try {
        window.wcs_add = window.wcs_add || {};
        window.wcs_add["wa"] = NAVER_WA;
        if (window.wcs) { window.wcs.inflow(location.hostname); window.wcs_do(); }
      } catch (e) {}
    });
  }

  /* 자체 집계 (Supabase page_events) — 공개용 키, 기록 추가만 가능 */
  if (ds.pe) {
    try {
      var vid = null;
      try { vid = localStorage.getItem("ob_vid"); if (!vid) { vid = crypto.randomUUID(); localStorage.setItem("ob_vid", vid); } } catch (e) {}
      vid = vid || ("v-" + Date.now() + "-" + Math.random().toString(36).slice(2));
      fetch("https://gtmpahrfruujzwaddulf.supabase.co/rest/v1/page_events", {
        method: "POST", keepalive: true,
        headers: { "apikey": "sb_publishable_ZIW91D3Fq6EbM8YTYenYVw_kQHWRrkZ", "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ visitor_id: vid, event: "view", detail: { page: ds.pe, ref: (document.referrer || "").slice(0, 200) } })
      }).catch(function () {});
    } catch (e) {}
  }
})();
