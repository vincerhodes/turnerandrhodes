// Turner & Rhodes — case results gallery (Practice Areas).
// Fictional settled matters rendered from data, filterable by practice area.
(function () {
  "use strict";

  var AREA_LABELS = {
    sports: "Sports Injury",
    squash: "Squash & Racquetball",
    ocular: "Ocular & Eye Trauma",
    slip: "Slip & Trip"
  };

  var CASES = [
    {
      title: "Whitfield v. Barbican Squash Club (Court 3, ricochet)",
      area: "squash",
      year: 2024,
      outcome: "Settled — £18,500",
      summary:
        "Claimant struck by a ball that rebounded off a side wall with what the independent expert described as 'unusual enthusiasm'. Liability admitted after the club's own maintenance log was read aloud in a quiet room."
    },
    {
      title: "Okonkwo v. The Racquets Club of Pall Mall",
      area: "squash",
      year: 2023,
      outcome: "Settled — £27,250",
      summary:
        "A tin set two millimetres above regulation height produced a bounce the claimant's ankle declined to survive. The club argued the tin had character; we argued it had a duty of care."
    },
    {
      title: "Hargreaves v. Wrenfield Leisure Trust",
      area: "squash",
      year: 2022,
      outcome: "Settled — £9,800",
      summary:
        "Court lighting so poor the claimant mistook his doubles partner for the ball. The Trust conceded that 'ambient' was not, on reflection, a recognised lux rating."
    },
    {
      title: "Devereux v. City & Wharf Squash Courts Ltd",
      area: "squash",
      year: 2025,
      outcome: "Settled — £33,000",
      summary:
        "Glass-back-wall impact following a boast shot played with more optimism than accuracy. The wall had been 'due for inspection' since 2019. The inspection is now complete."
    },
    {
      title: "Amari v. Northgate Sports Village",
      area: "ocular",
      year: 2023,
      outcome: "Settled — £41,750",
      summary:
        "Ball-to-eye impact where the venue's eyewear policy consisted of a poster, in a drawer, facing the wall. The ophthalmologist's prognosis report ran to fourteen pages; the venue's defence did not."
    },
    {
      title: "Sinclair v. The Queen's Gate Racquet Club",
      area: "ocular",
      year: 2024,
      outcome: "Settled — £24,100",
      summary:
        "Protective eyewear supplied by the club shattered on first contact with a regulation ball travelling at a regulation speed. The word 'protective' was discussed at some length."
    },
    {
      title: "Blythe v. Hampstead Heath Touch Rugby Society",
      area: "sports",
      year: 2022,
      outcome: "Settled — £7,600",
      summary:
        "A 'touch' fixture at which contact was made with sufficient force to be visible from the adjoining pitch. The Society's fixture card has since been amended to manage expectations."
    },
    {
      title: "Okafor v. East London Five-a-Side League",
      area: "sports",
      year: 2024,
      outcome: "Settled — £12,300",
      summary:
        "Claimant injured after being scheduled for three fixtures in one evening, a workload the League described as 'character building'. Medical evidence described it differently."
    },
    {
      title: "Pringle v. Courtfield Health & Racket Club",
      area: "slip",
      year: 2023,
      outcome: "Settled — £6,900",
      summary:
        "Wet changing-room floor, no signage, one witness who applauded. The club's cleaning rota was produced under disclosure and is now framed in our office as a cautionary tale."
    },
    {
      title: "Mwamba v. Albion Squash & Fitness",
      area: "slip",
      year: 2025,
      outcome: "Settled — £11,450",
      summary:
        "Unmarked step between courts 2 and 3, painted in a shade of grey best described as 'concealment'. Settled after the site's own risk assessment was found to predate the step."
    }
  ];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildCard(item) {
    var card = document.createElement("article");
    card.className = "case-card";
    card.setAttribute("data-area", item.area);

    var tag = document.createElement("span");
    tag.className = "case-card__tag";
    tag.textContent = AREA_LABELS[item.area];

    var title = document.createElement("h3");
    title.className = "case-card__title";
    title.textContent = item.title;

    var meta = document.createElement("p");
    meta.className = "case-card__meta";
    meta.textContent = item.year + " · " + item.outcome;

    var summary = document.createElement("p");
    summary.className = "case-card__summary";
    summary.textContent = item.summary;

    card.appendChild(tag);
    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(summary);
    return card;
  }

  function init() {
    var grid = document.getElementById("case-grid");
    var filters = document.getElementById("case-filters");
    var status = document.getElementById("case-status");
    if (!grid || !filters) return;

    var cards = CASES.map(function (item) {
      var card = buildCard(item);
      grid.appendChild(card);
      return card;
    });

    function applyFilter(area) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = area === "all" || card.getAttribute("data-area") === area;
        card.classList.toggle("is-hidden", !match);
        if (match && !reduceMotion) {
          card.classList.remove("case-card--in");
          // Force reflow so the entrance animation restarts on each refilter.
          void card.offsetWidth;
          card.style.animationDelay = shown * 55 + "ms";
          card.classList.add("case-card--in");
        }
        if (match) shown += 1;
      });
      if (status) {
        status.textContent = "Showing " + shown + " of " + CASES.length + (shown === 1 ? " matter." : " matters.");
      }
    }

    filters.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        filters.querySelectorAll(".chip").forEach(function (c) {
          c.setAttribute("aria-pressed", "false");
        });
        chip.setAttribute("aria-pressed", "true");
        applyFilter(chip.getAttribute("data-area"));
      });
    });

    applyFilter("all");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
