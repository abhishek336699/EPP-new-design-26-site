/* EmpowerPlus Admin — small SVG chart kit (line/area, columns, stacked columns, h-bars, segmented bar, map of India, sparkline).
   Specs: 2px lines, ≤24px bars with 4px rounded data-end, 10% area wash, hairline grid, legend for ≥2 series,
   crosshair/per-mark tooltips, and a table view for every chart. Colours: validated series --s1..--s5. */
(function () {
  "use strict";
  var EPA = window.EPA, esc = EPA.esc, fmt = EPA.fmt;
  var NS = "http://www.w3.org/2000/svg";
  var C = EPA.C = { s1: "#3b6fb0", s2: "#f38500", s3: "#3b8a62", s4: "#8a87ff", s5: "#c29a1f", grid: "#e3e8ec", text: "#5d6670", ink: "#161311", surface: "#ffffff" };
  EPA.SEQ = ["#e8f0fa", "#c4d7ef", "#93b5e0", "#5f8fcb", "#3b6fb0", "#28518a"]; /* sequential blue, light → dark */
  function nice(max) { if (max <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(max))), n = max / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function legend(series, kind) { if (series.length < 2) return ""; return '<div class="legend">' + series.map(function (s) { return '<span><i class="' + (kind === "line" ? "line" : "") + '" style="background:' + s.color + '"></i>' + esc(s.name) + "</span>"; }).join("") + "</div>"; }
  function tableView(labels, series, unit) {
    return '<details class="tview"><summary>' + EPA.ic("table") + 'View as table</summary><div class="tw"><table class="t"><thead><tr><th>' + esc(unit || "Period") + "</th>" + series.map(function (s) { return '<th class="r">' + esc(s.name) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      labels.map(function (l, i) { return "<tr><td>" + esc(l) + "</td>" + series.map(function (s) { return '<td class="r num">' + (s.data[i] == null ? "—" : s.data[i].toLocaleString("en-IN")) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div></details>";
  }
  function tip(host) { var t = host.querySelector(".tip"); if (!t) { t = document.createElement("div"); t.className = "tip"; host.appendChild(t); } return t; }
  function showTip(host, t, x, y, title, rows) {
    t.innerHTML = '<div class="tt"></div>' + rows.map(function () { return '<div class="row"><b></b><span><i></i><em style="font-style:normal"></em></span></div>'; }).join("");
    t.querySelector(".tt").textContent = title;
    Array.prototype.forEach.call(t.querySelectorAll(".row"), function (r, i) { r.querySelector("b").textContent = rows[i].v; r.querySelector("i").style.background = rows[i].c; r.querySelector("em").textContent = rows[i].n; });
    var w = host.clientWidth, tw = t.offsetWidth || 140; t.style.left = Math.min(w - tw - 4, Math.max(0, x + 14)) + "px"; t.style.top = Math.max(0, y - 10) + "px"; t.classList.add("on");
  }
  function responsive(host, draw) { draw(); if (window.ResizeObserver) { var w = host.clientWidth; new ResizeObserver(function () { if (Math.abs(host.clientWidth - w) > 8) { w = host.clientWidth; draw(); } }).observe(host); } }

  /* ---- line / area with crosshair ---- */
  EPA.lineChart = function (host, o) {
    host.classList.add("chart");
    responsive(host, function () {
      var W = Math.max(280, host.clientWidth), H = o.h || 240, P = { l: 44, r: 16, t: 12, b: 28 }, iw = W - P.l - P.r, ih = H - P.t - P.b;
      var max = nice(Math.max.apply(null, o.series.reduce(function (a, s) { return a.concat(s.data); }, [1])) * 1.05), n = o.labels.length;
      var x = function (i) { return P.l + (n === 1 ? iw / 2 : i * iw / (n - 1)); }, y = function (v) { return P.t + ih - v / max * ih; };
      var g = "";
      for (var k = 0; k <= 4; k++) { var v = max * k / 4, yy = y(v); g += '<line class="grid-l" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + yy + '" y2="' + yy + '"/><text class="axis-t" x="' + (P.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + fmt(v) + "</text>"; }
      var step = Math.ceil(n / Math.floor(iw / 56));
      o.labels.forEach(function (l, i) { if (i % step === 0 || i === n - 1) g += '<text class="axis-t" x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(l) + "</text>"; });
      o.series.forEach(function (s) {
        var pts = s.data.map(function (v, i) { return x(i).toFixed(1) + "," + y(v).toFixed(1); });
        if (o.area) g += '<path d="M' + x(0) + "," + y(0) + " L" + pts.join(" L") + " L" + x(n - 1) + "," + y(0) + 'Z" fill="' + s.color + '" opacity=".1"/>';
        g += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
        g += '<circle cx="' + x(n - 1) + '" cy="' + y(s.data[n - 1]) + '" r="4" fill="' + s.color + '" stroke="#fff" stroke-width="2"/>';
      });
      var s0 = o.series[0]; g += '<text class="lbl-t" x="' + (x(n - 1) - 6) + '" y="' + (y(s0.data[n - 1]) - 10) + '" text-anchor="end">' + fmt(s0.data[n - 1]) + "</text>";
      g += '<line class="xh" x1="0" x2="0" y1="' + P.t + '" y2="' + (P.t + ih) + '" stroke="#8a939c" stroke-width="1" opacity="0"/><g class="xdots"></g><rect class="hit" x="' + P.l + '" y="' + P.t + '" width="' + iw + '" height="' + ih + '" fill="transparent" tabindex="0" aria-label="' + esc(o.title || "Chart") + ' — use arrow keys to read values"/>';
      host.innerHTML = legend(o.series, "line") + '<svg viewBox="0 0 ' + W + " " + H + '" height="' + H + '" role="img" aria-label="' + esc(o.title || "Line chart") + '">' + g + "</svg>" + (o.table === false ? "" : tableView(o.labels, o.series, o.unit));
      var svg = host.querySelector("svg"), hit = svg.querySelector(".hit"), xh = svg.querySelector(".xh"), dots = svg.querySelector(".xdots"), t = tip(host), cur = n - 1;
      function at(i) {
        cur = Math.max(0, Math.min(n - 1, i)); var X = x(cur); xh.setAttribute("x1", X); xh.setAttribute("x2", X); xh.setAttribute("opacity", 1);
        dots.innerHTML = o.series.map(function (s) { return '<circle cx="' + X + '" cy="' + y(s.data[cur]) + '" r="4" fill="' + s.color + '" stroke="#fff" stroke-width="2"/>'; }).join("");
        var sc = svg.getBoundingClientRect().width / W;
        showTip(host, t, X * sc, y(o.series[0].data[cur]) * sc, o.labels[cur], o.series.map(function (s) { return { v: (o.fmtV || function (v) { return v.toLocaleString("en-IN"); })(s.data[cur]), n: s.name, c: s.color }; }));
      }
      hit.addEventListener("pointermove", function (e) { var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W; at(Math.round((px - P.l) / (iw / Math.max(1, n - 1)))); });
      hit.addEventListener("pointerleave", function () { xh.setAttribute("opacity", 0); dots.innerHTML = ""; t.classList.remove("on"); });
      hit.addEventListener("focus", function () { at(cur); }); hit.addEventListener("blur", function () { xh.setAttribute("opacity", 0); dots.innerHTML = ""; t.classList.remove("on"); });
      hit.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { e.preventDefault(); at(cur - 1); } if (e.key === "ArrowRight") { e.preventDefault(); at(cur + 1); } });
    });
  };

  /* ---- columns (single, grouped or stacked) ---- */
  EPA.columnChart = function (host, o) {
    host.classList.add("chart");
    responsive(host, function () {
      var W = Math.max(280, host.clientWidth), H = o.h || 240, P = { l: 44, r: 12, t: 16, b: 28 }, iw = W - P.l - P.r, ih = H - P.t - P.b, n = o.labels.length;
      var totals = o.labels.map(function (_, i) { return o.stacked ? o.series.reduce(function (a, s) { return a + s.data[i]; }, 0) : Math.max.apply(null, o.series.map(function (s) { return s.data[i]; })); });
      var max = nice(Math.max.apply(null, totals.concat([1])) * 1.08), y = function (v) { return P.t + ih - v / max * ih; }, band = iw / n;
      var groups = o.stacked ? 1 : o.series.length, bw = Math.min(24, (band * 0.62) / groups), g = "";
      for (var k = 0; k <= 4; k++) { var v = max * k / 4, yy = y(v); g += '<line class="grid-l" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + yy + '" y2="' + yy + '"/><text class="axis-t" x="' + (P.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + fmt(v) + "</text>"; }
      var step = Math.ceil(n / Math.floor(iw / 48)), peak = totals.indexOf(Math.max.apply(null, totals));
      o.labels.forEach(function (l, i) {
        var cx = P.l + band * i + band / 2; if (i % step === 0 || i === n - 1) g += '<text class="axis-t" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(l) + "</text>";
        var base = 0;
        o.series.forEach(function (s, si) {
          var v = s.data[i], x0 = o.stacked ? cx - bw / 2 : cx - (groups * bw + (groups - 1) * 2) / 2 + si * (bw + 2);
          var top = y(base + v), bot = y(base), h = Math.max(0, bot - top - (o.stacked && base > 0 ? 2 : 0)), isTop = !o.stacked || si === o.series.length - 1, r = isTop ? Math.min(4, h / 2, bw / 2) : 0;
          var d = "M" + x0 + "," + (top + h) + " V" + (top + r) + (r ? " Q" + x0 + "," + top + " " + (x0 + r) + "," + top + " H" + (x0 + bw - r) + " Q" + (x0 + bw) + "," + top + " " + (x0 + bw) + "," + (top + r) : " H" + (x0 + bw)) + " V" + (top + h) + "Z";
          g += '<path class="bar" d="' + d + '" fill="' + s.color + '" data-i="' + i + '" data-s="' + si + '"/>';
          if (o.stacked) base += v;
        });
        if (i === peak && o.labelPeak !== false) g += '<text class="lbl-t" x="' + cx + '" y="' + (y(totals[i]) - 6) + '" text-anchor="middle">' + fmt(totals[i]) + "</text>";
        g += '<rect class="hitb" x="' + (cx - band / 2) + '" y="' + P.t + '" width="' + band + '" height="' + ih + '" fill="transparent" data-i="' + i + '"/>';
      });
      host.innerHTML = legend(o.series) + '<svg viewBox="0 0 ' + W + " " + H + '" height="' + H + '" role="img" aria-label="' + esc(o.title || "Column chart") + '">' + g + "</svg>" + (o.table === false ? "" : tableView(o.labels, o.series, o.unit));
      var svg = host.querySelector("svg"), t = tip(host);
      Array.prototype.forEach.call(svg.querySelectorAll(".hitb"), function (h) {
        h.addEventListener("pointerenter", function () {
          var i = +h.dataset.i, sc = svg.getBoundingClientRect().width / W;
          Array.prototype.forEach.call(svg.querySelectorAll(".bar"), function (b) { b.style.opacity = +b.dataset.i === i ? 1 : .55; });
          var rows = o.series.map(function (s) { return { v: s.data[i].toLocaleString("en-IN"), n: s.name, c: s.color }; }); if (o.stacked && o.series.length > 1) rows.push({ v: totals[i].toLocaleString("en-IN"), n: "Total", c: "transparent" });
          showTip(host, t, (P.l + band * i + band / 2) * sc, y(totals[i]) * sc, o.labels[i], rows);
        });
      });
      svg.addEventListener("pointerleave", function () { Array.prototype.forEach.call(svg.querySelectorAll(".bar"), function (b) { b.style.opacity = 1; }); t.classList.remove("on"); });
    });
  };

  /* ---- horizontal ranked bars (HTML; values always labelled) ---- */
  EPA.hbars = function (host, items, o) {
    o = o || {}; var max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
    host.innerHTML = '<div class="hbars">' + items.map(function (it) {
      return '<div class="hb" title="' + esc(it.label) + ": " + it.value.toLocaleString("en-IN") + '"><span class="hb-l">' + esc(it.label) + (it.sub ? " <small>· " + esc(it.sub) + "</small>" : "") + '</span><span class="hb-v">' + (o.fmtV ? o.fmtV(it.value, it) : it.value.toLocaleString("en-IN")) + '</span><span class="hb-track"><i style="width:0;background:' + (o.color || C.s1) + '" data-w="' + (it.value / max * 100).toFixed(1) + '"></i></span></div>';
    }).join("") + "</div>";
    requestAnimationFrame(function () { Array.prototype.forEach.call(host.querySelectorAll("[data-w]"), function (i) { i.style.width = i.dataset.w + "%"; }); });
  };

  /* ---- segmented 100% bar (parts of a whole) ---- */
  EPA.segBar = function (host, parts) {
    var tot = parts.reduce(function (a, p) { return a + p.value; }, 0) || 1;
    host.innerHTML = '<div class="legend">' + parts.map(function (p) { return '<span><i style="background:' + p.color + '"></i>' + esc(p.label) + " <b class=\"num\">" + Math.round(p.value / tot * 100) + "%</b></span>"; }).join("") + "</div>" +
      '<div style="display:flex;gap:2px;height:14px;border-radius:4px;overflow:hidden">' + parts.map(function (p) { return '<span title="' + esc(p.label) + ": " + p.value.toLocaleString("en-IN") + '" style="flex:' + p.value + ';background:' + p.color + '"></span>'; }).join("") + "</div>";
  };

  /* ---- map of India: visitors by state (Google GeoChart, India boundaries; sequential blue) ---- */
  EPA.INDIA = { "Andaman and Nicobar Islands": "IN-AN", "Andhra Pradesh": "IN-AP", "Arunachal Pradesh": "IN-AR", "Assam": "IN-AS", "Bihar": "IN-BR", "Chandigarh": "IN-CH", "Chhattisgarh": "IN-CT", "Delhi": "IN-DL", "Goa": "IN-GA", "Gujarat": "IN-GJ", "Haryana": "IN-HR", "Himachal Pradesh": "IN-HP", "Jammu and Kashmir": "IN-JK", "Jharkhand": "IN-JH", "Karnataka": "IN-KA", "Kerala": "IN-KL", "Ladakh": "IN-LA", "Madhya Pradesh": "IN-MP", "Maharashtra": "IN-MH", "Manipur": "IN-MN", "Meghalaya": "IN-ML", "Mizoram": "IN-MZ", "Nagaland": "IN-NL", "Odisha": "IN-OR", "Puducherry": "IN-PY", "Punjab": "IN-PB", "Rajasthan": "IN-RJ", "Sikkim": "IN-SK", "Tamil Nadu": "IN-TN", "Telangana": "IN-TG", "Tripura": "IN-TR", "Uttar Pradesh": "IN-UP", "Uttarakhand": "IN-UT", "West Bengal": "IN-WB" };
  var geoP = null;
  function loadGeo() {
    if (geoP) return geoP;
    geoP = new Promise(function (res, rej) {
      var go = function () { try { window.google.charts.load("current", { packages: ["geochart"] }); window.google.charts.setOnLoadCallback(res); } catch (e) { rej(e); } };
      setTimeout(function () { rej(new Error("map timeout")); }, 9000);
      if (window.google && window.google.charts) return go();
      var sc = document.createElement("script"); sc.src = "https://www.gstatic.com/charts/loader.js"; sc.onload = go; sc.onerror = rej; document.head.appendChild(sc);
    });
    geoP.catch(function () { geoP = null; });
    return geoP;
  }
  EPA.indiaMap = function (host, values, onPick) {
    var keys = Object.keys(values).filter(function (k) { return EPA.INDIA[k]; }).sort(function (a, b) { return values[b] - values[a]; });
    var sorted = keys.map(function (k) { return values[k]; }).sort(function (a, b) { return a - b; });
    var q = function (p) { return sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))]; };
    var stops = [q(0), q(0.25), q(0.5), q(0.75), q(0.9), q(1)];
    host.classList.add("chart", "mapbox");
    host.innerHTML = '<div class="geo" role="img" aria-label="Map of India showing visitors by state"><div class="geo-load">Loading map of India…</div></div>' +
      '<div class="geo-scale" aria-hidden="true"><span>Fewer</span>' + EPA.SEQ.slice(1).map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "<span>More visitors</span></div>" +
      tableView(keys, [{ name: "Visitors", data: keys.map(function (k) { return values[k]; }) }], "State");
    var box = host.querySelector(".geo");
    loadGeo().then(function () {
      var gv = window.google.visualization, dt = new gv.DataTable();
      dt.addColumn("string", "State"); dt.addColumn("number", "Visitors");
      keys.forEach(function (k) { dt.addRow([{ v: EPA.INDIA[k], f: k }, values[k]]); });
      var chart = new gv.GeoChart(box), opts = { region: "IN", domain: "IN", resolution: "provinces", backgroundColor: "transparent", datalessRegionColor: "#f5f7f9", defaultColor: "#f5f7f9", legend: "none", keepAspectRatio: true,
        colorAxis: { values: stops, colors: EPA.SEQ.slice(0, 6) }, tooltip: { textStyle: { fontName: "Arial", fontSize: 13, color: C.ink }, showColorCode: true } };
      var draw = function () { if (!box.isConnected) return; var w = box.clientWidth || 480; opts.width = w; opts.height = Math.round(Math.min(460, Math.max(280, w * 0.66))); chart.draw(dt, opts); };
      if (onPick) gv.events.addListener(chart, "select", function () { var sel = chart.getSelection()[0]; if (sel && sel.row != null) onPick(keys[sel.row]); });
      draw();
      var tm; window.addEventListener("resize", function rs() { if (!box.isConnected) { window.removeEventListener("resize", rs); return; } clearTimeout(tm); tm = setTimeout(draw, 200); });
    }).catch(function () {
      box.innerHTML = '<p class="geo-load">Map couldn’t load (offline?). Showing states as a list.</p><div class="geo-fb"></div>';
      EPA.hbars(box.querySelector(".geo-fb"), keys.slice(0, 8).map(function (k) { return { label: k, value: values[k] }; }), { color: C.s1 });
    });
  };

  EPA.spark = function (vals, color) {
    var W = 96, H = 28, max = Math.max.apply(null, vals), min = Math.min.apply(null, vals), r = max - min || 1;
    var pts = vals.map(function (v, i) { return (i * W / (vals.length - 1)).toFixed(1) + "," + (H - 3 - (v - min) / r * (H - 6)).toFixed(1); });
    return '<svg class="spark" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true"><polyline points="' + pts.join(" ") + '" fill="none" stroke="#95aebf" stroke-width="1.5" stroke-linejoin="round"/><circle cx="' + pts[pts.length - 1].split(",")[0] + '" cy="' + pts[pts.length - 1].split(",")[1] + '" r="3" fill="' + (color || C.s1) + '"/></svg>';
  };
  EPA.kpi = function (o) {
    var d = o.delta == null ? "" : '<span class="delta ' + (o.delta === 0 ? "flat" : (o.delta > 0) === (o.goodUp !== false) ? "up" : "down") + '">' + (o.delta > 0 ? "▲" : o.delta < 0 ? "▼" : "•") + " " + Math.abs(o.delta).toFixed(1) + '%</span><small class="vs">vs ' + esc(o.vs || "previous period") + "</small>";
    return '<div class="card kpi"><div class="k-h"><span>' + esc(o.label) + "</span>" + (o.icon ? EPA.ti(o.icon) : "") + '</div><div class="v num">' + esc(o.value) + '</div><div class="k-f"><span class="k-d">' + d + "</span>" + (o.trend ? EPA.spark(o.trend) : "") + "</div></div>";
  };
})();
