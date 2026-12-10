const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const bar = document.querySelector('.bar');
const nav = document.querySelector('#nav');
const menuButton = document.querySelector('.menu-button');

/* Landing: letters of the name change colour near the cursor */

const hero = document.querySelector('.hero');
const heroName = hero.querySelector('h1');
const nameText = heroName.textContent;

// Screen readers get the whole word; the separate letters are only for show.
const spoken = document.createElement('span');
spoken.className = 'sr-only';
spoken.textContent = nameText;
const shown = document.createElement('span');
shown.ariaHidden = 'true';
const letters = [...nameText].map((char) => {
  const letter = document.createElement('span');
  letter.className = 'letter';
  letter.textContent = char;
  return letter;
});
shown.append(...letters);
heroName.replaceChildren(spoken, shown);

function colourLetters(active) {
  letters.forEach((letter, i) => {
    const distance = Math.abs(i - active);
    if (distance <= 1) letter.dataset.near = distance;
    else delete letter.dataset.near;
  });
}

hero.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const right = letters.at(-1).getBoundingClientRect().right;
  if (e.clientX <= right) {
    // Over the name's side of the page: the letter under or nearest the cursor.
    const next = letters.findIndex((letter) => e.clientX <= letter.getBoundingClientRect().right);
    colourLetters(next);
  } else {
    // Over the photo and introduction: the colour travels back through the name.
    const across = (e.clientX - right) / (hero.getBoundingClientRect().right - right);
    colourLetters(Math.max(0, letters.length - 1 - Math.floor(across * letters.length)));
  }
});
hero.addEventListener('pointerleave', () => colourLetters(-Infinity));

/* Menu (small screens) */

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('pointerdown', (e) => {
  if (!bar.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
bar.addEventListener('focusout', (e) => {
  if (e.relatedTarget && !bar.contains(e.relatedTarget)) setMenu(false);
});

/* Section links: glide for a click or tap, jump for the keyboard */

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const target = document.querySelector(link.hash);
  if (!target) return;

  e.preventDefault();
  setMenu(false);
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);

  // Move keyboard focus along with the view.
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus({ preventScroll: true });

  const behavior = e.detail === 0 || reduceMotion.matches ? 'instant' : 'smooth';
  if (link.hash === '#top') scrollTo({ top: 0, behavior });
  else target.scrollIntoView({ behavior });
});

/* Mark the section being read in the navigation */

const links = [...nav.querySelectorAll('a')];
const sections = links.map((link) => document.querySelector(link.hash));

function markCurrent() {
  const line = innerHeight * 0.4;
  let current = -1;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) current = i;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = links.length - 1;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

let queued = false;
function queueMark() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    markCurrent();
  });
}
addEventListener('scroll', queueMark, { passive: true });
addEventListener('resize', queueMark);
markCurrent();

/* Things I do: native scrolling, with arrows */

const track = document.querySelector('.things');
const arrows = [...document.querySelectorAll('.arrow')];

function updateArrows() {
  const max = track.scrollWidth - track.clientWidth;
  document.querySelector('.arrows').hidden = max <= 1;
  arrows[0].setAttribute('aria-disabled', String(track.scrollLeft <= 1));
  arrows[1].setAttribute('aria-disabled', String(track.scrollLeft >= max - 1));
}

arrows.forEach((arrow) => {
  arrow.addEventListener('click', (e) => {
    if (arrow.getAttribute('aria-disabled') === 'true') return;
    track.scrollBy({
      left: track.firstElementChild.offsetWidth * Number(arrow.dataset.dir),
      behavior: e.detail === 0 || reduceMotion.matches ? 'instant' : 'smooth',
    });
  });
});
track.addEventListener('scroll', updateArrows, { passive: true });
new ResizeObserver(updateArrows).observe(track);

/* Case studies: a file of sheets, one in front at a time */

const sheets = [...document.querySelectorAll('.case')];
const turn = document.querySelector('.file-turn');
const prev = document.querySelector('.file-prev');
const sheetName = (i) => sheets[i].querySelector('h3').textContent;
let front = 0;

function showSheet(index) {
  front = index;
  const last = sheets.length - 1;
  sheets.forEach((sheet, i) => {
    sheet.dataset.place = i === front ? 'front' : i < front ? 'behind' : 'inside';
    sheet.inert = i !== front;
  });
  turn.hidden = last === 0;
  turn.textContent = front < last ? `Next: ${sheetName(front + 1)}` : last > 0 ? `Back to ${sheetName(front - 1)}` : '';
  // On the last sheet the main button already goes back.
  const hidePrev = front === 0 || front === last;
  if (hidePrev && document.activeElement === prev) turn.focus();
  prev.hidden = hidePrev;
  document.querySelector('.file-count .sr-only').textContent = `${sheetName(front)}, `;
  document.querySelector('.file-number').textContent = `${front + 1} of ${sheets.length}`;
}

turn.addEventListener('click', () => showSheet(front < sheets.length - 1 ? front + 1 : front - 1));
prev.addEventListener('click', () => showSheet(front - 1));
showSheet(0);

/* One-time reveals */

const seen = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    // Also reveal anything already scrolled past, e.g. after jumping to a section.
    if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
      entry.target.classList.add('in');
      seen.unobserve(entry.target);
    }
  }
}, { threshold: 0.25 });
document.querySelectorAll('[data-reveal]').forEach((el) => seen.observe(el));

/* Approach: the phase scenes take turns, one card at a time, while the section is on screen */

const phaseList = document.querySelector('.phases');
const phases = [...phaseList.querySelectorAll('.phase')];
let playing = -1;

function playPhase(i) {
  if (playing >= 0) phases[playing].classList.remove('playing');
  playing = i;
  phases[i].classList.add('playing');
}

phases.forEach((phase, i) => {
  // The progress bar ends with its scene, so it passes the turn on.
  phase.querySelector('.phase-timer span').addEventListener('animationend', () => {
    if (playing === i) playPhase((i + 1) % phases.length);
  });
});

let phasesOnScreen = false;
function updatePhases() {
  const run = phasesOnScreen && !document.hidden && !reduceMotion.matches;
  phaseList.classList.toggle('paused', !run);
  // Start after the cards have finished appearing.
  if (run && playing < 0) setTimeout(() => { if (playing < 0) playPhase(0); }, 900);
}
new IntersectionObserver(([entry]) => {
  phasesOnScreen = entry.isIntersecting;
  updatePhases();
}, { threshold: 0.3 }).observe(phaseList);
document.addEventListener('visibilitychange', updatePhases);
reduceMotion.addEventListener('change', updatePhases);
