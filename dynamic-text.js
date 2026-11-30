/*
 * Dynamic Text decode from Kokonut UI by Dorian Baffier.
 * https://kokonutui.com/docs/texts/dynamic-text
 * Copyright (c) 2025 kokonutUI. MIT License.
 * The left-to-right decode is adapted for the wordmark on a static page.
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

const SWAP_EVERY = 0.095;
const FLASH_FOR = 0.075;
function writeCell(cell, char) {
  const node = cell.firstChild;
  if (node && node.nodeValue !== char) {
    node.nodeValue = char;
  }
}

const FIRST_LOCK = 0.32;
const LOCK_STAGGER = 0.16;

function shuffleLetters(chars) {
  const shuffled = [...chars];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function mountDynamicText(root) {
  const target = Array.from(root.textContent);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (target.length < 2) return;

  const interval = Number(root.dataset.dynamicInterval);
  const alphabet = Array.from(root.dataset.dynamicAlphabet || "");
  const layer = document.createElement("span");
  layer.className = "dynamic-text-layer";
  layer.setAttribute("aria-hidden", "true");

  const cells = target.map((char) => {
    const span = document.createElement("span");
    span.textContent = char;
    layer.append(span);
    return span;
  });

  let stepTimer = 0;
  let repeatTimer = 0;
  let started = 0;
  let previousLocked = -1;
  let previousFlash = -1;
  let swapAt = 0;
  const completeAt = FIRST_LOCK + (target.length - 1) * LOCK_STAGGER + FLASH_FOR;

  function canAnimate() {
    return !motion.matches && !document.hidden;
  }

  function stop() {
    clearTimeout(stepTimer);
    clearTimeout(repeatTimer);
    delete root.dataset.decoding;
    layer.remove();
  }

  function scheduleRepeat() {
    if (interval > 0 && canAnimate()) repeatTimer = setTimeout(play, interval);
  }

  function play() {
    if (!canAnimate()) return;
    started = performance.now();
    previousLocked = -1;
    if (previousFlash >= 0) cells[previousFlash].removeAttribute("data-flash");
    previousFlash = -1;
    swapAt = 0;
    layer.style.color = getComputedStyle(root).color;
    root.append(layer);
    root.dataset.decoding = "";
    decode();
  }

  function decode() {
    const elapsed = (performance.now() - started) / 1000;
    if (!canAnimate() || elapsed >= completeAt) {
      stop();
      scheduleRepeat();
      return;
    }

    const locked = Math.min(target.length, Math.max(0, Math.floor((elapsed - FIRST_LOCK) / LOCK_STAGGER) + 1));
    if (locked !== previousLocked || elapsed >= swapAt) {
      const remaining = target.slice(locked);
      const scrambled = alphabet.length
        ? remaining.map(() => alphabet[Math.floor(Math.random() * alphabet.length)])
        : shuffleLetters(remaining);

      cells.forEach((cell, index) => {
        const revealed = index < locked;
        writeCell(cell, revealed ? target[index] : scrambled[index - locked]);
        cell.toggleAttribute("data-scramble", !revealed);
      });
      previousLocked = locked;
      swapAt = elapsed + SWAP_EVERY;
    }

    const flashEnds = FIRST_LOCK + (locked - 1) * LOCK_STAGGER + FLASH_FOR;
    const flash = locked > 0 && elapsed < flashEnds ? locked - 1 : -1;
    if (flash !== previousFlash) {
      if (previousFlash >= 0) cells[previousFlash].removeAttribute("data-flash");
      if (flash >= 0) cells[flash].setAttribute("data-flash", "");
      previousFlash = flash;
    }

    const nextUpdate = Math.min(
      completeAt,
      locked < target.length ? Math.min(swapAt, FIRST_LOCK + locked * LOCK_STAGGER) : Infinity,
      flash >= 0 ? flashEnds : Infinity,
    );
    stepTimer = setTimeout(decode, Math.max(1, Math.ceil((nextUpdate - elapsed) * 1000)));
  }

  function onActivityChange() {
    stop();
    scheduleRepeat();
  }

  document.addEventListener("visibilitychange", onActivityChange);
  motion.addEventListener("change", onActivityChange);
  play();
}

document.querySelectorAll("[data-dynamic-text]").forEach(mountDynamicText);
