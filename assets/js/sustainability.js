/* Sustainability page: waste inventory, liquid routes (SVG Sankey), emissions, mitigation. */
document.addEventListener("DOMContentLoaded", function () {
  var E = window.ADYASA_DATA.environment, C = AD.C, $ = function (id) { return document.getElementById(id); };
  var srcCol = { h: "Source", f: function (r) { return '<span class="mono small">' + r.src + "</span>"; } };

  $("ctxTable").innerHTML = AD.table([{ h: "Topic", k: "topic" }, { h: "Regional context", k: "context" }, { h: "Design decision and monitoring point", k: "design" }], E.context) +
    '<p class="small muted" style="margin-top:10px">' + AD.chip("regional_context") + " Summarised from ENG · ENVIRONMENT ANALYSIS!A41:F46, which cites BMKG and published regional studies.</p>";

  /* solids */
  var S = E.solids.slice().sort(function (a, b) { return b.t_y - a.t_y; });
  new Chart($("solidChart"), {
    type: "bar", data: { labels: S.map(function (r) { return r.output; }), datasets: [{ data: S.map(function (r) { return r.t_y; }), backgroundColor: S.map(function (r) { return /scrap|scale/i.test(r.output) ? C.teal : C.navy; }), barPercentage: .7 }] },
    options: { indexAxis: "y", layout: { padding: { right: 60 } }, scales: { x: { beginAtZero: true, title: { display: true, text: "t/year" } }, y: { grid: { display: false } } },
      plugins: { tooltip: { callbacks: { label: function (c) { return AD.num(c.parsed.x, 2) + " t/year · " + S[c.dataIndex].src; } } } } },
    plugins: [{ id: "l", afterDatasetsDraw: function (ch) { var ctx = ch.ctx; ctx.save(); ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = "#082D54"; ctx.textBaseline = "middle"; ch.getDatasetMeta(0).data.forEach(function (b, i) { ctx.fillText(AD.num(S[i].t_y, 0), b.x + 6, b.y); }); ctx.restore(); } }]
  });
  $("solidMeta").innerHTML = '<div class="legend"><span><i style="background:' + C.teal + '"></i>Recycled / sold steel and scale</span><span><i style="background:' + C.navy + '"></i>Filter cake for classified handling</span></div>' +
    AD.chartMeta({ unit: "t/year", basis: "Full output, 8,000 h/year; wet cake mass", source: "ENG · ENVIRONMENT ANALYSIS!F7:F11", cls: "model_estimate" });
  $("solidTable").innerHTML = AD.table([{ h: "Source", f: function (r) { return '<span class="mono">' + AD.esc(r.source_tag) + "</span>"; } }, { h: "Output", k: "output" },
    { h: "kg/coil", k: "kg_coil", num: true, d: 2 }, { h: "kg/h", k: "kg_h", num: true, d: 2 }, { h: "t/year", k: "t_y", num: true, d: 2 }, { h: "Handling", k: "handling" }],
    E.solids.concat([Object.assign({ _total: true, source_tag: "Total", output: "Solids and wet cake", handling: "" }, E.solids_total)]));

  /* liquids: SVG sankey, 1 source → 3 destinations */
  var Dd = E.destinations, total = Dd.reduce(function (a, x) { return a + x.kg_h; }, 0);
  var Wd = 900, H = 330, top = 20, gap = 26, x0 = 40, x1 = 250, x2 = 620, nodeW = 16, scale = (H - top * 2 - gap * (Dd.length - 1)) / total;
  var cols = [C.amber, C.indigo, C.teal2];
  var svg = '<svg viewBox="0 0 ' + Wd + " " + H + '" role="img" aria-labelledby="sk-t sk-d" style="min-width:640px"><title id="sk-t">Liquid waste routes</title><desc id="sk-d">' +
    AD.esc("Liquids at point of generation " + AD.num(total, 2) + " kg/h split into: " + Dd.map(function (d) { return d.route + " " + AD.num(d.kg_h, 2) + " kg/h"; }).join("; ")) + "</desc>";
  var srcH = total * scale, sy = (H - srcH) / 2, cy = sy, dy = top;
  svg += '<rect x="' + x0 + '" y="' + sy + '" width="' + nodeW + '" height="' + srcH + '" fill="#082D54" rx="2"/>';
  svg += '<text x="' + (x0) + '" y="' + (sy - 8) + '" font-family="DM Sans, sans-serif" font-size="14" fill="#082D54" font-weight="700">Point of generation</text>';
  svg += '<text x="' + (x0 + nodeW + 8) + '" y="' + (H / 2 + 5) + '" font-family="IBM Plex Mono, monospace" font-size="13" fill="#082D54">' + AD.num(total, 0) + " kg/h</text>";
  Dd.forEach(function (d, i) {
    var h = d.kg_h * scale, a0 = cy, a1 = cy + h, b0 = dy, b1 = dy + h, xa = x0 + nodeW, xb = x2;
    svg += '<path d="M' + xa + " " + a0 + " C" + (xa + xb) / 2 + " " + a0 + " " + (xa + xb) / 2 + " " + b0 + " " + xb + " " + b0 + " L" + xb + " " + b1 + " C" + (xa + xb) / 2 + " " + b1 + " " + (xa + xb) / 2 + " " + a1 + " " + xa + " " + a1 + 'Z" fill="' + cols[i] + '" opacity=".35"><title>' + AD.esc(d.route + ": " + AD.num(d.kg_h, 2) + " kg/h") + "</title></path>";
    svg += '<rect x="' + xb + '" y="' + b0 + '" width="' + nodeW + '" height="' + h + '" fill="' + cols[i] + '" rx="2"/>';
    svg += '<text x="' + (xb + nodeW + 10) + '" y="' + (b0 + h / 2 - 4) + '" font-family="DM Sans, sans-serif" font-size="14" fill="#082D54">' + AD.esc(d.route) + "</text>";
    svg += '<text x="' + (xb + nodeW + 10) + '" y="' + (b0 + h / 2 + 15) + '" font-family="IBM Plex Mono, monospace" font-size="12.5" fill="#3D4E5C">' + AD.num(d.kg_h, 2) + " kg/h · " + AD.num(d.kg_h / total * 100, 1) + "%</text>";
    cy = a1; dy = b1 + gap;
  });
  svg += "</svg>";
  $("sankey").innerHTML = svg;
  $("sankeyMeta").innerHTML = AD.chartMeta({ unit: "kg/h (liquid mass)", basis: "Point of generation, full output; routes not summed with recycle", source: "ENG · ENVIRONMENT ANALYSIS!D27, D48:D50", cls: "conditional_design_route" });
  $("destTable").innerHTML = AD.table([{ h: "Route", k: "route" }, { h: "kg/h", k: "kg_h", num: true, d: 2 }, { h: "Status", f: function (r) { return AD.chip(r.cls); } }, srcCol],
    Dd.concat([{ _total: true, route: "Total", kg_h: total, cls: "model_estimate", src: E.liquids_total.src }]));
  var destName = { vendor: "Licensed vendor*", estate: "Estate WWTP*", hold: "Hold & characterise*" };
  $("liqTable").innerHTML = AD.table([{ h: "Source", f: function (r) { return '<span class="mono">' + AD.esc(r.source_tag) + "</span>"; } }, { h: "Output", k: "output" },
    { h: "kg/h", k: "kg_h", num: true, d: 2 }, { h: "t/year", k: "t_y", num: true, d: 1 }, { h: "Route", f: function (r) { return destName[r.dest]; } }, { h: "Handling", k: "handling" }],
    E.liquids.concat([Object.assign({ _total: true, source_tag: "Total", output: "At point of generation", handling: "" }, E.liquids_total)])) +
    '<p class="small muted" style="margin-top:10px">' + AD.chip("model_estimate") + " Source: ENG · ENVIRONMENT ANALYSIS!A13:G27. * Conditional route pending vendor licence, estate acceptance criteria or characterisation.</p>";

  /* air */
  $("hclBasis").textContent = E.hcl.basis;
  $("s1Basis").textContent = E.scope1.basis;
  var i2 = E.scope2.inputs;
  $("s2Formula").textContent = AD.num(i2.kw, 2) + " kW × " + AD.num(i2.hours, 0) + " h/year × " + i2.factor + " kg CO₂e/kWh ÷ 1,000";
  $("s2Basis").textContent = E.scope2.basis;
  $("gasTable").innerHTML = AD.table([{ h: "Source", f: function (r) { return '<span class="mono">' + AD.esc(r.source_tag) + "</span>"; } }, { h: "Stream", k: "output" },
    { h: "kg/h", k: "kg_h", num: true, d: 0 }, { h: "Route and note", k: "handling" }, srcCol], E.gases) +
    '<p class="small muted" style="margin-top:10px">Gas masses include carrier air or inert gas and are not pollutant emissions.</p>';

  $("mitTable").innerHTML = AD.table([{ h: "Activity", k: "activity" }, { h: "Potential impact", k: "impact" }, { h: "Management / mitigation", k: "mitigation" }, { h: "Monitoring parameters", k: "monitoring" }], E.mitigation) +
    '<p class="small muted" style="margin-top:10px">' + AD.chip("design_proposal") + " Source: ENG · ENVIRONMENT ANALYSIS!A63:F75.</p>";
});
