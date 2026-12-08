/* Part 2 · Data Management — what users submit: resources, change requests, access requests, registered users, deletion requests, feedback */
(function () {
  "use strict";
  var EPA = window.EPA, $ = EPA.$, $$ = EPA.$$, esc = EPA.esc, ic = EPA.ic, db = EPA.db;
  var states = function () { return Object.keys(EPA.DISTRICTS); };
  var RF = [
    { type: "section", label: "Location" },
    { name: "state", label: "Select State", type: "select", req: true, options: states },
    { name: "district", label: "Select District", type: "select", req: true, options: function () { return []; } },
    { name: "block", label: "Name Of Block" }, { name: "category", label: "Category Of Resources", type: "select", req: true, options: function () { return EPA.CATS; } },
    { name: "lat", label: "Latitude", type: "number" }, { name: "lng", label: "Longitude", type: "number" },
    { type: "section", label: "Details" },
    { name: "entity", label: "Type Of Entity", type: "select", req: true, options: ["Institutional", "Individual"] },
    { name: "name", label: "Name Of Institution / Individual", lang: true, req: true },
    { name: "designation", label: "Designation of Key functionary, if institution", lang: true },
    { name: "services", label: "Key services", lang: true, type: "textarea", rows: 3, req: true },
    { name: "address", label: "Postal Address", lang: true, type: "textarea", rows: 2, req: true },
    { type: "section", label: "Contact" },
    { name: "phone", label: "Telephone / Mobile", req: true }, { name: "email", label: "Email", type: "email" },
    { name: "website", label: "Website of the resource, if available", type: "url", full: true }
  ];
  function bindDistricts(b, cur) {
    var s = $('[name="state"]', b), d = $('[name="district"]', b);
    var fill = function () { d.innerHTML = '<option value="">Select</option>' + (EPA.DISTRICTS[s.value] || []).map(function (x) { return "<option" + (x === cur ? " selected" : "") + ">" + esc(x) + "</option>"; }).join(""); };
    s.addEventListener("change", function () { cur = ""; fill(); }); fill();
  }
  function mapLink(r) { return r.lat && r.lng ? '<a class="btn outline sm" href="https://www.openstreetmap.org/?mlat=' + r.lat + "&mlon=" + r.lng + '#map=14/' + r.lat + "/" + r.lng + '" target="_blank" rel="noopener">' + ic("map") + "Check location on map</a>" : ""; }
  function langGaps(r) { var miss = ["hi", "bn"].filter(function (l) { return !r["name_" + l]; }); return miss.length ? '<span class="badge warn" title="Translation missing">' + miss.map(function (l) { return l.toUpperCase(); }).join(" · ") + " missing</span>" : '<span class="badge ok">EN · HI · BN</span>'; }

  EPA.resourceDrawer = function (r, opts) {
    opts = opts || {}; var isNew = !r;
    var b = EPA.drawer({
      title: isNew ? "Add resource" : opts.review ? "Review submission" : "Edit resource", sub: isNew ? "Adds a service to the directory" : (opts.review ? "Submitted by " + r.submittedBy + " · " + EPA.date(r.submittedAt) : r.name_en), wide: true,
      body: (opts.review ? '<div class="note" style="margin-bottom:16px">' + ic("info") + "<span>Check the details, add Hindi and Bengali where you can, then publish. The submitter isn't notified of edits.</span></div>" : "") + EPA.fields(RF, r || { state: "Jharkhand", entity: "Institutional" }) + '<div style="margin-top:14px">' + (r ? mapLink(r) : "") + "</div>",
      buttons: [
        { label: "Reject", icon: "x", kind: "danger", left: true, hide: !opts.review || !EPA.can("dm-submissions", "delete"), run: function () { rejectSub(r, opts.done); } },
        { label: "Save as draft", kind: "outline", hide: !!opts.review, run: function (body) { save(body, isNew ? "unpublished" : r.status); } },
        { label: opts.review ? "Publish" : "Save & publish", icon: "check", hide: !EPA.can(opts.review ? "dm-submissions" : "dm-directory", "publish"), run: function (body) { save(body, "published"); } }
      ]
    });
    bindDistricts(b, r && r.district);
    function save(body, status) {
      var v = EPA.read(body, RF); if (!v) return;
      var rec = Object.assign(r || { submittedBy: EPA.me.name, submittedAt: new Date().toISOString() }, v, { status: status, updatedAt: new Date().toISOString() });
      db.put("resources", rec); EPA.log(status === "published" ? "Published resource" : "Saved resource", rec.name_en, opts.review ? "Resource submissions" : "Resource directory");
      EPA.closeDrawer(); EPA.toast(status === "published" ? "Published to the directory" : "Saved"); if (opts.done) opts.done(); EPA.refreshBadges();
    }
  };
  function rejectSub(r, done) {
    EPA.confirm({ title: "Reject this submission?", text: "“" + r.name_en + "” will be removed from the queue and won't appear on the site.", ok: "Reject", danger: true }).then(function (y) {
      if (!y) return; r.status = "rejected"; db.put("resources", r); EPA.log("Rejected resource", r.name_en, "Resource submissions"); EPA.closeDrawer(); EPA.toast("Submission rejected"); if (done) done(); EPA.refreshBadges();
    });
  }
  EPA.refreshBadges = function () {
    EPA.MENU.forEach(function (g) { g.items.forEach(function (i) { if (!i.badge) return; var a = $('[data-nav="' + i.id + '"]'); if (!a) return; var b = $(".badge", a), c = i.badge(); if (c && !b) { b = document.createElement("span"); b.className = "badge num"; a.appendChild(b); } if (b) { if (c) b.textContent = c; else b.remove(); } }); });
  };

  /* ---------------- Resource submissions (new + change requests) ---------------- */
  EPA.screen("dm-submissions", function (el, ctx) {
    var tab = ctx.q.get("tab") || "new", t;
    function draw() {
      var pn = db.all("resources").filter(function (r) { return r.status === "pending"; }).length, pc = db.all("changes").filter(function (c) { return c.status === "pending"; }).length;
      el.innerHTML = '<div class="seg" style="margin-bottom:16px"><button data-tab="new" class="' + (tab === "new" ? "on" : "") + '">New submissions · ' + pn + '</button><button data-tab="chg" class="' + (tab === "chg" ? "on" : "") + '">Change requests · ' + pc + '</button></div><div class="card" data-t></div>';
      var host = $("[data-t]", el);
      if (tab === "new") t = EPA.table(host, {
        perm: "dm-submissions", rows: function () { return db.all("resources").filter(function (r) { return r.status === "pending"; }); }, search: ["name_en", "district", "submittedBy"], ph: "Search submissions", sortBy: "submittedAt", dir: -1, select: true,
        filters: [{ k: "state", l: "State", opts: states }, { k: "category", l: "Category", opts: function () { return EPA.CATS; } }],
        cols: [{ k: "name_en", l: "Resource", r: function (r) { return '<span class="ttl">' + esc(r.name_en) + '</span><span class="sub">' + esc(r.category) + " · " + esc(r.entity) + "</span>"; } }, { k: "district", l: "Location", r: function (r) { return esc(r.district) + '<span class="sub">' + esc(r.state) + "</span>"; } }, { k: "submittedBy", l: "Submitted by" }, { k: "submittedAt", l: "Received", r: function (r) { return EPA.date(r.submittedAt) + '<span class="sub">' + EPA.days(r.submittedAt) + " days ago</span>"; } }],
        acts: function () { return EPA.btn("review", "Review", "eye", "") + (EPA.can("dm-submissions", "delete") ? EPA.btn("reject", "", "x") : ""); },
        onAct: function (a, r) { if (a === "review") EPA.resourceDrawer(r, { review: true, done: draw }); if (a === "reject") rejectSub(r, draw); },
        bulk: [{ l: "Publish selected", act: "publish", run: function (ids) { ids.forEach(function (id) { var r = db.get("resources", id); r.status = "published"; db.put("resources", r); }); EPA.log("Published resources", ids.length + " items", "Resource submissions"); EPA.toast(ids.length + " published"); draw(); EPA.refreshBadges(); } },
               { l: "Reject selected", kind: "danger", act: "delete", run: function (ids) { return EPA.confirm({ title: "Reject " + ids.length + " submissions?", ok: "Reject", danger: true }).then(function (y) { if (!y) return; ids.forEach(function (id) { var r = db.get("resources", id); r.status = "rejected"; db.put("resources", r); }); EPA.log("Rejected resources", ids.length + " items", "Resource submissions"); draw(); EPA.refreshBadges(); }); } }],
        empty: "No new submissions — all caught up."
      });
      else t = EPA.table(host, {
        perm: "dm-submissions", rows: function () { return db.all("changes").filter(function (c) { return c.status === "pending"; }); }, sortBy: "at", dir: -1,
        cols: [{ k: "resId", l: "Resource", r: function (c) { var r = db.get("resources", c.resId) || {}; return '<span class="ttl">' + esc(r.name_en) + '</span><span class="sub">' + esc(r.district || "") + "</span>"; } }, { k: "changes", l: "Fields changed", sort: false, r: function (c) { return Object.keys(c.changes).map(function (k) { return '<span class="badge plain" style="margin-right:4px">' + esc(label(k)) + "</span>"; }).join(""); } }, { k: "submittedBy", l: "Suggested by" }, { k: "at", l: "Received", r: function (c) { return EPA.date(c.at); } }],
        acts: function () { return EPA.btn("compare", "Compare", "eye", ""); },
        onAct: function (a, c) { compare(c); }, empty: "No change requests."
      });
    }
    function label(k) { var f = RF.filter(function (x) { return x.name === k || x.name + "_en" === k; })[0]; return f ? f.label : k; }
    function compare(c) {
      var r = db.get("resources", c.resId), keys = ["name_en", "category", "district", "address_en", "services_en", "designation_en", "phone", "email", "website"];
      Object.keys(c.changes).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
      EPA.drawer({ title: "Compare change request", sub: r.name_en + " · suggested by " + c.submittedBy, wide: true,
        body: '<div class="cmp"><div class="h">Field</div><div class="h">Current</div><div class="h">Proposed</div>' + keys.map(function (k) { var ch = k in c.changes; return '<div class="k">' + esc(label(k)) + '</div><div class="' + (ch ? "chg" : "") + '">' + esc(r[k] || "—") + '</div><div class="' + (ch ? "chg new" : "") + '">' + esc(ch ? c.changes[k] : r[k] || "—") + "</div>"; }).join("") + "</div>",
        buttons: [{ label: "Reject", kind: "danger", icon: "x", left: true, hide: !EPA.can("dm-submissions", "delete"), run: function () { c.status = "rejected"; db.put("changes", c); EPA.log("Rejected change request", r.name_en, "Resource submissions"); EPA.closeDrawer(); EPA.toast("Change request rejected"); draw(); EPA.refreshBadges(); } },
                  { label: "Approve & update", icon: "check", hide: !EPA.can("dm-submissions", "publish"), run: function () { Object.assign(r, c.changes, { updatedAt: new Date().toISOString() }); db.put("resources", r); c.status = "approved"; db.put("changes", c); EPA.log("Approved change request", r.name_en, "Resource submissions"); EPA.closeDrawer(); EPA.toast("Resource updated"); draw(); EPA.refreshBadges(); } }] });
    }
    el.addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; draw(); } });
    draw();
    return { sub: "Services submitted through “Upload Data On Resources”, and suggested edits to existing ones. Review, translate and publish." };
  });

  /* ---------------- Resource directory ---------------- */
  EPA.screen("dm-directory", function (el, ctx) {
    el.innerHTML = '<div class="card" data-t></div>';
    var t = EPA.table($("[data-t]", el), {
      perm: "dm-directory", q: ctx.q.get("q") || "", rows: function () { return db.all("resources").filter(function (r) { return r.status === "published" || r.status === "unpublished"; }); }, search: ["name_en", "district", "services_en", "phone"], ph: "Search name, district, service or phone", sortBy: "updatedAt", dir: -1, select: true,
      filters: [{ k: "state", l: "State", opts: states }, { k: "category", l: "Category", opts: function () { return EPA.CATS; } }, { k: "entity", l: "Type", opts: ["Institutional", "Individual"] }, { k: "status", l: "Status", opts: ["published", "unpublished"] }],
      cols: [{ k: "name_en", l: "Resource", r: function (r) { return '<span class="ttl">' + esc(r.name_en) + '</span><span class="sub">' + esc(r.category) + "</span>"; }, cv: function (r) { return r.name_en; } }, { k: "district", l: "Location", r: function (r) { return esc(r.district) + '<span class="sub">' + esc(r.block) + ", " + esc(r.state) + "</span>"; } }, { k: "phone", l: "Contact", r: function (r) { return '<span class="num">' + esc(r.phone) + '</span><span class="sub">' + esc(r.email) + "</span>"; } }, { k: "lang", l: "Languages", sort: false, r: langGaps, csv: false }, { k: "status", l: "Status", r: function (r) { return EPA.badge(r.status); } }, { k: "updatedAt", l: "Updated", r: function (r) { return EPA.date(r.updatedAt); } }],
      csvCols: [["Name", function (r) { return r.name_en; }], ["Category", function (r) { return r.category; }], ["Type", function (r) { return r.entity; }], ["State", function (r) { return r.state; }], ["District", function (r) { return r.district; }], ["Block", function (r) { return r.block; }], ["Address", function (r) { return r.address_en; }], ["Key services", function (r) { return r.services_en; }], ["Phone", function (r) { return r.phone; }], ["Email", function (r) { return r.email; }], ["Website", function (r) { return r.website; }], ["Latitude", function (r) { return r.lat; }], ["Longitude", function (r) { return r.lng; }], ["Status", function (r) { return r.status; }]],
      acts: function (r) { return (EPA.can("dm-directory", "edit") ? EPA.btn("edit", "", "edit") : "") + (EPA.can("dm-directory", "publish") ? EPA.btn("toggle", r.status === "published" ? "Unpublish" : "Publish", "", "ghost") : "") + (EPA.can("dm-directory", "delete") ? EPA.btn("delete", "", "trash") : ""); },
      onAct: function (a, r) {
        if (a === "edit") EPA.resourceDrawer(r, { done: t.redraw });
        if (a === "toggle") { r.status = r.status === "published" ? "unpublished" : "published"; db.put("resources", r); EPA.log(r.status === "published" ? "Published resource" : "Unpublished resource", r.name_en, "Resource directory"); EPA.toast(r.status === "published" ? "Now visible on the site" : "Hidden from the site"); t.redraw(); }
        if (a === "delete") EPA.confirm({ title: "Delete “" + r.name_en + "”?", text: "It will be removed from the directory permanently.", ok: "Delete", danger: true }).then(function (y) { if (y) { db.del("resources", r.id); EPA.log("Deleted resource", r.name_en, "Resource directory"); t.redraw(); } });
      },
      bulk: [{ l: "Unpublish", act: "publish", run: function (ids) { ids.forEach(function (id) { var r = db.get("resources", id); r.status = "unpublished"; db.put("resources", r); }); EPA.log("Unpublished resources", ids.length + " items", "Resource directory"); EPA.toast(ids.length + " hidden from the site"); } },
             { l: "Delete", kind: "danger", act: "delete", run: function (ids) { return EPA.confirm({ title: "Delete " + ids.length + " resources?", ok: "Delete", danger: true }).then(function (y) { if (y) { ids.forEach(function (id) { db.del("resources", id); }); EPA.log("Deleted resources", ids.length + " items", "Resource directory"); } }); } }],
      csv: "resource-directory"
    });
    if (ctx.q.get("q")) { var s = $('input[type="search"]', el); s.value = ctx.q.get("q"); s.dispatchEvent(new Event("input", { bubbles: true })); }
    return { sub: "Every service listed on Locate Resources. Keep contacts current and fill in Hindi and Bengali.", acts: EPA.can("dm-directory", "add") ? '<button class="btn" data-add>' + ic("plus") + "Add resource</button>" : "", onHead: function (h) { var b = $("[data-add]", h); if (b) b.onclick = function () { EPA.resourceDrawer(null, { done: t.redraw }); }; } };
  });

  /* ---------------- Access requests ---------------- */
  EPA.screen("dm-requests", function (el) {
    el.innerHTML = '<div class="card" data-t></div>';
    function setStatus(ids, st) { ids.forEach(function (id) { var r = db.get("requests", id); r.status = st; r.decidedBy = EPA.me.name; db.put("requests", r); }); EPA.log((st === "approved" ? "Approved" : "Denied") + " access request", ids.length === 1 ? db.get("requests", ids[0]).file : ids.length + " requests", "Access requests"); EPA.toast(ids.length + (st === "approved" ? " approved — download link sent" : " denied")); EPA.refreshBadges(); }
    var t = EPA.table($("[data-t]", el), {
      perm: "dm-requests", rows: function () { return db.all("requests"); }, search: ["name", "email", "file", "org"], ph: "Search person, file or organisation", sortBy: "at", dir: -1, select: true,
      filters: [{ k: "status", l: "Status", opts: ["pending", "approved", "denied"] }, { k: "fileType", l: "Section", opts: ["Library", "IEC Materials", "Key Principles and Policies"] }, { k: "utype", l: "User type", opts: ["Individual", "Organisation"] }],
      cols: [{ k: "name", l: "Requested by", r: function (r) { return '<span class="ttl">' + esc(r.name) + '</span><span class="sub">' + esc(r.email) + " · " + esc(r.mobile) + "</span>"; } }, { k: "file", l: "File", r: function (r) { return esc(r.file) + '<span class="sub">' + esc(r.fileType) + "</span>"; } }, { k: "utype", l: "Type", r: function (r) { return esc(r.utype) + (r.org ? '<span class="sub">' + esc(r.org) + "</span>" : ""); } }, { k: "at", l: "Requested", r: function (r) { return EPA.date(r.at); } }, { k: "status", l: "Status", r: function (r) { return EPA.badge(r.status); } }],
      acts: function (r) { return r.status === "pending" && EPA.can("dm-requests", "publish") ? EPA.btn("approve", "Approve", "check", "") + EPA.btn("deny", "Deny", "x") : ""; },
      onAct: function (a, r) { setStatus([r.id], a === "approve" ? "approved" : "denied"); t.redraw(); },
      bulk: [{ l: "Approve selected", act: "publish", run: function (ids) { setStatus(ids, "approved"); } }, { l: "Deny selected", kind: "danger", act: "publish", run: function (ids) { setStatus(ids, "denied"); } }],
      csv: "access-requests"
    });
    var sel = $('[data-f="0"]', el); sel.value = "pending"; sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { sub: "Registered users asking for a Library, IEC or policy file. Approving sends them the download link." };
  });

  /* ---------------- Registered users ---------------- */
  EPA.screen("dm-users", function (el, ctx) {
    el.innerHTML = '<div class="card" data-t></div>';
    var t = EPA.table($("[data-t]", el), {
      perm: "dm-users", rows: function () { return db.all("siteUsers"); }, search: ["name", "email", "mobile", "org", "district"], ph: "Search name, email, mobile or organisation", sortBy: "registered", dir: -1,
      filters: [{ k: "type", l: "Type", opts: ["Individual", "Organisation"] }, { k: "state", l: "State", opts: states }, { k: "via", l: "Signed up with", opts: ["Google", "Form"] }, { k: "status", l: "Status", opts: ["active", "inactive"] }],
      cols: [{ k: "name", l: "Name", r: function (u) { return '<span class="ttl">' + esc(u.name) + '</span><span class="sub">' + esc(u.email) + "</span>"; } }, { k: "mobile", l: "Mobile", r: function (u) { return '<span class="num">' + esc(u.mobile) + "</span>"; } }, { k: "type", l: "Type", r: function (u) { return esc(u.type) + (u.org ? '<span class="sub">' + esc(u.org) + "</span>" : ""); } }, { k: "district", l: "District", r: function (u) { return esc(u.district) + '<span class="sub">' + esc(u.state) + "</span>"; } }, { k: "via", l: "Via", r: function (u) { return '<span class="badge plain">' + esc(u.via) + "</span>"; } }, { k: "registered", l: "Registered", r: function (u) { return EPA.date(u.registered); } }, { k: "status", l: "Status", r: function (u) { return EPA.badge(u.status); } }],
      csvCols: [["Name", function (u) { return u.name; }], ["Mobile", function (u) { return u.mobile; }], ["Email", function (u) { return u.email; }], ["Registration Date", function (u) { return EPA.date(u.registered); }], ["Type", function (u) { return u.type; }], ["Organization Name", function (u) { return u.org; }], ["Themes", function (u) { return u.themes; }], ["State", function (u) { return u.state; }], ["District", function (u) { return u.district; }], ["Signed up with", function (u) { return u.via; }]],
      acts: function () { return EPA.btn("view", "", "eye"); },
      onAct: function (a, u) {
        var reqs = db.all("requests").filter(function (r) { return r.userId === u.id; }), fbs = db.all("feedback").filter(function (f) { return f.userId === u.id; });
        EPA.drawer({ title: u.name, sub: u.email + " · " + u.mobile,
          body: '<div class="form"><div class="fld"><span class="lab">Type</span>' + esc(u.type) + '</div><div class="fld"><span class="lab">Organisation</span>' + esc(u.org || "—") + '</div><div class="fld"><span class="lab">District</span>' + esc(u.district + ", " + u.state) + '</div><div class="fld"><span class="lab">Signed up with</span>' + esc(u.via) + '</div><div class="fld"><span class="lab">Registered</span>' + EPA.date(u.registered) + '</div><div class="fld"><span class="lab">Last active</span>' + EPA.date(u.lastActive) + '</div><div class="fld full"><span class="lab">Themes</span>' + (u.themes.length ? u.themes.map(function (x) { return '<span class="badge plain" style="margin-right:6px">' + esc(x) + "</span>"; }).join("") : "—") + '</div><div class="sect">Activity</div><div class="fld full">' + reqs.length + " access request(s) · " + fbs.length + " feedback response(s)</div></div>",
          buttons: [{ label: u.status === "active" ? "Deactivate account" : "Reactivate account", kind: u.status === "active" ? "danger" : "", hide: !EPA.can("dm-users", "edit"), run: function () { u.status = u.status === "active" ? "inactive" : "active"; db.put("siteUsers", u); EPA.log((u.status === "active" ? "Reactivated" : "Deactivated") + " site user", u.name, "Registered users"); EPA.closeDrawer(); EPA.toast("Account " + (u.status === "active" ? "reactivated" : "deactivated")); t.redraw(); } }], cancel: "Close" });
      },
      csv: "registered-users"
    });
    if (ctx.q.get("q")) { var s = $('input[type="search"]', el); s.value = ctx.q.get("q"); s.dispatchEvent(new Event("input", { bubbles: true })); }
    return { sub: "People registered on the EmpowerPlus website and app." };
  });

  /* ---------------- Deletion requests ---------------- */
  EPA.screen("dm-deletions", function (el) {
    el.innerHTML = '<div class="note" style="margin-bottom:16px">' + ic("info") + "<span>Users can ask for their account to be deleted. Complete each request within <b>30 days</b>. Deleting removes their profile and requests; anonymous analytics stay.</span></div><div class=\"card\" data-t></div>";
    var t = EPA.table($("[data-t]", el), {
      perm: "dm-deletions", rows: function () { return db.all("deletions"); }, search: ["name", "email"], sortBy: "at", dir: 1,
      filters: [{ k: "status", l: "Status", opts: ["pending", "deleted", "kept"] }],
      cols: [{ k: "name", l: "User", r: function (d) { return '<span class="ttl">' + esc(d.name) + '</span><span class="sub">' + esc(d.email) + " · " + esc(d.mobile) + "</span>"; } }, { k: "utype", l: "Type", r: function (d) { return esc(d.utype) + (d.org ? '<span class="sub">' + esc(d.org) + "</span>" : ""); } }, { k: "registered", l: "Registered", r: function (d) { return EPA.date(d.registered); } }, { k: "at", l: "Requested", r: function (d) { return EPA.date(d.at); } }, { k: "days", l: "Days passed", sv: function (d) { return EPA.days(d.at); }, r: function (d) { var n = EPA.days(d.at); return d.status !== "pending" ? "—" : '<span class="badge ' + (n >= 30 ? "bad" : n >= 20 ? "warn" : "plain") + '">' + n + " days" + (n >= 30 ? " · overdue" : "") + "</span>"; } }, { k: "reason", l: "Reason" }, { k: "status", l: "Status", r: function (d) { return EPA.badge(d.status); } }],
      acts: function (d) { return d.status === "pending" && EPA.can("dm-deletions", "publish") ? EPA.btn("delete", "Delete account", "trash", "danger") + EPA.btn("keep", "Keep", "") : ""; },
      onAct: function (a, d) {
        if (a === "keep") { d.status = "kept"; db.put("deletions", d); EPA.log("Kept account (deletion withdrawn)", d.name, "Deletion requests"); t.redraw(); EPA.refreshBadges(); return; }
        EPA.confirm({ title: "Delete " + d.name + "'s account?", text: "Their profile, access requests and feedback name are removed. This can't be undone.", ok: "Delete account", danger: true }).then(function (y) {
          if (!y) return; db.del("siteUsers", d.userId); d.status = "deleted"; db.put("deletions", d); EPA.log("Deleted site user account", d.name, "Deletion requests"); EPA.toast("Account deleted"); t.redraw(); EPA.refreshBadges();
        });
      }, empty: "No deletion requests."
    });
    var sel = $('[data-f="0"]', el); sel.value = "pending"; sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { sub: "Account deletion requests from registered users." };
  });

  /* ---------------- Feedback received ---------------- */
  EPA.screen("dm-feedback", function (el) {
    var Q = [["q1", "How would you rate the overall user experience of the application?"], ["q2", "Did you find the application easy to navigate?"], ["q3", "Were there any features or functionalities that you felt were missing or could be improved?"], ["q4", "How would you rate the quality and content of the learning videos and IEC materials?"], ["q5", "Do you have any suggestions on future topics or enhancements?"], ["q6", "Were there any specific challenges or difficulties you encountered while using the application?"], ["q7", "In a scale of 1 to 10, how likely are you to continue using this application in the future?"], ["q8", "Would you recommend this application to others? If yes, why? If no, why not?"], ["q9", "Overall, do you have any suggestions or feedback to help improve the contents of the application?"]];
    var fb = db.all("feedback"), avg = function (k) { return fb.length ? (fb.reduce(function (s, f) { return s + f[k]; }, 0) / fb.length).toFixed(1) : "—"; };
    var pct = function (fn) { return fb.length ? Math.round(fb.filter(fn).length / fb.length * 100) + "%" : "—"; };
    el.innerHTML = '<div class="grid" style="margin-bottom:24px">' + [{ label: "Responses", value: fb.length, icon: "message" }, { label: "Overall experience", value: avg("q1") + " / 5", icon: "heart" }, { label: "Content quality", value: avg("q4") + " / 5", icon: "book" }, { label: "Likely to keep using", value: avg("q7") + " / 10", icon: "participate" }].map(function (k) { return '<div class="c3">' + EPA.kpi(k) + "</div>"; }).join("") +
      '<div class="card c6"><div class="card-h"><div><h3>Overall experience</h3><p>Responses by rating</p></div></div><div class="card-b" data-c="r1"></div></div><div class="card c6"><div class="card-h"><div><h3>Easy to navigate?</h3><p>' + pct(function (f) { return f.q2 === "Yes"; }) + ' said yes · would recommend: ' + pct(function (f) { return /^Yes/.test(f.q8); }) + '</p></div></div><div class="card-b" data-c="nav"></div></div></div><div class="card" data-t></div>';
    EPA.columnChart($('[data-c="r1"]', el), { labels: ["1 ★", "2 ★", "3 ★", "4 ★", "5 ★"], h: 180, unit: "Rating", series: [{ name: "Responses", color: EPA.C.s1, data: [1, 2, 3, 4, 5].map(function (n) { return fb.filter(function (f) { return f.q1 === n; }).length; }) }] });
    EPA.segBar($('[data-c="nav"]', el), [["Yes", EPA.C.s3], ["Somewhat", EPA.C.s5], ["No", EPA.C.s2]].map(function (x) { return { label: x[0], value: fb.filter(function (f) { return f.q2 === x[0]; }).length, color: x[1] }; }));
    var t = EPA.table($("[data-t]", el), {
      perm: "dm-feedback", rows: function () { return db.all("feedback"); }, search: ["name", "q3", "q5", "q6", "q9"], ph: "Search feedback text", sortBy: "at", dir: -1,
      cols: [{ k: "name", l: "Name", r: function (f) { return '<span class="ttl">' + esc(f.name) + "</span>"; } }, { k: "at", l: "Received", r: function (f) { return EPA.date(f.at); } }, { k: "q1", l: "Experience", r: function (f) { return '<span title="' + f.q1 + ' of 5">' + "★★★★★".slice(0, f.q1) + '<span style="color:var(--mist-200)">' + "★★★★★".slice(f.q1) + "</span></span>"; } }, { k: "q7", l: "Keep using", cls: "r", r: function (f) { return '<span class="num">' + f.q7 + "/10</span>"; } }, { k: "q9", l: "Suggestion", sort: false, r: function (f) { return esc(f.q9); } }],
      csvCols: [["S. No.", function (f) { return db.all("feedback").indexOf(f) + 1; }], ["Name", function (f) { return f.name; }], ["Date", function (f) { return EPA.date(f.at); }]].concat(Q.map(function (q) { return [q[1], function (f) { return f[q[0]]; }]; })),
      acts: function () { return EPA.btn("view", "", "eye") + (EPA.can("dm-feedback", "delete") ? EPA.btn("delete", "", "trash") : ""); },
      onAct: function (a, f) {
        if (a === "view") EPA.drawer({ title: "Feedback from " + f.name, sub: EPA.when(f.at), body: Q.map(function (q, i) { return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div style="color:var(--muted);font-size:12.5px">' + (i + 1) + ". " + esc(q[1]) + '</div><div style="margin-top:4px" class="ttl">' + esc(f[q[0]]) + "</div></div>"; }).join(""), buttons: [], cancel: "Close" });
        if (a === "delete") EPA.confirm({ title: "Delete this feedback?", ok: "Delete", danger: true }).then(function (y) { if (y) { db.del("feedback", f.id); EPA.log("Deleted feedback", f.name, "Feedback received"); t.redraw(); } });
      },
      csv: "feedback"
    });
    return { sub: "Answers to the 9-question feedback form from logged-in users." };
  });
})();
