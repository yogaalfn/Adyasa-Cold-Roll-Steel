/* Virtual Plant: functional 2D tour driven by data/tour-stops.js (same manifest the 3D viewer will use). */
document.addEventListener("DOMContentLoaded", function () {
  var T = window.ADYASA_TOUR.stops, EQ = window.ADYASA_EQUIPMENT.equipment, P = window.ADYASA_PROCESS;
  var svg = document.getElementById("tourSvg"), stage = document.getElementById("tourStage"), cap = document.getElementById("tCaption");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = 0, timer = null, NS = "http://www.w3.org/2000/svg";
  var stageName = {}; P.forEach(function (s) { stageName[s.id] = s.full; });
  var areaLabel = { hrc: "Receiving", cpl: "CPL", ctcm: "CTCM", ecl: "ECL", qp: "Q&P", fin: "Finishing", dispatch: "Dispatch" };

  // serpentine layout: 5 stops on top row (left→right), 5 on bottom row (right→left)
  var pts = T.map(function (s, i) { return i < 5 ? { x: 110 + i * 195, y: 110 } : { x: 890 - (i - 5) * 195, y: 270 }; });
  var d = "M" + pts.map(function (p) { return p.x + " " + p.y; }).join(" L");
  d = "M" + pts[0].x + " " + pts[0].y + " L" + pts[4].x + " " + pts[4].y + " C" + (pts[4].x + 80) + " " + pts[4].y + " " + (pts[5].x + 80) + " " + pts[5].y + " " + pts[5].x + " " + pts[5].y + " L" + pts[9].x + " " + pts[9].y;
  var html = '<rect width="1000" height="380" fill="#F6F8FA"/>' +
    '<path d="' + d + '" fill="none" stroke="#C5D0D9" stroke-width="14" stroke-linecap="round"/>' +
    '<path id="tDone" d="' + d + '" fill="none" stroke="#006B70" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 9999"/>';
  T.forEach(function (s, i) {
    var p = pts[i], lab = i < 5 ? p.y - 44 : p.y + 58;
    html += '<g class="tour-stop" data-i="' + i + '" tabindex="-1" role="button" aria-label="Stop ' + (i + 1) + ": " + AD.esc(s.caption) + '">' +
      '<circle class="ring" cx="' + p.x + '" cy="' + p.y + '" r="26" fill="#fff" stroke="#9FB0BE" stroke-width="2"/>' +
      '<circle class="dot" cx="' + p.x + '" cy="' + p.y + '" r="19" fill="#082D54"/>' +
      '<text x="' + p.x + '" y="' + (p.y + 5) + '" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" fill="#fff" pointer-events="none">' + (i + 1) + "</text>" +
      '<text x="' + p.x + '" y="' + lab + '" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="14" font-weight="700" fill="#082D54" pointer-events="none">' + AD.esc(areaLabel[s.area] || s.area) + "</text>" +
      '<text x="' + p.x + '" y="' + (lab + 18) + '" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" fill="#536878" pointer-events="none">' + AD.esc(s.tag) + "</text></g>";
  });
  html += '<g id="tCoil" style="transition:transform .7s ease"><circle r="11" fill="#B81925"/><circle r="4" fill="#fff"/></g>';
  svg.innerHTML = html;
  var done = document.getElementById("tDone"), coil = document.getElementById("tCoil");
  var len = done.getTotalLength();
  // cumulative path length at each stop (sample the path)
  var stopLen = pts.map(function (p) { var best = 0, bd = 1e9; for (var l = 0; l <= len; l += 4) { var q = done.getPointAtLength(l); var dd = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (dd < bd) { bd = dd; best = l; } } return best; });
  if (reduce) coil.style.transition = "none";

  function show(i, focusStage) {
    cur = (i + T.length) % T.length;
    var s = T[cur], p = pts[cur], e = EQ.filter(function (x) { return x.id === s.equipment_id; })[0];
    var oy = cur < 5 ? 42 : -42;
    coil.setAttribute("transform", "translate(" + p.x + " " + (p.y + oy) + ")");
    coil.style.transform = "translate(" + p.x + "px," + (p.y + oy) + "px)";
    done.setAttribute("stroke-dasharray", stopLen[cur] + " 9999");
    svg.querySelectorAll(".tour-stop").forEach(function (g, k) {
      g.querySelector(".dot").setAttribute("fill", k === cur ? "#006B70" : k < cur ? "#536878" : "#082D54");
      g.querySelector(".ring").setAttribute("stroke", k === cur ? "#006B70" : "#9FB0BE");
      g.setAttribute("aria-current", k === cur ? "step" : "false");
    });
    document.getElementById("tProg").textContent = "Stop " + (cur + 1) + " of " + T.length;
    var link = s.stage_link.replace("../pages/", "../pages/");
    cap.innerHTML = '<p class="sel-label">Stop ' + (cur + 1) + " · " + AD.esc(areaLabel[s.area] || s.area) + "</p><h3 style=\"margin-top:6px\">" + AD.esc(s.caption) + "</h3>" +
      (e ? '<dl class="kv" style="margin-top:14px"><div><dt>Equipment</dt><dd style="white-space:normal">' + AD.esc(e.tag) + " · " + AD.esc(e.name) + "</dd></div><div><dt>Function</dt><dd style=\"white-space:normal;font-family:var(--font);font-weight:400\">" + AD.esc(e.function) + "</dd></div><div><dt>Equipment ID</dt><dd class=\"small\">" + AD.esc(e.id) + "</dd></div></dl>" : "") +
      '<p style="margin-top:16px"><a class="btn btn-secondary" href="' + link + '">Open process description →</a></p>';
    if (focusStage) stage.focus();
  }
  function play(on) {
    clearInterval(timer); timer = null;
    var b = document.getElementById("tPlay");
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.textContent = on ? "❚❚ Pause" : "▶ Play";
    if (on) timer = setInterval(function () { if (cur === T.length - 1) { play(false); return; } show(cur + 1); }, 5000);
  }
  document.getElementById("tPrev").addEventListener("click", function () { play(false); show(cur - 1); });
  document.getElementById("tNext").addEventListener("click", function () { play(false); show(cur + 1); });
  document.getElementById("tPlay").addEventListener("click", function () { var on = !timer; if (on && cur === T.length - 1) show(0); play(on); });
  svg.addEventListener("click", function (e) { var g = e.target.closest(".tour-stop"); if (g) { play(false); show(+g.dataset.i); } });
  stage.addEventListener("keydown", function (e) {
    if (e.target.tagName === "BUTTON") return;
    if (e.key === "ArrowRight") { e.preventDefault(); play(false); show(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); play(false); show(cur - 1); }
    if (e.key === "Home") { e.preventDefault(); show(0); }
    if (e.key === "End") { e.preventDefault(); show(T.length - 1); }
  });
  var fb = document.getElementById("tFull");
  if (!stage.requestFullscreen) { fb.hidden = true; }
  fb.addEventListener("click", function () { if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen().catch(function () {}); });
  document.addEventListener("fullscreenchange", function () { fb.textContent = document.fullscreenElement ? "Exit fullscreen" : "⛶ Fullscreen"; if (!document.fullscreenElement) play(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) play(false); });
  show(0);

  // WebGL capability check (informational only; no 3D library is loaded in this phase)
  var ok = false;
  try { var c = document.createElement("canvas"); ok = !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (err) { ok = false; }
  document.getElementById("webglCheck").textContent = ok ? "WebGL available on this device" : "WebGL not available — 2D tour remains the fallback";

  document.getElementById("stopTable").innerHTML = AD.table([{ h: "#", k: "order" }, { h: "Stop ID", f: function (s) { return '<span class="mono small">' + s.id + "</span>"; } },
    { h: "Equipment ID", f: function (s) { return '<span class="mono small">' + s.equipment_id + "</span>"; } }, { h: "Tag", f: function (s) { return '<span class="mono">' + s.tag + "</span>"; } },
    { h: "Model node", f: function (s) { return s.node_name || '<span class="cls" data-cls="pending">pending</span>'; } }, { h: "Camera", f: function (s) { return s.camera_position ? JSON.stringify(s.camera_position) : '<span class="cls" data-cls="pending">pending</span>'; } },
    { h: "Caption", k: "caption" }], T);
});
