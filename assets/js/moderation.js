/* 검수 페이지 전용: 승인 / 거절 / 되돌리기, 일괄 승인, 목록·그리드 보기 */
(function () {
  var KIND = { "매물": "i-home", "요청": "i-inbox", "프로필": "i-brief", "리뷰": "i-star", "댓글": "i-msg" };
  var items = [
    { id: 1,  title: "한강공원 앞 채광 좋은 로프트", kind: "매물", by: "서미나", ago: "12분 전", reason: "사진이 다른 매물로 보입니다", ai: true, risk: 64, status: "review" },
    { id: 2,  title: "환불 요청 #4821", kind: "요청", by: "박다니엘", ago: "25분 전", reason: "요금제 환불 한도를 넘었습니다", ai: false, risk: 41, status: "review" },
    { id: 3,  title: "노스윈드 스튜디오", kind: "프로필", by: "직접 가입", ago: "48분 전", reason: "사업자 번호가 확인되지 않았습니다", ai: true, risk: 58, status: "review" },
    { id: 4,  title: "하버뷰 스위트 이용 후기", kind: "리뷰", by: "게스트 2291", ago: "1시간 전", reason: "욕설이 포함됐을 수 있습니다", ai: true, risk: 82, status: "review" },
    { id: 5,  title: "강남 오피스 데스크 4석", kind: "매물", by: "이준호", ago: "2시간 전", reason: "지역 평균보다 61% 저렴합니다", ai: true, risk: 73, status: "review" },
    { id: 6,  title: "데이터 내보내기 요청", kind: "요청", by: "좌석 ops-07", ago: "3시간 전", reason: "정지된 좌석에서 요청했습니다", ai: false, risk: 69, status: "review" },
    { id: 7,  title: "이앤파트너스", kind: "프로필", by: "영업팀 등록", ago: "4시간 전", reason: "등록 상표와 비슷한 로고입니다", ai: false, risk: 35, status: "review" },
    { id: 8,  title: "주말 촬영 스튜디오", kind: "매물", by: "김아라", ago: "5시간 전", reason: "기존 매물 L-30418과 중복됩니다", ai: true, risk: 52, status: "review" },
    { id: 9,  title: "요청 #4790의 댓글", kind: "댓글", by: "고객사 블루핀", ago: "6시간 전", reason: "외부 결제 링크가 들어 있습니다", ai: true, risk: 88, status: "review" },
    { id: 10, title: "성수 루프탑 이벤트 공간", kind: "매물", by: "최유나", ago: "오늘 09:12", reason: "정기 수동 점검", ai: false, risk: 12, status: "approved" },
    { id: 11, title: "블루핀 물류", kind: "프로필", by: "직접 가입", ago: "오늘 08:40", reason: "50석 이상 신규 고객사", ai: false, risk: 18, status: "approved" },
    { id: 12, title: "좌석 이전 요청 #4777", kind: "요청", by: "배민호", ago: "어제", reason: "워크스페이스 간 좌석 이전", ai: false, risk: 22, status: "approved" },
    { id: 13, title: "무료 태블릿 증정, DM 주세요", kind: "매물", by: "acct-55821", ago: "어제", reason: "스팸 패턴, 같은 글 14건", ai: true, risk: 97, status: "rejected" },
    { id: 14, title: "마포 코리빙 이용 후기", kind: "리뷰", by: "게스트 1880", ago: "11월 27일", reason: "개인 전화번호가 들어 있습니다", ai: true, risk: 76, status: "rejected" }
  ];

  var state = { status: "review", view: "list", q: "", sel: new Set() };
  var $ = function (s) { return document.querySelector(s); };
  var rowsEl = $("#rows");
  var LABEL = { review: "검토 중", approved: "승인됨", rejected: "거절됨" };
  var toast = function (m, u) { window.cxrToast && window.cxrToast(m, u); };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function visible() {
    var q = state.q.trim().toLowerCase();
    return items.filter(function (it) {
      if (it.status !== state.status) return false;
      if (!q) return true;
      return (it.title + " " + it.kind + " " + it.by + " " + it.reason).toLowerCase().indexOf(q) > -1;
    });
  }

  function actionsFor(it) {
    if (it.status === "review") {
      return '<button class="mini ok" data-act="approved" data-id="' + it.id + '" aria-label="' + esc(it.title) + ' 승인" title="승인"><svg class="i"><use href="#i-check"/></svg></button>' +
             '<button class="mini" data-act="rejected" data-id="' + it.id + '" aria-label="' + esc(it.title) + ' 거절" title="거절"><svg class="i"><use href="#i-x"/></svg></button>' +
             '<button class="mini more" data-act="more" data-id="' + it.id + '" aria-label="더 보기" title="더 보기"><svg class="i"><use href="#i-more"/></svg></button>';
    }
    return '<button class="mini" data-act="review" data-id="' + it.id + '" aria-label="검토 중으로 되돌리기" title="검토 중으로 되돌리기"><svg class="i"><use href="#i-undo"/></svg></button>';
  }

  function render() {
    var list = visible();
    ["review", "approved", "rejected"].forEach(function (s) {
      document.querySelector('[data-c="' + s + '"]').textContent = items.filter(function (i) { return i.status === s; }).length;
    });
    var waiting = items.filter(function (i) { return i.status === "review"; });
    var nav = $("#navCount"); if (nav) nav.textContent = waiting.length;
    $("#stWaiting").textContent = waiting.length;
    $("#stAi").textContent = waiting.filter(function (i) { return i.ai; }).length;

    var ids = new Set(list.map(function (i) { return i.id; }));
    state.sel.forEach(function (id) { if (!ids.has(id)) state.sel.delete(id); });

    rowsEl.className = "rows" + (state.view === "grid" ? " grid" : "");
    $("#listHead").hidden = state.view === "grid" || list.length === 0;

    if (!list.length) {
      rowsEl.innerHTML = '<div class="empty"><b>' + (state.q ? "일치하는 항목이 없습니다" : "대기열이 비었습니다") + '</b>' +
        (state.q ? "‘" + esc(state.q) + "’와 일치하는 " + LABEL[state.status] + " 항목이 없습니다." : "지금 " + LABEL[state.status] + " 상태인 항목이 없습니다.") + '</div>';
    } else {
      rowsEl.innerHTML = list.map(function (it, idx) {
        var high = it.risk >= 70;
        return '<div class="row' + (state.sel.has(it.id) ? " sel" : "") + '" data-row="' + it.id + '" style="animation-delay:' + (idx * 35) + 'ms">' +
          '<label class="check"><input type="checkbox" data-sel="' + it.id + '"' + (state.sel.has(it.id) ? " checked" : "") + ' aria-label="' + esc(it.title) + ' 선택"><span></span></label>' +
          '<div class="item"><span class="thumb"><svg class="i"><use href="#' + KIND[it.kind] + '"/></svg></span>' +
            '<div style="min-width:0"><b>' + esc(it.title) + '</b><small>' + it.kind + ' · ' + esc(it.by) + ' · ' + it.ago + '</small></div></div>' +
          '<div class="reason">' + (it.ai ? '<span class="chip ai"><svg class="i"><use href="#i-sparkle"/></svg>AI</span>' : '<span class="chip"><svg class="i"><use href="#i-flag"/></svg>신고</span>') +
            '<span>' + esc(it.reason) + '</span></div>' +
          '<div class="risk"><div class="risk-top"><span>' + (high ? "높음" : it.risk >= 40 ? "보통" : "낮음") + '</span><b>' + it.risk + '</b></div>' +
            '<div class="meter' + (high ? " high" : "") + '"><i style="width:' + it.risk + '%"></i></div></div>' +
          '<div class="row-actions">' + actionsFor(it) + '</div>' +
        '</div>';
      }).join("");
    }

    var n = state.sel.size;
    $("#selN").textContent = n;
    $("#approveSel").disabled = !(n > 0 && state.status === "review");
    var all = $("#selAll");
    all.checked = list.length > 0 && n === list.length;
    all.indeterminate = n > 0 && n < list.length;
    $("#footText").textContent = LABEL[state.status] + " " + items.filter(function (i) { return i.status === state.status; }).length + "건 중 " + list.length + "건 표시";
  }

  function move(ids, to) {
    var prev = ids.map(function (id) { var it = items.find(function (i) { return i.id === id; }); return [it, it.status]; });
    var rows = ids.map(function (id) { return rowsEl.querySelector('[data-row="' + id + '"]'); }).filter(Boolean);
    rows.forEach(function (r) { r.classList.add("leaving"); });
    setTimeout(function () {
      prev.forEach(function (p) { p[0].status = to; state.sel.delete(p[0].id); });
      render();
      var what = ids.length === 1 ? "‘" + prev[0][0].title + "’" : ids.length + "건";
      var verb = to === "approved" ? "승인했습니다" : to === "rejected" ? "거절했습니다" : "검토 중으로 되돌렸습니다";
      toast(what + " " + verb, function () { prev.forEach(function (p) { p[0].status = p[1]; }); render(); });
    }, rows.length ? 260 : 0);
  }

  rowsEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "more") { toast("전체 기록, 신고 메모, 비슷한 항목을 보는 상세 화면이 열립니다"); return; }
    move([+b.dataset.id], b.dataset.act);
  });
  rowsEl.addEventListener("change", function (e) {
    var c = e.target.closest("[data-sel]");
    if (!c) return;
    var id = +c.dataset.sel;
    if (c.checked) state.sel.add(id); else state.sel.delete(id);
    render();
  });
  $("#selAll").addEventListener("change", function (e) {
    state.sel.clear();
    if (e.target.checked) visible().forEach(function (i) { state.sel.add(i.id); });
    render();
  });
  $("#approveSel").addEventListener("click", function () { move(Array.from(state.sel), "approved"); });

  document.querySelectorAll("[data-status-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.status = b.dataset.statusTab; state.sel.clear();
      document.querySelectorAll("[data-status-tab]").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      render();
    });
  });
  function setView(v) {
    state.view = v;
    document.querySelectorAll("[data-view]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.view === v ? "true" : "false"); });
  }
  document.querySelectorAll("[data-view]").forEach(function (b) {
    b.addEventListener("click", function () {
      setView(b.dataset.view);
      try { localStorage.setItem("cxr-view", state.view); } catch (e) {}
      render();
    });
  });
  try { var v = localStorage.getItem("cxr-view"); if (v === "grid" || v === "list") setView(v); } catch (e) {}

  $("#queueSearch").addEventListener("input", function (e) { state.q = e.target.value; render(); });
  $("#globalSearch").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { state.q = e.target.value; $("#queueSearch").value = e.target.value; render(); }
  });

  render();
})();
