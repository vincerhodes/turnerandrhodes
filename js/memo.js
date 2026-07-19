// Turner & Rhodes — incident memorandum generator (contact.html only).
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initMemoForm() {
    var form = document.getElementById("memo-form");
    if (!form) return;

    // Native validation stays on as the no-JS fallback; once this script
    // runs, our own validation UI takes over instead (same convention as
    // initContactForm in main.js).
    form.noValidate = true;

    var output = document.getElementById("memo-output");
    var typeSelect = document.getElementById("memo-type");
    var otherField = document.getElementById("memo-other-field");
    var otherInput = document.getElementById("memo-other");
    var copyBtn = document.getElementById("memo-copy");
    var printBtn = document.getElementById("memo-print");
    var copyNote = document.getElementById("memo-copy-note");

    var INCIDENT_LABELS = {
      "ball-strike": "ball-strike",
      "racquet-strike": "racquet-strike",
      "wall-collision": "wall collision",
      "floor-slip": "floor-slip"
    };

    var COPY_LABEL = copyBtn.textContent;
    var currentMemoText = "";
    var copyTimer = null;

    /* ---- "Other" incident type reveals a free-text field ---- */
    function syncOtherField() {
      var isOther = typeSelect.value === "other";
      otherField.hidden = !isOther;
      if (isOther) {
        otherInput.setAttribute("required", "");
      } else {
        otherInput.removeAttribute("required");
        setError(otherInput, "");
      }
    }
    typeSelect.addEventListener("change", syncOtherField);

    /* ---- Validation (mirrors initContactForm in main.js) ---- */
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

      if (input.type === "number" && value) {
        var n = Number(value);
        if (!Number.isFinite(n) || n < 0 || n > 20) {
          setError(input, "Enter a number of witnesses between 0 and 20.");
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

    /* ---- Memo composition ---- */
    var DATE_FORMAT = { day: "numeric", month: "long", year: "numeric" };

    function formatDate(d) {
      return d.toLocaleDateString("en-GB", DATE_FORMAT);
    }

    // Parse a date input's YYYY-MM-DD as a local date (not UTC midnight).
    function parseISODate(iso) {
      var parts = iso.split("-");
      return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    }

    function sentence(text) {
      var t = text.trim();
      t = t.charAt(0).toUpperCase() + t.slice(1);
      if (!/[.!?]$/.test(t)) t += ".";
      return t;
    }

    function witnessParagraph(count) {
      if (count === 0) {
        return "No witnesses were present. The claimant notes this for the record with some disappointment.";
      }
      if (count === 1) {
        return "One witness was present, whose account the claimant fully expects to be accurate, favourable, and detailed.";
      }
      return count + " witnesses were present, each of whom is expected to recall the events with admirable clarity.";
    }

    function renderMemo(data) {
      var dateStr = formatDate(parseISODate(data.date));
      var label =
        data.type === "other" ? data.otherText.trim() : INCIDENT_LABELS[data.type] || data.type;

      var reLine = "Re: Incident on " + data.venue + " — " + dateStr;
      var para1 =
        "On " + dateStr + ", the claimant, " + data.name + ", attended " + data.venue +
        " for the purposes of the ancient and honourable sport of squash.";
      var para2 =
        "The incident, formally recorded as a " + label + ", occurred in the following manner: " +
        sentence(data.description);
      var para3 = witnessParagraph(data.witnesses);
      var closing =
        "This memorandum is prepared without prejudice and with complete seriousness.";
      var datedLine = "Dated " + formatDate(new Date()) + ".";

      // All user-supplied content goes in via textContent — never innerHTML.
      document.getElementById("memo-re").textContent = reLine;
      document.getElementById("memo-para-1").textContent = para1;
      document.getElementById("memo-para-2").textContent = para2;
      document.getElementById("memo-para-3").textContent = para3;
      document.getElementById("memo-sig-date").textContent = datedLine;

      currentMemoText = [
        "TURNER & RHODES, Solicitors at Law",
        "14 Wrenfield Court, London WC9 9ZZ",
        "",
        "MEMORANDUM",
        "",
        reLine,
        "",
        "1. " + para1,
        "",
        "2. " + para2,
        "",
        "3. " + para3,
        "",
        closing,
        "",
        datedLine,
        "",
        "Turner & Rhodes",
        "Solicitors at Law"
      ].join("\n");

      output.hidden = false;
      copyNote.hidden = true;
      output.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var allValid = true;
      form.querySelectorAll("input, select, textarea").forEach(function (input) {
        if (!validateField(input)) allValid = false;
      });

      if (!allValid) {
        var firstInvalid = form.querySelector(
          ".has-error input, .has-error select, .has-error textarea"
        );
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      renderMemo({
        name: document.getElementById("memo-name").value.trim(),
        date: document.getElementById("memo-date").value,
        venue: document.getElementById("memo-venue").value.trim(),
        type: typeSelect.value,
        otherText: otherInput.value,
        description: document.getElementById("memo-description").value,
        witnesses: Number(document.getElementById("memo-witnesses").value)
      });
    });

    /* ---- Copy to clipboard ---- */
    function showCopied() {
      copyBtn.textContent = "Copied";
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyBtn.textContent = COPY_LABEL;
      }, 2000);
    }

    function showCopyNote() {
      copyNote.hidden = false;
    }

    copyBtn.addEventListener("click", function () {
      if (!currentMemoText) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(currentMemoText).then(showCopied, showCopyNote);
      } else {
        showCopyNote();
      }
    });

    /* ---- Print ---- */
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  document.addEventListener("DOMContentLoaded", initMemoForm);
})();
