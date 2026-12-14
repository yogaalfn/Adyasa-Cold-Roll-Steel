/* Plant Design: conceptual zoning diagram with keyboard-operable areas. */
document.addEventListener("DOMContentLoaded", function () {
  var EQ = window.ADYASA_EQUIPMENT, P = window.ADYASA_PROCESS, panel = document.getElementById("zonePanel");
  var extra = {
    utilities: { name: "Utilities", text: "Steam, cooling water, protective gases, compressed air and power for the five lines. Boilers and cooling towers sit close to the CPL/ECL and Q&P users they serve." },
    hrc: { text: "Receives imported coils from the port side and stores them before the pickling line." },
    dispatch: { text: "Stores oiled QP980 coils and loads trucks for road delivery or the JIIPE port." },
    waste: { name: "Waste & chemical storage", text: "Segregated tanks for spent acid, alkali, electrolyte, emulsion and oil; bins for scale and edge-trim scrap. Separate truck loading keeps waste traffic apart from coil traffic.", link: "sustainability.html#liquids", linkText: "Trace the waste streams" },
    admin: { name: "Administration, laboratory & gate", text: "Offices, control room, security gate and a QA laboratory for the planned XRD, EBSD/FE-SEM and tensile tests.", link: "product.html#spec", linkText: "See the validation plan" }
  };
  var zones = Array.prototype.slice.call(document.querySelectorAll("#zoneSvg .zone"));
  function show(z) {
    zones.forEach(function (g) { g.setAttribute("aria-pressed", g === z ? "true" : "false"); });
    var id = z.dataset.zone, area = EQ.areas.filter(function (a) { return a.id === id; })[0] || {}, x = extra[id] || {};
    var stage = area.stage ? P.filter(function (s) { return s.id === area.stage; })[0] : null;
    var items = EQ.equipment.filter(function (e) { return e.area === id; });
    var h = '<p class="sel-label">Selected area</p><div class="sel-name">' + AD.esc(x.name || area.name) + "</div>";
    h += "<p>" + AD.esc(x.text || (stage ? stage.summary : "")) + "</p>";
    if (items.length) h += '<dl><dt>Equipment (' + items.length + ')</dt><dd><ul class="eq-list" style="grid-template-columns:1fr">' + items.map(function (e) { return "<li><b>" + AD.esc(e.tag) + "</b>" + AD.esc(e.name) + "</li>"; }).join("") + "</ul></dd></dl>";
    if (stage) h += '<p style="margin-top:14px"><a class="btn btn-secondary" href="process.html#' + stage.id + '">Open process stage →</a></p>';
    if (x.link) h += '<p style="margin-top:14px"><a class="btn btn-secondary" href="' + x.link + '">' + x.linkText + " →</a></p>";
    panel.innerHTML = h;
  }
  zones.forEach(function (z) {
    z.addEventListener("click", function () { show(z); });
    z.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(z); } });
  });
});
