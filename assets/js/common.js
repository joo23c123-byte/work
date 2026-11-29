/* Code XR Admin — 공통 스크립트: 알림 토스트, 모바일 메뉴, ⌘K, 필터, 스위치, 폼 */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 토스트 (실행 취소 지원) */
  var toastEl = $("#toast"), timer, undoFn = null;
  window.cxrToast = function (msg, undo) {
    if (!toastEl) return;
    $("#toastText").textContent = msg;
    undoFn = undo || null;
    $("#toastUndo").hidden = !undo;
    toastEl.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(function () { toastEl.classList.remove("show"); }, 4200);
  };
  if (toastEl) $("#toastUndo").addEventListener("click", function () {
    if (undoFn) undoFn();
    undoFn = null;
    toastEl.classList.remove("show");
  });

  /* 모바일 사이드바 */
  var menuBtn = $("#menuBtn"), scrim = $("#scrim");
  if (menuBtn) menuBtn.addEventListener("click", function () { document.body.classList.add("nav-open"); });
  if (scrim) scrim.addEventListener("click", function () { document.body.classList.remove("nav-open"); });

  /* ⌘K / Ctrl+K 검색, Esc 닫기 */
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      var g = $("#globalSearch"); if (g) g.focus();
    }
    if (e.key === "Escape") document.body.classList.remove("nav-open");
  });

  /* data-toast 버튼 */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-toast]");
    if (!b) return;
    e.preventDefault();
    window.cxrToast(b.getAttribute("data-toast"));
  });

  /* 스위치 */
  document.addEventListener("change", function (e) {
    var s = e.target.closest(".switch input[data-label]");
    if (!s) return;
    window.cxrToast(s.getAttribute("data-label") + (s.checked ? " 켜짐" : " 꺼짐"));
    var card = s.closest(".int");
    if (card) {
      card.classList.toggle("connected", s.checked);
      var tag = $(".tag", card);
      if (tag) { tag.className = "tag " + (s.checked ? "on" : "muted"); tag.textContent = s.checked ? "연결됨" : "연결 안 됨"; }
    }
  });

  /* 저장 폼 */
  $$("form[data-saved]").forEach(function (f) {
    f.addEventListener("submit", function (e) { e.preventDefault(); window.cxrToast(f.getAttribute("data-saved")); });
  });

  /* 단일 선택 세그먼트 (기간 등) */
  $$(".seg[data-choice]").forEach(function (seg) {
    $$("button", seg).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", seg).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        var key = b.getAttribute("data-key");
        if (key) $$("[data-p" + key + "]").forEach(function (el) { el.innerHTML = el.getAttribute("data-p" + key); });
      });
    });
  });

  /* 필터 가능한 목록: 상태 탭 + 검색 */
  $$("[data-filterable]").forEach(function (box) {
    var id = box.id;
    var items = $$("[data-status]", box);
    var tabs = $$('[data-for="' + id + '"] [data-filter]');
    var search = $('input[data-search-for="' + id + '"]');
    var empty = $("[data-empty]", box);
    var shown = $('[data-shown-for="' + id + '"]');
    var state = { status: "all", q: "" };

    tabs.forEach(function (b) {
      var badge = $(".badge", b), f = b.getAttribute("data-filter");
      if (badge) badge.textContent = f === "all" ? items.length : items.filter(function (i) { return i.getAttribute("data-status") === f; }).length;
      if (b.getAttribute("aria-selected") === "true") state.status = f;
      b.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        state.status = f;
        apply();
      });
    });
    if (search) search.addEventListener("input", function () { state.q = search.value.trim().toLowerCase(); apply(); });

    function apply() {
      var n = 0;
      items.forEach(function (it) {
        var ok = (state.status === "all" || it.getAttribute("data-status") === state.status) &&
                 (!state.q || it.textContent.toLowerCase().indexOf(state.q) > -1);
        it.hidden = !ok;
        if (ok) n++;
      });
      if (empty) empty.hidden = n > 0;
      if (shown) shown.textContent = n;
    }
    apply();
  });
})();
