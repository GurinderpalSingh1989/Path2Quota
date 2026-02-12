const reps = [
  { name: "Rep 1", quota: 100000, won: 42000, commit: 30000, bestCase: 35000, discovery: 9, demoClose: 24 },
  { name: "Rep 2", quota: 100000, won: 56000, commit: 26000, bestCase: 19000, discovery: 8, demoClose: 31 },
  { name: "Rep 3", quota: 100000, won: 35000, commit: 19000, bestCase: 36000, discovery: 6, demoClose: 21 },
  { name: "Rep 4", quota: 100000, won: 65000, commit: 21000, bestCase: 17000, discovery: 10, demoClose: 33 },
  { name: "Rep 5", quota: 100000, won: 28000, commit: 24000, bestCase: 41000, discovery: 7, demoClose: 19 },
  { name: "Rep 6", quota: 100000, won: 52000, commit: 29000, bestCase: 23000, discovery: 8, demoClose: 29 },
  { name: "Rep 7", quota: 100000, won: 46000, commit: 27000, bestCase: 28000, discovery: 11, demoClose: 26 }
];

const repTableBody = document.querySelector("#repTable tbody");
const repTemplate = document.getElementById("repRowTemplate");
const summaryEl = document.getElementById("summary");
const repInsightsEl = document.getElementById("repInsights");

function money(v) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
}

function renderTable() {
  repTableBody.innerHTML = "";

  reps.forEach((rep, index) => {
    const row = repTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector(".rep-name").textContent = rep.name;

    row.querySelectorAll("input").forEach((input) => {
      const field = input.dataset.field;
      input.value = rep[field];
      input.addEventListener("input", () => {
        reps[index][field] = Number(input.value || 0);
      });
    });

    repTableBody.appendChild(row);
  });
}

function classify(rep, daysLeft, salesCycle) {
  const likely = rep.won + rep.commit;
  const stretch = likely + rep.bestCase * 0.45;
  const attainment = likely / rep.quota;
  const needed = Math.max(rep.quota - likely, 0);

  let status = "good";
  let message = "On pace. Focus on de-risking commit deals and protecting margin.";

  if (attainment < 0.85) {
    status = "bad";
    const extraDiscovery = Math.ceil((needed / Math.max(rep.demoClose, 1) / 100) / 12000);
    message = `At risk by ${money(needed)}. Add ~${extraDiscovery} net-new discovery calls and move at least 2 best-case deals forward.`;
  } else if (attainment < 1) {
    status = "warn";
    message = `Close to target. Need ${money(needed)} more likely revenue. Prioritize multi-threading and next-step discipline in Gong call reviews.`;
  }

  if (daysLeft < 7 && salesCycle > 30 && status !== "good") {
    message += " With limited days left, focus on late-stage acceleration over top-of-funnel creation.";
  }

  return { likely, stretch, attainment, needed, status, message };
}

function metricCard(label, value) {
  const el = document.createElement("div");
  el.className = "metric";
  el.innerHTML = `<div class="label">${label}</div><div class="value">${value}</div>`;
  return el;
}

function recalculate() {
  const daysLeft = Number(document.getElementById("daysLeft").value || 0);
  const salesCycle = Number(document.getElementById("salesCycle").value || 45);
  const teamQuota = Number(document.getElementById("teamQuota").value || 0);

  const analyzed = reps.map((r) => ({ ...r, analysis: classify(r, daysLeft, salesCycle) }));
  const teamLikely = analyzed.reduce((sum, rep) => sum + rep.analysis.likely, 0);
  const teamStretch = analyzed.reduce((sum, rep) => sum + rep.analysis.stretch, 0);
  const teamAttainment = teamQuota === 0 ? 0 : teamLikely / teamQuota;
  const atRiskCount = analyzed.filter((r) => r.analysis.status === "bad").length;
  const avgDemoClose = analyzed.reduce((sum, rep) => sum + rep.demoClose, 0) / analyzed.length;

  summaryEl.innerHTML = "";
  summaryEl.append(
    metricCard("Team Likely", money(teamLikely)),
    metricCard("Team Stretch", money(teamStretch)),
    metricCard("Likely Attainment", `${Math.round(teamAttainment * 100)}%`),
    metricCard("Reps At Risk", String(atRiskCount)),
    metricCard("Avg Demo→Close", `${Math.round(avgDemoClose)}%`),
    metricCard("Days Left", String(daysLeft))
  );

  repInsightsEl.innerHTML = "";
  analyzed.forEach((rep) => {
    const card = document.createElement("article");
    card.className = `rep-card ${rep.analysis.status}`;
    card.innerHTML = `
      <strong>${rep.name}</strong> — Likely: ${money(rep.analysis.likely)} (${Math.round(rep.analysis.attainment * 100)}% of quota)<br />
      <span>${rep.analysis.message}</span>
    `;
    repInsightsEl.append(card);
  });
}

renderTable();
recalculate();

document.getElementById("recalc").addEventListener("click", recalculate);
