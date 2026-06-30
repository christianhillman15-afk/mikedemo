/* =========================================================
   Mike's Maintenance — interactions
   ========================================================= */
(function () {
  "use strict";

  /* ---- Header shadow on scroll ---- */
  const header = document.getElementById("header");
  const onScroll = () => {
    if (window.scrollY > 8) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile nav toggle ---- */
  const toggle = document.getElementById("navToggle");
  const nav = document.querySelector(".nav");
  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeNav();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });

  /* ---- Active link highlighting via section observer ---- */
  const navLinks = Array.from(document.querySelectorAll('.nav__list a[href^="#"]'));
  const sections = navLinks
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) =>
              a.classList.toggle("is-active", a.getAttribute("href") === "#" + id)
            );
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---- Reveal on scroll ---- */
  const reveals = document.querySelectorAll(".reveal");
  const revealEl = (el) => el.classList.add("is-visible");
  if ("IntersectionObserver" in window) {
    const revObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // gentle stagger for grouped items
            const delay = Math.min(i * 70, 280);
            setTimeout(() => revealEl(entry.target), delay);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revObserver.observe(el));
    // Safety net: never leave content hidden if the observer never fires.
    window.setTimeout(() => reveals.forEach(revealEl), 2500);
  } else {
    reveals.forEach(revealEl);
  }

  /* ---- Animated stat counters ---- */
  const counters = document.querySelectorAll(".stat__num");
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1500;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const val = target * easeOut(p);
      el.textContent =
        (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString("en-US")) +
        suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => counterObs.observe(c));
  } else {
    counters.forEach((c) => {
      const suffix = c.dataset.suffix || "";
      const decimals = parseInt(c.dataset.decimals || "0", 10);
      const t = parseFloat(c.dataset.count || "0");
      c.textContent = (decimals ? t.toFixed(decimals) : t.toLocaleString("en-US")) + suffix;
    });
  }

  /* ---- Form handling (front-end demo) ---- */
  const handleForm = (formId, successId) => {
    const form = document.getElementById(formId);
    const success = document.getElementById(successId);
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const btn = form.querySelector('button[type="submit"]');
      const original = btn ? btn.innerHTML : "";
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = "Sending…";
      }
      // Simulate async submit. Replace with a real endpoint when available.
      window.setTimeout(() => {
        form.hidden = true;
        if (success) success.hidden = false;
      }, 700);
    });
  };
  handleForm("heroForm", "heroSuccess");
  handleForm("contactForm", "contactSuccess");

  /* ---- Current year in footer ---- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
