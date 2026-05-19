const palette = {
  calm: "#F56BAE",
  tension: "#F6B332",
  freedom: "#8BCB5A",
  open: "#D9D9E3",
  defense: "#1A1A1A"
};

const allMoods = ["calm", "tension", "freedom", "open", "defense"];

const moodConfig = {
  calm: { folds: [4, 8], ring: "outer", mirror: false, sharp: false },
  tension: { folds: [8, 6], ring: "core", mirror: false, sharp: true },
  freedom: { folds: [4], ring: "mid", mirror: true, sharp: false },
  open: { folds: [6, 8], ring: "mid", mirror: false, sharp: false },
  defense: { folds: [4, 8], ring: "core", mirror: true, sharp: true }
};

const params = new URLSearchParams(window.location.search);
const selected = (params.get("moods") || "")
  .split(",")
  .map((item) => item.trim().toLowerCase())
  .filter((item) => allMoods.includes(item));
const selectedMoods = selected.length ? selected : ["calm"];

document.getElementById("selected-moods").textContent =
  "Selected moods: " + selectedMoods.join(", ");

const replyEl = document.getElementById("mood-reply");
if (replyEl) {
  replyEl.textContent =
    "Based on your selection, here is your personal logo. Use Regenerate for another symmetric layout, or Back to choose again.";
}

let currentSeed = 48291;

function seededChoice(seed, salt, options) {
  const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  const t = x - Math.floor(x);
  return options[Math.floor(t * options.length)];
}

function drawCalm(p, baseR) {
  p.noStroke();
  p.fill(palette.calm);
  for (let i = 0; i < 4; i += 1) {
    p.push();
    p.rotate((p.TWO_PI / 4) * i);
    p.ellipse(baseR * 0.75, 0, baseR * 1.15, baseR * 0.75);
    p.pop();
  }
}

function drawTension(p, baseR) {
  p.noStroke();
  p.fill(palette.tension);
  p.beginShape();
  const points = 24;
  for (let i = 0; i < points; i += 1) {
    const angle = (p.TWO_PI * i) / points;
    const r = i % 2 === 0 ? baseR * 1.35 : baseR * 0.46;
    p.vertex(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  p.endShape(p.CLOSE);
}

function drawFreedom(p, baseR) {
  p.stroke(palette.freedom);
  p.strokeWeight(baseR * 0.22);
  p.noFill();
  p.strokeCap(p.ROUND);
  p.beginShape();
  p.curveVertex(-baseR * 0.85, -baseR * 0.1);
  p.curveVertex(-baseR * 0.55, -baseR * 0.95);
  p.curveVertex(baseR * 0.55, baseR * 0.95);
  p.curveVertex(baseR * 0.85, baseR * 0.1);
  p.endShape();
  p.beginShape();
  p.curveVertex(-baseR * 0.85, baseR * 0.1);
  p.curveVertex(-baseR * 0.55, baseR * 0.95);
  p.curveVertex(baseR * 0.55, -baseR * 0.95);
  p.curveVertex(baseR * 0.85, -baseR * 0.1);
  p.endShape();
}

function drawOpen(p, baseR) {
  p.stroke(palette.open);
  p.strokeCap(p.ROUND);
  p.strokeWeight(baseR * 0.2);
  for (let i = 0; i < 6; i += 1) {
    const angle = (p.TWO_PI / 6) * i;
    p.line(0, 0, Math.cos(angle) * baseR * 1.05, Math.sin(angle) * baseR * 1.05);
  }
}

function drawDefense(p, baseR) {
  p.noStroke();
  p.fill(palette.defense);
  p.beginShape();
  const points = 8;
  for (let i = 0; i < points; i += 1) {
    const a = (p.TWO_PI / points) * i;
    const r = i % 2 === 0 ? baseR * 0.95 : baseR * 0.7;
    p.vertex(Math.cos(a) * r, Math.sin(a) * r);
  }
  p.endShape(p.CLOSE);
}

const drawFns = {
  calm: drawCalm,
  tension: drawTension,
  freedom: drawFreedom,
  open: drawOpen,
  defense: drawDefense
};

function drawIcon(p, mood, size) {
  const fn = drawFns[mood];
  if (fn) fn(p, size);
}

function withAlpha(p, alpha, drawCall) {
  const prev = p.drawingContext.globalAlpha;
  p.drawingContext.globalAlpha = alpha;
  drawCall();
  p.drawingContext.globalAlpha = prev;
}

/** Single icon at current origin (0,0), optional mirror */
function placeIcon(p, mood, size, mirrorH, mirrorV) {
  p.push();
  if (mirrorH) p.scale(-1, 1);
  if (mirrorV) p.scale(1, -1);
  drawIcon(p, mood, size);
  p.pop();
}

/**
 * Radial ring: N copies rotated evenly around center (cx, cy).
 * Icons sit on orbit at equal spacing; each aligned to radiate outward.
 */
function drawRadialRing(p, cx, cy, mood, orbit, size, folds, startAngle, opts) {
  const mirrorH = opts.mirrorH || false;
  const mirrorV = opts.mirrorV || false;
  const alpha = opts.alpha !== undefined ? opts.alpha : 1;
  const iconSpin = opts.iconSpin || 0;

  for (let i = 0; i < folds; i += 1) {
    const angle = startAngle + (p.TWO_PI / folds) * i;
    p.push();
    p.translate(cx, cy);
    p.rotate(angle);
    p.translate(orbit, 0);
    p.rotate(iconSpin);
    withAlpha(p, alpha, () => {
      placeIcon(p, mood, size, mirrorH, mirrorV);
    });
    p.pop();
  }
}

/** Center stack: layered overlap for density / soft blend */
function drawCenterStack(p, cx, cy, moods, baseSize, alpha) {
  moods.forEach((mood, index) => {
    const cfg = moodConfig[mood];
    const scale = 1 - index * 0.06;
    const mirrorH = cfg.mirror && index % 2 === 0;
    const mirrorV = cfg.mirror && index % 2 === 1;
    p.push();
    p.translate(cx, cy);
    if (index > 0) p.rotate((p.PI / 180) * (45 * index));
    withAlpha(p, alpha, () => {
      placeIcon(p, mood, baseSize * scale, mirrorH, mirrorV);
    });
    p.pop();
  });
}

/** Sort moods for ring order: soft outer → sharp core in layout planning */
function sortMoodsForRings(moods) {
  const order = { outer: 0, mid: 1, core: 2 };
  return [...moods].sort(
    (a, b) => order[moodConfig[a].ring] - order[moodConfig[b].ring]
  );
}

function buildCompositionPlan(moods, seed) {
  const sorted = sortMoodsForRings(moods);
  const count = sorted.length;
  const startAngle = seededChoice(seed, 1, [0, Math.PI / 4, Math.PI / 6]);

  const layers = [];

  if (count === 1) {
    const mood = sorted[0];
    const folds = seededChoice(seed, 2, moodConfig[mood].folds);
    layers.push({ type: "center", moods: [mood], size: 0.2, alpha: 1 });
    layers.push({
      type: "ring",
      mood,
      folds,
      orbit: 0.14,
      size: 0.17,
      alpha: 0.72,
      mirror: moodConfig[mood].mirror
    });
    if (folds >= 6) {
      layers.push({
        type: "ring",
        mood,
        folds: folds === 8 ? 8 : 6,
        orbit: 0.28,
        size: 0.19,
        alpha: 0.55,
        mirror: false
      });
    } else {
      layers.push({
        type: "ring",
        mood,
        folds: 8,
        orbit: 0.3,
        size: 0.18,
        alpha: 0.5,
        mirror: moodConfig[mood].mirror
      });
    }
    return { layers, startAngle };
  }

  const coreMoods = sorted.filter((m) => moodConfig[m].ring === "core");
  const stackMoods = sorted.length <= 3 ? sorted : coreMoods.length ? coreMoods : sorted.slice(0, 2);

  layers.push({
    type: "stack",
    moods: stackMoods,
    size: sorted.length <= 3 ? 0.12 : 0.14,
    alpha: 0.58
  });

  const maxOrbit = 0.32;
  const orbitStep = maxOrbit / (sorted.length + 1);

  sorted.forEach((mood, index) => {
    const cfg = moodConfig[mood];
    const folds = seededChoice(seed, 10 + index, cfg.folds);
    const orbit = orbitStep * (index + 1.2);
    const size = 0.12 + (sorted.length - index) * 0.015;
    layers.push({
      type: "ring",
      mood,
      folds,
      orbit,
      size,
      alpha: 0.5 + index * 0.08,
      mirror: cfg.mirror
    });
  });

  return { layers, startAngle };
}

function renderComposition(p) {
  p.randomSeed(currentSeed);
  const plan = buildCompositionPlan(selectedMoods, currentSeed);
  const cx = p.width / 2;
  const cy = p.height / 2;
  const unit = Math.min(p.width, p.height) * 0.42;

  p.background("#1A1A1A");

  plan.layers.forEach((layer, layerIndex) => {
    if (layer.type === "center") {
      p.push();
      p.translate(cx, cy);
      withAlpha(p, layer.alpha, () => {
        placeIcon(p, layer.moods[0], unit * layer.size, false, false);
      });
      p.pop();
      return;
    }

    if (layer.type === "stack") {
      if (layer.moods.length === 0) return;
      drawCenterStack(p, cx, cy, layer.moods, unit * layer.size, layer.alpha);
      return;
    }

    if (layer.type === "ring") {
      const orbitPx = unit * layer.orbit;
      const sizePx = unit * layer.size;
      const angleOffset = plan.startAngle + layerIndex * (p.PI / 180) * 15;
      drawRadialRing(p, cx, cy, layer.mood, orbitPx, sizePx, layer.folds, angleOffset, {
        alpha: layer.alpha,
        mirrorH: layer.mirror,
        mirrorV: false,
        iconSpin: p.HALF_PI
      });
    }
  });
}

let p5Instance = null;

p5Instance = new p5((p) => {
  p.setup = () => {
    const c = p.createCanvas(600, 600);
    c.parent("logo-canvas");
    renderComposition(p);
  };

  p.draw = () => {};
});

document.getElementById("regenerate-btn").addEventListener("click", () => {
  currentSeed = (currentSeed + 137) % 100000;
  if (p5Instance) renderComposition(p5Instance);
});

document.getElementById("back-btn").addEventListener("click", () => {
  window.location.href = "index.html";
});
