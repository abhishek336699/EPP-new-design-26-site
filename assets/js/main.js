/* EmpowerPlus — site behaviour (vanilla JS, no dependencies) */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.remove("no-js");
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var toastEl = $(".toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }
  window.epToast = toast;

  /* ---------- header ---------- */
  var header = $(".site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* hamburger drawer */
  var burger = $(".burger"), drawer = $(".drawer");
  function setDrawer(open) {
    if (!drawer) return;
    d.body.classList.toggle("drawer-open", open);
    burger.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
    drawer.toggleAttribute("inert", !open);
    d.body.style.overflow = open ? "hidden" : "";
    if (open) { var c = $(".drawer-close", drawer); if (c) setTimeout(function () { c.focus(); }, 50); } else burger.focus();
  }
  if (burger && drawer) {
    drawer.setAttribute("inert", "");
    burger.addEventListener("click", function () { setDrawer(true); });
    $$("[data-drawer-close]").forEach(function (b) { b.addEventListener("click", function () { setDrawer(false); }); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.body.classList.contains("drawer-open")) setDrawer(false); });
  }
  $$(".d-toggle").forEach(function (t) {
    var sub = d.getElementById(t.getAttribute("aria-controls"));
    t.addEventListener("click", function () {
      var open = t.getAttribute("aria-expanded") !== "true";
      t.setAttribute("aria-expanded", String(open)); sub.classList.toggle("open", open);
    });
  });

  /* language + profile popovers */
  function closePops(except) {
    $$("[data-pop]").forEach(function (b) {
      if (b === except) return;
      b.setAttribute("aria-expanded", "false");
      var p = d.getElementById(b.getAttribute("aria-controls")); if (p) p.classList.remove("open");
    });
  }
  $$("[data-pop]").forEach(function (b) {
    var p = d.getElementById(b.getAttribute("aria-controls"));
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = b.getAttribute("aria-expanded") !== "true";
      closePops(b);
      b.setAttribute("aria-expanded", String(open)); p.classList.toggle("open", open);
    });
  });
  d.addEventListener("click", function (e) { if (!e.target.closest(".tool")) closePops(); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") closePops(); });

  /* secondary nav opens on click (guidelines p.12) */
  $$(".nav-toggle").forEach(function (t) {
    var sub = d.getElementById(t.getAttribute("aria-controls"));
    t.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = t.getAttribute("aria-expanded") !== "true";
      $$(".nav-toggle").forEach(function (o) {
        if (o !== t) { o.setAttribute("aria-expanded", "false"); var s = d.getElementById(o.getAttribute("aria-controls")); if (s) s.classList.remove("open"); }
      });
      t.setAttribute("aria-expanded", String(open));
      sub.classList.toggle("open", open);
    });
  });
  d.addEventListener("click", function (e) {
    if (e.target.closest(".has-sub")) return;
    $$(".nav-toggle").forEach(function (o) { o.setAttribute("aria-expanded", "false"); var s = d.getElementById(o.getAttribute("aria-controls")); if (s) s.classList.remove("open"); });
  });

  /* ---------- language switcher ---------- */
  var LANGS = { en: "English", hi: "हिंदी", bn: "বাংলা" };
  $$("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("[data-lang]").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      var l = b.dataset.lang;
      $$(".lang-code").forEach(function (c) { c.textContent = l.toUpperCase(); });
      try { localStorage.setItem("ep-lang", l); } catch (e) {}
      closePops();
      if (l !== "en") toast(LANGS[l] + " — translated pages will be connected to the CMS.");
    });
  });

  /* ---------- modals ---------- */
  var lastFocus = null;
  function openModal(id) {
    var m = d.getElementById("modal-" + id);
    if (!m) return;
    closePops();
    $$(".modal.open").forEach(function (o) { o.classList.remove("open"); o.setAttribute("aria-hidden", "true"); });
    lastFocus = d.activeElement;
    m.classList.add("open"); m.setAttribute("aria-hidden", "false");
    d.body.style.overflow = "hidden";
    var f = $("input, select, textarea, button:not(.modal-close)", m);
    setTimeout(function () { if (f) f.focus(); }, 60);
  }
  function closeModal(m) {
    m.classList.remove("open"); m.setAttribute("aria-hidden", "true");
    d.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  window.epOpenModal = openModal;
  d.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]");
    if (o) { e.preventDefault(); openModal(o.dataset.open); var t = o.dataset.title; if (t) { var slot = $("#modal-" + o.dataset.open + " [data-slot=title]"); if (slot) slot.textContent = t; } return; }
    var c = e.target.closest("[data-close]");
    if (c) closeModal(c.closest(".modal"));
  });
  d.addEventListener("keydown", function (e) {
    var m = $(".modal.open");
    if (!m) return;
    if (e.key === "Escape") closeModal(m);
    if (e.key === "Tab") {
      var f = $$("a, button, input, select, textarea", m).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- reveal + hand-drawn stroke animation ---------- */
  $$(".draw").forEach(function (svg) {
    $$("path, circle, ellipse, polyline", svg).forEach(function (p) {
      try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
    });
  });
  var targets = $$(".reveal, .draw, .tdraw");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    targets.forEach(function (t) { io.observe(t); });
  } else targets.forEach(function (t) { t.classList.add("in"); });

  /* ---------- filter + search for card lists ---------- */
  $$("[data-list]").forEach(function (scope) {
    var items = $$("[data-item]", scope);
    var chips = $$("[data-filter]", scope);
    var search = $("[data-search]", scope);
    var countEl = $("[data-count]", scope), empty = $(".empty", scope);
    var active = "all";
    function apply() {
      var q = search ? search.value.trim().toLowerCase() : "";
      var n = 0;
      items.forEach(function (it) {
        var tags = (it.dataset.tags || "").split(" ");
        var ok = (active === "all" || tags.indexOf(active) > -1) && (!q || it.textContent.toLowerCase().indexOf(q) > -1);
        it.hidden = !ok; if (ok) n++;
      });
      if (countEl) countEl.textContent = n + (n === 1 ? " item" : " items");
      if (empty) empty.classList.toggle("show", n === 0);
    }
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        active = c.dataset.filter;
        chips.forEach(function (o) { o.setAttribute("aria-pressed", String(o === c)); });
        apply();
      });
    });
    if (search) search.addEventListener("input", apply);
    apply();
  });

  /* ---------- stories carousel ---------- */
  $$("[data-carousel]").forEach(function (c) {
    var track = $(".story-track", c);
    $$("[data-dir]", c).forEach(function (b) {
      b.addEventListener("click", function () {
        var card = $(".story", track);
        var w = card ? card.getBoundingClientRect().width + 40 : 400;
        track.scrollBy({ left: w * Number(b.dataset.dir), behavior: "smooth" });
      });
    });
  });

  /* ---------- state → district lists ---------- */
  var DISTRICTS = {
    "Jharkhand": ["Bokaro","Chatra","Deoghar","Dhanbad","Dumka","East Singhbhum","Garhwa","Giridih","Godda","Gumla","Hazaribagh","Jamtara","Khunti","Koderma","Latehar","Lohardaga","Pakur","Palamu","Ramgarh","Ranchi","Sahibganj","Seraikela Kharsawan","Simdega","West Singhbhum"],
    "West Bengal": ["Alipurduar","Bankura","Birbhum","Cooch Behar","Dakshin Dinajpur","Darjeeling","Hooghly","Howrah","Jalpaiguri","Jhargram","Kalimpong","Kolkata","Malda","Murshidabad","Nadia","North 24 Parganas","Paschim Bardhaman","Paschim Medinipur","Purba Bardhaman","Purba Medinipur","Purulia","South 24 Parganas","Uttar Dinajpur"]
  };
  window.epDistricts = DISTRICTS;
  function fillDistricts(stateSel) {
    var form = stateSel.closest("form") || d;
    var dist = $("[data-district]", form);
    if (!dist) return;
    var list = DISTRICTS[stateSel.value] || [];
    dist.innerHTML = '<option value="">' + (list.length ? "Select district" : "Select a state first") + "</option>" +
      list.map(function (x) { return "<option>" + x + "</option>"; }).join("");
    dist.disabled = !list.length;
    $$("[data-state-shape]").forEach(function (s) { s.classList.toggle("active", s.dataset.stateShape === stateSel.value); });
  }
  $$("[data-state]").forEach(function (s) { s.addEventListener("change", function () { fillDistricts(s); }); fillDistricts(s); });
  $$("[data-state-shape]").forEach(function (shape) {
    shape.addEventListener("click", function () {
      var sel = $("[data-state]");
      if (!sel) return;
      sel.value = shape.dataset.stateShape; fillDistricts(sel);
      toast(shape.dataset.stateShape + " selected — now pick a district.");
    });
  });

  /* category picker buttons → select */
  $$("[data-cat]").forEach(function (b) {
    b.addEventListener("click", function () {
      var sel = $("[data-category]");
      var on = b.getAttribute("aria-pressed") !== "true";
      $$("[data-cat]").forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", String(on));
      if (sel) sel.value = on ? b.dataset.cat : "All";
    });
  });

  /* ---------- validation helper ---------- */
  function validate(scope) {
    var ok = true, first = null;
    $$("input, select, textarea", scope).forEach(function (el) {
      if (el.disabled || el.type === "hidden") return;
      var field = el.closest(".field");
      var bad = !el.checkValidity();
      if (field) field.classList.toggle("invalid", bad);
      el.setAttribute("aria-invalid", String(bad));
      if (bad && !first) first = el;
      if (bad) ok = false;
    });
    if (first) first.focus();
    return ok;
  }
  d.addEventListener("input", function (e) {
    var f = e.target.closest(".field.invalid");
    if (f && e.target.checkValidity()) { f.classList.remove("invalid"); e.target.setAttribute("aria-invalid", "false"); }
  });

  /* ---------- locate form ---------- */
  var loc = $("[data-locator]");
  if (loc) {
    loc.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(loc)) return;
      var out = $("[data-results]");
      var st = $("[data-state]", loc).value, di = $("[data-district]", loc).value, ca = $("[data-category]", loc).value;
      $("[data-results-title]").textContent = (ca === "All" ? "All services" : ca) + " in " + di + ", " + st;
      out.hidden = false;
      out.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* prefill locator from ?state=&district=&category= (home search) */
  if (loc && location.search) {
    var qp = new URLSearchParams(location.search);
    var sSel = $("[data-state]", loc), dSel = $("[data-district]", loc), cSel = $("[data-category]", loc);
    if (qp.get("state")) { sSel.value = qp.get("state"); fillDistricts(sSel); }
    if (qp.get("district")) dSel.value = qp.get("district");
    if (qp.get("category")) {
      cSel.value = qp.get("category");
      $$("[data-cat]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === cSel.value)); });
    }
    if (sSel.value && dSel.value) { if (loc.requestSubmit) loc.requestSubmit(); else loc.dispatchEvent(new Event("submit", { cancelable: true })); }
  }

  /* ---------- multi-step form ---------- */
  $$("[data-steps]").forEach(function (form) {
    var panes = $$(".step-pane", form), dots = $$(".steps li", form), i = 0;
    var prev = $("[data-prev]", form), next = $("[data-next]", form), submit = $("[data-submit]", form);
    function show(n) {
      i = n;
      panes.forEach(function (p, k) { p.classList.toggle("on", k === n); });
      dots.forEach(function (dot, k) { dot.classList.toggle("on", k === n); dot.classList.toggle("done", k < n); });
      prev.hidden = n === 0; next.hidden = n === panes.length - 1; submit.hidden = n !== panes.length - 1;
    }
    next.addEventListener("click", function () { if (validate(panes[i])) { show(i + 1); form.scrollIntoView({ behavior: "smooth", block: "start" }); } });
    prev.addEventListener("click", function () { show(i - 1); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(panes[i])) return;
      form.hidden = true;
      var s = $("[data-success]"); if (s) { s.classList.add("show"); $$(".draw", s).forEach(function (x) { x.classList.add("in"); }); }
    });
    show(0);
  });

  /* geolocation → lat/long */
  $$("[data-geo]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!navigator.geolocation) return toast("Location is not available in this browser.");
      b.disabled = true; b.textContent = "Finding location…";
      navigator.geolocation.getCurrentPosition(function (p) {
        $("[name=latitude]").value = p.coords.latitude.toFixed(6);
        $("[name=longitude]").value = p.coords.longitude.toFixed(6);
        b.disabled = false; b.textContent = "Use my current location"; toast("Location added.");
      }, function () { b.disabled = false; b.textContent = "Use my current location"; toast("Could not get your location — please type it in."); });
    });
  });

  /* ---------- simple forms (login/register/reset/request/feedback) ---------- */
  function signedIn() { try { return sessionStorage.getItem("ep-auth") === "1"; } catch (e) { return false; } }
  function userName() { try { return sessionStorage.getItem("ep-user") || "EmpowerPlus user"; } catch (e) { return "EmpowerPlus user"; } }
  function syncAuth() {
    var on = signedIn();
    d.body.classList.toggle("is-auth", on);
    $$("[data-auth-gate]").forEach(function (g) { g.hidden = on; });
    $$("[data-auth-only]").forEach(function (f) { f.toggleAttribute("inert", !on); f.classList.toggle("locked", !on); });
    $$("[data-when=in]").forEach(function (x) { x.hidden = !on; });
    $$("[data-when=out]").forEach(function (x) { x.hidden = on; });
    $$("[data-user-name]").forEach(function (x) { x.textContent = userName(); });
    $$(".profile-btn").forEach(function (b) { b.classList.toggle("signed-in", on); b.setAttribute("aria-label", on ? "Account: " + userName() : "Account: log in or register"); });
  }
  $$("[data-logout]").forEach(function (b) {
    b.addEventListener("click", function () {
      try { sessionStorage.removeItem("ep-auth"); sessionStorage.removeItem("ep-user"); } catch (e) {}
      closePops(); syncAuth(); toast("You have logged out.");
    });
  });
  $$("form[data-simple]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (f.closest("[data-auth-only]") && !signedIn()) return openModal("login");
      if (!validate(f)) return;
      var kind = f.dataset.simple;
      if (kind === "login" || kind === "register") {
        var nm = f.querySelector("[name=name]"), mob = f.querySelector("[name=mobile]");
        try { sessionStorage.setItem("ep-auth", "1"); sessionStorage.setItem("ep-user", (nm && nm.value) || (mob && mob.value) || "EmpowerPlus user"); } catch (x) {}
        syncAuth();
      }
      if (kind === "profile") { var pn = f.querySelector("[name=name]"); try { if (pn && pn.value) sessionStorage.setItem("ep-user", pn.value); } catch (x) {} syncAuth(); toast(f.dataset.msg); return; }
      var m = f.closest(".modal"); if (m) closeModal(m);
      var s = f.parentElement.querySelector("[data-success]");
      if (s && !m) { f.hidden = true; s.classList.add("show"); $$(".draw", s).forEach(function (x) { x.classList.add("in"); }); }
      toast(f.dataset.msg || "Thank you — submitted.");
      f.reset();
    });
  });
  syncAuth();

  /* year */
  $$("[data-year]").forEach(function (y) { y.textContent = new Date().getFullYear(); });
})();
