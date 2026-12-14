/* First Found Agency — shared behaviour.
   Content is visible without JS; animation states are set here only. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Dark mode toggle (initial theme set by inline head script) */
  var themeToggle = document.querySelector(".theme-toggle");
  function syncToggle() {
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed",
        document.documentElement.getAttribute("data-theme") === "dark" ? "true" : "false");
    }
  }
  syncToggle();
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("ffa-theme", next); } catch (e) {}
      syncToggle();
    });
  }
  /* Follow system changes only while the user has no saved preference */
  var schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  if (schemeQuery.addEventListener) {
    schemeQuery.addEventListener("change", function (e) {
      var saved = null;
      try { saved = localStorage.getItem("ffa-theme"); } catch (err) {}
      if (saved !== "dark" && saved !== "light") {
        document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
        syncToggle();
      }
    });
  }

  /* Sticky header shadow (rAF-throttled) */
  var header = document.querySelector(".site-header");
  var headerTicking = false;
  function syncHeader() {
    headerTicking = false;
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", function () {
    if (!headerTicking) {
      headerTicking = true;
      window.requestAnimationFrame(syncHeader);
    }
  }, { passive: true });
  syncHeader();

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var mobileNav = document.querySelector(".mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Services dropdown (click support for touch laptops) */
  var drop = document.querySelector(".nav-drop");
  if (drop) {
    var btn = drop.querySelector("button");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = drop.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function () {
      drop.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  }

  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var button = item.querySelector(".faq-btn");
    var panel = item.querySelector(".faq-a");
    if (!button || !panel) return;
    button.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      item.closest(".faq-list").querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector(".faq-a").style.maxHeight = "0px";
        other.querySelector(".faq-btn").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        panel.style.maxHeight = panel.scrollHeight + "px";
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Pointer effects: fine pointers only, geometry cached on enter,
     updates batched through requestAnimationFrame (transform/vars only). */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(function (card) {
      var rect = null, ticking = false, lastX = 0, lastY = 0;
      card.addEventListener("pointerenter", function () {
        rect = card.getBoundingClientRect();
      }, { passive: true });
      card.addEventListener("pointermove", function (e) {
        if (!rect) rect = card.getBoundingClientRect();
        lastX = e.clientX; lastY = e.clientY;
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(function () {
            ticking = false;
            card.style.setProperty("--mx", ((lastX - rect.left) / rect.width) * 100 + "%");
            card.style.setProperty("--my", ((lastY - rect.top) / rect.height) * 100 + "%");
          });
        }
      }, { passive: true });
      card.addEventListener("pointerleave", function () { rect = null; }, { passive: true });
    });

    /* Magnetic buttons */
    document.querySelectorAll(".btn").forEach(function (el) {
      var rect = null, ticking = false, lastX = 0, lastY = 0;
      el.addEventListener("pointerenter", function () {
        rect = el.getBoundingClientRect();
      }, { passive: true });
      el.addEventListener("pointermove", function (e) {
        if (!rect) rect = el.getBoundingClientRect();
        lastX = e.clientX; lastY = e.clientY;
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(function () {
            ticking = false;
            var x = lastX - rect.left - rect.width / 2;
            var y = lastY - rect.top - rect.height / 2;
            el.style.transform = "translate3d(" + x * 0.14 + "px," + y * 0.22 + "px,0)";
          });
        }
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        rect = null;
        el.style.transform = "";
      }, { passive: true });
    });
  }

  /* Scroll reveals + hero entrance (vanilla replacement for GSAP).
     Initial hidden state is applied by JS only, so content is
     visible if this script never runs. */
  var heroBits = document.querySelectorAll("[data-hero]");
  var revealBits = document.querySelectorAll("[data-reveal]");
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal-ready");
    heroBits.forEach(function (el, i) {
      el.style.setProperty("--reveal-delay", (0.1 + i * 0.12) + "s");
    });
    function finishReveal(el, delaySeconds) {
      window.setTimeout(function () {
        el.classList.add("reveal-done");
        el.style.removeProperty("--reveal-delay");
      }, (delaySeconds + 0.9) * 1000);
    }
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        heroBits.forEach(function (el, i) {
          el.classList.add("is-visible");
          finishReveal(el, 0.1 + i * 0.12);
        });
      });
    });
    var revealObserver = new IntersectionObserver(function (entries) {
      var entering = entries.filter(function (entry) { return entry.isIntersecting; });
      entering.forEach(function (entry, i) {
        var delay = Math.min(i, 6) * 0.09;
        entry.target.style.setProperty("--reveal-delay", delay + "s");
        entry.target.classList.add("is-visible");
        finishReveal(entry.target, delay);
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
    revealBits.forEach(function (el) { revealObserver.observe(el); });
  }

  /* Gentle parallax (transform-only, rAF-throttled, cached geometry) */
  var parallaxBits = document.querySelectorAll("[data-parallax]");
  if (!reduceMotion && parallaxBits.length) {
    var layers = [];
    parallaxBits.forEach(function (el) {
      layers.push({
        el: el,
        depth: parseFloat(el.getAttribute("data-parallax")) || 30,
        section: el.closest("section") || el,
        top: 0, height: 1
      });
    });
    function measureParallax() {
      var scrollY = window.scrollY;
      layers.forEach(function (layer) {
        var r = layer.section.getBoundingClientRect();
        layer.top = r.top + scrollY;
        layer.height = r.height || 1;
      });
    }
    var parallaxTicking = false;
    function updateParallax() {
      parallaxTicking = false;
      var viewportH = window.innerHeight;
      var scrollY = window.scrollY;
      layers.forEach(function (layer) {
        var progress = (scrollY + viewportH - layer.top) / (viewportH + layer.height);
        if (progress < 0 || progress > 1) return;
        var y = -layer.depth * progress;
        layer.el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
      });
    }
    function queueParallax() {
      if (!parallaxTicking) {
        parallaxTicking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }
    measureParallax();
    updateParallax();
    window.addEventListener("scroll", queueParallax, { passive: true });
    window.addEventListener("resize", function () {
      measureParallax();
      queueParallax();
    }, { passive: true });
    window.addEventListener("load", function () {
      measureParallax();
      queueParallax();
    });
  }

  /* Pause continuous CSS animations when off-screen or tab hidden */
  var animatedZones = document.querySelectorAll(".marquee-band, .mappack-wrap");
  if ("IntersectionObserver" in window && animatedZones.length) {
    var zoneObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle("anim-paused", !entry.isIntersecting);
      });
    }, { rootMargin: "80px 0px" });
    animatedZones.forEach(function (zone) { zoneObserver.observe(zone); });
  }
  document.addEventListener("visibilitychange", function () {
    document.documentElement.classList.toggle("tab-hidden", document.hidden);
  });

  /* Sticky Facebook + WhatsApp CTA dismiss (per session) */
  var stickyCta = document.querySelector(".sticky-cta");
  if (stickyCta) {
    var stickyDismissed = false;
    try {
      stickyDismissed = sessionStorage.getItem("ffa-sticky-cta-dismissed") === "1";
    } catch (e) {}
    if (stickyDismissed) {
      document.documentElement.classList.add("sticky-cta-dismissed");
    }
    var stickyClose = stickyCta.querySelector(".sticky-cta-close");
    if (stickyClose) {
      stickyClose.addEventListener("click", function () {
        document.documentElement.classList.add("sticky-cta-dismissed");
        try { sessionStorage.setItem("ffa-sticky-cta-dismissed", "1"); } catch (e) {}
      });
    }
  }
})();
