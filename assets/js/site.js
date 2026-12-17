/* PT Adyasa Cold Roll Steel — shared site behaviour and helpers.
   Vanilla JS, no build step. Works over file:// and GitHub Pages. */
(function () {
  "use strict";

  /* ---------------- Navigation ---------------- */
  function initNav() {
    var menuBtn = document.querySelector(".menu-btn");
    var nav = document.getElementById("site-nav");
    var toggles = Array.prototype.slice.call(document.querySelectorAll(".nav-toggle"));

    function closeAll(except) {
      toggles.forEach(function (t) {
        if (t !== except) {
          t.setAttribute("aria-expanded", "false");
          var dd = document.getElementById(t.getAttribute("aria-controls"));
          if (dd) dd.classList.remove("open");
        }
      });
    }
    toggles.forEach(function (t) {
      var dd = document.getElementById(t.getAttribute("aria-controls"));
      t.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = t.getAttribute("aria-expanded") === "true";
        closeAll(t);
        t.setAttribute("aria-expanded", open ? "false" : "true");
        dd.classList.toggle("open", !open);
        if (!open && e.detail === 0) { var first = dd.querySelector("a"); if (first) first.focus(); }
      });
      dd.addEventListener("keydown", function (e) {
        var links = Array.prototype.slice.call(dd.querySelectorAll("a"));
        var i = links.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); links[(i + 1) % links.length].focus(); }
        if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
      });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); closeAll(t); t.setAttribute("aria-expanded", "true"); dd.classList.add("open"); dd.querySelector("a").focus(); }
      });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".nav-item")) closeAll(); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var openT = toggles.filter(function (t) { return t.getAttribute("aria-expanded") === "true"; })[0];
      if (openT) { closeAll(); openT.focus(); return; }
      if (nav && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
    });
    // close dropdown when focus leaves it (desktop)
    document.querySelectorAll(".nav-item").forEach(function (item) {
      item.addEventListener("focusout", function (e) {
        if (!item.contains(e.relatedTarget) && window.matchMedia("(min-width: 1041px)").matches) closeAll();
      });
    });

    function setMenu(open) {
      if (!nav || !menuBtn) return;
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.querySelector(".lbl").textContent = open ? "Close" : "Menu";
      document.body.classList.toggle("menu-open", open);
      if (open) {
        var hb = document.querySelector('.site-header').getBoundingClientRect().bottom;
        nav.style.setProperty('--nav-top', Math.max(0, hb) + 'px');
        // on mobile, expand all groups so every page is one tap away
        toggles.forEach(function (t) { t.setAttribute("aria-expanded", "true"); document.getElementById(t.getAttribute("aria-controls")).classList.add("open"); });
      } else { closeAll(); }
    }
    if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1040 && nav && nav.classList.contains("open")) setMenu(false); });
  }

  /* ---------------- Formatting ---------------- */
  var CLS_LABEL = {
    design_target: "Design target", design_basis: "Design basis", design_assumption: "Design assumption",
    model_estimate: "Model estimate", scenario_assumption: "Scenario assumption", benchmark: "Benchmark",
    derived_design_estimate: "Derived estimate", planned_test_method: "Planned test method",
    conditional_design_route: "Conditional route", design_proposal: "Design proposal",
    regional_context: "Regional context", pending: "Pending decision"
  };
  function num(v, d) {
    if (v === null || v === undefined || v === "") return "–";
    if (typeof v !== "number") return String(v);
    if (d === undefined) d = Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 100 ? 1 : 2;
    var s = v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    return s === "-0" || /^-0\.0*$/.test(s) ? s.slice(1) : s.replace(/^-/, "−");
  }
  function pct(v, d) { return num(v * 100, d === undefined ? 1 : d) + "%"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function chip(cls) { return cls ? '<span class="cls" data-cls="' + esc(cls) + '">' + esc(CLS_LABEL[cls] || cls) + "</span>" : ""; }
  function src(s) { return s ? '<span class="src">' + esc(s) + "</span>" : ""; }
  function get(path) {
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, window.ADYASA_DATA);
  }

  /* Build an HTML table. cols: [{h, k|f, num, d}] */
  function table(cols, rows, opts) {
    opts = opts || {};
    var h = '<div class="table-wrap"><table class="data">' + (opts.caption ? "<caption>" + esc(opts.caption) + "</caption>" : "") + "<thead><tr>";
    cols.forEach(function (c) { h += '<th scope="col"' + (c.num ? ' class="num"' : "") + ">" + c.h + "</th>"; });
    h += "</tr></thead><tbody>";
    rows.forEach(function (r) {
      h += "<tr" + (r._total ? ' class="total"' : "") + (r._id ? ' data-id="' + esc(r._id) + '"' : "") + ">";
      cols.forEach(function (c, i) {
        var v = c.f ? c.f(r) : r[c.k];
        if (c.num && typeof v === "number") v = num(v, c.d);
        var tag = i === 0 ? "th scope=\"row\"" : "td";
        h += "<" + tag + (c.num ? ' class="num"' : "") + ">" + (v === undefined || v === null ? "–" : v) + "</" + tag.split(" ")[0] + ">";
      });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }

  /* Chart footer: unit · basis · source · status (Blueprint p.11) */
  function chartMeta(o) {
    return '<dl class="chart-meta"><div><dt>Unit</dt><dd>' + esc(o.unit) + "</dd></div><div><dt>Basis</dt><dd>" + esc(o.basis) +
      "</dd></div><div><dt>Source</dt><dd class=\"mono\">" + esc(o.source) + "</dd></div><div><dt>Data status</dt><dd>" + chip(o.cls) + "</dd></div></dl>";
  }

  /* ---------------- Chart.js defaults ---------------- */
  var C = {
    navy: "#082D54", steel: "#7C93A6", steelLight: "#C5D0D9", teal: "#006B70", teal2: "#008C84",
    red: "#B81925", amber: "#C47A10", indigo: "#4A62C0", grid: "rgba(83,104,120,.14)", ink: "#3D4E5C"
  };
  function chartDefaults() {
    if (!window.Chart) return;
    var d = Chart.defaults;
    d.font.family = '"DM Sans", system-ui, sans-serif';
    d.font.size = 13;
    d.color = C.ink;
    d.animation = false; // static rendering: predictable for exhibition screens and print
    d.plugins.legend.display = false;
    d.plugins.tooltip.backgroundColor = "#082D54";
    d.plugins.tooltip.titleFont = { family: '"DM Sans", system-ui', weight: "500", size: 13 };
    d.plugins.tooltip.bodyFont = { family: '"IBM Plex Mono", monospace', size: 12 };
    d.plugins.tooltip.padding = 10;
    d.plugins.tooltip.cornerRadius = 4;
    d.maintainAspectRatio = false;
    d.scale.grid.color = C.grid;
    d.scale.border = { display: false };
    d.elements.bar.borderRadius = 4;
    d.elements.line.borderWidth = 2;
    d.elements.point.radius = 3;
    d.elements.point.hoverRadius = 6;
  }

  /* Simple accessible tabs */
  function tabs(root, onChange) {
    var btns = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(b, focus) {
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (focus) b.focus();
      if (onChange) onChange(b);
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { select(b); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); select(btns[(i + 1) % btns.length], true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select(btns[(i - 1 + btns.length) % btns.length], true); }
        if (e.key === "Home") { e.preventDefault(); select(btns[0], true); }
        if (e.key === "End") { e.preventDefault(); select(btns[btns.length - 1], true); }
      });
    });
    return { select: select, buttons: btns };
  }


  /* ---------------- Visual polish (Dec 2026) ---------------- */
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initChrome() {
    var header = document.querySelector(".site-header");
    var bar = null;
    if (header) {
      bar = document.createElement("div");
      bar.className = "scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      header.appendChild(bar);
    }
    var top = document.createElement("a");
    top.href = "#main";
    top.className = "to-top";
    top.setAttribute("aria-label", "Back to top");
    top.innerHTML = '<span aria-hidden="true">↑</span>';
    top.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" }); });
    document.body.appendChild(top);
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (bar) bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
      top.classList.toggle("show", y > 700);
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initReveal() {
    if (REDUCED || !("IntersectionObserver" in window)) return;
    var sel = ".section .section-head, .section .two-col > *, .section .grid-12 > *, .section .rows, .section .stats, .section .vplayer, .section .map-card, .section .pfd-viewer, .section .dash, .cta-band .cta-copy, .cta-band .cta-card, .section-tight .feature-link";
    var els = Array.prototype.slice.call(document.querySelectorAll(sel));
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < vh * 0.92) return; // already on screen: never hide
      el.classList.add("rv");
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 3) * 80 + "ms";
      io.observe(el);
    });
    // safety net: never leave content hidden
    setTimeout(function () { els.forEach(function (el) { el.classList.add("in"); }); }, 6000);
  }

  function initCountUp() {
    if (REDUCED || !("IntersectionObserver" in window)) return;
    var vals = Array.prototype.slice.call(document.querySelectorAll(".kpi-val, .stat .v"));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var node = en.target.firstChild;
        if (!node || node.nodeType !== 3) return;
        var orig = node.nodeValue;
        var m = orig.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
        if (!m) return;
        var target = parseFloat(m[2].replace(/,/g, ""));
        if (!isFinite(target) || target < 10) return;
        var dec = (m[2].split(".")[1] || "").length;
        var t0 = null, dur = 1100;
        function step(ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          node.nodeValue = p < 1 ? m[1] + (target * e).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3] : orig;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    vals.forEach(function (v) { io.observe(v); });
  }

  /* Video player with chapter buttons */
  function initVideos() {
    Array.prototype.slice.call(document.querySelectorAll("[data-vplayer]")).forEach(function (root) {
      var v = root.querySelector("video");
      var chaps = Array.prototype.slice.call(root.querySelectorAll(".vchap"));
      if (!v) return;
      var starts = chaps.map(function (b) { return parseFloat(b.getAttribute("data-t")) || 0; });
      function seek(t) {
        try { v.currentTime = t; } catch (e) {}
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }
      chaps.forEach(function (b, i) { b.addEventListener("click", function () { userPaused = false; seek(starts[i]); }); });
      function mark() {
        var t = v.currentTime, dur = v.duration || 55, cur = -1;
        starts.forEach(function (s, i) { if (t >= s) cur = i; });
        chaps.forEach(function (b, i) {
          var on = i === cur;
          if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
          var end = i + 1 < starts.length ? starts[i + 1] : dur;
          var p = on ? Math.max(0, Math.min(1, (t - starts[i]) / (end - starts[i]))) : (i < cur ? 1 : 0);
          b.style.setProperty("--p", p.toFixed(3));
        });
        root.classList.toggle("is-playing", !v.paused);
      }
      v.addEventListener("timeupdate", mark);
      v.addEventListener("play", mark);
      v.addEventListener("pause", mark);
      // Autoplay (muted) only while on screen, and never against the visitor's choice
      var userPaused = false, autoPausing = false;
      v.addEventListener("pause", function () { if (!autoPausing) userPaused = true; autoPausing = false; });
      v.addEventListener("play", function () { userPaused = false; });
      if (root.hasAttribute("data-autoplay") && !REDUCED && "IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting && en.intersectionRatio >= 0.5) {
              if (v.paused && !userPaused) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
            } else if (!v.paused) { autoPausing = true; v.pause(); }
          });
        }, { threshold: [0, 0.5] }).observe(v);
      }
    });
  }

  window.AD = { num: num, pct: pct, esc: esc, chip: chip, src: src, get: get, table: table, chartMeta: chartMeta, C: C, tabs: tabs, CLS_LABEL: CLS_LABEL };

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    chartDefaults();
    initChrome();
    initVideos();
    initReveal();
    initCountUp();
    var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
  });
})();
