// Turner & Rhodes — illustrative claim estimator (Practice Areas centerpiece).
// Purely client-side arithmetic against made-up figures for demonstration —
// not a real actuarial or legal valuation tool.
(function () {
  "use strict";

  var BASE_RANGES = {
    squash: {
      low: 1500,
      high: 4000,
      note:
        "Court-collision claims typically turn on liability for court surface, lighting, and partner conduct."
    },
    ocular: {
      low: 3000,
      high: 8000,
      note: "Eye injuries often carry higher settlement values owing to the risk of lasting visual impairment."
    },
    slip: {
      low: 1000,
      high: 3000,
      note: "Premises-liability claims hinge on whether the occupier failed a reasonable duty of care."
    },
    "general-sports": {
      low: 1200,
      high: 3500,
      note: "General sporting-injury claims vary widely with the rules and risks inherent to the activity."
    },
    other: {
      low: 800,
      high: 2500,
      note: "Every public-liability matter is assessed on its own facts."
    }
  };

  var SEVERITY_MULTIPLIER = {
    minor: 1,
    moderate: 2.2,
    severe: 4.5
  };

  function roundTo(value, nearest) {
    return Math.round(value / nearest) * nearest;
  }

  function formatGBP(value) {
    return "£" + Math.round(value).toLocaleString("en-GB");
  }

  function compute(form) {
    var incident = form.incident.value;
    var severity = form.severity.value;
    var weeks = parseInt(form.weeks.value, 10) || 0;

    var base = BASE_RANGES[incident] || BASE_RANGES.other;
    var mult = SEVERITY_MULTIPLIER[severity] || 1;

    var low = roundTo(base.low * mult + weeks * 180, 50);
    var high = roundTo(base.high * mult + weeks * 260, 50);

    return { low: low, high: high, note: base.note };
  }

  function init() {
    var form = document.getElementById("claim-calculator");
    if (!form) return;

    var weeksInput = form.querySelector('input[name="weeks"]');
    var weeksOutput = form.querySelector("#weeks-output");
    var resultValue = document.getElementById("calc-result-value");
    var resultNote = document.getElementById("calc-result-note");

    function render() {
      var result = compute(form);
      if (weeksOutput) weeksOutput.textContent = weeksInput.value + (weeksInput.value === "1" ? " week" : " weeks");
      resultValue.style.opacity = "0";
      window.setTimeout(function () {
        resultValue.textContent = formatGBP(result.low) + " – " + formatGBP(result.high);
        resultNote.textContent = result.note;
        resultValue.style.opacity = "1";
      }, 120);
    }

    form.addEventListener("input", render);
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
