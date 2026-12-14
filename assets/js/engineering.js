/* Engineering dashboard (Blueprint p.10–11). All values read from data/site-data.js. */
document.addEventListener("DOMContentLoaded", function () {
  var D = window.ADYASA_DATA, C = AD.C, $ = function (id) { return document.getElementById(id); };
  var charts = {};

  /* ---------- tabs + hash ---------- */
  var tabRoot = document.querySelector(".tabs");
  var T = AD.tabs(tabRoot, function (b) {
    if (history.replaceState) history.replaceState(null, "", "#" + b.dataset.hash);
    Object.keys(charts).forEach(function (k) { charts[k].resize(); });
  });
  function fromHash() {
    var h = location.hash.slice(1);
    var b = T.buttons.filter(function (x) { return x.dataset.hash === h; })[0];
    if (b) T.select(b);
  }
  fromHash();
  window.addEventListener("hashchange", fromHash);

  function stat(k, v, unit, o) {
    return '<div class="stat"><span class="k">' + AD.esc(k) + '</span><span class="v">' + v + (unit ? "<small>" + AD.esc(unit) + "</small>" : "") +
      '</span><span class="m">' + AD.chip(o.cls) + AD.src(o.src) + "</span></div>";
  }

  /* ---------- design basis ---------- */
  var K = D.kpi;
  $("basisStats").innerHTML = [
    stat("Design output", AD.num(K.capacity.v, 0), "t/year", K.capacity),
    stat("Operating hours", AD.num(K.hours.v, 0), "h/year", K.hours),
    stat("HRC feed coil", AD.num(K.hrc_mass.v, 0), "kg/coil", K.hrc_mass),
    stat("Oiled product coil", AD.num(K.coil_mass.v, 0), "kg/coil", K.coil_mass),
    stat("Cycle time", AD.num(K.cycle.v, 2), "h/coil", K.cycle),
    stat("Line rate (oiled product)", AD.num(K.line_rate.v, 0), "kg/h", K.line_rate),
    stat("HRC requirement", AD.num(K.hrc_annual.v, 0), "t/year", K.hrc_annual),
    stat("Coils per year", AD.num(K.coils_year.v, 0), "coils", K.coils_year)
  ].join("");
  $("boundaryTable").innerHTML = AD.table([
    { h: "Line", k: "line" }, { h: "Main steel in (kg/coil)", k: "mass_in", num: true, d: 2 },
    { h: "T in (°C)", k: "t_in", num: true, d: 0 }, { h: "T out (°C)", k: "t_out", num: true, d: 0 },
    { h: "Source", f: function (r) { return '<span class="mono small">' + r.src + "</span>"; } }], D.mass.stage_mass);

  /* ---------- mass waterfall ---------- */
  var W = D.mass.waterfall, cyc = K.cycle.v, mu = "coil";
  function wfData() {
    var f = mu === "coil" ? 1 : 1 / cyc, run = 0, out = [];
    W.forEach(function (s) {
      var v = s.v * f;
      if (s.kind === "start") { out.push([0, v]); run = v; }
      else if (s.kind === "minus") { out.push([run - v, run]); run -= v; }
      else if (s.kind === "plus") { out.push([run, run + v]); run += v; }
      else out.push([0, v]);
    });
    return out;
  }
  var wfColors = W.map(function (s) { return s.kind === "minus" ? C.red : s.kind === "plus" ? C.amber : C.navy; });
  charts.mass = new Chart($("massChart"), {
    type: "bar",
    data: { labels: W.map(function (s) { return s.label; }), datasets: [{ data: wfData(), backgroundColor: wfColors, borderSkipped: false, borderRadius: 3, barPercentage: .62 }] },
    options: {
      scales: { y: { min: 22800, max: 23600, title: { display: true, text: "kg/coil — axis starts at 22,800" }, ticks: { callback: function (v) { return AD.num(v, 0); } } },
                x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false, callback: function (v, i) { return W[i].label.split(" ").length > 2 ? [W[i].label.split(" ").slice(0, 2).join(" "), W[i].label.split(" ").slice(2).join(" ")] : W[i].label; } } } },
      plugins: { tooltip: { callbacks: { label: function (c) { var s = W[c.dataIndex]; var f = mu === "coil" ? 1 : 1 / cyc; var sign = s.kind === "minus" ? "−" : s.kind === "plus" ? "+" : ""; return sign + AD.num(s.v * f, 3) + (mu === "coil" ? " kg/coil" : " kg/h") + " · " + s.src; } } } }
    },
    plugins: [{ id: "wfl", afterDatasetsDraw: function (ch) { var ctx = ch.ctx, f = mu === "coil" ? 1 : 1 / cyc; ctx.save(); ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textAlign = "center";
      ch.getDatasetMeta(0).data.forEach(function (b, i) { var s = W[i]; var t = (s.kind === "minus" ? "−" : s.kind === "plus" ? "+" : "") + AD.num(s.v * f, s.kind === "start" || s.kind === "end" ? 0 : 1); ctx.fillText(t, b.x, Math.max(b.y, ch.chartArea.top + 12) - 6); }); ctx.restore(); } }]
  });
  function massUnit(u) {
    mu = u;
    var c = charts.mass, f = u === "coil" ? 1 : 1 / cyc;
    c.data.datasets[0].data = wfData();
    c.options.scales.y.min = 22800 * f; c.options.scales.y.max = 23600 * f;
    c.options.scales.y.title.text = (u === "coil" ? "kg/coil" : "kg/h") + " — axis starts at " + AD.num(22800 * f, 0);
    c.update();
    document.querySelectorAll("[data-mu]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.mu === u ? "true" : "false"); });
    $("massTable").innerHTML = AD.table([{ h: "Step", k: "label" }, { h: "Change", f: function (r) { return r.kind === "minus" ? "loss" : r.kind === "plus" ? "addition" : "total"; } },
      { h: u === "coil" ? "kg/coil" : "kg/h", f: function (r) { return AD.num(r.v * f, 3); }, num: true }, { h: "Source", f: function (r) { return '<span class="mono small">' + r.src + "</span>"; } }], W);
    $("massMeta").innerHTML = AD.chartMeta({ unit: u === "coil" ? "kg per coil" : "kg per hour (kg/coil ÷ 0.46 h/coil)", basis: "Main steel path; recycle streams not summed", source: "ENG · MB_Finishing!F93:F100", cls: "model_estimate" });
  }
  document.querySelectorAll("[data-mu]").forEach(function (b) { b.addEventListener("click", function () { massUnit(b.dataset.mu); }); });
  massUnit("coil");
  $("yDry").innerHTML = AD.num(D.mass.dry_yield.v * 100, 3) + "<small> %</small>";
  $("yOil").innerHTML = AD.num(D.mass.oiled_yield.v * 100, 3) + "<small> %</small>";
  $("massNote").textContent = D.mass.note;

  var TH = D.thickness;
  charts.thk = new Chart($("thkChart"), {
    type: "bar",
    data: { labels: TH.map(function (t) { return t.label; }), datasets: [{ data: TH.map(function (t) { return t.v; }), backgroundColor: TH.map(function (t, i) { return i === 0 ? C.steel : C.teal; }), barPercentage: .55 }] },
    options: { scales: { y: { min: 0, max: 2.2, title: { display: true, text: "Thickness (mm)" } }, x: { grid: { display: false }, ticks: { maxRotation: 0, callback: function (v, i) { return TH[i].label.replace(" (", "\n(").split("\n"); } } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return AD.num(c.parsed.y, 2) + " mm · " + TH[c.dataIndex].src; } } } } },
    plugins: [{ id: "tl", afterDatasetsDraw: function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textAlign = "center"; ch.getDatasetMeta(0).data.forEach(function (b, i) { ctx.fillText(AD.num(TH[i].v, 2), b.x, b.y - 6); }); ctx.restore(); } }]
  });
  $("thkMeta").innerHTML = AD.chartMeta({ unit: "mm", basis: "Three-stand tandem mill; total reduction 40% (derived)", source: "ENG · Data Asumsi!J16:J19", cls: "design_basis" });
  $("thkTable").innerHTML = AD.table([{ h: "Position", k: "label" }, { h: "mm", k: "v", num: true, d: 2 }, { h: "Source", f: function (r) { return '<span class="mono small">' + r.src + "</span>"; } }], TH);
  $("stageMass").innerHTML = AD.table([{ h: "Line", k: "line" }, { h: "kg/coil in", k: "mass_in", num: true, d: 2 }, { h: "kg/h in", f: function (r) { return AD.num(r.mass_in / cyc, 1); }, num: true }], D.mass.stage_mass);

  /* ---------- energy (wireframe B) ---------- */
  var EB = D.energy.by_line, q = "kw", sel = "all";
  var QD = {
    kw: { t: "Process electrical load", u: "kW", src: "src_kw", cells: "ENG · EB_REKAP!F5:F9", basis: "Operating electrical power per process line" },
    kwh_coil: { t: "Electricity per coil", u: "kWh/coil", src: "src_kwh", cells: "ENG · EB_REKAP!C5:C9", basis: "Electricity per product coil (0.46 h cycle)" },
    thermal_kw: { t: "Thermal power (steam-heated duties)", u: "kW", src: "src_th", cells: "ENG · EB_REKAP!E5:E9", basis: "Process heat supplied by LP steam; electric heating appears under electrical load" },
    cooling_kw: { t: "Cooling duty", u: "kW", src: "src_cool", cells: "ENG · EB_REKAP!G5:G9", basis: "Heat rejected to cooling water and gas coolers" }
  };
  var lineSel = $("lineSel");
  EB.forEach(function (e) { var o = document.createElement("option"); o.value = e.line; o.textContent = e.line; lineSel.appendChild(o); });
  function sorted() { return EB.slice().sort(function (a, b) { return b[q] - a[q]; }); }
  charts.energy = new Chart($("energyChart"), {
    type: "bar", data: { labels: [], datasets: [{ data: [], backgroundColor: [], barPercentage: .7 }] },
    options: {
      indexAxis: "y",
      layout: { padding: { right: 64 } },
      scales: { x: { beginAtZero: true, title: { display: true, text: "kW" }, ticks: { callback: function (v) { return AD.num(v, 0); } } }, y: { grid: { display: false }, ticks: { font: { family: '"IBM Plex Mono", monospace', size: 13 } } } },
      onClick: function (e, els) { if (els.length) { var l = sorted()[els[0].index].line; setLine(sel === l ? "all" : l); } },
      onHover: function (e, els) { e.native.target.style.cursor = els.length ? "pointer" : "default"; },
      plugins: { tooltip: { callbacks: { label: function (c) { var r = sorted()[c.dataIndex]; return AD.num(r[q], q === "kwh_coil" ? 1 : 0) + " " + QD[q].u + " · " + r[QD[q].src]; } } } }
    },
    plugins: [{ id: "el", afterDatasetsDraw: function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textBaseline = "middle"; var s = sorted(); ch.getDatasetMeta(0).data.forEach(function (b, i) { ctx.fillText(AD.num(s[i][q], 0), b.x + 6, b.y); }); ctx.restore(); } }]
  });
  function drawEnergy() {
    var s = sorted(), c = charts.energy, Q = QD[q];
    c.data.labels = s.map(function (r) { return r.line; });
    c.data.datasets[0].data = s.map(function (r) { return r[q]; });
    c.data.datasets[0].backgroundColor = s.map(function (r) { return sel === "all" || sel === r.line ? (sel === r.line ? C.teal : C.navy) : C.steelLight; });
    c.options.scales.x.title.text = Q.u;
    c.update();
    $("eTitle").textContent = Q.t;
    $("eSub").textContent = (sel === "all" ? "All lines" : sel + " selected, all lines kept for context") + ", sorted by value. Select a bar or a table row for details.";
    $("energyMeta").innerHTML = AD.chartMeta({ unit: Q.u, basis: Q.basis + "; 8,000 h/year", source: Q.cells, cls: "model_estimate" });
    $("energyTable").innerHTML = AD.table([
      { h: "Line", f: function (r) { return '<button type="button" class="btn-ghost btn" style="min-height:36px" data-line="' + r.line + '">' + r.line + "</button>"; } },
      { h: "Electrical (kW)", k: "kw", num: true, d: 1 }, { h: "kWh/coil", k: "kwh_coil", num: true, d: 1 },
      { h: "Thermal (kW)", k: "thermal_kw", num: true, d: 1 }, { h: "Cooling duty (kW)", k: "cooling_kw", num: true, d: 1 }], s);
    $("energyTable").querySelectorAll("tbody tr").forEach(function (tr, i) { if (s[i].line === sel) tr.classList.add("is-selected"); });
    $("energyTable").querySelectorAll("[data-line]").forEach(function (b) { b.addEventListener("click", function () { setLine(b.dataset.line); }); });
    var r = EB.filter(function (x) { return x.line === sel; })[0];
    var p = $("energyPanel");
    if (!r) {
      var tot = q === "kw" ? D.energy.total_kw : q === "thermal_kw" ? D.energy.total_thermal_kw : q === "cooling_kw" ? D.energy.total_cooling_kw : null;
      var sum = EB.reduce(function (a, x) { return a + x[q]; }, 0);
      p.innerHTML = '<p class="sel-label">All lines</p><div class="sel-name">Total</div><div class="sel-val">' + AD.num(sum, 0) + "<small> " + Q.u + "</small></div>" +
        "<dl><dt>Quantity</dt><dd>" + Q.t + "</dd><dt>System boundary</dt><dd>Five process lines. Utility auxiliaries (387.74 kW) are reported under Utilities.</dd><dt>Source</dt><dd class=\"mono small\">" + (tot ? tot.src : Q.cells) + "</dd><dt>Status</dt><dd>" + AD.chip("model_estimate") + "</dd></dl>";
    } else {
      p.innerHTML = '<p class="sel-label">Selected line</p><div class="sel-name">' + r.line + '</div><div class="sel-val">' + AD.num(r[q], 2) + "<small> " + Q.u + "</small></div>" +
        "<dl><dt>Function</dt><dd>" + AD.esc(r.function) + "</dd><dt>Precise values</dt><dd class=\"mono small\">" + AD.num(r.kw, 3) + " kW electrical<br>" + AD.num(r.kwh_coil, 3) + " kWh/coil<br>" + AD.num(r.thermal_kw, 3) + " kW thermal<br>" + AD.num(r.cooling_kw, 3) + " kW cooling</dd>" +
        "<dt>Source cell</dt><dd class=\"mono small\">" + r[Q.src] + "</dd><dt>Status</dt><dd>" + AD.chip("model_estimate") + "</dd></dl>" +
        '<p style="margin-top:14px"><a href="process.html#' + ({ "CPL": "cpl", "CTCM": "ctcm", "ECL": "ecl", "Q&P": "qp", "Finishing": "fin" })[r.line] + '">View source process stage →</a></p>' +
        '<button type="button" class="btn btn-secondary" style="margin-top:8px" id="clearLine">Show all lines</button>';
      $("clearLine").addEventListener("click", function () { setLine("all"); lineSel.focus(); });
    }
  }
  function setLine(l) { sel = l; lineSel.value = l; drawEnergy(); }
  lineSel.addEventListener("change", function () { setLine(lineSel.value); });
  document.querySelectorAll("#qtySeg [data-q]").forEach(function (b) {
    b.addEventListener("click", function () { q = b.dataset.q; document.querySelectorAll("#qtySeg [data-q]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); drawEnergy(); });
  });
  drawEnergy();
  var E = D.energy;
  $("energyTotals").innerHTML = [
    stat("Total process electrical load", AD.num(E.total_kw.v, 0), "kW", E.total_kw),
    stat("Annual process electricity", AD.num(E.annual_kwh.v / 1e6, 2), "GWh/year", E.annual_kwh),
    stat("Specific energy, purchased-steam basis", AD.num(E.specific_purchased.v, 1), "kWh/t", E.specific_purchased),
    stat("Specific final energy, on-site boiler basis", AD.num(E.specific_boiler.v, 1), "kWh/t", E.specific_boiler),
    stat("Process steam equivalent", AD.num(E.steam_kg_h.v, 0), "kg/h", E.steam_kg_h),
    stat("Total cooling duty", AD.num(E.total_cooling_kw.v, 0), "kW", E.total_cooling_kw)
  ].join("");
  $("basisNote").textContent = E.basis_note;
  $("assumpNote").textContent = E.assumption_note;

  /* ---------- utilities ---------- */
  var U = D.utilities;
  $("utilStats").innerHTML = [
    stat("Total operating electrical load", AD.num(U.electric_total.v, 0), "kW", U.electric_total),
    stat("Recommended electrical design capacity", AD.num(U.electric_design.v, 0), "kW", U.electric_design),
    stat("Process steam", AD.num(U.steam_total.v, 0), "kg/h", U.steam_total),
    stat("Boiler design capacity", AD.num(U.steam_design.v, 0), "kg/h", U.steam_design),
    stat("Cooling-water circulation", AD.num(U.cooling_total.v, 0), "m³/h", U.cooling_total),
    stat("Fresh utility water (excl. domestic)", AD.num(U.fresh_water_total.v, 2), "m³/h", U.fresh_water_total)
  ].join("");
  function hbar(id, rows, unit, color, d) {
    var rs = rows.slice().sort(function (a, b) { return b.v - a.v; });
    return new Chart($(id), {
      type: "bar", data: { labels: rs.map(function (r) { return r.label; }), datasets: [{ data: rs.map(function (r) { return r.v; }), backgroundColor: color, barPercentage: .7 }] },
      options: { indexAxis: "y", layout: { padding: { right: 56 } }, scales: { x: { beginAtZero: true, title: { display: true, text: unit } }, y: { grid: { display: false } } },
        plugins: { tooltip: { callbacks: { label: function (c) { return AD.num(c.parsed.x, d) + " " + unit + " · " + rs[c.dataIndex].src; } } } } },
      plugins: [{ id: "hl", afterDatasetsDraw: function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textBaseline = "middle"; ch.getDatasetMeta(0).data.forEach(function (b, i) { ctx.fillText(AD.num(rs[i].v, d), b.x + 6, b.y); }); ctx.restore(); } }]
    });
  }
  function vtable(rows, unit, d, total) {
    var r = rows.slice(); if (total) r.push(Object.assign({ _total: true }, total));
    return AD.table([{ h: "Item", k: "label" }, { h: unit, k: "v", num: true, d: d }, { h: "Source", f: function (x) { return '<span class="mono small">' + x.src + "</span>"; } }], r);
  }
  charts.elec = hbar("elecChart", U.electric, "kW", C.navy, 0);
  $("elecMeta").innerHTML = AD.chartMeta({ unit: "kW (operating)", basis: "Full design output; design capacity +10% shown separately", source: "ENG · UTILITY LIST!D3:D10", cls: "model_estimate" });
  $("elecTable").innerHTML = vtable(U.electric, "kW", 2, U.electric_total);
  charts.cw = hbar("cwChart", U.cooling, "m³/h", C.teal, 1);
  $("cwMeta").innerHTML = AD.chartMeta({ unit: "m³/h circulating", basis: "ΔT cooling water 10 K", source: "ENG · UTILITY LIST!D17:D24", cls: "model_estimate" });
  $("cwTable").innerHTML = vtable(U.cooling.concat([Object.assign({}, U.cooling_makeup)]), "m³/h", 2, U.cooling_total);
  charts.steam = hbar("steamChart", U.steam, "kg/h", C.amber, 0);
  $("steamMeta").innerHTML = AD.chartMeta({ unit: "kg/h LP saturated steam", basis: "Process steam; boiler capacity listed separately", source: "ENG · UTILITY LIST!D11:D16", cls: "model_estimate" });
  $("steamTable").innerHTML = vtable(U.steam, "kg/h", 1, U.steam_total);
  $("waterTable").innerHTML = AD.table([{ h: "Water", k: "label" }, { h: "m³/h", k: "v", num: true, d: 3 }, { h: "Source", f: function (x) { return '<span class="mono small">' + x.src + "</span>"; } }],
    U.water.concat([U.cooling_makeup, Object.assign({ _total: true }, U.fresh_water_total)]));
  $("gasTable").innerHTML = AD.table([{ h: "Gas / air", k: "label" }, { h: "Flow", f: function (x) { return AD.num(x.v, x.v < 100 ? 1 : 0) + " " + x.unit; }, num: true }, { h: "Source", f: function (x) { return '<span class="mono small">' + x.src + "</span>"; } }], U.gases);

  /* ---------- equipment ---------- */
  $("eqSummary").innerHTML = AD.table([{ h: "Group", k: "group" }, { h: "Operating units", k: "operating", num: true, d: 0 }, { h: "Standby", k: "standby", num: true, d: 0 },
    { h: "Operating electricity (kW)", k: "kw", num: true, d: 2 }, { h: "Motor rating, operating (kW)", k: "motor_op_kw", num: true, d: 2 }, { h: "Motor rating, installed (kW)", k: "motor_inst_kw", num: true, d: 2 }],
    D.equipment_summary.map(function (r) { return r.group === "Total" ? Object.assign({ _total: true }, r) : r; }));
  var EQ = window.ADYASA_EQUIPMENT, areaSel = $("eqArea"), search = $("eqSearch");
  EQ.areas.forEach(function (a) { var o = document.createElement("option"); o.value = a.id; o.textContent = a.name; areaSel.appendChild(o); });
  var areaName = {}; EQ.areas.forEach(function (a) { areaName[a.id] = a.name; });
  function drawEq() {
    var a = areaSel.value, s = search.value.trim().toLowerCase();
    var rows = EQ.equipment.filter(function (e) { return (!a || e.area === a) && (!s || (e.tag + " " + e.name + " " + e.function + " " + e.id).toLowerCase().indexOf(s) > -1); });
    $("eqRegister").innerHTML = AD.table([{ h: "Tag", f: function (e) { return '<span class="mono">' + e.tag + "</span>"; } }, { h: "Equipment", k: "name" }, { h: "Area", f: function (e) { return areaName[e.area]; } }, { h: "Function", k: "function" }, { h: "Stable ID", f: function (e) { return '<span class="mono small">' + e.id + "</span>"; } }], rows);
    $("eqCount").textContent = rows.length + " of " + EQ.equipment.length + " items";
  }
  areaSel.addEventListener("change", drawEq); search.addEventListener("input", drawEq); drawEq();

  /* ---------- sources ---------- */
  $("reconTable").innerHTML = AD.table([{ h: "Topic", k: "topic" }, { h: "Differing evidence (kept for reviewers)", k: "evidence" }, { h: "Decision used on this website", k: "decision" }], D.reconciliation);
  $("clsLegend").innerHTML = '<ul class="list-check" style="list-style:none">' + Object.keys(D.meta.data_classes).map(function (k) { return "<li style=\"padding-left:0\">" + AD.chip(k) + " <span class=\"small\">" + AD.esc(D.meta.data_classes[k].split("—")[1] || "") + "</span></li>"; }).join("") + "</ul>";
  $("srcDocs").innerHTML = AD.table([{ h: "Code", f: function (r) { return '<span class="mono">' + r.k + "</span>"; } }, { h: "Document", k: "v" }], Object.keys(D.meta.sources).map(function (k) { return { k: k, v: D.meta.sources[k] }; }));
});
