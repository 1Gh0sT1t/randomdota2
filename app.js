const attributeColors = ['#754037', '#375d48', '#3d5477', '#604472'];

// Valve roster: https://www.dota2.com/datafeed/herolist?language=english
const heroes = [
  ['abaddon', 'Abaddon', 3],
  ['alchemist', 'Alchemist', 0],
  ['ancient_apparition', 'Ancient Apparition', 2],
  ['antimage', 'Anti-Mage', 1],
  ['arc_warden', 'Arc Warden', 3],
  ['axe', 'Axe', 0],
  ['bane', 'Bane', 3],
  ['batrider', 'Batrider', 3],
  ['beastmaster', 'Beastmaster', 3],
  ['bloodseeker', 'Bloodseeker', 1],
  ['bounty_hunter', 'Bounty Hunter', 1],
  ['brewmaster', 'Brewmaster', 3],
  ['bristleback', 'Bristleback', 0],
  ['broodmother', 'Broodmother', 1],
  ['centaur', 'Centaur Warrunner', 0],
  ['chaos_knight', 'Chaos Knight', 0],
  ['chen', 'Chen', 2],
  ['clinkz', 'Clinkz', 1],
  ['rattletrap', 'Clockwerk', 0],
  ['crystal_maiden', 'Crystal Maiden', 2],
  ['dark_seer', 'Dark Seer', 2],
  ['dark_willow', 'Dark Willow', 2],
  ['dawnbreaker', 'Dawnbreaker', 0],
  ['dazzle', 'Dazzle', 3],
  ['death_prophet', 'Death Prophet', 3],
  ['disruptor', 'Disruptor', 2],
  ['doom_bringer', 'Doom', 0],
  ['dragon_knight', 'Dragon Knight', 0],
  ['drow_ranger', 'Drow Ranger', 1],
  ['earth_spirit', 'Earth Spirit', 0],
  ['earthshaker', 'Earthshaker', 0],
  ['elder_titan', 'Elder Titan', 0],
  ['ember_spirit', 'Ember Spirit', 1],
  ['enchantress', 'Enchantress', 2],
  ['enigma', 'Enigma', 3],
  ['faceless_void', 'Faceless Void', 1],
  ['grimstroke', 'Grimstroke', 2],
  ['gyrocopter', 'Gyrocopter', 1],
  ['hoodwink', 'Hoodwink', 1],
  ['huskar', 'Huskar', 0],
  ['invoker', 'Invoker', 2],
  ['wisp', 'Io', 3],
  ['jakiro', 'Jakiro', 2],
  ['juggernaut', 'Juggernaut', 1],
  ['keeper_of_the_light', 'Keeper of the Light', 2],
  ['kez', 'Kez', 1],
  ['kunkka', 'Kunkka', 0],
  ['largo', 'Largo', 0],
  ['legion_commander', 'Legion Commander', 0],
  ['leshrac', 'Leshrac', 2],
  ['lich', 'Lich', 2],
  ['life_stealer', 'Lifestealer', 0],
  ['lina', 'Lina', 2],
  ['lion', 'Lion', 2],
  ['lone_druid', 'Lone Druid', 1],
  ['luna', 'Luna', 1],
  ['lycan', 'Lycan', 0],
  ['magnataur', 'Magnus', 3],
  ['marci', 'Marci', 3],
  ['mars', 'Mars', 0],
  ['medusa', 'Medusa', 1],
  ['meepo', 'Meepo', 3],
  ['mirana', 'Mirana', 1],
  ['monkey_king', 'Monkey King', 1],
  ['morphling', 'Morphling', 1],
  ['muerta', 'Muerta', 2],
  ['naga_siren', 'Naga Siren', 1],
  ['furion', "Nature's Prophet", 3],
  ['necrolyte', 'Necrophos', 2],
  ['night_stalker', 'Night Stalker', 0],
  ['nyx_assassin', 'Nyx Assassin', 3],
  ['ogre_magi', 'Ogre Magi', 0],
  ['omniknight', 'Omniknight', 0],
  ['oracle', 'Oracle', 2],
  ['obsidian_destroyer', 'Outworld Destroyer', 2],
  ['pangolier', 'Pangolier', 3],
  ['phantom_assassin', 'Phantom Assassin', 1],
  ['phantom_lancer', 'Phantom Lancer', 1],
  ['phoenix', 'Phoenix', 0],
  ['primal_beast', 'Primal Beast', 0],
  ['puck', 'Puck', 2],
  ['pudge', 'Pudge', 0],
  ['pugna', 'Pugna', 2],
  ['queenofpain', 'Queen of Pain', 2],
  ['razor', 'Razor', 1],
  ['riki', 'Riki', 1],
  ['ringmaster', 'Ringmaster', 2],
  ['rubick', 'Rubick', 2],
  ['sand_king', 'Sand King', 3],
  ['shadow_demon', 'Shadow Demon', 2],
  ['nevermore', 'Shadow Fiend', 1],
  ['shadow_shaman', 'Shadow Shaman', 2],
  ['silencer', 'Silencer', 2],
  ['skywrath_mage', 'Skywrath Mage', 2],
  ['slardar', 'Slardar', 0],
  ['slark', 'Slark', 1],
  ['snapfire', 'Snapfire', 3],
  ['sniper', 'Sniper', 1],
  ['spectre', 'Spectre', 1],
  ['spirit_breaker', 'Spirit Breaker', 0],
  ['storm_spirit', 'Storm Spirit', 2],
  ['sven', 'Sven', 0],
  ['techies', 'Techies', 3],
  ['templar_assassin', 'Templar Assassin', 1],
  ['terrorblade', 'Terrorblade', 1],
  ['tidehunter', 'Tidehunter', 0],
  ['shredder', 'Timbersaw', 0],
  ['tinker', 'Tinker', 2],
  ['tiny', 'Tiny', 0],
  ['treant', 'Treant Protector', 0],
  ['troll_warlord', 'Troll Warlord', 1],
  ['tusk', 'Tusk', 0],
  ['abyssal_underlord', 'Underlord', 0],
  ['undying', 'Undying', 0],
  ['ursa', 'Ursa', 1],
  ['vengefulspirit', 'Vengeful Spirit', 1],
  ['venomancer', 'Venomancer', 3],
  ['viper', 'Viper', 1],
  ['visage', 'Visage', 3],
  ['void_spirit', 'Void Spirit', 3],
  ['warlock', 'Warlock', 2],
  ['weaver', 'Weaver', 1],
  ['windrunner', 'Windranger', 3],
  ['winter_wyvern', 'Winter Wyvern', 2],
  ['witch_doctor', 'Witch Doctor', 2],
  ['skeleton_king', 'Wraith King', 0],
  ['zuus', 'Zeus', 2],
].map(([id, name, attribute]) => ({ id, name, color: attributeColors[attribute] }));

const portraitBase = 'https://cdn.steamstatic.com/apps/dota2/images/dota_react/heroes/';
const track = document.querySelector('#track');
const reelScene = track.closest('.ink-scene');
const hand = document.querySelector('#swipe-hand');
const rollButton = document.querySelector('#roll');
const rollLabel = document.querySelector('#roll-label');
const status = document.querySelector('#status');
const template = document.querySelector('#card-template');
const resultTools = document.querySelector('#result-tools');
const shareMenu = document.querySelector('#share-menu');
const shareStatus = document.querySelector('#share-status');
const copyField = document.querySelector('#share-copy-field');
const reactionButton = document.querySelector('#result-reaction');
const reactionCount = document.querySelector('#reaction-count');
const reactionStatus = document.querySelector('#reaction-status');
const isLocalPreview = ['localhost', '127.0.0.1'].includes(location.hostname);
const reactionApi = document.querySelector('meta[name="reaction-api"]').content.trim() ||
  (isLocalPreview ? 'http://127.0.0.1:4174' : '');
const canonicalUrl = document.querySelector('link[rel="canonical"]').href;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const heroesById = new Map(heroes.map(hero => [hero.id, hero]));
const shareServices = {
  vk: 'https://vk.com/share.php',
  telegram: 'https://t.me/share/url',
  x: 'https://twitter.com/intent/tweet',
};
const startingHeroes = ['phantom_assassin', 'juggernaut', 'lina', 'axe', 'puck', 'invoker']
  .map(id => heroesById.get(id));
const reelRadius = 5;
const restingCardCount = reelRadius * 2 + 1;
const likedHeroes = new Set();
const pendingVotes = new Set();
const voteIds = new Map();
const countFormat = new Intl.NumberFormat('ru-RU');
const deferredPortraits = new Set();

try {
  const saved = JSON.parse(localStorage.getItem('liked-roll-heroes') || '[]');
  if (Array.isArray(saved)) {
    saved.filter(id => heroesById.has(id)).forEach(id => likedHeroes.add(id));
  }
} catch {
  // The reaction still works for the current visit if storage is unavailable.
}

let busy = false;
let currentHero = null;
let resultUrl = '';
let nextRoll = null;
let reactionReadVersion = 0;

document.querySelector('#hero-count').textContent = `Героев в пуле · ${heroes.length}`;

function makeCard(hero) {
  const slot = document.importNode(template.content.firstElementChild, true);
  const card = slot.querySelector('.card');
  const portrait = slot.querySelector('img');
  const initials = slot.querySelector('.card-initials');
  const name = slot.querySelector('.card-name');

  if (hero) {
    slot.dataset.hero = hero.id;
    slot.style.setProperty('--card-color', hero.color);
    initials.textContent = hero.name.split(/[- ]/).map(word => word[0]).join('').slice(0, 2);
    name.textContent = hero.name;
    portrait.addEventListener('load', async () => {
      await portrait.decode().catch(() => {});
      if (slot.isConnected && reelScene.hasAttribute('data-rolling')) {
        deferredPortraits.add(portrait);
      } else {
        portrait.dataset.ready = '';
      }
    }, { once: true });
    portrait.addEventListener('error', () => { portrait.hidden = true; }, { once: true });
    portrait.src = `${portraitBase}${hero.id}.png`;
  } else {
    card.classList.add('placeholder');
    portrait.hidden = true;
    initials.textContent = '?';
    name.textContent = 'Твой герой';
  }

  return slot;
}

function positionTrack(index) {
  track.style.setProperty('--track-index', index);
}

function trackTransform(index) {
  return `translate3d(calc(${-(index + .5)} * var(--seat-width)), 0, 0)`;
}

function showcase(index, caption) {
  const slot = track.children[index];
  slot.classList.add('featured');
  slot.querySelector('.card-tag').textContent = caption;
  positionTrack(index);
  track.classList.add('reveal');

  if (!slot.dataset.hero) return;
  let tiltFrame = 0;
  let pointerX = 0;
  let pointerY = 0;

  function updateTilt() {
    tiltFrame = 0;
    if (reduceMotion.matches || !slot.classList.contains('featured') || busy) return;
    const rect = slot.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (pointerX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (pointerY - rect.top) / rect.height));
    slot.style.setProperty('--tilt-x', `${(0.5 - y) * 40}deg`);
    slot.style.setProperty('--tilt-y', `${(x - 0.5) * 20}deg`);
    slot.style.setProperty('--card-light-x', `${(x - 0.5) * rect.width}px`);
    slot.style.setProperty('--card-light-y', `${(y - 0.5) * rect.height}px`);
    slot.classList.add('is-tilting');
  }

  slot.addEventListener('pointermove', (event) => {
    if (reduceMotion.matches || event.pointerType === 'touch' || busy) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!tiltFrame) tiltFrame = requestAnimationFrame(updateTilt);
  }, { passive: true });
  slot.addEventListener('pointerleave', () => {
    cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    slot.classList.remove('is-tilting');
  });
}

function visibleLineup() {
  return [...track.children].map(slot => heroesById.get(slot.dataset.hero) ?? null);
}

function pickNeighbors(hero, count, previousLineup) {
  const excluded = new Set([hero, ...previousLineup]);
  const pool = heroes.filter(candidate => !excluded.has(candidate));
  return Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}

function renderResting(hero = null, caption = hero ? 'Выпал герой' : '') {
  const candidates = hero ? pickNeighbors(hero, reelRadius * 2, visibleLineup()) : startingHeroes;
  const extra = hero ? [] : pickNeighbors(null, reelRadius * 2 - startingHeroes.length, startingHeroes);
  const middle = candidates.length / 2;
  const edge = extra.length / 2;
  const lineup = [
    ...extra.slice(0, edge), ...candidates.slice(0, middle),
    hero,
    ...candidates.slice(middle), ...extra.slice(edge),
  ];

  track.classList.remove('reveal');
  track.replaceChildren(...lineup.map(makeCard));
  showcase(reelRadius, caption);
}

function randomHero() {
  return heroes[Math.floor(Math.random() * heroes.length)];
}

function prepareRoll(hero) {
  const neighbors = pickNeighbors(hero, reelRadius * 2, visibleLineup());
  const lineup = [...neighbors.slice(0, reelRadius), hero, ...neighbors.slice(reelRadius)];
  return { hero, cards: lineup.map(makeCard) };
}

function prepareNextRoll() {
  if (busy || reduceMotion.matches) return;
  nextRoll ??= prepareRoll(randomHero());
}

function cardSize(card) {
  return { width: card.offsetWidth, height: card.offsetHeight };
}

function animateCardSpacing(card, neighbors, previousSize, duration) {
  const { width, height } = cardSize(card);
  const shift = (width - previousSize.width) / 2;
  const options = { duration, easing: 'cubic-bezier(.22,.75,.25,1)' };
  const focus = card.animate([
    { scale: `${previousSize.width / width} ${previousSize.height / height}` },
    { scale: '1' },
  ], options);

  neighbors.forEach((slot, index) => {
    if (index === reelRadius) return;
    const from = index < reelRadius ? shift : -shift;
    slot.animate([{ transform: `translateX(${from}px)` }, { transform: 'none' }], options);
  });

  return focus;
}

async function animateRoll({ cards }) {
  const currentSlots = [...track.children];
  const currentSlot = currentSlots[reelRadius];
  const currentCard = currentSlot.querySelector('.card');
  const previousSize = cardSize(currentCard);
  track.classList.remove('reveal');
  currentSlot.classList.remove('featured', 'is-tilting');
  currentSlot.querySelector('.card-tag').textContent = '';
  track.append(...cards);
  hand.classList.add('swiping');

  const targetIndex = track.children.length - reelRadius - 1;
  const acceleration = reelRadius + (targetIndex - reelRadius) * .14;
  animateCardSpacing(currentCard, currentSlots, previousSize, 195);
  const motion = track.animate([
    { transform: trackTransform(reelRadius), offset: 0, easing: 'cubic-bezier(.45,0,.65,.48)' },
    { transform: trackTransform(acceleration), offset: .18, easing: 'cubic-bezier(.25,.28,.36,1)' },
    { transform: trackTransform(targetIndex), offset: 1 },
  ], { duration: 1080, fill: 'forwards' });

  await motion.finished;
  const resultCard = track.children[targetIndex].querySelector('.card');
  const resultSize = cardSize(resultCard);
  const tail = [...track.children];
  const restingSlots = tail.slice(-restingCardCount);
  tail.slice(0, -restingCardCount).forEach(slot => slot.remove());
  showcase(reelRadius, 'Выпал герой');
  motion.cancel();
  await animateCardSpacing(resultCard, restingSlots, resultSize, 240).finished;
}

function reportGoal(goal, parameters) {
  window.ym?.(114779888, 'reachGoal', goal, parameters);
}

function voteIdFor(heroId) {
  if (voteIds.has(heroId)) return voteIds.get(heroId);
  const key = `randomdota2-vote-${heroId}`;
  let id;
  try {
    id = localStorage.getItem(key);
  } catch {
    // A browser that blocks storage can still react during this visit.
  }
  if (!/^[a-f0-9]{32}$/.test(id || '')) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
    try {
      localStorage.setItem(key, id);
    } catch {
      // Use the in-memory key for the current visit.
    }
  }
  voteIds.set(heroId, id);
  return id;
}

function showReactionCount(count) {
  reactionCount.hidden = count === null;
  reactionCount.textContent = count === null ? '' : countFormat.format(count);
}

function updateReactionButton(heroId) {
  reactionButton.setAttribute('aria-pressed', String(likedHeroes.has(heroId)));
  if (pendingVotes.has(heroId)) reactionButton.setAttribute('aria-busy', 'true');
  else reactionButton.removeAttribute('aria-busy');
}

function saveLocalReaction(heroId, liked) {
  if (liked) likedHeroes.add(heroId);
  else likedHeroes.delete(heroId);
  try {
    localStorage.setItem('liked-roll-heroes', JSON.stringify([...likedHeroes]));
  } catch {
    // Keep the reaction in memory when the browser blocks storage.
  }
}

async function requestReactionCount(heroId, options) {
  const response = await fetch(new URL(`/api/reactions/${heroId}`, reactionApi), {
    ...options,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Reaction service unavailable');
  const { count } = await response.json();
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid reaction count');
  return count;
}

async function refreshReactionCount(heroId = currentHero?.id) {
  if (!reactionApi || !heroId || pendingVotes.has(heroId) || document.hidden) return;
  const version = ++reactionReadVersion;
  try {
    const count = await requestReactionCount(heroId);
    if (currentHero?.id === heroId && version === reactionReadVersion) showReactionCount(count);
  } catch {
    // Keep the latest confirmed number until the next successful read.
  }
}

function showResult(hero, shared = false) {
  currentHero = hero;
  rollLabel.textContent = 'Крутить снова';
  status.textContent = shared ? `Герой по ссылке — ${hero.name}` : `Твой герой — ${hero.name}`;

  const url = new URL(canonicalUrl);
  url.searchParams.set('hero', hero.id);
  resultUrl = url.href;
  const message = `Мне выпал ${hero.name} в Random Dota 2. На ком сыграешь ты?`;
  for (const link of resultTools.querySelectorAll('[data-share]')) {
    const service = link.dataset.share;
    const destination = new URL(shareServices[service]);
    destination.searchParams.set('url', resultUrl);
    destination.searchParams.set(service === 'vk' ? 'title' : 'text', message);
    link.href = destination.href;
  }

  reactionReadVersion++;
  updateReactionButton(hero.id);
  showReactionCount(null);
  reactionStatus.textContent = '';
  refreshReactionCount(hero.id);
  shareStatus.textContent = '';
  copyField.hidden = true;
  resultTools.hidden = false;
}

async function rollHero() {
  if (busy) return;
  busy = true;
  rollButton.disabled = true;
  resultTools.inert = true;
  shareMenu.open = false;
  const queued = nextRoll;
  nextRoll = null;
  const hero = queued?.hero ?? randomHero();

  try {
    if (reduceMotion.matches) {
      renderResting(hero);
    } else {
      reelScene.dataset.rolling = '';
      status.textContent = 'Крутим ленту…';
      await animateRoll(queued ?? prepareRoll(hero));
    }

    showResult(hero);
  } finally {
    delete reelScene.dataset.rolling;
    hand.classList.remove('swiping');
    for (const portrait of deferredPortraits) portrait.dataset.ready = '';
    deferredPortraits.clear();
    busy = false;
    rollButton.disabled = false;
    resultTools.inert = false;
  }
}

const pageUrl = new URL(location.href);
const sharedHero = heroesById.get(pageUrl.searchParams.get('hero'));
if (pageUrl.hash === '#roll' || pageUrl.hash === '#intro') pageUrl.hash = '';
if (pageUrl.href !== location.href) history.replaceState(history.state, '', pageUrl);

let initialRoll;
if (sharedHero) {
  renderResting(sharedHero, 'По ссылке');
  showResult(sharedHero, true);
} else {
  renderResting();
  prepareNextRoll();
  initialRoll = setTimeout(rollHero, reduceMotion.matches ? 0 : 260);
}

rollButton.addEventListener('pointerenter', prepareNextRoll);
rollButton.addEventListener('focus', prepareNextRoll);
rollButton.addEventListener('click', () => {
  clearTimeout(initialRoll);
  const isReroll = currentHero && !busy;
  if (pageUrl.searchParams.has('hero')) {
    pageUrl.searchParams.delete('hero');
    history.replaceState(history.state, '', pageUrl);
  }
  rollHero();
  if (isReroll) reportGoal('reroll_click');
});

reactionButton.addEventListener('click', async () => {
  if (!currentHero || busy) return;
  const id = currentHero.id;
  if (pendingVotes.has(id)) return;
  const liked = !likedHeroes.has(id);
  if (liked) reportGoal('lucky_roll', { hero: id });
  if (!reactionApi) {
    saveLocalReaction(id, liked);
    updateReactionButton(id);
    return;
  }

  reactionReadVersion++;
  pendingVotes.add(id);
  reactionStatus.textContent = '';
  updateReactionButton(id);
  try {
    const count = await requestReactionCount(id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voteId: voteIdFor(id), liked }),
    });
    saveLocalReaction(id, liked);
    if (currentHero?.id === id) showReactionCount(count);
  } catch {
    if (currentHero?.id === id) reactionStatus.textContent = 'Не удалось обновить счётчик. Попробуй ещё раз.';
  } finally {
    pendingVotes.delete(id);
    if (currentHero?.id === id) updateReactionButton(id);
  }
});

if (reactionApi) {
  setInterval(refreshReactionCount, 15_000);
  document.addEventListener('visibilitychange', () => refreshReactionCount());
}

shareMenu.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-share]');
  if (!link || !currentHero || busy) return;
  reportGoal('share_click', { method: link.dataset.share, hero: currentHero.id });
});

document.querySelector('#copy-result').addEventListener('click', async () => {
  if (!resultUrl || busy) return;
  const url = resultUrl;
  const heroId = currentHero.id;
  try {
    await navigator.clipboard.writeText(url);
    reportGoal('share_click', { method: 'copy', hero: heroId });
    if (url !== resultUrl || busy) return;
    copyField.hidden = true;
    shareStatus.textContent = 'Ссылка скопирована';
  } catch {
    if (url !== resultUrl || busy) return;
    copyField.value = url;
    copyField.hidden = false;
    copyField.focus();
    copyField.select();
    shareStatus.textContent = 'Скопируйте выделенную ссылку';
  }
});

copyField.addEventListener('copy', () => {
  if (!copyField.hidden && currentHero && !busy) {
    reportGoal('share_click', { method: 'copy', hero: currentHero.id });
  }
});

document.addEventListener('pointerdown', (event) => {
  if (shareMenu.open && !shareMenu.contains(event.target)) shareMenu.open = false;
});
shareMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !shareMenu.open) return;
  shareMenu.open = false;
  shareMenu.querySelector('summary').focus();
});
