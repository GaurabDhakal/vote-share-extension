(() => {
    "use strict";

    const TARGET_URL =
        "https://result.election.gov.np/PRVoteChartResult2082.aspx";

    if (location.href !== TARGET_URL) return;

    const NEPALI_DIGITS = {
        "०": "0",
        "१": "1",
        "२": "2",
        "३": "3",
        "४": "4",
        "५": "5",
        "६": "6",
        "७": "7",
        "८": "8",
        "९": "9",
    };

    function nepToEng(str) {
        return [...(str || "")].map((ch) => NEPALI_DIGITS[ch] ?? ch).join("");
    }

    function parseNepaliNumber(str) {
        const normalized = nepToEng(str).replaceAll(',', "").trim();
        const num = Number(normalized);
        return Number.isFinite(num) ? num : Number.NaN;
    }

    function formatPercent(value) {
        return `${value.toFixed(2)}%`;
    }

    function getTotalVotesElement() {
        return document.querySelector(
            'span[data-bind="text: convertNepNumber(commafy(totWin()))"]',
        );
    }

    function getTotalVotes() {
        const totalEl = getTotalVotesElement();
        if (!totalEl) return Number.NaN;
        return parseNepaliNumber(totalEl.textContent);
    }

    function ensureVoteMeta(progEl, countEl) {
        let metaEl = progEl.querySelector(".vote-meta");

        if (!metaEl) {
            metaEl = document.createElement("div");
            metaEl.className = "vote-meta";

            const progressBg = progEl.querySelector(".progress-bg");
            if (progressBg) {
                progEl.insertBefore(metaEl, progressBg);
            } else {
                progEl.appendChild(metaEl);
            }
        }

        if (countEl.parentElement !== metaEl) {
            metaEl.appendChild(countEl);
        }

        let shareWrap = metaEl.querySelector(".vote-share-extra");
        if (!shareWrap) {
            shareWrap = document.createElement("div");
            shareWrap.className = "vote-share-extra";
            metaEl.appendChild(shareWrap);
        }

        let pill = shareWrap.querySelector(".vote-share-pill");
        if (!pill) {
            pill = document.createElement("span");
            pill.className = "vote-share-pill";
            shareWrap.appendChild(pill);
        }

        return { metaEl, shareWrap, pill };
    }

    function updateRow(row, totalVotes) {
        const progEl = row.querySelector(".prog");
        const countEl = row.querySelector(".prog-count");

        if (!progEl || !countEl) return;

        const partyVotes = parseNepaliNumber(countEl.textContent);
        if (!Number.isFinite(partyVotes) || totalVotes <= 0) return;

        const percent = (partyVotes / totalVotes) * 100;

        const { pill } = ensureVoteMeta(progEl, countEl);
        pill.textContent = formatPercent(percent);
    }

    function updateAll() {
        const totalVotes = getTotalVotes();
        if (!Number.isFinite(totalVotes) || totalVotes <= 0) return;

        const rows = document.querySelectorAll(".chart-result-row");
        if (!rows.length) return;

        rows.forEach((row) => updateRow(row, totalVotes));
    }

    let scheduled = false;

    function scheduleUpdate() {
        if (scheduled) return;
        scheduled = true;

        requestAnimationFrame(() => {
            scheduled = false;
            updateAll();
        });
    }

    function initObserver() {
        const observer = new MutationObserver(() => {
            scheduleUpdate();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
        });
    }

    function init() {
        updateAll();
        initObserver();

        setTimeout(updateAll, 500);
        setTimeout(updateAll, 1500);
        setTimeout(updateAll, 3000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
