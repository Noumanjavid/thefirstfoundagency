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

  /* Header dropdowns: Services + Locations (hover, click, keyboard) */
  var drops = document.querySelectorAll(".nav-drop");
  function closeDrops(except) {
    drops.forEach(function (drop) {
      if (drop !== except) {
        drop.classList.remove("open");
        drop.querySelector("button").setAttribute("aria-expanded", "false");
      }
    });
  }
  drops.forEach(function (drop) {
    var btn = drop.querySelector("button");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      drop.classList.remove("closed");
      var open = drop.classList.toggle("open");
      closeDrops(open ? drop : null);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drop.addEventListener("focusin", function () {
      if (drop.classList.contains("closed")) return;
      closeDrops(drop);
      btn.setAttribute("aria-expanded", "true");
    });
    drop.addEventListener("focusout", function (e) {
      if (!drop.contains(e.relatedTarget)) {
        drop.classList.remove("open", "closed");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    drop.addEventListener("mouseleave", function () { drop.classList.remove("closed"); });
    drop.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        drop.classList.remove("open");
        drop.classList.add("closed");
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });
  });
  document.addEventListener("click", function () { closeDrops(null); });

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


  /* Analytics-ready events: harmless until GA4/GTM is installed.
     Pushes to window.dataLayer for form, WhatsApp, and audit CTA actions. */
  window.dataLayer = window.dataLayer || [];
  function trackEvent(eventName, details) {
    var payload = { event: eventName, page_path: window.location.pathname };
    if (details) {
      Object.keys(details).forEach(function (key) { payload[key] = details[key]; });
    }
    window.dataLayer.push(payload);
  }
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest("a") : null;
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (href.indexOf("https://wa.me/13433085940") === 0) {
      trackEvent("whatsapp_click", { link_text: (link.textContent || "").trim().slice(0, 80) });
    }
    if (link.hasAttribute("data-audit-cta") || href.indexOf("#free-audit") !== -1) {
      trackEvent("audit_cta_click", { link_text: (link.textContent || "").trim().slice(0, 80) });
    }
  });

  /* Hide the sticky mobile audit button while a form is on screen */
  var auditForms = document.querySelectorAll("[data-audit-form]");
  if ("IntersectionObserver" in window && auditForms.length) {
    var visibleForms = 0;
    var formObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.dataset.inView = entry.isIntersecting ? "1" : "";
      });
      visibleForms = document.querySelectorAll("[data-audit-form][data-in-view='1']").length;
      document.body.classList.toggle("audit-form-visible", visibleForms > 0);
    }, { rootMargin: "0px", threshold: 0.01 });
    auditForms.forEach(function (form) { formObserver.observe(form); });
  }

  /* Free audit form: validation, honeypot + time-trap, Web3Forms submit.
     JS sends JSON (Web3Forms AJAX pattern) and drops the hidden redirect
     field, which is only for no-JS submits; a redirect in a fetch causes
     a cross-origin redirect/CORS error even when the email delivers. */
  auditForms.forEach(function (form) {
    var startedAt = Date.now();
    var startedField = form.querySelector("[name='form_started_at']");
    var pageField = form.querySelector("[name='page_url']");
    var status = form.querySelector(".form-status");
    var submit = form.querySelector(".audit-submit");
    if (startedField) startedField.value = String(startedAt);
    if (pageField) pageField.value = window.location.href;

    function field(name) { return form.querySelector("[name='" + name + "']"); }
    function setError(input, message) {
      var error = document.getElementById(input.id + "-error");
      if (message) {
        input.setAttribute("aria-invalid", "true");
        if (error) { error.textContent = message; error.hidden = false; }
      } else {
        input.removeAttribute("aria-invalid");
        if (error) { error.textContent = ""; error.hidden = true; }
      }
      return !message;
    }
    function showStatus(type, html) {
      if (!status) return;
      status.className = "form-status form-status-" + type;
      status.innerHTML = html;
      status.hidden = false;
    }
    function hideStatus() { if (status) { status.hidden = true; status.innerHTML = ""; } }
    function validWebsite(value) {
      if (!value) return true;
      if (/\s/.test(value)) return false;
      try {
        var url = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value);
        return url.hostname.indexOf(".") !== -1;
      } catch (e) { return false; }
    }
    function validContact(value) {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return true;
      var digits = value.replace(/\D/g, "");
      return /^[+()\-.\s\d]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
    }
    function validate() {
      var checks = [
        [field("name"), function (v) { return v.trim().length >= 2 || "Please enter your name."; }],
        [field("business_name"), function (v) { return v.trim().length >= 2 || "Please enter your business name."; }],
        [field("city"), function (v) { return v.trim().length >= 2 || "Please enter your city."; }],
        [field("website"), function (v) { return validWebsite(v.trim()) || "Please enter a valid website, or leave this blank."; }],
        [field("email_or_whatsapp"), function (v) { return validContact(v.trim()) || "Please enter a valid email address or WhatsApp number."; }]
      ];
      var firstInvalid = null;
      checks.forEach(function (pair) {
        var result = pair[1](pair[0].value);
        var ok = setError(pair[0], result === true ? "" : result);
        if (!ok && !firstInvalid) firstInvalid = pair[0];
      });
      return firstInvalid;
    }
    form.querySelectorAll("input").forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") setError(input, "");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      hideStatus();
      var firstInvalid = validate();
      if (firstInvalid) {
        showStatus("error", "Please fix the highlighted fields and try again.");
        firstInvalid.focus();
        return;
      }
      var honeypot = field("botcheck");
      if (honeypot && honeypot.checked) {
        showStatus("error", "We could not send that request. Please message us on <a href='https://wa.me/13433085940' target='_blank' rel='noopener'>WhatsApp</a> or email <a href='mailto:thefirstfoundagency@gmail.com'>thefirstfoundagency@gmail.com</a>.");
        status.focus();
        return;
      }
      if (Date.now() - startedAt < 2000) {
        showStatus("error", "That was very fast — please wait a moment and press the button again.");
        status.focus();
        return;
      }
      var accessKey = (field("access_key") || {}).value || "";
      var fallback = "We could not send the form just now. Please message us on <a href='https://wa.me/13433085940' target='_blank' rel='noopener'>WhatsApp</a> or email <a href='mailto:thefirstfoundagency@gmail.com'>thefirstfoundagency@gmail.com</a> and we will start your free audit there.";
      if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
        showStatus("error", fallback);
        status.focus();
        return;
      }
      var originalText = submit.textContent;
      submit.disabled = true;
      submit.textContent = "Sending…";
      var controller = "AbortController" in window ? new AbortController() : null;
      var timeout = controller ? window.setTimeout(function () { controller.abort(); }, 15000) : null;
      var payload = {};
      new FormData(form).forEach(function (value, key) {
        if (key !== "redirect") payload[key] = value;
      });
      fetch(form.action, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        signal: controller ? controller.signal : undefined
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok || data.success !== true) throw new Error("submit failed");
          trackEvent("audit_form_submit", { service: form.getAttribute("data-service") || "Free local SEO audit" });
          showStatus("success", "Request received — taking you to the confirmation page…");
          window.location.href = "/thank-you/";
        });
      }).catch(function () {
        showStatus("error", fallback);
        status.focus();
      }).finally(function () {
        if (timeout) window.clearTimeout(timeout);
        submit.disabled = false;
        submit.textContent = originalText;
      });
    });
  });

  /* Clear the retired sticky-bar dismiss flag from older visits */
  try { sessionStorage.removeItem("ffa-sticky-cta-dismissed"); } catch (e) {}
})();

// Fiverr gig link in footer contact (sitewide)
(function(){var c=document.querySelector('.footer-contact');if(!c||c.querySelector('a[href*="fiverr"]'))return;var a=document.createElement('a');a.href='https://www.fiverr.com/s/mmzbyzR';a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','First Found Agency gig on Fiverr');a.innerHTML='<span style="display:inline-flex;width:26px;height:26px;border-radius:50%;background:#1dbf73;align-items:center;justify-content:center;vertical-align:middle;margin-right:6px"><span aria-hidden="true" style="color:#fff;font:900 13px Arial,sans-serif;letter-spacing:-1px">fi</span></span> Hire us on Fiverr';c.appendChild(a);})();

// Fiverr sticky badge bottom-left
(function(){if(document.querySelector('.fiverr-sticky'))return;var a=document.createElement('a');a.className='fiverr-sticky';a.href='https://www.fiverr.com/s/mmzbyzR';a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','Hire First Found Agency on Fiverr');a.title='Hire us on Fiverr';a.style.cssText='position:fixed;left:16px;bottom:16px;z-index:999;width:52px;height:52px;border-radius:50%;background:#1dbf73;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.25);text-decoration:none';a.innerHTML='<span aria-hidden="true" style="color:#fff;font:900 24px Arial,sans-serif;letter-spacing:-2px;line-height:1">fi</span>';document.body.appendChild(a);})();

/* v14 interactive audit picker + process stepper */
(function(){
  var tabs=[].slice.call(document.querySelectorAll("[data-audit-tab]"));
  if(tabs.length){
    var wa=document.querySelector("[data-audit-wa]"),label=document.querySelector("[data-audit-label]");
    function select(tab,focus){
      tabs.forEach(function(t){
        var on=t===tab;
        t.setAttribute("aria-selected",on?"true":"false");
        t.tabIndex=on?0:-1;
        var panel=document.getElementById(t.getAttribute("aria-controls"));
        if(panel)panel.hidden=!on;
      });
      var type=tab.getAttribute("data-audit-tab");
      if(label)label.textContent="Free audit for "+type.toLowerCase();
      if(wa)wa.href="https://wa.me/13433085940?text="+encodeURIComponent("Hi First Found Agency, I'd like a free local SEO audit for my "+type.toLowerCase()+" business.");
      if(focus)tab.focus();
    }
    tabs.forEach(function(tab,i){
      tab.addEventListener("click",function(){select(tab,false);});
      tab.addEventListener("keydown",function(e){
        var n=null;
        if(e.key==="ArrowRight")n=tabs[(i+1)%tabs.length];
        if(e.key==="ArrowLeft")n=tabs[(i-1+tabs.length)%tabs.length];
        if(e.key==="Home")n=tabs[0];
        if(e.key==="End")n=tabs[tabs.length-1];
        if(n){e.preventDefault();select(n,true);}
      });
    });
  }
  var steps=[].slice.call(document.querySelectorAll("[data-process] .step"));
  var bar=document.querySelector("[data-process-bar]");
  if(steps.length){
    function activate(i){
      steps.forEach(function(s,j){s.classList.toggle("active",j===i);s.setAttribute("aria-current",j===i?"step":"false");});
      if(bar)bar.style.width=((i+1)/steps.length*100)+"%";
    }
    steps.forEach(function(step,i){
      step.tabIndex=0;step.setAttribute("role","button");
      step.setAttribute("aria-label","Process step "+(i+1)+": "+(step.querySelector("h3")?step.querySelector("h3").textContent:""));
      step.addEventListener("click",function(){activate(i);});
      step.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();activate(i);}});
      step.addEventListener("mouseenter",function(){activate(i);});
    });
    activate(0);
  }
})();
(function(){function s(){document.body.classList.toggle("at-top",window.scrollY<520);}window.addEventListener("scroll",s,{passive:true});s();})();
