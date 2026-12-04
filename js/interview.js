import { questions } from './interview-data.js';

const RECORDS_KEY = 'messmate.traybyte-interview.v1';
const DIFFICULTIES = { easy: 15, normal: 10, hard: 7 };
const DEFAULT_RECORDS = { gamesPlayed: 0, wins: 0, losses: 0, successfulInterviews: 0, employeeOfMonth: false };

const CRISPIN_LINES = {
  witty: [
    "That answer was crisp. I am choosing to be professionally unimpressed.",
    "A surprisingly well-seasoned response. Continue.",
    "I had a rebuttal ready. It appears to be toast.",
    "Fine, that was useful. My eyebrows remain skeptical."
  ],
  safe: [
    "A sensible answer. The interview chair approves.",
    "Solid. Not every answer needs a garnish.",
    "Practical. I shall record that without dramatic toaster noises.",
    "A fair response. My clipboard has no objections."
  ],
  cringe: [
    "I see. The answer has been lightly toasted on one side.",
    "That joke needed another minute in the oven.",
    "Bold choice. The silence afterward was also a choice.",
    "I will file that under 'unexpected kitchen experiments'."
  ],
  timeout: [
    "Time's up. Even toast eventually pops.",
    "The clock answered for you. It was surprisingly concise.",
    "A thoughtful pause. A little too thoughtful for this timer.",
    "No answer? I shall ask the toaster union to review the silence."
  ],
  combo: [
    "Three sharp answers? Someone has found the seasoning.",
    "A combo! My patience meter just asked for a tea break.",
    "That streak was crispier than my entire résumé.",
    "I object to this level of preparation. Respectfully."
  ]
};

const SAMMY_LINES = {
  confident: {
    witty: ["Easy question. I brought the data and the chutney.", "That's how we turn lunch feedback into better lunches.", "One neat answer, served fresh.", "My clipboard and I came prepared."],
    safe: ["A dependable answer, served warm.", "Steady as a well-packed lunchbox.", "We can work with that.", "No drama, just useful dining details."],
    cringe: ["That joke slipped on a chutney spot.", "I'll stick to food feedback, not stand-up.", "The answer was crisp. Unfortunately, not in a good way.", "I meant to say something smarter. I think."],
    timeout: ["I had the answer! It was behind the clipboard.", "The timer is faster than the lunch queue.", "Deep breath, Sammy. We can still recover.", "My thoughts got stuck in the toaster slot."]
  },
  nervous: {
    witty: ["Okay, that sounded better than it felt.", "I remembered the point. Mostly.", "One answer down. My samosa shell is still intact.", "That went all right, didn't it?"],
    safe: ["A safe answer. Let's keep going.", "I think that was clear enough.", "No big risks. Just breathe.", "One careful step at a time."],
    cringe: ["Oh crumbs. I can do better than that.", "That answer came out a little undercooked.", "My confidence just dropped its clipboard.", "Let's pretend that was a practice answer."],
    timeout: ["I froze like yesterday's rice.", "The seconds got louder. Sorry, everyone.", "I lost my words in the waiting room.", "Okay. Reset. One breath."]
  },
  panicking: {
    witty: ["A good answer! I think! Is the room spinning?", "That was correct—probably. Keep the clipboard steady!", "A tiny win in a very large interview!", "I knew the answer before my eyebrows did!"],
    safe: ["Careful answer. I am still here. I think.", "Steady, steady. One fact at a time.", "That answer made it out safely. Unlike my nerves.", "Okay. I can still do this."],
    cringe: ["My last brain cell has left the interview.", "That answer was a samosa-shaped panic.", "I would like to appeal to the snack committee.", "Was that me speaking? I need a minute."],
    timeout: ["The timer won the staring contest!", "I have misplaced my confidence. Check under the table!", "PANIC? No. A highly energetic pause.", "Someone tell my thoughts the timer stopped!"]
  }
};

const COUNTER_QUESTION = "Before you judge my menu, can your platform tell students why yesterday's lunch was unpopular?";
const COUNTER_REPLY = "We... can certainly schedule a toast about it.";

function shuffle(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickDifferent(lines, previous) {
  const available = lines.filter(line => line !== previous);
  return available[Math.floor(Math.random() * available.length)] || lines[0];
}

function initInterview(sammy) {
  const app = document.getElementById('interviewApp');
  if (!app) return;

  const $ = selector => app.querySelector(selector);
  const intro = $('#ivIntro'), endScreen = $('#ivEndScreen');
  const startButton = $('#ivStart'), rematchButton = $('#ivRematch');
  const questionEl = $('#ivQuestion'), answersEl = $('#ivAnswers');
  const counterButton = $('#ivCounterButton'), sammySlot = $('#ivSammySlot');
  const timerEl = $('#ivTimer'), timerBar = $('#ivTimerBar');
  const timerTrack = timerBar.parentElement;
  const crispin = $('#ivCrispin'), crispinLine = $('#ivCrispinLine');
  const sammyLine = $('#ivSammyLine'), reactionLine = $('#ivReaction');
  const roundLabel = $('#ivRound'), difficultyChip = $('#ivDifficultyChip');
  const confidenceValue = $('#ivConfidenceValue'), patienceValue = $('#ivPatienceValue');
  const confidenceBar = $('#ivConfidenceBar'), patienceBar = $('#ivPatienceBar');
  const confidenceTrack = confidenceBar.parentElement, patienceTrack = patienceBar.parentElement;
  const storageNotice = $('#ivStorageNotice'), employeeBadge = document.getElementById('employeeBadge');
  const records = readRecords();
  let active = false, started = false, ended = false, phase = 'intro';
  let confidence = 100, patience = 100, roundIndex = 0, order = [];
  let difficulty = 'normal', duration = DIFFICULTIES.normal, remaining = duration;
  let wittyStreak = 0, wittyAnswers = 0, counterUsed = false;
  let typingTimer = 0, countdownInterval = 0, advanceTimer = 0, counterTimer = 0;
  let currentQuestion = null, lastCrispinLine = '', lastSammyLine = '';
  let crispinMood = 'neutral';

  function showStorageError(message, error) {
    storageNotice.hidden = false;
    storageNotice.textContent = message;
    if (error) console.error('TrayByte interview storage error:', error);
  }

  function readRecords() {
    try {
      const saved = localStorage.getItem(RECORDS_KEY);
      if (!saved) return { ...DEFAULT_RECORDS };
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') throw new Error('Saved interview record has an invalid format.');
      return {
        gamesPlayed: Number.isInteger(parsed.gamesPlayed) && parsed.gamesPlayed >= 0 ? parsed.gamesPlayed : 0,
        wins: Number.isInteger(parsed.wins) && parsed.wins >= 0 ? parsed.wins : 0,
        losses: Number.isInteger(parsed.losses) && parsed.losses >= 0 ? parsed.losses : 0,
        successfulInterviews: Number.isInteger(parsed.successfulInterviews) && parsed.successfulInterviews >= 0 ? parsed.successfulInterviews : 0,
        employeeOfMonth: parsed.employeeOfMonth === true
      };
    } catch (error) {
      showStorageError('Interview records could not be read. You can still play, but progress may not persist.', error);
      return { ...DEFAULT_RECORDS };
    }
  }

  function saveRecords() {
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
      storageNotice.hidden = true;
      renderRecords();
    } catch (error) {
      showStorageError('Interview records could not be saved in this browser.', error);
    }
  }

  function renderRecords() {
    $('#ivGamesPlayed').textContent = records.gamesPlayed;
    $('#ivWins').textContent = records.wins;
    $('#ivLosses').textContent = records.losses;
    $('#ivSuccessful').textContent = records.successfulInterviews;
    if (employeeBadge) employeeBadge.hidden = !records.employeeOfMonth;
  }

  function updateMeters() {
    confidenceValue.textContent = confidence;
    patienceValue.textContent = patience;
    confidenceBar.style.width = confidence + '%';
    patienceBar.style.width = patience + '%';
    confidenceTrack.setAttribute('aria-valuenow', confidence);
    patienceTrack.setAttribute('aria-valuenow', patience);
    app.dataset.confidenceMood = confidence >= 70 ? 'confident' : confidence >= 31 ? 'nervous' : 'panicking';
    sammy.setInterviewConfidence(confidence);
  }

  function renderTimer() {
    timerEl.textContent = started && !ended ? remaining + 's' : '—';
    timerEl.classList.toggle('is-low', started && remaining <= 3);
    timerTrack.classList.toggle('is-low', started && remaining <= 3);
    timerTrack.setAttribute('aria-valuemax', duration);
    timerTrack.setAttribute('aria-valuenow', started ? remaining : duration);
    timerBar.style.width = (started ? Math.max(0, remaining / duration) * 100 : 100) + '%';
  }

  function stopCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = 0;
  }

  function stopTimers() {
    if (typingTimer) clearTimeout(typingTimer);
    if (advanceTimer) clearTimeout(advanceTimer);
    if (counterTimer) clearTimeout(counterTimer);
    typingTimer = 0;
    advanceTimer = 0;
    counterTimer = 0;
    stopCountdown();
  }

  function startCountdown() {
    stopCountdown();
    renderTimer();
    countdownInterval = setInterval(() => {
      if (phase !== 'answering' || ended) { stopCountdown(); return; }
      remaining = Math.max(0, remaining - 1);
      renderTimer();
      if (remaining === 0) submitTimeout();
    }, 1000);
  }

  function sammyComment(type) {
    const mood = confidence >= 70 ? 'confident' : confidence >= 31 ? 'nervous' : 'panicking';
    const lines = SAMMY_LINES[mood][type];
    const line = pickDifferent(lines, lastSammyLine);
    lastSammyLine = line;
    return line;
  }

  function crispinComment(type, combo) {
    const lines = CRISPIN_LINES[combo ? 'combo' : type];
    const line = pickDifferent(lines, lastCrispinLine);
    lastCrispinLine = line;
    return line;
  }

  function renderAnswers(question) {
    const replies = shuffle(question.replies);
    answersEl.replaceChildren();
    replies.forEach(reply => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'iv-answer';
      button.dataset.type = reply.type;
      button.dataset.label = reply.type.toUpperCase();
      button.disabled = phase !== 'answering';
      const text = document.createElement('span');
      text.textContent = reply.text[difficulty];
      button.appendChild(text);
      button.addEventListener('click', () => submitAnswer(reply));
      answersEl.appendChild(button);
    });
  }

  function askQuestion() {
    stopTimers();
    if (roundIndex >= order.length) {
      finishGame('complete');
      return;
    }

    phase = 'typing';
    currentQuestion = order[roundIndex];
    const prompt = currentQuestion.question[difficulty];
    roundLabel.textContent = 'ROUND ' + (roundIndex + 1) + ' / ' + order.length;
    difficultyChip.textContent = difficulty.toUpperCase() + ' MODE';
    questionEl.textContent = '';
    questionEl.setAttribute('aria-label', prompt);
    answersEl.replaceChildren();
    counterButton.hidden = true;
    reactionLine.textContent = 'Crispin is considering the question...';
    crispinLine.textContent = 'Let us see what you have to say.';
    let index = 0;

    function typeNextCharacter() {
      if (!started || ended || phase !== 'typing') return;
      typingTimer = 0;
      if (index >= prompt.length) {
        phase = 'answering';
        renderAnswers(currentQuestion);
        renderTimer();
        startCountdown();
        updateCounterButton();
        reactionLine.textContent = 'Choose your answer before the timer runs out.';
        return;
      }
      questionEl.textContent += prompt[index++];
      typingTimer = setTimeout(typeNextCharacter, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 25);
    }

    typeNextCharacter();
  }

  function updateCounterButton() {
    counterButton.hidden = counterUsed || wittyAnswers < 2 || phase !== 'answering';
  }

  function submitAnswer(reply) {
    if (phase !== 'answering' || ended) return;
    phase = 'reacting';
    stopCountdown();
    answersEl.querySelectorAll('button').forEach(button => { button.disabled = true; });
    counterButton.hidden = true;
    let combo = false;

    if (reply.type === 'witty') {
      wittyAnswers++;
      wittyStreak++;
      combo = wittyStreak >= 3;
      const damage = combo ? reply.damage * 2 : reply.damage;
      patience = Math.max(0, patience - damage);
      if (combo) wittyStreak = 0;
    } else if (reply.type === 'safe') {
      patience = Math.max(0, patience - reply.damage);
      wittyStreak = 0;
    } else {
      confidence = Math.max(0, confidence - 20);
      wittyStreak = 0;
    }

    updateMeters();
    sammyLine.textContent = sammyComment(reply.type);
    crispinLine.textContent = crispinComment(reply.type, combo);
    reactionLine.textContent = combo
      ? 'COMBO x2 — Crispin loses 50 patience!'
      : reply.type === 'witty' ? 'Witty reply — Crispin loses 25 patience.'
        : reply.type === 'safe' ? 'Safe reply — Crispin loses 10 patience.'
          : 'Cringe reply — Sammy loses 20 confidence.';
    app.dataset.reaction = combo ? 'combo' : reply.type;
    crispinMood = combo ? 'surprised' : reply.type;
    crispin.dataset.mood = crispinMood;

    if (patience === 0) finishGame('win');
    else if (confidence === 0) finishGame('loss');
    else advanceRound();
  }

  function submitTimeout() {
    if (phase !== 'answering' || ended) return;
    phase = 'reacting';
    stopCountdown();
    answersEl.querySelectorAll('button').forEach(button => { button.disabled = true; });
    counterButton.hidden = true;
    confidence = Math.max(0, confidence - 20);
    wittyStreak = 0;
    updateMeters();
    sammyLine.textContent = sammyComment('timeout');
    crispinLine.textContent = crispinComment('timeout', false);
    reactionLine.textContent = "Time's up — Sammy loses 20 confidence.";
    app.dataset.reaction = 'timeout';
    crispin.dataset.mood = 'watch';
    if (confidence === 0) finishGame('loss');
    else advanceRound();
  }

  function advanceRound() {
    advanceTimer = setTimeout(() => {
      advanceTimer = 0;
      if (roundIndex + 1 >= order.length) finishGame('complete');
      else { roundIndex++; askQuestion(); }
    }, 1700);
  }

  function askCounterQuestion() {
    if (phase !== 'answering' || counterUsed || wittyAnswers < 2 || ended) return;
    phase = 'counter';
    stopCountdown();
    answersEl.querySelectorAll('button').forEach(button => { button.disabled = true; });
    counterUsed = true;
    counterButton.hidden = true;
    app.dataset.reaction = 'counter';
    crispin.dataset.mood = 'startled';
    questionEl.textContent = COUNTER_QUESTION;
    reactionLine.textContent = 'COUNTER-QUESTION — Crispin has to answer for once.';
    sammyLine.textContent = 'My turn: can TrayByte turn honest feedback into a better menu?';
    crispinLine.textContent = COUNTER_REPLY;
    counterTimer = setTimeout(() => {
      counterTimer = 0;
      patience = Math.max(0, patience - 20);
      updateMeters();
      reactionLine.textContent = 'Counter-question landed — Crispin loses 20 patience.';
      if (patience === 0) { finishGame('win'); return; }
      phase = 'answering';
      answersEl.querySelectorAll('button').forEach(button => { button.disabled = false; });
      startCountdown();
      updateCounterButton();
    }, 1800);
  }

  function finishGame(result) {
    if (ended) return;
    ended = true;
    started = false;
    phase = 'over';
    stopTimers();
    answersEl.querySelectorAll('button').forEach(button => { button.disabled = true; });
    counterButton.hidden = true;
    renderTimer();
    endScreen.dataset.result = result;
    endScreen.hidden = false;
    app.dataset.reaction = result;
    crispin.dataset.mood = result;

    if (result === 'win') {
      records.wins++;
      records.successfulInterviews++;
      records.employeeOfMonth = true;
      $('#ivEndTitle').textContent = "YOU'RE HIRED!";
      $('#ivEndCrispin').textContent = "Crispin: “Fine! You're hired. Please stop being better at this than me.”";
      $('#ivEndSammy').textContent = "Sammy: “I knew my snack-based qualifications would pay off!”";
      sammyLine.textContent = "My samosa-based qualifications came through!";
      if (employeeBadge) employeeBadge.hidden = false;
    } else if (result === 'loss') {
      records.losses++;
      $('#ivEndTitle').textContent = "WE'LL GET BACK TO YOU…";
      $('#ivEndCrispin').textContent = "Crispin: “We'll contact you after consulting the toaster union.”";
      $('#ivEndSammy').textContent = "Sammy: “I think I left my confidence in the waiting room.”";
      sammyLine.textContent = "I think I left my confidence in the waiting room.";
    } else {
      $('#ivEndTitle').textContent = 'INTERVIEW COMPLETE';
      $('#ivEndCrispin').textContent = "Crispin: “A full round of answers. The hiring panel will review the crumbs.”";
      $('#ivEndSammy').textContent = "Sammy: “I gave it my best samosa. Let's compare notes and try again.”";
    }
    renderRecords();
    saveRecords();
  }

  function startGame() {
    stopTimers();
    difficulty = app.querySelector('input[name="ivDifficulty"]:checked').value;
    duration = DIFFICULTIES[difficulty];
    confidence = 100;
    patience = 100;
    roundIndex = 0;
    order = shuffle(questions);
    remaining = duration;
    wittyStreak = 0;
    wittyAnswers = 0;
    counterUsed = false;
    lastCrispinLine = '';
    lastSammyLine = '';
    started = true;
    ended = false;
    phase = 'typing';
    endScreen.hidden = true;
    intro.hidden = true;
    answersEl.replaceChildren();
    crispinLine.textContent = 'Let us see what you have to say.';
    sammyLine.textContent = sammyComment('safe');
    app.dataset.reaction = 'neutral';
    crispin.removeAttribute('data-mood');
    updateMeters();
    renderTimer();
    records.gamesPlayed++;
    saveRecords();
    askQuestion();
  }

  function enterArena() {
    if (active) return;
    active = true;
    sammy.root.classList.add('in-interview');
    sammySlot.appendChild(sammy.root);
    if (active) sammy.setInterviewConfidence(confidence);
  }

  function leaveArena() {
    if (!active) return;
    active = false;
    if (started && !ended) {
      stopTimers();
      started = false;
      ended = false;
      phase = 'intro';
      intro.hidden = false;
      endScreen.hidden = true;
      answersEl.replaceChildren();
      roundLabel.textContent = 'APPLICATION DESK';
      questionEl.textContent = 'Choose a difficulty and step into the interview.';
      reactionLine.textContent = 'Six questions. One samosa. A very serious toaster.';
    }
    sammy.setInterviewConfidence(null);
    sammy.root.classList.remove('in-interview');
    document.body.appendChild(sammy.root);
  }

  function handleNavigation(event) {
    if (event.detail === 'interview') enterArena();
    else leaveArena();
  }

  function renderInitialState() {
    renderRecords();
    updateMeters();
    renderTimer();
    timerTrack.setAttribute('aria-valuemax', duration);
    timerTrack.setAttribute('aria-valuenow', duration);
    employeeBadge && (employeeBadge.hidden = !records.employeeOfMonth);
  }

  startButton.addEventListener('click', startGame);
  rematchButton.addEventListener('click', startGame);
  counterButton.addEventListener('click', askCounterQuestion);
  document.addEventListener('mm:navigate', handleNavigation);
  if (document.getElementById('interview').classList.contains('active')) enterArena();
  renderInitialState();
}

export { initInterview };
