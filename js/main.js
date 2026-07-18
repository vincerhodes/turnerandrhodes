// Turner & Rhodes — shared chrome: nav, theme toggle, scroll-reveal, hero parallax.
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "tr-theme";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Theme toggle ---- */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var toggles = document.querySelectorAll(".theme-toggle");
    toggles.forEach(function (btn) {
      btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        theme === "light" ? "Switch to Chambers Dark theme" : "Switch to Reading Room Light theme"
      );
    });
  }

  function initTheme() {
    var stored = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch (e) {
      /* localStorage unavailable (private mode etc.) — fall through to system preference */
    }
    var preferred = stored || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    applyTheme(preferred);

    document.querySelectorAll(".theme-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {
          /* ignore persistence failure */
        }
      });
    });
  }

  /* ---- Mobile nav ---- */
  function initNav() {
    var toggle = document.querySelector(".nav__toggle");
    var links = document.querySelector(".nav__links");
    if (!toggle || !links) return;

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      links.classList.toggle("is-open", !open);
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        links.classList.remove("is-open");
      });
    });
  }

  /* ---- Scroll reveal ---- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach(function (el, i) {
      el.style.setProperty("--i", i % 6);
      observer.observe(el);
    });
  }

  /* ---- Hero parallax ---- */
  function initParallax() {
    if (reduceMotion) return;
    var layers = document.querySelectorAll("[data-parallax]");
    if (!layers.length) return;

    var ticking = false;

    function update() {
      var y = window.scrollY;
      layers.forEach(function (layer) {
        var speed = parseFloat(layer.getAttribute("data-parallax")) || 0.15;
        layer.style.transform = "translate3d(0, " + y * speed + "px, 0)";
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ---- Contact form (client-side validation only — no backend is wired up) ---- */
  function initContactForm() {
    var form = document.getElementById("enquiry-form");
    if (!form) return;

    // Native validation stays on as the no-JS fallback; once this script
    // runs, our own validation UI takes over instead.
    form.noValidate = true;

    var success = document.getElementById("form-success");

    function fieldWrapper(input) {
      return input.closest(".field");
    }

    function setError(input, message) {
      var wrapper = fieldWrapper(input);
      var errorEl = wrapper.querySelector(".form-error");
      wrapper.classList.toggle("has-error", Boolean(message));
      if (errorEl) {
        errorEl.textContent = message || "";
        if (!errorEl.id) errorEl.id = input.id + "-error";
        input.setAttribute("aria-describedby", errorEl.id);
      }
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validateField(input) {
      var value = input.value.trim();

      if (input.hasAttribute("required") && !value) {
        setError(input, "This field is required.");
        return false;
      }

      if (input.type === "email" && value) {
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
          setError(input, "Enter a valid email address.");
          return false;
        }
      }

      setError(input, "");
      return true;
    }

    form.querySelectorAll("input, select, textarea").forEach(function (input) {
      input.addEventListener("blur", function () {
        validateField(input);
      });
      input.addEventListener("input", function () {
        if (fieldWrapper(input).classList.contains("has-error")) {
          validateField(input);
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var fields = form.querySelectorAll("input, select, textarea");
      var allValid = true;
      fields.forEach(function (input) {
        if (!validateField(input)) allValid = false;
      });

      if (!allValid) {
        var firstInvalid = form.querySelector(".has-error input, .has-error select, .has-error textarea");
        if (firstInvalid) firstInvalid.focus();
        if (success) success.classList.remove("is-visible");
        return;
      }

      form.reset();
      if (success) success.classList.add("is-visible");
    });
  }

  /* ---- Footer year ---- */
  function initYear() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = year;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initNav();
    initReveal();
    initParallax();
    initContactForm();
    initYear();
  });
})();
