// SPDX-License-Identifier: MPL-2.0
// Mobile nav drawer toggle. The container query in site.css shows the hamburger
// under 680px; this just opens/closes the drawer and keeps aria in sync.
(function () {
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var drawer = document.getElementById("navDrawer");
  if (!nav || !toggle || !drawer) return;

  function setOpen(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  toggle.addEventListener("click", function () {
    setOpen(!nav.classList.contains("open"));
  });
  // Close on any drawer link tap.
  drawer.addEventListener("click", function (e) {
    if (e.target.tagName === "A") setOpen(false);
  });
})();
