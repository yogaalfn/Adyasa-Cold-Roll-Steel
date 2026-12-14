/* Home: process route links */
document.addEventListener("DOMContentLoaded", function () {
  var ol = document.getElementById("home-flow");
  if (!ol || !window.ADYASA_PROCESS) return;
  ol.innerHTML = window.ADYASA_PROCESS.map(function (s, i, a) {
    var end = i === 0 || i === a.length - 1 ? " endcap" : "";
    return '<li><a class="flow-btn' + end + '" href="pages/process.html#' + s.id + '"><span class="code">' + AD.esc(s.code) +
      '</span><span class="nm">' + AD.esc(s.name) + "</span></a></li>";
  }).join("");
});
