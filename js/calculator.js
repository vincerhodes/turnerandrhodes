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

  // Duty-of-care uplift applied to general damages, by maintenance standard.
  var MAINTENANCE = {
    exemplary: { uplift: 0, note: "No uplift — maintenance records even the Court of Appeal would admire." },
    customary: { uplift: 0.06, note: "A modest uplift for housekeeping of the customary standard." },
    regrettable: { uplift: 0.22, note: "Uplift applied: the inspection log is, charitably, aspirational." },
    wrenfield: { uplift: 0.48, note: "Substantial uplift — the court is itself a material witness." }
  };

  var EQUIPMENT_UPLIFT = 0.12; // eyewear, racquet, or tin failing its one job
  var WITNESS_UPLIFT = 0.015; // per witness, capped
  var WITNESS_UPLIFT_CAP = 0.09;

  // Illustrative weekly earnings for the loss-of-earnings line.
  var WEEKLY_LOW = 430;
  var WEEKLY_HIGH = 610;

  function roundTo(value, nearest) {
    return Math.round(value / nearest) * nearest;
  }

  function formatGBP(value) {
    return "£" + Math.round(value).toLocaleString("en-GB");
  }

  function formatRange(low, high) {
    return formatGBP(low) + " – " + formatGBP(high);
  }

  function compute(form) {
    var incident = form.incident.value;
    var severity = form.severity.value;
    var weeks = parseInt(form.weeks.value, 10) || 0;
    var maintenance = MAINTENANCE[form.maintenance.value] || MAINTENANCE.customary;
    var equipment = form.equipment.checked;
    var witnesses = Math.min(Math.max(parseInt(form.witnesses.value, 10) || 0, 0), 12);

    var base = BASE_RANGES[incident] || BASE_RANGES.other;
    var mult = SEVERITY_MULTIPLIER[severity] || 1;

    // Line 1: general damages — pain, suffering and loss of amenity.
    var gdLow = base.low * mult;
    var gdHigh = base.high * mult;

    // Line 2: loss of earnings.
    var earnLow = weeks * WEEKLY_LOW;
    var earnHigh = weeks * WEEKLY_HIGH;

    // Line 3: special damages (out-of-pocket expenses), scaled by severity.
    var specialLow = 220 * mult;
    var specialHigh = 520 * mult;

    // Line 4: duty-of-care, equipment and witness-corroboration uplift on general damages.
    var upliftPct =
      maintenance.uplift + (equipment ? EQUIPMENT_UPLIFT : 0) + Math.min(witnesses * WITNESS_UPLIFT, WITNESS_UPLIFT_CAP);
    var upliftLow = gdLow * upliftPct;
    var upliftHigh = gdHigh * upliftPct;

    var upliftNote = maintenance.note;
    if (equipment) upliftNote += " Includes an allowance for equipment that failed its one job.";
    if (witnesses > 0) {
      upliftNote += " " + witnesses + (witnesses === 1 ? " witness" : " witnesses") + " prepared to recall the sound it made.";
    }

    var lines = [
      {
        name: "General damages",
        low: roundTo(gdLow, 50),
        high: roundTo(gdHigh, 50),
        note: base.note
      },
      {
        name: "Loss of earnings",
        low: roundTo(earnLow, 50),
        high: roundTo(earnHigh, 50),
        note: "See Schedule of Loss, para. 4 — net of any sums your employer pretends not to owe."
      },
      {
        name: "Special damages",
        low: roundTo(specialLow, 50),
        high: roundTo(specialHigh, 50),
        note: "Travel to appointments, re-booked court fees, and one racquet re-strung out of sympathy."
      },
      {
        name: "Duty-of-care uplift",
        low: roundTo(upliftLow, 50),
        high: roundTo(upliftHigh, 50),
        note: upliftNote
      }
    ];

    var low = 0;
    var high = 0;
    lines.forEach(function (line) {
      low += line.low;
      high += line.high;
    });

    return { lines: lines, low: low, high: high };
  }

  function init() {
    var form = document.getElementById("claim-calculator");
    if (!form) return;

    var weeksInput = form.querySelector('input[name="weeks"]');
    var weeksOutput = form.querySelector("#weeks-output");
    var breakdown = document.getElementById("calc-breakdown");
    var resultValue = document.getElementById("calc-result-value");
    var resultPanel = form.closest(".calculator").querySelector(".calculator__result");
    var pending = null;

    function render() {
      var result = compute(form);
      if (weeksOutput) weeksOutput.textContent = weeksInput.value + (weeksInput.value === "1" ? " week" : " weeks");

      if (pending) window.clearTimeout(pending);
      resultPanel.style.opacity = "0";
      pending = window.setTimeout(function () {
        breakdown.innerHTML = "";
        result.lines.forEach(function (line) {
          var li = document.createElement("li");
          li.className = "calc-line";

          var head = document.createElement("div");
          head.className = "calc-line__head";

          var name = document.createElement("span");
          name.className = "calc-line__name";
          name.textContent = line.name;

          var range = document.createElement("span");
          range.className = "calc-line__range";
          range.textContent = formatRange(line.low, line.high);

          var note = document.createElement("p");
          note.className = "calc-line__note";
          note.textContent = line.note;

          head.appendChild(name);
          head.appendChild(range);
          li.appendChild(head);
          li.appendChild(note);
          breakdown.appendChild(li);
        });
        resultValue.textContent = formatRange(result.low, result.high);
        resultPanel.style.opacity = "1";
      }, 120);
    }

    form.addEventListener("input", render);
    form.addEventListener("change", render);
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
