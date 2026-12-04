(() => {
  const paceSelect = document.getElementById('breath-pace');
  const durationSelect = document.getElementById('breath-duration');
  const orb = document.getElementById('breath-orb');
  const phaseText = document.getElementById('breath-phase');
  const staticNote = document.getElementById('breath-static-note');
  const timerOutput = document.getElementById('breath-timer');
  const status = document.getElementById('breath-status');

  if (!paceSelect || !durationSelect || !orb || !phaseText || !timerOutput || !status) return;

  const startButton = document.getElementById('breath-start');
  const pauseButton = document.getElementById('breath-pause');
  const resumeButton = document.getElementById('breath-resume');
  const stopButton = document.getElementById('breath-stop');
  const resetButton = document.getElementById('breath-reset');
  const nextCueButton = document.getElementById('breath-next-cue');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let breathState = 'ready';
  let phase = 'rest';
  let phaseTimerId = null;
  let sessionTimerId = null;
  let phaseDeadline = 0;
  let phaseRemainingMs = 0;
  let sessionDeadline = 0;
  let sessionRemainingMs = 0;

  function formatTime(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function automaticCueMs() {
    return Number(paceSelect.value) * 1000;
  }

  function renderPhase() {
    orb.dataset.phase = phase;
    if (phase === 'in') phaseText.textContent = 'Breathe In';
    else if (phase === 'out') phaseText.textContent = 'Breathe Out';
    else phaseText.textContent = 'Ready when you are';
  }

  function clearBreathingTimers() {
    window.clearTimeout(phaseTimerId);
    window.clearInterval(sessionTimerId);
    phaseTimerId = null;
    sessionTimerId = null;
    phaseDeadline = 0;
    sessionDeadline = 0;
  }

  function updateButtons() {
    const running = breathState === 'running';
    const paused = breathState === 'paused';
    const active = running || paused;
    startButton.disabled = active;
    pauseButton.disabled = !running;
    resumeButton.disabled = !paused;
    stopButton.disabled = !active;
    nextCueButton.disabled = !running || paceSelect.value !== 'manual';
    paceSelect.disabled = active;
    durationSelect.disabled = active;
  }

  function scheduleAutomaticCue(milliseconds) {
    if (breathState !== 'running' || paceSelect.value === 'manual') return;
    const delay = Math.max(200, milliseconds);
    phaseDeadline = Date.now() + delay;
    orb.style.setProperty('--breath-transition', `${delay}ms`);
    phaseTimerId = window.setTimeout(() => {
      phaseTimerId = null;
      if (breathState !== 'running') return;
      phase = phase === 'in' ? 'out' : 'in';
      renderPhase();
      phaseRemainingMs = automaticCueMs();
      scheduleAutomaticCue(phaseRemainingMs);
    }, delay);
  }

  function finishBreathing() {
    clearBreathingTimers();
    breathState = 'complete';
    orb.classList.add('is-stopped');
    phase = 'rest';
    renderPhase();
    timerOutput.textContent = '0:00';
    status.textContent = 'The optional timer has finished. All cues have stopped.';
    updateButtons();
  }

  function updateSessionTimer() {
    sessionRemainingMs = Math.max(0, sessionDeadline - Date.now());
    timerOutput.textContent = formatTime(sessionRemainingMs);
    if (sessionRemainingMs <= 0) finishBreathing();
  }

  function startSessionTimer() {
    if (sessionRemainingMs <= 0) {
      timerOutput.textContent = 'No timer set';
      return;
    }
    sessionDeadline = Date.now() + sessionRemainingMs;
    sessionTimerId = window.setInterval(updateSessionTimer, 200);
    updateSessionTimer();
  }

  function startBreathing() {
    if (breathState === 'running' || breathState === 'paused') return;
    clearBreathingTimers();
    orb.classList.remove('is-paused', 'is-stopped');
    void orb.offsetWidth;
    breathState = 'running';
    phase = 'in';
    phaseRemainingMs = paceSelect.value === 'manual' ? 0 : automaticCueMs();
    sessionRemainingMs = Number(durationSelect.value) * 1000;
    renderPhase();
    status.textContent = 'Breathing cues started. Follow them only if comfortable.';
    if (paceSelect.value !== 'manual') scheduleAutomaticCue(phaseRemainingMs);
    startSessionTimer();
    updateButtons();
  }

  function pauseBreathing() {
    if (breathState !== 'running') return;
    if (phaseDeadline) phaseRemainingMs = Math.max(0, phaseDeadline - Date.now());
    if (sessionDeadline) sessionRemainingMs = Math.max(0, sessionDeadline - Date.now());
    clearBreathingTimers();
    orb.classList.add('is-paused');
    breathState = 'paused';
    status.textContent = 'Paused. Resume when you feel ready, or stop now.';
    updateButtons();
  }

  function resumeBreathing() {
    if (breathState !== 'paused') return;
    orb.classList.remove('is-paused');
    breathState = 'running';
    status.textContent = 'Breathing cues resumed. Follow them only if comfortable.';
    if (paceSelect.value !== 'manual') {
      scheduleAutomaticCue(phaseRemainingMs || automaticCueMs());
    }
    startSessionTimer();
    updateButtons();
  }

  function stopBreathing() {
    if (breathState !== 'running' && breathState !== 'paused') return;
    clearBreathingTimers();
    orb.classList.add('is-stopped');
    breathState = 'stopped';
    phase = 'rest';
    phaseRemainingMs = 0;
    sessionRemainingMs = 0;
    renderPhase();
    timerOutput.textContent = 'Stopped';
    status.textContent = 'Stopped. Take a comfortable natural breath, or reset to begin again.';
    updateButtons();
  }

  function resetBreathing() {
    clearBreathingTimers();
    orb.classList.add('is-stopped');
    breathState = 'ready';
    phase = 'rest';
    phaseRemainingMs = 0;
    sessionRemainingMs = 0;
    renderPhase();
    timerOutput.textContent = Number(durationSelect.value)
      ? formatTime(Number(durationSelect.value) * 1000)
      : 'No timer set';
    status.textContent = 'Ready when you are. Nothing starts until you press Start.';
    updateButtons();
  }

  function advanceManualCue() {
    if (breathState !== 'running' || paceSelect.value !== 'manual') return;
    phase = phase === 'in' ? 'out' : 'in';
    orb.style.setProperty('--breath-transition', '1200ms');
    renderPhase();
  }

  function syncMotionPreference() {
    const reduced = document.documentElement.classList.contains('a11y-reduced-motion') || motionQuery.matches;
    orb.dataset.motion = reduced ? 'reduced' : 'full';
    if (staticNote) staticNote.hidden = !reduced;
  }

  startButton.addEventListener('click', startBreathing);
  pauseButton.addEventListener('click', pauseBreathing);
  resumeButton.addEventListener('click', resumeBreathing);
  stopButton.addEventListener('click', stopBreathing);
  resetButton.addEventListener('click', resetBreathing);
  nextCueButton.addEventListener('click', advanceManualCue);
  paceSelect.addEventListener('change', updateButtons);
  durationSelect.addEventListener('change', () => {
    timerOutput.textContent = Number(durationSelect.value)
      ? formatTime(Number(durationSelect.value) * 1000)
      : 'No timer set';
  });
  motionQuery.addEventListener?.('change', syncMotionPreference);
  new MutationObserver(syncMotionPreference).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  });
  window.addEventListener('pagehide', clearBreathingTimers, { once: true });
  syncMotionPreference();
  updateButtons();

  const groundingSteps = [
    { sense: 'See', heading: 'Five things you can see', prompt: 'Look around and notice five things you can see. You might notice a colour, a shape or the way light falls. There is no need to name them aloud.' },
    { sense: 'Feel', heading: 'Four things you can feel', prompt: 'Notice four things you can feel, such as your feet on the floor, a sleeve on your arm or the chair supporting you. Skip anything that feels uncomfortable.' },
    { sense: 'Hear', heading: 'Three things you can hear', prompt: 'Listen for three sounds, near or far. If things are quiet, you can notice the quiet itself or skip this step.' },
    { sense: 'Smell', heading: 'Two things you can smell', prompt: 'If it feels suitable, notice two scents in the air or nearby. You can skip this step if smell is unavailable or uncomfortable.' },
    { sense: 'Taste', heading: 'One thing you can taste', prompt: 'Notice one taste in your mouth, or take a sip of a drink if you choose. You can skip this step if it does not suit you.' }
  ];
  const stepList = document.getElementById('grounding-step-list');
  const progress = document.getElementById('grounding-progress');
  const count = document.getElementById('grounding-count');
  const heading = document.getElementById('grounding-step-title');
  const prompt = document.getElementById('grounding-prompt');
  const groundingStatus = document.getElementById('grounding-status');
  const previousButton = document.getElementById('grounding-previous');
  const skipButton = document.getElementById('grounding-skip');
  const nextButton = document.getElementById('grounding-next');
  const restartButton = document.getElementById('grounding-restart');

  if (stepList && progress && count && heading && prompt && groundingStatus) {
    let stepIndex = 0;
    let completed = false;

    function renderGrounding() {
      const current = groundingSteps[stepIndex];
      count.textContent = completed ? 'Complete' : `Step ${stepIndex + 1} of ${groundingSteps.length}`;
      progress.value = completed ? groundingSteps.length : stepIndex + 1;
      heading.textContent = completed ? 'You have reached the end' : current.heading;
      prompt.textContent = completed
        ? 'Take a moment, or restart if you would like to try the steps again.'
        : current.prompt;
      Array.from(stepList.children).forEach((item, index) => {
        if (!completed && index === stepIndex) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
        item.classList.toggle('is-complete', completed || index < stepIndex);
      });
      if (previousButton) previousButton.disabled = stepIndex === 0 && !completed;
      if (skipButton) skipButton.disabled = completed;
      if (nextButton) {
        nextButton.disabled = completed;
        nextButton.textContent = stepIndex === groundingSteps.length - 1 ? 'Finish' : 'Next';
      }
    }

    function moveForward(skipped) {
      if (completed) return;
      if (stepIndex === groundingSteps.length - 1) {
        completed = true;
        groundingStatus.textContent = skipped
          ? 'Final step skipped. You have completed this activity.'
          : 'You have completed this activity.';
      } else {
        stepIndex += 1;
        const nextStep = groundingSteps[stepIndex];
        groundingStatus.textContent = skipped
          ? `${groundingSteps[stepIndex - 1].sense} skipped. Now: ${nextStep.heading}.`
          : `Now: ${nextStep.heading}.`;
      }
      renderGrounding();
    }

    nextButton?.addEventListener('click', () => moveForward(false));
    skipButton?.addEventListener('click', () => moveForward(true));
    previousButton?.addEventListener('click', () => {
      if (completed) completed = false;
      else if (stepIndex > 0) stepIndex -= 1;
      groundingStatus.textContent = `Back to ${groundingSteps[stepIndex].heading}.`;
      renderGrounding();
    });
    restartButton?.addEventListener('click', () => {
      stepIndex = 0;
      completed = false;
      groundingStatus.textContent = 'Restarted. Choose Next when you are ready.';
      renderGrounding();
    });
    renderGrounding();
  }

  const sensoryForm = document.getElementById('sensory-form');
  const sensoryResults = document.getElementById('sensory-results');
  const suggestionsList = document.getElementById('sensory-suggestions');
  const sensoryStatus = document.getElementById('sensory-status');

  if (sensoryForm && sensoryResults && suggestionsList && sensoryStatus) {
    const suggestions = {
      'sense-sound': {
        birds: 'If you like birdsong, you could notice a bird outside or choose a quiet place near an open window.',
        water: 'If gentle water sounds appeal, you could notice a nearby fountain or simply imagine a waterside setting.',
        rain: 'If soft rain feels comfortable, notice its sound from indoors when the weather allows.',
        quiet: 'If quiet suits you, you could pause somewhere with fewer sounds and let the room be as it is.'
      },
      'sense-space': {
        open: 'An open, uncluttered area may feel like a good place for a short pause.',
        cosy: 'A familiar corner with a comfortable seat could suit the pause you have in mind.',
        green: 'You could spend a moment near a plant or another piece of greenery.',
        quiet: 'You could look for a quieter spot, or reduce one distraction in the space you already have.'
      },
      'sense-activity': {
        reading: 'You might set aside a few minutes for a page or two of something you enjoy.',
        walk: 'A short, comfortable walk could be an option, indoors or outside.',
        music: 'You could choose a piece of music and listen to one part of it closely.',
        making: 'A small drawing or hands-on activity could offer a simple focus for a pause.'
      },
      'sense-light': {
        daylight: 'If available, you could sit where natural daylight is comfortable for you.',
        warm: 'A warm lamp may help make a familiar corner feel more inviting.',
        bright: 'You could choose an evenly lit spot where reading or looking around feels comfortable.',
        dim: 'A softly lit space may suit your pause; keep lighting safe for the activity.'
      },
      'sense-place': {
        garden: 'A garden or green space could be one option for your quiet moment.',
        window: 'You could sit by a window and notice the view for a short while.',
        library: 'A reading space may offer the quieter setting you prefer.',
        home: 'A familiar place at home can be a convenient place to pause.'
      }
    };

    sensoryForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!sensoryForm.reportValidity()) return;
      suggestionsList.replaceChildren();
      Object.entries(suggestions).forEach(([fieldId, options]) => {
        const value = document.getElementById(fieldId)?.value;
        const suggestion = options[value];
        if (!suggestion) return;
        const item = document.createElement('li');
        item.textContent = suggestion;
        suggestionsList.appendChild(item);
      });
      sensoryResults.hidden = false;
      sensoryStatus.textContent = 'Suggestions are ready. Your choices have not been saved or sent.';
    });

    sensoryForm.addEventListener('reset', () => {
      sensoryResults.hidden = true;
      suggestionsList.replaceChildren();
      sensoryStatus.textContent = 'Choices cleared. Nothing was saved.';
    });
  }
})();