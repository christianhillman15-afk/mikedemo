/* =========================================================
   Mike's Maintenance — interactions
   Motion is a progressive enhancement: everything degrades to
   plain, fully-visible content without JS, and honors both
   prefers-reduced-motion and touch/coarse pointers.
   ========================================================= */
(function () {
  "use strict";

  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqCoarse = window.matchMedia("(hover: none), (pointer: coarse)");
  var reduce = mqReduce.matches;
  var finePointer = !mqCoarse.matches;
  var raf = window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
  var clamp = function (v, min, max) { return v < min ? min : v > max ? max : v; };
  var maxScroll = function () {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  };

  /* ---- Mobile nav toggle ---- */
  var toggle = document.getElementById("navToggle");
  var nav = document.querySelector(".nav");
  var closeNav = function () {
    if (!nav) return;
    nav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  };
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  /* ---- Active link highlighting via section observer ---- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__list a[href^="#"]'));
  var navSections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && navSections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            navLinks.forEach(function (a) {
              a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    navSections.forEach(function (s) { spy.observe(s); });
  }

  /* ---- Reveal on scroll ---- */
  var reveals = document.querySelectorAll(".reveal");
  var revealEl = function (el) { el.classList.add("is-visible"); };
  if ("IntersectionObserver" in window) {
    var revObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry, i) {
          if (entry.isIntersecting) {
            var delay = Math.min(i * 70, 280); // gentle stagger for grouped items
            setTimeout(function () { revealEl(entry.target); }, delay);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) { revObserver.observe(el); });
    // Safety net: never leave content hidden if the observer never fires.
    window.setTimeout(function () { reveals.forEach(revealEl); }, 2500);
  } else {
    reveals.forEach(revealEl);
  }

  /* ---- Animated stat counters ---- */
  var counters = document.querySelectorAll(".stat__num");
  var easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };

  var runCounter = function (el) {
    var target = parseFloat(el.dataset.count || "0");
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    var suffix = el.dataset.suffix || "";
    var duration = 1500;
    var start = performance.now();
    var tick = function (now) {
      var p = Math.min((now - start) / duration, 1);
      var val = target * easeOutCubic(p);
      el.textContent =
        (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString("en-US")) + suffix;
      if (p < 1) raf(tick);
    };
    raf(tick);
  };

  var setCounterFinal = function (c) {
    var suffix = c.dataset.suffix || "";
    var decimals = parseInt(c.dataset.decimals || "0", 10);
    var t = parseFloat(c.dataset.count || "0");
    c.textContent = (decimals ? t.toFixed(decimals) : t.toLocaleString("en-US")) + suffix;
  };

  if ("IntersectionObserver" in window && counters.length && !reduce) {
    var counterObs = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (c) { counterObs.observe(c); });
  } else {
    counters.forEach(setCounterFinal);
  }

  /* ---- Form handling (front-end demo) ---- */
  var handleForm = function (formId, successId) {
    var form = document.getElementById(formId);
    var success = document.getElementById(successId);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.innerHTML = "Sending…"; }
      window.setTimeout(function () {
        form.hidden = true;
        if (success) success.hidden = false;
      }, 700);
    });
  };
  handleForm("heroForm", "heroSuccess");
  handleForm("contactForm", "contactSuccess");

  /* ---- Current year in footer ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =========================================================
     Scroll-driven visuals — one rAF loop, one scroll listener
     ========================================================= */
  var header = document.getElementById("header");
  var progressBar = document.getElementById("scrollProgress");
  var toTopBtn = document.getElementById("toTop");
  var processGrid = document.getElementById("processGrid");
  var processFill = document.getElementById("processFill");

  var parallaxItems = Array.prototype.slice
    .call(document.querySelectorAll("[data-parallax]"))
    .map(function (el) {
      return { el: el, speed: parseFloat(el.getAttribute("data-parallax")) || 0, base: 0, h: 0 };
    });

  var measureParallax = function () {
    var y = window.scrollY || window.pageYOffset;
    parallaxItems.forEach(function (p) {
      p.el.style.transform = "";
      var r = p.el.getBoundingClientRect();
      p.base = r.top + y;
      p.h = r.height;
    });
  };

  var scrollQueued = false;
  var render = function () {
    scrollQueued = false;
    var y = window.scrollY || window.pageYOffset;
    var max = maxScroll();

    if (progressBar) progressBar.style.transform = "scaleX(" + (max ? y / max : 0) + ")";
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTopBtn) toTopBtn.classList.toggle("is-visible", y > 620);

    if (!reduce) {
      var vhHalf = window.innerHeight / 2;
      for (var i = 0; i < parallaxItems.length; i++) {
        var p = parallaxItems[i];
        var rel = (y + vhHalf) - (p.base + p.h / 2);
        var shift = clamp(rel * p.speed, -80, 80); // bound so far-off layers never displace wildly
        p.el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
      }
      if (processGrid && processFill) {
        var r = processGrid.getBoundingClientRect();
        var prog = clamp((window.innerHeight * 0.8 - r.top) / (r.height || 1), 0, 1);
        processFill.style.transform = "scaleX(" + prog.toFixed(3) + ")";
      }
    }
  };
  var onScroll = function () {
    if (!scrollQueued) { scrollQueued = true; raf(render); }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measureParallax(); onScroll(); }, { passive: true });
  window.addEventListener("load", function () { measureParallax(); onScroll(); });
  measureParallax();
  render();
  // Re-measure after reveal animations settle (page height can change).
  window.setTimeout(measureParallax, 2700);

  /* =========================================================
     Momentum smooth scrolling (fine pointer, motion allowed)
     Native scroll stays the source of truth, so IntersectionObservers,
     the scrollbar, and keyboard navigation all keep working.
     ========================================================= */
  var smoothTo = null;
  (function initSmoothScroll() {
    if (reduce || !finePointer || maxScroll() <= 0) return;
    // We drive scrolling ourselves, so disable the CSS smooth behavior —
    // otherwise every per-frame scrollTo() would trigger its own native
    // smooth animation and fight the lerp (sluggish, compounding lag).
    document.documentElement.style.scrollBehavior = "auto";
    var targetY = window.scrollY || window.pageYOffset;
    var animating = false;

    var loop = function () {
      var current = window.scrollY || window.pageYOffset;
      var diff = targetY - current;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo(0, targetY);
        animating = false;
        return;
      }
      window.scrollTo(0, current + diff * 0.14);
      raf(loop);
    };
    var start = function () { if (!animating) { animating = true; raf(loop); } };

    var canNativeScroll = function (node, dy) {
      while (node && node !== document.body && node.nodeType === 1) {
        var oy = getComputedStyle(node).overflowY;
        if ((oy === "auto" || oy === "scroll") && node.scrollHeight > node.clientHeight + 1) {
          if (dy < 0 && node.scrollTop > 0) return true;
          if (dy > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
        }
        node = node.parentNode;
      }
      return false;
    };

    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;        // let pinch-zoom through
      if (canNativeScroll(e.target, e.deltaY)) return;    // nested scrollers win
      e.preventDefault();
      var unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      targetY = clamp(targetY + e.deltaY * unit, 0, maxScroll());
      start();
    }, { passive: false });

    // Resync when scrolling comes from elsewhere (keyboard, scrollbar, focus).
    window.addEventListener("scroll", function () {
      if (!animating) targetY = window.scrollY || window.pageYOffset;
    }, { passive: true });

    smoothTo = function (y) { targetY = clamp(y, 0, maxScroll()); start(); };
  })();

  /* ---- Eased in-page anchor navigation + back-to-top ---- */
  var scrollToY = function (y) {
    if (smoothTo) smoothTo(y);
    else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  var headerOffset = function () { return (header ? header.offsetHeight : 0) + 10; };

  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var hash = a.getAttribute("href");
    if (!hash || hash.length < 2) return;
    var el = document.querySelector(hash);
    if (!el) return;
    e.preventDefault();
    closeNav();
    var y = el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - headerOffset();
    scrollToY(Math.max(0, y));
    if (history.replaceState) history.replaceState(null, "", hash);
  });

  if (toTopBtn) {
    toTopBtn.addEventListener("click", function () { scrollToY(0); });
  }

  /* =========================================================
     Pointer flourishes — spotlight + tilt on cards, magnetic CTAs
     (fine pointer + motion allowed only)
     ========================================================= */
  if (finePointer && !reduce) {
    var cards = document.querySelectorAll(".service, .review");
    cards.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var mx = (e.clientX - r.left) / r.width;
        var my = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (mx * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (my * 100).toFixed(1) + "%");
        card.style.setProperty("--rx", ((0.5 - my) * 6).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((mx - 0.5) * 6).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });

    var magnets = document.querySelectorAll(".btn--lg");
    magnets.forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        btn.style.transform = "translate(" + (x * 5).toFixed(1) + "px," + (y * 4).toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---- React live if the user flips reduced-motion on ---- */
  var onReduceChange = function () {
    if (mqReduce.matches) {
      reduce = true;
      parallaxItems.forEach(function (p) { p.el.style.transform = ""; });
      counters.forEach(setCounterFinal);
    }
  };
  if (mqReduce.addEventListener) mqReduce.addEventListener("change", onReduceChange);
  else if (mqReduce.addListener) mqReduce.addListener(onReduceChange);
})();
