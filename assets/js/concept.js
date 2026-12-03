/* EmpowerPlus — Concept B homepage interactions (runs alongside main.js) */
(function () {
  "use strict";
  var d = document;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. "Find ___ near you" word rotator */
  var words = $$(".rotator .slot span");
  if (words.length > 1 && !still) {
    var w = 0;
    setInterval(function () {
      var cur = words[w]; w = (w + 1) % words.length; var nxt = words[w];
      cur.classList.remove("on"); cur.classList.add("out");
      nxt.classList.remove("out"); nxt.classList.add("on");
      setTimeout(function () { cur.classList.remove("out"); }, 600);
    }, 2400);
  }

  /* 1b. hero: rotating audience ("Enabling ___ to protect every child") */
  var rot = $("[data-rotate]");
  if (rot && !still) {
    var rw = $$(":scope > span", rot), ri = 0;
    if (rw.length > 1) setInterval(function () {
      var cur = rw[ri]; ri = (ri + 1) % rw.length; var nxt = rw[ri];
      cur.classList.remove("on"); cur.classList.add("out");
      nxt.classList.remove("out"); nxt.classList.add("on");
      setTimeout(function () { cur.classList.remove("out"); }, 650);
    }, 2600);
  }

  /* 2. count-up facts */
  var nums = $$("[data-count-to]");
  if ("IntersectionObserver" in window && !still) {
    nums.forEach(function (n) { n.textContent = "0"; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, to = +el.dataset.countTo, t0 = performance.now(), dur = 1400;
        (function step(t) {
          var p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
          el.textContent = v; if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: .6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* 3. dot-matrix map of the two states */
  $$("[data-dotmap]").forEach(function (map) {
    var NS = "http://www.w3.org/2000/svg";
    $$(".st", map).forEach(function (g) {
      var shape = d.getElementById(g.dataset.from);
      if (!shape || !shape.isPointInFill) return;
      var box = shape.getBBox(), pt = map.createSVGPoint(), gap = 11, k = 0;
      for (var y = box.y; y < box.y + box.height; y += gap) {
        for (var x = box.x + ((y / gap) % 2 ? gap / 2 : 0); x < box.x + box.width; x += gap) {
          pt.x = x; pt.y = y;
          if (!shape.isPointInFill(pt)) continue;
          var c = d.createElementNS(NS, "circle");
          c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); c.setAttribute("r", "3.6");
          c.style.setProperty("--d", Math.round((x - box.x) * 6 + (y - box.y) * 3));
          g.appendChild(c); k++;
        }
      }
      if (g.dataset.stateShape) g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
    });
  });

  /* 4. testimonials: tabs + autoplay */
  var vs = $("[data-voices]");
  if (vs) {
    var tabs = $$("[role=tab]", vs), panes = $$(".v-quote", vs), i = 0, timer;
    panes.forEach(function (p) { p.hidden = false; });
    function show(n) {
      i = (n + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1;
        var bar = $(".bar-fill", t); if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
      });
      panes.forEach(function (p, k) { p.classList.toggle("on", k === i); p.setAttribute("aria-hidden", String(k !== i)); });
    }
    function play() { clearInterval(timer); if (!still) timer = setInterval(function () { if (!vs.classList.contains("paused")) show(i + 1); }, 8000); }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { show(k); play(); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); show(i + 1); tabs[i].focus(); play(); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); show(i - 1); tabs[i].focus(); play(); }
      });
    });
    vs.addEventListener("mouseenter", function () { vs.classList.add("paused"); });
    vs.addEventListener("mouseleave", function () { vs.classList.remove("paused"); });
    vs.addEventListener("focusin", function () { vs.classList.add("paused"); });
    vs.addEventListener("focusout", function () { vs.classList.remove("paused"); });
    show(0); play();
  }

  /* 5. bento hero: staged entrance + sentence search */
  var heroes = $$("[data-hero]");
  if (still || !("IntersectionObserver" in window)) heroes.forEach(function (h) { h.classList.add("ready"); });
  else {
    var hio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("ready"); hio.unobserve(e.target); } });
    }, { threshold: .25 });
    var startHeroes = function () { heroes.forEach(function (h) { hio.observe(h); }); };
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(startHeroes); else startHeroes();
  }

  /* idea 3: rotating community quotes */
  var hv = $("[data-hero-voices]");
  if (hv) {
    var qs = $$(".vq", hv), dots = $$(".vdots button", hv), q = 0, qt;
    var showQ = function (n) {
      q = (n + qs.length) % qs.length;
      qs.forEach(function (x, k) { x.classList.toggle("on", k === q); });
      dots.forEach(function (b, k) { b.setAttribute("aria-pressed", "false"); if (k === q) { void b.offsetWidth; b.setAttribute("aria-pressed", "true"); } });
    };
    var playQ = function () { clearInterval(qt); if (!still) qt = setInterval(function () { showQ(q + 1); }, 7000); };
    dots.forEach(function (b, k) { b.addEventListener("click", function () { showQ(k); playQ(); }); });
    playQ();
  }

  var hs = $("[data-hero-search]");
  if (hs) {
    var st = $("[name=state]", hs), di = $("[name=district]", hs);
    /* size each select to its chosen word, so the sentence reads naturally */
    var meter = d.createElement("span");
    meter.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:-9999px";
    hs.appendChild(meter);
    var fit = function (sel) {
      meter.style.font = getComputedStyle(sel).font;
      meter.textContent = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : "";
      sel.style.width = Math.ceil(meter.getBoundingClientRect().width + 40) + "px";
    };
    var fitAll = function () { $$(".pick select", hs).forEach(fit); };
    $$(".pick select", hs).forEach(function (s) { s.addEventListener("change", function () { fit(s); }); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitAll); fitAll();
    window.addEventListener("resize", fitAll);
    st.addEventListener("change", function () { setTimeout(function () { fit(di); }, 0); });
    st.addEventListener("change", function () {
      var list = (window.epDistricts || {})[st.value] || [];
      di.innerHTML = '<option value="">' + (list.length ? "any district" : "district") + "</option>" + list.map(function (x) { return "<option>" + x + "</option>"; }).join("");
      di.disabled = !list.length;
      di.closest(".pick").animate && di.closest(".pick").animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 450, easing: "ease-out" });
    });
  }
})();
