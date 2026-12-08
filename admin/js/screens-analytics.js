/* Part 1 · User Analytics — overview, audience & geography, content performance, registrations, tracking setup.
   All numbers are SAMPLE data until the website's tracking events (see Tracking setup) are connected. */
(function () {
  "use strict";
  var EPA = window.EPA, $ = EPA.$, $$ = EPA.$$, esc = EPA.esc, ic = EPA.ic, db = EPA.db, C = EPA.C, fmt = EPA.fmt;
  var RANGE = { 3: "Last 3 months", 6: "Last 6 months", 12: "Last 12 months" };
  EPA.anRange = EPA.anRange || 12;
  function A() { return db.one("analytics"); }
  function win(arr) { var k = EPA.anRange; return arr.slice(arr.length - k); }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function delta(arr) { var k = EPA.anRange, cur = sum(arr.slice(arr.length - k)), prev = sum(arr.slice(Math.max(0, arr.length - 2 * k), arr.length - k)); return prev ? (cur - prev) / prev * 100 : 0; }
  function scale() { return EPA.anRange / 12; }
  var sampleNote = '<div class="note warn" style="margin-bottom:20px">' + ic("info") + "<span><b>Sample data.</b> These figures are illustrative until the website sends the tracking events listed in <a href=\"#/an-tracking\">Tracking setup</a>.</span></div>";
  function head(sub) {
    return { sub: sub, acts: '<div class="seg" role="group" aria-label="Date range">' + [3, 6, 12].map(function (k) { return '<button data-rng="' + k + '" class="' + (EPA.anRange === k ? "on" : "") + '">' + RANGE[k] + "</button>"; }).join("") + "</div>",
      onHead: function (h) { $$("[data-rng]", h).forEach(function (b) { b.onclick = function () { EPA.anRange = +b.dataset.rng; window.dispatchEvent(new HashChangeEvent("hashchange")); }; }); } };
  }
  function card(cls, title, sub, body, tools) { return '<div class="card ' + cls + '"><div class="card-h"><div><h3>' + esc(title) + "</h3>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>" + (tools || "") + '</div><div class="card-b">' + body + "</div></div>"; }
  function exportBtn(id, perm) { return EPA.can(perm, "export") ? '<button class="btn outline sm" data-x="' + id + '">' + ic("download") + "CSV</button>" : ""; }

  /* ---------------- Overview ---------------- */
  EPA.screen("an-overview", function (el) {
    var a = A(), v = win(a.visitors), u = win(a.unique), nu = win(a.newUsers), ru = win(a.returning), m = win(a.months);
    var totalUsers = db.all("siteUsers").length;
    el.innerHTML = sampleNote + '<div class="grid">' +
      [{ label: "Visitors", value: fmt(sum(v)), delta: delta(a.visitors), trend: v, icon: "community" }, { label: "Unique visitors", value: fmt(sum(u)), delta: delta(a.unique), trend: u, icon: "user" },
       { label: "New users", value: fmt(sum(nu)), delta: delta(a.newUsers), trend: nu, icon: "participate" }, { label: "Returning users", value: fmt(sum(ru)), delta: delta(a.returning), trend: ru, icon: "together" },
       { label: "Registered users", value: fmt(totalUsers), delta: delta(a.regs), trend: win(a.regs), icon: "shieldcheck" }, { label: "Downloads (PDF)", value: fmt(sum(win(a.downloads))), delta: delta(a.downloads), trend: win(a.downloads), icon: "doclist" },
       { label: "Video views", value: fmt(sum(win(a.videoViews))), delta: delta(a.videoViews), trend: win(a.videoViews), icon: "video" }, { label: "Resource searches", value: fmt(sum(win(a.searches))), delta: delta(a.searches), trend: win(a.searches), icon: "locate" }]
        .map(function (k) { return '<div class="c3">' + EPA.kpi(Object.assign(k, { vs: "previous period" })) + "</div>"; }).join("") +
      card("c8", "Visitors per month", "Total visits and unique visitors", '<div data-c="vis"></div>', exportBtn("vis", "an-overview")) +
      card("c4", "Engagement", "Average per visit", '<div style="display:grid;gap:18px"><div><div class="k-h" style="color:var(--muted);font-size:13px">Avg. session</div><div class="num" style="font:30px/1 var(--f-head)">' + a.session.avg + '</div></div><div><div style="color:var(--muted);font-size:13px">Pages per visit</div><div class="num" style="font:30px/1 var(--f-head)">' + a.session.pagesPerVisit + '</div></div><div><div style="color:var(--muted);font-size:13px">Bounce rate</div><div class="num" style="font:30px/1 var(--f-head)">' + a.session.bounce + '%</div></div><div><div style="color:var(--muted);font-size:13px;margin-bottom:8px">New vs returning</div><div data-c="nr"></div></div></div>') +
      card("c6", "Most visited pages", "Page views in the selected period", '<div data-c="pages"></div>', '<a class="btn ghost sm" href="#/an-content">All content ' + ic("right") + "</a>") +
      card("c6", "Where users are", "Visitors by state and top districts", '<div class="cols2"><div data-c="map"></div><div data-c="dist"></div></div>', '<a class="btn ghost sm" href="#/an-audience">Audience ' + ic("right") + "</a>") +
      card("c6", "Most downloaded PDFs", "Library, IEC materials and policies", '<div data-c="dl"></div>') +
      card("c6", "Most viewed videos", "Learning videos", '<div data-c="vid"></div>') + "</div>";
    EPA.lineChart($('[data-c="vis"]', el), { labels: m, area: true, title: "Visitors per month", series: [{ name: "Visitors", color: C.s1, data: v }, { name: "Unique visitors", color: C.s2, data: u }] });
    EPA.segBar($('[data-c="nr"]', el), [{ label: "New", value: sum(nu), color: C.s1 }, { label: "Returning", value: sum(ru), color: C.s3 }]);
    var sc = scale();
    EPA.hbars($('[data-c="pages"]', el), a.pages.slice(0, 7).map(function (p) { return { label: p.label, value: Math.round(p.value * sc) }; }));
    EPA.stateMap($('[data-c="map"]', el), { "Jharkhand": Math.round(a.states.Jharkhand * sc), "West Bengal": Math.round(a.states["West Bengal"] * sc) });
    EPA.hbars($('[data-c="dist"]', el), a.districts.slice(0, 6).map(function (d) { return { label: d.label, sub: d.sub === "Jharkhand" ? "JH" : "WB", value: Math.round(d.value * sc) }; }), { color: C.s1 });
    EPA.hbars($('[data-c="dl"]', el), a.downloadsBy.slice(0, 6).map(function (d) { return { label: d.label, value: Math.round(d.value * sc) }; }), { color: C.s3 });
    EPA.hbars($('[data-c="vid"]', el), a.videosBy.slice(0, 6).map(function (d) { return { label: d.label.replace(/^E-?learning Materials? – /i, ""), value: Math.round(d.value * sc) }; }), { color: C.s4 });
    el.addEventListener("click", function (e) { if (e.target.closest('[data-x="vis"]')) EPA.csv("visitors-by-month", [["Month", function (r) { return r.m; }], ["Visitors", function (r) { return r.v; }], ["Unique", function (r) { return r.u; }], ["New", function (r) { return r.n; }], ["Returning", function (r) { return r.r; }]], m.map(function (x, i) { return { m: x, v: v[i], u: u[i], n: nu[i], r: ru[i] }; })); });
    return Object.assign(head("How many people use EmpowerPlus, where they come from and what they use most."), { title: "User analytics" });
  });

  /* ---------------- Audience & geography ---------------- */
  EPA.screen("an-audience", function (el) {
    var a = A(), m = win(a.months), sc = scale(), st = "";
    el.innerHTML = sampleNote + '<div class="grid">' +
      card("c7", "Monthly visitors", "New and returning unique visitors", '<div data-c="nr"></div>', exportBtn("nr", "an-audience")) +
      card("c5", "Visitors by state", "Tap a state to filter the district list", '<div data-c="map"></div><p style="font-size:12.5px;color:var(--muted);margin:8px 0 0">+ ' + fmt(Math.round(a.otherStates * sc)) + " visitors from other states</p>") +
      card("c12", "Districts", "Visitors and resource searches by district", '<div data-c="dt"></div>') +
      card("c6", "Devices", "", '<div data-c="dev"></div>') + card("c6", "Language used", "English, Hindi and Bengali sessions", '<div data-c="lang"></div>') + "</div>";
    EPA.columnChart($('[data-c="nr"]', el), { labels: m, stacked: true, title: "New and returning visitors", series: [{ name: "New", color: C.s1, data: win(a.newUsers) }, { name: "Returning", color: C.s3, data: win(a.returning) }] });
    var tot = sum(win(a.visitors));
    EPA.segBar($('[data-c="dev"]', el), a.devices.map(function (d, i) { return { label: d[0], value: Math.round(tot * d[1]), color: [C.s1, C.s2, C.s3][i] }; }));
    EPA.segBar($('[data-c="lang"]', el), a.langs.map(function (d, i) { return { label: d[0], value: Math.round(tot * d[1]), color: [C.s1, C.s2, C.s3][i] }; }));
    var rows = a.districts.map(function (d, i) { return { id: "d" + i, district: d.label, state: d.sub, visitors: Math.round(d.value * sc), searches: Math.round(d.value * sc * 0.42) }; }), maxV = Math.max.apply(null, rows.map(function (r) { return r.visitors; }));
    var t = EPA.table($('[data-c="dt"]', el), { perm: "an-audience", rows: function () { return st ? rows.filter(function (r) { return r.state === st; }) : rows; }, search: ["district"], ph: "Search district", sortBy: "visitors", dir: -1,
      filters: [{ k: "state", l: "State", opts: ["Jharkhand", "West Bengal"] }],
      cols: [{ k: "district", l: "District", r: function (r) { return '<span class="ttl">' + esc(r.district) + "</span>"; } }, { k: "state", l: "State" }, { k: "visitors", l: "Visitors", r: function (r) { return '<div class="bar-in"><i style="width:' + (r.visitors / maxV * 120).toFixed(0) + 'px"></i><span>' + r.visitors.toLocaleString("en-IN") + "</span></div>"; } }, { k: "searches", l: "Resource searches", cls: "r", r: function (r) { return '<span class="num">' + r.searches.toLocaleString("en-IN") + "</span>"; } }],
      csv: "visitors-by-district" });
    EPA.stateMap($('[data-c="map"]', el), { "Jharkhand": Math.round(a.states.Jharkhand * sc), "West Bengal": Math.round(a.states["West Bengal"] * sc) }, function (s) { var sel = $('[data-c="dt"] [data-f="0"]', el); sel.value = s; sel.dispatchEvent(new Event("change", { bubbles: true })); EPA.toast("Showing districts in " + s); });
    el.addEventListener("click", function (e) { if (e.target.closest('[data-x="nr"]')) EPA.csv("new-vs-returning", [["Month", function (r) { return r.m; }], ["New", function (r) { return r.n; }], ["Returning", function (r) { return r.r; }]], m.map(function (x, i) { return { m: x, n: win(a.newUsers)[i], r: win(a.returning)[i] }; })); });
    return head("Who visits, how often they come back, and where they are.");
  });

  /* ---------------- Content performance ---------------- */
  EPA.screen("an-content", function (el) {
    var a = A(), sc = scale();
    var low = a.downloadsBy.slice(-3).map(function (d) { return { label: d.label, kind: "PDF", value: Math.round(d.value * sc * 0.3) }; }).concat(a.videosBy.slice(-2).map(function (d) { return { label: d.label, kind: "Video", value: Math.round(d.value * sc * 0.2) }; }));
    el.innerHTML = sampleNote + '<div class="grid">' +
      card("c12", "Pages", "Views, time on page and change vs previous period", '<div data-c="pages"></div>') +
      card("c6", "PDF downloads", "Library, IEC materials and policies", '<div data-c="dl"></div>') +
      card("c6", "Video views", "Views and how much of each video people watch", '<div data-c="vid"></div>') +
      card("c4", "Most searched categories", "Locate Resources", '<div data-c="cat"></div>') +
      card("c4", "Links to key sites & LocalLink", "Clicks to external portals", '<div data-c="ext"></div>') +
      card("c4", "Helpline taps", "Tap-to-call from the site and app", '<div data-c="hl"></div>') +
      card("c12", "Least engaged content", "Candidates to refresh, translate or promote", '<div data-c="low"></div>') + "</div>";
    EPA.table($('[data-c="pages"]', el), { perm: "an-content", rows: function () { return a.pages.map(function (p, i) { return { id: "p" + i, page: p.label, views: Math.round(p.value * sc), time: p.time, change: p.change }; }); }, search: ["page"], sortBy: "views", dir: -1,
      cols: [{ k: "page", l: "Page", r: function (r) { return '<span class="ttl">' + esc(r.page) + "</span>"; } }, { k: "views", l: "Views", cls: "r", r: function (r) { return '<span class="num">' + r.views.toLocaleString("en-IN") + "</span>"; } }, { k: "time", l: "Avg. time on page", cls: "r", r: function (r) { return Math.floor(r.time / 60) + "m " + (r.time % 60) + "s"; } }, { k: "change", l: "Change", cls: "r", r: function (r) { return '<span class="delta ' + (r.change >= 0 ? "up" : "down") + '">' + (r.change >= 0 ? "▲ " : "▼ ") + Math.abs(r.change) + "%</span>"; } }], csv: "page-views" });
    EPA.table($('[data-c="dl"]', el), { perm: "an-content", rows: function () { return a.downloadsBy.map(function (d, i) { return { id: "dl" + i, title: d.label, section: d.section, downloads: Math.round(d.value * sc), requests: Math.round(d.requests * sc) }; }); }, search: ["title"], sortBy: "downloads", dir: -1, size: 8,
      filters: [{ k: "section", l: "Section", opts: ["Library", "IEC Materials", "Key Principles and Policies"] }],
      cols: [{ k: "title", l: "Material", r: function (r) { return '<span class="ttl">' + esc(r.title) + '</span><span class="sub">' + esc(r.section) + "</span>"; } }, { k: "downloads", l: "Downloads", cls: "r", r: function (r) { return '<span class="num">' + r.downloads.toLocaleString("en-IN") + "</span>"; } }, { k: "requests", l: "Requests", cls: "r", r: function (r) { return '<span class="num">' + r.requests + "</span>"; } }], csv: "pdf-downloads" });
    EPA.table($('[data-c="vid"]', el), { perm: "an-content", rows: function () { return a.videosBy.map(function (d, i) { return { id: "v" + i, title: d.label, views: Math.round(d.value * sc), completion: d.completion }; }); }, search: ["title"], sortBy: "views", dir: -1, size: 8,
      cols: [{ k: "title", l: "Video", r: function (r) { return '<span class="ttl">' + esc(r.title.replace(/^E-?learning Materials? – /i, "")) + "</span>"; } }, { k: "views", l: "Views", cls: "r", r: function (r) { return '<span class="num">' + r.views.toLocaleString("en-IN") + "</span>"; } }, { k: "completion", l: "Watched", r: function (r) { return '<div class="bar-in"><i style="width:' + r.completion + 'px;background:' + C.s4 + '"></i><span>' + r.completion + "%</span></div>"; } }], csv: "video-views" });
    EPA.hbars($('[data-c="cat"]', el), a.catSearch.slice(0, 8).map(function (c) { return { label: c.label, value: Math.round(c.value * sc) }; }), { color: C.s1 });
    EPA.hbars($('[data-c="ext"]', el), a.external.map(function (c) { return { label: c.label, value: Math.round(c.value * sc) }; }), { color: C.s3 });
    EPA.hbars($('[data-c="hl"]', el), a.helplineTaps.map(function (c) { return { label: c.label, value: Math.round(c.value * sc) }; }), { color: C.s5 });
    $('[data-c="low"]', el).innerHTML = '<div class="tw"><table class="t"><thead><tr><th>Content</th><th>Type</th><th class="r">Engagement</th><th>Suggestion</th></tr></thead><tbody>' + low.map(function (l) { return '<tr><td class="ttl">' + esc(l.label) + '</td><td><span class="badge plain">' + l.kind + '</span></td><td class="r num">' + l.value.toLocaleString("en-IN") + "</td><td>" + (l.kind === "PDF" ? "Add a Hindi or Bengali version, or feature it on Home" : "Share in the next training or shorten it") + "</td></tr>"; }).join("") + "</tbody></table></div>";
    return head("Which pages, PDFs and videos people use most — and which need attention.");
  });

  /* ---------------- Registrations ---------------- */
  EPA.screen("an-registrations", function (el) {
    var a = A(), us = db.all("siteUsers"), m = win(a.months), regs = win(a.regs), g = win(a.regsGoogle);
    var count = function (f) { return us.filter(f).length; }, themes = ["Health", "Livelihood", "Education", "Child Protection"];
    el.innerHTML = sampleNote + '<div class="grid">' +
      [{ label: "Registered users", value: fmt(us.length), icon: "community" }, { label: "Registered in period", value: fmt(sum(regs)), delta: delta(a.regs), icon: "user" }, { label: "Signed up with Google", value: Math.round(count(function (u) { return u.via === "Google"; }) / us.length * 100) + "%", icon: "globe" }, { label: "Organisations", value: Math.round(count(function (u) { return u.type === "Organisation"; }) / us.length * 100) + "%", icon: "together" }]
        .map(function (k) { return '<div class="c3">' + EPA.kpi(Object.assign(k, { vs: "previous period" })) + "</div>"; }).join("") +
      card("c8", "New registrations per month", "Google sign-in and registration form", '<div data-c="regs"></div>') +
      card("c4", "Who registers", "", '<div data-c="type"></div><div style="height:18px"></div><div data-c="state"></div><div style="height:18px"></div><p style="font:12.5px var(--f-bold);margin:0 0 8px">Themes chosen</p><div data-c="themes"></div>') +
      card("c12", "Latest registrations", "", '<div data-c="latest"></div>', EPA.can("dm-users") ? '<a class="btn ghost sm" href="#/dm-users">All registered users ' + ic("right") + "</a>" : "") + "</div>";
    EPA.columnChart($('[data-c="regs"]', el), { labels: m, stacked: true, title: "New registrations", series: [{ name: "Registration form", color: C.s1, data: regs.map(function (v, i) { return v - g[i]; }) }, { name: "Google", color: C.s2, data: g }] });
    EPA.segBar($('[data-c="type"]', el), [{ label: "Individual", value: count(function (u) { return u.type === "Individual"; }), color: C.s1 }, { label: "Organisation", value: count(function (u) { return u.type === "Organisation"; }), color: C.s3 }]);
    EPA.segBar($('[data-c="state"]', el), [{ label: "Jharkhand", value: count(function (u) { return u.state === "Jharkhand"; }), color: C.s1 }, { label: "West Bengal", value: count(function (u) { return u.state === "West Bengal"; }), color: C.s2 }]);
    EPA.hbars($('[data-c="themes"]', el), themes.map(function (t) { return { label: t, value: count(function (u) { return u.themes.indexOf(t) > -1; }) }; }), { color: C.s3 });
    EPA.table($('[data-c="latest"]', el), { perm: "an-registrations", rows: function () { return us.slice(0, 30); }, size: 8, sortBy: "registered", dir: -1,
      cols: [{ k: "name", l: "Name", r: function (u) { return '<span class="ttl">' + esc(u.name) + '</span><span class="sub">' + esc(u.email) + "</span>"; } }, { k: "type", l: "Type", r: function (u) { return esc(u.type) + (u.org ? '<span class="sub">' + esc(u.org) + "</span>" : ""); } }, { k: "district", l: "District", r: function (u) { return esc(u.district) + '<span class="sub">' + esc(u.state) + "</span>"; } }, { k: "via", l: "Signed up with", r: function (u) { return '<span class="badge plain">' + esc(u.via) + "</span>"; } }, { k: "registered", l: "Registered", r: function (u) { return EPA.date(u.registered); } }], csv: "latest-registrations" });
    return head("How many people register, how they sign up and who they are.");
  });

  /* ---------------- Tracking setup ---------------- */
  EPA.screen("an-tracking", function (el) {
    var EV = [
      ["page_view", "Every page and app screen", "page, language, device, district (from IP, approximate)"],
      ["resource_search", "Locate Resources → Search", "state, district, category, results_count"],
      ["resource_view", "A service is opened or called", "resource_id, category, district, action (call / directions / website)"],
      ["file_download", "Library, IEC or policy PDF downloaded", "material_id, section, language"],
      ["resource_request", "Request Resource submitted", "material_id"],
      ["video_play / video_progress", "Learning video starts; 25 / 50 / 75 / 100% watched", "material_id, percent"],
      ["register", "Registration completed", "method (google / form), type, themes"],
      ["login", "Login succeeded", "method"],
      ["feedback_submit", "Feedback form submitted", "rating"],
      ["upload_resource", "Upload Data On Resources submitted", "category, district"],
      ["outbound_click", "Links to key sites, LocalLink Hub, social links", "target"],
      ["helpline_tap", "Tap-to-call on a helpline number", "number"],
      ["language_change", "Language switched", "from, to"]
    ];
    el.innerHTML = '<div class="grid">' + card("c8", "Events the website and app should send", "Add these to the front end so this dashboard shows real numbers", '<ul class="events-list">' + EV.map(function (e, i) { return "<li><span class=\"num\" style=\"color:var(--muted)\">" + (i + 1) + "</span><div><code>" + esc(e[0]) + "</code><div style=\"margin-top:4px\">" + esc(e[1]) + "</div><div style=\"color:var(--muted);font-size:12.5px\">" + esc(e[2]) + "</div></div><span class=\"badge warn\">To connect</span></li>"; }).join("") + "</ul>") +
      card("c4", "How it connects", "", '<div style="display:grid;gap:14px;font-size:13.5px"><div class="note">' + ic("info") + "<span>Send events to an analytics service (for example Google Analytics 4 or a self-hosted Matomo) or to the EmpowerPlus API. This dashboard then reads the totals.</span></div><div><b>Privacy</b><br>Don't send names, phone numbers or emails in events. Use IDs only, and show a consent notice for analytics cookies.</div><div><b>Location</b><br>District comes from approximate IP location or the district a user searches — never precise GPS.</div><div><b>Retention</b><br>Keep raw events for 14 months; keep monthly totals longer.</div></div>") + "</div>";
    return { sub: "What needs to be tracked on the website and app to power these analytics." };
  });
})();
