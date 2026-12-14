/* Manufacturing Process page: clickable stages, equipment panel, Q&P thermal profile. */
document.addEventListener("DOMContentLoaded", function () {
  var P = window.ADYASA_PROCESS, D = window.ADYASA_DATA;
  var flow = document.getElementById("flow"), panel = document.getElementById("stage");
  var unit = "coil";

  flow.innerHTML = P.map(function (s, i, a) {
    var end = i === 0 || i === a.length - 1 ? " endcap" : "";
    return '<li><button type="button" class="flow-btn' + end + '" data-id="' + s.id + '" aria-pressed="false" aria-controls="stage"><span class="code">' +
      AD.esc(s.code) + '</span><span class="nm">' + AD.esc(s.name) + "</span></button></li>";
  }).join("");

  function fmtParam(p) {
    var v = p.v;
    if (typeof v === "number") {
      if (p.unit === "fraction" || p.unit === "mass fraction" || p.unit === "fraction of dry strip" || p.unit === "fraction of steel feed") {
        return v < 0.01 ? AD.num(v * 100, 3) + " %" : AD.num(v * 100, v < 0.1 ? 2 : 1) + " %";
      }
      var d = Math.abs(v) >= 1000 ? 0 : (v % 1 === 0 ? 0 : 2);
      return AD.num(v, d) + (p.unit && p.unit !== "–" ? " " + p.unit : "");
    }
    return AD.esc(v) + (p.unit ? " " + p.unit : "");
  }
  function streamRows(list) {
    return list.map(function (s) {
      var val = unit === "coil" ? s.kg_coil : s.kg_h;
      return "<tr><th scope=\"row\"><span class=\"mono\">" + s.id + "</span> " + AD.esc(s.name) + AD.src(s.src) + '</th><td class="num">' + AD.num(val, 2) + "</td></tr>";
    }).join("");
  }
  function energyFor(code) {
    var e = D.energy.by_line.filter(function (x) { return x.line === code; })[0];
    if (!e) return "";
    return '<div class="stats" style="margin-top:18px">' +
      '<div class="stat"><span class="k">Electrical power</span><span class="v">' + AD.num(e.kw, 0) + '<small>kW</small></span><span class="m">' + AD.chip("model_estimate") + AD.src(e.src_kw) + "</span></div>" +
      '<div class="stat"><span class="k">Thermal power</span><span class="v">' + AD.num(e.thermal_kw, 0) + '<small>kW</small></span><span class="m">' + AD.src(e.src_th) + "</span></div>" +
      '<div class="stat"><span class="k">Cooling duty</span><span class="v">' + AD.num(e.cooling_kw, 0) + '<small>kW</small></span><span class="m">' + AD.src(e.src_cool) + "</span></div></div>";
  }

  function render(id, focusPanel) {
    var s = P.filter(function (x) { return x.id === id; })[0] || P[0];
    flow.querySelectorAll(".flow-btn").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === s.id ? "true" : "false"); });
    var engLink = s.eng === "mass" ? "../pages/engineering.html#mass" : "../pages/engineering.html#energy";
    var params = s.params.map(function (p) {
      return "<div><dt>" + AD.esc(p.label) + AD.src(p.src) + "</dt><dd>" + fmtParam(p) + "<br>" + AD.chip(p.cls) + "</dd></div>";
    }).join("");
    var eq = s.equipment.map(function (eid) {
      var e = window.ADYASA_EQUIPMENT ? window.ADYASA_EQUIPMENT.equipment.filter(function (x) { return x.id === eid; })[0] : null;
      return e;
    });
    var idx = P.indexOf(s), next = P[idx + 1], prev = P[idx - 1];
    panel.innerHTML =
      '<div><p class="eyebrow">Stage ' + (idx + 1) + " of " + P.length + "</p>" +
      '<h2 id="stage-title" tabindex="-1">' + AD.esc(s.full) + "</h2>" +
      '<p class="lead">' + AD.esc(s.summary) + "</p>" +
      '<h3 style="margin-top:28px">Material transformation</h3><p>' + AD.esc(s.transformation) + "</p>" +
      '<h3 style="margin-top:28px">Equipment</h3><ul class="eq-list" id="eq-list"></ul>' +
      (s.code === "Q&P" ? '<p style="margin-top:16px"><a class="btn btn-secondary" href="#qp-profile">View the Q&amp;P thermal profile <span aria-hidden="true">↓</span></a></p>' : "") +
      energyFor(s.code) +
      '<div class="btn-row" style="margin-top:24px">' + (prev ? '<button class="btn btn-secondary" type="button" data-go="' + prev.id + '">← ' + AD.esc(prev.code) + "</button>" : "") +
      (next ? '<button class="btn btn-primary" type="button" data-go="' + next.id + '">Next: ' + AD.esc(next.code) + " →</button>" : '<a class="btn btn-primary" href="product.html">View design specifications →</a>') + "</div></div>" +
      '<div class="panel panel-field"><h3>Process parameters</h3><dl class="kv">' + params + "</dl>" +
      '<div class="panel-head" style="margin-top:28px"><h3 style="margin:0">Inputs and outputs</h3><div class="seg" role="group" aria-label="Flow unit">' +
      '<button type="button" data-unit="coil" aria-pressed="' + (unit === "coil") + '">kg/coil</button><button type="button" data-unit="h" aria-pressed="' + (unit === "h") + '">kg/h</button></div></div>' +
      '<div class="table-wrap"><table class="data"><caption class="sr-only">Inputs</caption><thead><tr><th scope="col">Main inputs</th><th scope="col" class="num">' + (unit === "coil" ? "kg/coil" : "kg/h") + "</th></tr></thead><tbody>" + streamRows(s.inputs) + "</tbody></table></div>" +
      '<div class="table-wrap" style="margin-top:12px"><table class="data"><caption class="sr-only">Outputs</caption><thead><tr><th scope="col">Main outputs</th><th scope="col" class="num">' + (unit === "coil" ? "kg/coil" : "kg/h") + "</th></tr></thead><tbody>" + streamRows(s.outputs) + "</tbody></table></div>" +
      '<p class="small muted" style="margin-top:10px">' + AD.chip("model_estimate") + " Steady-state stream register (ENG MB_* sheets). kg/h = kg/coil ÷ 0.46 h/coil. Recycle and internal transfer streams are not summed.</p>" +
      '<a class="btn btn-ghost" href="' + engLink + '">Inspect in the engineering dashboard <span aria-hidden="true">→</span></a></div>';
    document.getElementById("eq-list").innerHTML = eq.filter(Boolean).map(function (e) {
      return "<li><b>" + AD.esc(e.tag) + "</b>" + AD.esc(e.name) + "<span>" + AD.esc(e.function) + "</span></li>";
    }).join("");
    panel.querySelectorAll("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.go, true); }); });
    panel.querySelectorAll("[data-unit]").forEach(function (b) { b.addEventListener("click", function () { unit = b.dataset.unit; render(s.id); var nb = panel.querySelector('[data-unit="' + unit + '"]'); if (nb) nb.focus(); }); });
    if (focusPanel) document.getElementById("stage-title").focus({ preventScroll: false });
  }
  function go(id, focus) {
    if (history.replaceState) history.replaceState(null, "", "#" + id);
    render(id, focus);
  }
  flow.addEventListener("click", function (e) { var b = e.target.closest(".flow-btn"); if (b) go(b.dataset.id, false); });
  window.addEventListener("hashchange", function () { var h = location.hash.slice(1); if (P.some(function (s) { return s.id === h; })) render(h); });
  var h = location.hash.slice(1);
  render(P.some(function (s) { return s.id === h; }) ? h : "hrc");

  /* ---------- Q&P thermal profile ---------- */
  var z = D.qp.zones;
  var labels = z.map(function (x) { return x.zone; });
  new Chart(document.getElementById("qpChart"), {
    type: "line",
    data: { labels: labels, datasets: [{ label: "Strip temperature", data: z.map(function (x) { return x.v; }), borderColor: AD.C.teal, backgroundColor: AD.C.teal, pointRadius: 6, pointHoverRadius: 8, stepped: false, tension: 0 }] },
    options: {
      layout: { padding: { top: 18, right: 12 } },
      scales: { y: { min: 0, max: 900, title: { display: true, text: "Strip temperature (°C)" }, ticks: { stepSize: 100 } }, x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 0, callback: function (v, i) { var l = labels[i]; return l.length > 16 ? l.split(" ").reduce(function (a, w) { var last = a[a.length - 1]; if ((last + " " + w).trim().length > 14) a.push(w); else a[a.length - 1] = (last + " " + w).trim(); return a; }, [""]) : l; } } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return AD.num(c.parsed.y, 0) + " °C · " + z[c.dataIndex].tag + " · " + z[c.dataIndex].src; } } } }
    },
    plugins: [{ id: "pointLabels", afterDatasetsDraw: function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textAlign = "center"; ch.getDatasetMeta(0).data.forEach(function (p, i) { ctx.fillText(z[i].v + " °C", p.x, p.y - 12); }); ctx.restore(); } }]
  });
  document.getElementById("qpMeta").innerHTML = AD.chartMeta({ unit: "°C (strip setpoint)", basis: "Zone sequence; no time axis", source: "ENG · EB_BASIS!B49:B53", cls: "design_basis" });
  document.getElementById("qpTable").innerHTML = AD.table([
    { h: "Zone", k: "zone" }, { h: "Equipment", f: function (r) { return '<span class="mono">' + r.tag + "</span>"; } },
    { h: "°C", k: "v", num: true, d: 0 }, { h: "Source", f: function (r) { return '<span class="mono small">' + r.src + "</span>"; } }], z);
  document.getElementById("qpLoads").innerHTML = '<dl class="kv">' + D.qp.loads.map(function (l) {
    return "<div><dt>" + AD.esc(l.label) + AD.src(l.src) + "</dt><dd>" + AD.num(l.v, l.v < 10 ? 2 : 0) + " kW<br><span class=\"small muted\">" + (l.kind === "electric" ? "electric" : "cooling duty") + "</span></dd></div>";
  }).join("") + "<div><dt><b>Total Q&amp;P electrical power</b>" + AD.src(D.qp.total_kw.src) + "</dt><dd>" + AD.num(D.qp.total_kw.v, 0) + " kW</dd></div></dl>" +
  '<p class="small muted" style="margin-top:8px">Total includes 15 kWh/t auxiliary electricity (ENG EB_QP!B81).</p>';
});
