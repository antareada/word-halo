const defaults = {
  headline: "CALENDAR",
  words: "appointments, weeks, time, rhythm, schedule, dates, reminders, today, tomorrow, notes, focus, plans",
  headlineSize: 148,
  wordSize: 14,
};

const stage = document.querySelector("#stage");
const headlineInput = document.querySelector("#headline-input");
const wordsInput = document.querySelector("#words-input");
const headlineSize = document.querySelector("#headline-size");
const wordSize = document.querySelector("#word-size");
const headlineDisplay = document.querySelector("#headline-display");
const orbitLayer = document.querySelector("#orbit-layer");
const sizeOutput = document.querySelector("#size-output");
const wordOutput = document.querySelector("#word-output");
const wordCount = document.querySelector("#word-count");
const overlapStatus = document.querySelector("#overlap-status");
const layoutStatus = document.querySelector("#layout-status");

let layoutFrame = 0;

function parseWords() {
  return wordsInput.value.split(",").map((word) => word.trim()).filter(Boolean).slice(0, 24);
}

function angleDistance(a, b) {
  const difference = Math.abs(a - b) % (Math.PI * 2);
  return Math.min(difference, Math.PI * 2 - difference);
}

function rectanglesOverlap(a, b, gap = 7) {
  return !(a.right + gap < b.left || a.left - gap > b.right || a.bottom + gap < b.top || a.top - gap > b.bottom);
}

function getRect(x, y, width, height) {
  return { left: x - width / 2, right: x + width / 2, top: y - height / 2, bottom: y + height / 2 };
}

function placeWords() {
  cancelAnimationFrame(layoutFrame);
  layoutFrame = requestAnimationFrame(() => {
    const startedAt = performance.now();
    const stageRect = stage.getBoundingClientRect();
    const headlineRect = headlineDisplay.getBoundingClientRect();
    const centerX = stageRect.width / 2;
    const centerY = stageRect.height / 2;
    const headlineBox = {
      left: headlineRect.left - stageRect.left,
      right: headlineRect.right - stageRect.left,
      top: headlineRect.top - stageRect.top,
      bottom: headlineRect.bottom - stageRect.top,
    };
    const headlineWidth = headlineBox.right - headlineBox.left;
    const headlineHeight = headlineBox.bottom - headlineBox.top;
    const available = parseWords();

    orbitLayer.innerHTML = "";
    available.forEach((word, index) => {
      const element = document.createElement("span");
      element.className = "orbit-word";
      element.textContent = word;
      element.dataset.index = String(index);
      element.setAttribute("aria-label", `Orbit word: ${word}`);
      orbitLayer.appendChild(element);
    });

    const newWords = [...orbitLayer.children];
    const measurements = newWords.map((element) => ({
      element,
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
    }));
    const placed = [];
    const baseRx = headlineWidth / 2 + 30;
    const baseRy = headlineHeight / 2 + 29;
    const wordTotal = measurements.length;

    measurements.forEach((item, index) => {
      const idealAngle = -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(wordTotal, 1);
      let chosen = null;
      for (let ring = 0; ring < 9 && !chosen; ring += 1) {
        const ringGap = ring * 18;
        for (let attempt = 0; attempt < 180; attempt += 1) {
          const direction = attempt % 2 === 0 ? 1 : -1;
          const turn = Math.ceil(attempt / 2) * (Math.PI / 180) * 3.2 * direction;
          const angle = idealAngle + turn;
          const radiusX = baseRx + item.width / 2 + 13 + ringGap;
          const radiusY = baseRy + item.height / 2 + 13 + ringGap;
          const x = centerX + Math.cos(angle) * radiusX;
          const y = centerY + Math.sin(angle) * radiusY;
          const rect = getRect(x, y, item.width, item.height);
          const inBounds = rect.left >= 12 && rect.right <= stageRect.width - 12 && rect.top >= 22 && rect.bottom <= stageRect.height - 22;
          const clearsHeadline = rect.right < headlineBox.left - 8 || rect.left > headlineBox.right + 8 || rect.bottom < headlineBox.top - 8 || rect.top > headlineBox.bottom + 8;
          const clearsWords = placed.every((other) => !rectanglesOverlap(rect, other.rect));
          if (inBounds && clearsHeadline && clearsWords) {
            chosen = { x, y, rect, angle, radius: ring };
            break;
          }
        }
      }
      if (!chosen) {
        const angle = idealAngle;
        const x = centerX + Math.cos(angle) * (baseRx + item.width / 2 + 28);
        const y = centerY + Math.sin(angle) * (baseRy + item.height / 2 + 28);
        chosen = { x, y, rect: getRect(x, y, item.width, item.height), angle, radius: 9 };
      }
      item.element.style.left = `${chosen.x}px`;
      item.element.style.top = `${chosen.y}px`;
      item.element.style.opacity = "1";
      placed.push({ ...item, ...chosen });
    });

    wordCount.textContent = String(placed.length);
    const hasOverlap = placed.some((item, index) => placed.slice(index + 1).some((other) => rectanglesOverlap(item.rect, other.rect, 0)));
    overlapStatus.textContent = hasOverlap ? "Spacing needs a nudge" : "No overlaps detected";
    overlapStatus.dataset.overlap = String(hasOverlap);
    layoutStatus.innerHTML = `<i></i> Recalculated in ${Math.max(1, Math.round(performance.now() - startedAt))} ms`;
    // Keep a small, inspectable summary for visual QA tools.
    stage.dataset.headlineBounds = `${Math.round(headlineWidth)}x${Math.round(headlineHeight)}`;
    stage.dataset.wordCount = String(placed.length);
  });
}

function update() {
  headlineDisplay.textContent = headlineInput.value.trim() || "TYPE";
  headlineDisplay.style.setProperty("--headline-size", `${headlineSize.value}px`);
  stage.style.setProperty("--orbit-size", `${wordSize.value}px`);
  sizeOutput.textContent = `${headlineSize.value} px`;
  wordOutput.textContent = `${wordSize.value} px`;
  placeWords();
}

function reset() {
  headlineInput.value = defaults.headline;
  wordsInput.value = defaults.words;
  headlineSize.value = defaults.headlineSize;
  wordSize.value = defaults.wordSize;
  update();
}

[headlineInput, wordsInput, headlineSize, wordSize].forEach((control) => {
  control.addEventListener(control.type === "range" ? "input" : "input", update);
});
document.querySelector("#reset-button").addEventListener("click", reset);
new ResizeObserver(placeWords).observe(stage);
window.addEventListener("resize", placeWords);
update();
