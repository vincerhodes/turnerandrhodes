// Turner & Rhodes — animated stat counters + About-page timeline interaction.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function formatValue(value, el) {
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var rounded = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString("en-GB");
    return prefix + rounded + suffix;
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-target"));
    if (isNaN(target)) return;

    if (reduceMotion) {
      el.textContent = formatValue(target, el);
      return;
    }

    var duration = 1600;
    var start = null;

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatValue(target * eased, el);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  function initCounters() {
    var stats = document.querySelectorAll(".stat__value[data-target]");
    if (!stats.length) return;

    if (!("IntersectionObserver" in window)) {
      stats.forEach(animateCounter);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    stats.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---- Interactive timeline (About page) ---- */
  function initTimeline() {
    var items = document.querySelectorAll(".timeline__item");
    if (!items.length) return;

    items.forEach(function (item, index) {
      var body = item.querySelector(".timeline__body");
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.setAttribute("aria-expanded", index === 0 ? "true" : "false");
      if (body) body.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      if (index === 0) item.classList.add("is-active");

      function activate() {
        items.forEach(function (other) {
          var isThis = other === item;
          var otherBody = other.querySelector(".timeline__body");
          other.classList.toggle("is-active", isThis);
          other.setAttribute("aria-expanded", String(isThis));
          if (otherBody) otherBody.setAttribute("aria-hidden", String(!isThis));
        });
      }

      item.addEventListener("click", activate);
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initCounters();
    initTimeline();
  });
})();
