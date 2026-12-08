/* EmpowerPlus Admin — core: store, auth + role permissions, router, shell, UI kit. */
(function () {
  "use strict";
  var EPA = window.EPA = {};
  var $ = EPA.$ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = EPA.$$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = EPA.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  EPA.ti = function (n, cls) { return '<svg class="ti' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#t-' + n + '"/></svg>'; };
  EPA.dr = function (n) { var d = (window.DRAW || {})[n]; return d ? '<svg class="tdraw" viewBox="' + d[0] + '" aria-hidden="true">' + d[1] + "</svg>" : ""; };
  var IC = {
    chevron: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 6 6 6-6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M7 7l10 10M17 7 7 17"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>', logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>', warn: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/>', map: '<path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>', table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>', bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>', play: '<path d="m8 5 11 7-11 7z"/>', file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>'
  };
  var ic = EPA.ic = function (n) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || "") + "</svg>"; };
  EPA.fmt = function (n) { n = +n || 0; return Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K" : n.toLocaleString("en-IN"); };
  EPA.date = function (iso) { if (!iso) return "—"; var d = new Date(iso); return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); };
  EPA.when = function (iso) { var d = new Date(iso); return EPA.date(iso) + ", " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }); };
  EPA.days = function (iso) { return Math.max(0, Math.floor((Date.now() - new Date(iso)) / 864e5)); };
  EPA.initials = function (n) { return String(n || "?").split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase(); };

  /* ---------------- menu registry (drives sidebar, routes and the permission matrix) ---------------- */
  var A = { V: "view", ADD: "add", E: "edit", D: "delete", P: "publish", X: "export" };
  EPA.ACTIONS = [["view", "View"], ["add", "Add"], ["edit", "Edit"], ["delete", "Delete"], ["publish", "Publish / Approve"], ["export", "Export"]];
  EPA.MENU = [
    { g: "analytics", n: 1, label: "User Analytics", items: [
      { id: "an-overview", label: "Overview", icon: "report", acts: ["view", "export"] },
      { id: "an-audience", label: "Audience & geography", icon: "community", acts: ["view", "export"] },
      { id: "an-content", label: "Content performance", icon: "book", acts: ["view", "export"] },
      { id: "an-registrations", label: "Registrations", icon: "user", acts: ["view", "export"] },
      { id: "an-tracking", label: "Tracking setup", icon: "search", acts: ["view"] }] },
    { g: "data", n: 2, label: "Data Management", items: [
      { id: "dm-submissions", label: "Resource submissions", icon: "doclist", acts: ["view", "edit", "delete", "publish"], badge: function () { return EPA.db.all("resources").filter(function (r) { return r.status === "pending"; }).length + EPA.db.all("changes").filter(function (c) { return c.status === "pending"; }).length; } },
      { id: "dm-directory", label: "Resource directory", icon: "locate", acts: ["view", "add", "edit", "delete", "publish", "export"] },
      { id: "dm-requests", label: "Access requests", icon: "shieldcheck", acts: ["view", "publish", "export"], badge: function () { return EPA.db.all("requests").filter(function (r) { return r.status === "pending"; }).length; } },
      { id: "dm-users", label: "Registered users", icon: "community", acts: ["view", "edit", "export"] },
      { id: "dm-deletions", label: "Deletion requests", icon: "alert", acts: ["view", "publish"], badge: function () { return EPA.db.all("deletions").filter(function (r) { return r.status === "pending"; }).length; } },
      { id: "dm-feedback", label: "Feedback received", icon: "message", acts: ["view", "delete", "export"] }] },
    { g: "site", n: 3, label: "Website Management", items: [
      { id: "wm-slider", label: "Homepage slider", icon: "video", acts: ["view", "add", "edit", "delete", "publish"] },
      { id: "wm-intro", label: "Introduction", icon: "doclist", acts: ["view", "edit", "publish"] },
      { id: "wm-testimonials", label: "Testimonials", icon: "chats", acts: ["view", "add", "edit", "delete", "publish"] },
      { id: "wm-keysites", label: "Links to key sites", icon: "legal", acts: ["view", "add", "edit", "delete", "publish"] },
      { id: "wm-helplines", label: "Helpline numbers", icon: "siren", acts: ["view", "add", "edit", "delete", "publish"] },
      { id: "wm-locallink", label: "LocalLink banner", icon: "education", acts: ["view", "edit", "publish"] },
      { id: "wm-categories", label: "Resource categories", icon: "together", acts: ["view", "add", "edit", "delete", "publish"] },
      { id: "wm-materials", label: "Knowledge materials", icon: "book", acts: ["view", "add", "edit", "delete", "publish"] },
      { id: "wm-matcats", label: "Material categories", icon: "doclist", acts: ["view", "add", "edit", "delete"] },
      { id: "wm-events", label: "Webinars & training", icon: "calendar", acts: ["view", "add", "edit", "delete", "publish"] },
      { id: "wm-media", label: "Media library", icon: "report", acts: ["view", "add", "delete"] }] },
    { g: "users", n: 4, label: "User Management", items: [
      { id: "um-roles", label: "Roles & permissions", icon: "shieldcheck", acts: ["view", "add", "edit", "delete"] },
      { id: "um-admins", label: "Admin users", icon: "user", acts: ["view", "add", "edit", "delete"] },
      { id: "um-activity", label: "Activity log", icon: "calendar", acts: ["view", "export"] }] }
  ];
  EPA.item = function (id) { var f = null; EPA.MENU.forEach(function (g) { g.items.forEach(function (i) { if (i.id === id) f = Object.assign({ group: g }, i); }); }); return f; };

  /* ---------------- store (localStorage, seeded with sample data) ---------------- */
  var KEY = "epa-admin-v3";
  EPA.db = {
    s: null,
    load: function () { try { this.s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { this.s = null; } if (!this.s) this.reset(true); },
    save: function () { try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) {} },
    reset: function (silent) { this.s = window.EPA_SEED(); this.save(); if (!silent) EPA.toast("Demo data reset"); },
    all: function (c) { return this.s[c] || (this.s[c] = []); },
    get: function (c, id) { return this.all(c).filter(function (r) { return r.id === id; })[0]; },
    put: function (c, rec) { var list = this.all(c); if (!rec.id) { rec.id = c.slice(0, 3) + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); list.unshift(rec); } else { var i = list.findIndex(function (r) { return r.id === rec.id; }); if (i < 0) list.unshift(rec); else list[i] = rec; } this.save(); return rec; },
    del: function (c, id) { this.s[c] = this.all(c).filter(function (r) { return r.id !== id; }); this.save(); },
    one: function (k) { return this.s[k]; }, set: function (k, v) { this.s[k] = v; this.save(); }
  };

  /* ---------------- auth + permissions ---------------- */
  EPA.me = null;
  EPA.role = function (u) { u = u || EPA.me; return u && EPA.db.get("roles", u.role); };
  EPA.can = function (menuId, act) {
    var r = EPA.role(); if (!r) return false; if (r.locked) return true;
    var p = r.perms[menuId]; return !!(p && p.indexOf(act || "view") > -1);
  };
  EPA.allowed = function () { var out = []; EPA.MENU.forEach(function (g) { g.items.forEach(function (i) { if (EPA.can(i.id, "view")) out.push(i.id); }); }); return out; };
  var hash = function (s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return "h" + h.toString(36); };
  EPA.hash = hash;
  EPA.log = function (action, target, section) {
    EPA.db.all("activity").unshift({ id: "act-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), at: new Date().toISOString(), user: EPA.me ? EPA.me.name : "System", userId: EPA.me ? EPA.me.id : "", action: action, target: target || "", section: section || "" });
    EPA.db.save();
  };
  function login(mobile, pass) {
    var u = EPA.db.all("admins").filter(function (a) { return a.mobile === mobile.replace(/\D/g, "").slice(-10); })[0];
    if (!u || u.pw !== hash(pass)) return "Mobile number or password is incorrect.";
    if (!u.active) return "This account is deactivated. Contact your Super Admin.";
    EPA.me = u; u.lastLogin = new Date().toISOString(); EPA.db.put("admins", u);
    sessionStorage.setItem("epa-admin-session", u.id); EPA.log("Logged in", "", "Account"); return null;
  }
  EPA.logout = function () { EPA.log("Logged out", "", "Account"); sessionStorage.removeItem("epa-admin-session"); EPA.me = null; location.hash = "#/login"; };
  EPA.switchTo = function (id) { var u = EPA.db.get("admins", id); if (!u) return; EPA.me = u; sessionStorage.setItem("epa-admin-session", u.id); EPA.toast("Now viewing as " + u.name + " (" + EPA.role(u).name + ")"); var al = EPA.allowed(); location.hash = "#/" + (al[0] || "account"); render(); };

  /* ---------------- UI kit ---------------- */
  EPA.toast = function (msg) { var t = document.createElement("div"); t.className = "toast"; t.innerHTML = ic("check") + "<span></span>"; t.lastChild.textContent = msg; $("#toasts").appendChild(t); setTimeout(function () { t.remove(); }, 3200); };
  EPA.confirm = function (o) {
    return new Promise(function (res) {
      var m = $("#modal");
      m.innerHTML = '<div class="modal-d"><h3></h3><p></p><div class="acts"><button class="btn outline" data-no>Cancel</button><button class="btn ' + (o.danger ? "danger" : "") + '" data-yes></button></div></div>';
      $("h3", m).textContent = o.title; $("p", m).textContent = o.text || ""; $("[data-yes]", m).textContent = o.ok || "Confirm";
      $("#scrim").classList.add("on"); m.classList.add("on"); setTimeout(function () { $("[data-yes]", m).focus(); }, 30);
      var done = function (v) { m.classList.remove("on"); if (!$("#drawer").classList.contains("on")) $("#scrim").classList.remove("on"); m.innerHTML = ""; res(v); };
      $("[data-no]", m).onclick = function () { done(false); }; $("[data-yes]", m).onclick = function () { done(true); };
    });
  };
  var drawerClose = null;
  EPA.drawer = function (o) {
    var d = $("#drawer");
    d.className = "drawer" + (o.wide ? " wide" : "");
    d.innerHTML = '<div class="drawer-h"><h2 id="drawer-title"></h2><button class="iconbtn" data-dclose aria-label="Close">' + ic("close") + '</button></div><div class="drawer-b"></div><div class="drawer-f"></div>';
    $("#drawer-title").innerHTML = esc(o.title) + (o.sub ? "<small>" + esc(o.sub) + "</small>" : "");
    var b = $(".drawer-b", d); if (typeof o.body === "string") b.innerHTML = o.body; else if (o.body) b.appendChild(o.body);
    var f = $(".drawer-f", d), left = document.createElement("div"); left.className = "left"; f.appendChild(left);
    (o.buttons || []).forEach(function (bt) {
      if (bt.hide) return;
      var e = document.createElement("button"); e.className = "btn " + (bt.kind || ""); e.innerHTML = (bt.icon ? ic(bt.icon) : "") + esc(bt.label);
      e.onclick = function () { bt.run(b); }; (bt.left ? left : f).appendChild(e);
    });
    var cancel = document.createElement("button"); cancel.className = "btn outline"; cancel.textContent = o.cancel || "Cancel"; cancel.onclick = EPA.closeDrawer; f.insertBefore(cancel, left.nextSibling);
    $("[data-dclose]", d).onclick = EPA.closeDrawer;
    requestAnimationFrame(function () { $("#scrim").classList.add("on"); d.classList.add("on"); var fi = $("input, select, textarea, [contenteditable]", b); if (fi) setTimeout(function () { fi.focus(); }, 280); });
    if (o.mount) o.mount(b); drawerClose = o.onClose || null; return b;
  };
  EPA.closeDrawer = function () { $("#drawer").classList.remove("on"); $("#scrim").classList.remove("on"); if (drawerClose) drawerClose(); };
  $("#scrim") && ($("#scrim").onclick = EPA.closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("#drawer").classList.contains("on")) EPA.closeDrawer(); });

  /* ---------------- form builder ----------------
     field: {name,label,type,options,req,hint,full,lang:true,ph,rows}
     types: text email tel url date number password select textarea rte image switch chips section readonly */
  var LANGS = [["en", "English"], ["hi", "हिंदी"], ["bn", "বাংলা"]];
  EPA.LANGS = LANGS;
  function input(f, name, v) {
    var id = "f-" + name + "-" + Math.random().toString(36).slice(2, 6), req = f.req ? " required" : "", val = v == null ? "" : v;
    var t = f.type || "text", h;
    if (t === "select") h = '<select id="' + id + '" name="' + name + '"' + req + '><option value="">Select</option>' + (typeof f.options === "function" ? f.options() : f.options).map(function (o) { var ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? " selected" : "") + ">" + esc(ol) + "</option>"; }).join("") + "</select>";
    else if (t === "textarea") h = '<textarea id="' + id + '" name="' + name + '" rows="' + (f.rows || 4) + '"' + req + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : "") + ">" + esc(val) + "</textarea>";
    else if (t === "rte") h = '<div class="rte-tools"><button type="button" data-cmd="bold" title="Bold"><b>B</b></button><button type="button" data-cmd="italic" title="Italic"><i>I</i></button><button type="button" data-cmd="insertUnorderedList" title="List">•</button><button type="button" data-cmd="createLink" title="Link">' + ic("link") + '</button></div><div class="rte" contenteditable="true" id="' + id + '" data-name="' + name + '"' + (f.req ? ' data-req="1"' : "") + ">" + (val || "") + "</div>";
    else if (t === "image") h = '<div class="upload"><img src="' + esc(val || "") + '" alt="" data-prev' + (val ? "" : ' style="visibility:hidden"') + '><div class="u-t"><input type="url" id="' + id + '" name="' + name + '" value="' + esc(val) + '" placeholder="Paste a file URL from the Media library" style="width:100%;height:36px;border:1px solid var(--mist-200);border-radius:8px;padding:0 10px;font:inherit"' + req + '><div style="margin-top:8px">or <label class="btn sm outline" style="cursor:pointer">' + ic("upload") + 'Upload<input type="file" accept="image/*" data-up hidden></label></div></div></div>';
    else if (t === "switch") h = '<label class="check"><span class="switch"><input type="checkbox" name="' + name + '"' + (val ? " checked" : "") + '><span></span></span><span>' + esc(f.on || "On") + "</span></label>";
    else if (t === "chips") h = '<div style="display:flex;gap:8px;flex-wrap:wrap" data-chips="' + name + '">' + f.options.map(function (o) { return '<label class="check" style="border:1px solid var(--mist-200);border-radius:20px;padding:6px 12px"><input type="checkbox" value="' + esc(o) + '"' + ((val || []).indexOf(o) > -1 ? " checked" : "") + ">" + esc(o) + "</label>"; }).join("") + "</div>";
    else h = '<input type="' + t + '" id="' + id + '" name="' + name + '" value="' + esc(val) + '"' + req + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : "") + (f.ro ? " readonly" : "") + (t === "tel" ? ' inputmode="tel"' : "") + ">";
    return { id: id, html: h };
  }
  EPA.fields = function (fields, vals) {
    vals = vals || {};
    return '<div class="form">' + fields.map(function (f) {
      if (f.type === "section") return '<div class="sect">' + esc(f.label) + "</div>";
      if (f.type === "html") return '<div class="full">' + f.html + "</div>";
      var cls = "fld" + (f.full || f.lang || f.type === "textarea" || f.type === "rte" || f.type === "image" ? " full" : "");
      if (f.lang) {
        var tabs = '<div class="ltabs">' + LANGS.map(function (l, i) { var miss = !vals[f.name + "_" + l[0]]; return '<button type="button" class="' + (i ? "" : "on") + '" data-lt="' + l[0] + '">' + l[1] + (miss && f.req ? '<span class="miss" title="Missing"></span>' : "") + "</button>"; }).join("") + "</div>";
        var panes = LANGS.map(function (l, i) { var inp = input(Object.assign({}, f, { req: f.req && l[0] === "en" }), f.name + "_" + l[0], vals[f.name + "_" + l[0]]); return '<div class="lpane' + (i ? "" : " on") + '" data-lp="' + l[0] + '">' + inp.html + "</div>"; }).join("");
        return '<div class="' + cls + '" data-lang-group><span class="lab">' + esc(f.label) + (f.req ? " *" : "") + "</span>" + tabs + panes + (f.hint ? '<span class="hint">' + esc(f.hint) + "</span>" : "") + '<span class="msg">English is required</span></div>';
      }
      var inp = input(f, f.name, vals[f.name]);
      return '<div class="' + cls + '"><label for="' + inp.id + '">' + esc(f.label) + (f.req ? " *" : "") + "</label>" + inp.html + (f.hint ? '<span class="hint">' + esc(f.hint) + "</span>" : "") + '<span class="msg">' + esc(f.msg || "Required") + "</span></div>";
    }).join("") + "</div>";
  };
  EPA.read = function (el, fields) {
    var out = {}, ok = true;
    fields.forEach(function (f) {
      if (f.type === "section" || f.type === "html") return;
      var names = f.lang ? LANGS.map(function (l) { return f.name + "_" + l[0]; }) : [f.name];
      names.forEach(function (n, i) {
        var v;
        if (f.type === "rte") { var r = $('[data-name="' + n + '"]', el); v = r ? r.innerHTML.trim() : ""; if (v === "<br>") v = ""; }
        else if (f.type === "switch") { var c = $('[name="' + n + '"]', el); v = !!(c && c.checked); }
        else if (f.type === "chips") v = $$('[data-chips="' + n + '"] input:checked', el).map(function (x) { return x.value; });
        else { var e = $('[name="' + n + '"]', el); v = e ? e.value.trim() : ""; if (f.type === "number") v = v === "" ? "" : +v; }
        out[n] = v;
        var bad = f.req && (!f.lang || i === 0) && (v === "" || v == null) ||
          (f.type === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) || (f.type === "tel" && v && !/^[0-9 +-]{10,15}$/.test(v)) || (f.type === "url" && v && !/^https?:\/\//.test(v) && f.strictUrl) || (f.check && v && f.check(v, out) !== true);
        if (bad) {
          ok = false;
          var w = (f.lang ? $('[data-lp="' + n.split("_").pop() + '"]', el) : $('[name="' + n + '"], [data-name="' + n + '"]', el));
          var fld = w && w.closest(".fld"); if (fld) { fld.classList.add("err"); if (f.check && v) { var m = $(".msg", fld); if (m) m.textContent = f.check(v, out); } }
        }
      });
    });
    if (!ok) { var first = $(".fld.err", el); if (first) first.scrollIntoView({ block: "center", behavior: "smooth" }); EPA.toast("Please check the highlighted fields"); }
    return ok ? out : null;
  };
  document.addEventListener("input", function (e) { var f = e.target.closest && e.target.closest(".fld.err"); if (f) f.classList.remove("err"); });
  document.addEventListener("click", function (e) {
    var lt = e.target.closest("[data-lt]");
    if (lt) { var g = lt.closest("[data-lang-group]"); $$("[data-lt]", g).forEach(function (b) { b.classList.toggle("on", b === lt); }); $$("[data-lp]", g).forEach(function (p) { p.classList.toggle("on", p.dataset.lp === lt.dataset.lt); }); return; }
    var cmd = e.target.closest("[data-cmd]");
    if (cmd) { e.preventDefault(); var c = cmd.dataset.cmd; if (c === "createLink") { var u = prompt("Link address (https://…)"); if (u) document.execCommand(c, false, u); } else document.execCommand(c, false, null); }
  });
  document.addEventListener("change", function (e) {
    var up = e.target.closest && e.target.closest("[data-up]");
    if (up && up.files[0]) { var wrap = up.closest(".upload"), url = URL.createObjectURL(up.files[0]); var im = $("[data-prev]", wrap); im.src = url; im.style.visibility = ""; $('input[type="url"]', wrap).value = "uploaded://" + up.files[0].name; wrap.dataset.blob = url; EPA.toast("Image ready — it uploads to the Media library on save"); }
  });
  document.addEventListener("input", function (e) { if (e.target.matches && e.target.matches('.upload input[type="url"]')) { var im = $("[data-prev]", e.target.closest(".upload")); im.src = e.target.value; im.style.visibility = e.target.value ? "" : "hidden"; } });

  /* ---------------- data table ----------------
     cfg: {rows(), cols:[{k,l,sort,r(row),cls}], search:[keys], filters:[{k,l,opts}], select, bulk:[{l,kind,act,run(ids)}],
           acts(row)->html, onAct(act,row,el), csv:'name', size, empty, tools:html, onTools(el) } */
  EPA.table = function (host, cfg) {
    var st = { q: "", f: {}, sort: cfg.sortBy || null, dir: cfg.dir || -1, page: 1, size: cfg.size || 10, sel: {} };
    host.innerHTML = '<div class="tbar">' + (cfg.search ? '<label class="tsearch">' + ic("search") + '<input type="search" placeholder="' + esc(cfg.ph || "Search") + '" aria-label="Search"></label>' : "") +
      (cfg.filters || []).map(function (f, i) { return '<select class="fsel" data-f="' + i + '" aria-label="' + esc(f.l) + '"><option value="">' + esc(f.l) + ": All</option>" + (typeof f.opts === "function" ? f.opts() : f.opts).map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + "</option>"; }).join("") + "</select>"; }).join("") +
      '<span class="grow"></span>' + (cfg.tools || "") + (cfg.csv && EPA.can(cfg.perm, "export") ? '<button class="btn outline sm" data-csv>' + ic("download") + "Export CSV</button>" : "") + '</div><div class="bulk" hidden></div><div class="tw"><table class="t"></table></div><div class="tfoot"></div>';
    var tbl = $("table", host), bulk = $(".bulk", host), foot = $(".tfoot", host);
    function data() {
      var rows = cfg.rows().slice(), q = st.q.toLowerCase();
      if (q) rows = rows.filter(function (r) { return cfg.search.some(function (k) { return String(typeof k === "function" ? k(r) : r[k] || "").toLowerCase().indexOf(q) > -1; }); });
      (cfg.filters || []).forEach(function (f, i) { var v = st.f[i]; if (v) rows = rows.filter(function (r) { return String(typeof f.k === "function" ? f.k(r) : r[f.k]) === v; }); });
      if (st.sort) { var col = cfg.cols.filter(function (c) { return c.k === st.sort; })[0], get = col && col.sv ? col.sv : function (r) { return r[st.sort]; }; rows.sort(function (a, b) { var x = get(a), y = get(b); return (x > y ? 1 : x < y ? -1 : 0) * st.dir; }); }
      return rows;
    }
    function draw() {
      var rows = data(), pages = Math.max(1, Math.ceil(rows.length / st.size)); if (st.page > pages) st.page = pages;
      var view = rows.slice((st.page - 1) * st.size, st.page * st.size), sel = cfg.select && cfg.bulk && cfg.bulk.some(function (b) { return EPA.can(cfg.perm, b.act); });
      tbl.innerHTML = "<thead><tr>" + (sel ? '<th class="cb"><input type="checkbox" data-all aria-label="Select all"></th>' : "") + cfg.cols.map(function (c) { return '<th class="' + (c.sort !== false ? "sort " : "") + (c.cls || "") + '" data-k="' + c.k + '">' + esc(c.l) + (st.sort === c.k ? '<span class="ar">' + (st.dir > 0 ? "▲" : "▼") + "</span>" : "") + "</th>"; }).join("") + (cfg.acts ? '<th class="r">Actions</th>' : "") + "</tr></thead><tbody>" +
        (view.length ? view.map(function (r) { return '<tr data-id="' + esc(r.id) + '" class="' + (st.sel[r.id] ? "sel" : "") + '">' + (sel ? '<td class="cb"><input type="checkbox" data-row aria-label="Select row"' + (st.sel[r.id] ? " checked" : "") + "></td>" : "") + cfg.cols.map(function (c) { return '<td class="' + (c.cls || "") + '">' + (c.r ? c.r(r) : esc(r[c.k])) + "</td>"; }).join("") + (cfg.acts ? '<td class="r"><div class="acts">' + cfg.acts(r) + "</div></td>" : "") + "</tr>"; }).join("")
          : '<tr><td colspan="99"><div class="empty">' + EPA.dr("smile") + (cfg.empty || "Nothing here yet.") + "</div></td></tr>") + "</tbody>";
      foot.innerHTML = "<span>" + (rows.length ? ((st.page - 1) * st.size + 1) + "–" + Math.min(rows.length, st.page * st.size) + " of " + rows.length : "0 results") + '</span><div style="display:flex;gap:10px;align-items:center"><select class="fsel" data-size aria-label="Rows per page">' + [10, 25, 50].map(function (n) { return "<option" + (n === st.size ? " selected" : "") + ">" + n + "</option>"; }).join("") + '</select><div class="pager"><button data-pg="-1"' + (st.page === 1 ? " disabled" : "") + ' aria-label="Previous page">‹</button>' + pagesList(pages).map(function (p) { return p === "…" ? "<button disabled>…</button>" : '<button data-p="' + p + '" class="' + (p === st.page ? "on" : "") + '">' + p + "</button>"; }).join("") + '<button data-pg="1"' + (st.page === pages ? " disabled" : "") + ' aria-label="Next page">›</button></div></div>';
      var ids = Object.keys(st.sel).filter(function (k) { return st.sel[k]; });
      bulk.hidden = !ids.length;
      if (ids.length) { bulk.innerHTML = "<b>" + ids.length + " selected</b>" + cfg.bulk.filter(function (b) { return EPA.can(cfg.perm, b.act); }).map(function (b, i) { return '<button class="btn sm ' + (b.kind || "") + '" data-bulk="' + i + '">' + esc(b.l) + "</button>"; }).join("") + '<button class="btn sm ghost" data-clear>Clear</button>'; }
      if (cfg.after) cfg.after(host);
    }
    function pagesList(n) { if (n <= 7) return Array.from({ length: n }, function (_, i) { return i + 1; }); var p = st.page, a = [1]; if (p > 3) a.push("…"); for (var i = Math.max(2, p - 1); i <= Math.min(n - 1, p + 1); i++) a.push(i); if (p < n - 2) a.push("…"); a.push(n); return a; }
    host.addEventListener("input", function (e) { if (e.target.type === "search") { st.q = e.target.value; st.page = 1; draw(); } });
    host.addEventListener("change", function (e) {
      if (e.target.dataset.f !== undefined) { st.f[e.target.dataset.f] = e.target.value; st.page = 1; draw(); }
      if ("size" in e.target.dataset) { st.size = +e.target.value; st.page = 1; draw(); }
      if ("all" in e.target.dataset) { var on = e.target.checked; data().slice((st.page - 1) * st.size, st.page * st.size).forEach(function (r) { st.sel[r.id] = on; }); draw(); }
      if ("row" in e.target.dataset) { st.sel[e.target.closest("tr").dataset.id] = e.target.checked; draw(); }
    });
    host.addEventListener("click", function (e) {
      var th = e.target.closest("th.sort"); if (th) { var k = th.dataset.k; st.dir = st.sort === k ? -st.dir : 1; st.sort = k; draw(); return; }
      var pg = e.target.closest("[data-pg]"); if (pg) { st.page += +pg.dataset.pg; draw(); return; }
      var p = e.target.closest("[data-p]"); if (p) { st.page = +p.dataset.p; draw(); return; }
      if (e.target.closest("[data-clear]")) { st.sel = {}; draw(); return; }
      var bk = e.target.closest("[data-bulk]"); if (bk) { var ids = Object.keys(st.sel).filter(function (k) { return st.sel[k]; }); Promise.resolve(cfg.bulk.filter(function (b) { return EPA.can(cfg.perm, b.act); })[+bk.dataset.bulk].run(ids)).then(function () { st.sel = {}; draw(); }); return; }
      if (e.target.closest("[data-csv]")) { EPA.csv(cfg.csv, cfg.csvCols || cfg.cols.filter(function (c) { return c.csv !== false; }).map(function (c) { return [c.l, c.cv || function (r) { return r[c.k]; }]; }), data()); EPA.log("Exported CSV", cfg.csv, EPA.item(cfg.perm).label); return; }
      var a = e.target.closest("[data-a]"); if (a && cfg.onAct) { var id = a.closest("tr").dataset.id, row = cfg.rows().filter(function (r) { return r.id === id; })[0]; cfg.onAct(a.dataset.a, row, a); }
    });
    if (cfg.onTools) cfg.onTools(host);
    draw();
    return { redraw: draw, state: st };
  };
  EPA.csv = function (name, cols, rows) {
    var q = function (v) { v = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v).replace(/<[^>]+>/g, ""); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var out = [cols.map(function (c) { return q(c[0]); }).join(",")].concat(rows.map(function (r) { return cols.map(function (c) { return q(c[1](r)); }).join(","); })).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + out], { type: "text/csv" })); a.download = name + "-" + new Date().toISOString().slice(0, 10) + ".csv"; a.click();
    EPA.toast("Exported " + rows.length + " rows");
  };
  EPA.badge = function (status) {
    var m = { pending: ["warn", "Pending"], approved: ["ok", "Approved"], published: ["ok", "Published"], denied: ["bad", "Denied"], rejected: ["bad", "Rejected"], draft: ["plain", "Draft"], unpublished: ["plain", "Unpublished"], deleted: ["bad", "Deleted"], active: ["ok", "Active"], inactive: ["plain", "Inactive"], public: ["ok", "Public"], private: ["info", "Private"], invisible: ["plain", "Invisible"], upcoming: ["info", "Upcoming"], past: ["plain", "Past"], kept: ["info", "Kept"] };
    var b = m[status] || ["plain", status]; return '<span class="badge ' + b[0] + '">' + esc(b[1]) + "</span>";
  };
  EPA.btn = function (a, label, icon, kind) { return '<button class="btn sm ' + (kind || "outline") + (label ? "" : " icon") + '" data-a="' + a + '"' + (label ? "" : ' aria-label="' + a + '" title="' + a + '"') + ">" + (icon ? ic(icon) : "") + (label ? esc(label) : "") + "</button>"; };

  /* ---------------- screens + router ---------------- */
  EPA.screens = {};
  EPA.screen = function (id, fn) { EPA.screens[id] = fn; };
  var root;
  function shell() {
    var r = EPA.role(), al = EPA.allowed();
    root.innerHTML = '<div class="shell' + (localStorage.getItem("epa-side") === "c" ? " collapsed" : "") + '"><aside class="side" aria-label="Admin menu"><div class="side-brand"><img class="lg-i" src="assets/img/empowerplus-icon.png" alt=""><img class="lg-t" src="assets/img/empowerplus-text.png" alt="EmpowerPlus"><span class="tag">Admin</span></div><nav>' +
      EPA.MENU.map(function (g) {
        var items = g.items.filter(function (i) { return al.indexOf(i.id) > -1; }); if (!items.length) return "";
        return '<div class="grp' + (localStorage.getItem("epa-g-" + g.g) === "c" ? " closed" : "") + '" data-g="' + g.g + '"><button class="grp-h" data-gt="' + g.g + '"><span class="n">' + g.n + "</span><span>" + g.label + "</span>" + ic("chevron") + '</button><ul class="grp-items">' +
          items.map(function (i) { var b = i.badge ? i.badge() : 0; return '<li><a href="#/' + i.id + '" data-nav="' + i.id + '" title="' + esc(i.label) + '">' + EPA.ti(i.icon) + "<span>" + esc(i.label) + "</span>" + (b ? '<span class="badge num">' + b + "</span>" : "") + "</a></li>"; }).join("") + "</ul></div>";
      }).join("") + '</nav><div class="side-foot">An Initiative Of<br><img src="assets/img/tdh-logo.png" alt="Terre des hommes"></div></aside>' +
      '<div class="main"><header class="top"><button class="iconbtn" data-collapse aria-label="Toggle menu">' + ic("menu") + '</button><label class="gsearch">' + ic("search") + '<input type="search" placeholder="Search menus, resources, users…" data-gs aria-label="Search the admin"><kbd>/</kbd></label><div class="gs-res menu" hidden style="left:72px;right:auto;top:56px;width:440px"></div>' +
      '<div class="top-right"><span class="proto" title="Sample data — changes are saved in this browser only">Prototype · sample data</span><a class="iconbtn" href="../" target="_blank" rel="noopener" title="Open website">' + ic("ext") + '</a><div style="position:relative"><button class="iconbtn" data-bell aria-label="Notifications">' + ic("bell") + (pendingCount() ? '<span class="dot"></span>' : "") + '</button></div>' +
      '<div style="position:relative"><button class="me" data-me aria-haspopup="true"><span class="avatar ' + (r.color || "") + '">' + EPA.initials(EPA.me.name) + "</span><span><b>" + esc(EPA.me.name) + "</b><small>" + esc(r.name) + "</small></span>" + ic("chevron") + "</button></div></div></header>" +
      '<main class="page" id="page"></main></div></div>';
  }
  function pendingCount() { return ["dm-submissions", "dm-requests", "dm-deletions"].filter(function (i) { return EPA.can(i); }).reduce(function (s, i) { return s + (EPA.item(i).badge() || 0); }, 0); }
  function route() {
    var h = location.hash.replace(/^#\/?/, "") || "";
    if (!EPA.me) { renderLogin(); return; }
    if (!$(".shell")) shell();
    var id = h.split("?")[0], al = EPA.allowed();
    if (!id || id === "login") { location.replace("#/" + (al[0] || "account")); return; }
    $$("[data-nav]").forEach(function (a) { a.classList.toggle("on", a.dataset.nav === id); });
    var page = $("#page"), it = EPA.item(id);
    if (id !== "account" && (!it || !EPA.screens[id])) { page.innerHTML = '<div class="noaccess">' + EPA.dr("house") + "<h1>Page not found</h1></div>"; return; }
    if (id !== "account" && !EPA.can(id, "view")) { page.innerHTML = '<div class="noaccess">' + EPA.dr("speech") + '<h1>You don\'t have access to this page</h1><p class="muted">Ask a Super Admin to add “' + esc(it.label) + "” to your role.</p></div>"; return; }
    page.innerHTML = ""; page.className = "page fadein"; void page.offsetWidth;
    var head = document.createElement("div"); page.appendChild(head);
    var body = document.createElement("div"); page.appendChild(body);
    var s = EPA.screens[id](body, { id: id, item: it, q: new URLSearchParams(h.split("?")[1] || "") }) || {};
    head.innerHTML = '<div class="crumbs">' + (it ? esc(it.group.label) + " <span>›</span> " + esc(it.label) : "Account") + '</div><div class="ph"><div><h1>' + esc(s.title || (it && it.label) || "") + "</h1>" + (s.sub ? "<p>" + s.sub + "</p>" : "") + '</div><div class="acts">' + (s.acts || "") + "</div></div>";
    if (s.onHead) s.onHead(head);
    document.title = (s.title || (it && it.label) || "Admin") + " · EmpowerPlus Admin";
    window.scrollTo(0, 0);
  }
  EPA.refreshNav = function () { var cur = location.hash; var p = $("#page"); var keep = p && p.innerHTML; shell(); route(); };
  function render() { if (!EPA.me) return renderLogin(); var existing = $(".shell"); if (existing) existing.remove(); shell(); route(); }
  EPA.render = render;

  function renderLogin() {
    var demo = EPA.db.all("admins").filter(function (a) { return a.demo; });
    root.innerHTML = '<div class="login"><div class="login-art"><div class="brand" style="display:flex;gap:12px;align-items:center;position:relative;z-index:1"><img src="assets/img/empowerplus-icon.png" alt=""><img src="assets/img/empowerplus-text.png" alt="EmpowerPlus"></div>' + EPA.dr("family") +
      '<div style="position:relative;z-index:1"><h1>Admin panel</h1><p>Analytics, data review, website content and team access for EmpowerPlus — in one place.</p></div><small>An Initiative Of Terre des hommes · Prototype with sample data</small></div>' +
      '<div class="login-form"><form novalidate><h2>Log in</h2><p class="lead">Use your registered mobile number and password.</p>' +
      EPA.fields([{ name: "mobile", label: "Mobile number", type: "tel", req: true, full: true, msg: "Enter a 10-digit mobile number" }, { name: "password", label: "Password", type: "password", req: true, full: true }]) +
      '<p class="msg-login" style="color:var(--red-d);font-size:13px;min-height:20px;margin:10px 0 4px"></p><button class="btn" style="width:100%;justify-content:center;height:44px" type="submit">Log in</button>' +
      '<div class="demo"><p>Demo accounts · password <code>demo@123</code></p><div class="demo-list">' + demo.map(function (a) { return '<button type="button" data-demo="' + a.mobile + '"><span><b>' + esc(EPA.role(a).name) + "</b><br><small>" + esc(a.name) + " · " + a.mobile + "</small></span>" + ic("right") + "</button>"; }).join("") + "</div></div></form></div></div>";
    var f = $("form", root);
    $$("[data-demo]", root).forEach(function (b) { b.onclick = function () { f.mobile.value = b.dataset.demo; f.password.value = "demo@123"; f.requestSubmit(); }; });
    f.onsubmit = function (e) {
      e.preventDefault(); var v = EPA.read(f, [{ name: "mobile", type: "tel", req: true }, { name: "password", req: true }]); if (!v) return;
      var err = login(v.mobile, v.password); if (err) { $(".msg-login", root).textContent = err; return; }
      location.hash = "#/" + (EPA.allowed()[0] || "account"); render();
    };
  }

  /* shell interactions */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest("[data-collapse]")) { var sh = $(".shell"); if (innerWidth <= 900) sh.classList.toggle("mob-open"); else { sh.classList.toggle("collapsed"); localStorage.setItem("epa-side", sh.classList.contains("collapsed") ? "c" : ""); } return; }
    var gt = t.closest("[data-gt]"); if (gt) { var g = gt.parentNode; g.classList.toggle("closed"); localStorage.setItem("epa-g-" + gt.dataset.gt, g.classList.contains("closed") ? "c" : ""); return; }
    if (t.closest("[data-nav]") && innerWidth <= 900) $(".shell").classList.remove("mob-open");
    var openMenu = $(".menu.pop"); if (openMenu && !t.closest(".menu")) { openMenu.remove(); if (t.closest("[data-me]") || t.closest("[data-bell]")) { if (openMenu.dataset.for === (t.closest("[data-me]") ? "me" : "bell")) return; } }
    if (t.closest("[data-me]")) {
      var m = document.createElement("div"); m.className = "menu pop"; m.dataset.for = "me";
      var others = EPA.db.all("admins").filter(function (a) { return a.demo && a.id !== EPA.me.id; });
      m.innerHTML = '<a href="#/account">' + ic("user") + "My account</a><button data-reset>" + ic("swap") + 'Reset demo data</button><hr><div class="lbl">Demo: view as another role</div>' + others.map(function (a) { return '<button data-switch="' + a.id + '">' + ic("swap") + esc(EPA.role(a).name) + "</button>"; }).join("") + "<hr><button data-logout>" + ic("logout") + "Log out</button>";
      t.closest("[data-me]").parentNode.appendChild(m); return;
    }
    if (t.closest("[data-bell]")) {
      var n = document.createElement("div"); n.className = "menu pop"; n.dataset.for = "bell";
      var rows = ["dm-submissions", "dm-requests", "dm-deletions"].filter(function (i) { return EPA.can(i); }).map(function (i) { var it = EPA.item(i), c = it.badge(); return c ? '<a href="#/' + i + '">' + EPA.ti(it.icon) + "<span><b>" + c + "</b> " + esc(it.label.toLowerCase()) + " waiting</span></a>" : ""; }).join("");
      n.innerHTML = '<div class="lbl">Needs your attention</div>' + (rows || '<p style="padding:8px 10px;margin:0;color:var(--muted)">All caught up.</p>');
      t.closest("[data-bell]").parentNode.appendChild(n); return;
    }
    if (t.closest("[data-logout]")) return EPA.logout();
    var sw = t.closest("[data-switch]"); if (sw) return EPA.switchTo(sw.dataset.switch);
    if (t.closest("[data-reset]")) { EPA.confirm({ title: "Reset demo data?", text: "All changes made in this browser will be replaced with the original sample data.", ok: "Reset" }).then(function (y) { if (y) { var id = EPA.me.id; EPA.db.reset(); EPA.me = EPA.db.get("admins", id) || EPA.db.all("admins")[0]; render(); } }); return; }
    if (t.closest(".gs-res a")) { $(".gs-res").hidden = true; }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { var g = $("[data-gs]"); if (g) { e.preventDefault(); g.focus(); } } });
  document.addEventListener("input", function (e) {
    if (!e.target.matches("[data-gs]")) return;
    var q = e.target.value.trim().toLowerCase(), box = $(".gs-res"); if (!q) { box.hidden = true; return; }
    var hits = [];
    EPA.MENU.forEach(function (g) { g.items.forEach(function (i) { if (EPA.can(i.id) && (i.label + " " + g.label).toLowerCase().indexOf(q) > -1) hits.push('<a href="#/' + i.id + '">' + EPA.ti(i.icon) + "<span>" + esc(i.label) + " <small style='color:var(--muted)'>· " + esc(g.label) + "</small></span></a>"); }); });
    if (EPA.can("dm-directory")) EPA.db.all("resources").filter(function (r) { return (r.name_en + " " + r.district).toLowerCase().indexOf(q) > -1; }).slice(0, 5).forEach(function (r) { hits.push('<a href="#/dm-directory?q=' + encodeURIComponent(r.name_en) + '">' + EPA.ti("locate") + "<span>" + esc(r.name_en) + " <small style='color:var(--muted)'>· " + esc(r.district) + "</small></span></a>"); });
    if (EPA.can("dm-users")) EPA.db.all("siteUsers").filter(function (r) { return r.name.toLowerCase().indexOf(q) > -1; }).slice(0, 4).forEach(function (r) { hits.push('<a href="#/dm-users?q=' + encodeURIComponent(r.name) + '">' + EPA.ti("user") + "<span>" + esc(r.name) + " <small style='color:var(--muted)'>· registered user</small></span></a>"); });
    box.innerHTML = hits.length ? hits.slice(0, 10).join("") : '<p style="padding:8px 10px;margin:0;color:var(--muted)">No matches.</p>'; box.hidden = false;
  });

  EPA.boot = function () {
    root = $("#root"); EPA.db.load();
    var sid = sessionStorage.getItem("epa-admin-session"); if (sid) { var u = EPA.db.get("admins", sid); if (u && u.active) EPA.me = u; }
    window.addEventListener("hashchange", route);
    if (EPA.me) render(); else renderLogin();
  };
})();
