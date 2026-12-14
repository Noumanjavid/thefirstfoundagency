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

  /* Sticky header shadow */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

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

  /* Card spotlight follows the cursor */
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
    });

    /* Magnetic buttons */
    if (!reduceMotion) {
      document.querySelectorAll(".btn").forEach(function (el) {
        el.addEventListener("pointermove", function (e) {
          var r = el.getBoundingClientRect();
          var x = e.clientX - r.left - r.width / 2;
          var y = e.clientY - r.top - r.height / 2;
          el.style.transform = "translate(" + x * 0.14 + "px," + y * 0.22 + "px)";
        });
        el.addEventListener("pointerleave", function () {
          el.style.transform = "";
        });
      });
    }
  }

  /* GSAP scroll animations */
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    /* Hero entrance */
    var heroBits = document.querySelectorAll("[data-hero]");
    if (heroBits.length) {
      gsap.from(heroBits, {
        y: 34, opacity: 0, duration: 1, ease: "power3.out",
        stagger: 0.12, delay: 0.1, clearProps: "transform"
      });
    }

    /* Scroll reveals, batched with stagger */
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.fromTo(batch,
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.1, overwrite: true, clearProps: "transform" });
      }
    });
    /* Safety: anything already in view on load still animates in */
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && !gsap.isTweening(el)) {
        gsap.fromTo(el, { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", clearProps: "transform" });
      }
    });

    /* Gentle parallax */
    document.querySelectorAll("[data-parallax]").forEach(function (el) {
      var depth = parseFloat(el.getAttribute("data-parallax")) || 30;
      gsap.to(el, {
        y: -depth, ease: "none",
        scrollTrigger: { trigger: el.closest("section") || el, start: "top bottom", end: "bottom top", scrub: 1.2 }
      });
    });

    /* Floating chips bob */
    document.querySelectorAll(".chip-float").forEach(function (chip, i) {
      gsap.to(chip, {
        y: -9, duration: 2.2 + i * 0.45, ease: "sine.inOut",
        yoyo: true, repeat: -1, delay: i * 0.35
      });
    });
  }
})();
