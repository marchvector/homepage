// SPDX-License-Identifier: MPL-2.0
// Fleet app-launcher. A "Launch app" trigger in the nav opens a popover listing
// every March Vector suite app. The app list is single-sourced from
// @marchvector/app-catalog and injected by the server as window.__MV__.apps —
// each entry carries {id, name, tag, url, markSvg}, so this stays dumb (no
// catalog code, no SVG generation in the browser). Vanilla ES2020, no framework.
(function () {
  "use strict";
  var apps = (window.__MV__ && window.__MV__.apps) || [];
  if (!apps.length) return;

  // Build one popover, shared by every trigger (desktop + mobile drawer).
  var pop = document.createElement("div");
  pop.className = "mv-launcher-pop";
  pop.setAttribute("role", "menu");
  pop.hidden = true;
  pop.innerHTML =
    '<div class="mv-launcher-head">March Vector suite</div>' +
    '<div class="mv-launcher-grid">' +
    apps
      .map(function (a) {
        return (
          '<a class="mv-launcher-card" role="menuitem" href="' +
          a.url +
          '">' +
          '<span class="mv-launcher-mark">' +
          (a.markSvg || "") +
          "</span>" +
          '<span class="mv-launcher-text">' +
          '<span class="mv-launcher-name">' +
          esc(a.name) +
          "</span>" +
          '<span class="mv-launcher-tag">' +
          esc(a.tag) +
          "</span>" +
          "</span>" +
          "</a>"
        );
      })
      .join("") +
    "</div>";
  document.body.appendChild(pop);

  var open = false;
  var anchor = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function position() {
    if (!anchor) return;
    var r = anchor.getBoundingClientRect();
    var top = r.bottom + 8;
    // Right-align the popover to the trigger, clamped to the viewport.
    var right = Math.max(12, window.innerWidth - r.right);
    pop.style.top = top + "px";
    pop.style.right = right + "px";
  }

  function setOpen(next, trigger) {
    open = next;
    pop.hidden = !open;
    if (open) {
      anchor = trigger || anchor;
      position();
    }
    document.querySelectorAll("[data-mv-launcher]").forEach(function (b) {
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-mv-launcher]").forEach(function (btn) {
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!open, btn);
    });
  });

  // Close on outside-click, Escape, scroll, and resize.
  document.addEventListener("click", function (e) {
    if (!open) return;
    if (pop.contains(e.target)) return;
    if (e.target.closest && e.target.closest("[data-mv-launcher]")) return;
    setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && open) setOpen(false);
  });
  window.addEventListener("resize", function () {
    if (open) position();
  });
  window.addEventListener("scroll", function () {
    if (open) position();
  }, true);
})();
