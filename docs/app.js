"use strict";
document.documentElement.classList.add("js");

// Published display values from tables/robotwin.tex. Keep reported rounded means
// and gains, especially the author-supplied 240-token row; do not infer precision.
const results = [
  { tokens: 24, baseline: { clean: 77.3, randomized: 75.7, mean: 76.5 }, rare: { clean: 81.9, randomized: 79.7, mean: 80.8 }, gain: 4.3 },
  { tokens: 60, baseline: { clean: 82.7, randomized: 78.8, mean: 80.8 }, rare: { clean: 83.5, randomized: 80.5, mean: 82.0 }, gain: 1.3 },
  { tokens: 112, baseline: { clean: 83.4, randomized: 81.6, mean: 82.5 }, rare: { clean: 84.1, randomized: 84.1, mean: 84.1 }, gain: 1.6 },
  { tokens: 240, baseline: { clean: 83.5, randomized: 83.9, mean: 83.7 }, rare: { clean: 84.7, randomized: 85.2, mean: 85.0 }, gain: 1.3 }
];

const ns = "http://www.w3.org/2000/svg";
function svgNode(tag, attrs, value) {
  const node = document.createElementNS(ns, tag);
  Object.entries(attrs).forEach(([key, val]) => node.setAttribute(key, val));
  if (value !== undefined) node.textContent = value;
  return node;
}

let currentMetric = "mean";
function drawChart(metric) {
  currentMetric = metric;
  const chartWidth = document.getElementById("results-chart").clientWidth || 710;
  const labelSize = Math.max(15, Math.min(34, 14 * 710 / chartWidth));
  const labels = { mean: "Mean", clean: "Clean", randomized: "Randomized" };
  const svg = svgNode("svg", { viewBox: "0 0 710 370", role: "img", "aria-labelledby": "chart-title chart-desc" });
  svg.append(svgNode("title", { id: "chart-title" }, `${labels[metric]} success rate by future-token budget`));
  svg.append(svgNode("desc", { id: "chart-desc" }, results.map(row => `${row.tokens} tokens: RARE ${row.rare[metric].toFixed(1)}%, fine-tuned EfficientWAM ${row.baseline[metric].toFixed(1)}%.`).join(" ")));
  const x = t => 100 + (t - 24) / 216 * 550;
  const y = v => 300 - (v - 74) / 14 * 270;
  const text = (px, py, value, options = {}) => svgNode("text", { x: px, y: py, "font-size": labelSize, fill: "#73707f", "text-anchor": "middle", ...options }, value);
  for (const tick of [74, 77, 80, 83, 86]) {
    svg.append(svgNode("line", { x1: 58, y1: y(tick), x2: 674, y2: y(tick), stroke: "#eeecf4", "stroke-width": 1 }));
    svg.append(text(36, y(tick) + 5, `${tick}`));
  }
  svg.append(text(35, 25, "%"));
  for (const row of results) svg.append(text(x(row.tokens), 328, row.tokens));
  svg.append(text(364, 363, "Future-token budget"));
  for (const [model, color] of [["baseline", "#9995a3"], ["rare", "#725bd3"]]) {
    svg.append(svgNode("polyline", { points: results.map(row => `${x(row.tokens)},${y(row[model][metric])}`).join(" "), fill: "none", stroke: color, "stroke-width": 3.4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    for (const row of results) {
      const px = x(row.tokens), py = y(row[model][metric]);
      const point = model === "rare" ? svgNode("circle", { cx: px, cy: py, r: 6, fill: "#fff", stroke: color, "stroke-width": 3 }) : svgNode("rect", { x: px - 4.5, y: py - 4.5, width: 9, height: 9, fill: color, stroke: "#fff", "stroke-width": 1.5 });
      point.append(svgNode("title", {}, `${model === "rare" ? "RARE" : "Fine-tuned EfficientWAM"}: ${row[model][metric].toFixed(1)}% at ${row.tokens} tokens`));
      svg.append(point, text(px, py + (model === "rare" ? -17 : Math.max(26, labelSize + 6)), row[model][metric].toFixed(1), { fill: model === "rare" ? "#5840b3" : "#787380", "font-weight": model === "rare" ? 650 : 400 }));
    }
  }
  document.getElementById("results-chart").replaceChildren(svg);
}
document.querySelectorAll("[data-metric]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll("[data-metric]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  drawChart(button.dataset.metric);
}));
drawChart("mean");
let chartWidth = document.getElementById("results-chart").clientWidth;
new ResizeObserver(entries => {
  const nextWidth = entries[0].contentRect.width;
  if (Math.abs(nextWidth - chartWidth) > 1) {
    chartWidth = nextWidth;
    drawChart(currentMetric);
  }
}).observe(document.getElementById("results-chart"));

// Interpretations follow the manuscript supplement's Qualitative rollouts section.
// Keep these separate from exported scene metadata; examples are not benchmark estimates.
const rolloutStories = {
  place_empty_cup: {
    title: "Cup placement with a small prediction budget",
    text: "In this rerun, RARE completes the placement with 60 tokens while the released baseline reaches the step limit. Both models succeed with 240 tokens.",
    note: "This earlier visualization is illustrative: the two 60-token outcomes were reversed for the same episode in the complete evaluation."
  },
  stamp_seal: {
    title: "Retaining success at 60 tokens",
    text: "RARE completes stamping at step 44 with 60 tokens, while the released baseline reaches the step limit. Both 240-token models finish at step 46. This example shows a successful low-budget rollout with RARE."
  },
  scan_object: {
    title: "Steering does not recover every low-budget failure",
    text: "Both models fail to complete scanning with 60 tokens. With 240 tokens, both succeed at nearly the same step (56 for RARE, 57 for the baseline). Compare the budgets: this is a shared limitation at 60 tokens."
  },
  handover_mic: {
    title: "A shared failure at 60 tokens",
    text: "Neither model completes the microphone handover with 60 tokens. Both succeed with 240 tokens (RARE at step 79, the baseline at step 80). In this scene, steering alone does not recover success at the smaller budget."
  },
  put_bottles_dustbin: {
    title: "The low-budget failure remains",
    text: "Both models reach the step limit with 60 tokens; both complete bottle disposal at step 159 with 240 tokens. This example shows a remaining limitation: RARE does not make the 60-token configuration sufficient for this rollout."
  },
  blocks_ranking_size: {
    title: "Eventual success, but much longer execution",
    text: "With 60 tokens, RARE finishes sorting at step 707 while the baseline reaches the step limit. Both 240-token models finish at step 195. RARE recovers success here, but the smaller budget comes with much longer execution.",
    note: "The displayed keyframes end at step 195. RARE’s 60-token success happens later, at step 707, and is recorded in the full episode outcome."
  }
};

let tokenBudget = 60;
const scenes = window.RARE_SCENES;
const sceneSelect = document.getElementById("scene-select");
const slider = document.getElementById("frame-slider");
function updateRollout() {
  const scene = scenes.find(item => item.id === sceneSelect.value);
  if (!scene) return;
  const story = rolloutStories[scene.task];
  document.getElementById("scene-story-title").textContent = story.title;
  document.getElementById("scene-story-text").textContent = story.text;
  const storyNote = document.getElementById("scene-story-note");
  storyNote.textContent = story.note || "";
  storyNote.hidden = !story.note;
  const frameIndex = Number(slider.value);
  const step = scene.steps[frameIndex];
  document.getElementById("scene-instruction").textContent = `“${scene.instruction}”`;
  document.getElementById("frame-output").textContent = `t = ${step}`;
  slider.setAttribute("aria-valuetext", `Recorded step ${step}`);
  document.getElementById("frame-ticks").replaceChildren(...scene.steps.map(t => {
    const span = document.createElement("span"); span.textContent = `t = ${t}`; return span;
  }));
  const keys = { baseline: tokenBudget === 60 ? "rt" : "dense", rare: tokenBudget === 60 ? "ours" : "ours240" };
  for (const [model, key] of Object.entries(keys)) {
    const outcome = scene.outcomes[key];
    const img = document.getElementById(`${model}-frame`);
    const name = model === "rare" ? "RARE" : "Released EfficientWAM";
    img.src = scene.frames[key][frameIndex];
    img.alt = `${name}, ${tokenBudget} future tokens, ${scene.task.replaceAll("_", " ")} at recorded step ${Math.min(step, outcome.last_step)}`;
    const badge = document.getElementById(`${model}-outcome`);
    badge.textContent = `${outcome.success ? "Success" : "Step limit"} · t = ${outcome.last_step}`;
    badge.className = `outcome ${outcome.success ? "success" : "failure"}`;
    document.getElementById(`${model}-step`).textContent = outcome.success && step > outcome.last_step ? `Final observation · t = ${outcome.last_step}` : `Recorded step t = ${step}`;
  }
  const baseline = scene.outcomes[keys.baseline], rare = scene.outcomes[keys.rare];
  document.getElementById("scene-description").textContent = `At ${tokenBudget} tokens, RARE ${rare.success ? `succeeds at t = ${rare.last_step}` : "reaches the step limit"}; released EfficientWAM ${baseline.success ? `succeeds at t = ${baseline.last_step}` : "reaches the step limit"}.`;
}
sceneSelect.addEventListener("change", updateRollout);
slider.addEventListener("input", updateRollout);
document.querySelectorAll("[data-budget]").forEach(button => button.addEventListener("click", () => {
  tokenBudget = Number(button.dataset.budget);
  document.querySelectorAll("[data-budget]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  updateRollout();
}));
updateRollout();

document.getElementById("copy-citation").addEventListener("click", async () => {
  const code = document.getElementById("bibtex");
  const status = document.getElementById("copy-status");
  try {
    await navigator.clipboard.writeText(code.textContent);
    status.textContent = "BibTeX copied to clipboard.";
  } catch {
    const range = document.createRange(); range.selectNodeContents(code);
    const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
    status.textContent = "BibTeX selected. Use your browser’s copy command, or download the .bib file.";
  }
});
