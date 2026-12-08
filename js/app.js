/* ハチコネ — vanilla JS SPA (hash routing, localStorage) */
(() => {
  "use strict";

  const STORE_KEY = "hachikone:v1";
  const CATEGORIES = ["共同制作", "遊び", "研究協力", "勉強会", "その他"];
  const CAT_COLORS = {
    共同制作: { bg: "#F3F0FF", fg: "#7048E8" },
    遊び: { bg: "#EBFBEE", fg: "#2B8A3E" },
    研究協力: { bg: "#EDF2FF", fg: "#3B5BDB" },
    勉強会: { bg: "#FFF9DB", fg: "#E67700" },
    その他: { bg: "#F1F3F5", fg: "#495057" },
  };
  const WD = "日月火水木金土";
  const DEFAULT_TARGET = "八王子の学生（学校・学年不問）";

  /* ---------- Icons ---------- */
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>',
    msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 3V6a1 1 0 0 1 1-1z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    sort: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>',
    send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>',
  };

  /* ---------- Store ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function freshStore() {
    const s = clone(window.HACHIKONE_SEED);
    s.applications = [];
    s.threads = {};
    s.read = {};
    s.draft = null;
    return s;
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return freshStore();
  }
  let store = load();
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ }
  }

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const app = $("#app");
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function parseDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso || "");
    if (!m) return new Date(NaN);
    return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  }
  const pad = (n) => String(n).padStart(2, "0");
  function toLocalIso(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function fmtShort(iso) {
    const d = parseDate(iso);
    return `${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）`;
  }
  function fmtLong(iso) {
    const d = parseDate(iso);
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}（${WD[d.getDay()]}）${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function fmtTime(iso) {
    const d = parseDate(iso);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }
  const nowIso = () => toLocalIso(new Date());
  const isClosed = (r) => parseDate(r.deadline) < new Date();
  const daysLeft = (r) => (parseDate(r.deadline) - new Date()) / 86400000;

  const total = (r) => r.roles.reduce((a, x) => a + (+x.capacity || 0), 0);
  const filled = (r) => r.roles.reduce((a, x) => a + (+x.filled || 0), 0);
  const remain = (r) => Math.max(0, total(r) - filled(r));
  const placeLabel = (p) => (p.type === "online" ? `オンライン（${p.tool || "未定"}）` : p.name || "未定");
  const orgSub = (o) => [o.school, o.dept, o.grade].filter(Boolean).join(" ");
  const orgLine = (o) => `${orgSub(o)}・${o.name}`;
  const initial = (name) => (name || "?").trim().charAt(0) || "?";
  const getR = (id) => store.recruitments.find((r) => r.id === id);
  const isMine = (r) => r.organizer && r.organizer.isMe;
  const myApp = (rid) => store.applications.find((a) => a.recruitmentId === rid);

  function catTag(cat) {
    const c = CAT_COLORS[cat] || CAT_COLORS["その他"];
    return `<span class="tag" style="background:${c.bg};color:${c.fg}">${esc(cat)}</span>`;
  }
  function deadlineTag(r) {
    if (isClosed(r)) return `<span class="tag tag-closed">締切済み</span>`;
    const dl = daysLeft(r);
    const d = parseDate(r.deadline);
    if (d.toDateString() === new Date().toDateString()) return `<span class="tag tag-deadline">今日締切</span>`;
    return `<span class="tag tag-deadline">締切 ${fmtShort(r.deadline)}${dl < 3 ? " 間近" : ""}</span>`;
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- Navigation ---------- */
  // history.state.depth = how many in-app entries are behind this one
  let navDepth = 0;
  let replacing = false;
  function go(hash) { location.hash = hash; }
  function replaceTo(hash) { replacing = true; location.replace(hash); }
  function back(fallback = "#/") {
    if (navDepth > 0) history.back();
    else replaceTo(fallback);
  }

  function tabbar(active) {
    const tabs = [
      ["home", "#/", "ホーム", I.home],
      ["search", "#/search", "さがす", I.search],
      ["new", "#/new", "募集する", I.plus],
      ["messages", "#/messages", "メッセージ", I.msg],
      ["me", "#/me", "マイページ", I.user],
    ];
    const unread = unreadCount();
    return `<nav class="tabbar fixed-bottom" aria-label="メインメニュー">${tabs
      .map(
        ([k, href, label, icon]) =>
          `<a class="tab ${k === active ? "active" : ""}" href="${href}" ${k === active ? 'aria-current="page"' : ""}>
            <span style="position:relative">${icon}${k === "messages" && unread ? '<i class="unread-dot" style="position:absolute;top:-1px;right:-3px"></i>' : ""}</span>${label}</a>`
      )
      .join("")}</nav>`;
  }

  /* ---------- Card ---------- */
  function card(r, extra = "") {
    const applied = myApp(r.id);
    return `<a class="card" href="#/r/${esc(r.id)}">
      <div class="card-top"><div class="tags">${catTag(r.category)}${isMine(r) ? '<span class="tag tag-mine">自分の募集</span>' : ""}</div>${deadlineTag(r)}</div>
      <h3 class="card-title">${esc(r.title)}</h3>
      <p class="card-org">${esc(orgLine(r.organizer))}</p>
      <p class="card-label">募集枠</p>
      <div class="slots">${r.roles
        .map(
          (x, i) =>
            `<div class="slot"><span>${i + 1}. ${esc(x.name)}</span><span class="slot-count ${x.filled >= x.capacity ? "full" : ""}">${x.filled} / ${x.capacity}人</span></div>`
        )
        .join("")}</div>
      <div class="card-meta"><span><b>場所</b>${esc(placeLabel(r.place))}</span><span><b>募集</b>${total(r)}人</span>${applied ? '<span class="card-badge">応募済み</span>' : ""}</div>
      ${extra}
    </a>`;
  }

  function sortList(list, sort) {
    const open = list.filter((r) => !isClosed(r));
    const closed = list.filter(isClosed);
    if (sort === "new") open.sort((a, b) => parseDate(b.createdAt) - parseDate(a.createdAt));
    else open.sort((a, b) => parseDate(a.deadline) - parseDate(b.deadline));
    closed.sort((a, b) => parseDate(b.deadline) - parseDate(a.deadline));
    return open.concat(closed);
  }

  function matchKeyword(r, q) {
    if (!q) return true;
    const hay = [r.title, r.description, r.category, r.organizer.name, r.organizer.school, r.organizer.dept, placeLabel(r.place), ...r.roles.map((x) => x.name)]
      .join(" ")
      .toLowerCase();
    return q
      .toLowerCase()
      .split(/[\s　]+/)
      .filter(Boolean)
      .every((w) => hay.includes(w));
  }

  function emptyList(msg) {
    return `<div class="empty"><div class="em-icon">🔍</div>${msg}</div>`;
  }

  /* ---------- Screen: Home ---------- */
  const homeState = { q: "", cat: "すべて", sort: "deadline" };

  function renderHome() {
    const me = store.me;
    app.innerHTML = `<div class="screen screen-enter">
      <header class="home-header">
        <div><h1 class="brand">ハチコネ</h1><p class="brand-sub">八王子の学生をつなぐ募集アプリ</p></div>
        <a class="avatar" href="#/me" aria-label="マイページ">${esc(initial(me.name))}</a>
      </header>
      <div class="search">${I.search.replace("<svg", '<svg width="18" height="18"')}
        <input id="q" type="search" placeholder="キーワード・学校名で募集をさがす" value="${esc(homeState.q)}" enterkeyhint="search" aria-label="募集をさがす">
      </div>
      <div class="chips" role="group" aria-label="カテゴリ">
        ${["すべて", "共同制作", "遊び", "研究協力", "勉強会"].map((c) => `<button class="chip" data-cat="${c}" aria-pressed="${homeState.cat === c}">${c}</button>`).join("")}
      </div>
      <div class="section-head"><h2 id="list-head">新着の募集</h2><button class="link-btn" id="sort">${I.sort}<span></span></button></div>
      <div class="list" id="list"></div>
    </div>
    <a class="fab" href="#/new">＋ 募集する</a>
    ${tabbar("home")}`;

    const update = () => {
      let list = store.recruitments.filter((r) => matchKeyword(r, homeState.q));
      if (homeState.cat !== "すべて") list = list.filter((r) => r.category === homeState.cat);
      list = sortList(list, homeState.sort);
      $("#list").innerHTML = list.length
        ? list.map((r) => card(r)).join("")
        : emptyList("条件に合う募集が見つかりませんでした。<br>キーワードやカテゴリを変えてみてください。");
      $("#sort span").textContent = homeState.sort === "deadline" ? "締切が近い順" : "新着順";
      $("#list-head").textContent = homeState.q || homeState.cat !== "すべて" ? `募集 ${list.length}件` : "新着の募集";
      $$(".chip", app).forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === homeState.cat));
    };
    update();

    $("#q").addEventListener("input", (e) => { homeState.q = e.target.value; update(); });
    $$(".chip", app).forEach((b) => b.addEventListener("click", () => { homeState.cat = b.dataset.cat; update(); }));
    $("#sort").addEventListener("click", () => { homeState.sort = homeState.sort === "deadline" ? "new" : "deadline"; update(); });
  }

  /* ---------- Screen: Search ---------- */
  const searchState = { q: "", cat: "すべて", place: "all", deadline: "all", school: "all", open: false };

  function renderSearch() {
    const schools = [...new Set(store.recruitments.map((r) => r.organizer.school).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ja"));
    const chipGroup = (key, opts) =>
      `<div class="chips wrap">${opts.map(([v, l]) => `<button class="chip" data-key="${key}" data-val="${esc(v)}" aria-pressed="${searchState[key] === v}">${esc(l)}</button>`).join("")}</div>`;

    app.innerHTML = `<div class="screen screen-enter">
      <header class="page-head"><h1>さがす</h1><p>条件をしぼって、ぴったりの募集を見つけよう</p></header>
      <div class="search">${I.search.replace("<svg", '<svg width="18" height="18"')}
        <input id="sq" type="search" placeholder="キーワード・学校名・役割名" value="${esc(searchState.q)}" enterkeyhint="search" aria-label="キーワード">
      </div>
      <div class="filter-box">
        <div><span class="label">カテゴリ</span>${chipGroup("cat", [["すべて", "すべて"], ...CATEGORIES.map((c) => [c, c])])}</div>
        <div><span class="label">集まる場所</span>${chipGroup("place", [["all", "すべて"], ["online", "オンライン"], ["offline", "対面"]])}</div>
        <div><span class="label">締め切り</span>${chipGroup("deadline", [["all", "すべて"], ["3", "3日以内"], ["7", "1週間以内"], ["31", "1か月以内"]])}</div>
        <div><label class="label" for="school">主催者の学校</label>
          <select id="school" class="input select"><option value="all">すべての学校</option>${schools
            .map((s) => `<option value="${esc(s)}" ${searchState.school === s ? "selected" : ""}>${esc(s)}</option>`)
            .join("")}</select></div>
        <label class="toggle-row"><span>空きがある募集だけ</span><span class="switch"><input type="checkbox" id="open" ${searchState.open ? "checked" : ""}><span></span></span></label>
      </div>
      <div class="section-head"><p class="result-count" id="count"></p><button class="link-btn" id="clear">条件をクリア</button></div>
      <div class="list" id="slist"></div>
    </div>${tabbar("search")}`;

    const update = () => {
      const s = searchState;
      let list = store.recruitments.filter((r) => matchKeyword(r, s.q));
      if (s.cat !== "すべて") list = list.filter((r) => r.category === s.cat);
      if (s.place !== "all") list = list.filter((r) => r.place.type === s.place);
      if (s.deadline !== "all") list = list.filter((r) => !isClosed(r) && daysLeft(r) <= +s.deadline);
      if (s.school !== "all") list = list.filter((r) => r.organizer.school === s.school);
      if (s.open) list = list.filter((r) => !isClosed(r) && remain(r) > 0);
      list = sortList(list, "deadline");
      $("#count").innerHTML = `<b>${list.length}</b> 件の募集`;
      $("#slist").innerHTML = list.length ? list.map((r) => card(r)).join("") : emptyList("条件に合う募集がありません。<br>条件をゆるめてみてください。");
      $$(".chip", app).forEach((b) => b.setAttribute("aria-pressed", searchState[b.dataset.key] === b.dataset.val));
    };
    update();

    $("#sq").addEventListener("input", (e) => { searchState.q = e.target.value; update(); });
    $$(".chip", app).forEach((b) => b.addEventListener("click", () => { searchState[b.dataset.key] = b.dataset.val; update(); }));
    $("#school").addEventListener("change", (e) => { searchState.school = e.target.value; update(); });
    $("#open").addEventListener("change", (e) => { searchState.open = e.target.checked; update(); });
    $("#clear").addEventListener("click", () => {
      Object.assign(searchState, { q: "", cat: "すべて", place: "all", deadline: "all", school: "all", open: false });
      renderSearch();
    });
  }

  /* ---------- Screen: Detail ---------- */
  function renderDetail(id) {
    const r = getR(id);
    if (!r) return renderNotFound();
    const applied = myApp(r.id);
    const closed = isClosed(r);
    const mine = isMine(r);
    const o = r.organizer;
    const placeNote = r.place.type === "online" ? r.place.note : "";

    let actions;
    if (mine) {
      actions = `<button class="btn btn-danger" id="del">削除する</button><a class="btn btn-primary" href="#/messages">メッセージを見る</a>`;
    } else if (applied) {
      actions = `<button class="btn btn-secondary" id="ask">質問する</button><button class="btn btn-done" id="cancel">応募済み ✓（取り消す）</button>`;
    } else if (closed) {
      actions = `<button class="btn btn-secondary" id="ask">質問する</button><button class="btn btn-primary" disabled>締め切りました</button>`;
    } else if (remain(r) === 0) {
      actions = `<button class="btn btn-secondary" id="ask">質問する</button><button class="btn btn-primary" disabled>満員です</button>`;
    } else {
      actions = `<button class="btn btn-secondary" id="ask">質問する</button><button class="btn btn-primary" id="apply">応募する</button>`;
    }

    app.innerHTML = `<div class="screen has-bottom-bar screen-enter">
      <header class="navbar">
        <button class="nav-btn" id="back" aria-label="戻る">${I.back}</button>
        <h1>募集詳細</h1>
        <button class="nav-btn right" id="share">共有</button>
      </header>
      <article class="detail">
        <div class="tags">${catTag(r.category)}${deadlineTag(r)}</div>
        <h2 class="page-title">${esc(r.title)}</h2>

        <div class="org-card">
          <span class="avatar lg">${esc(initial(o.name))}</span>
          <div><p class="org-name">${esc(o.name)}${mine ? '<span class="applied-mark">あなた</span>' : ""}</p>
          <p class="org-sub">${esc(orgSub(o))}${o.lab ? ` ${esc(o.lab)}` : ""}</p></div>
        </div>

        <dl class="info-box">
          <div class="info-row"><dt>締め切り</dt><dd>${fmtLong(r.deadline)}</dd></div>
          <div class="info-row"><dt>集まる場所</dt><dd>${esc(placeLabel(r.place))}${placeNote ? `<small>${esc(placeNote)}</small>` : ""}</dd></div>
          <div class="info-row"><dt>募集人数</dt><dd>${total(r)}人（残り${remain(r)}枠）</dd></div>
          <div class="info-row"><dt>対象</dt><dd>${esc(r.target || DEFAULT_TARGET)}</dd></div>
        </dl>

        <h3 class="h-section">募集内容</h3>
        <p class="body-text">${esc(r.description || "（説明はありません）")}</p>

        <h3 class="h-section">募集枠</h3>
        <div class="role-cards">${r.roles
          .map((x, i) => {
            const pct = x.capacity ? Math.min(100, (x.filled / x.capacity) * 100) : 0;
            const mineRole = applied && applied.roleIndex === i;
            return `<div class="role-card">
              <div class="row"><span>${i + 1}. ${esc(x.name)}${mineRole ? '<span class="applied-mark">応募中</span>' : ""}</span><span class="slot-count ${x.filled >= x.capacity ? "full" : ""}">${x.filled} / ${x.capacity}人</span></div>
              ${x.note ? `<p class="note">${esc(x.note)}</p>` : ""}
              <div class="progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
            </div>`;
          })
          .join("")}</div>
      </article>
    </div>
    <div class="bottom-bar fixed-bottom">${actions}</div>`;

    $("#back").addEventListener("click", () => back("#/"));
    $("#share").addEventListener("click", () => share(r));
    $("#ask") && $("#ask").addEventListener("click", () => askSheet(r));
    $("#apply") && $("#apply").addEventListener("click", () => applySheet(r));
    $("#cancel") && $("#cancel").addEventListener("click", () => cancelSheet(r));
    $("#del") && $("#del").addEventListener("click", () => deleteSheet(r));
  }

  async function share(r) {
    const url = location.href;
    if (navigator.share) {
      try { await navigator.share({ title: `${r.title}｜ハチコネ`, url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); toast("リンクをコピーしました"); }
    catch (e) { toast("このページのURLを共有してください"); }
  }

  /* ---------- Sheets ---------- */
  function sheet(html, onMount) {
    const bd = document.createElement("div");
    bd.className = "sheet-backdrop";
    bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grabber"></div>${html}</div>`;
    document.body.appendChild(bd);
    document.body.style.overflow = "hidden";
    const close = () => {
      bd.remove();
      document.body.style.overflow = "";
      window.removeEventListener("hashchange", close);
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    bd.addEventListener("click", (e) => { if (e.target === bd) close(); });
    $$("[data-close]", bd).forEach((b) => b.addEventListener("click", close));
    window.addEventListener("hashchange", close);
    document.addEventListener("keydown", onKey);
    onMount && onMount(bd, close);
    const f = $("input:not([disabled]), textarea, button.btn-primary", bd);
    f && setTimeout(() => f.focus({ preventScroll: true }), 50);
    return close;
  }

  function applySheet(r) {
    const firstOpen = r.roles.findIndex((x) => x.filled < x.capacity);
    sheet(
      `<h2>応募する枠を選ぶ</h2>
      <p class="sheet-sub">${esc(r.title)}</p>
      <form class="sheet-body" id="apply-form">
        <div class="radio-list">${r.roles
          .map((x, i) => {
            const full = x.filled >= x.capacity;
            return `<label class="radio ${full ? "disabled" : ""}"><input type="radio" name="role" value="${i}" ${full ? "disabled" : ""} ${i === firstOpen ? "checked" : ""}>
              <span class="r-main"><span class="r-name">${i + 1}. ${esc(x.name)}</span>${x.note ? `<span class="r-note" style="display:block">${esc(x.note)}</span>` : ""}</span>
              <span class="slot-count ${full ? "full" : ""}">${full ? "満員" : `${x.filled} / ${x.capacity}人`}</span></label>`;
          })
          .join("")}</div>
        <div class="field"><label for="apply-msg">主催者へのひとこと <span class="req">任意</span></label>
          <textarea id="apply-msg" class="input" style="min-height:80px" placeholder="例：はじめまして！ドット絵は未経験ですが、ぜひ挑戦したいです。"></textarea></div>
        <div class="sheet-actions"><button type="button" class="btn btn-secondary" data-close>やめる</button><button type="submit" class="btn btn-primary">応募する</button></div>
      </form>`,
      (bd, close) => {
        $("#apply-form", bd).addEventListener("submit", (e) => {
          e.preventDefault();
          const sel = $("input[name=role]:checked", bd);
          if (!sel) { toast("応募する枠を選んでください"); return; }
          const idx = +sel.value;
          const role = r.roles[idx];
          if (role.filled >= role.capacity) { toast("この枠は満員です"); return; }
          role.filled += 1;
          store.applications.push({ recruitmentId: r.id, roleIndex: idx, at: nowIso() });
          const note = $("#apply-msg", bd).value.trim();
          pushMsg(r.id, "system", `「${role.name}」に応募しました`);
          if (note) pushMsg(r.id, "me", note);
          save();
          autoReply(r, "apply");
          close();
          renderDetail(r.id);
          sheet(
            `<div class="center"><div class="success-icon">${I.check}</div>
              <h2>応募しました！</h2>
              <p class="sheet-sub">「${esc(role.name)}」に応募しました。<br>主催者からのメッセージを待ちましょう。</p></div>
              <div class="sheet-actions"><button class="btn btn-secondary" data-close>閉じる</button><a class="btn btn-primary" href="#/messages/${esc(r.id)}">メッセージへ</a></div>`
          );
        });
      }
    );
  }

  function cancelSheet(r) {
    const a = myApp(r.id);
    const role = r.roles[a.roleIndex];
    sheet(
      `<h2>応募を取り消しますか？</h2>
      <p class="sheet-sub">「${esc(role ? role.name : "")}」への応募を取り消します。</p>
      <div class="sheet-actions"><button class="btn btn-secondary" data-close>やめる</button><button class="btn btn-primary" id="do-cancel" style="background:var(--danger)">取り消す</button></div>`,
      (bd, close) => {
        $("#do-cancel", bd).addEventListener("click", () => {
          if (role) role.filled = Math.max(0, role.filled - 1);
          store.applications = store.applications.filter((x) => x !== a);
          pushMsg(r.id, "system", "応募を取り消しました");
          save();
          close();
          renderDetail(r.id);
          toast("応募を取り消しました");
        });
      }
    );
  }

  function deleteSheet(r) {
    sheet(
      `<h2>この募集を削除しますか？</h2>
      <p class="sheet-sub">「${esc(r.title)}」を削除します。元に戻せません。</p>
      <div class="sheet-actions"><button class="btn btn-secondary" data-close>やめる</button><button class="btn btn-primary" id="do-del" style="background:var(--danger)">削除する</button></div>`,
      (bd, close) => {
        $("#do-del", bd).addEventListener("click", () => {
          store.recruitments = store.recruitments.filter((x) => x.id !== r.id);
          store.applications = store.applications.filter((x) => x.recruitmentId !== r.id);
          delete store.threads[r.id];
          save();
          close();
          replaceTo("#/me");
          toast("募集を削除しました");
        });
      }
    );
  }

  function askSheet(r) {
    sheet(
      `<h2>${esc(r.organizer.name)}さんに質問する</h2>
      <p class="sheet-sub">応募の前に、気になることを聞いてみましょう。</p>
      <form class="sheet-body" id="ask-form">
        <textarea id="ask-msg" class="input" placeholder="例：作業は週に何時間くらいを想定していますか？" required></textarea>
        <div class="sheet-actions" style="margin-top:6px"><button type="button" class="btn btn-secondary" data-close>やめる</button><button type="submit" class="btn btn-primary">送信する</button></div>
      </form>`,
      (bd, close) => {
        $("#ask-form", bd).addEventListener("submit", (e) => {
          e.preventDefault();
          const text = $("#ask-msg", bd).value.trim();
          if (!text) { toast("質問を入力してください"); return; }
          pushMsg(r.id, "me", text);
          save();
          autoReply(r, "question");
          close();
          go(`#/messages/${r.id}`);
        });
      }
    );
  }

  /* ---------- Messages ---------- */
  function pushMsg(rid, from, text) {
    (store.threads[rid] = store.threads[rid] || []).push({ from, text, at: nowIso() });
    if (from !== "org") store.read[rid] = store.threads[rid].length;
  }
  function unreadCount() {
    return Object.keys(store.threads).filter((rid) => (store.threads[rid] || []).length > (store.read[rid] || 0)).length;
  }
  const REPLIES = {
    question: [
      "質問ありがとうございます！{name}です。気軽に聞いてもらえて嬉しいです。詳しくお答えしますね。",
      "ありがとうございます！初めての人も多いので安心してください。ほかにも気になることがあれば何でもどうぞ。",
    ],
    apply: [
      "応募ありがとうございます！{name}です。よろしくお願いします。日程などの詳細はこちらで相談させてください。",
    ],
    chat: ["了解です！ありがとうございます。", "なるほど、確認しますね！", "いいですね！それでいきましょう。"],
  };
  function autoReply(r, kind) {
    if (isMine(r)) return;
    const list = REPLIES[kind] || REPLIES.chat;
    const text = list[Math.floor(Math.random() * list.length)].replace("{name}", r.organizer.name);
    setTimeout(() => {
      if (!getR(r.id)) return;
      pushMsg(r.id, "org", text);
      const onThread = location.hash === `#/messages/${r.id}`;
      if (onThread) store.read[r.id] = store.threads[r.id].length;
      save();
      if (onThread) renderThread(r.id, true);
      else {
        toast(`${r.organizer.name}さんから返信が届きました`);
        const tb = $(".tabbar");
        if (tb) tb.outerHTML = tabbar(currentTab());
      }
    }, 1400);
  }
  function currentTab() {
    const h = location.hash;
    if (h.startsWith("#/search")) return "search";
    if (h.startsWith("#/messages")) return "messages";
    if (h.startsWith("#/me")) return "me";
    return "home";
  }

  function renderMessages() {
    const ids = Object.keys(store.threads)
      .filter((rid) => getR(rid) && store.threads[rid].length)
      .sort((a, b) => parseDate(store.threads[b].at(-1).at) - parseDate(store.threads[a].at(-1).at));
    app.innerHTML = `<div class="screen screen-enter">
      <header class="page-head"><h1>メッセージ</h1><p>質問や応募のやりとり</p></header>
      ${
        ids.length
          ? `<div class="thread-list">${ids
              .map((rid) => {
                const r = getR(rid);
                const last = store.threads[rid].at(-1);
                const unread = store.threads[rid].length > (store.read[rid] || 0);
                return `<a class="thread-item" href="#/messages/${esc(rid)}">
                  <span class="avatar">${esc(initial(r.organizer.name))}</span>
                  <div class="thread-body">
                    <div class="thread-top"><span class="thread-name">${esc(r.organizer.name)}</span><span class="thread-time">${fmtTime(last.at)}</span></div>
                    <p class="thread-title">${esc(r.title)}</p>
                    <p class="thread-last">${last.from === "me" ? "あなた：" : ""}${esc(last.text)}</p>
                  </div>${unread ? '<i class="unread-dot"></i>' : ""}</a>`;
              })
              .join("")}</div>`
          : `<div class="empty"><div class="em-icon">💬</div>まだメッセージはありません。<br>気になる募集に質問してみましょう。<br><a class="btn btn-primary" href="#/">募集をさがす</a></div>`
      }
    </div>${tabbar("messages")}`;
  }

  function renderThread(rid, keepScroll) {
    const r = getR(rid);
    if (!r) return renderNotFound();
    const msgs = store.threads[rid] || [];
    store.read[rid] = msgs.length;
    save();
    const draft = keepScroll && $("#composer-text") ? $("#composer-text").value : "";
    app.innerHTML = `<div class="screen no-pad ${keepScroll ? "" : "screen-enter"}">
      <header class="navbar">
        <button class="nav-btn" id="back" aria-label="戻る">${I.back}</button>
        <h1>${esc(r.organizer.name)}</h1><span></span>
      </header>
      <a class="chat-ref" href="#/r/${esc(r.id)}">${catTag(r.category)}<div style="min-width:0;flex:1"><b>${esc(r.title)}</b><span>${esc(orgSub(r.organizer))}</span></div>${I.chev}</a>
      <div class="chat" id="chat">
        ${msgs.length ? "" : `<p class="msg-system">${esc(r.organizer.name)}さんに質問してみましょう</p>`}
        ${msgs
          .map((m) =>
            m.from === "system"
              ? `<p class="msg-system">${esc(m.text)}</p>`
              : `<div class="msg ${m.from}"><div class="bubble">${esc(m.text)}</div><time>${fmtTime(m.at)}</time></div>`
          )
          .join("")}
      </div>
    </div>
    <form class="composer fixed-bottom" id="composer">
      <textarea id="composer-text" rows="1" placeholder="メッセージを入力" aria-label="メッセージ">${esc(draft)}</textarea>
      <button class="send-btn" type="submit" aria-label="送信" ${draft.trim() ? "" : "disabled"}>${I.send}</button>
    </form>`;
    window.scrollTo(0, document.body.scrollHeight);

    $("#back").addEventListener("click", () => back("#/messages"));
    const ta = $("#composer-text");
    const btn = $(".send-btn");
    const grow = () => { ta.style.height = "auto"; ta.style.height = Math.min(120, ta.scrollHeight) + "px"; btn.disabled = !ta.value.trim(); };
    ta.addEventListener("input", grow);
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && window.matchMedia("(hover: hover)").matches) {
        e.preventDefault();
        $("#composer").requestSubmit();
      }
    });
    $("#composer").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text) return;
      pushMsg(rid, "me", text);
      save();
      ta.value = "";
      renderThread(rid, true);
      $("#composer-text").focus();
      autoReply(r, "chat");
    });
  }

  /* ---------- Screen: Create ---------- */
  function defaultForm() {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    d.setHours(23, 59, 0, 0);
    return {
      title: "",
      category: "共同制作",
      roles: [{ name: "", capacity: 1, note: "" }],
      placeType: "online",
      onlineTool: "Zoom",
      offlineName: "",
      deadline: toLocalIso(d),
      description: "",
      target: DEFAULT_TARGET,
    };
  }
  let form = null;
  let formDirty = false;

  function renderCreate() {
    form = store.draft ? clone(store.draft) : defaultForm();
    formDirty = false;
    const fromDraft = !!store.draft;

    app.innerHTML = `<div class="screen has-bottom-bar screen-enter">
      <header class="navbar">
        <button class="nav-btn" id="close" aria-label="閉じる">${I.close}</button>
        <h1>募集を作成</h1>
        <button class="nav-btn right primary" id="draft">下書き保存</button>
      </header>
      <form class="form" id="create-form" novalidate>
        ${fromDraft ? `<p class="help" style="margin:0">下書きを読み込みました。<button type="button" class="link-btn" id="discard" style="display:inline">破棄する</button></p>` : ""}
        <div class="field">
          <label for="f-title">タイトル <span class="req">必須</span></label>
          <input id="f-title" class="input" maxlength="60" placeholder="例：インディーゲームを共同開発しませんか" value="${esc(form.title)}">
          <p class="err" id="e-title" hidden></p>
        </div>
        <div class="field">
          <span class="label">カテゴリ</span>
          <div class="chips wrap" id="f-cat">${CATEGORIES.map((c) => `<button type="button" class="chip" data-cat="${c}" aria-pressed="${form.category === c}">${c}</button>`).join("")}</div>
        </div>
        <div class="field">
          <span class="label">募集枠 <span class="hint">役割ごとに人数を設定</span></span>
          <div class="role-rows" id="roles"></div>
          <button type="button" class="add-role" id="add-role">＋ 募集枠を追加</button>
          <p class="total" id="total"></p>
          <p class="err" id="e-roles" hidden></p>
        </div>
        <div class="field">
          <span class="label">集まる場所</span>
          <div class="segment" role="group" aria-label="集まる場所の種類">
            <button type="button" data-place="online">オンライン</button><button type="button" data-place="offline">対面</button>
          </div>
          <input id="f-place" class="input">
          <p class="help" id="place-help"></p>
          <p class="err" id="e-place" hidden></p>
        </div>
        <div class="field">
          <label for="f-deadline">応募締め切り <span class="req">必須</span></label>
          <input id="f-deadline" class="input" type="datetime-local" value="${esc(form.deadline)}">
          <p class="err" id="e-deadline" hidden></p>
        </div>
        <div class="field">
          <label for="f-target">対象</label>
          <input id="f-target" class="input" value="${esc(form.target)}" placeholder="${DEFAULT_TARGET}">
        </div>
        <div class="field">
          <label for="f-desc">説明</label>
          <textarea id="f-desc" class="input" placeholder="どんなことをするのか、どんな人に来てほしいかを書きましょう">${esc(form.description)}</textarea>
        </div>
      </form>
    </div>
    <div class="bottom-bar fixed-bottom"><button class="btn btn-primary btn-block" id="publish">募集を公開する</button></div>`;

    const dirty = () => { formDirty = true; };
    const bind = (sel, key) => $(sel).addEventListener("input", (e) => { form[key] = e.target.value; dirty(); });
    bind("#f-title", "title");
    bind("#f-deadline", "deadline");
    bind("#f-target", "target");
    bind("#f-desc", "description");

    $$("#f-cat .chip").forEach((b) =>
      b.addEventListener("click", () => {
        form.category = b.dataset.cat;
        $$("#f-cat .chip").forEach((x) => x.setAttribute("aria-pressed", x === b));
        dirty();
      })
    );

    // place
    const placeUI = () => {
      $$(".segment button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.place === form.placeType));
      const inp = $("#f-place");
      if (form.placeType === "online") {
        inp.value = form.onlineTool;
        inp.placeholder = "使うツール（例：Zoom、Discord）";
        $("#place-help").textContent = "URLは参加確定後に共有されます。対面の例：八王子駅周辺のカラオケ、会議室を借りて哲学カフェ など";
      } else {
        inp.value = form.offlineName;
        inp.placeholder = "場所（例：八王子駅周辺、学内 実験室）";
        $("#place-help").textContent = "詳しい場所は参加確定後に伝えるのがおすすめです。";
      }
    };
    $$(".segment button").forEach((b) => b.addEventListener("click", () => { form.placeType = b.dataset.place; placeUI(); dirty(); }));
    $("#f-place").addEventListener("input", (e) => {
      if (form.placeType === "online") form.onlineTool = e.target.value;
      else form.offlineName = e.target.value;
      dirty();
    });
    placeUI();

    renderRoles();
    $("#add-role").addEventListener("click", () => {
      if (form.roles.length >= 10) { toast("募集枠は10個までです"); return; }
      form.roles.push({ name: "", capacity: 1, note: "" });
      renderRoles();
      dirty();
      const inputs = $$("#roles input.name");
      inputs[inputs.length - 1].focus();
    });

    $("#close").addEventListener("click", () => {
      if (formDirty && !confirm("保存していない内容があります。閉じてもよいですか？")) return;
      back("#/");
    });
    $("#draft").addEventListener("click", () => {
      store.draft = clone(form);
      save();
      formDirty = false;
      toast("下書きを保存しました");
    });
    $("#discard") &&
      $("#discard").addEventListener("click", () => {
        store.draft = null;
        save();
        renderCreate();
        toast("下書きを破棄しました");
      });
    $("#publish").addEventListener("click", publish);
  }

  function renderRoles() {
    const wrap = $("#roles");
    wrap.innerHTML = form.roles
      .map(
        (x, i) => `<div class="role-row" data-i="${i}">
        <div class="main">
          <span class="num">${i + 1}.</span>
          <input class="name" placeholder="役割名（例：イラストレーター）" value="${esc(x.name)}" maxlength="30" aria-label="${i + 1}番目の役割名">
          <div class="stepper">
            <button type="button" class="step minus" aria-label="人数を減らす" ${x.capacity <= 1 ? "disabled" : ""}>−</button>
            <span class="step-val">${x.capacity}人</span>
            <button type="button" class="step plus" aria-label="人数を増やす" ${x.capacity >= 99 ? "disabled" : ""}>＋</button>
          </div>
          ${form.roles.length > 1 ? `<button type="button" class="row-del" aria-label="この枠を削除">${I.x}</button>` : ""}
        </div>
        <input class="note" placeholder="補足（任意）例：未経験OK" value="${esc(x.note || "")}" maxlength="60" aria-label="${i + 1}番目の補足">
      </div>`
      )
      .join("");
    $("#total").innerHTML = `合計 <b>${form.roles.reduce((a, x) => a + x.capacity, 0)}</b>人`;

    $$(".role-row", wrap).forEach((row) => {
      const i = +row.dataset.i;
      $("input.name", row).addEventListener("input", (e) => { form.roles[i].name = e.target.value; row.classList.remove("invalid"); formDirty = true; });
      $("input.note", row).addEventListener("input", (e) => { form.roles[i].note = e.target.value; formDirty = true; });
      $(".minus", row).addEventListener("click", () => { form.roles[i].capacity = Math.max(1, form.roles[i].capacity - 1); renderRoles(); formDirty = true; });
      $(".plus", row).addEventListener("click", () => { form.roles[i].capacity = Math.min(99, form.roles[i].capacity + 1); renderRoles(); formDirty = true; });
      const del = $(".row-del", row);
      del && del.addEventListener("click", () => { form.roles.splice(i, 1); renderRoles(); formDirty = true; });
    });
  }

  function setErr(key, msg) {
    const el = $(`#e-${key}`);
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || "";
    const inp = { title: "#f-title", place: "#f-place", deadline: "#f-deadline" }[key];
    if (inp) $(inp).classList.toggle("invalid", !!msg);
  }

  function publish() {
    let ok = true;
    let firstBad = null;
    const fail = (key, msg, el) => { setErr(key, msg); ok = false; firstBad = firstBad || el; };
    ["title", "roles", "place", "deadline"].forEach((k) => setErr(k, ""));

    if (!form.title.trim()) fail("title", "タイトルを入力してください", $("#f-title"));
    const badRoles = form.roles.map((x, i) => (!x.name.trim() ? i : -1)).filter((i) => i >= 0);
    if (badRoles.length) {
      badRoles.forEach((i) => $$(".role-row")[i].classList.add("invalid"));
      fail("roles", "役割名を入力してください", $$(".role-row input.name")[badRoles[0]]);
    }
    const placeVal = (form.placeType === "online" ? form.onlineTool : form.offlineName).trim();
    if (!placeVal) fail("place", form.placeType === "online" ? "使うツールを入力してください" : "集まる場所を入力してください", $("#f-place"));
    const dl = parseDate(form.deadline);
    if (isNaN(dl)) fail("deadline", "締め切り日時を入力してください", $("#f-deadline"));
    else if (dl < new Date()) fail("deadline", "締め切りは今より後の日時にしてください", $("#f-deadline"));

    if (!ok) {
      firstBad && firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("入力内容を確認してください");
      return;
    }

    const r = {
      id: "u" + Date.now().toString(36),
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      roles: form.roles.map((x) => ({ name: x.name.trim(), capacity: x.capacity, filled: 0, note: (x.note || "").trim() })),
      place: form.placeType === "online" ? { type: "online", tool: placeVal, note: "URLは参加確定後に共有" } : { type: "offline", name: placeVal },
      deadline: form.deadline,
      target: form.target.trim() || DEFAULT_TARGET,
      organizer: { ...store.me, isMe: true },
      createdAt: nowIso(),
    };
    store.recruitments.unshift(r);
    store.draft = null;
    save();
    formDirty = false;
    replaceTo(`#/r/${r.id}`);
    setTimeout(() => toast("募集を公開しました！"), 60);
  }

  /* ---------- Screen: My page ---------- */
  function renderMe() {
    const me = store.me;
    const mine = store.recruitments.filter(isMine);
    const applied = store.applications.map((a) => ({ a, r: getR(a.recruitmentId) })).filter((x) => x.r);
    app.innerHTML = `<div class="screen screen-enter">
      <header class="page-head"><h1>マイページ</h1></header>
      <div class="profile">
        <span class="avatar xl">${esc(initial(me.name))}</span>
        <div style="min-width:0"><p class="name">${esc(me.name)}</p><p class="sub">${esc(orgSub(me))}</p></div>
        <button class="edit" id="edit">編集</button>
      </div>
      <div class="stats">
        <div class="stat"><b>${mine.length}</b><span>自分の募集</span></div>
        <div class="stat"><b>${applied.length}</b><span>応募中</span></div>
        <div class="stat"><b>${Object.keys(store.threads).filter((k) => getR(k) && store.threads[k].length).length}</b><span>やりとり</span></div>
      </div>

      ${
        store.draft
          ? `<div class="section-head"><h2>下書き</h2></div>
             <div class="menu"><a class="menu-item" href="#/new"><span>${esc(store.draft.title || "（タイトル未入力）")}<br><small>続きを編集する</small></span>${I.chev}</a></div>`
          : ""
      }

      <div class="section-head"><h2>自分の募集</h2><a class="link-btn" href="#/new">＋ 新しく募集する</a></div>
      <div class="list">${mine.length ? mine.map((r) => card(r)).join("") : `<div class="empty" style="padding:20px">まだ募集を出していません。</div>`}</div>

      <div class="section-head"><h2>応募した募集</h2></div>
      <div class="list">${
        applied.length
          ? applied.map(({ a, r }) => card(r, `<p class="applied-role">あなたの応募枠：${a.roleIndex + 1}. ${esc((r.roles[a.roleIndex] || {}).name || "")}</p>`)).join("")
          : `<div class="empty" style="padding:20px">まだ応募していません。</div>`
      }</div>

      <div class="section-head"><h2>その他</h2></div>
      <div class="menu">
        <button class="menu-item" id="about"><span>ハチコネについて</span>${I.chev}</button>
        <button class="menu-item danger" id="reset"><span>テストデータに戻す<br><small>応募・メッセージ・作った募集をすべて消して最初の状態にします</small></span></button>
      </div>
      <p class="footer-note">ハチコネ デモ版 ／ 価値創造演習 T17<br>データはこのブラウザ内にのみ保存されます。</p>
    </div>${tabbar("me")}`;

    $("#edit").addEventListener("click", profileSheet);
    $("#about").addEventListener("click", () =>
      sheet(`<h2>ハチコネについて</h2>
        <p class="sheet-sub" style="margin-top:10px">八王子は大学・短大・専門学校が集まる学園都市です。ハチコネは、違う学校の学生同士が「一緒に何かをする仲間」を見つけられる場所をつくります。</p>
        <p class="sheet-sub" style="margin-top:10px">誰でも募集を出し、誰でも応募できます。真剣な共同制作から、遊び、研究協力、勉強会まで。</p>
        <p class="sheet-sub" style="margin-top:10px">※ このサイトはデモ版です。表示されている募集・人物はすべて架空のテスト用データです。</p>
        <div class="sheet-actions"><button class="btn btn-primary" data-close>閉じる</button></div>`)
    );
    $("#reset").addEventListener("click", () =>
      sheet(
        `<h2>テストデータに戻しますか？</h2>
        <p class="sheet-sub">応募・メッセージ・作った募集・下書きがすべて消え、最初の状態に戻ります。</p>
        <div class="sheet-actions"><button class="btn btn-secondary" data-close>やめる</button><button class="btn btn-primary" id="do-reset" style="background:var(--danger)">戻す</button></div>`,
        (bd, close) =>
          $("#do-reset", bd).addEventListener("click", () => {
            store = freshStore();
            save();
            close();
            renderMe();
            toast("テストデータに戻しました");
          })
      )
    );
  }

  function profileSheet() {
    const me = store.me;
    sheet(
      `<h2>プロフィールを編集</h2>
      <form class="sheet-body" id="pf">
        <div class="field"><label for="p-name">名前（ニックネーム） <span class="req">必須</span></label><input id="p-name" class="input" maxlength="20" value="${esc(me.name)}"></div>
        <div class="field"><label for="p-school">学校 <span class="req">必須</span></label><input id="p-school" class="input" maxlength="30" value="${esc(me.school)}" placeholder="例：東京工科大学"></div>
        <div class="field"><label for="p-dept">学部・学科</label><input id="p-dept" class="input" maxlength="30" value="${esc(me.dept || "")}" placeholder="例：CS学部"></div>
        <div class="field"><label for="p-grade">学年</label><input id="p-grade" class="input" maxlength="10" value="${esc(me.grade || "")}" placeholder="例：1年"></div>
        <div class="sheet-actions"><button type="button" class="btn btn-secondary" data-close>やめる</button><button type="submit" class="btn btn-primary">保存する</button></div>
      </form>`,
      (bd, close) =>
        $("#pf", bd).addEventListener("submit", (e) => {
          e.preventDefault();
          const name = $("#p-name", bd).value.trim();
          const school = $("#p-school", bd).value.trim();
          if (!name || !school) { toast("名前と学校を入力してください"); return; }
          store.me = { name, school, dept: $("#p-dept", bd).value.trim(), grade: $("#p-grade", bd).value.trim() };
          store.recruitments.forEach((r) => { if (isMine(r)) r.organizer = { ...store.me, isMe: true }; });
          save();
          close();
          renderMe();
          toast("プロフィールを保存しました");
        })
    );
  }

  function renderNotFound() {
    app.innerHTML = `<div class="screen">
      <header class="navbar"><button class="nav-btn" id="back" aria-label="戻る">${I.back}</button><h1>ハチコネ</h1><span></span></header>
      <div class="empty"><div class="em-icon">🫥</div>この募集は見つかりませんでした。<br>削除されたか、URLが間違っている可能性があります。<br><a class="btn btn-primary" href="#/">ホームへ</a></div>
    </div>`;
    $("#back").addEventListener("click", () => back("#/"));
  }

  /* ---------- Router ---------- */
  let lastHash = null;
  function route() {
    const h = location.hash.replace(/^#/, "") || "/";
    const parts = h.split("/").filter(Boolean).map(decodeURIComponent);
    const prev = lastHash;
    lastHash = h;
    if (!(prev && prev.startsWith("/messages/") && h === prev)) window.scrollTo(0, 0);

    if (parts.length === 0) renderHome();
    else if (parts[0] === "r" && parts[1]) renderDetail(parts[1]);
    else if (parts[0] === "new") renderCreate();
    else if (parts[0] === "search") renderSearch();
    else if (parts[0] === "messages" && parts[1]) renderThread(parts[1]);
    else if (parts[0] === "messages") renderMessages();
    else if (parts[0] === "me") renderMe();
    else renderHome();

    const titles = { r: "募集詳細", new: "募集を作成", search: "さがす", messages: "メッセージ", me: "マイページ" };
    document.title = parts[0] && titles[parts[0]] ? `${titles[parts[0]]}｜ハチコネ` : "ハチコネ｜八王子の学生をつなぐ募集アプリ";
  }

  function syncDepth(isNew) {
    const st = history.state;
    if (st && typeof st.depth === "number") navDepth = st.depth;
    else {
      if (isNew && !replacing) navDepth += 1;
      history.replaceState({ depth: navDepth }, "");
    }
    replacing = false;
  }
  window.addEventListener("hashchange", () => {
    syncDepth(true);
    route();
  });
  window.addEventListener("beforeunload", (e) => {
    if (formDirty && location.hash.startsWith("#/new")) { e.preventDefault(); e.returnValue = ""; }
  });
  window.addEventListener("storage", (e) => { if (e.key === STORE_KEY) { store = load(); route(); } });

  syncDepth(false);
  route();
})();
