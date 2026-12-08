/* Part 4 · User Management — roles & permissions, admin users, activity log, my account */
(function () {
  "use strict";
  var EPA = window.EPA, $ = EPA.$, $$ = EPA.$$, esc = EPA.esc, ic = EPA.ic, db = EPA.db;

  /* ---------------- Roles & permissions ----------------
     A role is a list of menu links. Ticked = the link shows and the user can do everything on that page.
     User Management (roles, admin users, activity log) is reserved for Super Admin and is not part of any role. */
  EPA.screen("um-roles", function (el, ctx) {
    var roles = db.all("roles"), sel = ctx.q.get("role") || roles[0].id, dirty = null;
    var GROUPS = EPA.MENU.filter(function (g) { return EPA.ROLE_GROUPS.indexOf(g.g) > -1; });
    var TOTAL = GROUPS.reduce(function (n, g) { return n + g.items.length; }, 0);
    function users(rid) { return db.all("admins").filter(function (a) { return a.role === rid; }); }
    function count(r) { return r.locked ? "All" : (r.menus || []).length + " of " + TOTAL; }
    function draw() {
      var role = db.get("roles", sel) || roles[0]; sel = role.id;
      var menus = dirty || (role.menus || []).slice(), lock = !!role.locked;
      el.innerHTML = '<div class="rolecards">' + db.all("roles").map(function (r) {
        var us = users(r.id);
        return '<div class="card rolecard' + (r.id === sel ? " on" : "") + '" data-role="' + r.id + '" tabindex="0" role="button"><h3>' + EPA.ti("shieldcheck") + esc(r.name) + (r.locked ? ' <span class="badge info plain">Locked</span>' : "") + "</h3><p>" + esc(r.desc || "") + '</p><div class="meta"><span><b class="num">' + count(r) + '</b> menus</span><span class="avstack">' + us.slice(0, 4).map(function (u) { return '<span class="avatar ' + (r.color || "") + '" title="' + esc(u.name) + '">' + EPA.initials(u.name) + "</span>"; }).join("") + (us.length ? "" : "No users") + "</span></div></div>";
      }).join("") + "</div>" +
        '<div class="card" style="margin-top:24px"><div class="card-h"><div><h3>Menu access · ' + esc(role.name) + "</h3><p>" + (lock ? "Super Admin sees every menu, including User Management, and can't be changed." : "Tick the menu links this role can open. A ticked link gives full use of that page; an unticked link is hidden. User Management stays with Super Admin only.") + '</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
        (!lock ? '<button class="btn outline sm" data-rename>' + ic("edit") + "Rename</button>" : "") + '<button class="btn outline sm" data-dup>' + ic("copy") + "Duplicate</button>" + (!lock ? '<button class="btn outline sm" data-delrole>' + ic("trash") + "Delete</button>" : "") +
        (dirty ? '<button class="btn sm secondary" data-undo>Discard</button><button class="btn sm" data-savem>' + ic("check") + "Save</button>" : "") + '</div></div><div class="card-b"><div class="menuacc">' +
        GROUPS.map(function (g) {
          var on = g.items.filter(function (i) { return lock || menus.indexOf(i.id) > -1; }).length, all = on === g.items.length;
          return '<fieldset class="mgrp"><legend><label class="check"><input type="checkbox" data-gall="' + g.g + '"' + (all ? " checked" : "") + (lock ? " disabled" : "") + '><span><span class="n">' + g.n + "</span>" + esc(g.label) + '</span></label><span class="cnt">' + on + " / " + g.items.length + "</span></legend>" +
            g.items.map(function (i) { var c = lock || menus.indexOf(i.id) > -1; return '<label class="check mitem"><input type="checkbox" data-m="' + i.id + '"' + (c ? " checked" : "") + (lock ? " disabled" : "") + "><span>" + EPA.ti(i.icon) + esc(i.label) + "</span></label>"; }).join("") + "</fieldset>";
        }).join("") +
        '<fieldset class="mgrp off"><legend><span><span class="n">4</span>User Management</span><span class="badge info plain">Super Admin only</span></legend><p class="muted" style="margin:4px 0 0;font-size:13px">Roles & permissions, Admin users and Activity log are never given to a role.</p></fieldset>' +
        "</div></div></div>";
      Array.prototype.forEach.call(el.querySelectorAll("[data-gall]"), function (x) { var g = GROUPS.filter(function (y) { return y.g === x.dataset.gall; })[0], n = lock ? g.items.length : g.items.filter(function (i) { return menus.indexOf(i.id) > -1; }).length; x.indeterminate = n > 0 && n < g.items.length; });
      el._menus = menus;
    }
    el.addEventListener("click", function (e) {
      var rc = e.target.closest("[data-role]"); if (rc) { if (dirty && !confirm("Discard unsaved changes?")) return; dirty = null; sel = rc.dataset.role; draw(); return; }
      if (e.target.closest("[data-undo]")) { dirty = null; draw(); return; }
      if (e.target.closest("[data-savem]")) { var r = db.get("roles", sel); r.menus = dirty; db.put("roles", r); dirty = null; EPA.log("Updated role menus", r.name, "Roles & permissions"); EPA.toast("Menu access saved for " + r.name); if (EPA.me.role === r.id) EPA.refreshNav(); else draw(); return; }
      if (e.target.closest("[data-rename]")) { roleForm(db.get("roles", sel)); return; }
      if (e.target.closest("[data-dup]")) { var src = db.get("roles", sel), cp = { name: src.name + " (copy)", desc: src.desc, menus: src.locked ? allMenus() : (src.menus || []).slice(), color: src.color }; db.put("roles", cp); sel = cp.id; EPA.log("Created role", cp.name, "Roles & permissions"); EPA.toast("Role duplicated"); draw(); return; }
      if (e.target.closest("[data-delrole]")) {
        var rr = db.get("roles", sel), us = users(sel);
        if (us.length) { EPA.confirm({ title: "Can't delete " + rr.name, text: us.length + " admin user(s) still have this role. Move them to another role first.", ok: "OK" }); return; }
        EPA.confirm({ title: "Delete " + rr.name + "?", text: "This role will be removed. This can't be undone.", ok: "Delete role", danger: true }).then(function (y) { if (!y) return; db.del("roles", sel); EPA.log("Deleted role", rr.name, "Roles & permissions"); sel = db.all("roles")[0].id; draw(); });
      }
    });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.dataset.role) e.target.click(); });
    el.addEventListener("change", function (e) {
      var t = e.target; dirty = dirty || el._menus.slice();
      var add = function (id) { if (dirty.indexOf(id) < 0) dirty.push(id); }, drop = function (id) { dirty = dirty.filter(function (x) { return x !== id; }); };
      if (t.dataset.gall) { GROUPS.filter(function (x) { return x.g === t.dataset.gall; })[0].items.forEach(function (i) { (t.checked ? add : drop)(i.id); }); }
      else if (t.dataset.m) (t.checked ? add : drop)(t.dataset.m);
      draw();
    });
    function allMenus() { var o = []; GROUPS.forEach(function (g) { g.items.forEach(function (i) { o.push(i.id); }); }); return o; }
    function roleForm(role) {
      var F = [{ name: "name", label: "Role name", req: true, full: true }, { name: "desc", label: "Description", type: "textarea", rows: 2, full: true }];
      EPA.drawer({ title: role ? "Edit role" : "New role", sub: role ? "" : "Then tick the menu links it can open.", body: EPA.fields(F, role || {}), buttons: [{ label: role ? "Save" : "Create role", icon: "check", run: function (b) {
        var v = EPA.read(b, F); if (!v) return;
        var r = role || { menus: ["an-overview"], color: "" }; r.name = v.name; r.desc = v.desc; db.put("roles", r); sel = r.id;
        EPA.log(role ? "Renamed role" : "Created role", r.name, "Roles & permissions"); EPA.closeDrawer(); EPA.toast(role ? "Role updated" : "Role created — now tick its menus"); draw();
      } }] });
    }
    draw();
    return { sub: "Create roles and tick which menu links each role can open. Users with the role see only those links.", acts: '<button class="btn" data-newrole>' + ic("plus") + "New role</button>", onHead: function (h) { var b = $("[data-newrole]", h); if (b) b.onclick = function () { roleForm(null); }; } };
  });

  /* ---------------- Admin users ---------------- */
  EPA.screen("um-admins", function (el) {
    var roleName = function (id) { var r = db.get("roles", id); return r ? r.name : "—"; };
    var F = function (isNew) { return [
      { name: "name", label: "Full name", req: true },
      { name: "mobile", label: "Mobile number", type: "tel", req: true, msg: "Enter a 10-digit mobile number", check: function (v, o) { var d = v.replace(/\D/g, "").slice(-10); return db.all("admins").some(function (a) { return a.mobile === d && a.id !== o._id; }) ? "This mobile number is already used" : true; } },
      { name: "email", label: "Email", type: "email", req: true, msg: "Enter a valid email" },
      { name: "role", label: "Role", type: "select", req: true, options: function () { return db.all("roles").map(function (r) { return [r.id, r.name]; }); } },
      { name: "active", label: "Status", type: "switch", on: "Active — can log in" },
      { type: "html", html: '<div class="note">' + ic("info") + "<span>" + (isNew ? "A set-password link is sent to the user's email and mobile. <b>Prototype:</b> new users can log in with <code>demo@123</code>." : "Passwords are never shown or stored in readable form. Use <b>Send reset link</b> to let the user set a new one.") + "</span></div>" }
    ]; };
    function form(u) {
      var f = F(!u);
      EPA.drawer({ title: u ? "Edit admin user" : "New admin user", sub: u ? u.email : "", body: EPA.fields(f, u ? u : { active: true }), buttons: [{ label: u ? "Save changes" : "Create user", icon: "check", run: function (b) {
        f[1].check = (function (chk) { return function (v, o) { o._id = u && u.id; return chk(v, o); }; })(f[1].check);
        var v = EPA.read(b, f); if (!v) return;
        if (u && u.id === EPA.me.id && v.role !== u.role && EPA.role().locked && db.all("admins").filter(function (a) { return db.get("roles", a.role).locked && a.active; }).length < 2) { EPA.toast("Keep at least one active Super Admin"); return; }
        var rec = u || { created: new Date().toISOString(), pw: EPA.hash("demo@123") };
        rec.name = v.name; rec.mobile = v.mobile.replace(/\D/g, "").slice(-10); rec.email = v.email; rec.role = v.role; rec.active = v.active;
        db.put("admins", rec); EPA.log(u ? "Edited admin user" : "Created admin user", rec.name, "Admin users");
        EPA.closeDrawer(); EPA.toast(u ? "Changes saved" : "User created — set-password link sent"); t.redraw();
      } }] });
    }
    var t = EPA.table(el, {
      perm: "um-admins", rows: function () { return db.all("admins"); }, search: ["name", "email", "mobile"], ph: "Search name, email or mobile",
      filters: [{ k: function (r) { return roleName(r.role); }, l: "Role", opts: function () { return db.all("roles").map(function (r) { return r.name; }); } }, { k: function (r) { return r.active ? "Active" : "Inactive"; }, l: "Status", opts: ["Active", "Inactive"] }],
      cols: [
        { k: "name", l: "Name", r: function (u) { var ro = db.get("roles", u.role) || {}; return '<div style="display:flex;gap:10px;align-items:center"><span class="avatar ' + (ro.color || "") + '">' + EPA.initials(u.name) + '</span><span><span class="ttl">' + esc(u.name) + (u.id === EPA.me.id ? ' <span class="badge info plain">You</span>' : "") + '</span><span class="sub">' + esc(u.email) + "</span></span></div>"; } },
        { k: "mobile", l: "Mobile", r: function (u) { return '<span class="num">' + esc(u.mobile) + "</span>"; } },
        { k: "role", l: "Role", sv: function (u) { return roleName(u.role); }, r: function (u) { return '<span class="badge plain">' + esc(roleName(u.role)) + "</span>"; }, cv: function (u) { return roleName(u.role); } },
        { k: "active", l: "Status", r: function (u) { return EPA.badge(u.active ? "active" : "inactive"); }, cv: function (u) { return u.active ? "Active" : "Inactive"; } },
        { k: "lastLogin", l: "Last login", r: function (u) { return EPA.when(u.lastLogin); } }
      ],
      acts: function (u) {
        var s = "";
        if (true) s += EPA.btn("edit", "", "edit") + EPA.btn("reset", "", "key") + (u.id !== EPA.me.id ? EPA.btn(u.active ? "deactivate" : "activate", u.active ? "Deactivate" : "Activate", "", "ghost") : "");
        if (u.id !== EPA.me.id) s += EPA.btn("delete", "", "trash");
        return s;
      },
      onAct: function (a, u) {
        if (a === "edit") form(u);
        if (a === "reset") { EPA.log("Sent password reset link", u.name, "Admin users"); EPA.toast("Reset link sent to " + u.email); }
        if (a === "deactivate" || a === "activate") { u.active = a === "activate"; db.put("admins", u); EPA.log((u.active ? "Activated" : "Deactivated") + " admin user", u.name, "Admin users"); EPA.toast(u.name + (u.active ? " can log in again" : " can no longer log in")); t.redraw(); }
        if (a === "delete") EPA.confirm({ title: "Delete " + u.name + "?", text: "They will lose access immediately. Their past activity stays in the log.", ok: "Delete user", danger: true }).then(function (y) { if (y) { db.del("admins", u.id); EPA.log("Deleted admin user", u.name, "Admin users"); t.redraw(); } });
      },
      csv: "admin-users"
    });
    return { sub: "People who can log in to this admin panel. Each user gets one role, which decides which menu links they see.", acts: true ? '<a class="btn outline" href="#/um-roles">' + ic("eye") + 'Manage roles</a><button class="btn" data-newu>' + ic("plus") + "New admin user</button>" : "", onHead: function (h) { var b = $("[data-newu]", h); if (b) b.onclick = function () { form(null); }; } };
  });

  /* ---------------- Activity log ---------------- */
  EPA.screen("um-activity", function (el) {
    EPA.table(el, {
      perm: "um-activity", rows: function () { return db.all("activity"); }, search: ["user", "action", "target"], ph: "Search activity", sortBy: "at", dir: -1, size: 25,
      filters: [{ k: "user", l: "User", opts: function () { return Array.from(new Set(db.all("activity").map(function (a) { return a.user; }))); } }, { k: "section", l: "Section", opts: function () { return Array.from(new Set(db.all("activity").map(function (a) { return a.section; }).filter(Boolean))); } }],
      cols: [{ k: "at", l: "When", r: function (a) { return EPA.when(a.at); } }, { k: "user", l: "User", r: function (a) { return '<span class="ttl">' + esc(a.user) + "</span>"; } }, { k: "action", l: "Action" }, { k: "target", l: "Item", r: function (a) { return esc(a.target || "—"); } }, { k: "section", l: "Section", r: function (a) { return a.section ? '<span class="badge plain">' + esc(a.section) + "</span>" : "—"; } }],
      csv: "activity-log"
    });
    return { sub: "Every change made in the admin panel — who did it, what and when." };
  });

  /* ---------------- My account ---------------- */
  EPA.screen("account", function (el) {
    var me = EPA.me, r = EPA.role(), al = EPA.allowed();
    el.innerHTML = '<div class="grid"><div class="card c6"><div class="card-h"><h3>Profile</h3></div><div class="card-b" data-prof>' + EPA.fields([{ name: "name", label: "Full name", req: true }, { name: "email", label: "Email", type: "email", req: true }, { name: "mobile", label: "Mobile (login ID)", ro: true }], me) + '<div style="margin-top:16px"><button class="btn" data-saveprof>' + ic("check") + "Save profile</button></div></div></div>" +
      '<div class="card c6"><div class="card-h"><h3>Change password</h3></div><div class="card-b" data-pwf>' + EPA.fields([{ name: "cur", label: "Current password", type: "password", req: true, full: true }, { name: "nw", label: "New password", type: "password", req: true, hint: "At least 8 characters", check: function (v) { return v.length >= 8 || "Use at least 8 characters"; } }, { name: "re", label: "Re-type password", type: "password", req: true, check: function (v, o) { return v === o.nw || "Passwords don't match"; } }]) + '<div style="margin-top:16px"><button class="btn" data-savepw>' + ic("key") + "Change password</button></div></div></div>" +
      '<div class="card c12"><div class="card-h"><div><h3>Your access · ' + esc(r.name) + "</h3><p>Menu links your role can open. Ask a Super Admin to change this.</p></div></div><div class=\"card-b\">" + EPA.MENU.map(function (g) { var its = g.items.filter(function (i) { return al.indexOf(i.id) > -1; }); return its.length ? '<p style="margin:8px 0 6px"><b>' + g.n + " · " + esc(g.label) + "</b></p>" + its.map(function (i) { return '<span class="badge plain" style="margin:0 6px 6px 0">' + esc(i.label) + "</span>"; }).join("") : ""; }).join("") + "</div></div></div>";
    $("[data-saveprof]", el).onclick = function () { var v = EPA.read($("[data-prof]", el), [{ name: "name", req: true }, { name: "email", type: "email", req: true }]); if (!v) return; me.name = v.name; me.email = v.email; db.put("admins", me); EPA.log("Updated profile", "", "Account"); EPA.toast("Profile saved"); EPA.refreshNav(); };
    $("[data-savepw]", el).onclick = function () {
      var box = $("[data-pwf]", el), v = EPA.read(box, [{ name: "cur", req: true }, { name: "nw", req: true, check: function (x) { return x.length >= 8 || "Use at least 8 characters"; } }, { name: "re", req: true, check: function (x, o) { return x === o.nw || "Passwords don't match"; } }]); if (!v) return;
      if (EPA.hash(v.cur) !== me.pw) { var f = $('[name="cur"]', box).closest(".fld"); f.classList.add("err"); $(".msg", f).textContent = "Current password is incorrect"; return; }
      me.pw = EPA.hash(v.nw); db.put("admins", me); EPA.log("Changed password", "", "Account"); $$("input", box).forEach(function (i) { i.value = ""; }); EPA.toast("Password changed");
    };
    return { title: "My account", sub: "Your profile, password and access." };
  });
})();
