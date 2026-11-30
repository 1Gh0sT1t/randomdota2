/*
 * Shadow Text renderer from Kokonut UI by Dorian Baffier.
 * https://kokonutui.com/docs/texts/shadow-text
 * Copyright (c) 2025 kokonutUI. MIT License.
 * The shadow renderer is adapted for native headings on a static page.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const NEAR = 160;
const EASE = 0.14;
const FRAME_MS = 1000 / 60;
const MAX_STEPS = 12;
function sunAt(date) {
    const hours = date.getHours() + date.getMinutes() / 60;
    const t = (hours - 6) / 14;
    if (t < 0 || t > 1) {
        return {
            x: 0.5,
            height: 0.7,
            strength: 0.35
        };
    }
    return {
        x: t,
        height: Math.sin(Math.PI * t),
        strength: 1
    };
}
function cast(dx, dy, strength) {
    const length = Math.hypot(dx, dy);
    if (length < 0.5 || strength < 0.01) {
        return "none";
    }
    const steps = Math.round(Math.min(MAX_STEPS, Math.max(4, length / 5)));
    const spacing = length / steps;
    const parts = [];
    for(let i = 1; i <= steps; i++){
        const f = i / steps;
        const blur = Math.max(spacing * 0.95, 0.3 + f * length * 0.08);
        const alpha = strength * (3.6 / steps) * (1 - f) ** 1.6;
        parts.push(`${(dx * f).toFixed(1)}px ${(dy * f).toFixed(1)}px ${blur.toFixed(1)}px rgb(var(--shadow) / calc(var(--shadow-strength) * ${alpha.toFixed(3)}))`);
    }
    return parts.join(",");
}

function wrapLetters(root) {
  root.setAttribute("aria-label", root.textContent.trim());
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  visual.append(...root.childNodes);

  const textNodes = [];
  const walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  const letters = [];
  for (const node of textNodes) {
    const parts = document.createDocumentFragment();
    for (const token of node.data.split(/(\s+)/u)) {
      if (!token) continue;
      if (/^\s+$/u.test(token)) {
        parts.append(token);
        continue;
      }

      const word = document.createElement("span");
      word.className = "shadow-text-word";
      for (const character of token) {
        const letter = document.createElement("span");
        letter.className = "shadow-text-letter";
        letter.dataset.shadowLetter = character;
        letter.textContent = character;
        letters.push(letter);
        word.append(letter);
      }
      parts.append(word);
    }
    node.replaceWith(parts);
  }

  root.append(visual);
  return letters;
}

function mountShadowText(root) {
  const letters = wrapLetters(root);
  const reach = Number(root.dataset.shadowReach) || 1.1;
  const clock = root.dataset.shadowClock !== "false";
  const interactive = root.dataset.shadowInteractive !== "false";
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let centers = [];
  let box;
  let size = 16;
  let pointer = null;
  let frameId = 0;
  let lastFrame = 0;
  let needsMeasure = true;
  let needsAim = true;
  let goal = [];
  const current = letters.map(() => ({ x: 0, y: 0, s: 0, paintX: 0, paintY: 0, paintS: 0 }));

  function measure() {
    box = root.getBoundingClientRect();
    size = Number.parseFloat(getComputedStyle(root).fontSize) || 16;
    centers = letters.map((letter) => {
      const rect = letter.getBoundingClientRect();
      return {
        x: rect.left - box.left + rect.width / 2,
        y: rect.top - box.top + rect.height * 0.6,
      };
    });
  }

  function near(x, y) {
    return x > box.left - NEAR && x < box.right + NEAR &&
      y > box.top - NEAR && y < box.bottom + NEAR;
  }

  function aim() {
    const hasPointer = pointer && near(pointer.x, pointer.y);
    const longest = reach * size;
    const sun = clock ? sunAt(new Date()) : { x: 0.55, height: 0.85, strength: 1 };
    const light = hasPointer
      ? { x: pointer.x - box.left, y: pointer.y - box.top }
      : { x: box.width * (sun.x * 1.6 - 0.3), y: -box.height * 3 };
    const sunLength = longest * (0.18 + (1 - sun.height) * 0.82);

    goal = centers.map((center) => {
      const dx = center.x - light.x;
      const dy = center.y - light.y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const length = hasPointer ? Math.min(longest, distance * 0.22) : sunLength;
      return {
        x: (dx / distance) * length,
        y: (dy / distance) * length,
        s: hasPointer ? 1 : sun.strength,
      };
    });
  }

  function frame(now) {
    frameId = 0;
    const elapsed = lastFrame ? now - lastFrame : FRAME_MS;
    if (elapsed + .75 < FRAME_MS) {
      frameId = requestAnimationFrame(frame);
      return;
    }
    lastFrame = now;
    if (needsMeasure) {
      measure();
      needsMeasure = false;
    }
    if (needsAim) {
      aim();
      needsAim = false;
    }
    let moving = false;
    const ease = motion.matches ? 1 : 1 - (1 - EASE) ** (elapsed / FRAME_MS);

    for (let i = 0; i < letters.length; i++) {
      const from = current[i];
      const to = goal[i];
      from.x += (to.x - from.x) * ease;
      from.y += (to.y - from.y) * ease;
      from.s += (to.s - from.s) * ease;

      if (Math.abs(to.x - from.x) > 0.05 ||
          Math.abs(to.y - from.y) > 0.05 ||
          Math.abs(to.s - from.s) > 0.002) {
        moving = true;
      }
      const paintX = Math.round(from.x * 2) / 2;
      const paintY = Math.round(from.y * 2) / 2;
      const paintS = Math.round(from.s * 50) / 50;
      if (paintX !== from.paintX || paintY !== from.paintY || paintS !== from.paintS) {
        from.paintX = paintX;
        from.paintY = paintY;
        from.paintS = paintS;
        letters[i].style.setProperty("--letter-shadow", cast(paintX, paintY, paintS));
      }
    }

    if (moving) frameId = requestAnimationFrame(frame);
    else lastFrame = 0;
  }

  function update() {
    needsAim = true;
    if (!frameId) frameId = requestAnimationFrame(frame);
  }

  function resize() {
    needsMeasure = true;
    update();
  }
  resize();
  new ResizeObserver(resize).observe(root);
  document.fonts?.ready.then(resize);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", () => {
    needsMeasure = true;
    if (pointer) update();
  }, { passive: true });

  if (clock) window.setInterval(update, 30_000);
  if (!interactive) return;

  function releasePointer() {
    if (!pointer) return;
    pointer = null;
    update();
  }
  window.addEventListener("pointermove", (event) => {
    if (motion.matches || event.pointerType === "touch") return;
    if (box && !needsMeasure && !near(event.clientX, event.clientY)) {
      releasePointer();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    update();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", releasePointer);
  window.addEventListener("pointercancel", releasePointer);
  motion.addEventListener("change", releasePointer);
}

document.querySelectorAll("[data-shadow-text]").forEach(mountShadowText);
