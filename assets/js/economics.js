/* Economics page (ECO workbook, revision 14 Dec 2026). Precomputed scenarios only. */
document.addEventListener("DOMContentLoaded", function () {
  var X = window.ADYASA_DATA.economics, I = X.indicators, C = AD.C, $ = function (id) { return document.getElementById(id); };
  var srcCol = { h: "Source", f: function (r) { return '<span class="mono small">' + r.src + "</span>"; } };
  function stat(k, v, unit, o, extra) {
    return '<div class="stat"><span class="k">' + AD.esc(k) + '</span><span class="v">' + v + (unit ? "<small>" + unit + "</small>" : "") + '</span><span class="m">' + AD.chip(o.cls) + AD.src(o.src) + (extra || "") + "</span></div>";
  }
  function money(v, d) { return AD.num(v, d === undefined ? 2 : d); }
  function lbl(ctxFn) { return [{ id: "lbl", afterDatasetsDraw: ctxFn }]; }

  /* headline */
  $("kpiStats").innerHTML = [
    stat("NPV, 20 years @ WACC", (I.npv20.v >= 0 ? "+" : "") + money(I.npv20.v), "USD m", I.npv20),
    stat("IRR, 20 years (project)", AD.num(I.irr20.v * 100, 2), "%", I.irr20),
    stat("WACC (discount rate)", AD.num(I.wacc.v * 100, 3), "%", I.wacc),
    stat("Total project investment", money(X.capex[8].v), "USD m", X.capex[8]),
    stat("Payback, cumulative cash", AD.num(I.pb_cum.v, 2), "project yr", I.pb_cum),
    stat("Cash break-even capacity", AD.num(I.bep_cap.v * 100, 2), "%", I.bep_cap)
  ].join("");

  /* price basis */
  $("priceTable").innerHTML = AD.table([{ h: "Item", k: "label" }, { h: "USD/t", k: "v", num: true, d: 0 }, { h: "Status", f: function (r) { return AD.chip(r.cls); } }, srcCol], X.price_basis);
  $("priceNote").textContent = X.price_note;

  /* capex waterfall */
  var cx = X.capex, steps = [
    { l: "ISBL", o: cx[0], k: "add" }, { l: "OSBL", o: cx[1], k: "add" }, { l: "Engineering", o: cx[2], k: "add" }, { l: "Contingency", o: cx[3], k: "add" },
    { l: "Fixed capital", o: cx[4], k: "total" }, { l: "Working capital", o: cx[5], k: "add" }, { l: "FC + WC", o: cx[6], k: "total" },
    { l: "Q&P licence", o: cx[7], k: "add" }, { l: "Total project", o: cx[8], k: "total" }];
  var run = 0, wf = steps.map(function (s) { if (s.k === "total") { run = s.o.v; return [0, s.o.v]; } var a = [run, run + s.o.v]; run += s.o.v; return a; });
  new Chart($("capexChart"), {
    type: "bar", data: { labels: steps.map(function (s) { return s.l; }), datasets: [{ data: wf, backgroundColor: steps.map(function (s) { return s.k === "total" ? C.navy : C.teal2; }), borderSkipped: false, barPercentage: .66 }] },
    options: { scales: { y: { beginAtZero: true, max: 450, title: { display: true, text: "USD million" } }, x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false, font: { size: 11.5 } } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return money(steps[c.dataIndex].o.v) + " USD m · " + steps[c.dataIndex].o.src; } } } } },
    plugins: lbl(function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textAlign = "center"; ch.getDatasetMeta(0).data.forEach(function (b, i) { ctx.fillText(AD.num(steps[i].o.v, 1), b.x, b.y - 6); }); ctx.restore(); })
  });
  $("capexMeta").innerHTML = '<div class="legend"><span><i style="background:' + C.teal2 + '"></i>Added component</span><span><i style="background:' + C.navy + '"></i>Subtotal</span></div>' +
    AD.chartMeta({ unit: "USD million (2026)", basis: "Step-count ISBL escalated by CEPCI; factor-based OSBL, engineering, contingency, WC", source: "ECO · Capital_Cost!C20:C26; Input_Basis!C74; Economic Analysis!C71", cls: "model_estimate" });
  $("capexTable").innerHTML = AD.table([{ h: "Item", k: "label" }, { h: "USD million", k: "v", num: true, d: 2 }, srcCol], cx);
  $("capexNote").textContent = X.capex_note + " Specific fixed capital: " + AD.num(X.specific_capex.v, 1) + " USD/t of annual capacity (" + X.specific_capex.src + ").";
  var IS = X.isbl_by_line;
  new Chart($("isblChart"), {
    type: "bar", data: { labels: IS.map(function (r) { return r.label; }), datasets: [{ data: IS.map(function (r) { return r.v; }), backgroundColor: C.navy, barPercentage: .7 }] },
    options: { indexAxis: "y", layout: { padding: { right: 40 } }, scales: { x: { beginAtZero: true, title: { display: true, text: "USD million" } }, y: { grid: { display: false } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return money(c.parsed.x) + " USD m · " + IS[c.dataIndex].src; } } } } },
    plugins: lbl(function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textBaseline = "middle"; ch.getDatasetMeta(0).data.forEach(function (b, i) { ctx.fillText(AD.num(IS[i].v, 1), b.x + 5, b.y); }); ctx.restore(); })
  });
  $("isblMeta").innerHTML = AD.chartMeta({ unit: "USD million", basis: "ISBL allocation per line", source: "ECO · Capital_Cost!D30:D35", cls: "model_estimate" });

  /* cost of production waterfall per tonne */
  var cp = X.cop, r = cp.rows;
  var cst = [
    { l: "HRC raw material", o: r[0], k: "add" }, { l: "Consumables", o: r[1], k: "add" }, { l: "Utilities", o: r[2], k: "add" }, { l: "By-product credit", o: r[3], k: "add" },
    { l: "VCOP", o: cp.vcop, k: "total" }, { l: "Fixed cost (FCOP)", o: r[4], k: "add" }, { l: "CCOP", o: cp.ccop, k: "total" },
    { l: "Annualised capital charges", o: r[5], k: "add" }, { l: "TCOP", o: cp.tcop, k: "total" }];
  run = 0;
  var cwf = cst.map(function (s) { if (s.k === "total") { run = s.o.v; return [0, s.o.v]; } var a = [Math.min(run, run + s.o.v), Math.max(run, run + s.o.v)]; run += s.o.v; return a; });
  var price = X.price_basis[5].v;
  new Chart($("copChart"), {
    type: "bar", data: { labels: cst.map(function (s) { return s.l; }), datasets: [{ data: cwf, backgroundColor: cst.map(function (s) { return s.k === "total" ? C.navy : s.o.v < 0 ? C.teal2 : C.steel; }), borderSkipped: false, barPercentage: .7 }] },
    options: { indexAxis: "y", layout: { padding: { right: 56 } }, scales: { x: { beginAtZero: true, max: 900, title: { display: true, text: "USD per tonne of product" } }, y: { grid: { display: false } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return AD.num(cst[c.dataIndex].o.v, 2) + " USD/t · " + cst[c.dataIndex].o.src; } } } } },
    plugins: lbl(function (ch) {
      var ctx = ch.ctx, xs = ch.scales.x, a = ch.chartArea; ctx.save();
      ctx.font = '500 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textBaseline = "middle";
      ch.getDatasetMeta(0).data.forEach(function (b, i) { var v = cst[i].o.v; ctx.fillText((cst[i].k === "add" && v > 0 ? "+" : "") + AD.num(v, 1), Math.max(b.x, b.base) + 5, b.y); });
      var px = xs.getPixelForValue(price); ctx.strokeStyle = C.red; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, a.top); ctx.lineTo(px, a.bottom); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = C.red; ctx.textAlign = "right"; ctx.fillText("Selling price " + price + " USD/t", px - 4, a.top + 8); ctx.restore();
    })
  });
  $("copMeta").innerHTML = '<div class="legend"><span><i style="background:' + C.steel + '"></i>Cost component</span><span><i style="background:' + C.teal2 + '"></i>Credit</span><span><i style="background:' + C.navy + '"></i>Subtotal</span><span><i class="dash" style="border-color:' + C.red + '"></i>Model selling price</span></div>' +
    AD.chartMeta({ unit: "USD/t product", basis: "Costing template at 400,000 t/year; CCOP includes WC interest memo", source: "ECO · Cost of Production!N44–N128", cls: "model_estimate" });
  $("copTable").innerHTML = AD.table([{ h: "Item", f: function (s) { return s.l; } }, { h: "USD/t", f: function (s) { return AD.num(s.o.v, 2); }, num: true }, { h: "Source", f: function (s) { return '<span class="mono small">' + s.o.src + "</span>"; } }], cst);
  $("copSide").innerHTML = '<p class="sel-label">Per tonne · per year</p><dl class="kv" style="margin-top:8px">' +
    [["VCOP", cp.vcop, cp.vcop_y], ["FCOP", cp.fcop, cp.fcop_y], ["CCOP", cp.ccop, cp.ccop_y], ["Annualised capital charges", r[5], cp.acc_y], ["TCOP", cp.tcop, cp.tcop_y], ["Gross profit (template)", cp.gross_profit, cp.gp_y]].map(function (x) {
      return "<div><dt>" + x[0] + AD.src(x[2].src) + "</dt><dd>" + AD.num(x[1].v, 2) + " USD/t<br><span class=\"small muted\">" + AD.num(x[2].v, 2) + " USD m/yr</span></dd></div>";
    }).join("") + "</dl><p class=\"small muted\" style=\"margin-top:12px\">" + AD.esc(cp.note) + "</p>" +
    '<h4 style="margin-top:16px">Utilities detail (USD/t)</h4><dl class="kv">' + cp.utilities_detail.map(function (u) { return "<div><dt>" + AD.esc(u.label) + "</dt><dd>" + AD.num(u.v, 2) + "</dd></div>"; }).join("") + "</dl>";

  /* opex */
  var op = X.opex, gp = X.cash_flow[19];
  $("opexNote").textContent = op.note;
  $("opexStats").innerHTML = [
    stat("Main product revenue", money(op.rows[0].v), "USD m/yr", op.rows[0]),
    stat("Project cash OPEX (VCOP + FCOP)", money(op.cash_opex.v), "USD m/yr", op.cash_opex),
    stat("Gross operating cash profit", money(gp.gross_profit), "USD m/yr", { cls: "model_estimate", src: "ECO · Economic Analysis!F55 (steady state)" }),
    stat("EBITDA margin", AD.num(I.ebitda_margin.v * 100, 1), "%", I.ebitda_margin)
  ].join("");
  $("opexTable").innerHTML = AD.table([{ h: "Project cash-flow line", k: "label" }, { h: "USD m/yr", k: "v", num: true, d: 2 }, srcCol], op.rows.concat([Object.assign({ _total: true }, op.cash_opex)]));

  /* cash flow */
  var CF = X.cash_flow, yrs = CF.map(function (c) { return c.year; });
  new Chart($("cfChart"), {
    type: "bar",
    data: { labels: yrs, datasets: [
      { type: "bar", label: "Annual cash flow", data: CF.map(function (c) { return c.cf; }), backgroundColor: CF.map(function (c) { return c.cf < 0 ? "#A9B8C5" : C.steel; }), barPercentage: .7, order: 3 },
      { type: "line", label: "Cumulative cash flow", data: X.cash_flow_cum, borderColor: C.teal2, backgroundColor: C.teal2, pointRadius: 2.5, order: 1 },
      { type: "line", label: "Cumulative discounted (NPV)", data: CF.map(function (c) { return c.npv_cum; }), borderColor: C.amber, backgroundColor: C.amber, borderDash: [6, 4], pointRadius: 2.5, order: 2 }] },
    options: { interaction: { mode: "index", intersect: false },
      scales: { y: { title: { display: true, text: "USD million" }, grid: { color: function (c) { return c.tick.value === 0 ? "#536878" : C.grid; }, lineWidth: function (c) { return c.tick.value === 0 ? 1.5 : 1; } } }, x: { title: { display: true, text: "Project year" }, grid: { display: false } } },
      plugins: { tooltip: { callbacks: { title: function (t) { return "Project year " + t[0].label; }, label: function (c) { return c.dataset.label + ": " + money(c.parsed.y); } } } } },
    plugins: [{ id: "cross", beforeDatasetsDraw: function (ch) {
      var ctx = ch.ctx, xs = ch.scales.x, a = ch.chartArea; ctx.save();
      [[9, 10, "Cash payback yr " + AD.num(I.pb_cum.v, 2), C.teal2], [15, 16, "Discounted payback yr " + AD.num(I.pb_disc.v, 2), C.amber]].forEach(function (b, k) {
        var x0 = xs.getPixelForValue(b[0] - 1), x1 = xs.getPixelForValue(b[1] - 1);
        ctx.fillStyle = "rgba(237,242,244,.9)"; ctx.fillRect(x0, a.top, x1 - x0, a.bottom - a.top);
        ctx.fillStyle = "#082D54"; ctx.font = '500 11px "IBM Plex Mono", monospace'; ctx.textAlign = "center"; ctx.fillText(b[2], (x0 + x1) / 2, a.top + 12 + k * 14);
      }); ctx.restore(); } }]
  });
  $("cfMeta").innerHTML = AD.chartMeta({ unit: "USD million, nominal model years", basis: "Project FCFF; WACC " + AD.num(I.wacc.v * 100, 3) + "%; tax 22%; 10-year depreciation", source: X.cash_flow_src, cls: "model_estimate" });
  $("cfTable").innerHTML = AD.table([{ h: "Year", k: "year" }, { h: "CapEx", k: "capex", num: true, d: 2 }, { h: "Revenue", k: "revenue", num: true, d: 2 }, { h: "CCOP", k: "ccop", num: true, d: 2 },
    { h: "Gross profit", k: "gross_profit", num: true, d: 2 }, { h: "Depreciation", k: "depreciation", num: true, d: 2 }, { h: "Tax", k: "tax", num: true, d: 2 }, { h: "Cash flow", k: "cf", num: true, d: 2 },
    { h: "Cumulative", f: function (c, i) { return AD.num(X.cash_flow_cum[c.year - 1], 2); }, num: true }, { h: "PV", k: "pv", num: true, d: 2 }, { h: "Cumulative NPV", k: "npv_cum", num: true, d: 2 }], CF);

  var DC = X.discount_curve;
  new Chart($("dcChart"), {
    type: "line", data: { datasets: [{ data: DC.map(function (d) { return { x: d.rate * 100, y: d.npv }; }), borderColor: C.navy, backgroundColor: C.navy, pointRadius: 3 }] },
    options: { scales: { y: { title: { display: true, text: "NPV 20 yr (USD million)" }, grid: { color: function (c) { return c.tick.value === 0 ? "#536878" : C.grid; } } }, x: { type: "linear", min: 0, max: 25, title: { display: true, text: "Discount rate (%)" }, ticks: { stepSize: 5, callback: function (v) { return v + "%"; } }, grid: { display: false } } },
      plugins: { tooltip: { callbacks: { title: function (t) { return "Discount rate " + t[0].parsed.x + "%"; }, label: function (c) { return money(c.parsed.y) + " USD m"; } } } } }
  });
  $("dcMeta").innerHTML = AD.chartMeta({ unit: "USD million", basis: "Same cash flows re-discounted; IRR " + AD.num(I.irr20.v * 100, 2) + "%", source: X.discount_src, cls: "model_estimate" });
  $("horizonTable").innerHTML = AD.table([{ h: "Indicator", k: "label" }, { h: "Value", f: function (o) { return o.unit === "fraction" ? AD.num(o.v * 100, 2) + " %" : AD.num(o.v, 2) + " " + (o.unit === "USD million" ? "USD m" : o.unit); }, num: true }, srcCol],
    [I.npv10, I.npv15, I.npv20, I.irr10, I.irr15, I.irr20, I.roi10, I.roi15, I.roe, I.bep_cap, I.bep_price, I.bep_price_dep, I.pb_simple, I.pb_cum, I.pb_disc]);
  $("indNotes").innerHTML = X.indicator_notes.map(function (n) { return "<li>" + AD.esc(n) + "</li>"; }).join("");

  /* sensitivity: nine precomputed rows */
  var SC = X.sensitivity, base = SC[0], sel = "s1";
  $("scList").innerHTML = SC.map(function (s) {
    return '<label><input type="radio" name="sc" value="' + s.id + '"' + (s.id === sel ? " checked" : "") + "><span>" + AD.esc(s.name) + '</span><span class="d">' + (s.dnpv > 0 ? "+" : "") + AD.num(s.dnpv, 1) + "</span></label>";
  }).join("");
  var scChart = new Chart($("scChart"), {
    type: "bar", data: { labels: SC.map(function (s) { return s.name; }), datasets: [{ data: SC.map(function (s) { return s.dnpv; }), backgroundColor: [], borderColor: [], borderWidth: [], borderSkipped: false, barPercentage: .7 }] },
    options: { indexAxis: "y", animation: false, layout: { padding: { left: 4, right: 52 } },
      scales: { x: { min: -250, max: 250, title: { display: true, text: "Δ NPV vs reference (USD million)" }, grid: { color: function (c) { return c.tick.value === 0 ? "#536878" : C.grid; }, lineWidth: function (c) { return c.tick.value === 0 ? 1.5 : 1; } } },
                y: { grid: { display: false }, ticks: { font: { size: 11.5 }, callback: function (v, i) { var n = SC[i].name; return n.length > 30 ? n.slice(0, 29) + "…" : n; } } } },
      onClick: function (e, els) { if (els.length) choose(SC[els[0].index].id); },
      onHover: function (e, els) { e.native.target.style.cursor = els.length ? "pointer" : "default"; },
      plugins: { tooltip: { callbacks: { label: function (c) { var s = SC[c.dataIndex]; return "Δ NPV " + (s.dnpv > 0 ? "+" : "") + money(s.dnpv) + " · NPV " + money(s.npv) + " USD m"; } } } } },
    plugins: lbl(function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textBaseline = "middle"; ch.getDatasetMeta(0).data.forEach(function (b, i) { var v = SC[i].dnpv; ctx.textAlign = v < 0 ? "right" : "left"; ctx.fillText(i === 0 ? "reference" : (v > 0 ? "+" : "") + AD.num(v, 1), v < 0 ? b.x - 5 : b.x + 5, b.y); }); ctx.restore(); })
  });
  function factor(f) { return f === 1 ? "—" : (f > 1 ? "+" : "−") + AD.num(Math.abs(f - 1) * 100, 1) + "%"; }
  function choose(id) {
    sel = id;
    var s = SC.filter(function (x) { return x.id === id; })[0];
    document.querySelectorAll('#scList input').forEach(function (i) { i.checked = i.value === id; });
    var ds = scChart.data.datasets[0];
    ds.backgroundColor = SC.map(function (x) { return x.dnpv < 0 ? C.red : x.dnpv > 0 ? C.teal2 : C.steel; }).map(function (c, i) { return SC[i].id === id || id === "s0" ? c : c + "66"; });
    ds.borderColor = SC.map(function (x) { return x.id === id ? "#082D54" : "rgba(8,45,84,0)"; });
    ds.borderWidth = SC.map(function (x) { return x.id === id ? 2 : 0; });
    scChart.update();
    var rows = [["NPV, 20 years", money(base.npv) + " USD m", money(s.npv) + " USD m"], ["IRR, 20 years", AD.num(base.irr * 100, 2) + " %", AD.num(s.irr * 100, 2) + " %"],
      ["Simple payback (steady-state)", AD.num(base.payback, 2) + " yr", AD.num(s.payback, 2) + " yr"]];
    $("scDetail").innerHTML = '<div class="panel-head"><div><p class="sel-label">Selected scenario</p><h3 style="margin:4px 0 0">' + AD.esc(s.name) + "</h3></div><div>" + AD.chip("model_estimate") + ' <span class="src">' + s.src + "</span></div></div>" +
      '<div class="grid-12"><div class="span-7"><div class="table-wrap"><table class="data"><thead><tr><th scope="col">Result</th><th scope="col" class="num">Reference case</th><th scope="col" class="num">This scenario</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td class="num">' + r[1] + '</td><td class="num"><b>' + r[2] + "</b></td></tr>"; }).join("") +
      '<tr class="total"><th scope="row">Δ NPV vs reference</th><td class="num">0.00</td><td class="num">' + (s.dnpv > 0 ? "+" : "") + money(s.dnpv) + " USD m</td></tr></tbody></table></div></div>" +
      '<div class="span-5"><dl class="kv"><div><dt>QP980 price factor</dt><dd>' + factor(s.f_price) + "</dd></div><div><dt>HRC price factor</dt><dd>" + factor(s.f_hrc) + "</dd></div><div><dt>Fixed capital factor</dt><dd>" + factor(s.f_fc) + "</dd></div><div><dt>Income tax factor</dt><dd>" + (s.f_tax === 1 ? "—" : "0% tax") + "</dd></div></dl>" +
      (s.npv < 0 ? '<p class="note hold" style="margin-top:12px"><strong>NPV below zero</strong> at the 9.812% WACC in this scenario.</p>' : "") + "</div></div>";
  }
  $("scList").addEventListener("change", function (e) { if (e.target.name === "sc") choose(e.target.value); });
  choose(sel);
  $("scMeta").innerHTML = '<div class="legend"><span><i style="background:' + C.teal2 + '"></i>Improves NPV</span><span><i style="background:' + C.red + '"></i>Reduces NPV</span><span><i style="background:#fff;border:2px solid #082D54"></i>Selected</span></div>' +
    AD.chartMeta({ unit: "USD million (Δ NPV, 20 yr)", basis: "Factors applied to the workbook base; precomputed rows only", source: X.sensitivity_src, cls: "model_estimate" });
  $("scTable").innerHTML = AD.table([{ h: "Scenario", k: "name" }, { h: "NPV (USD m)", k: "npv", num: true, d: 2 }, { h: "IRR", f: function (s) { return AD.num(s.irr * 100, 2) + " %"; }, num: true },
    { h: "Payback (yr)", k: "payback", num: true, d: 2 }, { h: "Δ NPV", k: "dnpv", num: true, d: 2 }, srcCol], SC);
  $("scNote").textContent = X.sensitivity_note + " A free slider is not offered: it would need the workbook equations to be replicated and parity-tested first.";

  $("asmTable").innerHTML = AD.table([{ h: "Assumption", k: "label" }, { h: "Value", f: function (o) { return typeof o.v === "number" ? (o.v < 1 && o.unit === "-" ? AD.num(o.v * 100, 1) + " %" : AD.num(o.v, o.v % 1 ? 2 : 0) + " " + (o.unit === "-" ? "" : o.unit)) : AD.esc(o.v); }, num: true }, { h: "Status", f: function (o) { return AD.chip(o.cls); } }, srcCol], X.assumptions);
});
