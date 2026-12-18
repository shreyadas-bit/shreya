const PHASES = [
  {
    id: "preclinical",
    label: "Preclinical",
    goal: "Establish biological activity and safety before human dosing.",
    plain: "Lab and animal tests check whether the therapy hits its target and is safe enough to try in people.",
    participants: "Laboratory & non-human models",
    duration: "Months to years",
    gateQuestion: "What U.S. application transitions a therapy from Preclinical into Phase I?",
    gateOptions: ["NDA", "IND", "BLA"],
    gateAnswer: "IND",
    gateRationale: "An Investigational New Drug (IND) application requests FDA permission to begin human trials."
  },
  {
    id: "phase-1",
    label: "Phase I",
    goal: "Assess safety, tolerability, and dose escalation in humans.",
    plain: "A small group tests safe dose ranges and watches for side effects first.",
    participants: "20–100 (usually healthy volunteers; oncology often uses patients)",
    duration: "Months to ~1 year",
    gateQuestion: "What is the primary goal of Phase I?",
    gateOptions: ["Safety & dosing", "Market sales", "Large-scale efficacy"],
    gateAnswer: "Safety & dosing",
    gateRationale: "Phase I focuses on tolerability and dose escalation before testing efficacy at scale."
  },
  {
    id: "phase-2",
    label: "Phase II",
    goal: "Explore efficacy signals and refine dosing in the target condition.",
    plain: "Patients with the condition try the therapy so researchers can spot early benefits and side effects.",
    participants: "100–500 patients with the condition",
    duration: "1–3 years",
    gateQuestion: "How does Phase II shift from typical Phase I studies?",
    gateOptions: ["Enrolls target patients", "Skips safety tracking", "Ends regulatory review"],
    gateAnswer: "Enrolls target patients",
    gateRationale: "Phase II moves into patients who have the condition to explore efficacy and refine dosing."
  },
  {
    id: "phase-3",
    label: "Phase III",
    goal: "Confirm safety and efficacy at scale across diverse populations.",
    plain: "Large, randomized, controlled trials confirm the therapy works across many sites and people.",
    participants: "300–3,000+ diverse patients",
    duration: "2–5 years",
    gateQuestion: "Which filings typically rely on Phase III data for marketing approval?",
    gateOptions: ["NDA or BLA", "IND only", "IRB waiver"],
    gateAnswer: "NDA or BLA",
    gateRationale: "Sponsors submit an NDA (small molecules) or BLA (biologics) using confirmatory Phase III evidence."
  },
  {
    id: "phase-4",
    label: "Phase IV",
    goal: "Post-marketing surveillance in real-world populations.",
    plain: "Monitoring continues after approval to catch rare or long-term effects in everyday care.",
    participants: "General patient population in real-world use",
    duration: "Ongoing",
    gateQuestion: "Why does Phase IV matter after approval?",
    gateOptions: ["Tracks real-world safety", "Replaces Phase I", "Eliminates side effects"],
    gateAnswer: "Tracks real-world safety",
    gateRationale: "Broader, longer real-world use can reveal interactions or rare signals not seen in trials."
  }
];

export function mountLifecycleWidget(container) {
  let activeIndex = 0;
  let plainLanguage = false;
  let showAll = false;

  container.innerHTML = `
    <section class="crl-widget" aria-label="Interactive Clinical Research Lifecycle Explorer">
      <div class="crl-header">
        <div>
          <h3 style="margin:0;">Clinical Research Lifecycle Explorer</h3>
          <p class="crl-live sr-only" aria-live="polite"></p>
        </div>
        <div class="crl-controls">
          <button type="button" class="crl-btn" data-action="plain" aria-pressed="false">Plain language</button>
          <button type="button" class="crl-btn" data-action="all" aria-pressed="false">Show all phases</button>
        </div>
      </div>
      <div class="crl-tablist" role="tablist" aria-label="Clinical research phases"></div>
      <div class="crl-stage"></div>
    </section>
  `;

  const liveEl = container.querySelector(".crl-live");
  const tablist = container.querySelector(".crl-tablist");
  const stage = container.querySelector(".crl-stage");
  const plainBtn = container.querySelector('[data-action="plain"]');
  const allBtn = container.querySelector('[data-action="all"]');

  function renderTabs() {
    tablist.innerHTML = "";
    PHASES.forEach((phase, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.id = `tab-${phase.id}`;
      btn.className = "crl-tab";
      btn.textContent = phase.label;
      btn.tabIndex = idx === activeIndex ? 0 : -1;
      btn.setAttribute("aria-selected", String(!showAll && idx === activeIndex));
      btn.addEventListener("click", () => {
        showAll = false;
        activeIndex = idx;
        update();
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          activeIndex = (idx + 1) % PHASES.length;
          update(true);
        } else if (e.key === "ArrowLeft") {
          activeIndex = (idx - 1 + PHASES.length) % PHASES.length;
          update(true);
        }
      });
      tablist.appendChild(btn);
    });
  }

  function renderPhaseCard(phase, isStandalone = true) {
    const summary = plainLanguage ? phase.plain : phase.goal;
    const selectId = `gate-${phase.id}`;
    return `
      <article class="crl-panel" ${isStandalone ? `role="tabpanel" aria-labelledby="tab-${phase.id}"` : ""}>
        <h4 style="margin:0 0 0.35rem;">${phase.label}</h4>
        <p style="margin:0;">${summary}</p>
        <div class="crl-meta">
          <div class="crl-meta-card"><strong>Participants</strong><br>${phase.participants}</div>
          <div class="crl-meta-card"><strong>Duration</strong><br>${phase.duration}</div>
        </div>
        <div class="crl-gate">
          <label for="${selectId}"><strong>Go/No-Go Check:</strong> ${phase.gateQuestion}</label>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem;">
            <select id="${selectId}" class="crl-btn">
              <option value="">Choose an answer…</option>
              ${phase.gateOptions.map((opt) => `<option value="${opt}">${opt}</option>`).join("")}
            </select>
            <button type="button" class="crl-btn" data-check="${phase.id}">Verify milestone</button>
          </div>
          <div class="crl-feedback" data-feedback="${phase.id}" hidden></div>
        </div>
      </article>
    `;
  }

  function update(focusActiveTab = false) {
    plainBtn.setAttribute("aria-pressed", String(plainLanguage));
    allBtn.setAttribute("aria-pressed", String(showAll));
    renderTabs();

    if (showAll) {
      stage.innerHTML = `<div class="crl-all-list">${PHASES.map((p) => renderPhaseCard(p, false)).join("")}</div>`;
    } else {
      stage.innerHTML = renderPhaseCard(PHASES[activeIndex], true);
    }

    stage.querySelectorAll("[data-check]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const phase = PHASES.find((p) => p.id === btn.dataset.check);
        const select = stage.querySelector(`#gate-${phase.id}`);
        const fb = stage.querySelector(`[data-feedback="${phase.id}"]`);
        if (!select.value) {
          fb.hidden = false;
          fb.textContent = "Select an option first to check the go/no-go criterion.";
          return;
        }
        const correct = select.value === phase.gateAnswer;
        fb.hidden = false;
        fb.textContent = `${correct ? "Confirmed:" : "Review needed — expected " + phase.gateAnswer + ":"} ${phase.gateRationale}`;
        liveEl.textContent = fb.textContent;
      });
    });

    liveEl.textContent = showAll
      ? "Showing all five clinical research phases."
      : `Viewing ${PHASES[activeIndex].label}.`;

    if (focusActiveTab) {
      container.querySelector(`#tab-${PHASES[activeIndex].id}`)?.focus();
    }
  }

  plainBtn.addEventListener("click", () => {
    plainLanguage = !plainLanguage;
    update();
  });

  allBtn.addEventListener("click", () => {
    showAll = !showAll;
    update();
  });

  update();
}
