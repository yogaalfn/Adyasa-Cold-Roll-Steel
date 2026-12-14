/* Product page tables (design targets only; held properties shown without values). */
document.addEventListener("DOMContentLoaded", function () {
  var P = window.ADYASA_DATA.product, $ = function (id) { return document.getElementById(id); };
  var srcCol = { h: "Source", f: function (r) { return '<span class="mono small">' + r.src + "</span>"; } };
  $("dimTable").innerHTML = AD.table([{ h: "Parameter", k: "param" }, { h: "Design range", f: function (r) { return '<span class="mono">' + AD.esc(r.value) + "</span>"; } }, { h: "Status", f: function (r) { return AD.chip(r.cls); } }], P.dimensions);
  $("chemTable").innerHTML = AD.table([{ h: "Element", k: "element" }, { h: "wt%", f: function (r) { return AD.esc(r.range); }, num: true }, { h: "Role in the Q&amp;P design", k: "role" }, srcCol], P.chemistry);
  $("heldList").innerHTML = P.held.map(function (h) { return "<li><b>" + AD.esc(h.param) + "</b> — " + AD.esc(h.status.replace(/^Held — /, "")) + "</li>"; }).join("");
  $("microText").textContent = P.microstructure;
  $("cmpText").textContent = P.comparison;
  $("stdText").textContent = P.standards;
  $("testTable").innerHTML = AD.table([{ h: "Method", k: "method" }, { h: "Purpose", k: "purpose" }, { h: "Status", f: function (r) { return AD.chip(r.cls); } }], P.tests);
});
