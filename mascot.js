/* =========================================================
   Sammy the Samosa — MessMate's official little food inspector
   Self-contained ES module. Call initMascot() once.
   Needs: mascot.css, and (optionally) a [data-runaway] button.
   ========================================================= */

/* ---------- Messages: every category has several lines ---------- */
const MESSAGES = {
  greeting: ["Ta-daaa! Sammy's here! Your favourite little food inspector reporting for duty!"],
  click: [
    "Easy there, button enthusiast!",
    "Oho! Something's happening!",
    "Click logged. The inspector is *mildly* impressed.",
    "Bold click. I respect the confidence.",
    "Another click, another adventure!",
    "That button has been *thoroughly* pressed."
  ],
  bottom: [
    "You made it to the bottom! Have a samosa.",
    "Exploring every corner, I see!",
    "Full-page inspection: *complete*.",
    "Nothing down here but me and crumbs.",
    "Rock bottom! Don't worry, the footer is lovely."
  ],
  typing: [
    "Typing away like a food detective!",
    "Careful, I might inspect those entries.",
    "Is that a review or a novel?",
    "Ooh, *spicy* keystrokes!",
    "I'm not reading over your shoulder. Much."
  ],
  hoverImage: [
    "Looking delicious, isn't it?",
    "I approve of this visual feast!",
    "Careful, drooling voids the warranty.",
    "That's some *award-winning* plating.",
    "My tummy just filed a complaint."
  ],
  copy: [
    "Copy-paste champion detected!",
    "Taking notes? Very professional.",
    "Ctrl+C, the inspector's favourite shortcut.",
    "Copied! I'll want a credit, though.",
    "Plagiarism? In *this* economy?"
  ],
  dblclick: [
    "Two clicks? Someone's enthusiastic!",
    "Double the clicks, double the drama!",
    "Once was enough, but I admire the commitment.",
    "Double-click detected. Calm down, speedy!"
  ],
  resize: [
    "Rearranging the furniture, are we?",
    "New view, same delicious MessMate!",
    "Window gymnastics! Very impressive.",
    "Stretching out? I'll make room."
  ],
  runaway: [
    "Missed! That button has commitment issues.",
    "Too slow! It's not you, it's *clicking*.",
    "Catch me if you can, says the button.",
    "Nope! Not today, cursor.",
    "It's playing hard to get. Classic."
  ],
  giveUp: ["Fine. You win. 🙄"],
  poke: [
    "Hey! Inspector on duty. No poking!",
    "That tickles. A little.",
    "Yes, the hat is real. No, you can't touch it.",
    "Crispy outside, ticklish inside. Handle with care."
  ],
  rating: [
    "Rating received! The kitchen is *sweating*.",
    "Feedback noted, filed and dramatically sighed at.",
    "Your opinion has been inspected and approved."
  ],
  waste: [
    "Waste logged. The planet says thanks!",
    "Every gram counts. Even the dramatic ones.",
    "Honesty about waste? *Chef's kiss.*"
  ],
  idle: [
    "Still there? I was starting to get crumbs.",
    "Psst. The menu won't read itself.",
    "Quiet in here. Suspiciously quiet."
  ],
  back: [
    "Miss me? I knew you would.",
    "Back already? I barely sulked."
  ]
};

const MOOD_MESSAGES = {
  happy: [
    ...MESSAGES.greeting, ...MESSAGES.click, ...MESSAGES.bottom, ...MESSAGES.typing,
    ...MESSAGES.hoverImage, ...MESSAGES.copy, ...MESSAGES.dblclick, ...MESSAGES.resize,
    ...MESSAGES.poke, ...MESSAGES.rating, ...MESSAGES.waste,
    "Another lovely visit! Sammy approves.",
    "Good vibes and golden samosas. That's the menu!",
    "You're here, the snacks are imaginary, and I'm still delighted!"
  ],
  bored: [
    ...MESSAGES.idle,
    "I've inspected this corner three times. Still a corner.",
    "Tap something, human. My clipboard is getting lonely.",
    "If you need me, blink twice. Actually, I can't see you blink.",
    "This silence is crispier than my samosa. Say something!"
  ],
  missedYou: [
    ...MESSAGES.back,
    "Well, look who's back! I saved you a virtual samosa.",
    "There you are! My inspection was missing its best subject.",
    "Welcome back! I only dramatically missed you a little.",
    "Back for another helping? Excellent taste."
  ],
  annoyed: [
    ...MESSAGES.runaway, ...MESSAGES.giveUp,
    "That button is faster than your lunch queue strategy.",
    "Keep chasing. My clipboard says you need the cardio.",
    "Almost caught me! The kitchen will hear about this.",
    "I have filed a formal complaint with the cursor."
  ]
};

/* mood (CSS class m-*) used for each message type */
const MOODS = {
  greeting: 'celebrate', click: 'excited', bottom: 'celebrate', typing: 'wink',
  hoverImage: 'excited', copy: 'wink', dblclick: 'dramatic', resize: 'surprised',
  runaway: 'dramatic', giveUp: 'roll', poke: 'surprised', rating: 'celebrate',
  waste: 'excited', idle: 'roll', back: 'celebrate',
  happy: 'excited', bored: 'roll', missedYou: 'celebrate', annoyed: 'dramatic'
};

const MOOD_LABELS = { happy: 'HAPPY', bored: 'BORED', missedYou: 'MISSED YOU', annoyed: 'ANNOYED' };
const MOOD_PRIORITY = { happy: 0, bored: 1, missedYou: 2, annoyed: 3 };
const MIN_GAP = 2000;      // never speak more often than this
const VISIBLE_FOR = 3000;  // bubble stays this long before fading
const BORED_AFTER = 15000;

/* ---------- SVG character (original artwork) ---------- */
const SAMMY_SVG = `
<svg class="s-svg" viewBox="0 0 200 214" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="sm-body" x1=".15" y1="0" x2=".85" y2="1">
      <stop offset="0" stop-color="#FFC866"/><stop offset=".45" stop-color="#E9962F"/><stop offset="1" stop-color="#B55A18"/>
    </linearGradient>
    <linearGradient id="sm-shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".45" stop-color="#7A3A10" stop-opacity="0"/><stop offset="1" stop-color="#6B2F0C" stop-opacity=".5"/>
    </linearGradient>
    <radialGradient id="sm-hl" cx=".34" cy=".28" r=".55">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sm-hat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E9E0D9"/></linearGradient>
    <linearGradient id="sm-shoe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A4636"/><stop offset="1" stop-color="#38271F"/></linearGradient>
    <filter id="sm-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter>
    <clipPath id="sm-mouth"><path d="M76 138Q100 172 128 136Q100 145 76 138Z"/></clipPath>
  </defs>

  <ellipse class="s-shadow" cx="100" cy="209" rx="64" ry="7" fill="#38271F" opacity=".22"/>

  <g class="s-all">
    <!-- little feet -->
    <g>
      <ellipse cx="72" cy="200" rx="18" ry="9.5" fill="url(#sm-shoe)"/><ellipse cx="66" cy="197" rx="6" ry="2.4" fill="#fff" opacity=".25"/>
      <ellipse cx="128" cy="200" rx="18" ry="9.5" fill="url(#sm-shoe)"/><ellipse cx="122" cy="197" rx="6" ry="2.4" fill="#fff" opacity=".25"/>
    </g>

    <g class="s-body">
      <!-- samosa body -->
      <path id="sm-shape" d="M100 34C113 34 121 46 129 60L173 158C183 182 172 196 148 196H52C28 196 17 182 27 158L71 60C79 46 87 34 100 34Z" fill="url(#sm-body)" stroke="#A5521A" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M100 34C113 34 121 46 129 60L173 158C183 182 172 196 148 196H52C28 196 17 182 27 158L71 60C79 46 87 34 100 34Z" fill="url(#sm-shade)"/>
      <path d="M100 34C113 34 121 46 129 60L173 158C183 182 172 196 148 196H52C28 196 17 182 27 158L71 60C79 46 87 34 100 34Z" fill="url(#sm-hl)"/>
      <!-- crimped, crispy seam -->
      <path d="M72 76L37 160C31 177 37 187 53 187H147C163 187 169 177 163 160L128 76" fill="none" stroke="#FFD27A" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="0.5 7.5" opacity=".85"/>
      <!-- crispy blisters -->
      <g fill="#FFDD99" opacity=".6"><ellipse cx="62" cy="176" rx="4.5" ry="3"/><ellipse cx="120" cy="178" rx="5" ry="3.2"/><ellipse cx="142" cy="172" rx="3.4" ry="2.4"/><ellipse cx="91" cy="64" rx="2.6" ry="2"/><ellipse cx="86" cy="181" rx="3" ry="2"/></g>
      <g fill="#A5521A" opacity=".3"><circle cx="76" cy="171" r="2"/><circle cx="104" cy="183" r="2.2"/><circle cx="133" cy="184" r="1.8"/><circle cx="110" cy="68" r="1.8"/><circle cx="52" cy="166" r="1.6"/></g>
      <path d="M90 47C82 56 74 74 63 100" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5" filter="url(#sm-blur)"/>

      <!-- face -->
      <ellipse cx="60" cy="137" rx="10" ry="6" fill="#F07822" opacity=".38"/>
      <ellipse cx="140" cy="137" rx="10" ry="6" fill="#F07822" opacity=".38"/>

      <g class="eye l">
        <ellipse cx="80" cy="112" rx="15" ry="18" fill="#fff" stroke="#5A3D30" stroke-width="1.6"/>
        <g class="pupil"><circle cx="80" cy="115" r="10.5" fill="#7A4A2B"/><circle cx="80" cy="115" r="6.2" fill="#1D120D"/><circle cx="84.5" cy="109.5" r="3.5" fill="#fff"/><circle cx="76" cy="119.5" r="1.6" fill="#fff" opacity=".9"/></g>
      </g>
      <g class="eye r">
        <ellipse cx="120" cy="112" rx="15" ry="18" fill="#fff" stroke="#5A3D30" stroke-width="1.6"/>
        <g class="pupil"><circle cx="120" cy="115" r="10.5" fill="#7A4A2B"/><circle cx="120" cy="115" r="6.2" fill="#1D120D"/><circle cx="124.5" cy="109.5" r="3.5" fill="#fff"/><circle cx="116" cy="119.5" r="1.6" fill="#fff" opacity=".9"/></g>
      </g>
      <path class="brow l" d="M65 88Q78 78 94 86" fill="none" stroke="#38271F" stroke-width="5" stroke-linecap="round"/>
      <path class="brow r" d="M107 82Q122 70 136 84" fill="none" stroke="#38271F" stroke-width="5" stroke-linecap="round"/>

      <g class="m-smile">
        <path d="M76 138Q100 172 128 136Q100 145 76 138Z" fill="#4B1D12"/>
        <g clip-path="url(#sm-mouth)"><ellipse cx="101" cy="157" rx="12" ry="7" fill="#F2766B"/><path d="M80 138Q100 147 124 137L122 145Q100 153 83 146Z" fill="#fff"/></g>
        <path d="M128 136q7-1 9-8" fill="none" stroke="#7A3A18" stroke-width="3" stroke-linecap="round"/>
        <path d="M76 138q-6-1-8-6" fill="none" stroke="#7A3A18" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g class="m-o"><ellipse cx="100" cy="151" rx="8" ry="10" fill="#4B1D12"/><ellipse cx="100" cy="157" rx="5" ry="3.5" fill="#F2766B"/></g>
      <path class="m-bored-mouth" d="M84 151Q100 146 116 151" fill="none" stroke="#4B1D12" stroke-width="4" stroke-linecap="round"/>
      <path class="m-annoyed-mouth" d="M84 148Q99 155 116 146" fill="none" stroke="#4B1D12" stroke-width="4" stroke-linecap="round"/>

      <!-- left arm (free to wave) -->
      <g class="arm-l">
        <path d="M36 140Q22 146 16 162" fill="none" stroke="#A5521A" stroke-width="12" stroke-linecap="round"/>
        <path d="M36 140Q22 146 16 162" fill="none" stroke="#EDA645" stroke-width="8" stroke-linecap="round"/>
        <circle cx="15" cy="165" r="6.5" fill="#F4B656" stroke="#A5521A" stroke-width="2"/>
      </g>

      <!-- right arm + food-inspector clipboard -->
      <g class="arm-r">
        <path d="M164 140Q176 148 178 163" fill="none" stroke="#A5521A" stroke-width="12" stroke-linecap="round"/>
        <path d="M164 140Q176 148 178 163" fill="none" stroke="#EDA645" stroke-width="8" stroke-linecap="round"/>
        <g transform="rotate(8 182 176)">
          <rect x="166" y="150" width="34" height="44" rx="4" fill="#9C6236" stroke="#5B3720" stroke-width="2"/>
          <rect x="169.5" y="156" width="27" height="35" rx="2" fill="#fff"/>
          <rect x="177" y="146" width="14" height="9" rx="2.2" fill="#C7CDD3" stroke="#7C8791" stroke-width="1.4"/>
          <path d="M172 164l2.6 2.6 4.2-5.2" fill="none" stroke="#F07822" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M172 173l2.6 2.6 4.2-5.2" fill="none" stroke="#F07822" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M173 181l5 5M178 181l-5 5" fill="none" stroke="#C64D16" stroke-width="2.2" stroke-linecap="round"/>
          <g stroke="#D9D3CF" stroke-width="2" stroke-linecap="round"><path d="M183 164h10M183 173h10M183 183h10"/></g>
        </g>
        <circle cx="178" cy="165" r="6.5" fill="#F4B656" stroke="#A5521A" stroke-width="2"/>
      </g>

      <!-- mini chef hat -->
      <g class="hat">
        <g fill="url(#sm-hat)" stroke="#E0D6CE" stroke-width="1.5">
          <circle cx="84" cy="25" r="12"/><circle cx="116" cy="25" r="12"/><circle cx="100" cy="15" r="14"/>
          <rect x="80" y="30" width="40" height="17" rx="4"/>
        </g>
        <rect x="80.8" y="38.5" width="38.4" height="3.6" fill="#F07822"/>
        <path d="M92 8C97 5 103 5 108 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      </g>
    </g>
  </g>
</svg>`;

/* ---------- helpers ---------- */
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const $ = (sel, root = document) => root.querySelector(sel);

/* ---------- main ---------- */
export function initMascot() {
  if (window.__sammy) return window.__sammy;      // never double-bind listeners

  /* --- build DOM --- */
  const root = document.createElement('div');
  root.className = 'sammy';
  root.setAttribute('role', 'complementary');
  root.setAttribute('aria-label', 'Sammy the Samosa, MessMate food inspector');
  root.innerHTML = `
    <div class="s-bubble" role="status" aria-live="polite"><span class="s-name">Sammy</span><span class="s-text"></span></div>
    <div class="s-pop">
      <button type="button" class="s-char" aria-label="Sammy the Samosa. Click to poke him.">${SAMMY_SVG}</button>
      <button type="button" class="s-hide" aria-label="Send Sammy away">×</button>
    </div>
    <span class="s-mood" role="status" aria-live="polite">HAPPY</span>
    <button type="button" class="s-tab" aria-label="Bring Sammy back">Call Sammy back</button>`;
  document.body.appendChild(root);

  const bubble = $('.s-bubble', root), textEl = $('.s-text', root);
  const pop = $('.s-pop', root), charBtn = $('.s-char', root);
  const moodLabel = $('.s-mood', root);
  const hideBtn = $('.s-hide', root), tabBtn = $('.s-tab', root);
  const pupils = root.querySelectorAll('.pupil');
  let currentMood = 'happy', baseMood = 'happy', activeMood = null, moodStateTimer = 0;
  let interviewConfidence = null, interviewWasAway = false;
  root.dataset.mood = currentMood;

  /* --- speech engine: rotation bags, 2s gap, single bubble, 3s fade --- */
  const bags = {};
  let lastText = '', lastShown = -Infinity, hideTimer = 0, queued = null, queueTimer = 0, moodTimer = 0, away = false;

  function nextLine(type) {
    const pool = MOOD_MESSAGES[type] || MESSAGES[type];
    if (!pool || !pool.length) return '';
    if (pool.length === 1) return pool[0];
    let bag = bags[type];
    if (!bag || !bag.length) {
      bag = bags[type] = pool.slice().sort(() => Math.random() - .5);
      if (bag[bag.length - 1] === lastText) bag.unshift(bag.pop()); // avoid repeat across bag refills
    }
    let line = bag.pop();
    if (line === lastText) line = bag.length ? bag.pop() : (pool.find(l => l !== lastText) || line);
    return line;
  }

  function renderText(str) {        // *word* => orange highlight, built with DOM nodes (no innerHTML)
    textEl.textContent = '';
    str.split('*').forEach((part, i) => {
      if (!part) return;
      if (i % 2) { const b = document.createElement('b'); b.textContent = part; textEl.appendChild(b); }
      else textEl.appendChild(document.createTextNode(part));
    });
  }

  function setMood(name, ms = 1100) {
    clearTimeout(moodTimer);
    root.className = root.className.replace(/\bm-\w+/g, '').replace(/\s+/g, ' ').trim();
    if (!name) return;
    void root.offsetWidth;          // restart the animation if the same mood repeats
    root.classList.add('m-' + name);
    moodTimer = setTimeout(() => root.classList.remove('m-' + name), ms);
  }

  function syncMood() {
    currentMood = activeMood || baseMood;
    root.dataset.mood = currentMood;
    if (interviewConfidence === null) {
      delete root.dataset.interviewMood;
      moodLabel.textContent = MOOD_LABELS[currentMood];
    } else {
      const interviewMood = interviewConfidence >= 70 ? 'confident' : interviewConfidence >= 31 ? 'nervous' : 'panicking';
      root.dataset.interviewMood = interviewMood;
      moodLabel.textContent = interviewMood.toUpperCase();
    }
  }

  function setInterviewConfidence(value) {
    if (value === null) {
      if (interviewConfidence !== null) {
        interviewConfidence = null;
        syncMood();
        if (interviewWasAway) { away = true; root.classList.add('away'); }
        interviewWasAway = false;
      }
      return;
    }
    if (interviewConfidence === null) interviewWasAway = away;
    interviewConfidence = clamp(value, 0, 100);
    away = false;
    root.classList.remove('away');
    markActive();
    syncMood();
  }

  function activateMood(name, duration) {
    if (activeMood && MOOD_PRIORITY[activeMood] > MOOD_PRIORITY[name]) return false;
    clearTimeout(moodStateTimer);
    activeMood = name;
    syncMood();
    moodStateTimer = setTimeout(() => {
      activeMood = null;
      moodStateTimer = 0;
      syncMood();
    }, duration);
    return true;
  }

  function display(type) {
    const line = nextLine(currentMood);
    if (!line) return;
    lastText = line; lastShown = performance.now();
    renderText(line);
    bubble.classList.add('show');
    setMood(MOODS[type]);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => bubble.classList.remove('show'), VISIBLE_FOR);
  }

  /* say(type): ambient comments are dropped when too soon.
     priority comments (runaway button, greeting) wait their turn instead. */
  function say(type, opts = {}) {
    if (away || document.hidden) return false;
    const wait = lastShown + MIN_GAP - performance.now();
    if (wait <= 0) { clearTimeout(queueTimer); queued = null; display(type); return true; }
    if (opts.priority) {
      queued = type;
      clearTimeout(queueTimer);
      queueTimer = setTimeout(() => { const t = queued; queued = null; if (t && !away) display(t); }, wait + 20);
    }
    return false;
  }

  /* per-type cooldown so chatty events (typing, hover) don't spam */
  const coolUntil = {};
  const sayCooled = (type, ms) => {
    const now = performance.now();
    if (now < (coolUntil[type] || 0)) return;
    if (say(type)) coolUntil[type] = now + ms;
  };

  let idleTimer = 0;
  function markActive() {
    if (document.hidden) return;
    clearTimeout(idleTimer);
    baseMood = 'happy';
    syncMood();
    idleTimer = setTimeout(() => {
      baseMood = 'bored';
      syncMood();
      say('bored', { priority: true });
    }, BORED_AFTER);
  }
  markActive();

  (function scheduleBoredNudge() {
    setTimeout(() => {
      if (baseMood === 'bored' && currentMood === 'bored') say('bored');
      scheduleBoredNudge();
    }, 18000 + Math.random() * 8000);
  })();

  /* --- entrance --- */
  requestAnimationFrame(() => {
    root.classList.add('in', 'enter');
    setTimeout(() => say('greeting', { priority: true }), 800);
  });
  const endEnter = () => root.classList.remove('enter');
  pop.addEventListener('animationend', e => { if (e.target === pop && e.animationName === 'sPop') endEnter(); });
  setTimeout(endEnter, 1600);       // fallback (reduced motion has no animationend)

  /* --- dismiss / recall --- */
  hideBtn.addEventListener('click', e => {
    e.stopPropagation();
    away = true; queued = null; clearTimeout(queueTimer); clearTimeout(hideTimer);
    bubble.classList.remove('show'); root.classList.add('away'); tabBtn.focus();
  });
  tabBtn.addEventListener('click', e => {
    e.stopPropagation();
    away = false; root.classList.remove('away'); root.classList.add('enter');
    setTimeout(endEnter, 1100); charBtn.focus({ preventScroll: true });
    markActive();
    say('back', { priority: true });
  });

  /* --- poke Sammy --- */
  charBtn.addEventListener('click', e => { e.stopPropagation(); say('poke', { priority: true }); });

  /* ===== interaction listeners (all on document, bound once, passive) ===== */
  const inSammy = el => el && el.closest && el.closest('.sammy');
  let clickTimer = 0;

  // A. clicks on buttons/links (deferred briefly so a double-click can claim the moment)
  document.addEventListener('click', e => {
    if (inSammy(e.target)) return;
    if (!e.target.closest || !e.target.closest('a,button,[role="button"],input[type="button"],input[type="submit"]')) return;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => say('click'), 260);
  }, { passive: true });

  // F. double-click
  document.addEventListener('dblclick', e => {
    if (inSammy(e.target)) return;
    clearTimeout(clickTimer);
    say('dblclick', { priority: true });
  }, { passive: true });

  // B. scrolled to the very bottom (re-arms after scrolling back up)
  let scrollTick = false, bottomArmed = true;
  window.addEventListener('scroll', () => {
    if (scrollTick) return; scrollTick = true;
    requestAnimationFrame(() => {
      scrollTick = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max < 240) return;
      const y = window.scrollY;
      if (y >= max - 6) { if (bottomArmed) { bottomArmed = false; say('bottom', { priority: true }); } }
      else if (y < max - 260) bottomArmed = true;
    });
  }, { passive: true });

  // C. typing in a field
  const TEXTY = 'textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]):not([type=color]):not([type=file]),[contenteditable=""],[contenteditable="true"]';
  document.addEventListener('input', e => {
    if (e.target.matches && e.target.matches(TEXTY)) sayCooled('typing', 6000);
  }, { passive: true });

  // D. hovering images (photos here are CSS backgrounds, so match those classes too)
  const IMG_SEL = 'img,picture,figure.g,.ph,.ph-front,.ph-back,.pic';
  let lastImg = null;
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest(IMG_SEL);
    if (!el) { lastImg = null; return; }
    if (el !== lastImg) { lastImg = el; sayCooled('hoverImage', 8000); }
  }, { passive: true });

  // E. copying text
  document.addEventListener('copy', () => sayCooled('copy', 4000), { passive: true });

  ['mousemove', 'keydown', 'scroll', 'click', 'touchstart', 'input'].forEach(type =>
    window.addEventListener(type, markActive, { passive: true, capture: true }));

  let wasHidden = document.hidden;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { wasHidden = true; return; }
    if (!wasHidden) return;
    wasHidden = false;
    markActive();
    activateMood('missedYou', 4000);
    say('missedYou', { priority: true });
  });

  // G. resizing (debounced; only when the width really changes, ignoring mobile URL-bar jitter)
  let resizeTimer = 0, lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (Math.abs(window.innerWidth - lastW) < 24) return;
      lastW = window.innerWidth; say('resize');
    }, 400);
  }, { passive: true });

  // bonus: app events already dispatched by MessMate
  document.addEventListener('mm:rating', () => say('rating', { priority: true }));
  document.addEventListener('mm:waste', () => say('waste', { priority: true }));

  /* --- liveliness: eyes follow the cursor, occasional winks, gentle idle nudge --- */
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)');
  let eyeTick = false, ex = 0, ey = 0;
  if (finePointer.matches) {
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      ex = e.clientX; ey = e.clientY;
      if (eyeTick) return; eyeTick = true;
      requestAnimationFrame(() => {
        eyeTick = false;
        const r = charBtn.getBoundingClientRect();
        const dx = ex - (r.left + r.width / 2), dy = ey - (r.top + r.height * .55);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(d / 160, 1) * 3.4;
        const px = (dx / d * k).toFixed(2) + 'px', py = (dy / d * k).toFixed(2) + 'px';
        pupils.forEach(p => { p.style.setProperty('--px', px); p.style.setProperty('--py', py); });
      });
    }, { passive: true });
  }

  (function scheduleWink() {
    setTimeout(() => {
      if (!away && !document.hidden && currentMood === 'happy' && !/\bm-/.test(root.className)) setMood('wink', 650);
      scheduleWink();
    }, 9000 + Math.random() * 8000);
  })();

  /* ===== THE RUNAWAY BUTTON ===== */
  initRunaway(document.querySelector('[data-runaway]'), root, charBtn, say, activateMood);

  const api = { say, setMood, setInterviewConfidence, root, get mood() { return currentMood; } };
  window.__sammy = api;
  return api;
}

/* ---------- runaway button: escapes 3 times, caves on the 4th ---------- */
function initRunaway(btn, sammyRoot, charBtn, say, activateMood) {
  if (!btn) return;
  const MAX_ESCAPES = 3, PROXIMITY = 70, COOLDOWN = 700;
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const zone = btn.closest('.hero') || document.body;
  let escapes = 0, done = false, busyUntil = 0, offX = 0, offY = 0, tick = 0;

  const enabled = () => fine.matches && !reduced.matches;   // touch / keyboard-only / reduced motion: no chasing

  function rect() { return btn.getBoundingClientRect(); }

  function near(x, y, r) {
    const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
    return Math.hypot(dx, dy) < PROXIMITY;
  }

  function overlaps(a, b, pad) {
    return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
  }

  function bounds() {
    const z = zone.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    let top = Math.max(z.top + 14, 8), bottom = Math.min(z.bottom - 14, vh - 8);
    const left = Math.max(z.left + 14, 8), right = Math.min(z.right - 14, vw - 8);
    const head = document.querySelector('.nav-top');
    if (head) { const p = getComputedStyle(head).position; if (p === 'sticky' || p === 'fixed') top = Math.max(top, head.getBoundingClientRect().bottom + 10); }
    const nav = document.querySelector('.nav');
    if (nav && getComputedStyle(nav).position === 'fixed') bottom = Math.min(bottom, nav.getBoundingClientRect().top - 10);
    return { left, right, top, bottom };
  }

  function obstacles() {
    const sel = 'a[href],button,input,select,textarea,.hero h2,.hero p,.hero .eyebrow';
    const list = [...document.querySelectorAll(sel)]
      .filter(el => el !== btn && !btn.contains(el) && !sammyRoot.contains(el))
      .map(el => el.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
    const s = charBtn.getBoundingClientRect();
    if (s.width) list.push(s);
    return list;
  }

  function choosePosition(cx, cy) {
    const r = rect(), w = r.width, h = r.height;
    const homeL = r.left - offX, homeT = r.top - offY;
    const b = bounds();
    if (b.right - b.left < w + 10 || b.bottom - b.top < h + 10) return null;
    const obs = obstacles();
    let best = null;
    for (let i = 0; i < 70; i++) {
      const left = b.left + Math.random() * (b.right - b.left - w);
      const top = b.top + Math.random() * (b.bottom - b.top - h);
      const c = { left, top, right: left + w, bottom: top + h };
      if (near(cx, cy, c)) continue;                                  // never land under the cursor
      if (Math.hypot(left - homeL, top - homeT) < 160 && i < 60) continue; // actually run away, don't pop back home
      const dist = Math.hypot(left + w / 2 - cx, top + h / 2 - cy);
      const hits = obs.some(o => overlaps(c, o, 8));
      const travel = Math.hypot(left - r.left, top - r.top);
      const score = dist + travel * .5 - (hits ? 1e4 : 0) + Math.random() * 60;
      if (!best || score > best.score) best = { score, left, top };
    }
    return best && { x: best.left - homeL, y: best.top - homeT };
  }

  function moveTo(x, y, rot) {
    offX = x; offY = y;
    zone.classList.add('rw-lift');                                    // keep button above the photo collage
    btn.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`;
  }

  function goHome() {
    offX = offY = 0;
    btn.style.transform = '';
    setTimeout(() => zone.classList.remove('rw-lift'), 520);
  }

  function attempt(e) {
    busyUntil = performance.now() + COOLDOWN;
    activateMood('annoyed', 4000);
    if (escapes < MAX_ESCAPES) {
      const p = choosePosition(e.clientX, e.clientY);
      if (!p) { escapes = MAX_ESCAPES; say('runaway', { priority: true }); return; } // nowhere safe to run: give up next time
      escapes++;
      moveTo(p.x, p.y, (Math.random() * 10 - 5).toFixed(1));
      say('runaway', { priority: true });
    } else {
      done = true;
      goHome();
      btn.classList.add('rw-done');
      setTimeout(() => btn.classList.remove('rw-done'), 700);
      say('giveUp', { priority: true });
      document.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
    }
  }

  function onMove(e) {
    if (e.pointerType !== 'mouse' || !enabled()) return;
    const now = performance.now();
    if (now < busyUntil || now - tick < 30) return;
    tick = now;
    const r = rect();
    if (!r.width) return;                                            // hero hidden (another section is showing)
    if (near(e.clientX, e.clientY, r)) attempt(e);
  }

  let resizeT = 0;
  function onResize() {                                              // keep layout safe: re-home on resize
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (!done && (offX || offY)) goHome(); }, 150);
  }

  btn.addEventListener('click', e => {
    if (enabled() && e.detail > 0) return;
    activateMood('annoyed', 4000);
    say('giveUp', { priority: true });
  });
  document.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
}
