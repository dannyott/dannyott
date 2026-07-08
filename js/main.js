/* ============================================================
   DANIEL OTT — PORTFOLIO
   Theme toggle · scroll reveals · image lightbox
   No dependencies.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Theme toggle ----------
     Follows system preference until the user explicitly picks a
     theme; the choice is remembered in localStorage. */
  var root = document.documentElement;

  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      root.setAttribute("data-theme", saved);
    }
  } catch (e) { /* storage unavailable (private mode) — fall back to system */ }

  function currentTheme() {
    var explicit = root.getAttribute("data-theme");
    if (explicit) return explicit;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-theme-toggle]");
    if (!btn) return;
    var next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (err) { /* ignore */ }
  });

  /* ---------- Scroll reveals ----------
     Elements with .reveal fade in as they enter the viewport.
     CSS only animates when prefers-reduced-motion allows it. */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Lightbox ----------
     Any <img> inside an element with .zoomable opens full-screen.
     Esc, click, or the close button dismisses it. */
  var lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Enlarged figure");
  lightbox.innerHTML =
    '<button class="lightbox-close" type="button" aria-label="Close enlarged figure">&times;</button>' +
    '<img alt="">';
  document.body.appendChild(lightbox);

  var lightboxImg = lightbox.querySelector("img");
  var lastFocus = null;

  function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    lastFocus = document.activeElement;
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightboxImg.src = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var zoomTarget = e.target.closest(".zoomable");
    if (zoomTarget) {
      var img = zoomTarget.tagName === "IMG" ? zoomTarget : zoomTarget.querySelector("img");
      if (img && img.src) {
        e.preventDefault();
        openLightbox(img.currentSrc || img.src, img.alt);
      }
      return;
    }
    if (e.target.closest(".lightbox-close") || e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });

  /* ---------- Video behavior ----------
     [data-hover-play]  → plays while the containing card is hovered or
                          keyboard-focused, pauses on leave. Touch devices
                          just see the poster frame.
     [data-autoplay]    → autoplaying loops are stopped for users who
                          prefer reduced motion. */
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function applyMotionPreference() {
    document.querySelectorAll("video[data-autoplay]").forEach(function (v) {
      if (reducedMotion.matches) { v.pause(); }
      else { v.play().catch(function () {}); }
    });
  }
  applyMotionPreference();
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", applyMotionPreference);
  }

  document.querySelectorAll("video[data-hover-play]").forEach(function (v) {
    var card = v.closest(".card") || v;
    function start() {
      if (reducedMotion.matches) return;
      v.play().catch(function () {});
    }
    function stop() { v.pause(); }
    card.addEventListener("mouseenter", start);
    card.addEventListener("mouseleave", stop);
    card.addEventListener("focusin", start);
    card.addEventListener("focusout", stop);
  });
})();
