/* Part 3 · Website Management — homepage content, categories, knowledge materials, events, media library */
(function () {
  "use strict";
  var EPA = window.EPA, $ = EPA.$, $$ = EPA.$$, esc = EPA.esc, ic = EPA.ic, db = EPA.db;
  var TDH_ICONS = ["legal", "support", "skills", "education", "livelihood", "childcare", "together", "justice", "siren", "protect", "health", "alert", "nature", "participate", "community", "gender", "mother", "locate", "book", "video", "doclist", "globe", "heart", "calendar", "message", "chats", "shieldcheck"];
  var FIND_ICONS = ["locate", "protect", "book", "climate", "support", "childcare", "education", "health", "legal", "justice", "community", "together", "participate", "gender", "mother", "nature", "heart", "shieldcheck", "handbook", "video", "doclist", "globe", "message", "search"];
  function langBadge(r, base) { var miss = ["hi", "bn"].filter(function (l) { return !r[base + "_" + l]; }); return miss.length ? '<span class="badge warn">' + miss.map(function (l) { return l.toUpperCase(); }).join(" · ") + " missing</span>" : '<span class="badge ok">EN · HI · BN</span>'; }
  function clip(s, n) { s = String(s || "").replace(/<[^>]+>/g, ""); return s.length > n ? s.slice(0, n) + "…" : s; }

  /* generic ordered content list (testimonials, key sites, helplines, categories) */
  function contentList(id, o) {
    EPA.screen(id, function (el) {
      el.innerHTML = '<div class="card" data-t></div>';
      var coll = o.coll, perm = id;
      function form(r) {
        EPA.drawer({ title: (r ? "Edit " : "Add ") + o.noun, sub: r ? clip(r[o.titleKey], 60) : "", wide: !!o.wide, body: EPA.fields(o.fields, r || o.defaults || {}) + (o.preview ? '<div class="sect" style="margin-top:20px">Preview</div><div data-prev style="margin-top:12px"></div>' : ""),
          mount: function (b) { if (o.preview) { var upd = function () { $("[data-prev]", b).innerHTML = o.preview(EPA.readQuiet(b, o.fields)); }; b.addEventListener("input", upd); b.addEventListener("change", upd); upd(); } },
          buttons: [{ label: "Save as draft", kind: "outline", hide: !o.status, run: function (b) { save(b, "draft"); } }, { label: EPA.can(perm, "publish") && o.status ? "Save & publish" : "Save", icon: "check", run: function (b) { save(b, EPA.can(perm, "publish") && o.status ? "published" : (r && r.status) || "draft"); } }] });
        function save(b, st) {
          var v = EPA.read(b, o.fields); if (!v) return;
          var rec = Object.assign(r || { order: db.all(coll).length + 1 }, v, { status: st, updated: new Date().toISOString() });
          db.put(coll, rec); EPA.log((r ? "Edited " : "Added ") + o.noun, clip(rec[o.titleKey], 50), EPA.item(id).label); EPA.closeDrawer(); EPA.toast(st === "published" ? "Saved and live on the site" : "Saved"); t.redraw();
        }
      }
      function move(r, d) { var list = db.all(coll).slice().sort(function (a, b) { return a.order - b.order; }), i = list.indexOf(r), j = i + d; if (j < 0 || j >= list.length) return; var tmp = list[j].order; list[j].order = r.order; r.order = tmp; db.put(coll, list[j]); db.put(coll, r); t.redraw(); }
      var t = EPA.table($("[data-t]", el), {
        perm: perm, rows: function () { return db.all(coll).slice().sort(function (a, b) { return a.order - b.order; }); }, search: o.search, ph: "Search " + o.nounPl, sortBy: null, size: 25,
        filters: o.status ? [{ k: "status", l: "Status", opts: ["published", "draft"] }] : [],
        cols: [{ k: "order", l: "#", r: function (r) { return '<span class="num">' + r.order + "</span>"; } }].concat(o.cols).concat(o.status ? [{ k: "status", l: "Status", r: function (r) { return EPA.badge(r.status); } }] : []),
        acts: function (r) { return (EPA.can(perm, "edit") ? EPA.btn("up", "", "up") + EPA.btn("down", "", "down") + EPA.btn("edit", "", "edit") : "") + (EPA.can(perm, "publish") && o.status ? EPA.btn("toggle", r.status === "published" ? "Unpublish" : "Publish", "", "ghost") : "") + (EPA.can(perm, "delete") ? EPA.btn("delete", "", "trash") : ""); },
        onAct: function (a, r) {
          if (a === "edit") form(r); if (a === "up") move(r, -1); if (a === "down") move(r, 1);
          if (a === "toggle") { r.status = r.status === "published" ? "draft" : "published"; db.put(coll, r); EPA.log(r.status === "published" ? "Published " + o.noun : "Unpublished " + o.noun, clip(r[o.titleKey], 50), EPA.item(id).label); t.redraw(); }
          if (a === "delete") { if (o.canDelete && o.canDelete(r) !== true) { EPA.confirm({ title: "Can't delete", text: o.canDelete(r), ok: "OK" }); return; } EPA.confirm({ title: "Delete this " + o.noun + "?", text: clip(r[o.titleKey], 120), ok: "Delete", danger: true }).then(function (y) { if (y) { db.del(coll, r.id); EPA.log("Deleted " + o.noun, clip(r[o.titleKey], 50), EPA.item(id).label); t.redraw(); } }); }
        }
      });
      return { sub: o.sub, acts: EPA.can(perm, "add") ? '<button class="btn" data-add>' + ic("plus") + "Add " + o.noun + "</button>" : "", onHead: function (h) { var b = $("[data-add]", h); if (b) b.onclick = function () { form(null); }; } };
    });
  }
  EPA.readQuiet = function (b, fields) { var o = {}; fields.forEach(function (f) { if (!f.name) return; (f.lang ? EPA.LANGS.map(function (l) { return f.name + "_" + l[0]; }) : [f.name]).forEach(function (n) { var e = $('[name="' + n + '"]', b), r = $('[data-name="' + n + '"]', b); o[n] = r ? r.innerHTML : e ? (e.type === "checkbox" ? e.checked : e.value) : ""; }); }); return o; };

  /* preview language switch shared by the homepage editors */
  function prevLangs() { return '<div class="seg sm" data-pl>' + EPA.LANGS.map(function (l, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-plang="' + l[0] + '">' + l[1] + "</button>"; }).join("") + "</div>"; }
  function bindPrevLang(el, upd) { var cur = "en"; el.addEventListener("click", function (e) { var b = e.target.closest("[data-plang]"); if (!b) return; cur = b.dataset.plang; $$("[data-plang]", el).forEach(function (x) { x.classList.toggle("on", x === b); }); upd(); }); return function () { return cur; }; }
  function pick(v, base, l) { return v[base + "_" + l] || ""; }
  function missing(l) { return '<span class="pv-miss">Not translated into ' + { hi: "Hindi", bn: "Bengali" }[l] + " yet. The English text shows instead.</span>"; }

  /* ---------------- Home banner (heading + text, 3 languages) ---------------- */
  EPA.screen("wm-banner", function (el) {
    var B = db.one("banner"), F = [{ name: "head", label: "Heading", lang: true, req: true }, { name: "text", label: "Banner text", type: "textarea", rows: 4, lang: true, req: true }];
    el.innerHTML = '<div class="grid"><div class="card c6"><div class="card-h"><div><h3>Banner text</h3><p>Status ' + EPA.badge(B.status) + " · last updated " + EPA.date(B.updated) + " by " + esc(B.by || "—") + '</p></div></div><div class="card-b" data-f>' + EPA.fields(F, B) + '<div class="form-acts"><button class="btn outline" data-draft>Save as draft</button><button class="btn" data-pub>' + ic("check") + 'Publish</button></div></div></div><div class="card c6"><div class="card-h"><h3>Preview</h3>' + prevLangs() + '</div><div class="card-b"><div class="hero-pv" data-prev></div></div></div></div>';
    var box = $("[data-f]", el), prev = $("[data-prev]", el), lang;
    function upd() { var v = EPA.readQuiet(box, F), l = lang(), h = pick(v, "head", l), t = pick(v, "text", l); prev.innerHTML = (l !== "en" && (!h || !t) ? missing(l) : "") + '<p class="pv-eyebrow">An initiative of Terre des hommes</p><h2>' + esc(h || v.head_en || "Heading") + "</h2><p>" + esc(t || v.text_en || "") + '</p><div class="pv-btns"><span>Locate Resources</span><span class="sec">Gain Knowledge</span></div>'; }
    lang = bindPrevLang(el, upd); box.addEventListener("input", upd); upd();
    function save(st) { var v = EPA.read(box, F); if (!v) return; Object.assign(B, v, { status: st, updated: new Date().toISOString(), by: EPA.me.name }); db.set("banner", B); EPA.log(st === "published" ? "Published home banner" : "Saved home banner draft", B.head_en, "Home banner"); EPA.toast(st === "published" ? "Banner published" : "Draft saved"); EPA.rerender(); }
    el.addEventListener("click", function (e) { if (e.target.closest("[data-draft]")) save("draft"); if (e.target.closest("[data-pub]")) save("published"); });
    return { sub: "The heading and text at the top of the website home page, in English, Hindi and Bengali." };
  });

  /* ---------------- What you'll find (fixed 4 cards: icon, heading, text) ---------------- */
  EPA.screen("wm-find", function (el) {
    var W = db.one("find"), FT = [{ name: "title", label: "Section heading", lang: true, req: true }];
    var FC = function (k) { return [{ name: "head" + k, label: "Card heading", lang: true, req: true }, { name: "text" + k, label: "Card text", type: "textarea", rows: 3, lang: true, req: true }]; };
    function flat() { var o = { title_en: W.title_en, title_hi: W.title_hi, title_bn: W.title_bn }; W.cards.forEach(function (c, k) { EPA.LANGS.forEach(function (l) { o["head" + k + "_" + l[0]] = c["head_" + l[0]]; o["text" + k + "_" + l[0]] = c["text_" + l[0]]; }); }); return o; }
    var vals = flat();
    function picker(k, cur) { return '<div class="fld full"><span class="lab">Icon *</span><div class="icopick" role="radiogroup" aria-label="Icon for card ' + (k + 1) + '">' + FIND_ICONS.map(function (n) { return '<label title="' + n + '"><input type="radio" name="icon' + k + '" value="' + n + '"' + (n === cur ? " checked" : "") + ' aria-label="' + n + '">' + EPA.ti(n) + "</label>"; }).join("") + "</div></div>"; }
    el.innerHTML = '<div class="grid"><div class="card c12"><div class="card-h"><div><h3>Section</h3><p>Status ' + EPA.badge(W.status) + " · last updated " + EPA.date(W.updated) + " by " + esc(W.by || "—") + '</p></div></div><div class="card-b" data-sec>' + EPA.fields(FT, vals) + "</div></div>" +
      W.cards.map(function (c, k) { return '<div class="card c6 find-card" data-card="' + k + '"><div class="card-h"><div><h3>Card ' + (k + 1) + "</h3><p>" + langBadge(c, "head") + '</p></div><span class="find-ico">' + EPA.ti(c.icon) + '</span></div><div class="card-b">' + picker(k, c.icon) + EPA.fields(FC(k), vals) + "</div></div>"; }).join("") +
      '<div class="card c12"><div class="card-h"><div><h3>Preview</h3><p>How the section looks on the home page</p></div>' + prevLangs() + '</div><div class="card-b"><div class="find-pv" data-prev></div><div class="form-acts"><button class="btn outline" data-draft>Save as draft</button><button class="btn" data-pub>' + ic("check") + "Publish</button></div></div></div></div>";
    var prev = $("[data-prev]", el), lang;
    function icon(k) { var r = $('input[name="icon' + k + '"]:checked', el); return r ? r.value : ""; }
    function upd() {
      var l = lang(), t = EPA.readQuiet($("[data-sec]", el), FT), any = false;
      var cards = W.cards.map(function (c, k) { var v = EPA.readQuiet($('[data-card="' + k + '"]', el), FC(k)), h = v["head" + k + "_" + l], x = v["text" + k + "_" + l]; if (!h || !x) any = true; $('[data-card="' + k + '"] .find-ico', el).innerHTML = EPA.ti(icon(k)); return '<div class="pv-bubble"><span class="pv-ico">' + EPA.ti(icon(k)) + "</span><h4>" + esc(h || v["head" + k + "_en"]) + "</h4><p>" + esc(x || v["text" + k + "_en"]) + "</p></div>"; }).join("");
      if (!t["title_" + l]) any = true;
      prev.innerHTML = (l !== "en" && any ? missing(l) : "") + "<h2>" + esc(t["title_" + l] || t.title_en) + '</h2><div class="pv-bubbles">' + cards + "</div>";
    }
    lang = bindPrevLang(el, upd); el.addEventListener("input", upd); el.addEventListener("change", upd); upd();
    function save(st) {
      var t = EPA.read($("[data-sec]", el), FT), ok = !!t, out = [];
      W.cards.forEach(function (c, k) { var v = EPA.read($('[data-card="' + k + '"]', el), FC(k)); if (!v) { ok = false; return; } var r = { icon: icon(k) }; EPA.LANGS.forEach(function (l) { r["head_" + l[0]] = v["head" + k + "_" + l[0]]; r["text_" + l[0]] = v["text" + k + "_" + l[0]]; }); out.push(r); });
      if (!ok) { var e = $(".fld.err", el); if (e) e.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      Object.assign(W, t, { cards: out, status: st, updated: new Date().toISOString(), by: EPA.me.name }); db.set("find", W);
      EPA.log(st === "published" ? "Published “What you'll find”" : "Saved “What you'll find” draft", "", "What you'll find"); EPA.toast(st === "published" ? "Section published" : "Draft saved"); EPA.rerender();
    }
    el.addEventListener("click", function (e) { if (e.target.closest("[data-draft]")) save("draft"); if (e.target.closest("[data-pub]")) save("published"); });
    return { sub: "The four cards under “What you'll find on EmpowerPlus” on the home page. There are always four: change each card's icon, heading and text." };
  });

  /* ---------------- Introduction (single rich text, 3 languages) ---------------- */
  EPA.screen("wm-intro", function (el) {
    var it = db.one("intro"), F = [{ name: "intro", label: "Introduction", type: "rte", lang: true, req: true }];
    var vals = { intro_en: it.en, intro_hi: it.hi, intro_bn: it.bn }, can = EPA.can("wm-intro", "edit");
    el.innerHTML = '<div class="grid"><div class="card c7"><div class="card-h"><div><h3>Text</h3><p>Status ' + EPA.badge(it.status) + " · last updated " + EPA.date(it.updated) + " by " + esc(it.by || "—") + '</p></div></div><div class="card-b" data-f>' + EPA.fields(F, vals) + (can ? '<div style="display:flex;gap:8px;margin-top:16px;justify-content:flex-end"><button class="btn outline" data-draft>Save as draft</button>' + (EPA.can("wm-intro", "publish") ? '<button class="btn" data-pub>' + ic("check") + "Publish</button>" : "") + "</div>" : "") + '</div></div><div class="card c5"><div class="card-h"><h3>Preview</h3></div><div class="card-b"><div data-prev style="font-size:14.5px;line-height:1.7"></div></div></div></div>';
    var box = $("[data-f]", el), prev = $("[data-prev]", el);
    var upd = function () { var on = $("[data-lt].on", box).dataset.lt, r = $('[data-name="intro_' + on + '"]', box); prev.innerHTML = '<h2 style="font:26px var(--f-head);color:#e87722;margin:0 0 10px">' + { en: "Introduction", hi: "परिचय", bn: "ভূমিকা" }[on] + "</h2>" + (r.innerHTML || '<p style="color:var(--muted)">No text in this language yet.</p>'); };
    box.addEventListener("input", upd); box.addEventListener("click", function () { setTimeout(upd, 0); }); upd();
    if (!can) $$("[contenteditable]", box).forEach(function (r) { r.contentEditable = false; });
    var save = function (st) { var v = EPA.read(box, F); if (!v) return; it.en = v.intro_en; it.hi = v.intro_hi; it.bn = v.intro_bn; it.status = st; it.updated = new Date().toISOString(); it.by = EPA.me.name; db.set("intro", it); EPA.log(st === "published" ? "Published introduction" : "Saved introduction draft", "", "Introduction"); EPA.toast(st === "published" ? "Introduction published" : "Draft saved"); };
    el.addEventListener("click", function (e) { if (e.target.closest("[data-draft]")) save("draft"); if (e.target.closest("[data-pub]")) save("published"); });
    return { sub: "The “Introduction” section on the home page, in English, Hindi and Bengali." };
  });

  contentList("wm-testimonials", {
    coll: "testimonials", noun: "testimonial", nounPl: "testimonials", titleKey: "text_en", status: true, wide: true, search: ["text_en", "name_en", "place_en"],
    sub: "Community voices shown on the home page and in Feedback. Keep quotes word for word.",
    fields: [{ name: "text", label: "Testimonial", type: "textarea", rows: 5, lang: true, req: true, hint: "Use the person's own words." }, { name: "name", label: "Name", lang: true, hint: "Leave empty to show it without a name." }, { name: "place_en", label: "Place" }, { name: "photo", label: "Photo (optional)", type: "image", hint: "Only with the person's written consent." }],
    cols: [{ k: "text_en", l: "Testimonial", sort: false, r: function (r) { return '<span style="display:block;max-width:520px">' + esc(clip(r.text_en, 140)) + "</span>"; } }, { k: "name_en", l: "Name", r: function (r) { return esc(r.name_en || "—") + (r.place_en ? '<span class="sub">' + esc(r.place_en) + "</span>" : ""); } }, { k: "lang", l: "Languages", sort: false, r: function (r) { return langBadge(r, "text"); } }],
    preview: function (v) { return '<div style="background:#efefff;border-radius:16px;padding:18px"><div style="font:44px/.5 var(--f-head);color:#304860;height:18px">“</div><p style="font:17px/1.35 var(--f-quote, serif);margin:0 0 10px">' + esc(v.text_en || "") + "</p><b>" + esc(v.name_en || "") + (v.place_en ? ", " + esc(v.place_en) : "") + "</b></div>"; }
  });
  contentList("wm-keysites", {
    coll: "keysites", noun: "key site", nounPl: "key sites", titleKey: "title_en", status: true, search: ["title_en", "url"],
    sub: "The “Links To Key Sites” section — official portals where people can register complaints.",
    fields: [{ name: "title", label: "Heading", lang: true, req: true }, { name: "desc", label: "Description", type: "textarea", rows: 3, lang: true }, { name: "url", label: "Link", type: "url", req: true, strictUrl: true, full: true, msg: "Enter a full link starting with http:// or https://" }],
    cols: [{ k: "title_en", l: "Heading", r: function (r) { return '<span class="ttl">' + esc(r.title_en) + '</span><span class="sub">' + esc(clip(r.desc_en, 90)) + "</span>"; } }, { k: "url", l: "Link", r: function (r) { return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.url.replace(/^https?:\/\//, "").split("/")[0]) + "</a>"; } }, { k: "lang", l: "Languages", sort: false, r: function (r) { return langBadge(r, "title"); } }]
  });
  contentList("wm-helplines", {
    coll: "helplines", noun: "helpline", nounPl: "helplines", titleKey: "cat_en", status: true, search: ["cat_en", "number"],
    sub: "Helpline Numbers shown with the “not for emergencies” notice on every page and in the app.",
    fields: [{ name: "cat", label: "Helpline category", lang: true, req: true }, { name: "number", label: "Helpline number", req: true, check: function (v) { return /^[0-9 +-]{3,15}$/.test(v) || "Use digits only"; } }, { name: "icon", label: "Icon", type: "select", options: TDH_ICONS }],
    cols: [{ k: "cat_en", l: "Category", r: function (r) { return '<span style="display:inline-flex;gap:10px;align-items:center">' + EPA.ti(r.icon || "siren") + '<span class="ttl">' + esc(r.cat_en) + "</span></span>"; } }, { k: "number", l: "Number", r: function (r) { return '<span class="num" style="font-size:16px">' + esc(r.number) + "</span>"; } }, { k: "lang", l: "Languages", sort: false, r: function (r) { return langBadge(r, "cat"); } }]
  });
  contentList("wm-categories", {
    coll: "categories", noun: "category", nounPl: "categories", titleKey: "name_en", status: true, search: ["name_en"],
    sub: "Categories for Locate Resources and Upload Data On Resources.",
    fields: [{ name: "name", label: "Category", lang: true, req: true }, { name: "icon", label: "Category icon", type: "select", options: TDH_ICONS, req: true }],
    cols: [{ k: "name_en", l: "Category", r: function (r) { return '<span style="display:inline-flex;gap:10px;align-items:center">' + EPA.ti(r.icon) + '<span class="ttl">' + esc(r.name_en) + "</span></span>"; } }, { k: "count", l: "Resources", cls: "r", sv: function (r) { return db.all("resources").filter(function (x) { return x.category === r.name_en; }).length; }, r: function (r) { return '<span class="num">' + db.all("resources").filter(function (x) { return x.category === r.name_en && x.status === "published"; }).length + "</span>"; } }, { k: "lang", l: "Languages", sort: false, r: function (r) { return langBadge(r, "name"); } }],
    canDelete: function (r) { var n = db.all("resources").filter(function (x) { return x.category === r.name_en; }).length; return n ? n + " resources use this category. Move them to another category first." : true; }
  });

  /* ---------------- LocalLink banner ---------------- */
  EPA.screen("wm-locallink", function (el) {
    var L = db.one("locallink"), F = [{ name: "image", label: "Banner image", type: "image", req: true }, { name: "url", label: "Link", type: "url", req: true, strictUrl: true, full: true }, { name: "alt", label: "Banner text (for screen readers)", lang: true, req: true }, { name: "showWeb", label: "Website", type: "switch", on: "Show on the website home page" }, { name: "showApp", label: "App", type: "switch", on: "Show in the app (Home, Me, Learn)" }];
    el.innerHTML = '<div class="grid"><div class="card c6"><div class="card-h"><div><h3>Banner</h3><p>' + EPA.badge(L.status) + " · updated " + EPA.date(L.updated) + '</p></div></div><div class="card-b" data-f>' + EPA.fields(F, L) + (EPA.can("wm-locallink", "edit") ? '<div style="display:flex;justify-content:flex-end;margin-top:16px;gap:8px"><button class="btn" data-save>' + ic("check") + "Save" + (EPA.can("wm-locallink", "publish") ? " & publish" : "") + "</button></div>" : "") + '</div></div><div class="card c6"><div class="card-h"><h3>Preview</h3></div><div class="card-b"><a data-prev target="_blank" rel="noopener" style="display:block;border-radius:20px;overflow:hidden"><img alt="" style="width:100%;display:block"></a></div></div></div>';
    var box = $("[data-f]", el), upd = function () { var v = EPA.readQuiet(box, F); $("[data-prev] img", el).src = $(".upload", box).dataset.blob || v.image; $("[data-prev] img", el).alt = v.alt_en; $("[data-prev]", el).href = v.url; };
    box.addEventListener("input", upd); box.addEventListener("change", upd); upd();
    el.addEventListener("click", function (e) { if (!e.target.closest("[data-save]")) return; var v = EPA.read(box, F); if (!v) return; Object.assign(L, v, { updated: new Date().toISOString(), status: EPA.can("wm-locallink", "publish") ? "published" : L.status }); db.set("locallink", L); EPA.log("Updated LocalLink banner", "", "LocalLink banner"); EPA.toast("Banner saved"); });
    return { sub: "“Access FREE e-learning from LocalLink Hub” — shown on the website and in the app." };
  });

  /* ---------------- Knowledge materials ---------------- */
  EPA.screen("wm-materials", function (el) {
    var SECTIONS = ["Learning", "Library", "IEC Materials", "Key Principles and Policies"];
    var F = [{ name: "title", label: "Title", req: true, full: true }, { name: "section", label: "Under menu", type: "select", options: SECTIONS, req: true }, { name: "type", label: "Material type", type: "select", options: ["File", "Video"], req: true },
      { name: "lang", label: "Language", type: "select", options: ["English", "Hindi", "Bengali", "—"] }, { name: "category", label: "Category", type: "select", options: function () { return db.all("matcats").map(function (c) { return c.name; }); } },
      { name: "file", label: "File or video URL", type: "url", req: true, strictUrl: true, full: true, hint: "Copy it from the Media library." }, { name: "cover", label: "Cover picture", type: "image" },
      { name: "status", label: "Status", type: "select", options: [["public", "Public — anyone can view"], ["private", "Private — users must request access"], ["invisible", "Invisible — hidden from the site"]], req: true },
      { name: "keywords", label: "Key words (comma separated)", type: "textarea", rows: 2 }];
    el.innerHTML = '<div class="card" data-t></div>';
    function form(m) { EPA.drawer({ title: m ? "Edit material" : "Add material", sub: m ? m.section : "Learning, Library, IEC Materials or Key Principles and Policies", body: EPA.fields(F, m || { section: "Library", type: "File", status: "public", lang: "English" }), buttons: [{ label: "Save", icon: "check", run: function (b) { var v = EPA.read(b, F); if (!v) return; var up = $(".upload", b).dataset.blob; var rec = Object.assign(m || {}, v, { updated: new Date().toISOString() }); if (up) rec.cover = up; db.put("materials", rec); EPA.log(m ? "Edited material" : "Added material", rec.title, "Knowledge materials"); EPA.closeDrawer(); EPA.toast("Material saved"); t.redraw(); } }] }); }
    var t = EPA.table($("[data-t]", el), {
      perm: "wm-materials", rows: function () { return db.all("materials"); }, search: ["title", "keywords"], ph: "Search title or key words", sortBy: "updated", dir: -1, select: true,
      filters: [{ k: "section", l: "Under menu", opts: SECTIONS }, { k: "type", l: "Type", opts: ["File", "Video"] }, { k: "status", l: "Status", opts: ["public", "private", "invisible"] }, { k: "category", l: "Category", opts: function () { return db.all("matcats").map(function (c) { return c.name; }); } }],
      cols: [{ k: "cover", l: "", sort: false, csv: false, r: function (m) { return '<img class="th' + (m.type === "Video" ? " wide" : "") + '" src="' + esc(m.cover) + '" alt="" loading="lazy">'; } }, { k: "title", l: "Title", r: function (m) { return '<span class="ttl">' + esc(m.title) + '</span><span class="sub">' + esc(m.section) + " · " + esc(m.category) + "</span>"; } }, { k: "type", l: "Type", r: function (m) { return '<span class="badge plain">' + esc(m.type) + "</span>"; } }, { k: "lang", l: "Language" }, { k: "status", l: "Status", r: function (m) { return EPA.badge(m.status); } }, { k: "updated", l: "Updated", r: function (m) { return EPA.date(m.updated); } }],
      acts: function () { return (EPA.can("wm-materials", "edit") ? EPA.btn("edit", "", "edit") : "") + (EPA.can("wm-materials", "delete") ? EPA.btn("delete", "", "trash") : ""); },
      onAct: function (a, m) { if (a === "edit") form(m); if (a === "delete") EPA.confirm({ title: "Delete “" + m.title + "”?", text: "It will be removed from " + m.section + ".", ok: "Delete", danger: true }).then(function (y) { if (y) { db.del("materials", m.id); EPA.log("Deleted material", m.title, "Knowledge materials"); t.redraw(); } }); },
      bulk: [{ l: "Make public", act: "publish", run: function (ids) { ids.forEach(function (id) { var m = db.get("materials", id); m.status = "public"; db.put("materials", m); }); EPA.toast(ids.length + " made public"); } }, { l: "Hide", act: "publish", run: function (ids) { ids.forEach(function (id) { var m = db.get("materials", id); m.status = "invisible"; db.put("materials", m); }); EPA.toast(ids.length + " hidden"); } }],
      csv: "knowledge-materials"
    });
    return { sub: "Videos, handbooks, posters and policies for Gain Knowledge and Key Principles and Policies.", acts: EPA.can("wm-materials", "add") ? '<button class="btn" data-add>' + ic("plus") + "Add material</button>" : "", onHead: function (h) { var b = $("[data-add]", h); if (b) b.onclick = function () { form(null); }; } };
  });
  contentList("wm-matcats", {
    coll: "matcats", noun: "material category", nounPl: "categories", titleKey: "name", search: ["name"],
    sub: "Categories used to group knowledge materials and events.",
    fields: [{ name: "name", label: "Category name", req: true, full: true }],
    cols: [{ k: "name", l: "Category", r: function (r) { return '<span class="ttl">' + esc(r.name) + "</span>"; } }, { k: "used", l: "Used by", cls: "r", sort: false, r: function (r) { return '<span class="num">' + (db.all("materials").filter(function (m) { return m.category === r.name; }).length + db.all("events").filter(function (m) { return m.category === r.name; }).length) + "</span>"; } }],
    canDelete: function (r) { var n = db.all("materials").filter(function (m) { return m.category === r.name; }).length + db.all("events").filter(function (m) { return m.category === r.name; }).length; return n ? n + " materials or events use this category." : true; }
  });

  /* ---------------- Webinars & training (one form) ---------------- */
  EPA.screen("wm-events", function (el) {
    var F = [{ name: "type", label: "Event type", type: "select", options: ["Webinar", "Training"], req: true }, { name: "category", label: "Category", type: "select", options: function () { return db.all("matcats").map(function (c) { return c.name; }); }, req: true },
      { name: "title", label: "Title of training", req: true, full: true }, { name: "date", label: "Date", type: "date", req: true }, { name: "venue", label: "Location/Venue", req: true },
      { name: "mode", label: "Mode", type: "select", options: ["virtual", "physical"], req: true }, { name: "ownership", label: "Ownership", type: "select", options: ["TDH", "Others"], req: true },
      { name: "participation", label: "Process Of Participation", type: "select", options: ["Walk-In/Open", "registration"], req: true }, { name: "link", label: "Registration / meeting link", type: "url", strictUrl: true },
      { name: "cover", label: "Cover Image", type: "image" }, { name: "desc", label: "Short Description", type: "textarea", rows: 4, req: true }];
    el.innerHTML = '<div class="card" data-t></div>';
    var today = new Date().toISOString().slice(0, 10), when = function (e) { return e.date >= today ? "upcoming" : "past"; };
    function form(ev) { EPA.drawer({ title: ev ? "Edit event" : "Create webinar or training", body: EPA.fields(F, ev || { type: "Webinar", mode: "virtual", ownership: "TDH", participation: "registration" }), buttons: [{ label: "Save as draft", kind: "outline", run: function (b) { save(b, "draft"); } }, { label: EPA.can("wm-events", "publish") ? "Save & publish" : "Save", icon: "check", run: function (b) { save(b, EPA.can("wm-events", "publish") ? "published" : "draft"); } }] });
      function save(b, st) { var v = EPA.read(b, F); if (!v) return; var up = $(".upload", b).dataset.blob; var rec = Object.assign(ev || {}, v, { status: st }); if (up) rec.cover = up; db.put("events", rec); EPA.log(ev ? "Edited event" : "Created event", rec.title, "Webinars & training"); EPA.closeDrawer(); EPA.toast(st === "published" ? "Event published" : "Saved as draft"); t.redraw(); } }
    var t = EPA.table($("[data-t]", el), {
      perm: "wm-events", rows: function () { return db.all("events"); }, search: ["title", "venue"], ph: "Search events", sortBy: "date", dir: -1,
      filters: [{ k: "type", l: "Type", opts: ["Webinar", "Training"] }, { k: when, l: "When", opts: ["upcoming", "past"] }, { k: "status", l: "Status", opts: ["published", "draft"] }],
      cols: [{ k: "title", l: "Event", r: function (e) { return '<span class="ttl">' + esc(e.title) + '</span><span class="sub">' + esc(e.category) + " · " + esc(e.ownership) + "</span>"; } }, { k: "type", l: "Type", r: function (e) { return '<span class="badge plain">' + esc(e.type) + "</span>"; } }, { k: "date", l: "Date", r: function (e) { return EPA.date(e.date) + '<span class="sub">' + EPA.badge(when(e)) + "</span>"; } }, { k: "venue", l: "Venue", r: function (e) { return esc(e.venue) + '<span class="sub">' + esc(e.mode) + " · " + esc(e.participation) + "</span>"; } }, { k: "status", l: "Status", r: function (e) { return EPA.badge(e.status); } }],
      acts: function () { return (EPA.can("wm-events", "edit") ? EPA.btn("edit", "", "edit") + EPA.btn("dup", "", "copy") : "") + (EPA.can("wm-events", "delete") ? EPA.btn("delete", "", "trash") : ""); },
      onAct: function (a, e) { if (a === "edit") form(e); if (a === "dup") { var c = Object.assign({}, e, { id: null, title: e.title + " (copy)", status: "draft" }); delete c.id; db.put("events", c); EPA.toast("Duplicated as draft"); t.redraw(); } if (a === "delete") EPA.confirm({ title: "Delete this event?", text: e.title, ok: "Delete", danger: true }).then(function (y) { if (y) { db.del("events", e.id); EPA.log("Deleted event", e.title, "Webinars & training"); t.redraw(); } }); },
      csv: "events"
    });
    return { sub: "Upcoming Events on the website and app. One form for both webinars and trainings.", acts: EPA.can("wm-events", "add") ? '<button class="btn" data-add>' + ic("plus") + "Create event</button>" : "", onHead: function (h) { var b = $("[data-add]", h); if (b) b.onclick = function () { form(null); }; } };
  });

  /* ---------------- Media library (EPP Drive) ---------------- */
  EPA.screen("wm-media", function (el) {
    var folder = db.one("folders")[0], sel = {};
    function draw() {
      var folders = db.one("folders"), files = db.all("media").filter(function (f) { return f.folder === folder; }), n = Object.keys(sel).filter(function (k) { return sel[k]; }).length;
      el.innerHTML = '<div class="card"><div class="tbar"><label class="tsearch">' + ic("search") + '<input type="search" placeholder="Search files" data-fq></label><span class="grow"></span>' + (n && EPA.can("wm-media", "delete") ? '<button class="btn sm danger" data-del>' + ic("trash") + "Delete " + n + "</button>" : "") + (EPA.can("wm-media", "add") ? '<button class="btn sm outline" data-nf>' + ic("folder") + 'New folder</button><label class="btn sm" style="cursor:pointer">' + ic("upload") + 'Upload<input type="file" multiple hidden data-upfiles></label>' : "") + '</div><div class="files"><div class="ftree">' + folders.map(function (f) { return '<button data-fd="' + esc(f) + '" class="' + (f === folder ? "on" : "") + '">' + ic("folder") + esc(f) + "<small>" + db.all("media").filter(function (x) { return x.folder === f; }).length + "</small></button>"; }).join("") + '</div><div class="fgrid" data-grid>' +
        (files.length ? files.map(function (f) { return '<div class="file" data-id="' + f.id + '" data-n="' + esc(f.name.toLowerCase()) + '"><input type="checkbox" aria-label="Select ' + esc(f.name) + '"' + (sel[f.id] ? " checked" : "") + '><div class="fth">' + (f.kind === "image" && f.url ? '<img src="' + esc(f.url) + '" alt="" loading="lazy">' : EPA.ti(f.kind === "video" ? "video" : "doclist")) + '</div><div class="fn"><b title="' + esc(f.name) + '">' + esc(f.name) + "</b><small>" + esc(f.size) + " · " + EPA.date(f.at) + '</small><div style="margin-top:6px"><button class="btn sm ghost" data-copy style="padding:0 6px;height:24px">' + ic("copy") + "Copy URL</button></div></div></div>"; }).join("") : '<div class="empty" style="grid-column:1/-1">' + EPA.dr("book") + "This folder is empty.</div>") + "</div></div></div>";
    }
    el.addEventListener("click", function (e) {
      var fd = e.target.closest("[data-fd]"); if (fd) { folder = fd.dataset.fd; sel = {}; draw(); return; }
      if (e.target.closest("[data-copy]")) { var f = db.get("media", e.target.closest("[data-id]").dataset.id); if (navigator.clipboard) navigator.clipboard.writeText(f.url || f.name); EPA.toast("File URL copied"); return; }
      if (e.target.closest("[data-nf]")) { var nm = prompt("Folder name"); if (nm) { var fs = db.one("folders"); if (fs.indexOf(nm) < 0) { fs.push(nm); db.set("folders", fs); } folder = nm; EPA.log("Created folder", nm, "Media library"); draw(); } return; }
      if (e.target.closest("[data-del]")) { var ids = Object.keys(sel).filter(function (k) { return sel[k]; }); EPA.confirm({ title: "Delete " + ids.length + " file(s)?", text: "Pages that use these files will show a broken image.", ok: "Delete", danger: true }).then(function (y) { if (y) { ids.forEach(function (id) { db.del("media", id); }); EPA.log("Deleted files", ids.length + " files", "Media library"); sel = {}; draw(); } }); }
    });
    el.addEventListener("change", function (e) {
      if (e.target.type === "checkbox" && e.target.closest("[data-id]")) { sel[e.target.closest("[data-id]").dataset.id] = e.target.checked; draw(); }
      if (e.target.matches("[data-upfiles]")) { Array.prototype.forEach.call(e.target.files, function (f) { db.put("media", { folder: folder, name: f.name, url: /^image\//.test(f.type) ? URL.createObjectURL(f) : "", kind: /^image\//.test(f.type) ? "image" : /^video\//.test(f.type) ? "video" : "file", size: (f.size / 1024 > 1024 ? (f.size / 1048576).toFixed(1) + " MB" : Math.round(f.size / 1024) + " KB"), at: new Date().toISOString() }); }); EPA.log("Uploaded files", e.target.files.length + " files", "Media library"); EPA.toast(e.target.files.length + " file(s) uploaded to " + folder); draw(); }
    });
    el.addEventListener("input", function (e) { if (e.target.matches("[data-fq]")) { var q = e.target.value.toLowerCase(); $$("[data-n]", el).forEach(function (c) { c.hidden = q && c.dataset.n.indexOf(q) < 0; }); } });
    draw();
    return { sub: "Images, documents and raw videos used on the website and app (EPP Drive)." };
  });
})();
